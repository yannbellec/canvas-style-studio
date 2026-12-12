# Canvas Style Studio

**Make Obsidian Canvas look the way you want.** Text size, fonts, bold, text color, alignment, 24 shapes, fills, borders, shadows, arrow styles, presets and a style inspector, all inside Obsidian's own menus.

![Canvas Style Studio demo](docs/demo.gif)

Obsidian Canvas lets you pick a card color, and that's it. Canvas Style Studio adds every styling option you'd expect from a whiteboard app. Nothing changes until you use it: a card you never styled looks exactly like a normal Obsidian card.

![Showcase, light theme](docs/showcase-light.png)

## Features

### Text
- **Text size**: one-click smaller / bigger buttons, a list of sizes, or any size in px
- **Font**: sans, serif, monospace, rounded, handwritten, marker, condensed, display, elegant, typewriter, any font installed on your computer (you can browse them from the settings)
- **Weight** from Thin to Black, **bold**, *italic*, underline, ~~strikethrough~~
- **Letter case**: UPPERCASE, lowercase, Capitalize, Small caps
- **Alignment**: left, center, right, justify, plus **vertical** position (top, middle, bottom)
- **Line spacing** and **letter spacing**
- **Text color** (canvas colors, theme colors, any custom color, recent colors)
- **Text effects**: soft shadow, outline, neon glow
- Works on text cards, note cards and group labels

### Shapes (24)
Rectangle, rounded, pill, ellipse, circle, diamond, hexagon, octagon, pentagon, triangle (up/down), parallelogram, trapezoid, star, arrow left/right, chevron, cylinder (database), document, speech bubble, sticky note with folded corner, cross, cloud, shield.

Shapes are drawn as real outlines that follow your card color, the selection highlight, borders, fills and shadows. Text is kept inside the shape.

### Card look
- **Fill**: transparent, soft tint, solid, gradient, frosted glass, lined paper, with any fill color
- **Border**: solid, dashed, dotted, double, none; thickness; color
- **Corners**: any radius
- **Shadow**: flat, soft, medium, strong, floating, glow, retro
- **Opacity**, **rotation**, **inner margin**

### Arrows
- Thickness, dashed / dotted / dash-dot / long-dash patterns
- **Flow animation** (moving dashes, 3 speeds, reversible; respects "reduce motion")
- Glow, arrow heads (none, end, start, both), arrow head size, label size

### Workflow
- **Format painter**: copy a style, paste it on other cards or arrows
- **Presets**: 14 built-in (big title, sticky note, warning, tip, quote, decision diamond, start/end pill, database, ghost, neon, retro card, dashed arrow, flowing arrow…) and your own (save any style in one click)
- **Style inspector**: a side panel with every option as dropdowns, sliders and color pickers, like a design app
- **Multi-selection**: style many cards at once
- **Undo / redo** works for every change
- **Commands** for everything (bigger / smaller text, bold, italic, underline, alignment, copy / paste / reset style, apply preset, set shape, open inspector): give them your own hotkeys in *Settings → Hotkeys*

![Style inspector](docs/inspector.png)

## Where to find it

| Where | What you get |
|---|---|
| **Card toolbar** (the small bar above selected cards) | Smaller text, bigger text, bold, then the *Text style*, *Card shape*, *Card look*, *Arrow style* and *Format* menus |
| **Right-click** a card, a selection or an arrow | *Style* submenu with everything |
| **Ribbon** paintbrush icon / command *Open style inspector* | The style inspector side panel |
| **Command palette** | All commands listed above |

Every menu is a native Obsidian menu, so it follows your theme, light or dark.

![Showcase, dark theme](docs/showcase-dark.png)

## Your data stays clean

Styles are saved inside your `.canvas` file, in an extra `styleStudio` field on each card or arrow. This follows the open [JSON Canvas](https://jsoncanvas.org) format, which keeps unknown fields. If you uninstall the plugin, your canvases open normally, with default styling.

```json
{ "id": "a1", "type": "text", "text": "Idea", "x": 0, "y": 0, "width": 300, "height": 200,
  "styleStudio": { "shape": "diamond", "fontSize": 24, "fontWeight": 700, "fill": "gradient" } }
```

## Works with other canvas plugins

Canvas Style Studio uses its own field and its own CSS attributes (`data-ss-*`), so it runs side by side with **Advanced Canvas** and other canvas plugins. Its buttons are simply added to the same toolbar. If two plugins both give a card a shape, both are drawn, so pick one shape tool per card.

## Install

### From Community plugins (once published)
*Settings → Community plugins → Browse →* search **Canvas Style Studio** → *Install* → *Enable*.

### With BRAT (beta)
Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin, then *Add beta plugin* → `yannbellec/canvas-style-studio`.

### Manually
1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/yannbellec/canvas-style-studio/releases/latest).
2. Put them in `<your vault>/.obsidian/plugins/canvas-style-studio/`.
3. Reload Obsidian, then enable **Canvas Style Studio** in *Settings → Community plugins*.

## Settings

- Choose which toolbar buttons you want
- Turn the right-click *Style* submenu on or off
- Add your own fonts (type their names, or browse the fonts installed on your computer)
- Rename, reorder, delete and restore presets
- Circle shape: keep the card square automatically

## Development

```bash
npm install
npm run dev     # rebuilds main.js on every change
npm run build   # type-check + production build
```

Copy `main.js`, `manifest.json` and `styles.css` into a test vault's `.obsidian/plugins/canvas-style-studio/` folder.

Releasing: bump the version with `npm version patch` (updates `manifest.json` and `versions.json`), push the tag, and the GitHub Action builds and attaches the files to a release.

Note: Obsidian has no public API for Canvas yet. Like every canvas plugin, this one hooks into Canvas's internal objects. It was tested on Obsidian 1.15. If a future Obsidian update breaks something, please [open an issue](https://github.com/yannbellec/canvas-style-studio/issues).

## Support

If this plugin makes your canvases nicer, a ⭐ on GitHub helps a lot.

## License

[MIT](LICENSE) © Yann Bellec
