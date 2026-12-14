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
```markdown
### [FEAT-031] Cache numeric point timestamps for playback

- **Status:** Proposed
- **Priority:** P2
- **Component/Area:** `js/playback/playbackManager.js`, `js/events/eventHandlers.js`, `js/playback/playbackUI.js`

#### Summary
`animatePlayback()` calls `Date.parse()` on the current and next point timestamps for every track on every animation frame, and `advanceToTime()` reparses timestamps for each visited point. Precompute numeric epoch milliseconds once per prepared playback track and use them everywhere during playback.

#### Detailed Description
During `prepareTracksForPlayback()`, build a derived numeric timestamp array from the selected `playbackPoints` (one entry per point, `NaN` for missing or unparseable timestamps). Initialise `trackStartTime` from that array instead of parsing the start index again.

Use the numeric array in:
- `animatePlayback()` for the current/next point timestamp checks instead of `Date.parse(currentPoint.time)` / `Date.parse(nextPoint.time)`.
- `advanceToTime()` for the target-time comparison instead of calling `Date.parse()` for every skipped point.
- `createTrackPlaybackMarker()` / popup generation for relative track time and absolute timestamp display, constructing `Date` objects only when the popup is actually built (see FEAT-034).

Keep `point.time` strings as the canonical serialised data; the numeric array is a playback-only cache. Invalid/missing timestamps remain `NaN` and continue to drive the existing fallback accumulator, interpolated-start timing, and completion rules.

#### Technical Considerations
- Rebuild the array whenever tracks are prepared (start playback, smooth-interpolation toggle, line/crop changes) so it cannot go stale against `track.points`.
- Use a `Float64Array` sized to `playbackPoints.length` to avoid boxed-number overhead (about 8 bytes per playback point).
- Preserve `Number.isFinite` checks so invalid timestamps behave exactly as before (including BUG-021/BUG-024 handling).
- Popup display should reuse the same epoch value rather than reparsing `point.time`; keep formatting identical.
- Verify with playback metrics (`Markers`, `Progress UI`, `Chart` ms/frame), high-speed playback, multiple tracks, invalid/missing timestamps, and interpolated-start delay.

#### Alternatives Considered (optional)
- Attach a `timeMs` property to every point object: mutates parsed/cropped/smoothed GPX data and adds coupling across modules; rejected.
- Cache parsed values in a `WeakMap` keyed by the points array: still requires a map lookup per access and duplicates lifecycle handling; a prepared-track field is simpler and more predictable.

#### Related Issues
BUG-021, BUG-024, FEAT-028, FEAT-030

#### Notes
Static review found no runtime profiling; this is the lowest-risk per-frame playback change. Measure before/after with `reportPlaybackMetrics()`.
```
```markdown
### [FEAT-033] Single-pass playback progress UI with cached DOM writes

- **Status:** Proposed
- **Priority:** P2
- **Component/Area:** `js/playback/playbackUI.js`, `js/playback/playbackManager.js`, `js/events/eventHandlers.js`

#### Summary
`updatePlaybackProgress()` runs on every animation frame and traverses `playbackState.tracks` three times, queries three DOM elements per frame, and rewrites the progress bar, slider, and text even when the values have not changed.

#### Detailed Description
Compute one progress snapshot in a single pass over `playbackState.tracks`: percentage, visible track count, current/total segment points, and whether visible tracks have timing data. Use that snapshot to update the UI and have the existing exported `calculatePlaybackProgress()` delegate to the shared calculation (or update its callers) so the two implementations cannot diverge.

In `updatePlaybackProgress()`:
- Cache references to `progressFill`, `progressSlider`, and `progressText` in the module, resolving lazily if missing.
- Keep the last written width/value/text and write to the DOM only when the value changed.
- Remove the unused `totalSegmentPoints` / `currentSegmentPoints` accumulation inside `calculatePlaybackProgress()`.
- Preserve the existing text formats, including the realtime and non-realtime variants.

#### Technical Considerations
- Because percentage is derived from `currentPointIndex`, unchanged frames during slow playback will skip all DOM writes.
- The `stopPlayback()` path currently resets the DOM directly after `resetPlaybackState()` (BUG-062). Route that reset through the same UI helper or invalidate the cached last-written values so the next playback frame cannot skip updating because of stale cache state.
- Keep missing-element tolerance: absent controls should not throw.
- Preserve progress behavior on seek, pause/resume, smooth toggle, completion, and stop; verify the text includes the correct visible-track and segment-point counts with mixed visible/hidden files.
- Ensure any caller of exported `calculatePlaybackProgress()` still receives the same number.

#### Alternatives Considered (optional)
- Throttle progress updates to 10 Hz while leaving the bar at 60 Hz: adds timers/state and still writes the bar unnecessarily when the point has not advanced; write-on-change is simpler and preserves smoothness when advances occur.
- Compute progress in `animatePlayback()` and pass it to the UI: couples animation loop to DOM logic; a shared snapshot helper keeps separation.

#### Related Issues
BUG-062, FEAT-020, FEAT-028, FEAT-030

#### Notes
The current function also calls `gpxFiles.get(track.fileId)` several times per track per frame; the single-pass snapshot naturally removes those duplicate lookups.
```
```markdown
### [FEAT-034] Build playback marker popup content lazily

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/playback/playbackUI.js`, `js/utils/formatters.js`

