import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

const HERO_SETTLE_CURVE = "0.77, 0, 0.175, 1";
const UI_ENTER_CURVE = "0.23, 1, 0.32, 1";
const MIN_FULLSCREEN_SCALE = 1.06;
const HOLD_DURATION_S = 0.16;
const SETTLE_DURATION_S = 0.85;
const HEADER_OFFSET_S = 0.54;
const HEADER_DURATION_S = 0.28;
const SCROLL_CANCEL_THRESHOLD_PX = 12;

interface HeroRevealMetrics {
	copyDx: number;
	copyDy: number;
	dx: number;
	dy: number;
	insetX: number;
	insetY: number;
	radiusPx: number;
	scale: number;
	vh: number;
	vw: number;
}

interface MediaFrameState {
	dx: number;
	dy: number;
	insetX: number;
	insetY: number;
	radius: number;
	scale: number;
}

function applyMediaFrame(media: HTMLElement, state: MediaFrameState): void {
	media.style.transform = `translate3d(${state.dx.toFixed(2)}px, ${state.dy.toFixed(2)}px, 0px) scale(${state.scale.toFixed(6)})`;
	media.style.clipPath = `inset(${state.insetY.toFixed(2)}px ${state.insetX.toFixed(2)}px ${state.insetY.toFixed(2)}px ${state.insetX.toFixed(2)}px round ${state.radius.toFixed(2)}px)`;
}

function measureHeroMetrics(hero: HTMLElement): HeroRevealMetrics | null {
	const rect = hero.getBoundingClientRect();
	if (rect.width <= 0 || rect.height <= 0) {
		return null;
	}

	const vw = document.documentElement.clientWidth;
	const vh = window.innerHeight;
	const scale = Math.max(
		vw / rect.width,
		vh / rect.height,
		MIN_FULLSCREEN_SCALE
	);
	const dx = vw / 2 - (rect.left + rect.width / 2);
	const dy = vh / 2 - (rect.top + rect.height / 2);
	const insetX = Math.max(0, (rect.width - vw / scale) / 2);
	const insetY = Math.max(0, (rect.height - vh / scale) / 2);
	const heroStyles = getComputedStyle(hero);
	const isCentered = heroStyles.justifyContent === "center";
	const copyDx = isCentered ? Math.min(rect.left * 0.45, 16) : 0;
	const copyDy = isCentered ? dy : vh - rect.bottom;
	const radiusPx = Number.parseFloat(heroStyles.borderTopLeftRadius) || 32;

	return {
		copyDx,
		copyDy,
		dx,
		dy,
		insetX,
		insetY,
		radiusPx,
		scale,
		vh,
		vw,
	};
}

function readSavedMetrics(hero: HTMLElement): HeroRevealMetrics | null {
	const raw = hero.dataset.heroRevealMetrics;
	if (!raw) {
		return null;
	}

	try {
		const parsed = JSON.parse(raw) as Partial<HeroRevealMetrics>;
		const vw = document.documentElement.clientWidth;
		const vh = window.innerHeight;
		if (
			typeof parsed.insetX !== "number" ||
			typeof parsed.insetY !== "number" ||
			typeof parsed.dx !== "number" ||
			typeof parsed.dy !== "number" ||
			typeof parsed.scale !== "number" ||
			typeof parsed.copyDx !== "number" ||
			typeof parsed.copyDy !== "number" ||
			typeof parsed.radiusPx !== "number" ||
			parsed.vw !== vw ||
			parsed.vh !== vh
		) {
			return null;
		}
		return parsed as HeroRevealMetrics;
	} catch {
		return null;
	}
}

function clearRevealState(
	root: HTMLElement,
	hero: HTMLElement,
	media: HTMLElement,
	copy: HTMLElement,
	header: HTMLElement | null
): void {
	delete root.dataset.heroReveal;
	delete hero.dataset.heroRevealMetrics;
	gsap.set([media, copy], {
		clearProps: "transform,clipPath,transformOrigin",
	});
	if (header) {
		gsap.set(header, {
			clearProps: "transform,opacity,visibility,pointerEvents",
		});
	}
}

