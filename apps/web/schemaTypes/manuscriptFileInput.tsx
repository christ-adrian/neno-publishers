import { useState } from "react";
import { type FileInputProps, useClient, useFormValue } from "sanity";

const ivBytes = 12;

export function ManuscriptFileInput({ value }: FileInputProps) {
	const client = useClient({ apiVersion: "2026-11-26" });
	const fileKey = useFormValue(["manuscriptKey"]);
	const fileName = useFormValue(["manuscriptName"]);
	const [downloading, setDownloading] = useState(false);
	const [error, setError] = useState("");
	const assetId = value?.asset?._ref;

	if (!(assetId && typeof fileKey === "string" && typeof fileName === "string")) {
		return <p>Manuscript unavailable.</p>;
	}

	const download = async () => {
		setDownloading(true);
		setError("");
		try {
			const asset = await client.getDocument<{ url: string }>(assetId);
			if (!asset?.url) {
				throw new Error("Missing manuscript asset.");
			}
			const response = await fetch(asset.url);
			if (!response.ok) {
				throw new Error("Could not fetch the manuscript asset.");
			}
			const encrypted = await response.arrayBuffer();
			const key = await crypto.subtle.importKey(
				"raw",
				Uint8Array.from(atob(fileKey), (character) => character.charCodeAt(0)),
				"AES-GCM",
				false,
				["decrypt"]
			);
			const file = await crypto.subtle.decrypt(
				{ iv: encrypted.slice(0, ivBytes), name: "AES-GCM" },
				key,
				encrypted.slice(ivBytes)
			);
			const url = URL.createObjectURL(new Blob([file]));
			const link = document.createElement("a");
			link.href = url;
			link.download = fileName;
			link.click();
			window.setTimeout(() => URL.revokeObjectURL(url), 1000);
		} catch {
			setError("The manuscript could not be downloaded. Try again.");
		} finally {
			setDownloading(false);
		}
	};

	return (
		<div>
			<button disabled={downloading} onClick={() => void download()} type="button">
				{downloading ? "Preparing download…" : `Download ${fileName}`}
			</button>
			<p role="status">{error}</p>
		</div>
	);
}
