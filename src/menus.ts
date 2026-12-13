// Builds native Obsidian menus (same look as every other Obsidian menu).

import { Menu, MenuItem } from "obsidian";
import type CanvasStyleStudio from "./main";
import { CanvasEdge, CanvasItemData, CanvasNode, getEdgeStyle, getNodeStyle } from "./canvas";
import {
	ALIGNS, BORDER_STYLES, BORDER_WIDTHS, BUILTIN_FONTS, CASES, COLORS, EDGE_FLOWS, EDGE_PATTERNS, EDGE_WIDTHS,
	EdgeStyle, FILLS, FONT_SIZES, LETTER_SPACINGS, LINE_HEIGHTS, NodeStyle, OPACITIES, Option, PADDINGS, RADII,
	ROTATIONS, SHADOWS, MOTIONS, SHAPES, TEXT_SHADOWS, VALIGNS, WEIGHTS, fontCss,
	ACCENTS, BADGES, PROGRESS_STEPS, visible,
} from "./model";
import { NumberPromptModal, TextPromptModal, pickColor } from "./modals";

type NodeKey = keyof NodeStyle;
type EdgeKey = keyof EdgeStyle;

function sub(menu: Menu, title: string, icon: string, build: (m: Menu) => void) {
	menu.addItem((item) => {
		item.setTitle(title).setIcon(icon);
		const withSub = item as MenuItem & { setSubmenu?: () => Menu };
		if (typeof withSub.setSubmenu === "function") {
			build(withSub.setSubmenu());
		} else {
			// Very old Obsidian: no submenus, open a separate menu instead.
			item.onClick((evt) => {
				const m = new Menu();
				build(m);
				m.showAtMouseEvent(evt as MouseEvent);
			});
		}
	});
}

function check(item: MenuItem, on: boolean) {
	item.setChecked(on);
}

function swatch(item: MenuItem, css: string) {
	item.setIcon("circle");
	const iconEl = (item as MenuItem & { iconEl?: HTMLElement }).iconEl;
	if (iconEl) {
		iconEl.addClass("ss-swatch-icon");
		iconEl.style.setProperty("--ss-swatch", css);
	}
}

export class MenuBuilder {
	constructor(private plugin: CanvasStyleStudio) {}

	private first(nodes: CanvasNode[]): NodeStyle {
		return nodes.length ? getNodeStyle(nodes[0]) : {};
	}

	private setNode<K extends NodeKey>(nodes: CanvasNode[], key: K, value: NodeStyle[K]) {
		this.plugin.updateNodes(nodes, (s) => ({ ...s, [key]: value }));
	}

	private optionList<K extends NodeKey>(m: Menu, nodes: CanvasNode[], key: K, options: Option<NodeStyle[K]>[]) {
		const cur = this.first(nodes)[key];
		for (const o of visible(options, cur)) {
			m.addItem((i) => {
				i.setTitle(o.label).onClick(() => this.setNode(nodes, key, o.value));
				if (o.icon) i.setIcon(o.icon);
				check(i, cur === o.value);
			});
		}
	}

	private numberList<K extends NodeKey>(m: Menu, nodes: CanvasNode[], key: K, values: number[], fmt: (n: number) => string, prompt: string, unit: string, withDefault = true) {
		const cur = this.first(nodes)[key] as unknown as number | undefined;
		if (withDefault) {
			m.addItem((i) => {
				i.setTitle("Default").onClick(() => this.setNode(nodes, key, undefined));
				check(i, cur === undefined);
			});
		}
		for (const v of values) {
			m.addItem((i) => {
				i.setTitle(fmt(v)).onClick(() => this.setNode(nodes, key, v as NodeStyle[K]));
				check(i, cur === v);
			});
		}
		m.addSeparator();
		m.addItem((i) =>
			i
				.setTitle("Custom...")
				.setIcon("pencil")
				.onClick(() => new NumberPromptModal(this.plugin.app, prompt, cur, (n) => this.setNode(nodes, key, n as NodeStyle[K]), unit).open()),
		);
	}

