// A side panel that shows every style option of the selected cards / arrows,
// built only with Obsidian's own settings components (dropdowns, sliders, toggles).

import { ItemView, Setting, WorkspaceLeaf, setIcon, setTooltip } from "obsidian";
import type CanvasStyleStudio from "./main";
import { CanvasEdge, CanvasNode, getEdgeStyle, getNodeStyle, selectionOf } from "./canvas";
import {
	ALIGNS, BORDER_STYLES, BUILTIN_FONTS, CASES, COLORS, EDGE_FLOWS, EDGE_PATTERNS, EdgeStyle, FILLS, LETTER_SPACINGS,
	LINE_HEIGHTS, NodeStyle, Option, SHADOWS, MOTIONS, SHAPES, TEXT_SHADOWS, VALIGNS, WEIGHTS,
	ACCENTS, BADGES,
} from "./model";

export const INSPECTOR_VIEW = "canvas-style-studio-inspector";

export class InspectorView extends ItemView {
	private off: (() => void) | null = null;

	constructor(leaf: WorkspaceLeaf, private plugin: CanvasStyleStudio) {
		super(leaf);
		this.icon = "paintbrush";
	}

	getViewType() {
		return INSPECTOR_VIEW;
	}
	getDisplayText() {
		return "Canvas style";
	}

	async onOpen() {
		this.off = this.plugin.onSelectionChange(() => this.render());
		this.render();
	}

	async onClose() {
		this.off?.();
	}

	render() {
		const el = this.contentEl;
		const scroll = el.scrollTop;
		el.empty();
		el.addClass("ss-inspector");
		const canvas = this.plugin.currentCanvas();
		const { nodes, edges } = selectionOf(canvas);
		if (!canvas || (!nodes.length && !edges.length)) {
			el.createDiv({ cls: "ss-inspector-empty", text: "Select one or more cards or arrows on a canvas to style them here." });
			return;
		}
		const parts = [];
		if (nodes.length) parts.push(`${nodes.length} card${nodes.length > 1 ? "s" : ""}`);
		if (edges.length) parts.push(`${edges.length} arrow${edges.length > 1 ? "s" : ""}`);
		el.createDiv({ cls: "ss-inspector-title", text: parts.join(" + ") + " selected" });

		if (nodes.length) this.renderNode(el, nodes);
		if (edges.length) this.renderEdge(el, edges);
		this.renderFormat(el, nodes, edges);
		el.scrollTop = scroll;
	}

	// ---------- generic rows ----------

	private dropdown<T>(el: HTMLElement, name: string, options: Option<T>[], current: T | undefined, onChange: (v: T | undefined) => void) {
		new Setting(el).setName(name).addDropdown((d) => {
			for (const [i, o] of options.entries()) if (!o.legacy || o.value === current) d.addOption(String(i), o.label);
			const idx = options.findIndex((o) => o.value === current);
			if (idx < 0 && current !== undefined) {
				d.addOption("custom", String(current));
				d.setValue("custom");
			} else d.setValue(String(Math.max(0, idx)));
			d.onChange((v) => {
				if (v === "custom") return;
				onChange(options[parseInt(v)].value);
			});
		});
	}

	private slider(el: HTMLElement, name: string, min: number, max: number, step: number, current: number | undefined, fallback: number, onChange: (v: number | undefined) => void, unit = "") {
		const s = new Setting(el).setName(name);
		const valueEl = s.controlEl.createSpan({ cls: "ss-slider-value", text: current !== undefined ? `${current}${unit}` : "Default" });
		s.addSlider((sl) => {
			sl.setLimits(min, max, step).setValue(current ?? fallback);
			sl.onChange((v) => {
				valueEl.setText(`${v}${unit}`);
				onChange(v);
			});
		});
		// Recent Obsidian versions already print the slider value: keep only one.
		if (s.controlEl.querySelector(".slider-value")) valueEl.remove();
		s.addExtraButton((b) => b.setIcon("rotate-ccw").setTooltip("Default").onClick(() => onChange(undefined)));
	}

