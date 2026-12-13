# Changelog

## 2.0.0

### A modern redesign
- **New shapes, drawn at the real card size** so corners stay round and lines stay crisp at any size: Squircle, Blob, Decision (rounded diamond), Hexagon, Input / output, Process, Document, Database, Speech bubble.
- **New surfaces**: Elevated (clean raised card), Outline, Mesh gradient. "Soft tint" is now called "Tinted".
- **Accents**: color bar on top, color stripe on the left, spotlight glow, gradient border.
- **Badges**: To do, Doing, Done, Important, Idea, Question, New, or your own text and color.
- **Progress bars** on any card (turns green at 100 %).
- **Layered shadow** (several soft shadows, like real light).
- **22 new built-in presets**: Hero title, Clean card, Glass card, Aurora, Mesh, Neon, Spotlight, Gradient border, Info / Success / Warning / Danger callouts, task cards (to do, doing, done), Decision, Start / End, Database, Sticky note, Ghost.
- Menus and the inspector are reorganized: Surface, Color, Accent, Badge, Progress bar, Border, Corners, Shadow, Animation.

### Kept for old canvases
- The 1.x shapes (star, cloud, arrows, triangles...), the lined paper fill, the double border and the retro / medium / strong shadows are no longer offered in menus, but cards that already use them look exactly the same.
- Your own presets are kept. Untouched 1.x built-in presets are replaced by the new ones.

## 1.2.0

### New: create and arrange, without the toolbar
- **Create category box**: wraps the selected cards in a named, colored group (or makes an empty one in the middle of the screen).
- **Create card with a preset / with a shape**: a new card in the middle of the screen, already styled.
- **Align** (left, centers, right, top, middles, bottom), **space evenly**, **same width / height / size**, **arrange in a grid**.
- **Connect selected cards with arrows**, in reading order.
- **Select cards with the same style**.
- **Pause or resume all card animations** (command and setting).
- All of these are commands (bind any hotkey) and are also in the right-click menu under **Arrange**.

### Fixed
- Inspector dropdowns: small code cleanup flagged by the Obsidian review.

## 1.1.0

### New
- Modern fills: **Aurora** (two-tone gradient) and **Neon outline**. Frosted glass now has a light sheen.
- **Gradient text** effect.
- **Animations** for cards: breathing glow, flowing colors, floating, orbiting light, shimmer. They stop when your system asks for reduced motion.
- 3 new presets: Aurora, Glass, Cyber.
- New dark demo GIF and images.

### Fixed
- Frosted glass no longer shows a blurred rectangle behind SVG shapes.
- Text inside the Cross shape no longer breaks in the middle of a word.

### Code quality (Obsidian review)
- Minimum Obsidian version is now 1.7.2 (the inspector uses the async revealLeaf API).
- Typed all Canvas internals, no more `any`; promises are awaited or marked; uses the active window document.
- Replaced the `builtin-modules` package with Node's own list.
- Release files now carry GitHub build attestations.

## 1.0.1 (2026-12-13)

- Shorter plugin description for the Obsidian community directory
- Release workflow publishes automatically from manifest.json

## 1.0.0 (2026-12-12)

First release.

- Text: size, font (10 built-in + installed fonts), weight, italic, underline, strikethrough, case, horizontal and vertical alignment, line and letter spacing, color, effects
- 24 shapes drawn as real outlines
- Card look: fill (transparent, soft, solid, gradient, glass, paper), fill color, border style / thickness / color, corners, shadow, opacity, rotation, inner margin
- Arrows: thickness, patterns, flow animation, glow, arrow heads, head size, label size
- Format painter, 14 built-in presets + custom presets, style inspector panel
- Toolbar buttons, right-click Style submenu, 17 commands
