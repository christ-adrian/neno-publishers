import type { APIRoute } from "astro";
import { z } from "zod";
import {
	bytesPerMb,
	getManuscriptFileError,
} from "../../components/publish-with-us/manuscript-file";
import { genres, services } from "../../components/publish-with-us/options";
import {
	getSubmissionClient,
	getSubmissionSettings,
	manuscriptSubmissionsConfigured,
	manuscriptUploadLimitMb,
} from "../../lib/manuscript-submissions";

const submissionFields = z.object({
	consentAccepted: z.literal("yes"),
	consentRevision: z.string().min(1).max(128),
	email: z.email().max(254),
	fullName: z.string().trim().min(1).max(150),
	genre: z.enum(genres),
	phone: z.string().trim().max(40),
	services: z.array(z.enum(services)).max(services.length),
	submissionId: z.uuidv4(),
	synopsis: z.string().trim().min(1).max(2000),
	title: z.string().trim().min(1).max(200),
});

const unavailable =
	"Manuscript submissions are temporarily unavailable. Please try again later.";

function json(status: number, message?: string) {
	return Response.json(
		{ message },
		{ headers: { "Cache-Control": "no-store" }, status }
	);
}

export const POST: APIRoute = async ({ request }) => {
	if (!manuscriptSubmissionsConfigured) {
		return json(503, unavailable);
	}
	if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
		return json(415, "Submit the manuscript using the form.");
	}
	const maxRequestBytes = manuscriptUploadLimitMb * bytesPerMb + 64_000;
	if (Number(request.headers.get("content-length")) > maxRequestBytes) {
		return json(413, `Choose a file of ${manuscriptUploadLimitMb} MB or less.`);
	}

	let data: FormData;
	try {
		data = await request.formData();
	} catch {
		return json(400, "The form could not be read. Please try again.");
	}
	const result = submissionFields.safeParse({
		consentAccepted: data.get("consentAccepted"),
		consentRevision: data.get("consentRevision"),
		email: data.get("email"),
		fullName: data.get("fullName"),
		genre: data.get("genre"),
		phone: data.get("phone") ?? "",
		services: data.getAll("services"),
		submissionId: data.get("submissionId"),
		synopsis: data.get("synopsis"),
		title: data.get("title"),
	});
	if (!result.success) {
		return json(
			400,
			result.error.issues.some(({ path }) => path[0] === "consentAccepted")
				? "Accept the manuscript consent terms to continue."
				: "Check the author and book details before submitting again."
		);
	}

	const file = data.get("manuscriptFile");
	if (!(file instanceof File && file.name)) {
		return json(400, "Choose a manuscript file.");
	}
	const fileError = getManuscriptFileError(file, manuscriptUploadLimitMb);
	if (fileError) {
		return json(400, fileError);
	}
	const contents = await file.arrayBuffer();
	const header = new Uint8Array(
		contents,
		0,
		Math.min(contents.byteLength, 1024)
	);
	const matchesFormat = file.name.toLowerCase().endsWith(".pdf")
		? new TextDecoder().decode(header).includes("%PDF-")
		: header[0] === 0x50 &&
			header[1] === 0x4b &&
			header[2] === 0x03 &&
			header[3] === 0x04;
	if (!matchesFormat) {
		return json(400, "Choose a valid Word document (.docx) or PDF.");
	}

	const { consentAccepted, consentRevision, submissionId, ...details } =
		result.data;
	// A dotted ID requires authentication even when the site dataset is public.
	const documentId = `manuscriptSubmissions.${submissionId}`;
	try {
		const client = getSubmissionClient();
		if (await client.getDocument(documentId)) {
			return json(200);
		}

		const settings = await getSubmissionSettings();
		if (!settings) {
			return json(503, unavailable);
		}
		if (consentRevision !== settings._rev) {
			return json(
				409,
				"The consent terms changed. Refresh this page and review the current terms before submitting."
			);
		}

		// Asset URLs are public. Keep the original filename and key in the private record.
		const key = await crypto.subtle.generateKey(
			{ length: 256, name: "AES-GCM" },
			true,
			["encrypt"]
		);
		const iv = crypto.getRandomValues(new Uint8Array(12));
		const encrypted = await crypto.subtle.encrypt(
			{ iv, name: "AES-GCM" },
			key,
			contents
		);
		const manuscriptKey = Buffer.from(
			await crypto.subtle.exportKey("raw", key)
		).toString("base64");
		const asset = await client.assets.upload(
			"file",
			new Blob([iv, encrypted]),
			{ contentType: "application/octet-stream", filename: "manuscript.bin" }
		);
		const submission = await client.createIfNotExists({
			_id: documentId,
			_type: "manuscriptSubmission",
			...details,
			consentAccepted: consentAccepted === "yes",
			consentSummary: settings.consentSummary,
			consentVersion: settings.termsVersion,
			manuscript: {
				_type: "file",
				asset: { _ref: asset._id, _type: "reference" },
			},
			manuscriptKey,
			manuscriptName: file.name,
			submittedAt: new Date().toISOString(),
		});
		if (submission.manuscript.asset._ref !== asset._id) {
			await client.delete(asset._id).catch(() => undefined);
		}
		return json(201);
	} catch {
		return json(502, "We could not confirm your submission. Please try again.");
	}
};
