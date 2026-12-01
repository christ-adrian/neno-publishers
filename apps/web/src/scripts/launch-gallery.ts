function setupLaunchGallery(gallery: HTMLElement) {
	const batches = Array.from(
		gallery.querySelectorAll<HTMLElement>("[data-gallery-batch]")
	);
	const photos = Array.from(
		gallery.querySelectorAll<HTMLAnchorElement>("[data-gallery-photo]")
	);
	const controls = gallery.querySelector<HTMLElement>(
		"[data-gallery-controls]"
	);
	const batchPosition = gallery.querySelector("[data-batch-position]");
	const viewer = gallery.querySelector("dialog");
	const image = gallery.querySelector<HTMLImageElement>("[data-viewer-image]");
	const photoPosition = gallery.querySelector("[data-photo-position]");

	if (!(viewer && image && photoPosition) || photos.length === 0) {
		return;
	}

	let activeBatch = 0;
	let activePhoto = 0;
	let opener: HTMLAnchorElement | undefined;

	function showBatch(step: number, pointer: boolean) {
		if (!batchPosition || batches.length < 2) {
			return;
		}

		gallery.toggleAttribute("data-batch-motion", pointer);
		batches[activeBatch].hidden = true;
		activeBatch = (activeBatch + step + batches.length) % batches.length;
		batches[activeBatch].hidden = false;
		batchPosition.textContent = `Batch ${activeBatch + 1} of ${batches.length}`;
	}

	const showPhoto = (index: number) => {
		activePhoto = (index + photos.length) % photos.length;
		const photo = photos[activePhoto];
		const thumbnail = photo.querySelector("img");
		const description = thumbnail?.alt ?? "";
		image.alt = description;
		image.src = photo.href;
		photoPosition.textContent = `Photo ${activePhoto + 1} of ${photos.length}. ${description}`;
	};

	if (controls) {
		controls.hidden = false;
	}
	for (const photo of photos) {
		photo.setAttribute("aria-haspopup", "dialog");
	}

	image.addEventListener("error", () => {
		const thumbnail = photos[activePhoto].querySelector("img");
		const fallback = thumbnail?.currentSrc || thumbnail?.src;
		if (fallback && image.src !== fallback) {
			image.src = fallback;
		}
	});

	gallery.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) {
			return;
		}

		const batch = event.target.closest<HTMLButtonElement>("[data-batch-step]");
		const photo = event.target.closest<HTMLAnchorElement>(
			"[data-gallery-photo]"
		);
		const step = event.target.closest<HTMLButtonElement>("[data-photo-step]");
		const pointer = event.detail > 0;

		if (batch) {
			showBatch(Number(batch.dataset.batchStep), pointer);
		} else if (step) {
			showPhoto(activePhoto + Number(step.dataset.photoStep));
		} else if (event.target.closest("[data-viewer-close]")) {
			gallery.toggleAttribute("data-viewer-motion", pointer);
			viewer.close();
		} else if (
			photo &&
			!(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
		) {
			event.preventDefault();
			opener = photo;
			gallery.toggleAttribute("data-viewer-motion", pointer);
			showPhoto(photos.indexOf(photo));
			viewer.showModal();
		}
	});

	const photoKeys = new Map([
		["ArrowLeft", -1],
		["ArrowRight", 1],
	]);

	viewer.addEventListener("keydown", (event) => {
		const step = photoKeys.get(event.key);
		if (
			step &&
			!(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
		) {
			event.preventDefault();
			showPhoto(activePhoto + step);
		}
	});

	viewer.addEventListener("cancel", () => {
		gallery.removeAttribute("data-viewer-motion");
	});

	viewer.addEventListener("close", () => {
		if (!viewer.open) {
			opener?.focus({ preventScroll: true });
		}
	});
}

for (const gallery of document.querySelectorAll<HTMLElement>(
	"launch-gallery"
)) {
	setupLaunchGallery(gallery);
}