	colorList(m: Menu, current: string | undefined, apply: (css: string | undefined) => void) {
		m.addItem((i) => {
			i.setTitle("Default").setIcon("rotate-ccw").onClick(() => apply(undefined));
			check(i, !current);
		});
		m.addSeparator();
		for (let n = 1; n <= 6; n++) {
			const css = `var(--canvas-color-${n})`;
			m.addItem((i) => {
				i.setTitle(`Canvas color ${n}`).onClick(() => apply(css));
				swatch(i, css);
				check(i, current === css);
			});
		}
		m.addSeparator();
		for (const c of COLORS) {
			m.addItem((i) => {
				i.setTitle(c.label).onClick(() => apply(c.css));
				swatch(i, c.css);
				check(i, current === c.css);
			});
		}
		const recent = this.plugin.settings.recentColors;
		if (recent.length) {
			m.addSeparator();
			for (const c of recent) {
				m.addItem((i) => {
					i.setTitle(c).onClick(() => apply(c));
					swatch(i, c);
					check(i, current === c);
				});
			}
		}
		m.addSeparator();
		m.addItem((i) =>
			i
				.setTitle("Custom color...")
				.setIcon("pipette")
				.onClick(() =>
					pickColor(current, (hex) => {
						this.plugin.rememberColor(hex);
						apply(hex);
					}),
				),
		);
		m.addItem((i) =>
			i
				.setTitle("Type a color (hex, rgb, name)...")
				.setIcon("hash")
				.onClick(() =>
					new TextPromptModal(this.plugin.app, "Color", current ?? "", (v) => {
						this.plugin.rememberColor(v);
						apply(v);
					}, "#ff6600, rgb(0 128 255), tomato...").open(),
				),
		);
	}

	// ---------------- Card menus ----------------

	textMenu(m: Menu, nodes: CanvasNode[]) {
		const st = this.first(nodes);
		m.addItem((i) => i.setTitle("Bigger text").setIcon("a-arrow-up").onClick(() => this.plugin.stepFontSize(nodes, +1)));
		m.addItem((i) => i.setTitle("Smaller text").setIcon("a-arrow-down").onClick(() => this.plugin.stepFontSize(nodes, -1)));
		sub(m, "Text size", "a-large-small", (s) =>
			this.numberList(s, nodes, "fontSize", FONT_SIZES, (n) => `${n} px`, "Text size", "px"),
		);
		sub(m, "Font", "case-sensitive", (s) => {
			s.addItem((i) => {
				i.setTitle("Default").onClick(() => this.setNode(nodes, "fontFamily", undefined));
				check(i, !st.fontFamily);
			});
			s.addSeparator();
			for (const f of BUILTIN_FONTS) {
				s.addItem((i) => {
					i.setTitle(f.label).onClick(() => this.setNode(nodes, "fontFamily", f.id));
					(i as MenuItem & { titleEl?: HTMLElement }).titleEl?.style.setProperty("font-family", f.css);
					check(i, st.fontFamily === f.id);
				});
			}
			const custom = this.plugin.settings.customFonts;
			if (custom.length) {
				s.addSeparator();
				for (const f of custom) {
					s.addItem((i) => {
						i.setTitle(f).onClick(() => this.setNode(nodes, "fontFamily", f));
						(i as MenuItem & { titleEl?: HTMLElement }).titleEl?.style.setProperty("font-family", fontCss(f));
						check(i, st.fontFamily === f);
					});
				}
			}
			s.addSeparator();
			s.addItem((i) =>
				i
					.setTitle("Other font...")
					.setIcon("pencil")
					.onClick(() =>
						new TextPromptModal(this.plugin.app, "Font family name", st.fontFamily ?? "", (v) => this.setNode(nodes, "fontFamily", v), "Helvetica, Roboto, Comic Sans MS...").open(),
					),
			);
		});
		sub(m, "Weight", "bold", (s) => this.optionList(s, nodes, "fontWeight", WEIGHTS));
		m.addSeparator();
		m.addItem((i) => {
			i.setTitle("Bold").setIcon("bold").onClick(() => this.plugin.toggleBold(nodes));
			check(i, (st.fontWeight ?? 400) >= 600);
		});
		const toggles: [NodeKey, string, string][] = [
			["italic", "Italic", "italic"],
			["underline", "Underline", "underline"],
			["strike", "Strikethrough", "strikethrough"],
		];
		for (const [k, label, icon] of toggles) {
			m.addItem((i) => {
				i.setTitle(label).setIcon(icon).onClick(() => this.setNode(nodes, k, !st[k]));
				check(i, !!st[k]);
			});
		}
		sub(m, "Letter case", "case-upper", (s) => this.optionList(s, nodes, "textCase", CASES));
		m.addSeparator();
		sub(m, "Align text", "align-center", (s) => this.optionList(s, nodes, "align", ALIGNS));
		sub(m, "Vertical position", "align-vertical-justify-center", (s) => this.optionList(s, nodes, "valign", VALIGNS));
		sub(m, "Line spacing", "list", (s) => this.optionList(s, nodes, "lineHeight", LINE_HEIGHTS));
		sub(m, "Letter spacing", "move-horizontal", (s) => this.optionList(s, nodes, "letterSpacing", LETTER_SPACINGS));
		m.addSeparator();
		sub(m, "Text color", "baseline", (s) => this.colorList(s, st.textColor, (c) => this.setNode(nodes, "textColor", c)));
		sub(m, "Text effect", "sparkles", (s) => this.optionList(s, nodes, "textShadow", TEXT_SHADOWS));
	}

