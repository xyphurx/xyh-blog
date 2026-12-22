import { startBlindsImageRail } from "@/utils/home-blinds-image-rail-controller";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const STANDS_STATE_EVENT = "home:stands-state";

type StandsStateDetail = {
	preload: boolean;
	active: boolean;
};

let activeCleanup: (() => void) | null = null;
let activeRoot: HTMLElement | null = null;

function readStandsDetail(event: Event): StandsStateDetail | null {
	if (!(event instanceof CustomEvent)) return null;
	const detail: unknown = event.detail;
	if (!detail || typeof detail !== "object") return null;
	const record = detail as { preload?: unknown; active?: unknown };
	return {
		preload: record.preload === true,
		active: record.active === true,
	};
}

export function teardownHomeStands(): void {
	activeCleanup?.();
	activeCleanup = null;
	activeRoot = null;
}

export function bootHomeStands(): void {
	const root = document.querySelector<HTMLElement>("[data-home-stands]");
	if (root === activeRoot) return;

	teardownHomeStands();
	if (!root) return;
	if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
		root.dataset.homeStandsActive = "false";
		return;
	}

	const track = root.querySelector<HTMLElement>("[data-scenes-stands-track]");
	if (!track) return;

	activeRoot = root;
	const abortController = new AbortController();
	const { signal } = abortController;
	const setRailPaused = startBlindsImageRail(root, track, signal);

	let hasLoadedImages = false;
	let isActive = false;

	const loadImages = (): void => {
		if (hasLoadedImages) return;
		hasLoadedImages = true;
		const images = root.querySelectorAll<HTMLImageElement>(
			"img[data-home-stand-src]",
		);
		for (const image of images) {
			const source = image.dataset.homeStandSrc;
			if (!source) continue;
			image.src = source;
			delete image.dataset.homeStandSrc;
		}
	};

	const syncRail = (): void => {
		setRailPaused(!(isActive && document.visibilityState === "visible"));
	};

	const applyState = (preload: boolean, active: boolean): void => {
		if (preload || active) loadImages();
		isActive = active;
		root.dataset.homeStandsActive = active ? "true" : "false";
		syncRail();
	};

	// 启动时先读 Hero 已有状态，防止挂载晚于首次派发而漏掉立起信号。
	const hero = document.querySelector<HTMLElement>("[data-home-hero]");
	applyState(
		hero?.dataset.standsPreload === "true",
		hero?.dataset.standsActive === "true",
	);

	document.addEventListener(
		STANDS_STATE_EVENT,
		(event) => {
			const detail = readStandsDetail(event);
			if (!detail) return;
			applyState(detail.preload, detail.active);
		},
		{ signal },
	);
	document.addEventListener("visibilitychange", syncRail, { signal });

	activeCleanup = () => {
		abortController.abort();
		setRailPaused(true);
		delete root.dataset.homeStandsActive;
	};
}