#### Summary
`createTrackPlaybackMarker()` rebuilds the full popup HTML, calls `new Date(...).toLocaleString()`, and calls `bindPopup()` whenever the point index changes, even though the popup is normally closed. Build the content only when the popup opens and update it only while open.

#### Detailed Description
Extract the popup markup into a pure helper such as `buildTrackPlaybackPopupHtml(track, point, lat, lng)` and bind a popup to the marker once. Populate or refresh the content through the popup-open path, and while playback advances only update content if `marker.isPopupOpen()` is true.

Keep the existing fields and formatting: track name, file name, segment progress, total point, start/finish-line notices, track time, elevation, timestamp, and coordinates. Continue escaping file/track names via `escapeHtml`.

#### Technical Considerations
- The pinned Leaflet version should be checked for function-valued `bindPopup(content)` support. If unavailable, bind an initial popup once and call `setPopupContent()` on `popupopen` and on point changes while open. Verify that clicking the marker still opens the popup after this change.
- Opening a closed popup after playback has advanced must show the latest point, not the point captured at marker creation; `popupopen` must refresh from current state.
- Return/reuse the numeric timestamp from FEAT-031 if available; avoid creating `Date` objects or formatted locale strings while the popup is closed.
- Coordinate with FEAT-030's marker visibility reset when a hidden file is shown again.
- Test popup content at start, mid-playback, open while advancing, closed-and-reopened after advancement, high-speed playback, and elevation `0` vs `null` (preserve existing display contract).

#### Alternatives Considered (optional)
- Remove playback marker popups: saves the most work but removes existing information access; rejected.
- Move to a Leaflet tooltip: different interaction semantics; rejected for this performance feature.

#### Related Issues
BUG-021, FEAT-028, FEAT-030, FEAT-031, FEAT-032

#### Notes
Cheap and localized; especially valuable at high playback speed or fallback playback where the point index can advance every frame.
```
```markdown
### [FEAT-035] Throttle map-follow checks and prevent overlapping fitBounds animations

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/playback/playbackUI.js`, `js/events/eventHandlers.js`

#### Summary
`updateMapViewForPlayback()` runs every animation frame: it filters/maps all tracks, calls `map.getBounds()`, constructs bounds objects, and can call animated `map.fitBounds({ duration: 0.8 })`. Throttle the check and avoid requesting another fit while the previous animation is still in flight.

#### Detailed Description
Keep follow-location behavior, but reduce work:
- Skip marker/bounds checks when no visible active marker position changed, with a periodic safety check (for example every 250 ms) so a user panning away is still recentered when following is enabled.
- Track the last follow-check time and the last `fitBounds()` request/finish using `performance.now()` plus Leaflet `moveend`/`zoomend` events or a cooldown of at least the 0.8 s animation duration.
- Trigger an immediate check on start, seek, visibility change, and follow-toggle enable, but never start a new fit while one is already active.
- Preserve the existing buffer calculation and fit options so behavior stays recognisable when a fit is needed.

#### Technical Considerations
- Avoid relying on Leaflet private fields such as `map._animatingZoom`; track the animation through public events or a cooldown timer.
- Ensure multi-track fits still include all active markers and `maxZoom: map.getZoom()` behavior is preserved.
- Reset follow state on stop/start so a stale cooldown does not suppress the first fit of a new playback session.
- Verify with follow-location on/off, one and multiple tracks, manual map pan while playing, completion, stop, and seek.

#### Alternatives Considered (optional)
- Use `map.panTo()` on every point advance: continuous map movement and tile work, and may feel jittery; rejected.
- Remove animation from `fitBounds()`: cheaper per fit but worse UX; throttling avoids the repeated-call problem while keeping the animation.

#### Related Issues
FEAT-028, FEAT-032

#### Notes
Static review found no evidence of how often `fitBounds()` actually retriggers; instrument with the existing `Map follow (ms/frame)` metric before choosing the final throttle interval.
```
```markdown
### [FEAT-036] Precompute playback distances and binary-search seek targets

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/playback/playbackManager.js`, `js/analysis/chartRenderer.js`, `js/playback/playbackUI.js`

