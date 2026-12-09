import type { APIRoute } from "astro";
import sharp from "sharp";
import beyondThatHorizon from "../../assets/about/beyond-that-horizon.webp?inline";
import sharingTheWord from "../../assets/about/sharing-the-word.webp?inline";
import theParentingShift from "../../assets/about/the-parenting-shift.webp?inline";
import { bookCoverUrl, getCatalog } from "../../lib/books";

export const prerender = true;

const imageWidth = 1440;
const imageHeight = 800;
const coverLimit = 5;
const coverWidth = 390;
const coverHeight = 570;
const coverSpread = 235;
const coverTilt = 4;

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
	const center = (covers.length - 1) / 2;
	const layers = await Promise.all(
		covers.map(async (cover, index) => {
			const offset = index - center;
			const depth = Math.abs(offset);
			const resized = await sharp(cover)
				.resize(coverWidth, coverHeight - depth * 28, { fit: "inside" })
				.png()
				.toBuffer();
			const { data, info } = await sharp(resized)
				.rotate(offset * coverTilt, { background: "#00000000" })
				.toBuffer({ resolveWithObject: true });
			return {
				depth,
				input: data,
				left: Math.round((imageWidth - info.width) / 2 + offset * coverSpread),
				top: Math.round((imageHeight - info.height) / 2 - 42 + depth * 32),
			};
		})
	);
	const cards = layers
		.sort((first, second) => second.depth - first.depth)
		.map(({ input, left, top }) => ({ input, left, top }));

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
