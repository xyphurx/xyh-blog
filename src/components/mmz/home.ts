const clamp = (x: number) => Math.min(1, Math.max(0, x));
function ease(x: number) {
	const t = clamp(x);
	return t * t * (3 - 2 * t);
}

// Swup replaces the element itself. Each instance owns its listeners and timer.
class MmzHome extends HTMLElement {
	private dispose?: () => void;

	connectedCallback() {
		this.dispose?.();
		const controller = new AbortController();
		const { signal } = controller;
		const story = this.querySelector<HTMLElement>(".mmz-story");
		const stage = this.querySelector<HTMLElement>(".mmz-stage");
		const hero = this.querySelector<HTMLElement>(".mmz-postcard");
		const rail = this.querySelector<HTMLElement>(".mmz-rail");
		const track = this.querySelector<HTMLElement>(".mmz-track");
		const down = this.querySelector<HTMLButtonElement>("#mmz-scroll-down");
		const backToTop = document.getElementById("back-to-top-btn");
		const meter = this.querySelector(".mmz-meter span");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let observer: ResizeObserver | null = null;

		if (story && stage && hero && rail && track && down && meter) {
			const count = track.childElementCount;
			let distance = 0;
			let height = 0;
			let run = 0;
			let pinned = false;
			let dirty = true;
			let lastPosition = -1;

			const update = () => {
				frame = 0;
				const top = story.getBoundingClientRect().top;
				if (dirty) {
					dirty = false;
					lastPosition = -1;
					pinned = getComputedStyle(stage).position === "sticky";
					height = hero.offsetHeight;
					distance = Math.max(0, track.offsetWidth - rail.clientWidth);
					run = Math.max(distance, height);
					story.style.setProperty("--travel", run + "px");
					rail.tabIndex = pinned ? -1 : 0;
					if (pinned) rail.scrollLeft = 0;
				}
				story.toggleAttribute("data-cover", -top < height * (pinned ? 0.09 : 0.83));
				backToTop?.classList.toggle("hide", -top < height);
				const position = pinned ? clamp(-top / (height * 1.7 + run)) : rail.scrollLeft;
				if (position === lastPosition) return;
				lastPosition = position;
				const y = pinned ? Math.max(0, -top) : 0;
				const intro = y / height;
				const progress = clamp((pinned ? y - height : position) / (pinned ? run : distance || 1));
				const outro = (y - height - run) / (height * 0.7);
				const enter = ease(intro);
				const end = ease((outro - 0.13) / 0.65);
				const style = stage.style;
				style.setProperty("--enter", String(enter));
				style.setProperty("--cover-alpha", String(1 - ease((intro - 0.56) / 0.41)));
				style.setProperty("--ink", String(1 - ease(intro / 0.57)));
				style.setProperty("--wall-alpha", String(ease((intro - 0.46) / 0.52) * (1 - end)));
				style.setProperty("--shift", -progress * distance + "px");
				style.setProperty("--progress", String(progress));
				style.setProperty("--end", String(end));
				down.inert = intro > 0.45;
				const number = String(Math.round(progress * (count - 1)) + 1).padStart(2, "0");
				if (meter.textContent !== number) meter.textContent = number;
			};

			const queue = () => {
				if (!frame) frame = requestAnimationFrame(update);
			};
			observer = new ResizeObserver(() => {
				dirty = true;
				queue();
			});
			for (const element of [hero, track, rail, stage]) observer.observe(element);
			window.addEventListener("scroll", queue, { passive: true, signal });
			rail.addEventListener("scroll", queue, { passive: true, signal });
			down.addEventListener("click", () => {
				const target = pinned ? story : rail.parentElement!;
				window.scrollBy({
					top: target.getBoundingClientRect().top + (pinned ? height : -80),
					behavior: reduced.matches ? "instant" : "smooth",
				});
			}, { signal });
			story.classList.add("is-ready");
			update();
		}

		const dialog = this.querySelector<HTMLDialogElement>("dialog")!;
		const image = dialog.querySelector("img")!;
		const caption = dialog.querySelector("p")!;
		const photos = Array.from(this.querySelectorAll<HTMLButtonElement>(".mmz-fan-card"));
		let current = 0;
		function show(index: number) {
			current = (index + photos.length) % photos.length;
			const { photoSrc, photoTitle } = photos[current].dataset;
			image.src = photoSrc!;
			image.alt = photoTitle!;
			caption.textContent = photoTitle + "　/　" + photos.length;
			if (!dialog.open) dialog.showModal();
			if (!reduced.matches) {
				image.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1)" }],
					{ duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
			}
		}
		photos.forEach((photo, i) => photo.addEventListener("click", () => show(i), { signal }));
		dialog.addEventListener("click", (event) => {
			if (!(event.target instanceof Element)) return;
			const button = event.target.closest("button");
			if (event.target === dialog || button?.hasAttribute("data-close")) dialog.close();
			if (button?.dataset.step) show(current + Number(button.dataset.step));
		}, { signal });
		dialog.addEventListener("keydown", (event) => {
			if (event.key === "ArrowLeft") show(current - 1);
			if (event.key === "ArrowRight") show(current + 1);
		}, { signal });

		const uptime = this.querySelector<HTMLElement>("#mmz-uptime")!;
		const start = Date.parse(uptime.dataset.start + "T00:00:00+08:00");
		function tick() {
			const seconds = Math.max(0, Math.floor((Date.now() - start) / 1000));
			const clock = [3600, 60, 1].map((unit) =>
				String(Math.floor(seconds / unit) % (unit === 3600 ? 24 : 60)).padStart(2, "0"));
			uptime.textContent = "本站已运行 " + Math.floor(seconds / 86400) + " 天 " + clock.join(":");
		}
		tick();
		const timer = window.setInterval(tick, 1000);
		this.dispose = () => {
			controller.abort();
			observer?.disconnect();
			cancelAnimationFrame(frame);
			clearInterval(timer);
			if (dialog.open) dialog.close();
		};
	}

	disconnectedCallback() {
		this.dispose?.();
		this.dispose = undefined;
	}
}

if (!customElements.get("mmz-home")) customElements.define("mmz-home", MmzHome);
