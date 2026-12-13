// Data model: what a style is, which values exist, and how a style is written to the DOM.

export const DATA_KEY = "styleStudio";

export type ShapeId =
	| "rectangle" | "rounded" | "pill" | "ellipse" | "circle"
	| "diamond" | "hexagon" | "octagon" | "pentagon" | "triangle" | "triangle-down"
	| "parallelogram" | "trapezoid" | "star" | "arrow-right" | "arrow-left" | "chevron"
	| "cylinder" | "document" | "speech" | "note" | "cross" | "cloud" | "shield"
	| "squircle" | "blob" | "slanted" | "process" | "doc" | "database" | "bubble";

export interface NodeStyle {
	fontSize?: number;
	fontFamily?: string;
	fontWeight?: number;
	italic?: boolean;
	underline?: boolean;
	strike?: boolean;
	textCase?: "upper" | "lower" | "capitalize" | "small-caps";
	align?: "left" | "center" | "right" | "justify";
	valign?: "top" | "middle" | "bottom";
	lineHeight?: number;
	letterSpacing?: number;
	textColor?: string;
	textShadow?: "soft" | "outline" | "neon" | "gradient";
	shape?: ShapeId;
	fill?: "none" | "soft" | "solid" | "gradient" | "aurora" | "neon" | "glass" | "paper" | "mesh" | "elevated" | "outline";
	fillColor?: string;
	borderStyle?: "solid" | "dashed" | "dotted" | "double" | "none";
	borderWidth?: number;
	borderColor?: string;
	radius?: number;
	shadow?: "none" | "soft" | "medium" | "strong" | "glow" | "retro" | "float" | "layered";
	opacity?: number;
	rotate?: number;
	padding?: number;
	motion?: "breathe" | "flow" | "float" | "orbit" | "shimmer";
	accent?: "top" | "left" | "spotlight" | "gradient-border";
	badge?: string;
	badgeColor?: string;
	progress?: number;
}

export interface EdgeStyle {
	width?: number;
	pattern?: "solid" | "dashed" | "dotted" | "dash-dot" | "long-dash";
	flow?: "none" | "slow" | "normal" | "fast" | "reverse";
	glow?: boolean;
	labelSize?: number;
	arrowSize?: number;
}

export interface Option<T> {
	value: T | undefined;
	label: string;
	icon?: string;
	/** Old value: still drawn, but no longer offered in menus. */
	legacy?: boolean;
}

/** The options shown in menus (old ones are hidden, except the one a card already uses). */
export function visible<T>(options: Option<T>[], current?: T): Option<T>[] {
	return options.filter((o) => !o.legacy || o.value === current);
}

// ---------- Fonts ----------

