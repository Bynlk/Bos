# Bos Liquid Glass Desktop Design

## Goal

Upgrade Bos into a zero-backend, genuinely useful desktop workspace with an original Liquid Glass visual system. Preserve the existing HTML/CSS/JavaScript architecture, 21 applications, window manager, local persistence, themes, and internationalization.

## Chosen approach

Three approaches were considered:

1. Visual skin only: fastest, but would leave the desktop feeling like the same product with a translucent theme.
2. Shell and workflow upgrade: rebuild the desktop shell, launcher, system surfaces, widgets, and responsive behavior while retaining the proven applications and persistence. This is the selected approach.
3. React rewrite: cleaner component architecture, but unnecessary for this zero-dependency project and likely to introduce regressions across 21 applications.

The user delegated design and acceptance decisions to the implementer. The selected approach maximizes visible improvement and practical value without discarding working software.

## Experience architecture

### Lock screen

- Full-viewport atmospheric wallpaper with slow, GPU-safe color drift.
- Large live time and date with a compact user glass plate.
- Clear click/keyboard unlock affordance.
- Reduced-motion mode disables ambient movement.

### Desktop shell

- A 36px top menu bar combines Bos identity, active app name, Spotlight trigger, connectivity, battery-style system status, and live time.
- A floating bottom Dock replaces the edge-to-edge taskbar. It contains launcher, pinned core applications, running applications, and system tray controls.
- Two desktop widgets provide immediate value: Today (date/weather/focus status) and Tasks (live local todo summary with a direct open action).
- Desktop shortcuts remain supported, visually becoming compact glass tiles.

### Launcher and command palette

- The launcher is a centered lower glass sheet with search, a concise "继续使用" row, and a responsive app grid.
- Search filters applications immediately and preserves existing add/remove desktop shortcut behavior.
- Spotlight opens with `Ctrl/Cmd + K`, searches all applications, supports arrow-key selection, Enter to open, and Escape to dismiss.
- Search and launcher share deterministic ranking utilities so behavior is testable.

### Windows

- Windows use a two-layer glass construction: translucent body, soft inner highlight, subtle color refraction, and a crisp specular rim.
- Title bars use macOS-style traffic-light controls while keeping existing minimize/maximize/close behavior.
- Active windows receive stronger light separation instead of a harsh dark shadow.
- Dragging, resizing, double-click maximize, z-order, and task visibility are preserved.
- On narrow viewports, windows become full-screen app sheets with touch-safe controls; desktop widgets and decorative effects simplify.

## Visual system

### Palette

- Wallpaper: deep navy `#07111f`, cobalt `#2365ff`, cyan `#65d6ff`, iris `#8c7bff`, and restrained coral `#ff8fbd`.
- Glass light: `rgba(245, 249, 255, 0.58)` with white specular edges.
- Glass dark: `rgba(10, 17, 31, 0.62)` with cool white hairlines.
- Primary text: near-black `#0d1726` in light surfaces and `#f7f9ff` in dark surfaces.
- Accent: adaptive blue-violet; the existing user-selected accent remains honored inside applications.

### Typography

- UI chrome: `SF Pro Display`, `SF Pro Text`, `Segoe UI Variable`, system sans-serif fallbacks.
- Mono surfaces: `SFMono-Regular`, `Cascadia Code`, monospace.
- Large time uses tabular numerals and lightweight display typography.
- Controls use explicit 12-14px sizes; application content continues to respect the existing adjustable base size.

### Materials

- No flat generic translucent rectangles. Major surfaces combine a tinted fill, `backdrop-filter`, a specular pseudo-element, an inner highlight, and a soft ambient shadow.
- Glass blur is limited to fixed shell surfaces and windows, not scrolling content.
- Wallpaper depth is code-native CSS; no external raster asset is required.
- Icons remain code-native and dependency-free. Existing emoji are contained in consistent gradient icon plates; system actions use precise inline SVG.

### Motion

- Physical spring curve: `cubic-bezier(0.2, 0.8, 0.2, 1)` for surfaces and `cubic-bezier(0.34, 1.56, 0.64, 1)` for small-scale Dock responses.
- Only transform and opacity animate for ambient and entrance motion.
- Dock magnification is restrained and preserves pointer targets.
- `prefers-reduced-motion` removes non-essential movement.