	shapeMenu(m: Menu, nodes: CanvasNode[]) {
		const cur = this.first(nodes).shape ?? "rectangle";
		for (const sh of SHAPES.filter((x) => !x.legacy || x.id === cur)) {
			m.addItem((i) => {
				i.setTitle(sh.label).setIcon(sh.icon).onClick(() => this.plugin.setShape(nodes, sh.id));
				check(i, cur === sh.id);
			});
		}
	}

	lookMenu(m: Menu, nodes: CanvasNode[]) {
		const st = this.first(nodes);
		sub(m, "Surface", "paint-bucket", (s) => this.optionList(s, nodes, "fill", FILLS));
		sub(m, "Color", "palette", (s) =>
			this.colorList(s, st.fillColor, (c) =>
				this.plugin.updateNodes(nodes, (x) => ({ ...x, fillColor: c, fill: c && !x.fill ? "soft" : x.fill })),
			),
		);
		sub(m, "Accent", "panel-top", (s) => this.optionList(s, nodes, "accent", ACCENTS));
		sub(m, "Badge", "tag", (s) => this.badgeMenu(s, nodes));
		sub(m, "Progress bar", "gauge", (s) => {
			s.addItem((i) => {
				i.setTitle("None").setIcon("circle-off").onClick(() => this.setNode(nodes, "progress", undefined));
				check(i, st.progress === undefined);
			});
			for (const v of PROGRESS_STEPS) {
				s.addItem((i) => {
					i.setTitle(`${v} %`).onClick(() => this.setNode(nodes, "progress", v));
					check(i, st.progress === v);
				});
			}
			s.addSeparator();
			s.addItem((i) =>
				i.setTitle("Custom...").setIcon("pencil").onClick(() =>
					new NumberPromptModal(this.plugin.app, "Progress (0 to 100 %)", st.progress, (n) => this.setNode(nodes, "progress", Math.max(0, Math.min(100, n))), "%").open(),
				),
			);
		});
		m.addSeparator();
		sub(m, "Border", "square-dashed", (s) => {
			this.optionList(s, nodes, "borderStyle", BORDER_STYLES);
			s.addSeparator();
			sub(s, "Thickness", "minus", (t) =>
				this.numberList(t, nodes, "borderWidth", BORDER_WIDTHS, (n) => `${n} px`, "Border thickness", "px"),
			);
			sub(s, "Color", "square", (t) => this.colorList(t, st.borderColor, (c) => this.setNode(nodes, "borderColor", c)));
		});
		sub(m, "Corners", "square-round-corner", (s) =>
			this.numberList(s, nodes, "radius", RADII, (n) => (n === 0 ? "Square (0 px)" : `${n} px`), "Corner radius", "px"),
		);
		sub(m, "Shadow", "layers", (s) => this.optionList(s, nodes, "shadow", SHADOWS));
		sub(m, "Animation", "sparkles", (s) => this.optionList(s, nodes, "motion", MOTIONS));
		m.addSeparator();
		sub(m, "Opacity", "eye", (s) =>
			this.numberList(s, nodes, "opacity", OPACITIES, (n) => `${Math.round(n * 100)} %`, "Opacity (0 to 100 %)", "%", false),
		);
		sub(m, "Rotation", "rotate-cw", (s) =>
			this.numberList(s, nodes, "rotate", ROTATIONS, (n) => `${n} deg`, "Rotation", "degrees", false),
		);
		sub(m, "Inner margin", "scan", (s) =>
			this.numberList(s, nodes, "padding", PADDINGS, (n) => `${n} px`, "Inner margin", "px"),
		);
	}

