import { defineArrayMember, defineField, defineType } from "sanity";

export const launchGalleryType = defineType({
	fields: [
		defineField({
			description:
				"Drag photos into the order they should appear on the homepage. Set a hotspot to keep the subject visible in the grid.",
			name: "photos",
			of: [
				defineArrayMember({
					fields: [
						defineField({
							name: "alt",
							title: "Alternative Text",
							type: "string",
							validation: (rule) => rule.required(),
						}),
					],
					options: { hotspot: true },
					type: "image",
				}),
			],
			title: "Launch Photos",
			type: "array",
		}),
	],
	name: "launchGallery",
	preview: {
		prepare({ media }) {
			return { media, title: "Book Launch Gallery" };
		},
		select: { media: "photos.0" },
	},
	title: "Book Launch Gallery",
	type: "document",
});
