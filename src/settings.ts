import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import type CanvasStyleStudio from "./main";
import { EdgeStyle, NodeStyle } from "./model";
import { FontSuggestModal, TextPromptModal } from "./modals";

export interface Preset {
	name: string;
	node?: NodeStyle;
	edge?: EdgeStyle;
	/** Native canvas color ("1".."6" or "#rrggbb"), optional. */
	color?: string;
}

export interface Settings {
	toolbar: { text: boolean; shape: boolean; look: boolean; format: boolean; edge: boolean; quick: boolean };
	contextMenu: boolean;
	customFonts: string[];
	presets: Preset[];
	recentColors: string[];
	circleKeepsSquare: boolean;
	pauseAnimations: boolean;
	presetsVersion: number;
}

/** Built-in presets of 1.x (used to swap them for the new ones without touching your own). */
export const LEGACY_PRESETS: Preset[] = [
	{ name: "Big title", node: { fontSize: 48, fontWeight: 800, align: "center", valign: "middle", fill: "none", borderStyle: "none", shadow: "none" } },
	{ name: "Section header", node: { fontSize: 28, fontWeight: 700, align: "center", valign: "middle", fill: "soft", radius: 12 } },
	{ name: "Sticky note", node: { shape: "note", fill: "solid", fillColor: "#ffe873", textColor: "#2b2b2b", fontFamily: "hand", fontSize: 20, shadow: "float", rotate: -2, borderStyle: "none" } },
	{ name: "Warning", node: { fill: "soft", fillColor: "var(--color-red)", borderColor: "var(--color-red)", borderWidth: 2, fontWeight: 600 } },
	{ name: "Tip", node: { fill: "soft", fillColor: "var(--color-green)", borderColor: "var(--color-green)", borderWidth: 2, radius: 16 } },
	{ name: "Quote", node: { fontFamily: "serif", italic: true, fontSize: 22, align: "center", valign: "middle", fill: "soft", borderStyle: "none", shadow: "none" } },
	{ name: "Decision (diamond)", node: { shape: "diamond", align: "center", valign: "middle", fontWeight: 600 } },
	{ name: "Start / End (pill)", node: { shape: "pill", align: "center", valign: "middle", fontWeight: 600, fill: "solid", fillColor: "var(--color-green)", textColor: "#ffffff" } },
	{ name: "Database", node: { shape: "cylinder", align: "center", valign: "middle" } },
	{ name: "Ghost", node: { fill: "none", borderStyle: "dashed", shadow: "none", textColor: "var(--text-muted)" } },
	{ name: "Neon", node: { fill: "solid", fillColor: "#0d0f1a", borderColor: "#22e1ff", borderWidth: 2, textColor: "#22e1ff", textShadow: "neon", shadow: "glow", fontFamily: "mono", radius: 12, align: "center", valign: "middle" } },
	{ name: "Aurora", node: { fill: "aurora", motion: "flow", borderStyle: "none", shadow: "glow", radius: 20, fontWeight: 700, fontSize: 24, textColor: "#ffffff", align: "center", valign: "middle" } },
	{ name: "Glass", node: { fill: "glass", borderColor: "rgba(255,255,255,0.35)", borderWidth: 1, radius: 20, shadow: "float", align: "center", valign: "middle" } },
	{ name: "Cyber", node: { fill: "neon", motion: "orbit", fontFamily: "mono", fontWeight: 600, textShadow: "gradient", radius: 14, align: "center", valign: "middle" } },
	{ name: "Retro card", node: { borderStyle: "solid", borderWidth: 3, borderColor: "var(--text-normal)", shadow: "retro", radius: 0, fontWeight: 600 } },
	{ name: "Dashed arrow", edge: { pattern: "dashed", width: 2 } },
	{ name: "Flowing arrow", edge: { pattern: "dashed", flow: "normal", width: 3 } },
];

