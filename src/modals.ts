import { App, FuzzyMatch, FuzzySuggestModal, Modal, Setting } from "obsidian";

export class TextPromptModal extends Modal {
	private value: string;
	constructor(app: App, private heading: string, initial: string, private onSubmit: (v: string) => void | Promise<void>, private placeholder = "") {
		super(app);
		this.value = initial;
	}

	onOpen() {
		this.titleEl.setText(this.heading);
		const submit = () => {
			const v = this.value.trim();
			if (!v) return;
			this.close();
			void Promise.resolve(this.onSubmit(v));
		};
		new Setting(this.contentEl).addText((t) => {
			t.setValue(this.value).setPlaceholder(this.placeholder).onChange((v) => (this.value = v));
			t.inputEl.addClass("ss-prompt-input");
			t.inputEl.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					submit();
				}
			});
			window.setTimeout(() => t.inputEl.select(), 10);
		});
		new Setting(this.contentEl)
			.addButton((b) => b.setButtonText("Cancel").onClick(() => this.close()))
			.addButton((b) => b.setButtonText("OK").setCta().onClick(submit));
	}

	onClose() {
		this.contentEl.empty();
	}
}

export class NumberPromptModal extends TextPromptModal {
	constructor(app: App, heading: string, initial: number | undefined, onSubmit: (v: number) => void, unit = "") {
		super(
			app,
			heading,
			initial !== undefined ? String(initial) : "",
			(v) => {
				const n = parseFloat(v.replace(",", "."));
				if (!isNaN(n)) onSubmit(n);
			},
			unit ? `Number (${unit})` : "Number",
		);
	}
}

export class FontSuggestModal extends FuzzySuggestModal<string> {
	constructor(app: App, private fonts: string[], private onPick: (f: string) => void | Promise<void>) {
		super(app);
		this.setPlaceholder("Type a font name...");
	}
	getItems(): string[] {
		return this.fonts;
	}
	getItemText(item: string): string {
		return item;
	}
	renderSuggestion(item: FuzzyMatch<string>, el: HTMLElement) {
		el.setText(item.item);
		el.style.fontFamily = `'${item.item}'`;
	}
	onChooseItem(item: string): void {
		void Promise.resolve(this.onPick(item));
	}
}

export class ListSuggestModal<T> extends FuzzySuggestModal<T> {
	constructor(app: App, private items: T[], private text: (t: T) => string, private onPick: (t: T) => void, placeholder: string) {
		super(app);
		this.setPlaceholder(placeholder);
	}
	getItems(): T[] {
		return this.items;
	}
	getItemText(item: T): string {
		return this.text(item);
	}
	onChooseItem(item: T): void {
		this.onPick(item);
	}
}

/** Opens the system color picker and returns the chosen color (hex). */
export function pickColor(initial: string | undefined, onPick: (hex: string) => void) {
	const input = activeDocument.body.createEl("input", { type: "color", cls: "ss-hidden-color-input" });
	input.value = /^#[0-9a-f]{6}$/i.test(initial ?? "") ? (initial as string) : "#3b82f6";
	let done = false;
	const finish = () => {
		if (done) return;
		done = true;
		onPick(input.value);
		input.remove();
	};
	input.addEventListener("change", finish);
	input.addEventListener("blur", () => window.setTimeout(() => input.remove(), 500));
	input.click();
}