#### Summary
`seekPlaybackToDistance()` slices the playback segment and recomputes cumulative haversine distances on every chart click/seek, then linearly scans for the closest point. `drawPlaybackMarkers()` independently recomputes/caches the same cumulative distances. Compute them once per prepared track and use binary search for monotonic distances.

#### Detailed Description
In `prepareTracksForPlayback()`, after selecting `playbackPoints` and computing `startIndex`/`endIndex`, compute cumulative distances over the selected playback point array once and store them on the track (for example `playbackDistances: Float64Array`). Expose or store the segment baseline (`playbackDistances[startIndex]`) and segment length so consumers do not subtract repeatedly.

Update `seekPlaybackToDistance(targetDistance)` to:
- Map the analysis target to playback distance exactly as today using `track.analysisDistances` and the segment total from the precomputed array.
- Find the closest point in `[startIndex, endIndex]` with a binary search over the monotonic cumulative distances (lower bound plus neighbour comparison), preserving the current earliest-index tie behavior from the linear scan.
- Perform the same timing/flag resets as today.

Update `drawPlaybackMarkers()` to use `track.playbackDistances` for normalized playback progress instead of recomputing via `cumulativeDistanceCache` and subtracting start/end values.

#### Technical Considerations
- Cumulative distances are non-decreasing, including duplicate distances from zero-length steps; binary search must handle duplicates and clamp to the segment bounds.
- Preserve behavior for a zero-length segment (`targetProgress`/distance fallback) and for `smoothInterpolation` off (raw `track.points` selected as playback geometry).
- A `Float64Array` uses 8 bytes per playback point and is rebuilt whenever tracks are prepared; no invalidation is needed on plain seek/reset because the point array is unchanged.
- Keep a safe fallback path if a caller supplies a playback track without the precomputed array, or make the preparation path mandatory and update all callers.
- Verify seek results against the previous implementation for ordinary targets, exact vertices, duplicates, start/end, and bug BUG-033's out-of-range contract (which affects analysis interpolation, not seek, but shares distance assumptions).

#### Alternatives Considered (optional)
- Compute only the segment slice and cache it by `[points, startIndex, endIndex]`: still allocates a slice/key and requires invalidation when smooth mode toggles; a prepared-track array is simpler.
- Keep linear scan but reuse distances: still O(n) per seek; binary search is small additional code for O(log n).

#### Related Issues
FEAT-028, FEAT-032, FEAT-039

