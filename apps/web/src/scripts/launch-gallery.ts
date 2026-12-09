const autoplayInterval = 4000;

function setupGalleryTrack(gallery: HTMLElement) {
	const track = gallery.querySelector<HTMLElement>("[data-gallery-track]");
	const controls = gallery.querySelector<HTMLElement>("[data-gallery-controls]");
	const cards = Array.from(track?.children ?? []);
	const firstCard = cards[0];
	const secondCard = cards[1];

	if (!(track && controls && firstCard && secondCard)) {
		return;
	}

	const makeCopies = () =>
		cards.map((card) => {
			const copy = card.cloneNode(true) as HTMLElement;
			copy.setAttribute("aria-hidden", "true");
			copy.hidden = true;
			return copy;
		});

	const leadingCopies = makeCopies();
	const trailingCopies = makeCopies();
	track.prepend(...leadingCopies);
	track.append(...trailingCopies);

	const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
	const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
	let manuallyNavigated = false;
	let visible = false;
	let stride = 0;
	let firstPosition = 0;
	let timer: number | undefined;

	const currentIndex = () =>
		Math.round((track.scrollLeft - firstPosition) / stride);
	const wrappedIndex = (index: number) =>
		((index % cards.length) + cards.length) % cards.length;

	const scrollToCard = (index: number, behavior: ScrollBehavior) => {
		track.scrollTo({ behavior, left: firstPosition + index * stride });
	};

	const wrap = () => {
		const index = currentIndex();
		const wrapped = wrappedIndex(index);
		if (index !== wrapped) {
			scrollToCard(wrapped, "instant");
		}
	};

	const advance = (step: number, animate: boolean) => {
		if (animate) {
			wrap();
			scrollToCard(currentIndex() + step, "smooth");
		} else {
			scrollToCard(wrappedIndex(currentIndex() + step), "instant");
		}
	};

	const syncPlayback = () => {
		window.clearInterval(timer);
		if (
			motion.matches &&
			!manuallyNavigated &&
			visible &&
			!controls.inert &&
			!controls.matches(":focus-within") &&
			!(hover.matches && track.matches(":hover"))
		) {
			timer = window.setInterval(() => advance(1, true), autoplayInterval);
		}
	};

	const resize = () => {
		const index = stride ? wrappedIndex(currentIndex()) : 0;
		const cardWidth = firstCard.getBoundingClientRect().width;
		const gap = Number.parseFloat(getComputedStyle(track).columnGap);
		const needsLoop =
			cardWidth * cards.length + gap * (cards.length - 1) > track.clientWidth;
		for (const copy of [...leadingCopies, ...trailingCopies]) {
			copy.hidden = !needsLoop;
		}
		track.toggleAttribute("data-loop", needsLoop);
		controls.inert = !needsLoop;

		if (needsLoop) {
			const firstLeft = firstCard.getBoundingClientRect().left;
			stride = secondCard.getBoundingClientRect().left - firstLeft;
			firstPosition =
				track.scrollLeft +
				firstLeft -
				track.getBoundingClientRect().left -
				(track.clientWidth - cardWidth) / 2;
			scrollToCard(index, "instant");
		} else {
			stride = 0;
		}

		syncPlayback();
	};

	track.addEventListener("scrollend", () => {
		if (stride) {
			wrap();
		}
	});
	track.addEventListener("pointerenter", syncPlayback);
	track.addEventListener("pointerleave", syncPlayback);
	controls.addEventListener("focusin", syncPlayback);
	controls.addEventListener("focusout", () => queueMicrotask(syncPlayback));

	controls.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) {
			return;
		}

		const button = event.target.closest<HTMLButtonElement>("[data-gallery-step]");
		if (button) {
			manuallyNavigated = true;
			syncPlayback();
			advance(
				Number(button.dataset.galleryStep),
				event.detail > 0 && motion.matches
			);
		}
	});

	motion.addEventListener("change", syncPlayback);
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		syncPlayback();
	}).observe(track);
	new ResizeObserver(resize).observe(track);
	resize();
}

for (const gallery of document.querySelectorAll<HTMLElement>("launch-gallery")) {
	setupGalleryTrack(gallery);
}
