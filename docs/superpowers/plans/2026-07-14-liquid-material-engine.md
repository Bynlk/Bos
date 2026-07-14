# Liquid Material Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Bos visibly refractive and materially responsive while preserving all existing workflows and readable application content.

**Architecture:** Add one dependency-free UMD material engine with shared SVG filters and pure testable math. Mark a bounded set of shell surfaces, rebuild their CSS composition, and add wallpaper detail that makes refraction legible. Browser feature detection provides an automatic CSS fallback.

**Tech Stack:** HTML5, CSS backdrop filters, SVG filters, ES6 JavaScript, Node built-in test runner.

---

### Task 1: Material math and contracts

**Files:**
- Create: `test/liquid-glass.test.js`
- Create: `js/core/liquid-glass.js`

- [ ] Write failing Node tests asserting `smoothStep`, rounded-rectangle distance, map byte bounds, neutral center, displaced rim and exported profiles.
- [ ] Run `node --test test/liquid-glass.test.js` and confirm module-not-found failure.
- [ ] Implement the pure helpers and UMD export without DOM side effects in Node.
- [ ] Run the focused test and confirm all material contracts pass.

### Task 2: Browser engine and surface wiring

**Files:**
- Modify: `js/core/liquid-glass.js`
- Modify: `index.html`
- Modify: `js/core/ui.js`
- Modify: `js/core/window.js`

- [ ] Add shared SVG filter creation, backdrop-filter feature detection, local pointer coordinate scheduling and press-state cleanup.
- [ ] Mark the Dock, launcher, Spotlight, control center, context menu, widgets and generated windows with explicit liquid profiles.
- [ ] Initialize the engine after shell construction and enhance dynamically created windows.
- [ ] Add a source-contract test that verifies the script order and required surface profiles before changing production markup.

### Task 3: Material and scene styling

**Files:**
- Modify: `css/base.css`
- Modify: `css/layout.css`
- Modify: `css/apps.css`

- [ ] Lower shell fill opacity and separate stable application content tokens.
- [ ] Add filter-backed backdrop layers, dynamic specular rim, caustic glow, opposite-edge shade and press deformation.
- [ ] Add wallpaper grid/arcs/color seams and ensure they are visible through priority shells.
- [ ] Add dark-mode, mobile, unsupported-browser and reduced-motion overrides.

### Task 4: Functional and visual verification

**Files:**
- Modify as required from test evidence only.

- [ ] Run all Node tests and JavaScript syntax checks.
- [ ] Verify unlock, launcher, Spotlight, control center, context menu and representative applications at 1440×900.
- [ ] Verify full-screen windows and shell controls at 390×844.
- [ ] Inspect console and capture desktop screenshots with liquid surfaces open.
- [ ] Run an isolated-context subagent evaluation for visual and functional scores; fix findings until both reach at least 90 or document concrete blockers.
- [ ] Commit final changes and push `main` to origin.
