import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

const DISSOLVE_CURVE = "0.45, 0, 0.2, 1";
const FOCUS_PULL_CURVE = "0.22, 1, 0.36, 1";
const INITIAL_HOLD_S = 3;
const SLIDE_HOLD_S = 2.8;
const TRANSITION_S = 1.55;
const RETRY_LOAD_DELAY_S = 0.4;
const CLEAR_TRANSITION_PROPS =
	"filter,maskImage,maskPosition,maskSize,maskRepeat,transform";

interface SweepPattern {
	fromPos: number;
	gradient: string;
	toPos: number;
}

const SWEEP_PATTERNS: readonly [SweepPattern, SweepPattern] = [
	{
		fromPos: 100,
		gradient:
			"linear-gradient(98deg, #000 0%, #000 34%, transparent 66%, transparent 100%)",
		toPos: 0,
	},
	{
		fromPos: 0,
		gradient:
			"linear-gradient(82deg, transparent 0%, transparent 34%, #000 66%, #000 100%)",
		toPos: 100,
	},
];

function applyFilter(
	slide: HTMLImageElement,
	blurPx: number,
	brightness: number
): void {
	slide.style.filter = `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(3)})`;
}

function applyMaskPosition(slide: HTMLImageElement, posPercent: number): void {
	slide.style.maskPosition = `${posPercent.toFixed(2)}% 0%`;
}

function isSlideReady(slide: HTMLImageElement): boolean {
	return slide.complete && slide.naturalWidth > 0;
}

function resetSlides(
	slides: readonly HTMLImageElement[],
	activeIndex: number
): void {
	for (let i = 0; i < slides.length; i++) {
		const slide = slides[i];
		if (!slide) {
			continue;
		}
		if (i === activeIndex) {
			gsap.set(slide, {
				autoAlpha: 1,
				clearProps: CLEAR_TRANSITION_PROPS,
				zIndex: 2,
			});
		} else {
			gsap.set(slide, {
				autoAlpha: 0,
				clearProps: CLEAR_TRANSITION_PROPS,
				zIndex: 1,
			});
		}
	}
}

export function initHeroReel(): void {
	const slides = Array.from(
		document.querySelectorAll<HTMLImageElement>("[data-hero-slide]")
	);
	if (slides.length < 2) {
		return;
	}

	const dissolveEase = CustomEase.create("heroDissolve", DISSOLVE_CURVE);
	const focusPullEase = CustomEase.create("heroFocusPull", FOCUS_PULL_CURVE);
	const matchMedia = gsap.matchMedia();

	matchMedia.add(
		{
			motion: "(prefers-reduced-motion: no-preference)",
			reduceMotion: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { reduceMotion } = context.conditions ?? {};
			if (reduceMotion) {
				resetSlides(slides, 0);
				return;
			}

			let activeIndex = 0;
			let transitionCount = 0;
			let disposed = false;
			let transitionTl: gsap.core.Timeline | null = null;
			let nextCall: gsap.core.Tween | null = null;

			resetSlides(slides, 0);

			const scheduleNext = (delayS: number) => {
				nextCall?.kill();
				if (disposed || document.hidden) {
					return;
				}
				nextCall = gsap.delayedCall(delayS, () => {
					void advanceSlide();
				});
			};

			const advanceSlide = async () => {
				if (disposed || document.hidden) {
					return;
				}

				const nextIndex = (activeIndex + 1) % slides.length;
				const currentSlide = slides[activeIndex];
				const nextSlide = slides[nextIndex];
				const sweep = SWEEP_PATTERNS[transitionCount % SWEEP_PATTERNS.length];

				if (!(currentSlide && nextSlide && sweep)) {
					return;
				}

				if (!isSlideReady(nextSlide)) {
					try {
						await nextSlide.decode();
					} catch {
						// Retry shortly if the browser has not finished fetching the asset.
					}
					if (disposed || document.hidden) {
						return;
					}
					if (!isSlideReady(nextSlide)) {
						scheduleNext(RETRY_LOAD_DELAY_S);
						return;
					}
				}

				const outgoingFilter = { blur: 0, brightness: 1 };
				const incomingFilter = { blur: 3, brightness: 1.04 };
				const maskState = { pos: sweep.fromPos };

				gsap.set(currentSlide, { zIndex: 2 });
				gsap.set(nextSlide, {
					autoAlpha: 0,
					maskImage: sweep.gradient,
					maskRepeat: "no-repeat",
					maskSize: "360% 100%",
					zIndex: 3,
				});
				applyMaskPosition(nextSlide, maskState.pos);
				applyFilter(currentSlide, outgoingFilter.blur, outgoingFilter.brightness);
				applyFilter(nextSlide, incomingFilter.blur, incomingFilter.brightness);

				transitionTl = gsap.timeline({
					onComplete: () => {
						gsap.set(currentSlide, {
							autoAlpha: 0,
							clearProps: CLEAR_TRANSITION_PROPS,
							zIndex: 1,
						});
						gsap.set(nextSlide, {
							clearProps: CLEAR_TRANSITION_PROPS,
							zIndex: 2,
						});
						activeIndex = nextIndex;
						transitionCount += 1;
						transitionTl = null;
						scheduleNext(SLIDE_HOLD_S);
					},
				});

				transitionTl.to(
					outgoingFilter,
					{
						blur: 2.5,
						brightness: 0.97,
						duration: TRANSITION_S,
						ease: dissolveEase,
						onUpdate: () => {
							applyFilter(
								currentSlide,
								outgoingFilter.blur,
								outgoingFilter.brightness
							);
						},
					},
					0
				);

				transitionTl.to(
					nextSlide,
					{
						autoAlpha: 1,
						duration: TRANSITION_S * 0.88,
						ease: dissolveEase,
					},
					0
				);

				transitionTl.to(
					maskState,
					{
						duration: TRANSITION_S,
						ease: dissolveEase,
						onUpdate: () => {
							applyMaskPosition(nextSlide, maskState.pos);
						},
						pos: sweep.toPos,
					},
					0
				);

				transitionTl.to(
					incomingFilter,
					{
						blur: 0,
						brightness: 1,
						duration: TRANSITION_S,
						ease: focusPullEase,
						onUpdate: () => {
							applyFilter(
								nextSlide,
								incomingFilter.blur,
								incomingFilter.brightness
							);
						},
					},
					0
				);
			};

			const handleVisibilityChange = () => {
				if (document.hidden) {
					nextCall?.pause();
					transitionTl?.pause();
					return;
				}
				transitionTl?.resume();
				if (transitionTl) {
					return;
				}
				if (nextCall) {
					nextCall.resume();
				} else {
					scheduleNext(SLIDE_HOLD_S);
				}
			};

			scheduleNext(INITIAL_HOLD_S);
			document.addEventListener("visibilitychange", handleVisibilityChange);

			const cleanup = () => {
				disposed = true;
				document.removeEventListener(
					"visibilitychange",
					handleVisibilityChange
				);
				nextCall?.kill();
				transitionTl?.kill();
				resetSlides(slides, 0);
			};

			window.addEventListener("pagehide", cleanup, { once: true });

			return cleanup;
		}
	);
}