	private color(el: HTMLElement, name: string, current: string | undefined, onChange: (v: string | undefined) => void) {
		const s = new Setting(el).setName(name);
		s.settingEl.addClass("ss-color-setting");
		const row = s.descEl.createDiv({ cls: "ss-swatches" });
		const all = [...Array.from({ length: 6 }, (_, i) => ({ label: `Canvas color ${i + 1}`, css: `var(--canvas-color-${i + 1})` })), ...COLORS, ...this.plugin.settings.recentColors.map((c) => ({ label: c, css: c }))];
		for (const c of all) {
			const sw = row.createDiv({ cls: "ss-swatch" + (current === c.css ? " is-active" : "") });
			sw.style.setProperty("--ss-swatch", c.css);
			setTooltip(sw, c.label);
			sw.addEventListener("click", () => onChange(c.css));
		}
		s.addColorPicker((cp) => {
			if (current && /^#[0-9a-f]{6}$/i.test(current)) cp.setValue(current);
			cp.onChange((v) => {
				this.plugin.rememberColor(v);
				onChange(v);
			});
		});
		s.addExtraButton((b) => b.setIcon("rotate-ccw").setTooltip("Default").onClick(() => onChange(undefined)));
	}

	// ---------- cards ----------

	private renderNode(el: HTMLElement, nodes: CanvasNode[]) {
		const p = this.plugin;
		const st = getNodeStyle(nodes[0]);
		const set = <K extends keyof NodeStyle>(k: K, v: NodeStyle[K]) => p.updateNodes(nodes, (s) => ({ ...s, [k]: v }));

		new Setting(el).setName("Text").setHeading();
		this.slider(el, "Size", 6, 160, 1, st.fontSize, 16, (v) => set("fontSize", v), " px");
		const fonts: Option<string>[] = [
			{ value: undefined, label: "Default" },
			...BUILTIN_FONTS.map((f) => ({ value: f.id, label: f.label })),
			...p.settings.customFonts.map((f) => ({ value: f, label: f })),
		];
		this.dropdown(el, "Font", fonts, st.fontFamily, (v) => set("fontFamily", v));
		this.dropdown(el, "Weight", WEIGHTS, st.fontWeight, (v) => set("fontWeight", v));

		const styleRow = new Setting(el).setName("Style");
		const flag = (icon: string, label: string, on: boolean, fn: () => void) => {
			styleRow.addExtraButton((b) => {
				b.setIcon(icon).setTooltip(label).onClick(fn);
				b.extraSettingsEl.toggleClass("is-active", on);
			});
		};
		flag("bold", "Bold", (st.fontWeight ?? 400) >= 600, () => p.toggleBold(nodes));
		flag("italic", "Italic", !!st.italic, () => set("italic", !st.italic));
		flag("underline", "Underline", !!st.underline, () => set("underline", !st.underline));
		flag("strikethrough", "Strikethrough", !!st.strike, () => set("strike", !st.strike));

		const alignRow = new Setting(el).setName("Align");
		for (const o of ALIGNS.slice(1)) {
			alignRow.addExtraButton((b) => {
				b.setIcon(o.icon ?? "align-left").setTooltip(o.label).onClick(() => set("align", st.align === o.value ? undefined : o.value));
				b.extraSettingsEl.toggleClass("is-active", st.align === o.value);
			});
		}
		const valignRow = new Setting(el).setName("Vertical position");
		for (const o of VALIGNS) {
			valignRow.addExtraButton((b) => {
				b.setIcon(o.icon ?? "align-vertical-justify-start").setTooltip(o.label).onClick(() => set("valign", o.value));
				b.extraSettingsEl.toggleClass("is-active", st.valign === o.value);
			});
		}
		this.dropdown(el, "Letter case", CASES, st.textCase, (v) => set("textCase", v));
		this.dropdown(el, "Line spacing", LINE_HEIGHTS, st.lineHeight, (v) => set("lineHeight", v));
		this.dropdown(el, "Letter spacing", LETTER_SPACINGS, st.letterSpacing, (v) => set("letterSpacing", v));
		this.color(el, "Text color", st.textColor, (v) => set("textColor", v));
		this.dropdown(el, "Text effect", TEXT_SHADOWS, st.textShadow, (v) => set("textShadow", v));

		new Setting(el).setName("Shape").setHeading();
		const grid = el.createDiv({ cls: "ss-shape-grid" });
		const cur = st.shape ?? "rectangle";
		for (const sh of SHAPES.filter((x) => !x.legacy || x.id === cur)) {
			const b = grid.createDiv({ cls: "clickable-icon ss-shape-btn" + (cur === sh.id ? " is-active" : "") });
			setIcon(b, sh.icon);
			setTooltip(b, sh.label);
			b.addEventListener("click", () => p.setShape(nodes, sh.id));
		}

		new Setting(el).setName("Surface").setHeading();
		this.dropdown(el, "Surface", FILLS, st.fill, (v) => set("fill", v));
		this.color(el, "Color", st.fillColor, (v) => p.updateNodes(nodes, (s) => ({ ...s, fillColor: v, fill: v && !s.fill ? "soft" : s.fill })));
		this.dropdown(el, "Border style", BORDER_STYLES, st.borderStyle, (v) => set("borderStyle", v));
		this.slider(el, "Border thickness", 0, 16, 1, st.borderWidth, 1, (v) => set("borderWidth", v), " px");
		this.color(el, "Border color", st.borderColor, (v) => set("borderColor", v));
		this.slider(el, "Corners", 0, 64, 1, st.radius, 8, (v) => set("radius", v), " px");

		new Setting(el).setName("Accent, badge and progress").setHeading();
		this.dropdown(el, "Accent", ACCENTS, st.accent, (v) => set("accent", v));
		const badges: Option<string>[] = [{ value: undefined, label: "None" }, ...BADGES.map((b) => ({ value: b.label, label: b.label }))];
		this.dropdown(el, "Badge", badges, st.badge, (v) => {
			const b = BADGES.find((x) => x.label === v);
			p.updateNodes(nodes, (s) => ({ ...s, badge: v, badgeColor: b ? b.color : s.badgeColor }));
		});
		new Setting(el).setName("Badge text").addText((t) => {
			t.setPlaceholder("Your own label").setValue(st.badge ?? "");
			t.inputEl.addEventListener("change", () => set("badge", t.getValue().slice(0, 24) || undefined));
		});
		this.color(el, "Badge color", st.badgeColor, (v) => set("badgeColor", v));
		this.slider(el, "Progress", 0, 100, 5, st.progress, 0, (v) => set("progress", v), " %");

		new Setting(el).setName("Effects").setHeading();
		this.dropdown(el, "Shadow", SHADOWS, st.shadow, (v) => set("shadow", v));
		this.dropdown(el, "Animation", MOTIONS, st.motion, (v) => set("motion", v));
		this.slider(el, "Opacity", 5, 100, 5, st.opacity !== undefined ? Math.round(st.opacity * 100) : undefined, 100, (v) => set("opacity", v === undefined || v === 100 ? undefined : v / 100), " %");
		this.slider(el, "Rotation", -180, 180, 1, st.rotate, 0, (v) => set("rotate", v || undefined), " deg");
		this.slider(el, "Inner margin", 0, 96, 2, st.padding, 16, (v) => set("padding", v), " px");
	}

	// ---------- arrows ----------

	private renderEdge(el: HTMLElement, edges: CanvasEdge[]) {
		const p = this.plugin;
		const st = getEdgeStyle(edges[0]);
		const set = <K extends keyof EdgeStyle>(k: K, v: EdgeStyle[K]) => p.updateEdges(edges, (s) => ({ ...s, [k]: v }));
		new Setting(el).setName("Arrow").setHeading();
		this.slider(el, "Thickness", 1, 24, 1, st.width, 2, (v) => set("width", v), " px");
		this.dropdown(el, "Line pattern", EDGE_PATTERNS, st.pattern, (v) => set("pattern", v));
		this.dropdown(el, "Flow animation", EDGE_FLOWS, st.flow, (v) => set("flow", v));
		new Setting(el).setName("Glow").addToggle((t) => t.setValue(!!st.glow).onChange((v) => set("glow", v)));
		const data = edges[0].getData();
		const heads: Option<string>[] = [
			{ value: "none|none", label: "No arrow" },
			{ value: "none|arrow", label: "At the end" },
			{ value: "arrow|none", label: "At the start" },
			{ value: "arrow|arrow", label: "Both ends" },
		];
		this.dropdown(el, "Arrow heads", heads, `${data.fromEnd ?? "none"}|${data.toEnd ?? "arrow"}`, (v) => {
			const [f, t] = (v ?? "none|arrow").split("|");
			p.setArrowHeads(edges, f, t);
		});
		this.slider(el, "Arrow head size", 0.5, 4, 0.1, st.arrowSize, 1, (v) => set("arrowSize", v), "x");
		this.slider(el, "Label size", 8, 64, 1, st.labelSize, 14, (v) => set("labelSize", v), " px");
	}

	// ---------- format / presets ----------

	private renderFormat(el: HTMLElement, nodes: CanvasNode[], edges: CanvasEdge[]) {
		const p = this.plugin;
		new Setting(el).setName("Format").setHeading();
		new Setting(el)
			.addButton((b) => b.setIcon("copy").setTooltip("Copy style").onClick(() => p.copyStyle(nodes, edges)))
			.addButton((b) => b.setIcon("paintbrush").setTooltip("Paste style").setDisabled(!p.clipboard).onClick(() => p.pasteStyle(nodes, edges)))
			.addButton((b) => b.setIcon("eraser").setTooltip("Reset style").onClick(() => p.resetStyle(nodes, edges)))
			.addButton((b) => b.setButtonText("Save as preset").onClick(() => p.savePresetFrom(nodes, edges)));
		const presets = p.settings.presets.filter((x) => (nodes.length && x.node) || (edges.length && x.edge));
		if (presets.length) {
			const wrap = el.createDiv({ cls: "ss-preset-list" });
			for (const preset of presets) {
				const chip = wrap.createEl("button", { cls: "ss-preset-chip", text: preset.name });
				chip.addEventListener("click", () => p.applyPreset(preset, nodes, edges));
			}
		}
	}
}
