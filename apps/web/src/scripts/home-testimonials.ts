import gsap from "gsap";

class HomeTestimonials extends HTMLElement {
	private cleanup?: () => void;

	connectedCallback() {
		const slides = [
			...this.querySelectorAll<HTMLElement>("[data-testimonial-slide]"),
		];
		const selectors = [
			...this.querySelectorAll<HTMLButtonElement>("[data-testimonial-index]"),
		];
		const controls = this.querySelector<HTMLElement>(
			"[data-testimonial-controls]"
		);
		const picker = this.querySelector<HTMLElement>(
			"[data-testimonial-selectors]"
		);
		const status = this.querySelector("[data-testimonial-status]");

		if (!(slides.length > 1 && controls && picker && status)) {
			return;
		}

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let active = slides.findIndex(
			(slide) => !slide.hasAttribute("aria-hidden")
		);
		let fade: gsap.core.Tween | undefined;

		const stopFade = () => {
			fade?.revert();
			fade = undefined;
		};

		const changeSlide = (event: MouseEvent) => {
			const button =
				event.target instanceof Element
					? event.target.closest<HTMLButtonElement>("button")
					: null;
			const step = button?.dataset.testimonialStep;
			const selection = button?.dataset.testimonialIndex;
			const next = step
				? (active + Number(step) + slides.length) % slides.length
				: Number(selection);

			if (!slides[next] || next === active) {
				return;
			}

			stopFade();
			slides[active].setAttribute("aria-hidden", "true");
			selectors[active]?.removeAttribute("aria-current");
			active = next;
			slides[active].removeAttribute("aria-hidden");
			selectors[active]?.setAttribute("aria-current", "true");
			status.textContent = `Testimonial ${active + 1} of ${slides.length}`;

			if (event.detail > 0 && !reducedMotion.matches) {
				fade = gsap.fromTo(
					slides[active],
					{ opacity: 0.6 },
					{
						clearProps: "opacity",
						duration: 0.22,
						ease: "power3.out",
						opacity: 1,
					}
				);
			}
		};

		controls.hidden = false;
		picker.hidden = false;
		this.addEventListener("click", changeSlide);
		reducedMotion.addEventListener("change", stopFade);

		this.cleanup = () => {
			this.removeEventListener("click", changeSlide);
			reducedMotion.removeEventListener("change", stopFade);
			stopFade();
		};
	}

	disconnectedCallback() {
		this.cleanup?.();
	}
}

customElements.define("home-testimonials", HomeTestimonials);