#### Notes
Most visible when clicking/dragging the analysis chart repeatedly or seeking on long tracks; chart marker rendering also benefits from sharing the prepared array.
```
```markdown
### [FEAT-037] Compute chart marker deltas once and cache legend nodes

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/chartRenderer.js`

#### Summary
`drawPlaybackMarkers()` reduces `matchingTrack.timeDifferences` twice per comparison track per frame for the same value and `updateLegendDelta()` calls `document.querySelector()` and rewrites `textContent` every frame. Compute the closest difference once, cache legend elements with chart metadata, and skip unchanged writes.

#### Detailed Description
- In `drawPlaybackMarkers()`, calculate `closestDiff` once per comparison track using `currentDistance` (equivalent to `distanceKm * 1000` minus the divide/multiply round-trip) and reuse it for both `updateLegendDelta()` and the canvas time-difference text.
- In `drawAnalysisChart()`, build/cache references to the `.analysis-legend-delta` elements created for each comparison track (keyed consistently with `analysisKey` / file-track-lap attributes) and store them in `chartData`.
- Change `updateLegendDelta()` to receive/use the cached node and remember the last written delta string; only write `textContent` when the formatted result changes.
- Ensure any chart redraw rebuilds the cache and restores the static legend content as today.

#### Technical Considerations
- Preserve the nearest-sample selection tie behavior (the current reduce keeps the first item when absolute differences are equal) and the `{+/-}n.ns` formatting.
- Existing lookup selectors use `fileId`, `trackIndex`, and `lapNumber ?? ''`; keep the cache key aligned with those values, including single-lap tracks where `lapNumber` may be `undefined`.
- Do not cache nodes across `drawAnalysisChart()` calls without clearing them, because the legend DOM is rebuilt.
- If several playback tracks map to the same comparison track key, preserve the current last-write-wins ordering while avoiding duplicate work; verify legend updates for multiple comparison tracks and on resize.

#### Alternatives Considered (optional)
- Keep `querySelector()` but skip writes when unchanged: removes DOM writes but still does a selector lookup per track per frame; caching the element is cheap once chart metadata exists.
- Update legend from a separate event-driven path when playback advances: duplicates the closest-diff calculation logic; computing once in marker drawing is simpler.

#### Related Issues
FEAT-028, FEAT-030, FEAT-032

#### Notes
Small, contained change; best combined with FEAT-032 so frames with no movement skip all marker/legend work.
```
```markdown
### [FEAT-038] Precompute smoothing timestamps and defer smoothing until needed

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/utils/geometry.js`, `js/gpx/parser.js`, `js/gpx/fileManager.js`, `js/gpx/cropper.js`

#### Summary
`createSmoothedPlaybackPoints()` is run eagerly during GPX parsing/import for every track, expanding points by `SMOOTHING_SUBDIVISIONS` (default 4x). Each generated point calls `interpolatePointTime()`, which constructs two `Date` objects to parse the segment endpoints and a third to format the output ISO string. `track.playbackPoints` is only consumed by playback, so this cost is paid even when playback is never used.

#### Detailed Description
Two coordinated optimisations:

1. **Timestamp reuse:** Convert source point timestamps to numeric epoch ms once per track (or once per segment endpoints) and propagate numeric values through the subdivision loop. Construct only the final `Date`/ISO string needed for each generated point, rather than reparsing both endpoints for every subpoint. Keep exact output values and existing missing/invalid timestamp fallback semantics.
2. **Deferred computation:** Only build `track.playbackPoints` when playback actually needs them (first `prepareTracksForPlayback()` with smoothing enabled), or warm them in idle chunks after import. On demand, ensure `prepareTracksForPlayback()` builds missing points before using them; cancel/ignore pending work if the file is removed or cropped.

#### Technical Considerations
- Today smoothing is invoked in `parser.js` during parsing and guarded in `addGpxFile()`; both paths must agree if computation is deferred. Check all consumers of `playbackPoints` when changing lifecycle (metrics count them at playback start).
- Deferred smoothing introduces first-play latency for large files; idle warming or a visible loading state may be needed. Prefer landing timestamp reuse first (low risk), then evaluate lazy smoothing with measurements.
- Invalidate/drop cached `playbackPoints` after crop/restore; also consider FEAT-028's backup deep-copy cost, which copies the 4x array unless backups stop including it.
- `smoothInterpolation` off does not need smoothed points for that playback session, but toggling it on later does; either compute lazily on toggle/prepare or warm in the background.
- Verify exact output (lat/lng, time strings, copied properties) against the current implementation for valid timestamps, missing/invalid timestamps, tracks with fewer than 3 points, and subdivisions 2/4. Measure import time and retained point/memory counts via playback metrics.

#### Alternatives Considered (optional)
- Move smoothing to a Web Worker: avoids main-thread work but adds worker lifecycle and structured-clone/copy cost for large point arrays; likely overkill for the timestamp-only win.
- Keep eager smoothing but only optimise timestamps: simpler and safe; chosen as phase one, with lazy loading evaluated by impact.
- Disable smoothing entirely: changes playback behavior; rejected.

#### Related Issues
FEAT-006, FEAT-028, FEAT-030, FEAT-031