export const DEFAULT_PRESETS: Preset[] = [
	{ name: "Hero title", node: { fontSize: 44, fontWeight: 800, letterSpacing: -0.05, align: "center", valign: "middle", fill: "none", borderStyle: "none", shadow: "none", textShadow: "gradient" } },
	{ name: "Clean card", node: { fill: "elevated", radius: 16, accent: "top" } },
	{ name: "Glass card", node: { fill: "glass", borderColor: "rgba(255,255,255,0.28)", borderWidth: 1, radius: 20, shadow: "layered" } },
	{ name: "Aurora", node: { fill: "aurora", motion: "flow", borderStyle: "none", shadow: "glow", radius: 20, fontWeight: 700, fontSize: 22, align: "center", valign: "middle" } },
	{ name: "Mesh", node: { fill: "mesh", radius: 20, shadow: "layered", fontWeight: 600, align: "center", valign: "middle" } },
	{ name: "Neon", node: { fill: "neon", motion: "orbit", fontFamily: "mono", fontWeight: 600, radius: 14, align: "center", valign: "middle" } },
	{ name: "Spotlight", node: { fill: "elevated", accent: "spotlight", radius: 18 } },
	{ name: "Gradient border", node: { fill: "elevated", accent: "gradient-border", radius: 18, shadow: "glow" } },
	{ name: "Info", node: { fill: "soft", fillColor: "var(--color-blue)", accent: "left", radius: 10, borderStyle: "none", badge: "Info", badgeColor: "var(--color-blue)" } },
	{ name: "Success", node: { fill: "soft", fillColor: "var(--color-green)", accent: "left", radius: 10, borderStyle: "none", badge: "Done", badgeColor: "var(--color-green)" } },
	{ name: "Warning", node: { fill: "soft", fillColor: "var(--color-orange)", accent: "left", radius: 10, borderStyle: "none", badge: "Warning", badgeColor: "var(--color-orange)" } },
	{ name: "Danger", node: { fill: "soft", fillColor: "var(--color-red)", accent: "left", radius: 10, borderStyle: "none", badge: "Important", badgeColor: "var(--color-red)" } },
	{ name: "Task: to do", node: { fill: "elevated", radius: 14, badge: "To do", badgeColor: "var(--color-blue)", progress: 0 } },
	{ name: "Task: doing", node: { fill: "elevated", radius: 14, badge: "Doing", badgeColor: "var(--color-orange)", progress: 50, accent: "left", fillColor: "var(--color-orange)" } },
	{ name: "Task: done", node: { fill: "elevated", radius: 14, badge: "Done", badgeColor: "var(--color-green)", progress: 100, opacity: 0.85 } },
	{ name: "Decision", node: { shape: "diamond", fill: "outline", align: "center", valign: "middle", fontWeight: 600 } },
	{ name: "Start / End", node: { shape: "pill", fill: "aurora", align: "center", valign: "middle", fontWeight: 700, borderStyle: "none" } },
	{ name: "Database", node: { shape: "database", fill: "elevated", align: "center", valign: "middle", fontWeight: 600 } },
	{ name: "Sticky note", node: { shape: "squircle", fill: "solid", fillColor: "#ffd84d", textColor: "#2b2410", fontFamily: "hand", fontSize: 20, shadow: "layered", rotate: -2, borderStyle: "none" } },
	{ name: "Ghost", node: { fill: "none", borderStyle: "dashed", shadow: "none", textColor: "var(--text-muted)", radius: 14 } },
	{ name: "Dashed arrow", edge: { pattern: "dashed", width: 2 } },
	{ name: "Flowing arrow", edge: { pattern: "dashed", flow: "normal", width: 3, glow: true } },
];

/** Swap untouched 1.x built-in presets for the 2.0 ones; your own presets are kept. */
export function migratePresets(presets: Preset[]): Preset[] {
	const same = (a: Preset, b: Preset) => JSON.stringify(a) === JSON.stringify(b);
	const kept = presets.filter((p) => !LEGACY_PRESETS.some((l) => same(l, p)));
	for (const d of DEFAULT_PRESETS) {
		if (!kept.some((p) => p.name === d.name)) kept.push(structuredClone(d));
	}
	// built-in ones first, in their order, then the user's own
	const builtin = DEFAULT_PRESETS.map((d) => kept.find((p) => p.name === d.name)).filter((p): p is Preset => !!p);
	return [...builtin, ...kept.filter((p) => !builtin.includes(p))];
}

export const DEFAULT_SETTINGS: Settings = {
	toolbar: { text: true, shape: true, look: true, format: true, edge: true, quick: true },
	contextMenu: true,
	customFonts: [],
	presets: DEFAULT_PRESETS.map((p) => structuredClone(p)),
	recentColors: [],
	circleKeepsSquare: true,
	pauseAnimations: false,
	presetsVersion: 2,
};