	badgeMenu(m: Menu, nodes: CanvasNode[]) {
		const st = this.first(nodes);
		m.addItem((i) => {
			i.setTitle("No badge").setIcon("circle-off").onClick(() => this.plugin.updateNodes(nodes, (x) => ({ ...x, badge: undefined, badgeColor: undefined })));
			check(i, !st.badge);
		});
		m.addSeparator();
		for (const b of BADGES) {
			m.addItem((i) => {
				i.setTitle(b.label).onClick(() => this.plugin.updateNodes(nodes, (x) => ({ ...x, badge: b.label, badgeColor: b.color })));
				swatch(i, b.color);
				check(i, st.badge === b.label);
			});
		}
		m.addSeparator();
		m.addItem((i) =>
			i.setTitle("Custom text...").setIcon("pencil").onClick(() =>
				new TextPromptModal(this.plugin.app, "Badge text", st.badge ?? "", (v) => this.setNode(nodes, "badge", v.slice(0, 24)), "v2, Urgent, Week 3...").open(),
			),
		);
		sub(m, "Badge color", "palette", (s) => this.colorList(s, st.badgeColor, (c) => this.setNode(nodes, "badgeColor", c)));
	}

	formatMenu(m: Menu, nodes: CanvasNode[], edges: CanvasEdge[]) {
		const p = this.plugin;
		m.addItem((i) => i.setTitle("Copy style").setIcon("copy").onClick(() => p.copyStyle(nodes, edges)));
		m.addItem((i) =>
			i
				.setTitle("Paste style")
				.setIcon("paintbrush")
				.setDisabled(!p.clipboard)
				.onClick(() => p.pasteStyle(nodes, edges)),
		);
		m.addItem((i) => i.setTitle("Reset style").setIcon("eraser").onClick(() => p.resetStyle(nodes, edges)));
		m.addSeparator();
		sub(m, "Presets", "swatch-book", (s) => this.presetList(s, nodes, edges));
		m.addItem((i) => i.setTitle("Save style as preset...").setIcon("bookmark-plus").onClick(() => p.savePresetFrom(nodes, edges)));
	}

	presetList(m: Menu, nodes: CanvasNode[], edges: CanvasEdge[]) {
		const presets = this.plugin.settings.presets.filter((p) => (nodes.length && p.node) || (edges.length && p.edge));
		if (!presets.length) {
			m.addItem((i) => i.setTitle("No preset yet").setDisabled(true));
			return;
		}
		for (const preset of presets) {
			m.addItem((i) =>
				i
					.setTitle(preset.name)
					.setIcon(preset.edge && !preset.node ? "spline" : "bookmark")
					.onClick(() => this.plugin.applyPreset(preset, nodes, edges)),
			);
		}
	}

	// ---------------- Arrow menus ----------------

	edgeMenu(m: Menu, edges: CanvasEdge[]) {
		const st: EdgeStyle = edges.length ? getEdgeStyle(edges[0]) : {};
		const setE = <K extends EdgeKey>(k: K, v: EdgeStyle[K]) => this.plugin.updateEdges(edges, (s) => ({ ...s, [k]: v }));
		const list = <K extends EdgeKey>(s: Menu, k: K, opts: Option<EdgeStyle[K]>[]) => {
			for (const o of opts) {
				s.addItem((i) => {
					i.setTitle(o.label).onClick(() => setE(k, o.value));
					check(i, st[k] === o.value);
				});
			}
		};
		sub(m, "Thickness", "minus", (s) => {
			s.addItem((i) => {
				i.setTitle("Default").onClick(() => setE("width", undefined));
				check(i, st.width === undefined);
			});
			for (const w of EDGE_WIDTHS) {
				s.addItem((i) => {
					i.setTitle(`${w} px`).onClick(() => setE("width", w));
					check(i, st.width === w);
				});
			}
			s.addSeparator();
			s.addItem((i) => i.setTitle("Custom...").setIcon("pencil").onClick(() => new NumberPromptModal(this.plugin.app, "Line thickness", st.width, (n) => setE("width", n), "px").open()));
		});
		sub(m, "Line pattern", "git-commit-horizontal", (s) => list(s, "pattern", EDGE_PATTERNS));
		sub(m, "Flow animation", "waves", (s) => list(s, "flow", EDGE_FLOWS));
		m.addItem((i) => {
			i.setTitle("Glow").setIcon("sun").onClick(() => setE("glow", !st.glow));
			check(i, !!st.glow);
		});
		m.addSeparator();
		const data: Partial<CanvasItemData> = edges.length ? edges[0].getData() : {};
		const from = data.fromEnd ?? "none";
		const to = data.toEnd ?? "arrow";
		sub(m, "Arrow heads", "move-right", (s) => {
			const opts: [string, string, string, string][] = [
				["No arrow", "minus", "none", "none"],
				["Arrow at the end", "move-right", "none", "arrow"],
				["Arrow at the start", "move-left", "arrow", "none"],
				["Arrows at both ends", "move-horizontal", "arrow", "arrow"],
			];
			for (const [label, icon, f, t] of opts) {
				s.addItem((i) => {
					i.setTitle(label).setIcon(icon).onClick(() => this.plugin.setArrowHeads(edges, f, t));
					check(i, from === f && to === t);
				});
			}
		});
		sub(m, "Arrow head size", "triangle", (s) => {
			const sizes: [string, number | undefined][] = [["Default", undefined], ["Small", 0.7], ["Large", 1.5], ["Huge", 2.2]];
			for (const [label, v] of sizes) {
				s.addItem((i) => {
					i.setTitle(label).onClick(() => setE("arrowSize", v));
					check(i, st.arrowSize === v);
				});
			}
		});
		sub(m, "Label size", "type", (s) => {
			s.addItem((i) => {
				i.setTitle("Default").onClick(() => setE("labelSize", undefined));
				check(i, st.labelSize === undefined);
			});
			for (const v of [10, 12, 14, 18, 24, 32]) {
				s.addItem((i) => {
					i.setTitle(`${v} px`).onClick(() => setE("labelSize", v));
					check(i, st.labelSize === v);
				});
			}
		});
	}