export function initHeroReveal(): void {
	const root = document.documentElement;
	const state = root.dataset.heroReveal;
	if (state !== "pending" && state !== "active") {
		return;
	}

	const hero = document.querySelector<HTMLElement>("[data-hero]");
	const media = document.querySelector<HTMLElement>("[data-hero-media]");
	const copy = document.querySelector<HTMLElement>("[data-hero-copy]");
	const header = document.querySelector<HTMLElement>("[data-site-header]");

	if (!(hero && media && copy)) {
		delete root.dataset.heroReveal;
		return;
	}

	if (window.scrollY > SCROLL_CANCEL_THRESHOLD_PX) {
		clearRevealState(root, hero, media, copy, header);
		return;
	}

	const heroSettleEase = CustomEase.create("heroSettle", HERO_SETTLE_CURVE);
	const uiEnterEase = CustomEase.create("uiEnter", UI_ENTER_CURVE);
	const matchMedia = gsap.matchMedia();

	matchMedia.add(
		{
			motion: "(prefers-reduced-motion: no-preference)",
			reduceMotion: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { reduceMotion } = context.conditions ?? {};
			if (reduceMotion) {
				clearRevealState(root, hero, media, copy, header);
				return;
			}

			const savedMetrics = readSavedMetrics(hero);
			if (!savedMetrics) {
				gsap.set([media, copy], { clearProps: "transform,clipPath" });
			}

			const metrics = savedMetrics ?? measureHeroMetrics(hero);
			if (!metrics) {
				clearRevealState(root, hero, media, copy, header);
				return;
			}

			if (header) {
				gsap.set(header, {
					autoAlpha: 0,
					pointerEvents: "none",
					y: -10,
				});
			}

			root.dataset.heroReveal = "running";
			media.style.transformOrigin = "50% 50%";

			const frameState: MediaFrameState = {
				dx: metrics.dx,
				dy: metrics.dy,
				insetX: metrics.insetX,
				insetY: metrics.insetY,
				radius: 0,
				scale: metrics.scale,
			};

			applyMediaFrame(media, frameState);

			const timeline = gsap.timeline({
				onComplete: () => {
					clearRevealState(root, hero, media, copy, header);
				},
			});

			timeline.addLabel("settle", HOLD_DURATION_S);

			timeline.to(
				frameState,
				{
					duration: SETTLE_DURATION_S,
					dx: 0,
					dy: 0,
					ease: heroSettleEase,
					insetX: 0,
					insetY: 0,
					onUpdate: () => {
						applyMediaFrame(media, frameState);
					},
					radius: metrics.radiusPx,
					scale: 1,
				},
				"settle"
			);

			timeline.fromTo(
				copy,
				{
					x: metrics.copyDx,
					y: metrics.copyDy,
				},
				{
					duration: SETTLE_DURATION_S,
					ease: heroSettleEase,
					x: 0,
					y: 0,
				},
				"settle"
			);

			if (header) {
				timeline.fromTo(
					header,
					{
						autoAlpha: 0,
						y: -10,
					},
					{
						autoAlpha: 1,
						duration: HEADER_DURATION_S,
						ease: uiEnterEase,
						onStart: () => {
							header.style.pointerEvents = "";
						},
						y: 0,
					},
					`settle+=${HEADER_OFFSET_S}`
				);
			}

			const handleScroll = () => {
				if (
					window.scrollY > SCROLL_CANCEL_THRESHOLD_PX &&
					timeline.isActive()
				) {
					timeline.timeScale(2.5);
				}
			};

			const initialWidth = window.innerWidth;
			const handleResize = () => {
				if (
					Math.abs(window.innerWidth - initialWidth) > 2 &&
					timeline.isActive()
				) {
					timeline.progress(1);
				}
			};

			window.addEventListener("scroll", handleScroll, { passive: true });
			window.addEventListener("resize", handleResize, { passive: true });

			return () => {
				window.removeEventListener("scroll", handleScroll);
				window.removeEventListener("resize", handleResize);
				timeline.kill();
				clearRevealState(root, hero, media, copy, header);
			};
		}
	);
}