export class StudioSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: CanvasStyleStudio) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		const s = this.plugin.settings;
		containerEl.empty();

		new Setting(containerEl).setName("Card toolbar").setHeading();
		const tb: [keyof Settings["toolbar"], string, string][] = [
			["quick", "Quick buttons", "Smaller text, bigger text and bold, right in the card toolbar."],
			["text", "Text menu", "Size, font, weight, italic, underline, case, alignment, spacing, text color."],
			["shape", "Shape menu", "Card, squircle, pill, circle, blob, decision, hexagon, database, document, speech bubble and more."],
			["look", "Card look menu", "Surface, color, accent, badge, progress bar, border, corners, shadow, animation."],
			["format", "Format menu", "Copy, paste and reset styles, apply and save presets."],
			["edge", "Arrow menu", "Thickness, dashes, animation, glow, arrow heads (shown when an arrow is selected)."],
		];
		for (const [key, name, desc] of tb) {
			new Setting(containerEl).setName(name).setDesc(desc).addToggle((t) =>
				t.setValue(s.toolbar[key]).onChange(async (v) => {
					s.toolbar[key] = v;
					await this.plugin.saveSettings();
				}),
			);
		}

		new Setting(containerEl)
			.setName("Right-click menu")
			.setDesc("Add a \"Style\" submenu when you right-click a card, a selection or an arrow.")
			.addToggle((t) =>
				t.setValue(s.contextMenu).onChange(async (v) => {
					s.contextMenu = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Circle keeps the card square")
			.setDesc("When you pick the Circle shape, the card is resized so that width = height.")
			.addToggle((t) =>
				t.setValue(s.circleKeepsSquare).onChange(async (v) => {
					s.circleKeepsSquare = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Pause card animations")
			.setDesc("Stops glowing, flowing, floating and orbiting effects on every card and arrow.")
			.addToggle((t) =>
				t.setValue(s.pauseAnimations).onChange(async (v) => {
					s.pauseAnimations = v;
					this.plugin.applyMotionSetting();
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl).setName("Fonts").setHeading();
		new Setting(containerEl)
			.setName("Your fonts")
			.setDesc("Extra fonts shown in the Font menu. One font family name per line (it must be installed on this device).")
			.addTextArea((t) => {
				t.setValue(s.customFonts.join("\n")).onChange(async (v) => {
					s.customFonts = v.split("\n").map((x) => x.trim()).filter(Boolean);
					await this.plugin.saveSettings();
				});
				t.inputEl.rows = 5;
			});
		new Setting(containerEl)
			.setName("Add an installed font")
			.setDesc("Search the fonts installed on this computer and add one to the list.")
			.addButton((b) =>
				b.setButtonText("Browse installed fonts").onClick(async () => {
					const families = await listInstalledFonts();
					if (!families.length) {
						new Notice("This device does not let Obsidian list its fonts. Type the font name in the box above instead.");
						return;
					}
					new FontSuggestModal(this.app, families, async (f) => {
						if (!s.customFonts.includes(f)) s.customFonts.push(f);
						await this.plugin.saveSettings();
						this.display();
					}).open();
				}),
			);

		new Setting(containerEl).setName("Presets").setHeading();
		containerEl.createEl("p", {
			cls: "setting-item-description",
			text: "A preset is a saved style. Select a card, then use Format > Save style as preset. Apply a preset from Format > Presets, the inspector, or the \"Apply preset\" command.",
		});
		s.presets.forEach((p, i) => {
			const kinds = [p.node ? "card" : "", p.edge ? "arrow" : ""].filter(Boolean).join(" + ");
			new Setting(containerEl)
				.setName(p.name)
				.setDesc(kinds)
				.addExtraButton((b) =>
					b.setIcon("pencil").setTooltip("Rename").onClick(() => {
						new TextPromptModal(this.app, "Rename preset", p.name, async (v) => {
							p.name = v;
							await this.plugin.saveSettings();
							this.display();
						}).open();
					}),
				)
				.addExtraButton((b) =>
					b.setIcon("arrow-up").setTooltip("Move up").setDisabled(i === 0).onClick(async () => {
						if (i === 0) return;
						[s.presets[i - 1], s.presets[i]] = [s.presets[i], s.presets[i - 1]];
						await this.plugin.saveSettings();
						this.display();
					}),
				)
				.addExtraButton((b) =>
					b.setIcon("trash-2").setTooltip("Delete").onClick(async () => {
						s.presets.splice(i, 1);
						await this.plugin.saveSettings();
						this.display();
					}),
				);
		});
		new Setting(containerEl).addButton((b) =>
			b.setButtonText("Restore built-in presets").onClick(async () => {
				for (const d of DEFAULT_PRESETS) {
					if (!s.presets.some((p) => p.name === d.name)) s.presets.push(structuredClone(d));
				}
				await this.plugin.saveSettings();
				this.display();
			}),
		);
	}
}

export async function listInstalledFonts(): Promise<string[]> {
	const w = window as Window & { queryLocalFonts?: () => Promise<{ family: string }[]> };
	if (typeof w.queryLocalFonts !== "function") return [];
	try {
		const fonts = await w.queryLocalFonts();
		return Array.from(new Set(fonts.map((f) => f.family))).sort((a, b) => a.localeCompare(b));
	} catch {
		return [];
	}
}
