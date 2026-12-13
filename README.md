<div align="center">

<img src="docs/banner.png" alt="Canvas Style Studio: fonts, text sizes, colors, modern shapes, surfaces, badges, progress bars and animated arrows for Obsidian Canvas" width="100%">

<br>

[![Release](https://img.shields.io/github/v/release/yannbellec/canvas-style-studio?style=flat-square&color=7c3aed&label=release)](https://github.com/yannbellec/canvas-style-studio/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/yannbellec/canvas-style-studio/total?style=flat-square&color=0891b2&label=downloads)](https://github.com/yannbellec/canvas-style-studio/releases)
[![Obsidian](https://img.shields.io/badge/Obsidian-1.7.2%2B-7c3aed?style=flat-square&logo=obsidian&logoColor=white)](https://obsidian.md)
[![Stars](https://img.shields.io/github/stars/yannbellec/canvas-style-studio?style=flat-square&color=f59e0b)](https://github.com/yannbellec/canvas-style-studio/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-10b981?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](src)
[![Last commit](https://img.shields.io/github/last-commit/yannbellec/canvas-style-studio?style=flat-square&color=64748b)](https://github.com/yannbellec/canvas-style-studio/commits/main)

**Obsidian Canvas gives you 6 colors. Canvas Style Studio gives you everything else.**

Text size · fonts · bold · italic · text color · alignment · **crisp modern shapes** · **badges** · **progress bars** · fills · gradients · borders · shadows · rotation · **animated arrows** · presets · format painter · style inspector

[![Download](https://img.shields.io/badge/⬇_Download-latest_release-7c3aed?style=for-the-badge)](https://github.com/yannbellec/canvas-style-studio/releases/latest)
[![Install with BRAT](https://img.shields.io/badge/🧪_Install-with_BRAT-0891b2?style=for-the-badge)](#-installation)
[![Report a bug](https://img.shields.io/badge/🐞_Report-a_bug-e11d48?style=for-the-badge)](https://github.com/yannbellec/canvas-style-studio/issues/new?template=bug_report.md)
[![Request a feature](https://img.shields.io/badge/💡_Request-a_feature-f59e0b?style=for-the-badge)](https://github.com/yannbellec/canvas-style-studio/issues/new?template=feature_request.md)

[Features](#-features) · [Gallery](#%EF%B8%8F-gallery) · [How to use](#%EF%B8%8F-how-to-use) · [Commands](#%EF%B8%8F-commands--hotkeys) · [Install](#-installation) · [FAQ](#-faq) · [Roadmap](#%EF%B8%8F-roadmap)

<br>

<img src="docs/demo.gif" alt="Demo: presets, shapes, glowing fills, animations and flowing arrows on a real Obsidian canvas" width="100%">

</div>

---

## ✨ Why Canvas Style Studio?

Canvas is one of the best parts of Obsidian, but every card looks the same: same font, same size, same rectangle. Canvas Style Studio turns Canvas into a real whiteboard **without changing how Canvas works**:

- 🎯 **Native look.** Every button lives in Obsidian's own toolbar and menus, and follows your theme, light or dark.
- 🧼 **Zero lock-in.** Styles are one extra field in your `.canvas` file. Uninstall the plugin and your canvases still open normally.
- 🤝 **Plays well with others.** Works side by side with Advanced Canvas and other canvas plugins (tested together).
- ↩️ **Undo / redo** for every change, and **multi-selection**: style 50 cards in one click.
- ⚡ **Lightweight.** About 46 KB, no runtime dependencies, rendering done with CSS and SVG.

| | Native Canvas | **With Canvas Style Studio** |
|---|:---:|:---:|
| Card colors | 6 + custom | 6 + custom, **plus separate fill, border and text colors** |
| Text size per card | ❌ | ✅ any size, one-click bigger / smaller |
| Font per card | ❌ | ✅ 10 built-in + any installed font |
| Bold, italic, underline, strike, case | ❌ | ✅ |
| Horizontal + vertical alignment | ❌ | ✅ |
| Shapes | rectangle | ✅ **13 crisp modern shapes** (squircle, blob, decision, database...) |
| Surfaces | tint | ✅ elevated, tinted, outline, solid, frosted glass, gradient, aurora, mesh gradient, neon |
| Accents, badges, progress | ❌ | ✅ color bar, side stripe, spotlight, gradient border, status badges, progress bars |
| Animations | ❌ | ✅ breathing glow, flowing colors, floating, orbiting light, shimmer |
| Borders | 1 style | ✅ solid, dashed, dotted, none, any thickness and color |
| Shadows, opacity, rotation | ❌ | ✅ subtle, layered, floating, glow; any opacity, any angle |
| Arrow thickness and dashes | ❌ | ✅ + flow animation, glow, head size, label size |
| Copy / paste style | ❌ | ✅ format painter |
| Reusable styles | ❌ | ✅ presets (22 built-in + your own) |
| Inspector panel | ❌ | ✅ every option in one sidebar |

---

## 🧰 Features

```mermaid
mindmap
  root((Canvas<br/>Style Studio))
    Text
      Size
      Font
      Weight
      Italic · Underline · Strike
      Case
      Align H + V
      Line + letter spacing
      Color
      Shadow · Outline · Neon
    Shapes
      13 modern shapes
      Text stays inside
    Card look
      Surface
      Color
      Accent
      Badge
      Progress bar
      Border style
      Thickness
      Border color
      Corners
      Shadow
      Opacity
      Rotation
      Inner margin
    Arrows
      Thickness
      Dashes
      Flow animation
      Glow
      Arrow heads
      Head size
      Label size
    Workflow
      Format painter
      Presets
      Inspector panel
      Right-click menu
      Commands + hotkeys
```

```mermaid
pie showData
    title Styling options added to Canvas
    "Shapes" : 13
    "Built-in presets" : 22
    "Text options" : 13
    "Card look options" : 13
    "Arrow options" : 7
```

<table>
<tr>
<td width="50%" valign="top">

### 🔤 Text
- **Size**: one-click smaller / bigger, 15 preset sizes, or any px value
- **Font**: sans, serif, mono, rounded, handwritten, marker, condensed, display, elegant, typewriter, **or any font installed on your computer** (built-in font browser)
- **Weight** from Thin (100) to Black (900)
- **Bold**, *italic*, <u>underline</u>, ~~strikethrough~~
- **Case**: UPPERCASE, lowercase, Capitalize, Small Caps
- **Align** left / center / right / justify, and **top / middle / bottom**
- **Line spacing** and **letter spacing**
- **Text color**: canvas palette, theme colors, color picker, hex / rgb / named colors, recent colors
- **Effects**: soft shadow, outline, neon glow, gradient text
- Works on text cards, note cards and group labels

</td>
<td width="50%" valign="top">

### 🔷 Shapes
Card · Soft rounded · Pill · Circle · **Squircle** · **Blob** · **Decision** · Hexagon · Input / output · Process · Document · Database · Speech bubble

Shapes are drawn at the real size of the card, so corners stay round and lines stay crisp when you resize. Cards made with the old 1.x shapes still look the same.

Shapes are real outlines. They follow the card color, the selection highlight, borders, fills, gradients and shadows, and the text stays inside the shape.

### 🎨 Card look
- **Surface**: elevated, tinted, outline, solid, frosted glass, soft gradient, aurora, mesh gradient, neon, transparent
- **Accent**: color bar on top, color stripe on the left, spotlight glow, gradient border
- **Badge**: To do, Doing, Done, Important, Idea, Question, New, or your own text and color
- **Progress bar**: 0 to 100 %, turns green at 100 %
- **Animation**: breathing glow, flowing colors, floating, orbiting light, shimmer (turned off for people who ask their system for reduced motion)
- **Fill color**, **border style**, **border thickness**, **border color**
- **Corner radius** (any px)
- **Shadow**: flat, subtle, layered (realistic), floating, color glow
- **Opacity**, **rotation**, **inner margin**

</td>
</tr>
<tr>
<td valign="top">

### ➡️ Arrows
- **Thickness** (1 to 24 px)
- **Pattern**: solid, dashed, long dash, dotted, dash-dot
- **Flow animation**: moving dashes, slow / normal / fast / reverse (turns off with *reduce motion*)
- **Glow**
- **Arrow heads**: none, end, start, both; **head size**
- **Label size**

</td>
<td valign="top">

### 🛠️ Workflow
- **Format painter**: copy a style, paste it anywhere
- **Presets**: 22 built-in (clean card, glass, aurora, mesh, callouts, task cards with badges and progress...), save your own in one click, rename / reorder / delete in settings
- **Style inspector**: a sidebar with dropdowns, sliders and color pickers, like a design tool
- **Right-click → Style** on cards, selections and arrows
- **35 commands**, all bindable to hotkeys: create category boxes and styled cards, align, space evenly, same size, grid, connect with arrows, select similar

</td>
</tr>
</table>

---

## 🖼️ Gallery

### Modern shapes
<img src="docs/shapes.png" alt="Modern shapes" width="100%">

### Text styles
<img src="docs/text-styles.png" alt="Text styles: sizes, fonts, weights, case, colors, effects" width="100%">

### Card looks
<img src="docs/card-looks.png" alt="Elevated, mesh, spotlight, gradient border, badges and progress bars" width="100%">

<table>
<tr>
<td width="42%" valign="top">

### Arrows
<img src="docs/arrows.png" alt="Arrow styles" width="100%">

</td>
<td width="58%" valign="top">

### Built-in presets
<img src="docs/presets.png" alt="Built-in presets" width="100%">

### Style inspector
<img src="docs/inspector.png" alt="Style inspector side panel" width="100%">

</td>
</tr>
</table>

### Everything together
<img src="docs/showcase.png" alt="A full canvas styled with Canvas Style Studio" width="100%">

---

## 🖱️ How to use

Select one or more cards. The usual Canvas toolbar appears above them, now with new buttons:

| Button | Name | What it does |
|:---:|---|---|
| <kbd>A↓</kbd> <kbd>A↑</kbd> | Smaller / Bigger text | Steps through text sizes |
| <kbd>**B**</kbd> | Bold | Toggles bold |
| <kbd>T</kbd> | Text style | Size, font, weight, italic, underline, case, alignment, spacing, color, effects |
| <kbd>◇</kbd> | Card shape | 13 modern shapes |
| <kbd>🖌</kbd> | Card look | Fill, border, corners, shadow, animation, opacity, rotation, margin |
| <kbd>〰</kbd> | Arrow style | Shown when an arrow is selected |
| <kbd>🧽</kbd> | Format | Copy / paste / reset style, presets, save preset |

<table>
<tr>
<td><img src="docs/menu-text.png" alt="Text menu"></td>
<td><img src="docs/menu-look.png" alt="Card look menu"></td>
</tr>
<tr>
<td><img src="docs/menu-shape.png" alt="Shape menu"></td>
<td><img src="docs/menu-presets.png" alt="Presets menu"></td>
</tr>
</table>

You can also **right-click** a card, a selection or an arrow and open **Style**, or click the 🖌 **paintbrush** in the left ribbon to open the **style inspector**.

```mermaid
flowchart LR
    A[Select cards<br/>or arrows] --> B{Pick a tool}
    B --> C[Toolbar buttons]
    B --> D[Right-click → Style]
    B --> E[Inspector panel]
    B --> F[Command / hotkey]
    C & D & E & F --> G[(styleStudio field<br/>saved in .canvas)]
    G --> H[Rendered with CSS<br/>+ SVG shapes]
    H --> I[Undo / redo<br/>works everywhere]
```

---

## ⌨️ Commands & hotkeys

All commands appear in the command palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>P</kbd>). Assign your own keys in **Settings → Hotkeys**.

| Command | Suggested hotkey |
|---|---|
| Bigger text | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>.</kbd> |
| Smaller text | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>,</kbd> |
| Toggle bold / italic / underline / strikethrough | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>B</kbd> / <kbd>I</kbd> / <kbd>U</kbd> / <kbd>S</kbd> |
| Align text left / center / right | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>L</kbd> / <kbd>E</kbd> / <kbd>R</kbd> |
| Center text horizontally and vertically | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>M</kbd> |
| Copy style / Paste style | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>C</kbd> / <kbd>V</kbd> |
| Reset style | |
| Apply preset… | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>P</kbd> |
| Save selection style as preset | |
| Set shape… | |
| Open style inspector | |
| **Create category box** (wraps the selected cards, asks a name and a color) | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>G</kbd> |
| Create card with a preset… / with a shape… | <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>N</kbd> |
| Align cards: left / centers / right / top / middles / bottom | |
| Space cards evenly, left to right / top to bottom | |
| Make cards the same width / height / size | |
| Arrange cards in a grid | |
| Connect selected cards with arrows | |
| Select cards with the same style | |
| Pause or resume all card animations | |

**Right-click** a selection to find the same tools under **Arrange**: category box, connect with arrows, align, space evenly, same size, grid.

*These hotkeys are suggestions. None are set by default, so nothing conflicts with your setup.*

---

## 📦 Installation

<details open>
<summary><b>From Community plugins</b> (once published)</summary>

1. Open **Settings → Community plugins → Browse**
2. Search **Canvas Style Studio**
3. Click **Install**, then **Enable**
</details>

<details>
<summary><b>With BRAT</b> (beta, auto-updates)</summary>

1. Install and enable [BRAT](https://github.com/TfTHacker/obsidian42-brat)
2. Run the command **BRAT: Add a beta plugin for testing**
3. Paste `yannbellec/canvas-style-studio`
4. Enable **Canvas Style Studio** in **Settings → Community plugins**
</details>

<details>
<summary><b>Manually</b></summary>

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/yannbellec/canvas-style-studio/releases/latest)
2. In Obsidian, open **Settings → Community plugins** and click the 📁 folder icon next to *Installed plugins*
3. Create a folder named `canvas-style-studio` and put the 3 files inside
4. Click ↻ (reload) and enable **Canvas Style Studio**
</details>

---

## ⚙️ Settings

| Setting | What it does |
|---|---|
| Card toolbar buttons | Show or hide each button (quick buttons, text, shape, look, format, arrow) |
| Right-click menu | Add the *Style* submenu to right-click menus |
| Circle keeps the card square | Picking *Circle* resizes the card so width = height |
| Your fonts | Extra fonts for the Font menu, typed or picked with **Browse installed fonts** |
| Presets | Rename, reorder, delete, restore the built-in ones |

---

## 🗂️ Your data

Styles live inside your `.canvas` file, in one extra `styleStudio` field per card or arrow. This follows the open [JSON Canvas](https://jsoncanvas.org) format, which keeps unknown fields, so Obsidian and other apps simply ignore it.

```json
{
  "id": "a1", "type": "text", "text": "Idea",
  "x": 0, "y": 0, "width": 300, "height": 200, "color": "5",
  "styleStudio": {
    "shape": "diamond",
    "fontSize": 24,
    "fontWeight": 700,
    "align": "center",
    "valign": "middle",
    "fill": "gradient",
    "shadow": "float"
  }
}
```

---

## 🧩 Compatibility

| | Status |
|---|---|
| Obsidian 1.7.2+ | ✅ developed and tested on 1.15 |
| Light and dark themes | ✅ uses your theme's colors |
| Advanced Canvas | ✅ tested together, buttons sit side by side |
| Other canvas plugins | ✅ own data field and own `data-ss-*` CSS attributes |
| Desktop (Windows, macOS, Linux) | ✅ |
| Mobile | 🟡 should work, not tested yet |

---

## ❓ FAQ

<details>
<summary><b>Will my canvases break if I uninstall the plugin?</b></summary>

No. Your cards go back to the normal Canvas look. The `styleStudio` field stays in the file, so if you reinstall, your styles come back.
</details>

<details>
<summary><b>Can I use a font installed on my computer?</b></summary>

Yes. Go to **Settings → Canvas Style Studio → Browse installed fonts**, or type the font name in **Text style → Font → Other font…**.
</details>

<details>
<summary><b>Does it work with Advanced Canvas?</b></summary>

Yes. Both plugins add their own buttons to the same toolbar. If you give the same card a shape in both plugins, both shapes are drawn, so use one shape tool per card.
</details>

<details>
<summary><b>Can I style many cards at once?</b></summary>

Yes. Select several cards (drag a box or <kbd>Shift</kbd>-click), then use any button: the change applies to all of them.
</details>

<details>
<summary><b>Obsidian has no Canvas API. How does this work?</b></summary>

Like every canvas plugin, Canvas Style Studio hooks into Canvas's internal objects (the toolbar, cards and arrows) and adds CSS attributes to them. All patches are removed cleanly when you disable the plugin. If an Obsidian update breaks something, please [open an issue](https://github.com/yannbellec/canvas-style-studio/issues).
</details>

---

## 🗺️ Roadmap

- [x] Text size, font, weight, style, case, alignment, spacing, color, effects
- [x] Modern shapes, surfaces, accents, badges and progress bars (2.0)
- [x] Arrow thickness, patterns, flow animation, glow, heads
- [x] Format painter, presets, style inspector
- [ ] Import / export preset packs
- [ ] Per-canvas default style
- [ ] Custom shapes from SVG
- [x] Two-tone aurora gradients and animations (1.1.0)
- [ ] Gradient direction picker
- [ ] Translations

Got an idea? [Open a feature request](https://github.com/yannbellec/canvas-style-studio/issues/new?template=feature_request.md).

---

## 🧑‍💻 Development

```bash
git clone https://github.com/yannbellec/canvas-style-studio
cd canvas-style-studio
npm install
npm run dev     # rebuilds main.js on every change
npm run build   # type-check + production build
```

Link or copy the folder into `<vault>/.obsidian/plugins/canvas-style-studio/` to test.

**Release:** `npm version patch` (updates `manifest.json` and `versions.json`), then `git push --follow-tags`. The GitHub Action builds and attaches `main.js`, `manifest.json` and `styles.css` to the release.

<details>
<summary>Project structure</summary>

```
src/
├── main.ts        plugin entry, canvas patches, toolbar, commands
├── model.ts       style data model, shapes, fonts, DOM rendering
├── menus.ts       native Obsidian menus (toolbar and right-click)
├── inspector.ts   style inspector side panel
├── settings.ts    settings tab and built-in presets
├── modals.ts      prompts, font picker, color picker
└── canvas.ts      helpers around Canvas internals
styles.css         all rendering (only on styled cards)
```
</details>

---

## ⭐ Support

If Canvas Style Studio makes your canvases nicer, **a star on GitHub helps a lot** and makes the plugin easier for others to find.

<a href="https://star-history.com/#yannbellec/canvas-style-studio&Date">
  <img src="https://api.star-history.com/svg?repos=yannbellec/canvas-style-studio&type=Date" alt="Star history chart" width="600">
</a>

## 📄 License

[MIT](LICENSE) © Yann Bellec
