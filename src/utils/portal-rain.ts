type RainConfig = {
	enabled?: boolean;
	intensity?: number;
	color?: string;
};

type RainDrop = {
	x: number;
	y: number;
	length: number;
	speed: number;
	width: number;
	alpha: number;
};

type SplashParticle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	radius: number;
	alpha: number;
};

export type PortalRainController = {
	setActive: (active: boolean) => void;
	destroy: () => void;
};

function createDrop(width: number, height: number, initial = false): RainDrop {
	return {
		x: Math.random() * width,
		y: initial ? Math.random() * height : -40 - Math.random() * height * 0.3,
		length: 14 + Math.random() * 32,
		speed: 5 + Math.random() * 7.5,
		width: 0.6 + Math.random() * 0.85,
		alpha: 0.16 + Math.random() * 0.32,
	};
}

function createSplash(x: number, y: number): SplashParticle {
	return {
		x,
		y: y - 1,
		vx: (Math.random() - 0.5) * 3.6,
		vy: -(1.4 + Math.random() * 3.2),
		life: 0,
		maxLife: 14 + Math.random() * 14,
		radius: 0.7 + Math.random() * 1.4,
		alpha: 0.22 + Math.random() * 0.3,
	};
}

export function initPortalRain(
	hero: HTMLElement,
	config: RainConfig,
): PortalRainController {
	const canvas = hero.querySelector<HTMLCanvasElement>("[data-portal-rain]");
	const context = canvas?.getContext("2d") ?? null;
	const abortController = new AbortController();
	const resizeObserver = new ResizeObserver(() => resize());
	const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
	let drops: RainDrop[] = [];
	let splashes: SplashParticle[] = [];
	let animationFrame = 0;
	let active = false;
	let width = 0;
	let height = 0;

	if (!canvas || !context || config.enabled === false) {
		return {
			setActive: () => undefined,
			destroy: () => abortController.abort(),
		};
	}

	function resize() {
		if (!canvas || !context) return;
		const bounds = canvas.getBoundingClientRect();
		width = Math.max(1, Math.round(bounds.width));
		height = Math.max(1, Math.round(bounds.height));
		const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		context.setTransform(dpr, 0, 0, dpr, 0, 0);
		const intensity = Math.min(1, Math.max(0, config.intensity ?? 0.55));
		const count = Math.max(14, Math.round(74 * intensity));
		drops = Array.from({ length: count }, () => createDrop(width, height, true));
		splashes = [];
	}

	function stop() {
		cancelAnimationFrame(animationFrame);
		animationFrame = 0;
		context?.clearRect(0, 0, width, height);
	}

	function draw() {
		if (!context || !active || document.hidden || reducedMotionQuery.matches) {
			stop();
			return;
		}
		context.clearRect(0, 0, width, height);
		context.lineCap = "round";
		const isDark = document.documentElement.classList.contains("dark");
		const stroke = config.color || (isDark ? "#93c5fd" : "#5b8cc9");
		context.strokeStyle = stroke;
		context.fillStyle = stroke;

		for (const drop of drops) {
			drop.x -= drop.speed * 0.13;
			drop.y += drop.speed;
			if (drop.y >= height - 1) {
				for (let i = 0; i < 4; i += 1) {
					splashes.push(createSplash(drop.x, height - 1));
				}
				Object.assign(drop, createDrop(width, height));
				drop.x = Math.random() * (width + 80);
				continue;
			}
			if (drop.x < -drop.length) {
				Object.assign(drop, createDrop(width, height));
				drop.x = Math.random() * (width + 80);
				continue;
			}
			context.globalAlpha = drop.alpha;
			context.lineWidth = drop.width;
			context.beginPath();
			context.moveTo(drop.x, drop.y);
			context.lineTo(drop.x + drop.length * 0.13, drop.y - drop.length);
			context.stroke();
		}

		for (let i = splashes.length - 1; i >= 0; i -= 1) {
			const p = splashes[i];
			p.life += 1;
			p.vy += 0.18;
			p.x += p.vx;
			p.y += p.vy;
			const rem = 1 - p.life / p.maxLife;
			if (rem <= 0) {
				splashes.splice(i, 1);
				continue;
			}
			context.globalAlpha = p.alpha * rem;
			context.beginPath();
			context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
			context.fill();
		}

		context.globalAlpha = 1;
		animationFrame = requestAnimationFrame(draw);
	}

	function start() {
		if (animationFrame || !active || document.hidden || reducedMotionQuery.matches) {
			return;
		}
		animationFrame = requestAnimationFrame(draw);
	}

	resize();
	resizeObserver.observe(canvas);
	document.addEventListener(
		"visibilitychange",
		() => (document.hidden ? stop() : start()),
		{ signal: abortController.signal },
	);

	return {
		setActive(nextActive) {
			active = nextActive;
			canvas.classList.toggle("is-active", active);
			if (active) start();
			else stop();
		},
		destroy() {
			active = false;
			stop();
			resizeObserver.disconnect();
			abortController.abort();
			drops = [];
			splashes = [];
			canvas.classList.remove("is-active");
		},
	};
}