export const BUILTIN_FONTS: { id: string; label: string; css: string }[] = [
	{ id: "sans", label: "Sans serif", css: "var(--font-interface-theme, 'Inter'), -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
	{ id: "serif", label: "Serif", css: "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif" },
	{ id: "mono", label: "Monospace", css: "var(--font-monospace-theme, 'JetBrains Mono'), Menlo, Consolas, 'Courier New', monospace" },
	{ id: "rounded", label: "Rounded", css: "ui-rounded, 'SF Pro Rounded', 'Nunito', 'Varela Round', 'Arial Rounded MT Bold', system-ui, sans-serif" },
	{ id: "hand", label: "Handwritten", css: "'Segoe Print', 'Bradley Hand', 'Chalkboard SE', 'Comic Neue', 'Comic Sans MS', cursive" },
	{ id: "marker", label: "Marker", css: "'Permanent Marker', 'Marker Felt', 'Segoe Print', 'Comic Sans MS', cursive" },
	{ id: "condensed", label: "Condensed", css: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue Condensed', 'Avenir Next Condensed', sans-serif" },
	{ id: "display", label: "Display", css: "Impact, 'Haettenschweiler', 'Franklin Gothic Bold', 'Arial Black', sans-serif" },
	{ id: "elegant", label: "Elegant", css: "'Didot', 'Bodoni 72', 'Bodoni MT', 'Playfair Display', Georgia, serif" },
	{ id: "typewriter", label: "Typewriter", css: "'American Typewriter', 'Courier Prime', 'Courier New', monospace" },
];

export function fontCss(font: string): string {
	const b = BUILTIN_FONTS.find((f) => f.id === font);
	if (b) return b.css;
	// custom font family name typed by the user or picked from installed fonts
	return `'${font.replace(/'/g, "")}', var(--font-text)`;
}

export function fontLabel(font: string | undefined): string {
	if (!font) return "Default";
	return BUILTIN_FONTS.find((f) => f.id === font)?.label ?? font;
}

// ---------- Option lists ----------

export const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64, 80, 96, 128];

export const WEIGHTS: Option<number>[] = [
	{ value: undefined, label: "Default" },
	{ value: 100, label: "Thin" },
	{ value: 300, label: "Light" },
	{ value: 400, label: "Regular" },
	{ value: 500, label: "Medium" },
	{ value: 600, label: "Semibold" },
	{ value: 700, label: "Bold" },
	{ value: 800, label: "Extra bold" },
	{ value: 900, label: "Black" },
];

export const ALIGNS: Option<NodeStyle["align"]>[] = [
	{ value: undefined, label: "Default", icon: "align-left" },
	{ value: "left", label: "Left", icon: "align-left" },
	{ value: "center", label: "Center", icon: "align-center" },
	{ value: "right", label: "Right", icon: "align-right" },
	{ value: "justify", label: "Justify", icon: "align-justify" },
];

export const VALIGNS: Option<NodeStyle["valign"]>[] = [
	{ value: undefined, label: "Top (default)", icon: "align-vertical-justify-start" },
	{ value: "middle", label: "Middle", icon: "align-vertical-justify-center" },
	{ value: "bottom", label: "Bottom", icon: "align-vertical-justify-end" },
];

export const CASES: Option<NodeStyle["textCase"]>[] = [
	{ value: undefined, label: "Normal", icon: "type" },
	{ value: "upper", label: "UPPERCASE", icon: "case-upper" },
	{ value: "lower", label: "lowercase", icon: "case-lower" },
	{ value: "capitalize", label: "Capitalize Each Word", icon: "case-sensitive" },
	{ value: "small-caps", label: "Small caps", icon: "case-sensitive" },
];

export const LINE_HEIGHTS: Option<number>[] = [
	{ value: undefined, label: "Default" },
	{ value: 1, label: "Tight (1.0)" },
	{ value: 1.2, label: "Compact (1.2)" },
	{ value: 1.5, label: "Normal (1.5)" },
	{ value: 1.8, label: "Relaxed (1.8)" },
	{ value: 2.2, label: "Loose (2.2)" },
];

export const LETTER_SPACINGS: Option<number>[] = [
	{ value: undefined, label: "Default" },
	{ value: -0.05, label: "Tight" },
	{ value: 0.05, label: "Wide" },
	{ value: 0.12, label: "Wider" },
	{ value: 0.25, label: "Widest" },
];

export const TEXT_SHADOWS: Option<NodeStyle["textShadow"]>[] = [
	{ value: undefined, label: "None" },
	{ value: "soft", label: "Soft shadow" },
	{ value: "outline", label: "Outline" },
	{ value: "neon", label: "Neon glow" },
	{ value: "gradient", label: "Gradient text" },
];

export interface ShapeDef {
	id: ShapeId;
	label: string;
	icon: string;
	// "css" shapes keep the native card and only change its corners;
	// "svg" shapes are drawn with an SVG path (viewBox 0 0 100 100, stretched to the card).
	kind: "css" | "svg" | "px";
	path?: string;
	/** "px" shapes: drawn in real pixels so corners stay round at any card size. */
	build?: (w: number, h: number) => { body: string; extra?: string };
	/** Old shapes: still drawn on cards that use them, but no longer offered in menus. */
	legacy?: boolean;
	extra?: string; // decorative extra stroke (no fill), e.g. cylinder top rim
	pad?: [number, number, number?]; // inner padding for text: [top, sides, bottom] as fractions of the card height/width
}

function poly(points: [number, number][]): string {
	return "M" + points.map((p) => p.join(",")).join(" L") + " Z";
}

function star(n: number, outer: number, inner: number): string {
	const pts: [number, number][] = [];
	for (let i = 0; i < n * 2; i++) {
		const r = i % 2 === 0 ? outer : inner;
		const a = (Math.PI / n) * i - Math.PI / 2;
		pts.push([+(50 + r * Math.cos(a)).toFixed(2), +(52 + r * Math.sin(a)).toFixed(2)]);
	}
	return poly(pts);
}

// ---------- Pixel-space geometry (rounded, modern shapes) ----------

const f = (n: number) => +n.toFixed(2);

/** Closed polygon with every corner rounded by r pixels. */
function roundedPoly(pts: [number, number][], r: number): string {
	const n = pts.length;
	let d = "";
	for (let i = 0; i < n; i++) {
		const [px, py] = pts[(i - 1 + n) % n];
		const [cx, cy] = pts[i];
		const [nx, ny] = pts[(i + 1) % n];
		const l1 = Math.hypot(cx - px, cy - py);
		const l2 = Math.hypot(nx - cx, ny - cy);
		const rr = Math.min(r, l1 / 2, l2 / 2);
		const ax = cx + ((px - cx) / l1) * rr;
		const ay = cy + ((py - cy) / l1) * rr;
		const bx = cx + ((nx - cx) / l2) * rr;
		const by = cy + ((ny - cy) / l2) * rr;
		d += `${i === 0 ? "M" : "L"}${f(ax)},${f(ay)} Q${f(cx)},${f(cy)} ${f(bx)},${f(by)} `;
	}
	return d + "Z";
}

function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
	return roundedPoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
}

