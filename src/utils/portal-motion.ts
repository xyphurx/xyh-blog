export type HeroTileLayout = {
	row: number;
	column: number;
	order: number;
	scatterX: number;
	scatterY: number;
	scatterScale: number;
	scatterRotation: number;
	scatterBlur: number;
	scatterOpacity: number;
	scatterBrightness: number;
	zIndex: number;
};

type HeroTileLayoutOptions = {
	rows: number;
	columns: number;
	seed: number;
};

const SCATTER_COLUMNS = 4;
const SCATTER_ROWS = 3;
const SCATTER_JITTER = 0.78;

function createSeededRandom(seed: number) {
	let value = seed >>> 0;
	return () => {
		value += 0x6d2b79f5;
		let result = value;
		result = Math.imul(result ^ (result >>> 15), result | 1);
		result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
		return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
	};
}

export function createHeroTileLayout({
	rows,
	columns,
	seed,
}: HeroTileLayoutOptions): HeroTileLayout[] {
	const tileCount = Math.max(1, rows * columns);
	const random = createSeededRandom(seed);
	const order = Array.from({ length: tileCount }, (_, index) => index);

	for (let index = order.length - 1; index > 0; index--) {
		const swapIndex = Math.floor(random() * (index + 1));
		[order[index], order[swapIndex]] = [order[swapIndex], order[index]];
	}

	const revealOrder = new Map(
		order.map((tileIndex, index) => [tileIndex, index]),
	);
	return Array.from({ length: tileCount }, (_, index) => {
		const rank = revealOrder.get(index) ?? index;
		const zone = (rank * 5) % (SCATTER_COLUMNS * SCATTER_ROWS);
		const zoneColumn = zone % SCATTER_COLUMNS;
		const zoneRow = Math.floor(zone / SCATTER_COLUMNS);
		const scatterX =
			(zoneColumn + 0.5) * (100 / SCATTER_COLUMNS) +
			(random() - 0.5) * (100 / SCATTER_COLUMNS) * SCATTER_JITTER;
		const scatterY =
			(zoneRow + 0.5) * (100 / SCATTER_ROWS) +
			(random() - 0.5) * (100 / SCATTER_ROWS) * SCATTER_JITTER;
		const depth = random() ** 1.55;
		return {
			row: Math.floor(index / columns),
			column: index % columns,
			order: rank,
			scatterX: Number(Math.min(100, Math.max(0, scatterX)).toFixed(3)),
			scatterY: Number(Math.min(100, Math.max(0, scatterY)).toFixed(3)),
			scatterScale: Number((1.02 - depth * 0.46).toFixed(3)),
			scatterRotation: Number(
				((random() - 0.5) * 32 * (1 - depth * 0.55)).toFixed(3),
			),
			scatterBlur: Number((depth ** 1.35 * 7).toFixed(3)),
			scatterOpacity: Number((1 - depth * 0.5).toFixed(3)),
			scatterBrightness: Number((1 - depth * 0.45).toFixed(3)),
			zIndex: Math.round((1 - depth) * 30),
		};
	});
}

export function createHeroPhotoFramePaths(
	width: number,
	height: number,
	thickness: number,
	radius: number,
): string[] {
	const x0 = -thickness / 2;
	const y0 = -thickness / 2;
	const x1 = width + thickness / 2;
	const y1 = height + thickness / 2;
	const r = radius + thickness / 2;
	const cx = (x0 + x1) / 2;
	const cy = (y0 + y1) / 2;
	const k = r * (1 - Math.SQRT1_2);
	const f = (n: number) => Math.round(n * 100) / 100;
	return [
		`M ${f(x0 + k)} ${f(y0 + k)} A ${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} ${f(y0)} L ${f(cx)} ${f(y0)}`,
		`M ${f(x0 + k)} ${f(y0 + k)} A ${f(r)} ${f(r)} 0 0 0 ${f(x0)} ${f(y0 + r)} L ${f(x0)} ${f(cy)}`,
		`M ${f(x1 - k)} ${f(y0 + k)} A ${f(r)} ${f(r)} 0 0 0 ${f(x1 - r)} ${f(y0)} L ${f(cx)} ${f(y0)}`,
		`M ${f(x1 - k)} ${f(y0 + k)} A ${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y0 + r)} L ${f(x1)} ${f(cy)}`,
		`M ${f(x1 - k)} ${f(y1 - k)} A ${f(r)} ${f(r)} 0 0 0 ${f(x1)} ${f(y1 - r)} L ${f(x1)} ${f(cy)}`,
		`M ${f(x1 - k)} ${f(y1 - k)} A ${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(y1)} L ${f(cx)} ${f(y1)}`,
		`M ${f(x0 + k)} ${f(y1 - k)} A ${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} ${f(y1)} L ${f(cx)} ${f(y1)}`,
		`M ${f(x0 + k)} ${f(y1 - k)} A ${f(r)} ${f(r)} 0 0 0 ${f(x0)} ${f(y1 - r)} L ${f(x0)} ${f(cy)}`,
	];
}

const PUZZLE_COLUMNS = 18;
const PUZZLE_ROWS = 12;
const PUZZLE_SEED = 20261015;
const PUZZLE_CELL = 100;
const PUZZLE_TAB_WIDTH = 46;
const PUZZLE_TAB_DEPTH = 13;
const PUZZLE_TAB_TANGENT = 0.3642;

export type HeroPuzzleLayout = {
	viewBox: string;
	width: number;
	height: number;
	seams: string[];
};

const round = (value: number): number => Number(value.toFixed(2));

function createPuzzleSeam(options: {
	line: number;
	length: number;
	count: number;
	horizontal: boolean;
	random: () => number;
}): string {
	const { line, length, count, horizontal, random } = options;
	const half = PUZZLE_TAB_WIDTH / 2;
	const tangent = half * PUZZLE_TAB_TANGENT;
	const point = (along: number, across: number) =>
		horizontal
			? `${round(along)} ${round(across)}`
			: `${round(across)} ${round(along)}`;

	let d = `M ${point(0, line)}`;
	for (let index = 0; index < count; index += 1) {
		const center = (index + 0.5) * PUZZLE_CELL;
		const apex = line + (random() < 0.5 ? -1 : 1) * PUZZLE_TAB_DEPTH;
		const start = center - half;
		const end = center + half;
		d += ` L ${point(start, line)}`;
		d += ` C ${point(start + tangent, line)} ${point(center - tangent, apex)} ${point(center, apex)}`;
		d += ` C ${point(center + tangent, apex)} ${point(end - tangent, line)} ${point(end, line)}`;
	}
	return `${d} L ${point(length, line)}`;
}

export function createHeroPuzzleLayout(): HeroPuzzleLayout {
	const random = createSeededRandom(PUZZLE_SEED);
	const width = PUZZLE_COLUMNS * PUZZLE_CELL;
	const height = PUZZLE_ROWS * PUZZLE_CELL;
	const seams: string[] = [];

	for (let row = 0; row < PUZZLE_ROWS - 1; row += 1) {
		seams.push(
			createPuzzleSeam({
				line: (row + 1) * PUZZLE_CELL,
				length: width,
				count: PUZZLE_COLUMNS,
				horizontal: true,
				random,
			}),
		);
	}
	for (let column = 0; column < PUZZLE_COLUMNS - 1; column += 1) {
		seams.push(
			createPuzzleSeam({
				line: (column + 1) * PUZZLE_CELL,
				length: height,
				count: PUZZLE_ROWS,
				horizontal: false,
				random,
			}),
		);
	}

	return {
		viewBox: `0 0 ${width} ${height}`,
		width,
		height,
		seams,
	};
}
