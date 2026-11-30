import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

const DISSOLVE_CURVE = "0.45, 0, 0.2, 1";
const FOCUS_PULL_CURVE = "0.22, 1, 0.36, 1";
const INITIAL_HOLD_S = 4.1;
const SLIDE_HOLD_S = 3.2;
const TRANSITION_S = 1.55;
const DRIFT_BUFFER_S = 0.5;
const RETRY_LOAD_DELAY_S = 0.4;

interface CameraMove {
	fromScale: number;
	fromX: number;
	fromY: number;
	toScale: number;
	toX: number;
	toY: number;
}

const CAMERA_MOVES: readonly CameraMove[] = [
	{
		fromScale: 1.06,
		fromX: 0.45,
		fromY: 0.25,
		toScale: 1.105,
		toX: -0.6,
		toY: -0.3,
	},
	{
		fromScale: 1.105,
		fromX: -0.6,
		fromY: -0.25,
		toScale: 1.055,
		toX: 0.55,
		toY: 0.3,
	},
	{
		fromScale: 1.055,
		fromX: 0.6,
		fromY: 0.3,
		toScale: 1.105,
		toX: -0.5,
		toY: -0.25,
	},
	{
		fromScale: 1.1,
		fromX: -0.5,
		fromY: 0.2,
		toScale: 1.055,
		toX: 0.6,
		toY: -0.35,
	},
	{
		fromScale: 1.058,
		fromX: 0.5,
		fromY: -0.3,
		toScale: 1.105,
		toX: -0.6,
		toY: 0.25,
	},
];

function startCameraDrift(
	slide: HTMLImageElement,
	move: CameraMove,
	durationS: number
): gsap.core.Tween {
	return gsap.fromTo(
		slide,
		{
			scale: move.fromScale,
			transformOrigin: "50% 50%",
			xPercent: move.fromX,
			yPercent: move.fromY,
		},
		{
			duration: durationS,
			ease: "none",
			scale: move.toScale,
			xPercent: move.toX,
			yPercent: move.toY,
		}
	);
}

function applyFilter(
	slide: HTMLImageElement,
	blurPx: number,
	brightness: number
): void {
	slide.style.filter = `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(3)})`;
}

function isSlideReady(slide: HTMLImageElement): boolean {
	return slide.complete && slide.naturalWidth > 0;
}

function resetInactiveSlides(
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
				clearProps: "filter,xPercent,yPercent",
				scale: 1.06,
				zIndex: 2,
			});
		} else {
			gsap.set(slide, {
				autoAlpha: 0,
				clearProps: "filter,xPercent,yPercent",
				scale: 1.06,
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
				resetInactiveSlides(slides, 0);
				return;
			}

			let activeIndex = 0;
			let disposed = false;
			let activeDrift: gsap.core.Tween | null = null;
			let incomingDrift: gsap.core.Tween | null = null;
			let transitionTl: gsap.core.Timeline | null = null;
			let nextCall: gsap.core.Tween | null = null;

			resetInactiveSlides(slides, 0);

			const firstSlide = slides[0];
			const firstMove = CAMERA_MOVES[0];
			if (!(firstSlide && firstMove)) {
				return;
			}

			activeDrift = startCameraDrift(
				firstSlide,
				{
					...firstMove,
					fromX: 0,
					fromY: 0,
				},
				INITIAL_HOLD_S + TRANSITION_S + DRIFT_BUFFER_S
			);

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
				const move = CAMERA_MOVES[nextIndex % CAMERA_MOVES.length];

				if (!(currentSlide && nextSlide && move)) {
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

				const outgoingDrift = activeDrift;
				const incomingDuration =
					TRANSITION_S * 2 + SLIDE_HOLD_S + DRIFT_BUFFER_S;
				const outgoingFilter = { blur: 0, brightness: 1 };
				const incomingFilter = { blur: 4, brightness: 1.05 };

				gsap.set(currentSlide, { zIndex: 2 });
				gsap.set(nextSlide, {
					autoAlpha: 0,
					zIndex: 3,
				});
				applyFilter(currentSlide, outgoingFilter.blur, outgoingFilter.brightness);
				applyFilter(nextSlide, incomingFilter.blur, incomingFilter.brightness);

				incomingDrift = startCameraDrift(nextSlide, move, incomingDuration);

				transitionTl = gsap.timeline({
					onComplete: () => {
						outgoingDrift?.kill();
						gsap.set(currentSlide, {
							autoAlpha: 0,
							clearProps: "filter,xPercent,yPercent",
							scale: 1.06,
							zIndex: 1,
						});
						gsap.set(nextSlide, {
							clearProps: "filter",
							zIndex: 2,
						});
						activeIndex = nextIndex;
						activeDrift = incomingDrift;
						incomingDrift = null;
						transitionTl = null;
						scheduleNext(SLIDE_HOLD_S);
					},
				});

				transitionTl.to(
					outgoingFilter,
					{
						blur: 2.8,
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
						duration: TRANSITION_S,
						ease: dissolveEase,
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
					activeDrift?.pause();
					incomingDrift?.pause();
					transitionTl?.pause();
					return;
				}
				activeDrift?.resume();
				incomingDrift?.resume();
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
				activeDrift?.kill();
				incomingDrift?.kill();
				resetInactiveSlides(slides, 0);
			};

			window.addEventListener("pagehide", cleanup, { once: true });

			return cleanup;
		}
	);
}