#### Notes
Static review identified ~3 `Date` constructions per generated point; exact multiplier depends on path and whether timestamps are valid. Coordinate missing/invalid timestamp semantics with FEAT-030 rather than changing them implicitly here.
```
```markdown
### [FEAT-039] Cache lap segments and cumulative distances across analysis and playback

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/utils/trackSegments.js`, `js/analysis/analyzer.js`, `js/playback/playbackManager.js`, `js/map/lineManager.js`, `js/gpx/cropper.js`

#### Summary
`getTrackSegments()` is called by both analysis (`getVisibleTracks`) and playback (`prepareTracksForPlayback`), and each call runs `findTrackLaps()` then clones every selected point into fresh objects via `createTrackSegmentPoints()`. Analysis and playback then each compute cumulative haversine distances for the same lap points. Cache the segmentation and distances by track/line state and share them.

#### Detailed Description
Add a small cache layer around lap segmentation keyed by the original track point data and the current start/finish line geometry/revision. Each cached entry returns the lap metadata, normalised segment points, and precomputed cumulative distances `analysisDistances`.

Consumers:
- `calculateTrackAnalysis()` obtains baseline/comparison distances from the cache instead of calling `calculateCumulativeDistances()` again.
- `prepareTracksForPlayback()` reuses the same `analysisDistances` for lap metadata and playback-side chart scaling.
- Cached arrays are treated as read-only so sharing does not let one consumer mutate another's data.

For a second-phase optimization, avoid cloning every point into a new object by representing a lap segment as source-index ranges plus optional interpolated start/end points, with helpers for consumers that need `.points`; otherwise cache the single cloned array for the current line state.

#### Technical Considerations
- Invalidation is the main risk: the line manager must expose a line revision or immutable geometry snapshot (endpoints/line objects may change during drags without being replaced), and cropping/restoring/removing files must invalidate or be tied to track point-array identity. If crop mutates point arrays in place, add an explicit invalidation hook rather than relying only on identity.
- Keep the cache bounded: one entry per track for the current line state (or clear entries on line change/crop) so repeated line edits do not retain unbounded point arrays.
- Do not cache file visibility or baseline selection in this layer; those change more often and do not affect geometry, though analysis still filters visible tracks.
- Standalone cropped lap files bypass `getTrackSegments()`; their per-track cumulative distance can use a separate point-array cache if beneficial.
- Test lap counts and boundaries for start-only, finish-only, both, multiple crossings, collinear cases, interpolated endpoints, line drag then analysis/playback, crop/undo, and file removal. Measure analysis refresh and playback preparation time with long/multi-track GPX files.

#### Alternatives Considered (optional)
- Only cache `calculateCumulativeDistances()` by point-array `WeakMap`: helps after a segment array is reused but still repeats `findTrackLaps()` and point cloning on every call; a segmentation cache addresses both.
- Recompute on every refresh: simple but multiplies O(points) intersection scanning, object allocation, and haversine work across every line edit/crop/playback start.

#### Related Issues
FEAT-006, FEAT-028, FEAT-036

#### Notes
Medium effort/risk because correctness depends on cache invalidation; strongest payoff on long tracks and repeated analysis refreshes.
```
```markdown
### [FEAT-040] Use a monotonic sweep for time-difference sampling

- **Status:** Proposed
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js`

#### Summary
`calculateTimeDifferences()` samples 100 distances and calls `interpolateTimeAtDistance()` for each sample. That function always scans cumulative distances from index 1 and constructs `Date` objects to parse both segment endpoint timestamps on every hit, producing O(samples × points) work per comparison track. Sample distances are increasing, so a single forward segment pointer and pre-parsed timestamps reduce this to O(points + samples).

#### Detailed Description
- Precompute numeric timestamp arrays for the baseline and comparison segment points once per analysis run (or alongside cached segment distances from FEAT-039), treating missing/unparseable times as `null`/`NaN` per BUG-021 semantics.
- Replace the per-sample scan in `interpolateTimeAtDistance()` with a monotonic sweep across the increasing sample targets: keep a segment index, advance it to the first segment whose cumulative distance is `>= targetDistance`, and interpolate with the same formula.
- Preserve all existing contracts: `targetDistance === 0` returns the first point's parsed time; non-finite/negative targets return `null`; zero-span or missing/invalid endpoint times on the target segment return `null` without falling through; beyond-end returns `null` (BUG-033); duplicate distances resolve to the first matching segment; the normalization in `calculateTimeDifferences()` stays unchanged.

