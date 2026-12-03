import { defineField, defineType } from "sanity";

export const submissionSettingsType = defineType({
	fields: [
		defineField({
			description: "The terms authors read and accept on the manuscript form.",
			name: "consentSummary",
			rows: 6,
			title: "Consent Summary",
			type: "text",
			validation: (rule) => rule.required().custom((value) =>
				value?.trim() ? true : "Enter the terms authors will accept."
			),
		}),
		defineField({
			name: "consentPdf",
			options: { accept: ".pdf" },
			title: "Consent PDF",
			type: "file",
		}),
		defineField({
			description: "Use a new version whenever you update the terms or replace the PDF, for example v1.2.",
			name: "termsVersion",
			title: "Terms Version",
			type: "string",
			validation: (rule) => rule.required().custom((value) =>
				value?.trim() ? true : "Enter a terms version."
			),
		}),
	],
	name: "submissionSettings",
	preview: { select: { title: "termsVersion" } },
	title: "Submission Settings",
	type: "document",
});