## Core workflow and data flow

1. `initUI()` loads settings and persisted desktop state.
2. The desktop renders widgets from existing localStorage-backed models.
3. Launcher or Spotlight resolves an application ID through shared pure utilities.
4. `openApp()` creates or restores the existing window and updates Dock/running state.
5. Applications continue writing through their existing localStorage keys.
6. Widget refresh events update summaries after todo and settings changes without page reload.

No network or backend is introduced. Weather remains a clearly simulated local dataset; files, notes, todos, settings, timers, calculator, converters, Markdown preview, and developer tools remain locally functional.

## Responsive behavior

- `>= 1100px`: full widgets, floating launcher, resizable windows, centered Dock.
- `768px-1099px`: narrower widgets, compact launcher grid, Dock horizontal scrolling.
- `< 768px`: widgets collapse to a compact Today strip, launcher becomes a bottom sheet, windows fill the viewport, resize handles disappear, and all controls meet 44px touch sizing.

## Accessibility and error handling

- Interactive shell elements become real buttons with labels, focus rings, and keyboard behavior.
- Spotlight traps focus while open and restores focus on close.
- Empty searches show a useful no-result state.
- Invalid localStorage payloads fall back safely without breaking initialization.
- Reduced motion and high-contrast focus states are supported.
- Existing application failures remain isolated inside the selected window rather than breaking the shell.

## Verification

- Pure utility tests cover normalization, application ranking, and command resolution.
- Browser verification covers unlock, launcher search, Spotlight keyboard flow, application open/close/minimize, todo persistence, theme switching, and responsive layout.
- Visual QA compares the implemented 1440x900 desktop/launcher state against the concept artifact, then checks 390x844 mobile behavior.
- Browser console must contain no errors.

## Visual acceptance inventory

The accepted primary reference is `docs/superpowers/specs/assets/bos-liquid-glass-concept.png`, derived from the 1440x900 SVG source beside it. The implementation should preserve its wallpaper character, top-bar density, left widget rail, launcher geometry, Dock placement, cool glass palette, typography hierarchy, and depth treatment. App UI text remains code-native.

## Intentional constraints

- The built-in image generation surface is unavailable in this session. The visual concept is therefore a deterministic SVG design artifact rather than an AI-generated bitmap. This keeps the specification reproducible and avoids requiring an API key.
- No external framework, icon package, font download, or runtime dependency is added.

## Implementation fidelity ledger

| Comparison point | Concept evidence | Implemented evidence | Resolution |
| --- | --- | --- | --- |
| Wallpaper | Deep navy field with cyan lower-left and iris/coral right glow | CSS radial and linear layers reproduce the same directional color balance | Matched |
| Shell layout | 38px top bar, left widget rail, centered launcher, bottom Dock | Browser render preserves the same four anchor regions at 1440x900 | Matched |
| Glass material | Cool translucent panels, white specular edge, soft depth | Fixed shell surfaces combine tinted fill, blur/saturation, inner highlight, rim, and ambient shadow | Matched |
| Typography | Lightweight tabular time, compact system chrome, strong launcher heading | SF/Segoe variable system stack with explicit display and control scales | Matched |
| Launcher | Search, four recent apps, all-app area | Same hierarchy; full 21-app inventory scrolls inside a slightly taller panel | Intentional functional extension |
| Dock | Centered floating glass capsule with pinned and system controls | Pinned, running, active, network, volume, and time states are interactive | Matched and functional |
| Desktop data | Today and task widgets | Time/date/weather update live; tasks reflect persisted local data | Matched and functional |
| Responsive behavior | Compact continuation required | At 390x844 the launcher becomes a bottom sheet and windows become full-screen with no page overflow | Matched |
| Icon treatment | Simple colored plates with concise glyphs | Dock uses code-native glyph plates; application inventory preserves the original recognizable emoji set in unified plates | Intentional continuity choice |

Above-the-fold copy matches the concept for `BOS`, `桌面`, `文件`, `应用`, `继续使用`, and `所有应用`. The launcher uses the truthful placeholder `搜索应用`; Spotlight owns broader command-style search. The only added launcher copy is the live `21 个` result count; the close glyph is an interaction control rather than decorative copy.