#### Technical Considerations
- The sweep state must handle repeated sample targets that can result from floating-point accumulation in `dist += sampleInterval`; for equal targets it must keep resolving to the same first matching segment. Cumulative distances are non-decreasing because haversine distances are non-negative, so a forward-only pointer is valid.
- Return `null` for a sample with invalid timestamps without corrupting the segment pointer for subsequent samples; advance the pointer only based on distance thresholds.
- If invalid-time samples are common, consider whether precomputed `null` timestamps can short-circuit without extra parsing; do not alter the sample-skipping behavior in `calculateTimeDifferences()`.
- Extend/retain the existing BUG-033 33-case verification harness and add large synthetic-track benchmarks to measure analysis time before/after.
- Avoid coupling to playback-track arrays: analysis operates on segment point arrays from `getTrackSegments()`, so the numeric time cache belongs with those segment results.

#### Alternatives Considered (optional)
- Binary search each sample (`O(samples log points)`): simpler to reason about independently per sample, but more work per sample and still needs pre-parsed timestamps; the monotonic sweep is straightforward given sorted targets.
- Cache only interpolation results by target distance: little benefit because each target is unique and each analysis run recomputes it.

#### Related Issues
BUG-021, BUG-033, FEAT-006, FEAT-039

#### Notes
Static review indicates moderate analysis-time savings, most noticeable with many comparisons or long tracks; keeping the existing interpolation contract tests is essential.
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

```markdown
### [FEAT-032] Skip unchanged playback marker and chart redraws

- **Status:** Implemented
- **Priority:** P2
- **Component/Area:** `js/playback/playbackUI.js`, `js/events/eventHandlers.js`, `js/analysis/chartRenderer.js`

#### Summary
The playback loop runs every animation frame, but markers and chart playback lines only move when a track advances to another point (typically once per second for GPX timestamps). Stop calling `setLatLng()`, rebuilding marker state, and redrawing the full chart on frames where no track position changed.

#### Detailed Description
Track the last rendered playback state per track (`currentPointIndex`, whether the interpolated-start position is active, and the last lat/lng drawn on the marker) and a playback-chart dirty flag.

- In `createTrackPlaybackMarker()`, only call `marker.setLatLng()` when the position actually changed. The current code calls `setLatLng()` before checking `markerPointIndex === currentPointIndex`, so Leaflet still updates the marker every frame.
- Avoid allocating a fresh `{lat, lng}` object each frame from `updateTrackPosition()` when the caller only needs coordinates; either return the existing point/reuse a state object or pass the point through.
- In `animatePlayback()`, remember whether any visible track moved during the frame. Only call `drawPlaybackMarkers()` when a track moved or the chart is dirty for an explicit reason: seek/reset, start/stop, file visibility change, resize, or a new analysis/chart draw.
- Keep the per-frame completion/active-track checks and timestamp progression unchanged; only rendering is skipped.

#### Technical Considerations
- The interpolated-start dwell uses a different coordinate (`interpolatedStart`) than the point at `currentPointIndex`, so include `usingInterpolatedStart` in the rendered-state signature.
- Force marker/chart refresh on seek and reset even when the point index ends up unchanged (e.g., seeking to distance 0); on file hide/show, remove/add markers and mark the chart dirty (coordinate with FEAT-030's marker re-show handling).
- Capture styles/line widths once per marker draw rather than repeating per comparison track if the redraw path is touched.
- Verify no stale markers after crop/reprepare, visibility toggles, speed changes, pause/resume, and stop; test with fake animation frames in a Node harness if a browser is unavailable.

#### Alternatives Considered (optional)
- Throttle the entire animation loop to 30 Hz or lower: reduces update frequency and can make high-speed playback choppy or timing less accurate; render-on-change gives the same gain without changing movement timing.
- Split into separate update/render `requestAnimationFrame` loops: more lifecycle state and no clear win over a dirty flag for this small track count.

#### Related Issues
BUG-024, FEAT-028, FEAT-031, FEAT-034, FEAT-035, FEAT-037

#### Notes
Potentially the largest saving on frames where slow GPX points do not advance, because it avoids full-canvas `putImageData()` plus Leaflet marker updates. Static review only.

Implemented with per-track rendered marker state (point index, interpolated-start state, last lat/lng), a playback-chart dirty flag, and visibility-aware chart marker drawing. Verified with a 14-case Node harness with mocked Leaflet, DOM, canvas, and animation frames: marker reuse, unchanged-frame skips, seek/reset, pause/resume, file hide/show/remove, resize, new analysis, stop, completion, and interpolated-start dwell.
```

## Rejected / On Hold

<!-- Features that were declined or postponed, with reasoning -->
