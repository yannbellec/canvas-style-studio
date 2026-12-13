// Small helpers around Obsidian's (undocumented) Canvas objects.
// The interfaces below only list the members this plugin reads or calls.

import { App, ItemView, WorkspaceLeaf } from "obsidian";
import { DATA_KEY, EdgeStyle, NodeStyle, cleanStyle, isEmpty } from "./model";

export interface CanvasItemData {
	id: string;
	type?: string;
	color?: string;
	fromEnd?: string;
	toEnd?: string;
	[key: string]: unknown;
}

export interface CanvasNode {
	canvas: Canvas;
	nodeEl: HTMLElement;
	x: number;
	y: number;
	width: number;
	height: number;
	color: string;
	unknownData?: Record<string, unknown>;
	getData(): CanvasItemData;
	setData(data: CanvasItemData): void;
	setColor?(color: string): void;
	moveAndResize(rect: { x: number; y: number; width: number; height: number }): void;
	render?(): void;
}

export interface CanvasEdge {
	canvas: Canvas;
	from: unknown;
	to: unknown;
	nodeEl?: undefined;
	lineGroupEl?: SVGElement;
	lineEndGroupEl?: SVGElement;
	labelElement?: { wrapperEl?: HTMLElement; containerEl?: HTMLElement };
	unknownData?: Record<string, unknown>;
	getData(): CanvasItemData;
	setData(data: CanvasItemData): void;
	render?(): void;
}

export interface CanvasMenu {
	canvas: Canvas;
	menuEl?: HTMLElement;
	render(...args: unknown[]): unknown;
}

export interface Canvas {
	nodes: Map<string, CanvasNode>;
	edges: Map<string, CanvasEdge>;
	selection: Set<CanvasNode | CanvasEdge>;
	menu: CanvasMenu;
	wrapperEl?: HTMLElement;
	requestSave(): void;
	posCenter(): { x: number; y: number };
	selectOnly(item: CanvasNode | CanvasEdge): void;
	deselectAll(): void;
	select?(item: CanvasNode | CanvasEdge): void;
	createTextNode(opts: { pos: { x: number; y: number }; size: { width: number; height: number }; text: string; focus?: boolean; save?: boolean }): CanvasNode;
	createGroupNode(opts: { pos: { x: number; y: number }; size: { width: number; height: number }; label: string; focus?: boolean; save?: boolean }): CanvasNode;
	importData(data: { nodes: unknown[]; edges: unknown[] }, clear?: boolean): void;
}

interface CanvasView extends ItemView {
	canvas?: Canvas;
}

export function isEdge(item: unknown): item is CanvasEdge {
	const i = item as Partial<CanvasEdge> | undefined;
	return !!i && i.from !== undefined && i.to !== undefined && !i.nodeEl;
}

export function isNode(item: unknown): item is CanvasNode {
	return !!item && !!(item as Partial<CanvasNode>).nodeEl;
}

function canvasOfView(view: unknown): Canvas | null {
	const v = view as CanvasView | null | undefined;
	if (v && typeof v.getViewType === "function" && v.getViewType() === "canvas" && v.canvas) return v.canvas;
	return null;
}

export function canvasOfLeaf(leaf: WorkspaceLeaf | null | undefined): Canvas | null {
	return canvasOfView(leaf?.view);
}

export function activeCanvas(app: App): Canvas | null {
	return canvasOfView(app.workspace.getActiveViewOfType(ItemView));
}

export function allCanvases(app: App): Canvas[] {
	return app.workspace
		.getLeavesOfType("canvas")
		.map(canvasOfLeaf)
		.filter((c): c is Canvas => !!c);
}

export function selectionOf(canvas: Canvas | null | undefined): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
	if (!canvas) return { nodes: [], edges: [] };
	const items: unknown[] = Array.from(canvas.selection ?? []);
	return { nodes: items.filter(isNode), edges: items.filter(isEdge) };
}

export function nodeType(node: CanvasNode): string {
	try {
		return node.getData().type ?? "text";
	} catch {
		return "text";
	}
}

function storedStyle<T>(item: { getData(): CanvasItemData } | undefined): T {
	try {
		const raw = item?.getData()?.[DATA_KEY];
		return raw && typeof raw === "object" ? ({ ...raw } as T) : ({} as T);
	} catch {
		return {} as T;
	}
}

export function getNodeStyle(node: CanvasNode | undefined): NodeStyle {
	return storedStyle<NodeStyle>(node);
}

export function getEdgeStyle(edge: CanvasEdge | undefined): EdgeStyle {
	return storedStyle<EdgeStyle>(edge);
}

/** Writes a style object into the node's saved data (kept in the .canvas file). */
export function writeNodeStyle(node: CanvasNode, style: NodeStyle) {
	const data: CanvasItemData = { ...node.getData() };
	const clean = cleanStyle(style);
	if (isEmpty(clean)) delete data[DATA_KEY];
	else data[DATA_KEY] = clean;
	node.setData(data);
}

export function writeEdgeStyle(edge: CanvasEdge, style: EdgeStyle, extra?: Record<string, string>) {
	const data: CanvasItemData = { ...edge.getData(), ...(extra ?? {}) };
	const clean = cleanStyle(style);
	if (isEmpty(clean)) delete data[DATA_KEY];
	else data[DATA_KEY] = clean;
	edge.setData(data);
}
