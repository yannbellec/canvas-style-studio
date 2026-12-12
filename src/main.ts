import { Menu, Notice, Plugin, WorkspaceLeaf, debounce, setIcon, setTooltip } from "obsidian";
import { around } from "monkey-around";
import {
	Canvas, CanvasEdge, CanvasNode, activeCanvas, allCanvases, canvasOfLeaf, getEdgeStyle, getNodeStyle, selectionOf,
	writeEdgeStyle, writeNodeStyle,
} from "./canvas";
import { DATA_KEY, EdgeStyle, FONT_SIZES, NodeStyle, SHAPES, ShapeId, applyEdgeStyle, applyNodeStyle, cleanStyle } from "./model";
import { MenuBuilder, addSubmenu } from "./menus";
import { DEFAULT_SETTINGS, Preset, Settings, StudioSettingTab } from "./settings";
import { ListSuggestModal, TextPromptModal } from "./modals";
import { INSPECTOR_VIEW, InspectorView } from "./inspector";

export default class CanvasStyleStudio extends Plugin {
	settings: Settings = DEFAULT_SETTINGS;
	menus = new MenuBuilder(this);
	clipboard: { node?: NodeStyle; edge?: EdgeStyle } | null = null;
	lastCanvas: Canvas | null = null;
	private patchedCanvas = false;
	private patchedProtos = new WeakSet<object>();
	private selectionListeners = new Set<() => void>();

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new StudioSettingTab(this.app, this));
		this.registerView(INSPECTOR_VIEW, (leaf) => new InspectorView(leaf, this));

		this.app.workspace.onLayoutReady(() => this.tryPatch());
		this.registerEvent(this.app.workspace.on("layout-change", () => this.tryPatch()));
		this.registerEvent(
			this.app.workspace.on("active-leaf-change", (leaf) => {
				this.tryPatch();
				const c = canvasOfLeaf(leaf);
				if (c) {
					this.lastCanvas = c;
					this.notifySelection();
				}
			}),
		);

		this.registerContextMenus();
		this.registerCommands();
		this.addRibbonIcon("paintbrush", "Open canvas style inspector", () => this.openInspector());
	}

	onunload() {
		// Remove our marks from every open canvas so nothing is left behind.
		for (const c of allCanvases(this.app)) {
			for (const n of c.nodes?.values?.() ?? []) applyNodeStyle(n.nodeEl, undefined);
			for (const e of c.edges?.values?.() ?? []) applyEdgeStyle(e, undefined);
		}
	}

	async loadSettings() {
		const data = (await this.loadData()) ?? {};
		this.settings = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), data);
		this.settings.toolbar = Object.assign({}, DEFAULT_SETTINGS.toolbar, data.toolbar ?? {});
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	// ------------------------------------------------------------------
	// Patching Obsidian's canvas (internal API, done the same way as other canvas plugins)
	// ------------------------------------------------------------------

	private tryPatch() {
		const canvases = allCanvases(this.app);
		if (!canvases.length) return;
		if (!this.patchedCanvas) {
			this.patchCanvas(canvases[0]);
			this.patchedCanvas = true;
		}
		for (const c of canvases) this.applyAll(c);
	}

	private patchCanvas(canvas: Canvas) {
		const plugin = this;
		const canvasProto = Object.getPrototypeOf(canvas);
		const menuProto = Object.getPrototypeOf(canvas.menu);

		this.register(
			around(menuProto, {
				render(next: any) {
					return function (this: any, ...args: any[]) {
						const r = next.apply(this, args);
						try {
							plugin.decorateToolbar(this);
						} catch (e) {
							console.error("Canvas Style Studio: toolbar", e);
						}
						return r;
					};
				},
			}),
		);

		const after = (fn: (self: any, args: any[]) => void) => (next: any) =>
			function (this: any, ...args: any[]) {
				const r = next.apply(this, args);
				try {
					fn(this, args);
				} catch (e) {
					console.error("Canvas Style Studio", e);
				}
				return r;
			};

		this.register(
			around(canvasProto, {
				addNode: after((self, args) => plugin.applyNode(args[0])),
				addEdge: after((self, args) => plugin.applyEdge(args[0])),
				importData: after((self) => plugin.applyAll(self)),
				setData: after((self) => plugin.applyAll(self)),
				updateSelection: after((self) => {
					plugin.lastCanvas = self;
					plugin.notifySelection();
				}),
			}),
		);

		this.applyAll(canvas);
	}

	private patchItemProto(item: any, kind: "node" | "edge") {
		// Find the prototype that owns setData (each card type has its own class).
		let proto = Object.getPrototypeOf(item);
		while (proto && !Object.prototype.hasOwnProperty.call(proto, "setData")) proto = Object.getPrototypeOf(proto);
		if (!proto || this.patchedProtos.has(proto)) return;
		this.patchedProtos.add(proto);
		const plugin = this;
		const methods: Record<string, any> = {};
		for (const name of ["setData", "render", "initialize"]) {
			if (typeof proto[name] !== "function") continue;
			methods[name] = (next: any) =>
				function (this: any, ...args: any[]) {
					const r = next.apply(this, args);
					try {
						if (kind === "node") plugin.applyNode(this, false);
						else plugin.applyEdge(this, false);
					} catch (e) {
						console.error("Canvas Style Studio", e);
					}
					return r;
				};
		}
		// render may live on the class itself, not on the setData owner
		const own = Object.getPrototypeOf(item);
		if (own !== proto && typeof own.render === "function" && Object.prototype.hasOwnProperty.call(own, "render") && !this.patchedProtos.has(own)) {
			this.patchedProtos.add(own);
			this.register(
				around(own, {
					render: (next: any) =>
						function (this: any, ...args: any[]) {
							const r = next.apply(this, args);
							try {
								if (kind === "node") plugin.applyNode(this, false);
								else plugin.applyEdge(this, false);
							} catch (e) {
								console.error("Canvas Style Studio", e);
							}
							return r;
						},
				}),
			);
		}
		this.register(around(proto, methods));
	}

	applyNode(node: CanvasNode, patch = true) {
		if (!node?.nodeEl) return;
		if (patch) this.patchItemProto(node, "node");
		applyNodeStyle(node.nodeEl, node.unknownData?.[DATA_KEY] ?? getNodeStyle(node));
	}

	applyEdge(edge: CanvasEdge, patch = true) {
		if (!edge?.lineGroupEl) return;
		if (patch) this.patchItemProto(edge, "edge");
		applyEdgeStyle(edge, edge.unknownData?.[DATA_KEY] ?? getEdgeStyle(edge));
	}

	applyAll(canvas: Canvas) {
		if (!canvas) return;
		for (const n of canvas.nodes?.values?.() ?? []) this.applyNode(n);
		for (const e of canvas.edges?.values?.() ?? []) this.applyEdge(e);
	}

	// ------------------------------------------------------------------
	// Selection listeners (inspector)
	// ------------------------------------------------------------------

	onSelectionChange(fn: () => void): () => void {
		this.selectionListeners.add(fn);
		return () => this.selectionListeners.delete(fn);
	}

	notifySelection = debounce(() => {
		for (const fn of this.selectionListeners) fn();
	}, 60, true);

	currentCanvas(): Canvas | null {
		return activeCanvas(this.app) ?? (this.lastCanvas?.wrapperEl?.isConnected ? this.lastCanvas : null);
	}

	// ------------------------------------------------------------------
	// Writing styles
	// ------------------------------------------------------------------

	private save(canvas: Canvas | null) {
		canvas?.requestSave?.();
		this.notifySelection();
	}

	updateNodes(nodes: CanvasNode[], fn: (s: NodeStyle) => NodeStyle) {
		if (!nodes.length) return;
		for (const n of nodes) {
			writeNodeStyle(n, fn(getNodeStyle(n)));
			this.applyNode(n);
		}
		this.save(nodes[0].canvas);
	}

	updateEdges(edges: CanvasEdge[], fn: (s: EdgeStyle) => EdgeStyle, extra?: Record<string, any>) {
		if (!edges.length) return;
		for (const e of edges) {
			writeEdgeStyle(e, fn(getEdgeStyle(e)), extra);
			this.applyEdge(e);
		}
		this.save(edges[0].canvas);
	}

	setArrowHeads(edges: CanvasEdge[], fromEnd: string, toEnd: string) {
		this.updateEdges(edges, (s) => s, { fromEnd, toEnd });
		for (const e of edges) {
			try {
				e.render?.();
			} catch {
				/* ignore */
			}
		}
	}

	setShape(nodes: CanvasNode[], shape: ShapeId) {
		this.updateNodes(nodes, (s) => ({ ...s, shape: shape === "rectangle" ? undefined : shape }));
		if (shape === "circle" && this.settings.circleKeepsSquare) {
			for (const n of nodes) {
				const size = Math.max(n.width, n.height);
				try {
					n.moveAndResize({ x: n.x, y: n.y, width: size, height: size });
				} catch {
					/* ignore */
				}
			}
			this.save(nodes[0]?.canvas);
		}
	}

	stepFontSize(nodes: CanvasNode[], dir: 1 | -1) {
		this.updateNodes(nodes, (s) => {
			const cur = s.fontSize ?? this.defaultFontSize(nodes[0]);
			let next: number | undefined;
			if (dir > 0) next = FONT_SIZES.find((v) => v > cur) ?? Math.round(cur * 1.25);
			else next = [...FONT_SIZES].reverse().find((v) => v < cur) ?? Math.max(6, Math.round(cur * 0.8));
			return { ...s, fontSize: next };
		});
	}

	private defaultFontSize(node: CanvasNode): number {
		try {
			const el = node.nodeEl.querySelector(".canvas-node-content") ?? node.nodeEl;
			return Math.round(parseFloat(getComputedStyle(el).fontSize)) || 16;
		} catch {
			return 16;
		}
	}

	toggleBold(nodes: CanvasNode[]) {
		const bold = (getNodeStyle(nodes[0] ?? {}).fontWeight ?? 400) >= 600;
		this.updateNodes(nodes, (s) => ({ ...s, fontWeight: bold ? undefined : 700 }));
	}

	toggleFlag(nodes: CanvasNode[], key: "italic" | "underline" | "strike") {
		const on = !!getNodeStyle(nodes[0] ?? {})[key];
		this.updateNodes(nodes, (s) => ({ ...s, [key]: !on }));
	}

	copyStyle(nodes: CanvasNode[], edges: CanvasEdge[]) {
		this.clipboard = {
			node: nodes.length ? getNodeStyle(nodes[0]) : this.clipboard?.node,
			edge: edges.length ? getEdgeStyle(edges[0]) : this.clipboard?.edge,
		};
		new Notice("Style copied");
	}

	pasteStyle(nodes: CanvasNode[], edges: CanvasEdge[]) {
		if (!this.clipboard) {
			new Notice("Copy a style first");
			return;
		}
		const c = this.clipboard;
		if (c.node) this.updateNodes(nodes, () => ({ ...c.node }));
		if (c.edge) this.updateEdges(edges, () => ({ ...c.edge }));
	}

	resetStyle(nodes: CanvasNode[], edges: CanvasEdge[]) {
		this.updateNodes(nodes, () => ({}));
		this.updateEdges(edges, () => ({}));
	}

	applyPreset(p: Preset, nodes: CanvasNode[], edges: CanvasEdge[]) {
		if (p.node) {
			this.updateNodes(nodes, () => ({ ...p.node }));
			if (p.color !== undefined) for (const n of nodes) n.setColor?.(p.color);
			if (p.node.shape === "circle") this.setShape(nodes, "circle");
		}
		if (p.edge) this.updateEdges(edges, () => ({ ...p.edge }));
		this.save(nodes[0]?.canvas ?? edges[0]?.canvas);
	}

	savePresetFrom(nodes: CanvasNode[], edges: CanvasEdge[]) {
		const node = nodes.length ? cleanStyle(getNodeStyle(nodes[0])) : undefined;
		const edge = edges.length ? cleanStyle(getEdgeStyle(edges[0])) : undefined;
		const color = nodes.length ? nodes[0].color || undefined : undefined;
		new TextPromptModal(this.app, "Preset name", "", async (name) => {
			const preset: Preset = { name };
			if (node && Object.keys(node).length) preset.node = node;
			if (edge && Object.keys(edge).length) preset.edge = edge;
			if (color) preset.color = color;
			if (!preset.node && !preset.edge) {
				new Notice("This selection has no style to save yet");
				return;
			}
			const i = this.settings.presets.findIndex((x) => x.name === name);
			if (i >= 0) this.settings.presets[i] = preset;
			else this.settings.presets.push(preset);
			await this.saveSettings();
			new Notice(`Preset "${name}" saved`);
			this.notifySelection();
		}, "My style").open();
	}

	rememberColor(c: string) {
		const r = this.settings.recentColors.filter((x) => x !== c);
		r.unshift(c);
		this.settings.recentColors = r.slice(0, 8);
		void this.saveSettings();
	}

	// ------------------------------------------------------------------
	// UI: card toolbar (the small bar above selected cards)
	// ------------------------------------------------------------------

	private decorateToolbar(menu: any) {
		const el: HTMLElement | undefined = menu.menuEl;
		if (!el) return;
		el.querySelectorAll(".ss-toolbar-item").forEach((x) => x.remove());
		const { nodes, edges } = selectionOf(menu.canvas);
		if (!nodes.length && !edges.length) return;
		const t = this.settings.toolbar;

		const add = (icon: string, label: string, onClick: (btn: HTMLElement, evt: MouseEvent) => void) => {
			const btn = el.createEl("button", { cls: "clickable-icon ss-toolbar-item" });
			setIcon(btn, icon);
			setTooltip(btn, label, { placement: "top" });
			btn.addEventListener("click", (evt) => {
				evt.stopPropagation();
				onClick(btn, evt);
			});
			return btn;
		};
		const open = (btn: HTMLElement, build: (m: Menu) => void) => {
			const m = new Menu();
			build(m);
			const r = btn.getBoundingClientRect();
			btn.addClass("is-active");
			m.onHide(() => btn.removeClass("is-active"));
			m.showAtPosition({ x: r.left, y: r.bottom + 6 });
		};

		if (nodes.length) {
			if (t.quick) {
				add("a-arrow-down", "Smaller text", () => this.stepFontSize(nodes, -1));
				add("a-arrow-up", "Bigger text", () => this.stepFontSize(nodes, 1));
				const b = add("bold", "Bold", () => this.toggleBold(nodes));
				if ((getNodeStyle(nodes[0]).fontWeight ?? 400) >= 600) b.addClass("is-active");
			}
			if (t.text) add("type", "Text style", (btn) => open(btn, (m) => this.menus.textMenu(m, nodes)));
			if (t.shape) add("shapes", "Card shape", (btn) => open(btn, (m) => this.menus.shapeMenu(m, nodes)));
			if (t.look) add("paintbrush", "Card look", (btn) => open(btn, (m) => this.menus.lookMenu(m, nodes)));
		}
		if (edges.length && t.edge) add("spline", "Arrow style", (btn) => open(btn, (m) => this.menus.edgeMenu(m, edges)));
		if (t.format) add("paint-roller", "Format: copy, paste, presets", (btn) => open(btn, (m) => this.menus.formatMenu(m, nodes, edges)));
	}

	// ------------------------------------------------------------------
	// UI: right-click menus
	// ------------------------------------------------------------------

	private registerContextMenus() {
		const ws: any = this.app.workspace;
		const addStyle = (menu: Menu, nodes: CanvasNode[], edges: CanvasEdge[]) => {
			if (!this.settings.contextMenu || (!nodes.length && !edges.length)) return;
			menu.addSeparator();
			addSubmenu(menu, "Style", "paintbrush", (m) => this.menus.fullMenu(m, nodes, edges));
		};
		this.registerEvent(
			ws.on("canvas:node-menu", (menu: Menu, node: CanvasNode) => {
				const sel = selectionOf(node.canvas);
				const nodes = sel.nodes.includes(node) ? sel.nodes : [node];
				addStyle(menu, nodes, []);
			}),
		);
		this.registerEvent(
			ws.on("canvas:selection-menu", (menu: Menu, canvas: Canvas) => {
				const sel = selectionOf(canvas);
				addStyle(menu, sel.nodes, sel.edges);
			}),
		);
		this.registerEvent(ws.on("canvas:edge-menu", (menu: Menu, edge: CanvasEdge) => addStyle(menu, [], [edge])));
	}

	// ------------------------------------------------------------------
	// Commands (all can get a hotkey in Settings > Hotkeys)
	// ------------------------------------------------------------------

	private registerCommands() {
		const withSel = (fn: (nodes: CanvasNode[], edges: CanvasEdge[]) => void, needNodes = true) => (checking: boolean) => {
			const c = activeCanvas(this.app);
			if (!c) return false;
			const { nodes, edges } = selectionOf(c);
			if (needNodes ? !nodes.length : !nodes.length && !edges.length) return false;
			if (!checking) fn(nodes, edges);
			return true;
		};
		const cmd = (id: string, name: string, fn: (n: CanvasNode[], e: CanvasEdge[]) => void, needNodes = true) =>
			this.addCommand({ id, name, checkCallback: withSel(fn, needNodes) });

		cmd("text-bigger", "Bigger text", (n) => this.stepFontSize(n, 1));
		cmd("text-smaller", "Smaller text", (n) => this.stepFontSize(n, -1));
		cmd("toggle-bold", "Toggle bold", (n) => this.toggleBold(n));
		cmd("toggle-italic", "Toggle italic", (n) => this.toggleFlag(n, "italic"));
		cmd("toggle-underline", "Toggle underline", (n) => this.toggleFlag(n, "underline"));
		cmd("toggle-strike", "Toggle strikethrough", (n) => this.toggleFlag(n, "strike"));
		cmd("align-left", "Align text left", (n) => this.updateNodes(n, (s) => ({ ...s, align: "left" })));
		cmd("align-center", "Align text center", (n) => this.updateNodes(n, (s) => ({ ...s, align: "center" })));
		cmd("align-right", "Align text right", (n) => this.updateNodes(n, (s) => ({ ...s, align: "right" })));
		cmd("center-everything", "Center text horizontally and vertically", (n) =>
			this.updateNodes(n, (s) => ({ ...s, align: "center", valign: "middle" })),
		);
		cmd("copy-style", "Copy style", (n, e) => this.copyStyle(n, e), false);
		cmd("paste-style", "Paste style", (n, e) => this.pasteStyle(n, e), false);
		cmd("reset-style", "Reset style", (n, e) => this.resetStyle(n, e), false);
		cmd("save-preset", "Save selection style as preset", (n, e) => this.savePresetFrom(n, e), false);
		cmd(
			"apply-preset",
			"Apply preset...",
			(n, e) =>
				new ListSuggestModal<Preset>(this.app, this.settings.presets, (p) => p.name, (p) => this.applyPreset(p, n, e), "Choose a preset...").open(),
			false,
		);
		cmd("set-shape", "Set shape...", (n) =>
			new ListSuggestModal(this.app, SHAPES, (s) => s.label, (s) => this.setShape(n, s.id), "Choose a shape...").open(),
		);
		this.addCommand({ id: "open-inspector", name: "Open style inspector", callback: () => this.openInspector() });
	}

	async openInspector() {
		const existing = this.app.workspace.getLeavesOfType(INSPECTOR_VIEW)[0];
		if (existing) {
			this.app.workspace.revealLeaf(existing);
			return;
		}
		const leaf: WorkspaceLeaf | null = this.app.workspace.getRightLeaf(false);
		if (!leaf) return;
		await leaf.setViewState({ type: INSPECTOR_VIEW, active: true });
		this.app.workspace.revealLeaf(leaf);
	}
}
