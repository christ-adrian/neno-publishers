import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ManuscriptFileInput } from "./manuscriptFileInput";

export const manuscriptSubmissionType = defineType({
	fields: [
		defineField({ name: "title", title: "Working Title", type: "string" }),
		defineField({ name: "fullName", title: "Author Name", type: "string" }),
		defineField({ name: "email", title: "Email Address", type: "email" }),
		defineField({ name: "phone", title: "Phone or WhatsApp", type: "string" }),
		defineField({ name: "genre", type: "string" }),
		defineField({
			name: "services",
			of: [defineArrayMember({ type: "string" })],
			title: "Services Requested",
			type: "array",
		}),
		defineField({ name: "synopsis", type: "text" }),
		defineField({
			components: { input: ManuscriptFileInput },
			name: "manuscript",
			type: "file",
		}),
		defineField({ hidden: true, name: "manuscriptKey", type: "string" }),
		defineField({ hidden: true, name: "manuscriptName", type: "string" }),
		defineField({ name: "consentAccepted", type: "boolean" }),
		defineField({ name: "consentVersion", type: "string" }),
		defineField({ name: "consentSummary", title: "Accepted Consent Text", type: "text" }),
		defineField({ name: "submittedAt", type: "datetime" }),
	],
	icon: DocumentTextIcon,
	name: "manuscriptSubmission",
	// Submission records are written by the website and reviewed in Studio.
	orderings: [{
		by: [{ direction: "desc", field: "submittedAt" }],
		name: "newestFirst",
		title: "Newest first",
	}],
	preview: { select: { subtitle: "fullName", title: "title" } },
	readOnly: true,
	title: "Manuscript Submission",
	type: "document",
});
