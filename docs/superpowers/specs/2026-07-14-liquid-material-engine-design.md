# Bos Liquid Material Engine Design

## Decision

Replace the current glassmorphism layer with a zero-dependency material engine inspired by the publicly documented SVG-filter techniques in `shuding/liquid-glass` and `rdev/liquid-glass-react`. The implementation will be original, small, framework-free, and compatible with the existing global Bos runtime.

## Architecture

`js/core/liquid-glass.js` owns feature detection, SVG filter definitions, pointer-light coordinates, press state and lifecycle. It exposes pure math helpers through UMD so Node tests can validate the displacement profile without a browser. `index.html` marks only priority shells with liquid profiles and loads the engine before `ui.js`. CSS owns visual composition and fallback behavior.

Three shared filters cover the surface families: capsule, panel and chrome. Each filter uses a generated edge-weighted displacement map, separate RGB displacement scales for restrained chromatic aberration, and a clean center. The content layer remains outside the warped backdrop so text and icons stay sharp.

## Surface Scope

- Full liquid: Dock, launcher, Spotlight, notification/control center and context menu.
- Restrained liquid: top menu bar, desktop widgets, lock user plate and window title chrome.
- Stable: window/application content, editors, tables, forms and scrolling regions.

## Interaction

Pointer movement updates `--glass-x` and `--glass-y` on the nearest liquid surface via `requestAnimationFrame`. Pointer down adds `is-glass-pressed` until release/cancel. Surfaces use the coordinates for a moving specular lobe and caustic edge, while CSS `scale` supplies a subtle material compression without replacing existing positioning transforms.

## Scene

The wallpaper gains a fine interference grid, two crisp spectral arcs and localized color seams. These details are functional visual input for refraction. They remain below all interactive layers and simplify on mobile and reduced-motion settings.

## Compatibility and Performance

- Chrome/Edge: SVG backdrop displacement plus blur and saturation.
- Safari/Firefox/unsupported: blur, saturation, translucent tint and dynamic rim without displacement.
- Coarse pointer/reduced motion: no continuous pointer listener and no elastic deformation.
- Shared small displacement maps and three filter definitions avoid per-element canvases and resize observers.

## Acceptance

- A first-time viewer can identify refractive glass without being told the theme.
- Background lines visibly bend at priority surface edges while center content stays sharp.
- Chromatic separation is visible at close inspection but never reduces text readability.
- Desktop and 390×844 layouts remain fully usable.
- Existing automated tests stay green; new tests cover displacement-map bounds, edge weighting, profile exports and reduced-motion behavior contracts.
- Browser console has no warnings/errors and no main-thread long task is introduced during idle use.
