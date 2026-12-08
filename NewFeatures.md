# New Features

A generic template for proposing and tracking new features. Copy the template below for each new feature request.

---

## Feature Template

```markdown
### [FEAT-001] Short feature title

- **Status:** Proposed / Accepted / In Progress / Implemented / Rejected / On Hold
- **Priority:** P1 / P2 / P3 / P4
- **Component/Area:** e.g. module, file, or feature area affected

#### Summary
A brief one-or-two-sentence description of the feature.

#### Detailed Description
A full description of the desired behavior and functionality.

#### Technical Considerations
Implementation ideas, affected files/modules, dependencies, performance concerns, etc.

#### Alternatives Considered (optional)
Other approaches that were evaluated and why they were not chosen.

#### Related Issues
Links to related bugs, features, or discussions.

#### Notes
Any additional information.
```

---

## Proposed Features

<!-- Add new feature requests below using the template -->
```markdown
### [FEAT-002] Remove excess popups

- **Status:** Accepted
- **Priority:** P2
- **Component/Area:** `js/events/eventHandlers.js`, `js/analysis/analysisUI.js`, `js/ui/fileInfo.js`, `index.html`

#### Summary
There are way too many popups e.g. when cropping. Replace blocking `alert()` dialogs with a non-blocking status line that disappears after a timeout.

#### Detailed Description
Remove popups if they are not necessary. Informational and non-critical messages are shown in a status line instead, which fades out automatically after a timeout. Only real load errors and the destructive-action confirmation stay as dialogs.

Current inventory (11 `alert()` calls, 1 `confirm()`, no `prompt()`):

| Where | Message | Decision |
|---|---|---|
| `eventHandlers.js` crop handler | Crop success summary | Status line |
| `eventHandlers.js` undo handler | "Successfully restored original GPX files" | Status line |
| `eventHandlers.js` crop handler | Crop refused (no lines set / no files) | Status line |
| `eventHandlers.js` undo handler | "No backup available to restore" | Status line (nearly unreachable: the Undo button is hidden without a backup) |
| `eventHandlers.js` file load | GPX parse error, non-GPX file | Keep as `alert`, but batch into one message per load instead of one per file |
| `eventHandlers.js` clear lines | Confirm before clearing both lines | Keep (guards a destructive action) |
| `eventHandlers.js` `startPlayback` | No visible tracks for playback | Status line |
| `analysisUI.js` `showAnalysisError` | Analysis error (fewer than two tracks) | Status line (also resolves BUG-014) |
| `fileInfo.js` | "File not found", "No track data available" | Status line |

The lap/file info modal in `fileInfo.js` is a panel, not a popup, and stays.

#### Technical Considerations
- Add one status element to `index.html` and a small `showStatus(message, type)` helper (for example in `js/ui/`) that sets the text, applies an info/warning/error style, and clears it after a timeout. A new message replaces the current one and restarts the timer.
- Messages are text, not HTML: set `textContent` (see BUG-004) since they can contain file names.
- Use a longer timeout, or keep the message until dismissed, for errors and for the crop summary. The crop summary lists files dropped because they do not intersect the lines, and that information should not vanish in a couple of seconds.
- Wording issue to settle while touching the crop message: it says non-intersecting files were "hidden", but `cropAllGpxFiles` removes them from the file list and only Undo restores them. Either fix the wording or change the behavior to actually hide them.
- Add `role="status"` / `aria-live="polite"` so screen readers announce the messages.

#### Alternatives Considered (optional)
- Removing the crop and undo messages entirely: rejected because the crop summary carries information about dropped files that would otherwise be lost silently.
- A persistent message log or toast stack: more UI than the problem needs.

#### Related Issues
BUG-014 (repeated analysis alerts on auto-refresh), BUG-004 (escape file names in messages), FEAT-012 (prefers hover tooltips over new popups).

#### Notes
Decision: use a status line that disappears after a timeout (chosen over removing the messages or keeping dialogs).

```



