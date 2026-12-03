const manuscriptExtension = /\.(?:docx?|pdf)$/i;
const submissionExtension = /\.(?:docx|pdf)$/i;
export const bytesPerMb = 1_000_000;

export function getManuscriptFileError(
	file: File,
	maxSubmissionMb?: number
): string {
	const extension =
		maxSubmissionMb === undefined ? manuscriptExtension : submissionExtension;
	const maxMb = maxSubmissionMb ?? 15;
	if (!extension.test(file.name)) {
		return maxSubmissionMb === undefined
			? "Choose a Word document (.docx or .doc) or a PDF."
			: "Choose a Word document (.docx) or a PDF.";
	}
	if (file.size === 0) {
		return "This file is empty. Choose a file with content.";
	}
	if (file.size > maxMb * bytesPerMb) {
		return `Choose a file of ${maxMb} MB or less.`;
	}
	return "";
}
