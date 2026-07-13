# Bos Liquid Glass Desktop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Bos into a polished, zero-dependency Liquid Glass desktop while preserving and strengthening its real local workflows.

**Architecture:** Keep the existing global `Bos` state and application loaders. Add a small pure shell-utility module for testable search/command behavior, then evolve the HTML shell, CSS token system, UI renderer, and window presentation in place. Browser QA remains the source of truth for visual and interaction acceptance.

**Tech Stack:** HTML5, CSS3, ES6 JavaScript, localStorage, Node.js built-in test runner, Browser/IAB.

---

### Task 1: Testable shell utilities

**Files:**
- Create: `test/desktop-utils.test.js`
- Create: `js/core/desktop-utils.js`
- Modify: `index.html`

- [ ] **Step 1: Write failing tests for query normalization, ranked app search, and command resolution**
- [ ] **Step 2: Run `node --test test/desktop-utils.test.js` and confirm it fails because the module does not exist**
- [ ] **Step 3: Implement a dependency-free UMD utility module exporting `normalizeQuery`, `rankApps`, and `resolveCommand`**
- [ ] **Step 4: Run the test again and confirm all utility tests pass**
- [ ] **Step 5: Load the module before `ui.js` in `index.html`**

### Task 2: Liquid Glass design tokens and shell structure

**Files:**
- Modify: `index.html`
- Modify: `css/base.css`
- Modify: `css/layout.css`

- [ ] **Step 1: Add semantic top bar, desktop widget rail, Spotlight dialog, Dock regions, and accessible button markup**
- [ ] **Step 2: Replace the flat wallpaper and generic surface tokens with light/dark glass, specular, depth, and motion tokens**
- [ ] **Step 3: Implement wallpaper layers, fixed glass shell surfaces, focus states, reduced motion, and narrow viewport fallbacks**
- [ ] **Step 4: Render at 1440x900 and compare the shell geometry against the SVG concept**

### Task 3: Launcher, Spotlight, widgets, and Dock behavior

**Files:**
- Modify: `js/core/ui.js`
- Modify: `js/core/state.js`
- Modify: `css/layout.css`
- Modify: `js/apps/tools.js`

- [ ] **Step 1: Render the new launcher groups using shared ranking utilities and preserve shortcut actions**
- [ ] **Step 2: Implement Spotlight open/close, keyboard selection, query ranking, and application launch**
- [ ] **Step 3: Render live Today and Tasks widgets from current date, settings, weather city, and `bos-todos`**
- [ ] **Step 4: Dispatch and listen for `bos:datachange` after todo/settings mutations to refresh widgets**
- [ ] **Step 5: Rebuild Dock rendering for pinned, running, active, and minimized application states**
- [ ] **Step 6: Run utility tests and browser-test launcher/Spotlight application launch**

### Task 4: Window and application surface upgrade

**Files:**
- Modify: `js/core/window.js`
- Modify: `css/layout.css`
- Modify: `css/apps.css`

- [ ] **Step 1: Add accessible window control labels and application identity hooks**
- [ ] **Step 2: Implement the double-layer glass window body, specular rim, active depth, traffic-light controls, and refined resize handle**
- [ ] **Step 3: Harmonize inputs, buttons, sidebars, toolbars, tables, and editor surfaces without changing application behavior**
- [ ] **Step 4: Add mobile full-screen window behavior and disable resizing below 768px**
- [ ] **Step 5: Browser-test drag, resize, maximize, minimize, restore, and close**

### Task 5: End-to-end usability and fidelity QA

**Files:**
- Modify as needed: `index.html`, `css/*.css`, `js/core/*.js`, `js/apps/*.js`
- Create temporarily then remove: `.codex-qa/*`

- [ ] **Step 1: Verify unlock, launcher search, Spotlight keyboard flow, todo create/complete/persistence, theme switch, and application window lifecycle**
- [ ] **Step 2: Check Browser console for errors and run `node --test test/desktop-utils.test.js`**
- [ ] **Step 3: Capture 1440x900 and 390x844 screenshots**
- [ ] **Step 4: Use `view_image` on the SVG concept render and latest desktop screenshot in the same QA pass**
- [ ] **Step 5: Write a five-point fidelity ledger, fix all material mismatches, and repeat screenshots if necessary**
- [ ] **Step 6: Remove temporary QA artifacts and review `git diff --check` and `git status`**

