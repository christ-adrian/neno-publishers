import { ENV } from "../env";
import { SUBMISSION_SETTINGS_QUERY } from "./queries";
import { getSanityClient } from "./sanity";

export const manuscriptUploadLimitMb =
	ENV.VERCEL_SUPPORT_LARGE_REQUEST_BODY === "1" ? 15 : 4;

export const manuscriptSubmissionsConfigured = Boolean(
	ENV.SANITY_SUBMISSION_WRITE_TOKEN
);

export function getSubmissionClient() {
	const token = ENV.SANITY_SUBMISSION_WRITE_TOKEN;
	if (!token) {
		throw new Error("A Sanity submission write token is required.");
	}
	return getSanityClient().withConfig({ timeout: 45_000, token, useCdn: false });
}

export async function getSubmissionSettings() {
	const client = manuscriptSubmissionsConfigured
		? getSubmissionClient().withConfig({ timeout: 5000 })
		: getSanityClient().withConfig({ useCdn: false });
	const settings = await client.fetch<{
		_rev: string;
		consentSummary: string | null;
		pdfUrl: string | null;
		termsVersion: string | null;
	} | null>(SUBMISSION_SETTINGS_QUERY);
	const consentSummary = settings?.consentSummary?.trim();
	const termsVersion = settings?.termsVersion?.trim();
	if (!(settings?._rev && consentSummary && termsVersion)) {
		return null;
	}
	return { ...settings, consentSummary, termsVersion };
}
