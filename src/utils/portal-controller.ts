import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createHeroPhotoFramePaths } from "@/utils/portal-motion";
import { initPortalRain } from "@/utils/portal-rain";

gsap.registerPlugin(ScrollTrigger);

const COVER_HOVER_KEYFRAMES: Keyframe[] = [
	{ offset: 0, transform: "rotateX(0deg)" },
	{ offset: 0.22, transform: "rotateX(-180deg)" },
	{ offset: 0.47, transform: "rotateX(-395deg)" },
	{ offset: 0.8, transform: "rotateX(-352deg)" },
	{ offset: 1, transform: "rotateX(-360deg)" },
];

type TileState = {
	el: HTMLElement;
	order: number;
	scatterX: number;
	scatterY: number;
	scatterScale: number;
	scatterRotation: number;
	scatterOpacity: number;
};

function num(el: HTMLElement, key: string, fallback: number): number {
	const v = Number.parseFloat(el.dataset[key] ?? "");
	return Number.isFinite(v) ? v : fallback;
}

export function mountPortalHero(): () => void {
	const hero = document.querySelector<HTMLElement>("[data-portal-hero]");
	if (!hero || hero.dataset.portalMounted === "true") return () => undefined;

	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const mobile = window.matchMedia("(max-width: 768px)").matches;
	if (reduced || mobile) {
		hero.classList.add("is-static-portal");
		return () => {
			hero.classList.remove("is-static-portal");
		};
	}

	hero.dataset.portalMounted = "true";
	const abort = new AbortController();
	const ctx = gsap.context(() => {}, hero);
	const rain = initPortalRain(hero, { enabled: true, intensity: 0.55 });

	const cover = hero.querySelector<HTMLElement>("[data-portal-cover]");
	const coverCards = Array.from(
		hero.querySelectorAll<HTMLElement>("[data-portal-cover-card]"),
	);
	const coverTiles = Array.from(
		hero.querySelectorAll<HTMLElement>(".portal-hero__cover-tile"),
	);
	const seamsStage = hero.querySelector<SVGGElement>(".portal-hero__puzzle-seams-stage");
	const backdrop = hero.querySelector<HTMLElement>(".portal-hero__backdrop");
	const mosaic = hero.querySelector<HTMLElement>("[data-portal-mosaic]");
	const mosaicGrid = hero.querySelector<HTMLElement>("[data-portal-mosaic-grid]");
	const mosaicComplete = hero.querySelector<HTMLElement>("[data-portal-mosaic-complete]");
	const mosaicLine = hero.querySelector<HTMLElement>("[data-portal-mosaic-line]");
	const photoFramePaths = Array.from(
		hero.querySelectorAll<SVGPathElement>("[data-portal-photo-frame] path"),
	);
	const introCards = Array.from(
		hero.querySelectorAll<HTMLElement>(".portal-hero__intro-card"),
	);
	const scrollHint = hero.querySelector<HTMLElement>("[data-portal-scroll-hint]");

	const tiles: TileState[] = Array.from(
		hero.querySelectorAll<HTMLElement>("[data-portal-tile]"),
	).map((el) => ({
		el,
		order: num(el, "order", 0),
		scatterX: num(el, "scatterX", 50),
		scatterY: num(el, "scatterY", 50),
		scatterScale: num(el, "scatterScale", 1),
		scatterRotation: num(el, "scatterRotation", 0),
		scatterOpacity: num(el, "scatterOpacity", 1),
	}));

	// 悬停单张卡片触发 3D 弹性翻牌（仅在未开始滚动翻面时生效）
	let scrollFlipped = false;
	const hoverAnims = new WeakMap<HTMLElement, Animation>();
	coverTiles.forEach((tile) => {
		const card = tile.querySelector<HTMLElement>("[data-portal-cover-card]");
		if (!card) return;
		tile.addEventListener(
			"mouseenter",
			() => {
				if (scrollFlipped) return;
				const prev = hoverAnims.get(card);
				if (prev && prev.playState === "running") return;
				const anim = card.animate(COVER_HOVER_KEYFRAMES, {
					duration: 920,
					easing: "ease-out",
				});
				hoverAnims.set(card, anim);
			},
			{ signal: abort.signal },
		);
	});

	// 视口可见性控制细雨 rAF
	let heroInView = true;
	let rainWanted = false;
	let lastRainActive = false;
	let lastHintHidden = false;
	const syncRain = () => {
		const next = rainWanted && heroInView;
		if (next === lastRainActive) return;
		lastRainActive = next;
		rain.setActive(next);
	};
	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) heroInView = entry.isIntersecting;
			syncRain();
		},
		{ rootMargin: "15% 0px" },
	);
	io.observe(hero);

	// 根据实测尺寸生成 8 条照片描边路径并构建完整滚动时间线
	const buildTimeline = () => {
		ctx.revert();
		if (!mosaic || !mosaicGrid || !mosaicComplete) return;

		const heroW = hero.clientWidth || window.innerWidth;
		const heroH = hero.clientHeight || window.innerHeight;
		const frameW = Math.max(1, mosaic.offsetWidth);
		const frameH = Math.max(1, mosaic.offsetHeight);
		const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

		// 照片描边 8 条路径
		const paths = createHeroPhotoFramePaths(frameW, frameH, 0.45 * rem, 0.75 * rem);
		photoFramePaths.forEach((path, i) => path.setAttribute("d", paths[i] ?? ""));

		// 计算照片态左移后的缩放与位置
		const guideCol = Math.min(heroW * 0.88, 1200);
		const targetPhotoW = Math.min(guideCol * 0.56, 700);
		const targetScale = Math.min(1, targetPhotoW / frameW, (heroH * 0.66) / frameH);
		const photoW = frameW * targetScale;
		const shiftX = -(guideCol - photoW) / 2;
		hero.style.setProperty("--portal-photo-w", `${Math.round(photoW)}px`);
		hero.style.setProperty("--portal-guide-col", `${Math.round(guideCol)}px`);

		ctx.add(() => {
			// 初始态：碎片散落全屏、完整图隐藏、票签隐藏
			gsap.set(mosaicGrid, { autoAlpha: 0 });
			gsap.set(mosaicComplete, { autoAlpha: 0 });
			gsap.set(backdrop, { opacity: 0 });
			gsap.set(seamsStage, { opacity: 0 });
			gsap.set(photoFramePaths, { strokeDashoffset: 1000 });
			gsap.set(introCards, { autoAlpha: 0, y: 28, rotate: 4 });
			gsap.set(coverCards, { rotateX: 0 });
			if (cover) gsap.set(cover, { autoAlpha: 1, "--cover-spacing": 1, "--cover-corners": 1 });

			for (const t of tiles) {
				const cellX = (Number.parseFloat(t.el.style.left) / 100) * frameW;
				const cellY = (Number.parseFloat(t.el.style.top) / 100) * frameH;
				const cellW = (Number.parseFloat(t.el.style.width) / 100) * frameW;
				const cellH = (Number.parseFloat(t.el.style.height) / 100) * frameH;
				const frameLeft = (heroW - frameW) / 2;
				const frameTop = (heroH - frameH) / 2;
				const targetX = (t.scatterX / 100) * heroW - (frameLeft + cellX + cellW / 2);
				const targetY = (t.scatterY / 100) * heroH - (frameTop + cellY + cellH / 2);

				gsap.set(t.el, {
					x: targetX,
					y: targetY,
					scale: t.scatterScale,
					rotation: t.scatterRotation,
					opacity: t.scatterOpacity,
					force3D: true,
				});
			}

			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: hero,
					start: "top top",
					end: () => `+=${Math.round(Math.max(2000, heroH * 2.5))}`,
					pin: true,
					scrub: 0.25,
					anticipatePin: 1,
					invalidateOnRefresh: true,
					onUpdate: (self) => {
						scrollFlipped = self.progress > 0.02;
						rainWanted = self.progress >= 0.72;
						syncRain();
						const hideHint = self.progress > 0.04;
						if (scrollHint && hideHint !== lastHintHidden) {
							lastHintHidden = hideHint;
							scrollHint.style.opacity = hideHint ? "0" : "1";
						}
					},
				},
			});

			// 阶段 1 (0.00 -> 0.22): 36 张淡蓝封面卡波浪式 3D 翻面，露出拼图缝线与散落碎片
			tl.to(
				coverCards,
				{
					rotateX: -180,
					duration: 0.18,
					ease: "power2.inOut",
					stagger: { amount: 0.09, from: "random" },
					force3D: true,
				},
				0,
			);
			tl.to(seamsStage, { opacity: 1, duration: 0.12 }, 0.06);
			tl.to(mosaicGrid, { autoAlpha: 1, duration: 0.06 }, 0.1);
			if (cover) {
				tl.to(cover, { autoAlpha: 0, duration: 0.08, ease: "power1.out" }, 0.18);
			}

			// 阶段 2 (0.24 -> 0.56): 24 块甘雨碎片仅用 GPU transform/opacity 错峰归位拼合（零 blur 开销）
			if (mosaicLine) {
				tl.to(mosaicLine, { autoAlpha: 0, scale: 0.94, duration: 0.12 }, 0.25);
			}
			const maxOrder = Math.max(1, tiles.length - 1);
			for (const t of tiles) {
				const startAt = 0.24 + (t.order / maxOrder) * 0.14;
				tl.to(
					t.el,
					{
						x: 0,
						y: 0,
						scale: 1,
						rotation: 0,
						opacity: 1,
						duration: 0.2,
						ease: "power3.out",
						force3D: true,
					},
					startAt,
				);
			}

			// 阶段 3 (0.56 -> 0.68): 完整高清图淡入、8 条描边路径从四角蔓延闭合、拼图底淡出
			tl.to(mosaicComplete, { autoAlpha: 1, duration: 0.06 }, 0.56);
			tl.to(mosaicGrid, { autoAlpha: 0, duration: 0.04 }, 0.59);
			tl.to(backdrop, { opacity: 1, duration: 0.1 }, 0.58);
			tl.to(
				photoFramePaths,
				{
					strokeDashoffset: 0,
					duration: 0.12,
					ease: "power2.inOut",
				},
				0.58,
			);

			// 阶段 4 (0.68 -> 0.88): 整图微倾左移成照片态，右侧「壹/贰/叁」剪纸票签错峰浮现
			tl.to(
				mosaic,
				{
					x: shiftX,
					scale: targetScale,
					rotation: -3,
					duration: 0.16,
					ease: "power2.inOut",
				},
				0.68,
			);
			tl.to(
				introCards,
				{
					autoAlpha: 1,
					y: 0,
					rotate: 0,
					duration: 0.12,
					stagger: 0.045,
					ease: "back.out(1.2)",
				},
				0.76,
			);
			// 尾部轻微驻留，让访客看清完整照片态与票签后再进入下方内容
			tl.to({}, { duration: 0.12 }, 0.9);
		});
	};

	const completeImg = mosaicComplete?.querySelector("img");
	if (completeImg && !completeImg.complete) {
		completeImg.addEventListener("load", () => buildTimeline(), {
			once: true,
			signal: abort.signal,
		});
	}
	buildTimeline();

	let resizeTimer = 0;
	window.addEventListener(
		"resize",
		() => {
			window.clearTimeout(resizeTimer);
			resizeTimer = window.setTimeout(() => {
				if (window.innerWidth <= 768) {
					ctx.revert();
					hero.classList.add("is-static-portal");
					rain.setActive(false);
				} else {
					hero.classList.remove("is-static-portal");
					buildTimeline();
					ScrollTrigger.refresh();
				}
			}, 180);
		},
		{ signal: abort.signal },
	);

	return () => {
		window.clearTimeout(resizeTimer);
		abort.abort();
		io.disconnect();
		rain.destroy();
		ctx.revert();
		delete hero.dataset.portalMounted;
	};
}