/** Superellipse ("squircle"), the smooth app-icon shape. */
function squircle(w: number, h: number): string {
	const n = 5;
	const pts: string[] = [];
	for (let i = 0; i < 96; i++) {
		const t = (i / 96) * Math.PI * 2;
		const c = Math.cos(t);
		const sn = Math.sin(t);
		const x = w / 2 + (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
		const y = h / 2 + (h / 2) * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
		pts.push(`${f(x)},${f(y)}`);
	}
	return "M" + pts.join(" L") + " Z";
}

/** Smooth closed curve through points (Catmull-Rom turned into cubic Beziers). */
function smoothClosed(pts: [number, number][]): string {
	const n = pts.length;
	let d = `M${f(pts[0][0])},${f(pts[0][1])} `;
	for (let i = 0; i < n; i++) {
		const p0 = pts[(i - 1 + n) % n];
		const p1 = pts[i];
		const p2 = pts[(i + 1) % n];
		const p3 = pts[(i + 2) % n];
		const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])} `;
	}
	return d + "Z";
}

const BLOB: [number, number][] = [
	[0.5, 0.02], [0.8, 0.08], [0.97, 0.35], [0.93, 0.7], [0.72, 0.95], [0.4, 0.98], [0.12, 0.82], [0.02, 0.5], [0.12, 0.18],
];

/** Shapes offered in menus (old shapes are hidden but still drawn). */
export const MENU_SHAPES = (): ShapeDef[] => SHAPES.filter((s) => !s.legacy);

export const SHAPES: ShapeDef[] = [
	{ id: "rectangle", label: "Card", icon: "rectangle-horizontal", kind: "css" },
	{ id: "rounded", label: "Soft rounded", icon: "square", kind: "css" },
	{ id: "pill", label: "Pill (start / end)", icon: "pill", kind: "css" },
	{ id: "ellipse", label: "Ellipse", icon: "circle", kind: "css", legacy: true, pad: [0.12, 0.12] },
	{ id: "circle", label: "Circle", icon: "circle", kind: "css", pad: [0.12, 0.12] },
	{ id: "squircle", label: "Squircle", icon: "squircle", kind: "px", pad: [0.08, 0.08], build: (w, h) => ({ body: squircle(w, h) }) },
	{ id: "blob", label: "Blob", icon: "egg", kind: "px", pad: [0.16, 0.14], build: (w, h) => ({ body: smoothClosed(BLOB.map(([x, y]) => [x * w, y * h])) }) },
	{ id: "diamond", label: "Decision (diamond)", icon: "diamond", kind: "px", pad: [0.2, 0.2], build: (w, h) => ({ body: roundedPoly([[w / 2, 1], [w - 1, h / 2], [w / 2, h - 1], [1, h / 2]], 14) }) },
	{ id: "hexagon", label: "Hexagon", icon: "hexagon", kind: "px", pad: [0.06, 0.16], build: (w, h) => {
		const k = Math.min(w * 0.2, h * 0.45);
		return { body: roundedPoly([[k, 1], [w - k, 1], [w - 1, h / 2], [w - k, h - 1], [k, h - 1], [1, h / 2]], 12) };
	} },
	{ id: "slanted", label: "Input / output (slanted)", icon: "rectangle-horizontal", kind: "px", pad: [0.06, 0.15], build: (w, h) => {
		const k = Math.min(w * 0.16, h * 0.4);
		return { body: roundedPoly([[k, 1], [w - 1, 1], [w - k, h - 1], [1, h - 1]], 12) };
	} },
	{ id: "process", label: "Predefined process", icon: "columns-3", kind: "px", pad: [0.06, 0.12], build: (w, h) => {
		const k = Math.min(w * 0.08, 22);
		return { body: roundedRect(1, 1, w - 2, h - 2, 14), extra: `M${f(k)},6 L${f(k)},${f(h - 6)} M${f(w - k)},6 L${f(w - k)},${f(h - 6)}` };
	} },
	{ id: "doc", label: "Document", icon: "file-text", kind: "px", pad: [0.06, 0.06, 0.18], build: (w, h) => {
		const r = 14;
		const b = h - Math.min(h * 0.12, 18);
		return { body: `M1,${r} Q1,1 ${r},1 L${f(w - r)},1 Q${f(w - 1)},1 ${f(w - 1)},${r} L${f(w - 1)},${f(b)} C${f(w * 0.75)},${f(b - h * 0.1)} ${f(w * 0.5)},${f(h + h * 0.04)} ${f(w * 0.25)},${f(b)} C${f(w * 0.12)},${f(b - h * 0.04)} ${f(w * 0.05)},${f(b - h * 0.02)} 1,${f(b)} Z` };
	} },
	{ id: "database", label: "Database", icon: "database", kind: "px", pad: [0.2, 0.06, 0.08], build: (w, h) => {
		const e = Math.min(h * 0.14, 26);
		return {
			body: `M1,${f(e)} C1,${f(-e / 3)} ${f(w - 1)},${f(-e / 3)} ${f(w - 1)},${f(e)} L${f(w - 1)},${f(h - e)} C${f(w - 1)},${f(h + e / 3)} 1,${f(h + e / 3)} 1,${f(h - e)} Z`,
			extra: `M1,${f(e)} C1,${f(e * 2.3)} ${f(w - 1)},${f(e * 2.3)} ${f(w - 1)},${f(e)}`,
		};
	} },
	{ id: "bubble", label: "Speech bubble", icon: "message-circle", kind: "px", pad: [0.04, 0.05, 0.24], build: (w, h) => {
		const t = Math.min(h * 0.2, 28);
		const r = 16;
		const bh = h - t;
		const tx = Math.min(w * 0.18, 60);
		return { body: `M${r},1 L${f(w - r)},1 Q${f(w - 1)},1 ${f(w - 1)},${r} L${f(w - 1)},${f(bh - r)} Q${f(w - 1)},${f(bh)} ${f(w - r)},${f(bh)} L${f(tx + 26)},${f(bh)} C${f(tx + 14)},${f(bh)} ${f(tx + 4)},${f(h - 6)} ${f(tx - 6)},${f(h - 1)} C${f(tx)},${f(bh + t * 0.5)} ${f(tx - 2)},${f(bh)} ${f(tx - 14)},${f(bh)} L${r},${f(bh)} Q1,${f(bh)} 1,${f(bh - r)} L1,${r} Q1,1 ${r},1 Z` };
	} },
	{ id: "octagon", label: "Octagon", icon: "octagon", kind: "svg", legacy: true, path: poly([[30, 0], [70, 0], [100, 30], [100, 70], [70, 100], [30, 100], [0, 70], [0, 30]]), pad: [0.1, 0.1] },
	{ id: "pentagon", label: "Pentagon", icon: "pentagon", kind: "svg", legacy: true, path: poly([[50, 0], [100, 38], [81, 100], [19, 100], [0, 38]]), pad: [0.3, 0.17, 0.04] },
	{ id: "triangle", label: "Triangle", icon: "triangle", kind: "svg", legacy: true, path: poly([[50, 0], [100, 100], [0, 100]]), pad: [0.5, 0.25, 0.03] },
	{ id: "triangle-down", label: "Triangle (down)", icon: "triangle", kind: "svg", legacy: true, path: poly([[0, 0], [100, 0], [50, 100]]), pad: [0.03, 0.25, 0.5] },
	{ id: "parallelogram", label: "Parallelogram (input/output)", icon: "rectangle-horizontal", kind: "svg", legacy: true, path: poly([[20, 0], [100, 0], [80, 100], [0, 100]]), pad: [0.06, 0.15] },
	{ id: "trapezoid", label: "Trapezoid", icon: "rectangle-horizontal", kind: "svg", legacy: true, path: poly([[18, 0], [82, 0], [100, 100], [0, 100]]), pad: [0.06, 0.18] },
	{ id: "star", label: "Star", icon: "star", kind: "svg", legacy: true, path: star(5, 50, 22), pad: [0.38, 0.3, 0.26] },
	{ id: "arrow-right", label: "Arrow right", icon: "arrow-big-right", kind: "svg", legacy: true, path: poly([[0, 25], [68, 25], [68, 0], [100, 50], [68, 100], [68, 75], [0, 75]]), pad: [0.27, 0.06] },
	{ id: "arrow-left", label: "Arrow left", icon: "arrow-big-left", kind: "svg", legacy: true, path: poly([[100, 25], [32, 25], [32, 0], [0, 50], [32, 100], [32, 75], [100, 75]]), pad: [0.27, 0.06] },
	{ id: "chevron", label: "Chevron (step)", icon: "chevron-right", kind: "svg", legacy: true, path: poly([[0, 0], [82, 0], [100, 50], [82, 100], [0, 100], [18, 50]]), pad: [0.06, 0.17] },
	{ id: "cylinder", label: "Cylinder (database)", icon: "database", kind: "svg", legacy: true, path: "M0,10 C0,-3 100,-3 100,10 L100,90 C100,103 0,103 0,90 Z", extra: "M0,10 C0,23 100,23 100,10", pad: [0.22, 0.05, 0.1] },
	{ id: "document", label: "Document", icon: "file", kind: "svg", legacy: true, path: "M0,0 L100,0 L100,86 C80,72 62,100 38,92 C22,87 10,84 0,90 Z", pad: [0.04, 0.05, 0.16] },
	{ id: "speech", label: "Speech bubble", icon: "message-square", kind: "svg", legacy: true, path: "M6,0 L94,0 Q100,0 100,6 L100,70 Q100,76 94,76 L42,76 L20,100 L24,76 L6,76 Q0,76 0,70 L0,6 Q0,0 6,0 Z", pad: [0.03, 0.04, 0.27] },
	{ id: "note", label: "Sticky note (folded corner)", icon: "sticky-note", kind: "svg", legacy: true, path: poly([[0, 0], [100, 0], [100, 82], [82, 100], [0, 100]]), extra: "M100,82 L82,82 L82,100", pad: [0.04, 0.04] },
	{ id: "cross", label: "Cross", icon: "plus", kind: "svg", legacy: true, path: poly([[33, 0], [67, 0], [67, 33], [100, 33], [100, 67], [67, 67], [67, 100], [33, 100], [33, 67], [0, 67], [0, 33], [33, 33]]), pad: [0.33, 0.06] },
	{ id: "cloud", label: "Cloud", icon: "cloud", kind: "svg", legacy: true, path: "M25,90 C8,90 0,78 4,66 C-4,54 6,38 20,40 C20,20 40,10 54,20 C62,6 84,8 88,26 C100,30 102,48 94,56 C102,70 92,88 76,86 C70,96 52,98 44,90 C38,94 30,94 25,90 Z", pad: [0.24, 0.16, 0.16] },
	{ id: "shield", label: "Shield", icon: "shield", kind: "svg", legacy: true, path: "M50,0 L100,12 L100,45 C100,75 75,92 50,100 C25,92 0,75 0,45 L0,12 Z", pad: [0.14, 0.12, 0.24] },
];

export const FILLS: Option<NodeStyle["fill"]>[] = [
	{ value: undefined, label: "Default", icon: "square" },
	{ value: "elevated", label: "Elevated", icon: "layers-2" },
	{ value: "soft", label: "Tinted", icon: "square" },
	{ value: "outline", label: "Outline", icon: "square-dashed" },
	{ value: "solid", label: "Solid color", icon: "square" },
	{ value: "glass", label: "Frosted glass", icon: "glass-water" },
	{ value: "gradient", label: "Soft gradient", icon: "blend" },
	{ value: "aurora", label: "Aurora", icon: "rainbow" },
	{ value: "mesh", label: "Mesh gradient", icon: "sparkles" },
	{ value: "neon", label: "Neon", icon: "zap" },
	{ value: "none", label: "Transparent", icon: "eye-off" },
	{ value: "paper", label: "Paper (lined)", icon: "notebook", legacy: true },
];

export const ACCENTS: Option<NodeStyle["accent"]>[] = [
	{ value: undefined, label: "None", icon: "circle-off" },
	{ value: "top", label: "Color bar on top", icon: "panel-top" },
	{ value: "left", label: "Color stripe on the left", icon: "panel-left" },
	{ value: "spotlight", label: "Spotlight glow", icon: "sun" },
	{ value: "gradient-border", label: "Gradient border", icon: "square-dashed-bottom" },
];

export interface BadgeDef { label: string; color: string; icon: string }

export const BADGES: BadgeDef[] = [
	{ label: "To do", color: "var(--color-blue)", icon: "circle" },
	{ label: "Doing", color: "var(--color-orange)", icon: "loader" },
	{ label: "Done", color: "var(--color-green)", icon: "circle-check" },
	{ label: "Important", color: "var(--color-red)", icon: "flame" },
	{ label: "Idea", color: "var(--color-purple)", icon: "lightbulb" },
	{ label: "Question", color: "var(--color-yellow)", icon: "circle-help" },
	{ label: "New", color: "var(--color-cyan)", icon: "sparkles" },
];

export const PROGRESS_STEPS = [0, 10, 25, 50, 75, 90, 100];

export const BORDER_STYLES: Option<NodeStyle["borderStyle"]>[] = [
	{ value: undefined, label: "Default" },
	{ value: "solid", label: "Solid" },
	{ value: "dashed", label: "Dashed" },
	{ value: "dotted", label: "Dotted" },
	{ value: "double", label: "Double", legacy: true },
	{ value: "none", label: "No border" },
];

export const BORDER_WIDTHS = [1, 2, 3, 4, 6, 8];
export const RADII = [0, 4, 8, 12, 16, 24, 32];
export const PADDINGS = [0, 4, 8, 16, 24, 32, 48];
export const OPACITIES = [1, 0.85, 0.7, 0.5, 0.3, 0.15];
export const ROTATIONS = [0, -15, -5, -2, 2, 5, 15, 45, 90];

export const MOTIONS: Option<NodeStyle["motion"]>[] = [
	{ value: undefined, label: "None", icon: "circle-off" },
	{ value: "breathe", label: "Breathing glow", icon: "heart-pulse" },
	{ value: "flow", label: "Flowing colors", icon: "waves" },
	{ value: "float", label: "Floating", icon: "cloud" },
	{ value: "orbit", label: "Orbiting light", icon: "orbit" },
	{ value: "shimmer", label: "Shimmer", icon: "sparkles" },
];

export const SHADOWS: Option<NodeStyle["shadow"]>[] = [
	{ value: undefined, label: "Default" },
	{ value: "none", label: "None (flat)" },
	{ value: "soft", label: "Subtle" },
	{ value: "layered", label: "Layered (realistic)" },
	{ value: "float", label: "Floating" },
	{ value: "glow", label: "Color glow" },
	{ value: "medium", label: "Medium", legacy: true },
	{ value: "strong", label: "Strong", legacy: true },
	{ value: "retro", label: "Retro (hard offset)", legacy: true },
];

export const EDGE_WIDTHS = [1, 2, 3, 4, 6, 8, 12];
export const EDGE_PATTERNS: Option<EdgeStyle["pattern"]>[] = [
	{ value: undefined, label: "Solid (default)" },
	{ value: "dashed", label: "Dashed" },
	{ value: "long-dash", label: "Long dash" },
	{ value: "dotted", label: "Dotted" },
	{ value: "dash-dot", label: "Dash dot" },
];
export const EDGE_FLOWS: Option<EdgeStyle["flow"]>[] = [
	{ value: undefined, label: "Off" },
	{ value: "slow", label: "Slow" },
	{ value: "normal", label: "Normal" },
	{ value: "fast", label: "Fast" },
	{ value: "reverse", label: "Reverse" },
];

// ---------- Colors ----------

export interface ColorDef { label: string; css: string }

export const COLORS: ColorDef[] = [
	{ label: "Red", css: "var(--color-red)" },
	{ label: "Orange", css: "var(--color-orange)" },
	{ label: "Yellow", css: "var(--color-yellow)" },
	{ label: "Green", css: "var(--color-green)" },
	{ label: "Cyan", css: "var(--color-cyan)" },
	{ label: "Blue", css: "var(--color-blue)" },
	{ label: "Purple", css: "var(--color-purple)" },
	{ label: "Pink", css: "var(--color-pink)" },
	{ label: "Accent", css: "var(--color-accent)" },
	{ label: "Normal text", css: "var(--text-normal)" },
	{ label: "Muted text", css: "var(--text-muted)" },
	{ label: "Faint text", css: "var(--text-faint)" },
	{ label: "Black", css: "#000000" },
	{ label: "White", css: "#ffffff" },
];

export function colorLabel(css: string | undefined): string {
	if (!css) return "Default";
	return COLORS.find((c) => c.css === css)?.label ?? css;
}

// ---------- Reading / writing style data ----------

export function cleanStyle<T extends object>(s: T): T {
	const out: Record<string, unknown> = {};
	for (const [k, v] of Object.entries(s) as [string, unknown][]) {
		if (v === undefined || v === null || v === "" || v === false) continue;
		out[k] = v;
	}
	return out as T;
}

export function isEmpty(s: object | undefined): boolean {
	return !s || Object.keys(s).length === 0;
}

// ---------- Applying to the DOM ----------

const SVG_NS = "http://www.w3.org/2000/svg";

function setVar(el: HTMLElement | SVGElement, name: string, value: string | number | undefined) {
	if (value === undefined || value === null || value === "") el.style.removeProperty(name);
	else el.style.setProperty(name, String(value));
}

function setAttr(el: Element, name: string, value: string | number | boolean | undefined) {
	if (value === undefined || value === null || value === "" || value === false) el.removeAttribute(name);
	else el.setAttribute(name, value === true ? "" : String(value));
}

const NODE_VARS = [
	"--ss-font-size", "--ss-font", "--ss-weight", "--ss-line-height", "--ss-letter-spacing",
	"--ss-text-color", "--ss-fill-color", "--ss-border-width", "--ss-border-color", "--ss-radius",
	"--ss-opacity", "--ss-rotate", "--ss-padding", "--ss-pad-y", "--ss-pad-x", "--ss-pad-b",
	"--ss-badge-color", "--ss-progress",
];

export function applyNodeStyle(nodeEl: HTMLElement, style: NodeStyle | undefined) {
	const s = style ?? {};
	for (const v of NODE_VARS) nodeEl.style.removeProperty(v);

	setAttr(nodeEl, "data-ss", !isEmpty(s));
	setAttr(nodeEl, "data-ss-size", s.fontSize !== undefined);
	setVar(nodeEl, "--ss-font-size", s.fontSize !== undefined ? `${s.fontSize}px` : undefined);
	setAttr(nodeEl, "data-ss-font", !!s.fontFamily);
	setVar(nodeEl, "--ss-font", s.fontFamily ? fontCss(s.fontFamily) : undefined);
	setAttr(nodeEl, "data-ss-weight", s.fontWeight !== undefined);
	setVar(nodeEl, "--ss-weight", s.fontWeight);
	setAttr(nodeEl, "data-ss-italic", !!s.italic);
	setAttr(nodeEl, "data-ss-underline", !!s.underline);
	setAttr(nodeEl, "data-ss-strike", !!s.strike);
	setAttr(nodeEl, "data-ss-case", s.textCase);
	setAttr(nodeEl, "data-ss-align", s.align);
	setAttr(nodeEl, "data-ss-valign", s.valign);
	setAttr(nodeEl, "data-ss-line-height", s.lineHeight !== undefined);
	setVar(nodeEl, "--ss-line-height", s.lineHeight);
	setAttr(nodeEl, "data-ss-letter-spacing", s.letterSpacing !== undefined);
	setVar(nodeEl, "--ss-letter-spacing", s.letterSpacing !== undefined ? `${s.letterSpacing}em` : undefined);
	setAttr(nodeEl, "data-ss-text-color", !!s.textColor);
	setVar(nodeEl, "--ss-text-color", s.textColor);
	setAttr(nodeEl, "data-ss-text-shadow", s.textShadow);

	const shape = SHAPES.find((x) => x.id === s.shape);
	setAttr(nodeEl, "data-ss-shape", shape && shape.id !== "rectangle" ? shape.id : undefined);
	setAttr(nodeEl, "data-ss-svg-shape", shape?.kind === "svg" || shape?.kind === "px");
	if (shape?.pad) {
		setVar(nodeEl, "--ss-pad-y", shape.pad[0]);
		setVar(nodeEl, "--ss-pad-x", shape.pad[1]);
		setVar(nodeEl, "--ss-pad-b", shape.pad[2] ?? shape.pad[0]);
	}
	renderShapeSvg(nodeEl, shape);

	setAttr(nodeEl, "data-ss-fill", s.fill);
	setAttr(nodeEl, "data-ss-fill-color", !!s.fillColor);
	setVar(nodeEl, "--ss-fill-color", s.fillColor);
	setAttr(nodeEl, "data-ss-border", s.borderStyle);
	setAttr(nodeEl, "data-ss-border-width", s.borderWidth !== undefined);
	setVar(nodeEl, "--ss-border-width", s.borderWidth !== undefined ? `${s.borderWidth}px` : undefined);
	setAttr(nodeEl, "data-ss-border-color", !!s.borderColor);
	setVar(nodeEl, "--ss-border-color", s.borderColor);
	setAttr(nodeEl, "data-ss-radius", s.radius !== undefined);
	setVar(nodeEl, "--ss-radius", s.radius !== undefined ? `${s.radius}px` : undefined);
	setAttr(nodeEl, "data-ss-shadow", s.shadow);
	setAttr(nodeEl, "data-ss-opacity", s.opacity !== undefined && s.opacity !== 1);
	setVar(nodeEl, "--ss-opacity", s.opacity);
	setAttr(nodeEl, "data-ss-rotate", !!s.rotate);
	setVar(nodeEl, "--ss-rotate", s.rotate ? `${s.rotate}deg` : undefined);
	setAttr(nodeEl, "data-ss-padding", s.padding !== undefined);
	setVar(nodeEl, "--ss-padding", s.padding !== undefined ? `${s.padding}px` : undefined);
	setAttr(nodeEl, "data-ss-motion", s.motion);
	setAttr(nodeEl, "data-ss-accent", s.accent);
	setVar(nodeEl, "--ss-badge-color", s.badgeColor);
	const prog = s.progress !== undefined ? Math.max(0, Math.min(100, s.progress)) : undefined;
	setVar(nodeEl, "--ss-progress", prog !== undefined ? `${prog}%` : undefined);
	renderDeco(nodeEl, s, prog);
	const spin = nodeEl.querySelector<SVGAnimationElement>(":scope > svg.ss-shape .ss-spin");
	if (spin) {
		const want = s.motion === "flow";
		if (want && spin.getAttribute("data-on") !== "1") { spin.setAttribute("data-on", "1"); try { spin.beginElement(); } catch { /* not ready */ } }
		if (!want && spin.getAttribute("data-on") === "1") { spin.removeAttribute("data-on"); try { spin.endElement(); } catch { /* not ready */ } }
	}
}

/** Accent, badge and progress bar live in one small overlay that never catches the mouse. */
function renderDeco(nodeEl: HTMLElement, s: NodeStyle, prog: number | undefined) {
	let deco = nodeEl.querySelector<HTMLElement>(":scope > .ss-deco");
	if (!s.accent && !s.badge && prog === undefined) {
		deco?.remove();
		return;
	}
	if (!deco) {
		deco = nodeEl.ownerDocument.createElement("div");
		deco.className = "ss-deco";
		deco.setAttribute("aria-hidden", "true");
	}
	// keep it just above the card body (Obsidian may add the body after us)
	const container = nodeEl.querySelector(":scope > .canvas-node-container");
	if (container && container.nextElementSibling !== deco) container.after(deco);
	else if (!container && deco.parentElement !== nodeEl) nodeEl.append(deco);
	let badge = deco.querySelector<HTMLElement>(":scope > .ss-badge");
	if (s.badge) {
		if (!badge) {
			badge = nodeEl.ownerDocument.createElement("span");
			badge.className = "ss-badge";
			deco.append(badge);
		}
		badge.textContent = s.badge;
	} else badge?.remove();
	let bar = deco.querySelector<HTMLElement>(":scope > .ss-progress");
	if (prog !== undefined) {
		if (!bar) {
			bar = nodeEl.ownerDocument.createElement("div");
			bar.className = "ss-progress";
			bar.append(nodeEl.ownerDocument.createElement("div"));
			deco.append(bar);
		}
		bar.setAttribute("data-done", prog >= 100 ? "1" : "0");
	} else bar?.remove();
}

let gradientCounter = 0;

const sizeWatchers = new WeakMap<HTMLElement, ResizeObserver>();

function nodeSize(nodeEl: HTMLElement): [number, number] {
	const w = parseFloat(nodeEl.style.width) || nodeEl.offsetWidth || 100;
	const h = parseFloat(nodeEl.style.height) || nodeEl.offsetHeight || 100;
	return [Math.max(w, 4), Math.max(h, 4)];
}

/** Redraws a pixel-space shape so its corners stay crisp at the card's real size. */
function drawPx(nodeEl: HTMLElement, svg: SVGSVGElement, shape: ShapeDef) {
	if (!shape.build) return;
	const [w, h] = nodeSize(nodeEl);
	const key = `${Math.round(w)}x${Math.round(h)}`;
	if (svg.getAttribute("data-size") === key) return;
	svg.setAttribute("data-size", key);
	svg.setAttribute("viewBox", `0 0 ${f(w)} ${f(h)}`);
	const { body, extra } = shape.build(w, h);
	svg.querySelector(".ss-shape-body")?.setAttribute("d", body);
	svg.querySelector(".ss-shape-orbit")?.setAttribute("d", body);
	const ex = svg.querySelector(".ss-shape-extra");
	if (ex) ex.setAttribute("d", extra ?? "");
}

function stopWatching(nodeEl: HTMLElement) {
	sizeWatchers.get(nodeEl)?.disconnect();
	sizeWatchers.delete(nodeEl);
}

function renderShapeSvg(nodeEl: HTMLElement, shape: ShapeDef | undefined) {
	let svg = nodeEl.querySelector<SVGSVGElement>(":scope > svg.ss-shape");
	const doc = nodeEl.ownerDocument;
	const drawable = shape && ((shape.kind === "svg" && shape.path) || (shape.kind === "px" && shape.build));
	if (!shape || !drawable) {
		svg?.remove();
		stopWatching(nodeEl);
		return;
	}
	if (svg && svg.getAttribute("data-shape") === shape.id) {
		if (shape.kind === "px") drawPx(nodeEl, svg, shape);
		return;
	}
	svg?.remove();
	stopWatching(nodeEl);
	svg = doc.createElementNS(SVG_NS, "svg");
	svg.setAttribute("class", "ss-shape");
	svg.setAttribute("data-shape", shape.id);
	svg.setAttribute("viewBox", "0 0 100 100");
	svg.setAttribute("preserveAspectRatio", "none");
	svg.setAttribute("aria-hidden", "true");
	const gid = `ss-grad-${++gradientCounter}`;
	const defs = doc.createElementNS(SVG_NS, "defs");
	const grad = doc.createElementNS(SVG_NS, "linearGradient");
	grad.setAttribute("id", gid);
	grad.setAttribute("x1", "0");
	grad.setAttribute("y1", "0");
	grad.setAttribute("x2", "1");
	grad.setAttribute("y2", "1");
	const s1 = doc.createElementNS(SVG_NS, "stop");
	s1.setAttribute("offset", "0");
	s1.setAttribute("class", "ss-stop-1");
	const s2 = doc.createElementNS(SVG_NS, "stop");
	s2.setAttribute("offset", "1");
	s2.setAttribute("class", "ss-stop-2");
	const sm = doc.createElementNS(SVG_NS, "stop");
	sm.setAttribute("offset", "0.5");
	sm.setAttribute("class", "ss-stop-m");
	grad.append(s1, sm, s2);
	const spin = doc.createElementNS(SVG_NS, "animateTransform");
	spin.setAttribute("attributeName", "gradientTransform");
	spin.setAttribute("type", "rotate");
	spin.setAttribute("from", "0 0.5 0.5");
	spin.setAttribute("to", "360 0.5 0.5");
	spin.setAttribute("dur", "8s");
	spin.setAttribute("repeatCount", "indefinite");
	spin.setAttribute("class", "ss-spin");
	spin.setAttribute("begin", "indefinite");
	grad.append(spin);
	defs.append(grad);
	svg.append(defs);
	const d = shape.path ?? "";
	const path = doc.createElementNS(SVG_NS, "path");
	path.setAttribute("class", "ss-shape-body");
	path.setAttribute("d", d);
	path.setAttribute("vector-effect", "non-scaling-stroke");
	path.style.setProperty("--ss-gradient", `url(#${gid})`);
	svg.append(path);
	const orbit = doc.createElementNS(SVG_NS, "path");
	orbit.setAttribute("class", "ss-shape-orbit");
	orbit.setAttribute("d", d);
	orbit.setAttribute("pathLength", "100");
	orbit.setAttribute("vector-effect", "non-scaling-stroke");
	svg.append(orbit);
	if (shape.extra || shape.kind === "px") {
		const extra = doc.createElementNS(SVG_NS, "path");
		extra.setAttribute("class", "ss-shape-extra");
		extra.setAttribute("d", shape.extra ?? "");
		extra.setAttribute("vector-effect", "non-scaling-stroke");
		svg.append(extra);
	}
	nodeEl.prepend(svg);
	if (shape.kind === "px") {
		const el = svg;
		drawPx(nodeEl, el, shape);
		const win = doc.defaultView;
		if (win?.ResizeObserver) {
			const ro = new win.ResizeObserver(() => drawPx(nodeEl, el, shape));
			ro.observe(nodeEl);
			sizeWatchers.set(nodeEl, ro);
		}
	}
}

