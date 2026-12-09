function setupGalleryTrack(gallery: HTMLElement) {
	const track = gallery.querySelector<HTMLElement>("[data-gallery-track]");
	const controls = gallery.querySelector<HTMLElement>("[data-gallery-controls]");
	const previous = controls?.querySelector<HTMLButtonElement>(
		'[data-gallery-step="-1"]'
	);
	const next = controls?.querySelector<HTMLButtonElement>(
		'[data-gallery-step="1"]'
	);
	const firstCard = track?.firstElementChild;

	if (!(track && controls && previous && next && firstCard)) {
		return;
	}

	const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
	const updateControls = () => {
		const scrollEnd = track.scrollWidth - track.clientWidth;
		previous.setAttribute("aria-disabled", String(track.scrollLeft <= 1));
		next.setAttribute("aria-disabled", String(track.scrollLeft >= scrollEnd - 1));
		controls.inert = scrollEnd <= 1;
	};

	controls.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) {
			return;
		}

		const button = event.target.closest<HTMLButtonElement>(
			"[data-gallery-step]"
		);
		if (!button || button.getAttribute("aria-disabled") === "true") {
			return;
		}

		const gap = Number.parseFloat(getComputedStyle(track).columnGap);
		const stride = firstCard.getBoundingClientRect().width + gap;
		track.scrollBy({
			behavior: event.detail > 0 && motion.matches ? "smooth" : "instant",
			left: stride * Number(button.dataset.galleryStep),
		});
	});

	track.addEventListener("scroll", updateControls, { passive: true });
	new ResizeObserver(updateControls).observe(track);
	updateControls();
}

function setupLaunchGallery(gallery: HTMLElement) {
	setupGalleryTrack(gallery);

	const photos = Array.from(
		gallery.querySelectorAll<HTMLAnchorElement>("[data-gallery-photo]")
	);
	const viewer = gallery.querySelector("dialog");
	const image = gallery.querySelector<HTMLImageElement>("[data-viewer-image]");
	const photoPosition = gallery.querySelector("[data-photo-position]");

	if (!(viewer && image && photoPosition) || photos.length === 0) {
		return;
	}

	let activePhoto = 0;
	let opener: HTMLAnchorElement | undefined;

	const showPhoto = (index: number) => {
		activePhoto = (index + photos.length) % photos.length;
		const photo = photos[activePhoto];
		const thumbnail = photo.querySelector("img");
		const description = thumbnail?.alt ?? "";
		image.alt = description;
		image.src = photo.href;
		photoPosition.textContent = `Photo ${activePhoto + 1} of ${photos.length}. ${description}`;
	};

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

		const photo = event.target.closest<HTMLAnchorElement>(
			"[data-gallery-photo]"
		);
		const step = event.target.closest<HTMLButtonElement>("[data-photo-step]");
		const pointer = event.detail > 0;

		if (step) {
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
