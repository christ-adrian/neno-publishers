import type { APIRoute } from "astro";
import sharp from "sharp";
import beyondThatHorizon from "../../assets/about/beyond-that-horizon.webp?inline";
import sharingTheWord from "../../assets/about/sharing-the-word.webp?inline";
import theParentingShift from "../../assets/about/the-parenting-shift.webp?inline";
import { bookCoverUrl, getCatalog } from "../../lib/books";

export const prerender = true;

const imageWidth = 1440;
const imageHeight = 960;
const columnCount = 4;
const rowCount = 2;
const coverGap = 12;
const coverLimit = columnCount * rowCount;
const cellWidth = Math.floor(
	(imageWidth - (columnCount - 1) * coverGap) / columnCount
);
const cellHeight = (imageHeight - coverGap) / rowCount;

async function readCovers(urls: string[]) {
	const results = await Promise.allSettled(
		urls.map(async (url) => {
			const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
			if (!response.ok) {
				throw new Error(`Book cover returned HTTP ${response.status}`);
			}

			return await sharp(await response.arrayBuffer()).rotate().png().toBuffer();
		})
	);
	return results.flatMap((result) =>
		result.status === "fulfilled" ? [result.value] : []
	);
}

async function loadCovers() {
	try {
		const books = await getCatalog();
		const urls = books
			.map(({ coverImage }) => bookCoverUrl(coverImage, 480))
			.filter((url): url is string => Boolean(url));
		const covers = await readCovers(urls.slice(0, coverLimit));
		if (covers.length >= 3) {
			return covers;
		}
	} catch {
		// The catalog is optional when building without Sanity.
	}

	return await readCovers([beyondThatHorizon, theParentingShift, sharingTheWord]);
}

export const GET: APIRoute = async () => {
	const covers = await loadCovers();
	const rows = Math.ceil(covers.length / columnCount);
	const firstRowTop = (imageHeight - rows * cellHeight - (rows - 1) * coverGap) / 2;
	const cards = await Promise.all(
		covers.map(async (cover, index) => {
			const row = Math.floor(index / columnCount);
			const column = index % columnCount;
			const coversInRow = Math.min(
				columnCount,
				covers.length - row * columnCount
			);
			const rowWidth = coversInRow * (cellWidth + coverGap) - coverGap;
			const { data, info } = await sharp(cover)
				.resize(cellWidth, cellHeight, { fit: "inside" })
				.toBuffer({ resolveWithObject: true });
			return {
				input: data,
				left: Math.round(
					(imageWidth - rowWidth + cellWidth - info.width) / 2 +
					column * (cellWidth + coverGap)
				),
				top: Math.round(
					firstRowTop +
					row * (cellHeight + coverGap) +
					(cellHeight - info.height) / 2
				),
			};
		})
	);

	const collage = await sharp({
		create: {
			width: imageWidth,
			height: imageHeight,
			channels: 4,
			background: { r: 0, g: 0, b: 0, alpha: 0 },
		},
	})
		.composite(cards)
		.webp({ quality: 87 })
		.toBuffer();

	return new Response(new Uint8Array(collage), {
		headers: { "Content-Type": "image/webp" },
	});
};
