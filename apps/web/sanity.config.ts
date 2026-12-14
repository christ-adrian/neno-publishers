import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";
import { ENV } from "./src/env";

const projectId = ENV.PUBLIC_SANITY_PROJECT_ID;
const dataset = ENV.PUBLIC_SANITY_DATASET;

if (!(projectId && dataset)) {
	throw new Error(
		"Set both PUBLIC_SANITY_PROJECT_ID and PUBLIC_SANITY_DATASET before loading the Sanity Studio."
	);
}

export default defineConfig({
	dataset,
	document: {
		actions: (actions, { schemaType }) =>
			schemaType === "manuscriptSubmission"
				? actions.filter(({ action }) => action === "delete")
				: actions,
		newDocumentOptions: (options) =>
			options.filter(({ templateId }) => templateId !== "manuscriptSubmission"),
		singletons: ["clientLogos", "launchGallery", "submissionSettings"],
	},
	name: "neno-publishers",
	plugins: [
		structureTool({
			structure: (S) =>
				S.list()
					.title("Content")
					.items(
						S.documentTypeListItems().map((item) =>
							item.getId() === "manuscriptSubmission"
								? item
										.title("Manuscript Submissions")
										.child(
											S.documentTypeList("manuscriptSubmission").defaultOrdering([
												{ direction: "desc", field: "submittedAt" },
											])
										)
								: item
						)
					)
					.singletons(),
		}),
	],
	projectId,
	schema: { types: schemaTypes },
	title: "Neno Publishers",
});