```markdown
### [FEAT-003] Remove the legacy monolithic `script.js` and unused Leaflet.draw

- **Status:** Accepted
- **Priority:** P3
- **Component/Area:** `script.js`, `index.html`, `README.md`, `CONTRIBUTING.md`

#### Summary
`index.html` still references the Leaflet.draw CSS/JS (nothing uses it) and keeps a commented-out `<script src="script.js">`, while `script.js` remains a full duplicate of the old monolithic app.

#### Detailed Description
Delete `script.js`, remove the Leaflet.draw `<link>`/`<script>` includes, and remove the commented-out legacy script tag. This reduces download size, removes a large maintenance/duplication hazard, and prevents future edits landing in the wrong file.

#### Technical Considerations
Verified during triage: no code uses `L.Draw`, `L.Control.Draw`, `L.Edit` or `leaflet-draw` CSS classes (in `js/`, `main.js`, `styles.css`, `index.html` or `script.js`); line drawing is implemented by hand in `js/map/lineManager.js`. The modular `js/` implementation is the only active entry point via `main.js`, and `index.html` has the `script.js` tag commented out.

`script.js` is still being edited (recent commits touch it), so the duplication hazard is real. It has 3,406 lines and 68 top-level functions; 13 have no same-named counterpart in `js/` and look like renames (for example `toggleGpxFile` -> `toggleGpxFileVisibility`, `showAnalysis` -> `showAnalysisPanel`). This was matched by name only, so skim those 13 before deleting to confirm nothing unique is lost. Git history keeps the old file.

Steps:
1. Delete `script.js`.
2. In `index.html`, remove the Leaflet.draw `<link>` and `<script>`, their two comment lines, and the commented-out `script.js` tag.
3. Update the docs that call `script.js` "reference only": `README.md` (development notes) and `CONTRIBUTING.md` (contribution steps).
4. Smoke test in a browser: map loads, line drawing, crop/undo, playback, analysis.

Nothing else references `script.js` (no package.json, CI or other HTML). Effort is small and risk is low.

#### Related Issues
None. Removing `script.js` also removes the "which file?" ambiguity that came up while fixing BUG-004 to BUG-008.
```

```markdown
### [FEAT-004] Safe HTML rendering helper and event delegation

- **Status:** Proposed
- **Priority:** P2
- **Component/Area:** `js/ui/fileList.js`, `js/ui/fileInfo.js`, `js/gpx/fileManager.js`, `js/playback/playbackUI.js`

#### Summary
Centralize escaping of GPX-derived strings and replace inline `onclick` handlers with delegated listeners so untrusted names can never be injected as HTML.

#### Detailed Description
Add a small `escapeHtml` utility (or a shared `el()`/template helper) and route every interpolated track name, file name, and waypoint description through it. Replace inline handlers such as `onclick="handleShowInfo(${fileId}, ...)"` and `onclick="toggleFileGroup('${baseName}')"` with `data-*` attributes plus a single delegated `click` listener on the file-list container.

#### Technical Considerations
Fixes BUG-004 and BUG-005 at the root. Keep the existing `window.handle*` globals only if needed for backwards compatibility during migration.

#### Related Issues
BUG-004, BUG-005
```

```markdown
### [FEAT-005] Debug logging switch and console cleanup

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js`, `js/gpx/intersection.js`, `js/gpx/fileManager.js`, `js/playback/*`

#### Summary
Several `console.log` calls and a `console.table` performance report run in production and clutter the console during normal use.

#### Detailed Description
Introduce a `DEBUG` flag in `js/config.js` (or a tiny logger) and gate diagnostic output behind it. Keep the playback performance metrics available only when debugging is enabled, and remove per-file add/remove logs from the normal path.

#### Technical Considerations
Avoid logging per animation frame. The metrics collection itself (timing accumulation) should also be skipped when debug is off to avoid overhead.

#### Related Issues
None
```

```markdown
### [FEAT-006] Automated test suite

- **Status:** Proposed
- **Priority:** P2
- **Component/Area:** `js/utils/geometry.js`, `js/gpx/intersection.js`, `js/gpx/cropper.js`, `js/analysis/analyzer.js`

#### Summary
The project has no tests, yet it relies on non-trivial geometry, lap-sequencing, and analysis math that is easy to regress.

#### Detailed Description
Add unit tests (e.g. Vitest) covering: `lineSegmentIntersection`/`distanceToLineSegment`, lap detection (start-only, finish-only, both, multiple crossings), cropping naming and point construction, time-difference normalization, and the `escapeHtml` helper. Add a GitHub Actions workflow to run them on push/PR.

