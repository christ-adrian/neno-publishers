import type { APIRoute } from "astro";
import sharp from "sharp";
import beyondThatHorizon from "../../assets/about/beyond-that-horizon.webp?inline";
import sharingTheWord from "../../assets/about/sharing-the-word.webp?inline";
import theParentingShift from "../../assets/about/the-parenting-shift.webp?inline";
import { bookCoverUrl, getCatalog } from "../../lib/books";

export const prerender = true;

const imageWidth = 1440;
const imageHeight = 500;
const coverLimit = 5;
const coverGap = 20;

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
	const slotWidth = Math.floor(
		(imageWidth - coverGap * (covers.length + 1)) / Math.max(covers.length, 1)
	);
	const cards = await Promise.all(
		covers.map(async (cover, index) => {
			const distanceFromCenter = Math.abs(index - (covers.length - 1) / 2);
			const { data, info } = await sharp(cover)
				.resize(slotWidth, imageHeight - 56 - distanceFromCenter * 24, {
					fit: "inside",
				})
				.toBuffer({ resolveWithObject: true });
			return {
				input: data,
				left:
					coverGap +
					index * (slotWidth + coverGap) +
					Math.round((slotWidth - info.width) / 2),
				top: Math.round((imageHeight - info.height) / 2 + distanceFromCenter * 12),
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