/** The DOM parts of a canvas arrow that we style. */
export interface EdgeElements {
	lineGroupEl?: SVGElement;
	lineEndGroupEl?: SVGElement;
	labelElement?: { wrapperEl?: HTMLElement; containerEl?: HTMLElement };
}

const EDGE_VARS = ["--ss-edge-width", "--ss-arrow-size", "--ss-label-size"];

export function applyEdgeStyle(edge: EdgeElements, style: EdgeStyle | undefined) {
	const s = style ?? {};
	const els = [edge.lineGroupEl, edge.lineEndGroupEl].filter((x): x is SVGElement => !!x);
	for (const el of els) {
		for (const v of EDGE_VARS) el.style.removeProperty(v);
		setAttr(el, "data-ss-edge", !isEmpty(s));
		setAttr(el, "data-ss-edge-width", s.width !== undefined);
		setVar(el, "--ss-edge-width", s.width);
		setAttr(el, "data-ss-edge-pattern", s.pattern);
		setAttr(el, "data-ss-edge-flow", s.flow && s.flow !== "none" ? s.flow : undefined);
		setAttr(el, "data-ss-edge-glow", !!s.glow);
		setAttr(el, "data-ss-arrow-size", s.arrowSize !== undefined);
		setVar(el, "--ss-arrow-size", s.arrowSize);
	}
	const labelEl: HTMLElement | undefined = edge.labelElement?.wrapperEl ?? edge.labelElement?.containerEl;
	if (labelEl) {
		setAttr(labelEl, "data-ss-label-size", s.labelSize !== undefined);
		setVar(labelEl, "--ss-label-size", s.labelSize !== undefined ? `${s.labelSize}px` : undefined);
	}
}