#### Technical Considerations
DOM-dependent modules (`fileList`, `fileInfo`, `chartRenderer`) can be tested with jsdom or kept thin and mocked. Export the pure helpers so they are importable in tests.

#### Related Issues
BUG-001, BUG-002
```

```markdown
### [FEAT-007] Multi-level undo history

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/gpx/cropper.js`, `js/state.js`, `js/events/eventHandlers.js`

#### Summary
Undo Crop only supports a single level; once used, the backup is discarded.

#### Detailed Description
Keep a bounded stack of file-state snapshots so repeated crop/undo and other destructive operations (remove file, clear lines) can be undone step by step. Surface Undo/Redo buttons with disabled states when the stack is empty.

#### Technical Considerations
Snapshots deep-copy track data; cap the stack size or store deltas to limit memory for large files. Consider what to do with cropped point data versus original data.

#### Related Issues
BUG-008
```

```markdown
### [FEAT-008] Accessibility improvements

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `index.html`, `js/ui/*`, `js/map/lineManager.js`

#### Summary
Icon-only buttons (info, baseline, visibility, remove) have no accessible names, panels cannot be operated by keyboard, and focus states are minimal.

#### Detailed Description
Add `aria-label`s to icon buttons, mark panels with `role="dialog"`/`aria-labelledby`, support keyboard movement/resizing or at least tab order for panel contents, and ensure the file list and playback controls are reachable and announce state changes.

#### Technical Considerations
Keep emoji icons but wrap them with visually-hidden text. Ensure the canvas chart has a text alternative and that alerts are replaced with accessible inline messages (also helps BUG-014).

#### Related Issues
BUG-014
```

```markdown
### [FEAT-009] Linting, formatting, and CI checks

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** project root

#### Summary
There is no linter/formatter configuration, so issues like unused variables (`const isHidden` in toggle handlers) and dead exports accumulate unnoticed.

#### Detailed Description
Add ESLint (with an ES-module config) and Prettier, plus npm scripts (`lint`, `format`). Run lint in CI alongside tests. Configure rules to catch unused variables, undefined globals, and consistent quoting.

#### Technical Considerations
Keep the browser global `L` declared. Add an `.editorconfig` and document the commands in `README.md`.

#### Related Issues
FEAT-006
```

```markdown
### [FEAT-010] Export analysis results

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `js/analysis/chartRenderer.js`, `js/analysis/analysisUI.js`

#### Summary
Allow users to export the time-difference chart and the underlying data for sharing and further analysis.

#### Detailed Description
Add buttons to download the analysis chart as a PNG (from the canvas) and the per-track time-difference samples/statistics as CSV. Optionally support copying a summary.

#### Technical Considerations
The chart canvas already holds the rendered image; `canvas.toDataURL('image/png')` is sufficient. For CSV, serialize `analysisResult.comparisons[].timeDifferences` and stats.

#### Related Issues
None
```

```markdown
### [FEAT-011] Configurable intersection tolerance / line snapping

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/gpx/intersection.js`, `js/config.js`

#### Summary
After the BUG-001 fix, laps require an exact geometric crossing. GPS noise can make a track that visually crosses a line pass just beside it, producing a missed lap.

#### Detailed Description
Add a configurable small tolerance (in meters/degrees) that snaps near-crossings to an intersection, while still avoiding the old "pass close to the line" false positives. Expose the value in the UI or config and show a warning when a track nearly but not exactly crosses a line.

#### Technical Considerations
Reintroduce a distance check only in combination with a same-side/opposite-side test (segment endpoints strictly on opposite sides of the line) so only true crossings within tolerance are accepted.

#### Related Issues
BUG-001
```

```markdown
### [FEAT-012] Performance-colored tracks on the map

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/gpx/fileManager.js`, `js/analysis/analyzer.js`, `js/analysis/chartRenderer.js`, `js/utils/colors.js`, new `js/map/performanceRenderer.js`, `index.html`

#### Summary
Color each rendered track segment on the map by its *relative speed* to the baseline lap — green where it is catching up, red where it is falling behind, neutral where it holds pace — turning the map into an at-a-glance performance heatmap.

#### Detailed Description
Today every track is drawn as a single solid colour. When track analysis is available, each comparison track should instead be drawn with a diverging colour gradient along its length. The colour reflects the **rate of change of the time gap** (i.e. how the track is gaining or losing time), not the absolute gap at a point:
- Where the gap is **shrinking** (the track is catching up to the baseline) it is coloured **green**.
- Where the gap is **growing** (the track is falling behind the baseline) it is coloured **red**.
- Where the gap is **held** (matching the baseline's pace) it is **neutral** (grey/white).
- The colour changes **gradually** through a continuous green → neutral → red diverging scale, so subtle pace differences are visible as colour depth rather than hard bands.
- The **baseline** track is neutral everywhere, since its gap is constant by definition.
- Colour is derived from the analysis samples (`comparisons[].timeDifferences`, i.e. `{distance, timeDifference}`): compute the local slope of the normalized time-difference curve (delta change per unit distance) at each polyline vertex and map it to colour.
- A **shared, symmetric scale** is used across all comparison tracks so colours remain comparable between them (not per-track auto-ranged). A legend displays the seconds-per-kilometre (or % pace) range on each side.
- A **"Colour by performance"** toggle in the analysis panel switches between the normal solid colours and the performance gradient. It stays disabled (or auto-off) when there is no valid analysis.
- **Hovering** a coloured segment shows a lightweight tooltip with the local relative pace at that location, e.g. `-3.1 s/km (catching up)`.
- During playback, the **playback marker** can optionally be tinted by its current relative pace so the map, chart, and marker all agree.

#### Technical Considerations
- Leaflet polylines are single-coloured, so per-segment colouring means either splitting the line into many short polylines (slow for large tracks) or using a canvas-based hotline renderer. Recommend **`leaflet-hotline`** (canvas renderer with per-vertex colours) or a custom `L.Canvas` layer; `leaflet-polycolor` is an alternative.
- The colour value is the **local slope** of the time-difference curve, not the delta itself: for consecutive analysis samples compute `(timeDifference[i+1] - timeDifference[i]) / (distance[i+1] - distance[i])` (seconds per metre, convertible to s/km or % pace). Negative slope = catching up (green), positive slope = falling behind (red), ~0 = neutral.
- Add pure helpers to `js/utils/colors.js`: `paceDeltaToColor(slope, scale)` → HSL/RGB via a continuous diverging green→neutral→red gradient (e.g. HSL hue rotating from ~140° through ~60° to ~0°), and `buildPaceScale(slopes)` → a range symmetric around 0 (e.g. max absolute |s/km|, optionally clamped to a sensible default). Keep this testable (see FEAT-006).
- Map each polyline vertex to a colour by evaluating the adjacent sample slope (interpolating between samples) at the vertex's cumulative distance; reuse `calculateCumulativeDistances`. Only the **overlapping distance** can be scored — points beyond a shorter comparison track's end stay neutral/grey.
- Slopes are sensitive to GPS noise, so **smooth** the sample slopes first (e.g. a small moving average or a wider finite-difference window) before colour mapping; otherwise the map will flicker between green and red.
- Either extend `createGpxLayers`/`addGpxFile` to build the right layer type, or add a dedicated `performanceRenderer` module that swaps the visible layer when the toggle changes. **Cache** built layers per `(fileId, baseline, scale)` so refreshes don't rebuild every frame.
- Recolour when: the baseline changes, the analysis refreshes, visibility changes, or a new file is loaded. Respect existing visibility toggles and playback markers.
- Identity should key off the shared `getTrackIdentity(fileId, trackIndex, lapNumber)` helper so it stays consistent with analysis and playback (see BUG-002).

#### Alternatives Considered
- **Colour by absolute time difference (ahead/behind)** — the original idea. It shows the standing gap but not *why* it changed, so a track that is ahead but fading still looks "good". Relative pace is more actionable for racing analysis.
- **A single colour per whole track based on its final delta** — trivial to implement but loses *where* time is gained or lost, which is the entire point of the heatmap.
- **Encoding relative pace via line width or dash pattern** — harder to read at a glance and conflicts with the existing dashed style used for GPX routes.
- **A separate heatmap overlay canvas** — more implementation and sync work with Leaflet pan/zoom than a hotline layer.

#### Related Issues
- FEAT-010 (export the resulting heatmap image), FEAT-011 (intersection tolerance changes lap segmentation and therefore the deltas), FEAT-002 (use hover tooltips rather than adding more popups), BUG-004 (escape any names shown in tooltips).

#### Notes
- **Interpretation:** Green means *currently faster than the baseline* (gaining time) and red means *currently slower* (losing time). A track can be ahead overall yet show red where it is losing ground, which is the intended, more informative signal.
- **Accessibility:** red/green alone is not colour-blind safe — offer an alternate palette (e.g. blue/orange) or pair colour with a second cue, and always keep a legend.
- **Missing timing data:** tracks/points without timestamps cannot be scored — render them neutral/grey and explain this in the legend.
- **Smoothing:** per-segment slopes are noisy, so a moving average (or a wider finite-difference window) is important to avoid a flickering green/red map.
- **Performance:** canvas rendering plus layer caching is important for large multi-file sessions; avoid rebuilding layers inside the playback animation loop.
- **Scale choice is a UX decision:** a fixed shared scale keeps tracks comparable, while a per-session auto scale makes small pace differences visible. Consider offering both.
```

```markdown
### [FEAT-013] Move Fit Tracks into the Edit Tracks panel

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `index.html`, `js/events/eventHandlers.js`, `styles.css`

#### Summary
Move the **Fit Tracks** action from the main toolbar into the **Edit Tracks** panel.

#### Detailed Description
Keep Fit Tracks available as an explicit action for framing all visible tracks, but place its button inside the Edit Tracks panel and remove the separate toolbar button. Preserve the current map-view behavior: routine UI refreshes must not reset pan or zoom.

#### Technical Considerations
Wire the panel button to the existing fit-visible-tracks action and ensure it remains accessible while the panel is open. Do not add a second independent fit implementation.

#### Related Issues
BUG-013
```

```markdown
### [FEAT-014] Explicit zero-overlap / no-overlap state for analysis

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js`, `js/analysis/analysisUI.js`

#### Summary
When the two tracks overlap over zero distance (or no comparison samples exist), surface an explicit "no overlapping distance / no time data" state instead of hanging or silently rendering an empty chart with a flat zero line.

#### Detailed Description
Compute `maxDistance` and the number of usable samples before the render loop; if `maxDistance <= 0` or `differences.length === 0`, return a distinct failure/empty result from `calculateTrackAnalysis` (rather than an error string) so the UI can render a dedicated empty state. Keep the "need ≥ 2 tracks" error path separate.

#### Technical Considerations
`analyzer.js` already computes `maxDistance` in `calculateTimeDifferences` (`analyzer.js:168-171`); return `{ success: true, empty: true, ... }` or a distinct `result.empty` flag and render a dedicated empty state in the chart/legend/stats. Do not reuse the error path.

#### Related Issues
BUG-017
```
```markdown
### [FEAT-015] Report the overlapping range and per-track coverage

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js`, `js/analysis/chartRenderer.js`, `js/analysis/analysisUI.js`

#### Summary
Analysis currently hides how much of each track is actually comparable — the chart x-range spans the baseline's full extent while the lines stop at the shared end, and `finalDifference` is ambiguous. Show the overlap range, the fraction of each track covered, and where the comparison track ends.

#### Technical Considerations
`analyzer.js` already computes `maxDistance` in `calculateTimeDifferences`; expose it on the result (e.g. `result.overlap = { maxDistance, baselineCoverage, comparisonCoverage }`) and render it in the chart/stats. Consider a faint "end of overlap" marker on the chart.

#### Related Issues
BUG-052
```
```markdown
### [FEAT-016] Surface missing/invalid time data as a first-class state

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js`, `js/analysis/analysisUI.js`, `js/analysis/chartRenderer.js`

#### Summary
Today a missing-time track silently degrades (BUG-021/033/035). Show "no time data" / "partial time data" explicitly in the legend, stats panel, and chart (e.g. a dashed/grey line or a note), and let the user see how much of the track was timed.

#### Technical Considerations
`calculateTrackAnalysis` can classify each track as timed / partial / untimed by counting samples with both times vs total samples (`analyzer.js:176-192`); `analysisUI.js` can then render `N/A (untimed)` instead of `+0.0s` and skip the time-analysis section while still showing distance/duration.

#### Related Issues
BUG-021, BUG-033, BUG-035
```
```markdown
### [FEAT-017] Make the baseline fallback visible

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js`, `js/events/eventHandlers.js`

#### Summary
When the selected baseline is unavailable (hidden, removed, or not found), the analysis should say so (inline message + file-list highlight state) rather than silently falling back to the first track.

#### Technical Considerations
Have `findBaselineTrack` return `{ baselineTrack, baselineIndex, fallback: true }`; `updateTrackAnalysis` can show `showAnalysisInlineError('Baseline unavailable — using first visible track')` (non-blocking, like BUG-014) and leave the stored baseline selection intact so the user's choice survives.

#### Related Issues
BUG-022
```
```markdown
### [FEAT-018] File-info modal hardening

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/ui/fileInfo.js`

#### Summary
Single modal instance (close the previous one first), `role="dialog"` + `aria-modal="true"`, Escape-to-close, focus the Close button on open, restore focus on close, and a title/labelledby. One `id` is also what makes the duplicate-id bug visible — unique ids or no ids at all (use a ref).

#### Technical Considerations
Replace the `id="closeInfoModal"` selector with a ref to the current modal's button; add a keydown listener for Escape; focus the button on open and return focus to the triggering button on close.

#### Related Issues
BUG-028
```
```markdown
### [FEAT-019] Focus/scroll/state restoration after file-list re-render

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/ui/fileList.js`

#### Summary
Every `refreshUI()` (toggle, baseline, remove, load, crop) rebuilds `innerHTML`, wiping focus, `scrollTop`, and any open group state. Keep `content` scroll position, restore focus to the same button (e.g. by `data-file-id`/`data-lap` attributes), and persist collapsed-group state in a module-level `Set` keyed by `safeId`.

#### Technical Considerations
Add `data-file-id`/`data-lap` to buttons; after re-render, re-focus the button matching the element that was focused before the re-render; persist group collapsed state in a module-level `Set` keyed by `safeId`.

#### Related Issues
BUG-048
```
```markdown
### [FEAT-020] Progress semantics consistency — bar vs. text

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/playback/playbackManager.js`, `js/playback/playbackUI.js`

#### Summary
The progress bar/slider show the **maximum** per-track normalized segment progress across visible tracks, while the text shows `currentSegmentPoints / totalSegmentPoints` (a point-count ratio). The two numbers diverge (e.g. one track done, another at 30% → bar 100%, text ~40%). Pick one definition (e.g. average of per-track progress, or the point-count ratio) and use it for both the bar and the text.

#### Technical Considerations
`calculatePlaybackProgress` also computes `totalSegmentPoints`/`currentSegmentPoints` that are never used (dead code, `playbackManager.js:121-123`). Note that `calculatePlaybackProgress` also computes `totalSegmentPoints`/`currentSegmentPoints` that are never used (dead code).

#### Related Issues
BUG-039
```
```markdown
### [FEAT-021] SEO/social/favicon meta

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `index.html`

#### Summary
The head has only charset, viewport, title, two stylesheets. No `<meta name="description">`, no Open Graph/Twitter Card tags (`og:title`, `og:description`, `og:image`, `og:url`, `twitter:card`), no `<link rel="canonical">`, no `<link rel="icon">`/favicon (browsers request `/favicon.ico` and 404), no `<meta name="theme-color">`, no `<meta name="robots">`, no `<noscript>` fallback (the whole app is JS; with JS disabled the page is an empty shell).

#### Technical Considerations
An `og:image` needs an absolute URL; the app has no favicon asset to point at — either add one or use an inline SVG `data:` URI.

#### Related Issues
None
```
```markdown
### [FEAT-022] Icon-only primary toolbar buttons — aria-labels

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `index.html`, `styles.css`

#### Summary
Primary toolbar buttons are icon-only with hidden text until hover/focus (`.map-control-btn` sets `font-size: 0`, width 44px, `overflow: hidden`, revealing the text on hover/focus). On touch devices there is no hover, so the six primary controls render as bare glyphs (`〰 ▶ ⚑ ⌁ ?`) that the user cannot tell apart; only `fitTracks` has a `title` attribute. Add `aria-label` (and a `title`) to every button, or use a bottom-nav style that shows labels on small screens.

#### Technical Considerations
Keep the icon-only look on hover/focus, but add `aria-label` and `title` to every button; do not duplicate the existing FEAT-008 (file-list icon buttons) — this is the primary toolbar.

#### Related Issues
FEAT-008
```
```markdown
### [FEAT-023] Docs sync for FEAT-003

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `README.md`, `CONTRIBUTING.md`

#### Summary
README (`README.md:191`) and CONTRIBUTING (`CONTRIBUTING.md:26`) both say the legacy `script.js` is "kept for reference only" and that changes go in `js/` — both will be wrong the moment FEAT-003 lands. README's third-party list (`README.md:203`) also credits Leaflet.draw, which is unused and will be removed by FEAT-003.

#### Technical Considerations
Update the docs as part of FEAT-003 (step 3 of that feature): remove the script.js reference, the Leaflet.draw credit, and the "kept for reference" note.

#### Related Issues
FEAT-003
```
```markdown
### [FEAT-024] CSP and SRI for remaining CDN assets

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `index.html`

#### Summary
The Leaflet CSS/JS include `integrity` + `crossorigin`, but the unused Leaflet.draw CSS/JS do not, and there is no `<meta http-equiv="Content-Security-Policy">` anywhere (no `default-src`/`script-src`/`style-src`). The draw plugin is never used by any code and should not be shipped at all — tracked as FEAT-003. If it stays until then, at least add SRI. A CSP meta is also worth adding (note: Leaflet tiles come from `tile.openstreetmap.org`/`server.arcgisonline.com` and styles/scripts from `unpkg.com`/`cdnjs.cloudflare.com`, so a restrictive CSP must allow those hosts).

#### Technical Considerations
A CSP meta must allow the tile/CDN hosts; start with a permissive `default-src` and tighten incrementally.

#### Related Issues
FEAT-003
```
```markdown
### [FEAT-025] Dead code and unused exports cleanup

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `js/map/mapManager.js`, `js/events/eventHandlers.js`, `js/playback/playbackManager.js`, `js/playback/playbackUI.js`, `js/gpx/fileManager.js`, `js/utils/geometry.js`, `js/gpx/intersection.js`, `js/config.js`, `js/ui/fileList.js`, `js/ui/panelManager.js`

#### Summary
Several exports and state fields exist only for the legacy monolith and are never used by the modular implementation: `mapManager.fitBounds`, `window.handleStartPlayback`, `resetPlayback`, `interpolatePosition`, `clearAllGpxFiles`, `INTERSECTION_THRESHOLD` (import + constant), `playbackState.maxPoints`, `INTERPOLATED_START_DELAY`/`DEFAULT_SPEED`, and the `currentPosition`/`targetPosition`/`interpolationProgress` fields.

#### Technical Considerations
Delete the unused exports/fields (or wire them up) as part of cleanup. `resetPlayback` also leaks markers (nulls `track.marker` without removing it) — fix or remove. `clearAllGpxFiles` also ignores baseline/backup/cropOrigins — fix or remove.

#### Related Issues
BUG-069
```
```markdown
### [FEAT-026] `.gitignore` modernization

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `.gitignore`

#### Summary
363 lines of `.NET`/Visual Studio rules (`[Dd]ebug/`, `*.sln`, `_ReSharper*`, NuGet, etc.) for a repo with no build system, no package.json, no `node_modules` — mostly irrelevant. It also lacks the entries a static web project actually needs: `.DS_Store`, `Thumbs.db`, `*.swp`, `.vscode/`, `.idea/`, `.env`, `.sass-cache/`.

#### Technical Considerations
Replace the Visual Studio template with a minimal static-site `.gitignore` (OS/editor/env entries).

#### Related Issues
None
```
```markdown
### [FEAT-027] `main.js` CDN failure handling

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `main.js`, `index.html`

#### Summary
If `leaflet.js` fails to load (offline, blocked CDN, SRI mismatch), `main.js` runs `new MapManager()` against an undefined `L` and the page is a permanent blank map with no message. There is no `window.onerror`/fallback, no `<noscript>`, and no "check your connection / CDN is unavailable" notice.

#### Technical Considerations
A `defer` + error check that renders a fallback notice would be a low-effort robustness win.

#### Related Issues
None
```
```markdown
### [FEAT-028] Performance and allocation polish

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `js/gpx/fileManager.js`, `js/gpx/cropper.js`, `js/gpx/parser.js`, `js/analysis/analyzer.js`, `js/playback/playbackUI.js`

#### Summary
Several allocations/recomputations are avoidable: `getVisibleBounds` allocates one object per point per call (invoked on every `refreshUI` while unfitted); `createBackup` deep-copies smoothed playback points (~4× the GPS points) on every crop; popups are built eagerly at file-load time for every layer; `track.playbackPoints` is computed at parse time for every parsed track; `calculateTrackAnalysis` recomputes cumulative distances for every visible track on every refresh; `createTrackPlaybackMarker` re-binds a fresh popup every point advancement.

#### Technical Considerations
Precompute/cache bounds per visible-file set (or build `L.latLngBounds` directly from raw lat/lng arrays); deep-copy only `points` in the backup (and drop/regenerate `playbackPoints` on restore); build popups on popup-open instead of eagerly; compute playback points lazily; reuse the `cumulativeDistanceCache` pattern; throttle popup rebinding (only update the popup when it is open).

#### Related Issues
BUG-054
```
```markdown
### [FEAT-029] Lap-file name parsing is regex-coupled to the cropper naming

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `js/utils/trackSegments.js`, `js/ui/fileList.js`, `js/analysis/analyzer.js`

#### Summary
`getFileLapNumber` and the `fileList.js`/`analyzer.js` regexes both assume `(Lap N)` / `(Track N, Lap N)`. A genuinely user-named file containing `(Lap 1)` in its name is misclassified as a lap file (e.g. `my (Lap 1).gpx`), and two distinct files with the same base name merge into one file-list group.

#### Technical Considerations
Carry the lap number on the file/track metadata instead of parsing the file name, or tighten the regex anchors.

#### Related Issues
BUG-055
```
```markdown
### [FEAT-030] Playback timing and popup polish

- **Status:** Proposed
- **Priority:** P4
- **Component/Area:** `js/playback/playbackManager.js`, `js/playback/playbackUI.js`, `js/utils/geometry.js`, `js/events/eventHandlers.js`

#### Summary
Several playback-layer gaps: duplicate `hasTimingData` logic (manager vs UI, both using raw `?.time` truthiness); speed change does not rescale `fallbackElapsed`; seek does not reset `pauseStartTime`/`fallbackElapsed`; `interpolatePointTime` propagates the next point's time when the source time is missing (and returns the invalid string on parse failure); `createSmoothedPlaybackPoints` copies elevation from the segment start instead of interpolating; popup is not rebound when a file is re-shown; progress slider is enabled while paused; the interpolated-start marker uses the raw interpolated start for the whole 500 ms dwell; `drawPlaybackMarkers` re-queries the legend DOM every frame; `maxPoints` is stored but never used.

#### Technical Considerations
Single shared helper that validates that the timestamp actually parses (`Number.isFinite(Date.parse(time))`); scale `fallbackElapsed` by the old/new speed ratio (or reset it) when speed changes; reset `pauseStartTime`/`fallbackElapsed` in both seek functions; interpolate elevation the same way as lat/lng; reset `markerPointIndex` when the file becomes visible again; disable/dim the slider while paused; drop or proportionalize the dwell; cache the legend delta elements when the chart is drawn; use or drop `maxPoints`.

#### Related Issues
BUG-040, BUG-041, BUG-063
```
## In Progress

<!-- Move features here when working on them, keeping their full history -->

## Completed Features

<!-- Move completed features here, keeping their full history -->
```markdown
### [FEAT-001] Move Crop buttons

- **Status:** Implemented
- **Priority:** P2

#### Summary
Combine Edit course and cropping buttons

#### Detailed Description
Crop/Undo Crop -buttons should be part of the Edit Course functionality. Remove separate buttons from the side menu and add them to Edit Course panel. Crop/undo crop buttons should toggle between themselves so that only one is shown at a time.
```

## Rejected / On Hold

<!-- Features that were declined or postponed, with reasoning -->