	/** Everything in one menu (used for right-click). */
	arrangeMenu(m: Menu, nodes: CanvasNode[]) {
		const a = this.plugin.actions;
		const item = (title: string, icon: string, fn: () => void) => m.addItem((i) => i.setTitle(title).setIcon(icon).onClick(fn));
		item("Create category box around these", "box-select", () => a.createCategory());
		item("Connect with arrows", "spline", () => a.connect(nodes));
		item("Select cards with the same style", "copy-check", () => a.selectSimilar(nodes));
		m.addSeparator();
		sub(m, "Align", "align-horizontal-justify-start", (s) => {
			s.addItem((i) => i.setTitle("Left edges").setIcon("align-start-vertical").onClick(() => a.align(nodes, "left")));
			s.addItem((i) => i.setTitle("Centers").setIcon("align-center-vertical").onClick(() => a.align(nodes, "center")));
			s.addItem((i) => i.setTitle("Right edges").setIcon("align-end-vertical").onClick(() => a.align(nodes, "right")));
			s.addSeparator();
			s.addItem((i) => i.setTitle("Top edges").setIcon("align-start-horizontal").onClick(() => a.align(nodes, "top")));
			s.addItem((i) => i.setTitle("Middles").setIcon("align-center-horizontal").onClick(() => a.align(nodes, "middle")));
			s.addItem((i) => i.setTitle("Bottom edges").setIcon("align-end-horizontal").onClick(() => a.align(nodes, "bottom")));
		});
		sub(m, "Space evenly", "align-horizontal-space-around", (s) => {
			s.addItem((i) => i.setTitle("Left to right").setIcon("align-horizontal-space-around").onClick(() => a.distribute(nodes, "x")));
			s.addItem((i) => i.setTitle("Top to bottom").setIcon("align-vertical-space-around").onClick(() => a.distribute(nodes, "y")));
		});
		sub(m, "Same size", "scaling", (s) => {
			s.addItem((i) => i.setTitle("Same width").onClick(() => a.sameSize(nodes, "width")));
			s.addItem((i) => i.setTitle("Same height").onClick(() => a.sameSize(nodes, "height")));
			s.addItem((i) => i.setTitle("Same width and height").onClick(() => a.sameSize(nodes, "both")));
		});
		item("Arrange in a grid", "layout-grid", () => a.grid(nodes));
	}

	fullMenu(m: Menu, nodes: CanvasNode[], edges: CanvasEdge[]) {
		if (nodes.length) {
			sub(m, "Text", "type", (s) => this.textMenu(s, nodes));
			sub(m, "Shape", "shapes", (s) => this.shapeMenu(s, nodes));
			sub(m, "Card look", "paintbrush", (s) => this.lookMenu(s, nodes));
		}
		if (edges.length) sub(m, "Arrow style", "spline", (s) => this.edgeMenu(s, edges));
		sub(m, "Format", "paint-roller", (s) => this.formatMenu(s, nodes, edges));
	}
}

export { sub as addSubmenu };
