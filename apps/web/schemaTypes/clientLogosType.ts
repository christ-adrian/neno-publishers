import { defineArrayMember, defineField, defineType } from "sanity";

export const clientLogosType = defineType({
	fields: [
		defineField({
			description:
				"Drag logos into the order they should appear on the homepage.",
			name: "logos",
			of: [
				defineArrayMember({
					fields: [
						defineField({
							name: "alt",
							title: "Client Name",
							type: "string",
							validation: (rule) => rule.required(),
						}),
					],
					options: { hotspot: true },
					type: "image",
				}),
			],
			title: "Logos",
			type: "array",
		}),
	],
	name: "clientLogos",
	preview: {
		prepare({ media }) {
			return { media, title: "Client Logos" };
		},
		select: { media: "logos.0" },
	},
	title: "Client Logos",
	type: "document",
});
