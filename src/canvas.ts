// Small helpers around Obsidian's (undocumented) Canvas objects.

import { App, ItemView, WorkspaceLeaf } from "obsidian";
import { DATA_KEY, EdgeStyle, NodeStyle, cleanStyle, isEmpty } from "./model";

export type CanvasNode = any;
export type CanvasEdge = any;
export type Canvas = any;

export function isEdge(item: any): boolean {
	return !!item && item.from !== undefined && item.to !== undefined && !item.nodeEl;
}

export function isNode(item: any): boolean {
	return !!item && !!item.nodeEl;
}

export function canvasOfLeaf(leaf: WorkspaceLeaf | null | undefined): Canvas | null {
	const view: any = leaf?.view;
	if (view && typeof view.getViewType === "function" && view.getViewType() === "canvas" && view.canvas) return view.canvas;
	return null;
}

export function activeCanvas(app: App): Canvas | null {
	const view: any = app.workspace.getActiveViewOfType(ItemView);
	if (view?.getViewType?.() === "canvas" && view.canvas) return view.canvas;
	return null;
}

export function allCanvases(app: App): Canvas[] {
	return app.workspace.getLeavesOfType("canvas").map(canvasOfLeaf).filter(Boolean);
}

export function selectionOf(canvas: Canvas | null): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
	if (!canvas) return { nodes: [], edges: [] };
	const items: any[] = Array.from(canvas.selection ?? []);
	return { nodes: items.filter(isNode), edges: items.filter(isEdge) };
}

export function nodeType(node: CanvasNode): string {
	try {
		return node.getData().type;
	} catch {
		return "text";
	}
}

export function getNodeStyle(node: CanvasNode): NodeStyle {
	try {
		return { ...(node.getData()?.[DATA_KEY] ?? {}) };
	} catch {
		return {};
	}
}

export function getEdgeStyle(edge: CanvasEdge): EdgeStyle {
	try {
		return { ...(edge.getData()?.[DATA_KEY] ?? {}) };
	} catch {
		return {};
	}
}

/** Writes a style object into the node's saved data (kept in the .canvas file). */
export function writeNodeStyle(node: CanvasNode, style: NodeStyle) {
	const data = { ...node.getData() };
	const clean = cleanStyle(style);
	if (isEmpty(clean)) delete data[DATA_KEY];
	else data[DATA_KEY] = clean;
	node.setData(data);
}

export function writeEdgeStyle(edge: CanvasEdge, style: EdgeStyle, extra?: Record<string, any>) {
	const data = { ...edge.getData(), ...(extra ?? {}) };
	const clean = cleanStyle(style);
	if (isEmpty(clean)) delete data[DATA_KEY];
	else data[DATA_KEY] = clean;
	edge.setData(data);
}
