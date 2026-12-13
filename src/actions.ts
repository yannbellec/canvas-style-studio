// Commands that create and arrange things on the canvas (no toolbar needed).

import { Notice } from "obsidian";
import type CanvasStyleStudio from "./main";
import { Canvas, CanvasNode, activeCanvas, getNodeStyle, nodeType, selectionOf } from "./canvas";
import { MENU_SHAPES, ShapeId } from "./model";
import { Preset } from "./settings";
import { ListSuggestModal, TextPromptModal } from "./modals";

type Rect = { x: number; y: number; width: number; height: number };
type Side = "top" | "right" | "bottom" | "left";

export const CATEGORY_COLORS: { label: string; value: string }[] = [
	{ label: "No color", value: "" },
	{ label: "Red", value: "1" },
	{ label: "Orange", value: "2" },
	{ label: "Yellow", value: "3" },
	{ label: "Green", value: "4" },
	{ label: "Cyan", value: "5" },
	{ label: "Purple", value: "6" },
];

const rectOf = (n: CanvasNode): Rect => ({ x: n.x, y: n.y, width: n.width, height: n.height });

function bbox(nodes: CanvasNode[]): Rect {
	const x0 = Math.min(...nodes.map((n) => n.x));
	const y0 = Math.min(...nodes.map((n) => n.y));
	const x1 = Math.max(...nodes.map((n) => n.x + n.width));
	const y1 = Math.max(...nodes.map((n) => n.y + n.height));
	return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

function randomId(): string {
	return Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export class CanvasActions {
	constructor(private plugin: CanvasStyleStudio) {}

	private canvas(): Canvas | null {
		const c = activeCanvas(this.plugin.app);
		if (!c) new Notice("Open a canvas first");
		return c;
	}

	private move(nodes: CanvasNode[], place: (n: CanvasNode) => Partial<Rect>) {
		if (!nodes.length) return;
		for (const n of nodes) n.moveAndResize({ ...rectOf(n), ...place(n) });
		nodes[0].canvas.requestSave();
	}

	// ---------- create ----------

	/** New text card in the middle of the screen, with an optional preset or shape. */
	createCard(preset?: Preset, shape?: ShapeId) {
		const c = this.canvas();
		if (!c) return;
		const size = shape === "circle" ? { width: 220, height: 220 } : { width: 260, height: 160 };
		const center = c.posCenter();
		const node = c.createTextNode({ pos: { x: center.x - size.width / 2, y: center.y - size.height / 2 }, size, text: "", focus: false });
		if (preset) this.plugin.applyPreset(preset, [node], []);
		if (shape) this.plugin.updateNodes([node], (s) => ({ ...s, shape, align: "center", valign: "middle" }));
		c.selectOnly(node);
		c.requestSave();
	}

	pickPresetCard() {
		const presets = this.plugin.settings.presets.filter((p) => p.node);
		new ListSuggestModal(this.plugin.app, presets, (p) => p.name, (p) => this.createCard(p), "New card with preset...").open();
	}

	pickShapeCard() {
		new ListSuggestModal(this.plugin.app, MENU_SHAPES(), (s) => s.label, (s) => this.createCard(undefined, s.id), "New card with shape...").open();
	}

	/** A category box (Canvas group). Wraps the selected cards when there are any. */
	createCategory() {
		const c = this.canvas();
		if (!c) return;
		const cards = selectionOf(c).nodes.filter((n) => nodeType(n) !== "group");
		new TextPromptModal(this.plugin.app, "Category name", "", (label) => {
			new ListSuggestModal(this.plugin.app, CATEGORY_COLORS, (o) => o.label, (o) => this.placeCategory(c, cards, label, o.value), "Category color...").open();
		}, "Ideas, To do, Sources...").open();
	}

	private placeCategory(c: Canvas, cards: CanvasNode[], label: string, color: string) {
		let rect: Rect;
		if (cards.length) {
			const b = bbox(cards);
			const pad = 40;
			rect = { x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2 };
		} else {
			const center = c.posCenter();
			rect = { x: center.x - 300, y: center.y - 200, width: 600, height: 400 };
		}
		const group = c.createGroupNode({ pos: { x: rect.x, y: rect.y }, size: { width: rect.width, height: rect.height }, label, focus: false });
		if (color) group.setColor?.(color);
		c.requestSave();
		new Notice(`Category "${label}" created`);
	}

	// ---------- arrange ----------

	align(nodes: CanvasNode[], how: "left" | "center" | "right" | "top" | "middle" | "bottom") {
		if (nodes.length < 2) return void new Notice("Select at least 2 cards");
		const b = bbox(nodes);
		this.move(nodes, (n) => {
			switch (how) {
				case "left": return { x: b.x };
				case "center": return { x: b.x + b.width / 2 - n.width / 2 };
				case "right": return { x: b.x + b.width - n.width };
				case "top": return { y: b.y };
				case "middle": return { y: b.y + b.height / 2 - n.height / 2 };
				case "bottom": return { y: b.y + b.height - n.height };
			}
		});
	}

	distribute(nodes: CanvasNode[], axis: "x" | "y") {
		if (nodes.length < 3) return void new Notice("Select at least 3 cards");
		const size = axis === "x" ? "width" : "height";
		const sorted = [...nodes].sort((a, b) => a[axis] - b[axis]);
		const b = bbox(sorted);
		const total = sorted.reduce((s, n) => s + n[size], 0);
		const gap = ((axis === "x" ? b.width : b.height) - total) / (sorted.length - 1);
		let pos = axis === "x" ? b.x : b.y;
		const target = new Map<CanvasNode, number>();
		for (const n of sorted) {
			target.set(n, pos);
			pos += n[size] + gap;
		}
		this.move(sorted, (n) => ({ [axis]: target.get(n) }));
	}

	sameSize(nodes: CanvasNode[], what: "width" | "height" | "both") {
		if (nodes.length < 2) return void new Notice("Select at least 2 cards");
		const w = Math.max(...nodes.map((n) => n.width));
		const h = Math.max(...nodes.map((n) => n.height));
		this.move(nodes, () => (what === "width" ? { width: w } : what === "height" ? { height: h } : { width: w, height: h }));
	}

	grid(nodes: CanvasNode[]) {
		if (nodes.length < 2) return void new Notice("Select at least 2 cards");
		const sorted = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x);
		const b = bbox(sorted);
		const cols = Math.ceil(Math.sqrt(sorted.length));
		const cw = Math.max(...sorted.map((n) => n.width));
		const ch = Math.max(...sorted.map((n) => n.height));
		const gap = 40;
		this.move(sorted, (n) => {
			const i = sorted.indexOf(n);
			return { x: b.x + (i % cols) * (cw + gap), y: b.y + Math.floor(i / cols) * (ch + gap) };
		});
	}

	/** Draws arrows from card to card, in reading order (left to right, or top to bottom). */
	connect(nodes: CanvasNode[]) {
		if (nodes.length < 2) return void new Notice("Select at least 2 cards");
		const b = bbox(nodes);
		const horizontal = b.width >= b.height;
		const sorted = [...nodes].sort((p, q) => (horizontal ? p.x - q.x || p.y - q.y : p.y - q.y || p.x - q.x));
		const edges = [];
		for (let i = 0; i + 1 < sorted.length; i++) {
			const [a, z] = [sorted[i], sorted[i + 1]];
			const [fromSide, toSide] = this.sides(a, z);
			edges.push({ id: randomId(), fromNode: a.getData().id, fromSide, toNode: z.getData().id, toSide });
		}
		const c = nodes[0].canvas;
		c.importData({ nodes: [], edges }, false);
		c.requestSave();
	}

	private sides(a: CanvasNode, z: CanvasNode): [Side, Side] {
		const dx = z.x + z.width / 2 - (a.x + a.width / 2);
		const dy = z.y + z.height / 2 - (a.y + a.height / 2);
		if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["right", "left"] : ["left", "right"];
		return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
	}

	/** Selects every card that has the same shape, fill and color as the first selected card. */
	selectSimilar(nodes: CanvasNode[]) {
		const ref = nodes[0];
		if (!ref) return;
		const key = (n: CanvasNode) => {
			const s = getNodeStyle(n);
			return [s.shape ?? "", s.fill ?? "", s.fillColor ?? "", n.color ?? ""].join("|");
		};
		const k = key(ref);
		const c = ref.canvas;
		c.deselectAll();
		let count = 0;
		for (const n of c.nodes.values()) {
			if (key(n) === k) {
				c.select?.(n);
				count++;
			}
		}
		new Notice(`${count} similar cards selected`);
	}
}
