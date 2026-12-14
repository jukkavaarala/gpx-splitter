# Bug Tracker

A generic template for tracking bugs. Copy the template below for each new bug and fill in the details.

---

## Bug Template

```markdown
### [BUG-001] Short bug title

- **Status:** Open / In Progress / Fixed / Won't Fix / Closed
- **Severity:** Critical / High / Medium / Low
- **Priority:** P1 / P2 / P3 / P4
- **Component/Area:** e.g. module, file, or feature affected
- **Environment:** OS, browser, version, etc.

#### Description
A clear and concise description of the bug.

#### Steps to Reproduce
1. Go to ...
2. Click on ...
3. Observe the error

#### Expected Behavior
What should happen.

#### Actual Behavior
What actually happens.

#### Screenshots / Logs
Attach screenshots, error messages, or log output if available.

#### Possible Cause (optional)
Initial hypothesis about what causes the bug.

#### Proposed Fix (optional)
Suggested solution or workaround.

#### Related Issues
Links to related bugs, tasks, or discussions.

#### Notes
Any additional information.
```

---

## Active Bugs
<!-- Add new bugs below using the template -->









```markdown
```markdown
```markdown
```markdown
```markdown
```markdown
### [BUG-027] Speed change while paused causes a position jump

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`playbackSpeed` change handler)
- **Environment:** All browsers

#### Description
While playing, the handler adjusts `track.startTime` so elapsed is preserved; while paused (`playbackState.isPaused === true`) it only sets `playbackState.speed = newSpeed` without adjusting `startTime`/`pausedTime`. On resume, `realElapsed = ((now - track.startTime) - track.pausedTime) * playbackState.speed` multiplies a stale elapsed by the new speed, so markers jump by `newSpeed/oldSpeed`.

#### Steps to Reproduce
1. Start playback.
2. Pause.
3. Change speed 1x→10x.
4. Resume.

#### Expected Behavior
Same position as when paused.

#### Actual Behavior
All tracks jump.

#### Proposed Fix
Rescale `startTime`/`pausedTime` (or equivalently the elapsed) when speed changes while paused.

#### Related Issues
None
```
```markdown
### [BUG-029] Distinct base names collide on `safeId` — duplicate ids and wrong toggle target

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/ui/fileList.js` (`renderFileGroup` / `toggleFileGroup`)
- **Environment:** All browsers

#### Description
`safeId = baseName.replace(/[^a-zA-Z0-9]/g, '_')` collapses distinct names (`a b` and `a_b` both → `a_b`). Two groups then share `id="laps-a_b"`; `getElementById` returns the first, so toggling one group hides both and both buttons show the wrong arrow. Duplicate IDs are invalid HTML.

#### Steps to Reproduce
1. Load two GPX files named `a b.gpx` and `a_b.gpx` (or `foo.bar.gpx` vs `foo bar.gpx`).
2. Crop/group them.
3. Click either group arrow.

#### Expected Behavior
Each group toggles independently.

#### Actual Behavior
One arrow hides/shows both lap lists.

#### Proposed Fix
Use a unique id per group (e.g. fileId + baseName hash).

#### Related Issues
None
```
```markdown
### [BUG-030] Layer control does not own the base layers — satellite shows double tiles

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/map/mapManager.js` (`initialize` / `addControls`)
- **Environment:** All browsers

#### Description
The default OSM layer added in `initialize()` is not one of the `baseMaps` entries; the control's "Street Map" is a second, unconnected OSM instance. Neither entry is checked initially (the map shows Street). Selecting "Satellite" adds the satellite layer over the orphan street layer, so both render (double tile requests) and the control state never matches reality.

#### Steps to Reproduce
1. Load the app.
2. Open the layer control.
3. Pick "Satellite".

#### Expected Behavior
A single satellite layer.

#### Actual Behavior
Street + satellite tiles stacked; "Street Map" checked state wrong at startup.

#### Proposed Fix
Add the layer control's `baseMaps` instances to the map instead of a separate default layer (or pass the default layer into `baseMaps`), and drop the duplicate.

#### Related Issues
None
```
```markdown
### [BUG-031] Trailing start crossing silently drops the tail of the track

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/gpx/intersection.js` (`createStartFinishLaps`)
- **Environment:** All browsers

#### Description
A start intersection with no finish after it is skipped (`if (finishPoint)` — no lap is pushed). Any track segment after that start crossing is silently discarded by crop/analysis/playback. Contrast with `createStartOnlyLaps`, where the final lap extends to `track.points.length - 1`.

#### Steps to Reproduce
1. Draw start+finish lines.
2. Load a track that crosses the start line twice, then only the finish once.
3. Crop.

#### Expected Behavior
The tail after the last start crossing is kept (e.g. as a partial lap).

#### Actual Behavior
Everything past the last start is dropped.

#### Proposed Fix
Extend the last start lap to the track end, or surface a "trailing segment ignored" note.

#### Related Issues
None
```
```markdown
### [BUG-032] Interpolated boundary placed before a point that precedes the crossing

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/gpx/cropper.js`, `js/utils/trackSegments.js`
- **Environment:** All browsers

#### Description
The interpolated crossing point is located between `points[lap.startIndex]` and `points[lap.startIndex+1]` (the segment index is the crossing's segment start). The cropped/normalized lap then pushes the interpolated point before `points[lap.startIndex]`, producing a spurious backward segment and including a point before the crossing. This inflates `calculateCumulativeDistances`, analysis distances, and playback lap distances, and slightly misplaces the lap boundary.

#### Steps to Reproduce
1. Crop a track.
2. Inspect `lap.points` — the first segment goes backward from the crossing to `points[startIndex]`.

#### Expected Behavior
The lap starts at the interpolated crossing.

#### Actual Behavior
The first segment goes backward.

#### Proposed Fix
Start the lap at `points[lap.startIndex + 1]` (or place the interpolated point after `points[lap.startIndex]`); interpolate the boundary elevation/time rather than copying the pre-crossing point's.

#### Related Issues
None
```
```markdown
### [BUG-034] Legend delta and marker-time updates are broken for all single-lap tracks

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/analysis/chartRenderer.js`, `js/analysis/analyzer.js`, `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
The analysis-side `lapNumber` for a single-lap file is `undefined` (or the parsed file-name lap number, e.g. `3`, for cropped files), while the playback-side `lapNumber` is always the segment's `lap.lapNumber` (`1`). The legend selector (`data-lap-number="${track.lapNumber ?? ''}"`) therefore never matches the legend's `data-lap-number="${comparison.lapNumber ?? ''}"`, so the legend delta never updates during playback (it stays at the static final value).

#### Steps to Reproduce
1. Load two single-lap tracks (or one cropped lap file).
2. Start playback; watch the legend delta.

#### Expected Behavior
Delta updates as playback advances.

#### Actual Behavior
Frozen at the static final value.

#### Proposed Fix
Make the lap-number semantics consistent between analysis and playback (or key the legend by track identity).

#### Related Issues
None
```
```markdown
### [BUG-035] Missing-time comparison tracks show a misleading `+0.0s` and no stats

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/analysis/analysisUI.js`
- **Environment:** All browsers

#### Description
A comparison track with no usable timestamps gets `stats === null`. The legend then renders `comparison.stats?.finalDifference ?? 0` → `+0.0s`, and the whole per-comparison stats block is skipped because it is gated on `if (stats)` — even the distance/duration lines, which do not depend on time at all.

#### Steps to Reproduce
1. Load a track without `<time>` elements and compare it.

#### Expected Behavior
Legend shows `N/A` and the stats block still shows distance/duration.

#### Actual Behavior
Legend shows `+0.0s` and the comparison has no stats block.

#### Proposed Fix
Render "N/A" in the legend and show distance/duration unconditionally.

#### Related Issues
None
```
```markdown
### [BUG-036] `handleChartClick` ignores the CSS→canvas pixel scaling

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/analysis/chartRenderer.js`
- **Environment:** All browsers

#### Description
The canvas is styled `width: 100%; height: auto`, so it may be displayed at a size different from its internal `width`/`height` (initial 400×200 before the ResizeObserver fires, containers narrower than 400px, or browsers without `ResizeObserver`). The click handler uses `event.clientX - rect.left` (CSS px) against `canvas.width` (internal px) with no scale factor, so the clicked distance is wrong (off by the CSS/internal ratio), and the bounds check is also wrong.

#### Steps to Reproduce
1. Open analysis before the panel settles (or in a browser with no `ResizeObserver`).
2. Click the chart.

#### Expected Behavior
Seek lands at the clicked distance.

#### Actual Behavior
Seek lands at a shifted distance.

#### Proposed Fix
Scale the click coordinates by `canvas.width / rect.width`.

#### Related Issues
None
```
```markdown
### [BUG-037] Baseline can only target `trackIndex` 0

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/ui/fileList.js`
- **Environment:** All browsers

#### Description
Both the file-level and lap-level baseline buttons hardcode track index 0 (`handleSetBaseline(${fileId}, 0, ...)`). For a non-cropped multi-track GPX, laps in track 1+ can never be selected as the baseline; `findBaselineTrack` then silently falls back to the first track.

#### Steps to Reproduce
1. Load a two-track GPX.
2. Set a lap of the second track as baseline.

#### Expected Behavior
That lap becomes the baseline.

#### Actual Behavior
Analysis silently uses track 0.

#### Proposed Fix
Pass the actual trackIndex (and lap) when the button is rendered.

#### Related Issues
None
```
```markdown
### [BUG-038] Non-monotonic timestamps make tracks advance every frame

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`animatePlayback`)
- **Environment:** All browsers

#### Description
Nothing guards against `nextPointTime <= currentPointTime` or `trackStartTime > currentPointTime`. If the GPX contains out-of-order `<time>` values, `trackElapsed` is ≤ 0 and `realElapsed >= trackElapsed` is almost always true, so the track advances one point per frame at whatever speed the loop runs — ignoring the GPX timing and the configured speed.

#### Steps to Reproduce
1. Load a GPX with out-of-order `<time>` values.
2. Start playback.

#### Expected Behavior
Playback either preserves source timing or falls back to interval timing.

#### Actual Behavior
Marker advances one point per frame regardless of speed.

#### Proposed Fix
Guard non-monotonic times (clamp `trackElapsed` to ≥ 0, or treat the track as untimed).

#### Related Issues
None
```
```markdown
### [BUG-039] Division by zero in `calculatePlaybackProgress` for single-point laps

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
For a lap with a single point (`startIndex === endIndex`), `segmentPoints` is 1 (`endIndex - startIndex + 1`), so the guard passes and `0 / 0` evaluates to `NaN`. `maxProgress` becomes `NaN` and `progressFill.style.width`/`progressSlider.value` become `"NaN%"`/`NaN`.

#### Steps to Reproduce
1. Crop/draw lines so a lap contains exactly one source point (or load a 1-point track).
2. Start playback and watch the progress bar/text.

#### Expected Behavior
Progress shows 0–100%.

#### Actual Behavior
`NaN%` progress.

#### Proposed Fix
Guard `(track.endIndex - track.startIndex) > 0`, not `segmentPoints > 0`.

#### Related Issues
None
```
```markdown
### [BUG-040] Seeking while paused does not move the marker

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/playback/playbackManager.js`, `js/events/eventHandlers.js`
- **Environment:** All browsers

#### Description
The slider/chart-click seek functions only update `currentPointIndex`/`isComplete`/timing fields; they do not reposition or re-create the marker. The animation loop is not running while paused, so the marker stays at the old position until resume.

#### Steps to Reproduce
1. Start playback, pause it.
2. Drag the progress slider to ~50%.
3. Observe the map.

#### Expected Behavior
Marker moves to the 50% position immediately.

#### Actual Behavior
Marker stays at the previous point until Play is pressed.

#### Proposed Fix
Reposition/re-create the marker in the seek handlers (and on chart-click seek).

#### Related Issues
None
```
```markdown
### [BUG-041] Stale `fallbackElapsed` after a seek

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
Both seek functions reset `startTime`/`trackStartTime`/`pausedTime` but not `track.fallbackElapsed`. A track that was accumulating fallback time retains a large accumulator; on the next frame the fallback branch fires immediately and the track advances a point out of turn.

#### Steps to Reproduce
1. Load a track with missing/invalid timestamps.
2. Start playback, let it reach the fallback branch.
3. Drag the progress slider.

#### Expected Behavior
The track advances on the normal interval after the seek.

#### Actual Behavior
The track jumps one or more points immediately.

#### Proposed Fix
Reset `track.fallbackElapsed = 0` in both seek functions.

#### Related Issues
None
```
```markdown
### [BUG-042] Tab suspension: rAF stops, then the marker crawls instead of jumping

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`animatePlayback`)
- **Environment:** All browsers

#### Description
While the tab is hidden, `requestAnimationFrame` does not fire, so the loop stalls. On return, `deltaTime` and `realElapsed` are huge, but the loop still advances at most one point per frame (BUG-024), so the track replays the missed period at 1 point/frame instead of jumping to the current position.

#### Steps to Reproduce
1. Start playback.
2. Switch to another tab for several seconds.
3. Return to the app.

#### Expected Behavior
The marker appears at the correct position for the elapsed time.

#### Actual Behavior
The marker replays the missed period one point per frame.

#### Proposed Fix
Advance to the last point whose timestamp is `<= realElapsed` (see BUG-024).

#### Related Issues
BUG-024
```
```markdown
### [BUG-043] Routes and waypoints are silently dropped by cropping

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/gpx/cropper.js` (`cropGpxData`)
- **Environment:** All browsers

#### Description
`cropGpxData` returns only `tracks`; the cropped file loses any routes/waypoints (`routes: [], waypoints: []`). Undo restores them, but the cropped file as shown in the list has no routes/waypoints and no indication of the loss.

#### Steps to Reproduce
1. Load a GPX with routes/waypoints.
2. Draw lines.
3. Crop.

#### Expected Behavior
Routes/waypoints are carried through or a "dropped" note is surfaced.

#### Actual Behavior
They vanish.

#### Proposed Fix
Carry routes/waypoints through the crop unchanged, or surface a "routes/waypoints dropped" note in the crop result.

#### Related Issues
None
```
```markdown
### [BUG-044] Removing the baseline file leaves a stale selection

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/state.js`, `js/events/eventHandlers.js` (`handleRemoveFile`)
- **Environment:** All browsers

#### Description
`handleRemoveFile` calls `removeGpxFile` without clearing/remapping the baseline. The selection (`selectedBaselineFileId`) keeps pointing at the deleted file; analysis silently falls back to the first track and the baseline UI shows nothing active. (BUG-008 only fixed the crop/undo paths.)

#### Steps to Reproduce
1. Set a file as baseline.
2. Remove it.

#### Expected Behavior
Baseline is cleared or remapped to the first remaining file.

#### Actual Behavior
Stale selection; analysis falls back silently.

#### Proposed Fix
Clear or remap the baseline when the baseline file is removed.

#### Related Issues
None
```
```markdown
### [BUG-045] Collinear track segments yield no intersections

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/utils/geometry.js` (`lineSegmentIntersection`)
- **Environment:** All browsers

#### Description
`lineSegmentIntersection` returns `null` for parallel/collinear segments (`Math.abs(denom) < 1e-10`). A track running along the start/finish line produces zero intersections → no laps → the file is dropped by crop (and analysis falls back to one segment). Distinct from the GPS-noise case (FEAT-011).

#### Steps to Reproduce
1. Draw a start/finish line along a track's path (collinear).

#### Expected Behavior
Overlap is detected.

#### Actual Behavior
No laps.

#### Proposed Fix
Handle the collinear case (e.g. project track points onto the line and detect overlap), or document the limitation.

#### Related Issues
None
```
```markdown
### [BUG-046] Lap colors ignore the base color for fractional hues

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/utils/colors.js`
- **Environment:** All browsers

#### Description
`generateColor` emits fractional HSL hues (`hsl(137.5, 70%, 50%)`), but the regex `/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/` only matches integer hues. For any odd-indexed file (hue = index × 137.5), the match fails and the fallback `hsl(lapNumber * 50 % 360, 70%, 50%)` is used — lap colors are unrelated to the file's base color.

#### Steps to Reproduce
1. Load 3 GPX files (index 0/1/2).
2. Crop each into 2+ laps; inspect the lap colors.

#### Expected Behavior
Lap colors are hue-shifted variants of the base color.

#### Actual Behavior
Odd-indexed files get the unrelated fallback palette.

#### Proposed Fix
`([\d.]+)` in the regex (and clamp/`Number()` the hue), or `Math.round` the hue in `generateColor`.

#### Related Issues
None
```
```markdown
### [BUG-047] Panel restore is not clamped to the viewport — panels can be lost off-screen

- **Status:** Open
- **Severity:** Low
- **Priority:** P3
- **Component/Area:** `js/ui/panelManager.js` (`restorePanelStates`)
- **Environment:** All browsers

#### Description
Saved `left/top` are applied verbatim with no viewport check. After a window resize smaller than the saved position, a panel is restored off-screen with no handle visible; it cannot be dragged back.

#### Steps to Reproduce
1. Save a panel position near the right/bottom edge.
2. Resize the window smaller.
3. Reload.

#### Expected Behavior
Panel clamped into view.

#### Actual Behavior
Panel invisible.

#### Proposed Fix
Clamp `left`/`top` to the viewport before restoring.

#### Related Issues
None
```
```markdown
### [BUG-048] Collapsing/expanding file groups is lost on every re-render

- **Status:** Open
- **Severity:** Low
- **Priority:** P3
- **Component/Area:** `js/ui/fileList.js` (`updateFileList`)
- **Environment:** All browsers

#### Description
Every refresh (visibility toggle, baseline change, file add/remove) re-renders the list; groups re-render expanded and the arrow resets to `▼`, and the file-list scroll position resets.

#### Steps to Reproduce
1. Expand a group.
2. Hide a track.

#### Expected Behavior
Group stays expanded; scroll position preserved.

#### Actual Behavior
Everything re-expands and scroll resets.

#### Proposed Fix
Persist collapsed-group state (e.g. in a module-level Set keyed by safeId) and restore scrollTop after re-render.

#### Related Issues
None
```
```markdown
### [BUG-050] `formatDuration` renders garbage for out-of-order timestamps

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/utils/formatters.js`
- **Environment:** All browsers

#### Description
A negative duration (start > end, e.g. unsorted GPX times) is truthy and reaches `formatDuration`, producing e.g. `-1:-30` (hours = Math.floor(-30/3600) = -1, minutes = -1, seconds = -30).

#### Steps to Reproduce
1. Load a GPX whose points have descending `<time>` values.
2. Open the file info modal.

#### Expected Behavior
`N/A` or a sane value.

#### Actual Behavior
Nonsensical duration string.

#### Proposed Fix
Treat non-positive durations as `N/A`.

#### Related Issues
None
```
```markdown
### [BUG-051] Stale chart/legend/stats remain visible after an analysis error

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js`, `js/analysis/analysisUI.js`
- **Environment:** All browsers

#### Description
On error, the code shows the inline error but leaves the previously drawn chart, legend, and stats untouched. The panel then shows a stale "baseline: X" header, stale chart, stale legend, and a new error message — and the stale `currentAnalysisChart` keeps drawing playback markers on the hidden canvas.

#### Steps to Reproduce
1. Open analysis with 3 tracks.
2. Hide two of them until the count drops below 2.

#### Expected Behavior
Chart/legend/stats cleared or marked stale.

#### Actual Behavior
Previous data stays on screen with an error on top.

#### Proposed Fix
Clear chart/legend/stats (or mark them stale) on the error path.

#### Related Issues
None
```
```markdown
### [BUG-052] "Final" difference is measured at the shared end, not the comparison track's end

- **Status:** Open
- **Severity:** Low
- **Priority:** P3
- **Component/Area:** `js/analysis/analyzer.js` (`calculateTimeDifferences`)
- **Environment:** All browsers

#### Description
The sample loop stops at `maxDistance` = the shorter track's total distance, so `finalDifference` is the time difference at the shorter track's end — not the comparison track's own finish. If the comparison track is longer, the legend/stats label it "Final:" but it is not the track's final delta. Also, the normalization base is the first sample that has both times, not distance 0, so "0.0s" does not mean "equal at the start line" when the early part of a track is untimed.

#### Steps to Reproduce
1. Baseline 5 km, comparison 7 km.

#### Expected Behavior
The comparison's own end difference (or an explicit "difference at shared end" label).

#### Actual Behavior
A "Final" that is actually the difference at 5 km.

#### Proposed Fix
Either extend the label or compute the difference at the comparison track's end.

#### Related Issues
None
```
```markdown
### [BUG-053] Y-axis ±2 tick labels are never drawn

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/analysis/chartRenderer.js`
- **Environment:** All browsers

#### Description
For `i = -2` and `i = 2`, the computed `y` equals exactly `canvas.height - padding` or `padding`, which the strict `y > padding && y < canvas.height - padding` excludes. Only ±1 ticks are rendered, so the axis appears to show ±maxTimeDiff while the grid lines span the full range.

#### Steps to Reproduce
1. Open analysis; inspect the y-axis.

#### Expected Behavior
±2 ticks (or a matching bound).

#### Actual Behavior
Only ±1.

#### Proposed Fix
Widen the strict bound or skip ±2 explicitly.

#### Related Issues
None
```
```markdown
### [BUG-054] `updateLegendDelta` runs a `document.querySelector` per track per frame

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/analysis/chartRenderer.js`
- **Environment:** All browsers

#### Description
Every animation frame, each track calls `document.querySelector('.analysis-legend-delta[data-file-id="…"]')` — a full DOM query per visible track per frame. With many tracks this adds measurable per-frame cost.

#### Steps to Reproduce
1. Open analysis.
2. Start playback with many tracks.

#### Expected Behavior
Cheap per-frame updates.

#### Actual Behavior
`querySelector` per frame per track.

#### Proposed Fix
Cache the delta element references when the chart is drawn.

#### Related Issues
None
```
```markdown
### [BUG-055] Non-cropped file with `(Lap N)` in its name is treated as a standalone lap file

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/analysis/analyzer.js` (`getFileLapNumber` / standalone-lap regex)
- **Environment:** All browsers

#### Description
The standalone-lap regex matches any file whose name contains `(Lap N)` (e.g. `Race (Lap 1).gpx`), even though the file is a normal multi-lap/whole track. The track geometry (actual start/finish crossings) is ignored: the whole track is pushed as a single lap with the parsed lap number, making the analysis distances inconsistent with the playback distances.

#### Steps to Reproduce
1. Load a non-cropped file named `Race (Lap 1).gpx`.
2. Run analysis.

#### Expected Behavior
Treated like a normal track.

#### Actual Behavior
Treated as a standalone lap with mismatched distance ranges.

#### Proposed Fix
Tighten the regex anchors or only treat a file as a standalone lap when it was produced by a crop.

#### Related Issues
None
```
```markdown
### [BUG-056] Lap track name includes the file extension

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/analysis/analyzer.js`
- **Environment:** All browsers

#### Description
`trackName = `${baseFileName} (Lap ${lap.lapNumber})${extension[0]}`` yields e.g. `Race (Lap 2).gpx` — the legend and stats panel show the extension, which is inconsistent with the file-list display (`Lap 2`) and with the cropper's naming.

#### Steps to Reproduce
1. Crop a track.
2. Inspect the legend.

#### Expected Behavior
`Race (Lap 2)`.

#### Actual Behavior
`Race (Lap 2).gpx`.

#### Proposed Fix
Drop the extension from the track name.

#### Related Issues
None
```
```markdown
### [BUG-057] `distance: 0` hardcoded — "best" intersection is always the first in a group

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/gpx/intersection.js`
- **Environment:** All browsers

#### Description
`findAllLineIntersections` sets `distance: 0` for every intersection, and `groupConsecutiveIntersections` reduces by `current.distance < best.distance` — all equal, so the winner is always the first segment of the group, not the point closest to the line.

#### Steps to Reproduce
1. Load a track where a line crosses multiple segments close together.
2. Inspect the lap boundaries.

#### Expected Behavior
The crossing closest to the line wins.

#### Actual Behavior
The first segment wins.

#### Proposed Fix
Compute the real distance per intersection, or pick the group member whose `intersectionPoint` is closest to the line.

#### Related Issues
None
```
```markdown
### [BUG-058] `|| null` swallows valid zero values in the cropper

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/gpx/cropper.js`
- **Environment:** All browsers

#### Description
`elevation: track.points[lap.startIndex]?.elevation || null` maps sea-level elevation `0` to `null` (same for `time: ''`). `trackSegments.js` correctly uses `?? null`.

#### Steps to Reproduce
1. Load a track at sea level (elevation 0).
2. Crop.

#### Expected Behavior
Elevation 0 is preserved.

#### Actual Behavior
`null`.

#### Proposed Fix
Use `?? null` in the cropper.

#### Related Issues
None
```
```markdown
### [BUG-060] Undo clears the baseline for uncropped files

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/gpx/cropper.js` (`undoCrop`)
- **Environment:** All browsers

#### Description
`undoCrop` remaps the baseline via `cropOrigins`, which only holds entries for cropped lap files. If the baseline points at a file that was never cropped (e.g. a trackless file), `origin` is undefined and the baseline is cleared — even though the file is restored and its restored ID is available in `restoredIds`.

#### Steps to Reproduce
1. Load a file with no tracks.
2. Set it as baseline.
3. Crop other files.
4. Undo.

#### Expected Behavior
Baseline remapped to the restored file.

#### Actual Behavior
Baseline is gone.

#### Proposed Fix
Fall back to `restoredIds.get(currentBaseline.fileId)` when no `cropOrigin` entry exists.

#### Related Issues
None
```
```markdown
### [BUG-061] Invalid timestamps are reported as "realtime timing"

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
`hasTimingData()` and the status message test `track.points[…]?.time` for truthiness, so an unparseable `<time>` string counts as "timing data" and the status says "realtime timing". The same truthiness guard lets `trackStartTime` be set to `NaN` at prepare time.

#### Steps to Reproduce
1. Load a GPX where a point's `<time>` is not a valid ISO string.
2. Start playback.
3. Read the status line.

#### Expected Behavior
"no timing data" or the status reflects the invalid timestamp.

#### Actual Behavior
"(realtime timing)".

#### Proposed Fix
Validate that the timestamp actually parses (`Number.isFinite(Date.parse(time))`) before reporting it as timing data.

#### Related Issues
None
```
```markdown
### [BUG-063] Unguarded `position.lat` in the first-point branch

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js`
- **Environment:** All browsers

#### Description
`updateTrackPosition()` can return `null` (e.g. out-of-range `currentPointIndex`); the first branch dereferences `position.lat`/`position.lng` unconditionally. In practice the construction guarantees a non-empty segment, but any future index bug crashes the whole animation loop.

#### Steps to Reproduce
1. n/a — code inspection (currently unreachable by construction).

#### Expected Behavior
`if (position) createTrackPlaybackMarker(...)`.

#### Actual Behavior
Crash if `position` is null.

#### Proposed Fix
Guard the position dereference.

#### Related Issues
None
```
```markdown
### [BUG-064] `resetPlayback()` nulls markers without removing them from the layer

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
The exported `resetPlayback()` sets `track.marker = null` but never removes the marker from the playback layer. It is currently dead code (never called), but wiring it up (e.g. "reset to beginning") leaks markers on the map.

#### Steps to Reproduce
1. n/a — code inspection (currently unreachable).

#### Expected Behavior
Markers are removed from the layer, as `stopPlayback()` does.

#### Actual Behavior
Markers leak if the function is called.

#### Proposed Fix
Remove the markers from the layer in `resetPlayback`.

#### Related Issues
None
```
```markdown
### [BUG-065] `updateMapViewForPlayback` re-fits bounds every frame

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/playback/playbackUI.js`
- **Environment:** All browsers

#### Description
Every frame the function recomputes `map.getBounds()` and, if any marker is outside the 15%-buffer, calls `map.fitBounds(markerBounds, { animate: true, duration: 0.8 })`. When markers sit near an edge this re-triggers the animated fit every frame, producing map jitter/pan fighting the user's pan.

#### Steps to Reproduce
1. Start playback with markers near the map edge.

#### Expected Behavior
Re-fit only when the marker actually leaves the buffered bounds (with hysteresis).

#### Actual Behavior
Re-fits every frame.

#### Proposed Fix
Add hysteresis or re-fit only on marker leaves.

#### Related Issues
None
```
```markdown
### [BUG-066] `startPlayback` does not cancel a pending rAF or remove stale markers

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js` (`startPlayback`)
- **Environment:** All browsers

#### Description
`startPlayback()` creates fresh track objects and calls `animatePlayback()` but never cancels a pending `playbackState.animationId` or removes markers left by a previous run. The only path that makes this reachable is the exposed `window.handleStartPlayback` global (currently unused) or an unhandled re-entry.

#### Steps to Reproduce
1. n/a — code inspection (currently unreachable).

#### Expected Behavior
Cancel `animationId` and remove any existing markers before starting.

#### Actual Behavior
Pending rAF and stale markers survive.

#### Proposed Fix
Cancel the pending rAF and remove markers in `startPlayback`.

#### Related Issues
None
```
```markdown
### [BUG-067] `<title>` contains an auto-generated build timestamp

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `index.html`
- **Environment:** All browsers

#### Description
The title embeds a build time (e.g. `20260910-205134`), so it changes on every deploy. It shows in browser tabs, bookmarks, and social previews.

#### Steps to Reproduce
1. Open the page; look at the tab.

#### Expected Behavior
A stable title like `GPX-splitter`.

#### Actual Behavior
A timestamp-bearing title.

#### Proposed Fix
Hardcode the title.

#### Related Issues
None
```
```markdown
### [BUG-068] `.hidden { display: none !important; }` defeats the panel show/hide transition

- **Status:** Open
- **Severity:** Low
- **Priority:** P3
- **Component/Area:** `styles.css`
- **Environment:** All browsers

#### Description
Every panel carries the `hidden` class, and the per-panel rules set `opacity: 0; visibility: hidden; transform: translateY(...)` with a `transition: all 0.3s ease` — but the global utility at `styles.css:1103` forces `display: none !important`, so the fade/slide animation never runs and the panels pop in/out instantly. The per-panel `.hidden` rules are effectively dead.

#### Steps to Reproduce
1. Toggle a panel (e.g. file list).

#### Expected Behavior
Smooth fade/slide.

#### Actual Behavior
Instant show/hide.

#### Proposed Fix
Drop `display: none !important` from the utility (use `visibility: hidden; opacity: 0; pointer-events: none` instead) or drop the per-panel `.hidden` rules.

#### Related Issues
None
```
```markdown
### [BUG-069] Dead code and unused exports

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/map/mapManager.js`, `js/events/eventHandlers.js`, `js/playback/playbackManager.js`, `js/gpx/fileManager.js`, `js/utils/geometry.js`, `js/gpx/intersection.js`, `js/config.js`, `js/ui/fileList.js`
- **Environment:** All browsers

#### Description
Several exports and state fields exist only for the legacy monolith and are never used by the modular implementation: `mapManager.fitBounds`, `window.handleStartPlayback`, `resetPlayback`, `interpolatePosition`, `clearAllGpxFiles`, `INTERSECTION_THRESHOLD` (import + constant), `playbackState.maxPoints`, `INTERPOLATED_START_DELAY`/`DEFAULT_SPEED`, and the `currentPosition`/`targetPosition`/`interpolationProgress` fields.

#### Steps to Reproduce
1. n/a — code inspection.

#### Expected Behavior
Dead code is removed or wired up.

#### Actual Behavior
Dead exports and fields linger.

#### Proposed Fix
Delete the unused exports/fields (or wire them up) as part of cleanup.

#### Related Issues
None
```
```markdown
### [BUG-070] Progress slider fights the drag

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js`, `js/playback/playbackUI.js`
- **Environment:** All browsers

#### Description
`updatePlaybackProgress()` (called every animation frame) sets `progressSlider.value = progressPercent`. While the user is dragging the slider, the `input` handler seeks and then the next frame snaps the slider back to the max-visible-track progress, fighting the drag.

#### Steps to Reproduce
1. Start playback.
2. Drag the progress slider slowly.

#### Expected Behavior
Slider follows the cursor.

#### Actual Behavior
It jitters/snaps to the current max progress.

#### Proposed Fix
Ignore the slider update while the user is dragging it.

#### Related Issues
None
```
```markdown
### [BUG-073] Group header color uses the base file color, not the lap color

- **Status:** Open
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/ui/fileList.js` (`renderFileGroup`)
- **Environment:** All browsers

#### Description
The group header dot shows `files[0].file.color` — the *original* file color — while the lap rows underneath show the lap-specific colors (`generateLapColor`). Visually inconsistent; the header dot claims to represent the group.

#### Steps to Reproduce
1. Crop a multi-lap track.
2. Open the Edit Tracks panel.

#### Expected Behavior
Group dot consistent with lap dots (or a deliberate choice documented).

#### Actual Behavior
Base color ≠ any lap color.

#### Proposed Fix
Use the lap color (or a deliberate choice documented).

#### Related Issues
None
```
```markdown
### [BUG-074] Analysis graph is drawn under other elements when panel is wide and short

- **Status:** Open
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `styles.css` (`.analysis-chart`, `.analysis-content`), `js/events/eventHandlers.js` (`resizeAnalysisChart`)
- **Environment:** All browsers

#### Description
When the Track Analysis panel is resized wide but short, the graph overlaps adjacent panel content and is painted underneath the lap information. `.analysis-chart canvas` uses `width: 100%; height: auto`, while `resizeAnalysisChart` sets the canvas pixel height to half of its width (`height = Math.round(width / 2)`). As the panel widens, the canvas render height grows faster than the short panel can hold. The chart flex item shrinks/overflows instead of containing the canvas, so the graph spills out of `.analysis-chart` and later-in-flow elements (legend/statistics listing the laps) paint over it. Lap information must always remain below the graph, never overlapping it.

#### Steps to Reproduce
1. Load two or more tracks/laps so the analysis panel shows comparison legend and statistics.
2. Open the Track Analysis panel.
3. Resize the panel to be wide and short (for example, ~1000 px wide at the minimum panel height of ~300 px).
4. Observe the analysis graph relative to the legend and lap statistics.

#### Expected Behavior
The graph stays inside its chart area and scales to fit the available panel space. Legend and lap information remain below the graph in normal document flow, visible or scrollable, and never overlap the graph.

#### Actual Behavior
The graph is drawn underneath other elements when the box is wide but short; the lap information overlaps/paints over the graph instead of staying below it.

#### Proposed Fix
Constrain the chart to its container height instead of sizing the canvas only from width (for example, size the canvas from the chart container's available height or cap it with `max-height`, and give `.analysis-chart` `flex-shrink: 0` / `overflow: hidden` or `min-height: 0` as appropriate). Keep `.analysis-legend` and `.analysis-stats` in normal flow after the chart so lap information always stays under the graph.

#### Related Issues
None
```
## Resolved Bugs
```
<!-- Move resolved bugs here, keeping their full history -->
```markdown
### [BUG-001] Track cropping affects tracks that are not crossing start/finish lines

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2

#### Description
Track detection is selecting tracks that are close but not actually intersecting with start/finish lines.

#### Steps to Reproduce
1. Add start and finish lines so that they are close to other tracks but not intersecting with them
2. Select crop
3. Observe the error

#### Expected Behavior
Tracks should be cropped/split only when intersecting with start/finish lines

#### Resolution
`findAllLineIntersections` in `js/gpx/intersection.js` selected any track point within `INTERSECTION_THRESHOLD` of the line, so tracks merely passing close to a line were treated as intersecting. Fixed by requiring an actual geometric crossing: each track segment is now tested with `lineSegmentIntersection`, and only true crossings count. The exact crossing coordinates are used as interpolated lap endpoints.
```
```markdown
### [BUG-002] Playback and track analysis not in sync

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2

#### Description
During playback the position in the map and graph in the track analysis are not in sync. E.g. lap X might be behind lap Y in the map but ahead in the analysis.

#### Resolution
Playback and analysis now share normalized lap segments, including interpolated line-crossing endpoints and cumulative distances. Chart markers use stable file/track/lap identities, preventing multiple laps from overwriting each other, and chart seeking maps the shared analysis distance onto each playback path.
```
```markdown
### [BUG-003] Change upload gpx title

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4

#### Description
Upload GPX button is incorrect as it does not actually upload the file anywhere but just load it instead to memory.

#### Proposed Fix (optional)
Change button text to 'Load GPX' or something that correspond the actual funtionality.

#### Resolution
Renamed the button to "Load GPX" in `index.html` and updated the related help text and README wording. The `uploadGpx` element id was left unchanged.

#### Related Issues
Links to related bugs, tasks, or discussions.

#### Notes
Any additional information.
```
```markdown
### [BUG-004] Unescaped GPX names are injected as HTML (XSS / broken UI)

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/gpx/fileManager.js`, `js/ui/fileList.js`, `js/ui/fileInfo.js`, `js/playback/playbackUI.js`
- **Environment:** All browsers

#### Description
Track names, waypoint names/descriptions, and file names coming from the GPX file are concatenated into template strings that are assigned to `innerHTML` or `bindPopup` without escaping. A crafted GPX file can inject live HTML/script (stored XSS) or simply break the file-list layout.

#### Steps to Reproduce
1. Create a GPX file whose `<name>` (track or waypoint) contains `<img src=x onerror=alert(1)>`.
2. Load the file and open the file list / click the track popup.
3. Observe the markup being rendered/executed.

#### Expected Behavior
Names are displayed as literal text.

#### Actual Behavior
Markup is interpreted; scripts can execute and quotes in names break inline handlers.

#### Possible Cause
HTML string building (`innerHTML`, `bindPopup`) with raw values from the parsed file.

#### Proposed Fix
Add an `escapeHtml` helper and use text/DOM APIs, or escape every interpolated value. Pass IDs to inline handlers via `data-*` attributes with delegated listeners instead of embedding names.

#### Resolution
Added an `escapeHtml` helper in `js/utils/formatters.js` and applied it to every GPX-derived value interpolated into `innerHTML` or `bindPopup` (track/route/waypoint names, waypoint descriptions, file names, lap names) in `fileManager.js`, `fileList.js`, `fileInfo.js`, `playbackUI.js` and `analysisUI.js`. The group toggle button now passes the name via a `data-group-name` attribute instead of embedding it in the inline handler.

#### Related Issues
BUG-005, FEAT-004
```
```markdown
### [BUG-005] File-group expand/collapse relies on global `event` and breaks on quoted names

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/ui/fileList.js`
- **Environment:** Firefox especially (non-standard `window.event`)

#### Description
`toggleFileGroup` reads the non-standard global `event.target`, and the group button embeds `baseName` inside a single-quoted inline `onclick`. File names containing `'` or `"` break the generated handler and can corrupt the markup.

#### Steps to Reproduce
1. Load a GPX file whose name contains an apostrophe (e.g. `Kätkä's race.gpx`).
2. Crop it into laps and expand/collapse the group.

#### Expected Behavior
The group toggles reliably and names with quotes are safe.

#### Actual Behavior
The handler is malformed (or `event` is undefined in some browsers) and toggling fails.

#### Proposed Fix
Pass the element/event explicitly, or attach a single delegated `click` listener and read `data-group` attributes. Escape names (see BUG-004).

#### Resolution
`toggleFileGroup` now receives the clicked button as an explicit argument (`onclick="toggleFileGroup(this.dataset.groupName, this)"`) instead of reading the global `event`. The quoted-name breakage was fixed under BUG-004 by passing the group name through an escaped `data-group-name` attribute.

#### Related Issues
BUG-004
```
```markdown
### [BUG-006] Playback speed silently resets to 1x after stopping

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/state.js` (`resetPlaybackState`), `js/events/eventHandlers.js` (`stopPlayback`)
- **Environment:** All browsers

#### Description
`resetPlaybackState()` sets `playbackState.speed = 1`, but the `#playbackSpeed` dropdown keeps the previously selected value. The next playback runs at 1x while the UI still shows e.g. 5x.

#### Steps to Reproduce
1. Start playback, set speed to 5x.
2. Press Stop.
3. Start playback again.

#### Expected Behavior
Playback uses the speed shown in the dropdown.

#### Actual Behavior
Playback uses 1x while the dropdown still reads 5x.

#### Proposed Fix
Do not reset `speed` in `resetPlaybackState()` (it is a user preference), or update the dropdown when resetting.

#### Resolution
`resetPlaybackState()` in `js/state.js` no longer resets `playbackState.speed`, so the speed chosen in the `#playbackSpeed` dropdown is kept across Stop and the next playback runs at the speed the dropdown shows. `startPlayback()` in `js/events/eventHandlers.js` also reads the dropdown value when playback starts, so the two stay in sync even when the browser restores the dropdown value on reload or back-navigation.

#### Related Issues
None
```
```markdown
### [BUG-008] Baseline selection is stale after crop/undo

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/gpx/cropper.js`, `js/state.js`
- **Environment:** All browsers

#### Description
Cropping removes the original files and creates new file IDs; undo also re-adds restored files with fresh IDs. The baseline selection (`selectedBaselineFileId` / lap) is never remapped or cleared, so after crop/undo the baseline points at a removed file. Analysis silently falls back to the first track and the baseline highlight is wrong.

#### Steps to Reproduce
1. Load two tracks and set one as baseline.
2. Crop tracks to laps.
3. Run analysis and observe the baseline.

#### Expected Behavior
The baseline remains the corresponding lap, or is cleared predictably.

#### Actual Behavior
Baseline selection references a non-existent file ID.

#### Proposed Fix
Track the mapping from original file IDs to cropped lap files and remap the baseline, or clear the selection on crop/undo.

#### Resolution
`js/gpx/cropper.js` now carries the baseline selection across crop and undo. On crop, the baseline is remapped to the lap file created from the same source file and track (the selected lap, or the first lap when a whole file was the baseline), and cleared when that track produced no lap. Each cropped file records its source file and track, so on undo the baseline is pointed back at the restored original file, or cleared if it has no counterpart.

#### Related Issues
None
```
```markdown
### [BUG-013] Map view resets on every UI refresh

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`refreshUI`)
- **Environment:** All browsers

#### Description
`refreshUI` calls `map.fitBounds` on every invocation. Actions that trigger a refresh (toggling visibility, changing baseline, adding/removing files) therefore override the user's pan/zoom and unexpectedly zoom out.

#### Steps to Reproduce
1. Load tracks, then zoom in to an area of interest.
2. Toggle a track's visibility or set a baseline.

#### Expected Behavior
The map view is preserved unless the user asks to fit bounds.

#### Actual Behavior
The map jumps back to all-track bounds.

#### Proposed Fix
Only fit bounds when the visible file set actually changes, or add an explicit "Fit tracks" action and stop auto-fitting.

#### Resolution
`refreshUI` now fits track bounds only once after the first visible tracks load. The new **Fit Tracks** control explicitly reframes all visible tracks; baseline, visibility, and other UI refreshes preserve the current map view.

#### Related Issues
None
```
```markdown
### [BUG-009] Colliding lap file names for multi-track GPX files

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/gpx/cropper.js`
- **Environment:** All browsers

#### Description
When a single GPX file contains multiple tracks each producing one lap, cropping names every output `<base> (Lap 1).gpx`. The files collide by name and are grouped together as laps of one track in the file list.

#### Steps to Reproduce
1. Load a GPX containing two `<trk>` elements.
2. Draw start/finish lines that each track crosses once.
3. Crop and inspect the file list.

#### Expected Behavior
Distinct names per source track (e.g. include the track index) or a single merged group.

#### Actual Behavior
Both outputs are named `(Lap 1)` and merge incorrectly.

#### Possible Cause
File naming uses only the lap number, not the track index, when `lapGroups.size > 1`.

#### Proposed Fix
Include the track index in the name when the source file has more than one track.

#### Resolution
`cropAllGpxFiles` now includes the one-based source track number in lap filenames only when the original GPX contains multiple tracks (for example, `(Track 2, Lap 1)`). Single-track GPX files keep the existing `(Lap 1)` names. File-list grouping, analysis, file info, and playback lap parsing recognize both naming forms, and grouped lap rows show the source track number where present.

#### Related Issues
None
```
```markdown
### [BUG-007] Playback stalls when a track point has no timestamp

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`animatePlayback`)
- **Environment:** All browsers

#### Description
In the timestamped branch, when `nextPoint` exists but `nextPoint.time` is missing, `shouldAdvance` stays `false` while `hasActiveMarkers` stays `true` forever. The animation loop keeps running but never advances or completes.

#### Steps to Reproduce
1. Load a GPX where some but not all points have `<time>`.
2. Start playback and let it reach a point whose next point lacks a timestamp.

#### Expected Behavior
Playback continues (falls back to interval timing) or skips untimed points.

#### Actual Behavior
Playback hangs at that point indefinitely.

#### Possible Cause
Missing fallback when `nextPoint.time` is undefined in the timed branch.

#### Proposed Fix
Fall back to interval-based advancement when the next point has no timestamp.

#### Resolution
`animatePlayback` now uses timestamp timing only when the current and next timestamps are valid. Missing or invalid timestamps use a per-track elapsed-time accumulator that persists across animation frames and resets after advancing. A track with no next point is marked complete, so playback cannot stall at the final point. This also fixes the old untimed fallback, which compared one frame's delta against a one-second interval without accumulating it.

#### Related Issues
None
```
```markdown
### [BUG-012] Playback keyboard shortcuts fire while interacting with form controls

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`setupKeyboardHandlers`)
- **Environment:** All browsers

#### Description
The global Space/Enter handlers run even when focus is on the speed `<select>`, a checkbox, or a button. Pressing Space on the focused Play button both clicks it and triggers the shortcut, causing a double toggle; Enter can stop playback while activating a control.

#### Steps to Reproduce
1. Start playback.
2. Focus any button/checkbox/select in the UI and press Space or Enter.

#### Expected Behavior
Shortcuts only apply when not typing/activating a control.

#### Actual Behavior
Double actions / unintended stop.

#### Proposed Fix
Ignore the event when `e.target` is an `input`, `select`, `textarea`, `button`, or `contenteditable`.

#### Resolution
`setupKeyboardHandlers` now returns early for Space/Enter when `e.target` is an `input`, `select`, `textarea`, `button`, or contenteditable element. The Escape line-drawing cancel remains unaffected.

#### Related Issues
None
```
```markdown
### [BUG-015] Zero-length course line produces a NaN label marker

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/map/lineManager.js` (`createLine`)
- **Environment:** All browsers

#### Description
If the user clicks the same map point twice, `point1 === point2`, so `lineLength` is 0, the perpendicular offset becomes `NaN`, and the label marker is placed at invalid coordinates.

#### Steps to Reproduce
1. Click "Add Start Line" and click the same map point twice.

#### Expected Behavior
A zero-length line is rejected (or a minimum length is enforced).

#### Actual Behavior
A label marker is created at `NaN` coordinates.

#### Proposed Fix
Reject/ignore lines below a minimum length in `handleClick`/`createLine`.

#### Resolution
`handleClick` now rejects any two points below a minimum length (~0.0001°, ~11 m) before removing any existing line or creating a new one. A rejected line resets the drawing state and shows no line or label; the previous start/finish line is preserved.

#### Related Issues
None
```
```markdown
### [BUG-010] `Math.min`/`Math.max` spread can throw on large tracks

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P4
- **Component/Area:** `js/ui/fileInfo.js`, `js/analysis/chartRenderer.js`
- **Environment:** Chrome/Firefox/Safari

#### Description
`Math.min(...elevationData)` and `Math.max(...allDistances, 1)` spread one function argument per point, where `allDistances` includes one entry per track point. Very large GPX files can exceed the engine's argument limit and throw `RangeError: Maximum call stack size exceeded`.

#### Steps to Reproduce
1. Load a very large GPX (hundreds of thousands of points).
2. Open file info, or run analysis with the chart visible.

#### Expected Behavior
Statistics compute correctly for any track size.

#### Actual Behavior
`RangeError` thrown; modal/analysis fails.

#### Proposed Fix
Replace spreads with `Array.prototype.reduce` min/max loops.

#### Resolution
`js/ui/fileInfo.js` and `js/analysis/chartRenderer.js` no longer spread point-sized arrays into function calls. Min/max statistics use `reduce` loops; point collection uses per-point `push` loops. Verified in the browser with a 200,000-point synthetic track: file info modal opens and the analysis chart renders with correct scales.

#### Related Issues
None
```
```markdown
### [BUG-011] Chart marker render throws when a comparison has no samples

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/analysis/chartRenderer.js` (`drawPlaybackMarkers`)
- **Environment:** All browsers

#### Description
The marker label block calls `matchingTrack.timeDifferences.reduce(...)` with no initial value and only checks that the array is truthy (always true). An empty `timeDifferences` array throws `TypeError: Reduce of empty array with no initial value`.

#### Steps to Reproduce
1. Have a comparison track whose `timeDifferences` is empty (e.g. no overlapping distance).
2. Open analysis and start playback.

#### Expected Behavior
Markers render or are skipped gracefully.

#### Actual Behavior
Exception thrown during the animation frame.

#### Proposed Fix
Guard with `.length > 0` or pass an initial accumulator.

#### Resolution
The marker-label `reduce` now guards with `matchingTrack.timeDifferences?.length > 0`, matching the legend-delta check. Verified in the browser with an empty `timeDifferences` comparison: `drawPlaybackMarkers` runs without throwing.

#### Related Issues
BUG-010
```
```markdown
### [BUG-014] Repeated analysis error alerts on auto-refresh

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js` (`updateTrackAnalysis` / `refreshUI`)
- **Environment:** All browsers

#### Description
When the analysis panel is open and the number of visible tracks drops below two (e.g. hiding or removing tracks), `refreshUI` re-runs `updateTrackAnalysis`, which pops an `alert()` each time via `showAnalysisError`.

#### Steps to Reproduce
1. Open analysis with several tracks.
2. Hide tracks one by one until fewer than two remain.

#### Expected Behavior
A single, non-blocking message.

#### Actual Behavior
An alert appears on each refresh.

#### Proposed Fix
Only alert on the explicit "Analyze Tracks" action; show an inline message for auto-refresh.

#### Resolution
`updateTrackAnalysis` now takes an `isExplicit` flag (default `true`). Auto-refresh from `refreshUI` passes `false` and shows the error inline in the analysis panel (`showAnalysisInlineError`, styled `.analysis-error`) instead of `alert()`. The explicit "Analyze Tracks" button still alerts. Successful refreshes clear the inline error. Verified in the browser: hiding a track produced no alerts and an inline error; restoring it cleared the message; explicit analyze still alerts.

#### Related Issues
None
```
```markdown
### [BUG-016] Lap info modal uses only the first track and ignores interpolated boundaries

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/ui/fileInfo.js` (`showFileInfo`)
- **Environment:** All browsers

#### Description
For a lap inside a non-split file, the modal only slices `file.data.tracks[0]` and omits the interpolated start/end crossing points. Distance and duration therefore differ from analysis and cropping, and multi-track files show incorrect lap statistics.

#### Steps to Reproduce
1. Load a GPX with multiple tracks.
2. Set start/finish lines and open a lap's info modal.

#### Expected Behavior
Lap statistics match the values used by analysis/cropping.

#### Actual Behavior
Only the first track is considered and boundary points are excluded.

#### Proposed Fix
Use `getTrackSegments`/`createTrackSegmentPoints` and search all tracks for the requested lap.

#### Resolution
`showFileInfo` now finds the requested lap across all tracks with `getTrackSegments` (which includes interpolated start/end crossing points), matching the values used by analysis and cropping. Verified in the browser with a two-track non-split file: the modal renders the requested lap's interpolated boundary points and statistics.

#### Related Issues
BUG-002
```
### [BUG-017] `calculateTimeDifferences` infinite-loops when overlapping distance is 0

- **Status:** Fixed
- **Severity:** Critical
- **Priority:** P1
- **Component/Area:** `js/analysis/analyzer.js`
- **Environment:** All browsers

#### Description
`calculateTimeDifferences` computes `sampleInterval = maxDistance / PLAYBACK_CONFIG.SAMPLE_POINTS` and loops `for (let dist = 0; dist <= maxDistance; dist += sampleInterval)`. When either track has zero total distance (degenerate lap, zero-length track, identical points), `maxDistance` is 0, `sampleInterval` is 0, and the loop condition `dist <= 0` stays true forever — the main thread blocks and the whole UI (analysis button, visibility toggles, refresh) freezes.

#### Steps to Reproduce
1. Load two tracks where one has ~zero total distance (e.g. 2+ points at identical coordinates).
2. Open analysis.

#### Expected Behavior
An error/empty result is shown.

#### Actual Behavior
The browser hangs.

#### Proposed Fix
Guard `maxDistance <= 0` / `sampleInterval <= 0` before the loop; return a distinct "no overlapping distance" result.

#### Resolution
`calculateTimeDifferences` now guards against degenerate tracks before the sampling loop: `if (maxDistance <= 0 || sampleInterval <= 0) { return []; }` at `js/analysis/analyzer.js`. Zero or negative overlapping distance returns an empty result instead of looping forever, so the UI no longer freezes. Verified with a standalone smoke test: zero/negative inputs return `[]`, normal input returns 101 samples, and the guard prevents the infinite loop.

#### Related Issues
None
```
```markdown
### [BUG-018] `isUpdatingAnalysis` is never reset on exception — analysis silently stops

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/events/eventHandlers.js` (`updateTrackAnalysis`)
- **Environment:** All browsers

#### Description
`updateTrackAnalysis` sets `isUpdatingAnalysis = true` with no `try/finally`. Any throw inside `calculateTrackAnalysis`, `refreshUI()`, `drawAnalysisChart`, `updateAnalysisStats`, or `drawPlaybackMarkers` propagates out of `refreshUI()` (called from `handleToggleFile`/`handleRemoveFile`/`handleSetBaseline`/file-load paths) and leaves the flag stuck. From then on the auto-refresh guard silently returns and the explicit "Analyze Tracks" button silently no-ops.

#### Steps to Reproduce
1. Open analysis.
2. Trigger an analysis path that throws (e.g. a degenerate GPX or a chart draw failure).

#### Expected Behavior
Analysis recovers and/or reports the error.

#### Actual Behavior
File list re-renders, analysis silently stops updating forever.

#### Proposed Fix
Wrap the body in `try/finally` (or reset the flag in a `finally`) and surface the error.

#### Resolution
`updateTrackAnalysis` (at `js/events/eventHandlers.js`) now wraps its body in `try/catch/finally`: `isUpdatingAnalysis = false` is reset in `finally` so the flag never sticks on exception, and the `catch` block surfaces `Analysis failed: ${err.message}` instead of silently stopping. Verified with a standalone smoke test: a thrown error is caught, the message surfaces, and `isUpdatingAnalysis` is `false` after the throw.

#### Related Issues
None
```
### [BUG-019] No XML parse-error detection — corrupt files load as empty files

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/gpx/parser.js`
- **Environment:** All browsers

#### Description
`DOMParser.parseFromString(..., "text/xml")` never throws; on malformed XML it returns a document containing a `<parsererror>` element (and zero `<trk>` elements). `parseGPX` does not check this, so a corrupt/non-GPX file is silently added to the app with 0 tracks and counted as loaded (`eventHandlers.js` increments `loadedCount` before any validation).

#### Steps to Reproduce
1. Load a file whose content is malformed XML (or HTML).

#### Expected Behavior
An alert naming the file.

#### Actual Behavior
A file appears in the list with no tracks, no error.

#### Proposed Fix
Inspect the document for `<parsererror>`/missing GPX root and throw a descriptive error so the existing `try/catch` in the upload handler shows the alert.

#### Resolution
`parseGPX` (at `js/gpx/parser.js`) now checks the parsed document before parsing tracks: after `parseFromString`, it inspects for `<parsererror>` (`xmlDoc.querySelector('parsererror')`) and throws `Malformed XML: ${parserError.textContent}`, and requires the document root itself to be `<gpx>` (`xmlDoc.documentElement.localName === 'gpx'`) before parsing, throwing `Not a GPX file` otherwise. Using the root element rejects nested `<gpx>` elements (e.g. `<foo><gpx/></foo>`) that the previous `querySelector('gpx')` check matched. These throws propagate to the upload handler's existing `try/catch` in `js/events/eventHandlers.js`, which alerts the file name instead of silently loading an empty file. Verified with a standalone smoke test: malformed XML throws `Malformed XML`, non-GPX and nested-`<gpx>` documents throw `Not a GPX file`, valid GPX parses.

#### Related Issues
None
```
### [BUG-020] Invalid coordinates/elevations/times are not validated

- **Status:** Fixed
- **Severity:** High
- **Priority:** P1
- **Component/Area:** `js/gpx/parser.js`
- **Environment:** All browsers

#### Description
`parseFloat(point.getAttribute('lat'))` yields `NaN` for missing/invalid attributes; the point is pushed anyway. `elevation: ele ? parseFloat(ele) : null` turns `"abc"` into `NaN`. `time` is never validated. Waypoint coordinates are equally unvalidated. `NaN` points propagate into `L.polyline`, `L.circleMarker`, `getVisibleBounds` → `L.latLngBounds`, `calculateCumulativeDistances`, and analysis stats — corrupting or throwing inside Leaflet/analysis.

#### Steps to Reproduce
1. Load a GPX whose `<trkpt lat="...">` is missing/garbage (or `<ele>abc</ele>`).

#### Expected Behavior
Invalid points are filtered or flagged.

#### Actual Behavior
Polyline/marker rendering and fitBounds misbehave; analysis/chart receive `NaN` distances/times.

#### Proposed Fix
Filter points with non-finite/out-of-range lat/lon; validate `time` parseability; treat non-finite `ele` as `null`.

#### Resolution
`parseTracks`, `parseRoutes`, and `parseWaypoints` (at `js/gpx/parser.js`) now validate coordinates before pushing points: each point is skipped (`continue`) when `lat`/`lng` are non-finite or out-of-range (`lat < -90 || lat > 90 || lng < -180 || lng > 180`), so `NaN`/garbage coordinates never reach `L.polyline`, `L.circleMarker`, `getVisibleBounds`, or `L.latLngBounds`. For track elevation, `parseFloat(ele)` is guarded with `Number.isFinite` and non-finite elevation is stored as `null` instead of `NaN`, preventing corrupt values in analysis stats and `calculateCumulativeDistances`. Track times are validated too: `rawTime && Number.isFinite(Date.parse(rawTime)) ? rawTime : null` normalizes unparseable or missing `<time>` values to `null` at parse time, so downstream analysis and playback never receive garbage timestamp strings. Verified with a standalone smoke test: valid coords parse, missing/garbage/out-of-range coords are skipped, non-finite elevation becomes `null`, valid ISO time is preserved, and garbage/missing time becomes `null`.

#### Related Issues
None
```
### [BUG-021] Invalid timestamps produce `NaN` instead of `null`, corrupting analysis

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/analysis/analyzer.js`
- **Environment:** All browsers

#### Description
`points[i].time ? new Date(points[i].time).getTime() : null` — a non-empty but unparseable time is truthy, so `new Date(...).getTime()` yields `NaN`, which is not `null`, so the sample is accepted and `timeDifference` becomes `NaN`. `initialTimeDifference` becomes `NaN`, stats are all `NaN`, the legend shows `+NaNs`, and `drawDataLines` feeds `NaN` into `moveTo`/`lineTo`, so the line is silently dropped.

#### Steps to Reproduce
1. Load a GPX with a `<time>` element that is garbage (e.g. `"not-a-date"`).
2. Run analysis.

#### Expected Behavior
The track is treated as untimed (skipped).

#### Actual Behavior
`NaN` stats and an empty/invisible line.

#### Proposed Fix
Validate parsed times with `Number.isFinite` before accepting a sample; treat unparseable times as `null`.

#### Resolution
`interpolateTimeAtDistance` (at `js/analysis/analyzer.js`) now uses a `parsePointTime` helper that parses a point's time via `new Date(...).getTime()` and guards with `Number.isFinite`: unparseable times return `null` instead of `NaN`, so the sample is rejected (`time1 !== null && time2 !== null`) and `timeDifference` never becomes `NaN`. This prevents `NaN` from leaking into `initialTimeDifference`, `calculateTrackStats` (`average`/`maximum`/`minimum`), the legend, and `drawDataLines` (`moveTo`/`lineTo`). Follow-up: interpolation now decides on the first segment containing `targetDistance` and returns `null` immediately when either endpoint time is invalid or the segment span is `<= 0` (duplicate coordinates), instead of falling through to later segments with a negative interpolation factor and returning extrapolated times. Verified with a standalone smoke test: valid ISO time parses, garbage/empty/missing times return `null`; valid interpolation, invalid target-segment endpoint, duplicate-distance segment, and beyond-end fallback cases all behave correctly.

#### Related Issues
None
```
### [BUG-022] Baseline selection silently falls back and is permanently overwritten

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/analysis/analyzer.js` (`findBaselineTrack`)
- **Environment:** All browsers

#### Description
If the user's selected baseline file is hidden/removed, `findBaselineTrack` silently uses `visibleTracks[0]` (no warning). `updateTrackAnalysis` then writes that fallback into the stored baseline selection, so the user's original choice is lost — after the baseline file is re-shown, the analysis keeps using the fallback and the file-list baseline highlight is wrong.

#### Steps to Reproduce
1. Set track A as baseline.
2. Hide track A (analysis panel open).
3. Re-show track A.

#### Expected Behavior
Baseline remains track A (or a visible "baseline unavailable" state).

#### Actual Behavior
Baseline jumps to the first visible track and never returns to A.

#### Proposed Fix
Keep the stored selection intact when the baseline is unavailable; surface an inline "baseline unavailable" note instead of overwriting it.

#### Resolution
`findBaselineTrack` (at `js/analysis/analyzer.js`) now tracks both `baselineFound` (a stored selection was matched among `visibleTracks`) and `baselineRequested` (a stored selection exists). `calculateTrackAnalysis` propagates both into `result.baseline`. `updateTrackAnalysis` (at `js/events/eventHandlers.js`) calls `setBaselineSelection` for a matched baseline or when no baseline was ever selected (preserving the default first-track selection, file-list highlight, and cropper baseline), but skips it when an explicitly selected baseline is hidden/removed, preserving the user's original choice. The inline `showAnalysisInlineError('Baseline unavailable')` notice is now shown after `updateAnalysisInfo(result)` so it is not immediately cleared. Verified with a standalone smoke test: matched baseline → selection stored; no stored selection → default fallback stored; unavailable stored baseline → selection kept and notice displayed after info update.

#### Related Issues
None
```
```markdown
### [BUG-023] Seek re-enables the interpolated start — marker jumps back to start line

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/events/eventHandlers.js`, `js/playback/playbackManager.js`
- **Environment:** All browsers

#### Description
Both seek functions reset `track.usingInterpolatedStart = false` (except at progress 0) but also reset `track.startTime = null`. On the next frame the first-point branch fires (`track.startTime === null`) and unconditionally re-enables `usingInterpolatedStart` from the track config, ignoring the seek. `updateTrackPosition()` then returns the interpolated start line for up to 500 ms before the marker snaps to the seeked point.

#### Steps to Reproduce
1. Load a GPX that crosses the start line (interpolated start).
2. Start playback.
3. Drag the progress slider (or click the chart) to ~50%.
4. Observe the marker.

#### Expected Behavior
Marker immediately sits at the 50% point.

#### Actual Behavior
Marker jumps back to the interpolated start line, waits ~500 ms, then snaps to the 50% position.

#### Proposed Fix
Keep `usingInterpolatedStart = false` after a seek (don't re-enable it in the first-point branch when the seek has already happened).

#### Resolution
`usingInterpolatedStart` is now owned by lifecycle functions instead of being recomputed from `currentPointIndex` during animation. `prepareTracksForPlayback` (at `js/playback/playbackManager.js`) initializes it from `!!(lap.interpolatedStart && lap.hasStartLine)`; `seekToPosition` / `seekPlaybackToDistance` are the only other animation-time writers (clearing it on any non-start seek and re-enabling only for progress 0); `resetPlayback` restores the prepared value. The first-frame recompute in `animatePlayback` (at `js/events/eventHandlers.js`) was removed, so a seek that floors to `startIndex` (e.g. 1% of a 50-point segment) stays at that seeked point instead of jumping to the interpolated start line. Verified with a standalone smoke test: prepared normal start → `true`; seek to ~50% → `false`; seek to 0% → `true`; seek to ~1% floored to `startIndex` → `false`; no interpolated config → `false`; reset restores prepared value.

#### Related Issues
None
```
```markdown
### [BUG-024] Animation loop advances at most one point per frame — caps effective speed

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/events/eventHandlers.js` (`animatePlayback`)
- **Environment:** All browsers

#### Description
Each animation frame can advance at most one point, regardless of how far ahead the timestamp gate is satisfied. At 10x speed with smoothing (~4× points), the marker advances ~60 points/s and the track finishes far slower than the intended realtime pace. Even at 1x with smoothing, a track with ~5,760 smoothed points needs ~96 s at 60 fps vs ~60 s intended.

#### Steps to Reproduce
1. Load a track with ~1,440 GPS points (≈5,760 smoothed points).
2. Set speed to 10x.
3. Start playback and time it.

#### Expected Behavior
Track completes in ~6 s (10x).

#### Actual Behavior
Marker crawls at one point per frame; track completes in ~96 s.

#### Proposed Fix
Advance `currentPointIndex` to the last point whose timestamp is `<= realElapsed` (or advance multiple points per frame), not one per frame.

#### Resolution
`animatePlayback` (at `js/events/eventHandlers.js`) now uses an `advanceToTime` helper that walks forward from `currentPointIndex + 1` through `endIndex`, skips non-finite timestamps, returns the last index whose timestamp is `<= targetTime`, and breaks at the first timestamp `> targetTime` (monotonic GPX timestamps), so the per-frame cost is proportional to points actually advanced rather than the remaining track length. In the advance branch, when `track.trackStartTime` is finite, `targetTime = track.trackStartTime + realElapsed` and `currentPointIndex = Math.min(advanceToTime(track, targetTime), track.endIndex)`, so high-speed playback advances multiple points per frame instead of one. When timestamps are missing (`trackStartTime === null`), it falls back to `currentPointIndex++`. When the 500 ms interpolated-start hold ends, `startTime` is reset to `now` and `pausedTime` to `0`, excluding the hold from the GPX timeline so a resume or speed change does not skip ahead by the hold duration. Verified with a standalone smoke test: realElapsed 2500 → index 2; 4000 → index 4 (last); beyond endIndex → capped at 4; no timestamps → stays at currentPointIndex; invalid timestamp skipped; post-hold next advance starts at GPX time 0 rather than including the 500 ms delay.

#### Related Issues
None
```
```markdown
### [BUG-025] Removing a file mid-playback leaks its marker

- **Status:** Fixed
- **Severity:** High
- **Priority:** P2
- **Component/Area:** `js/events/eventHandlers.js`, `js/gpx/fileManager.js`
- **Environment:** All browsers

#### Description
`handleRemoveFile` calls `removeGpxFile()` and `refreshUI()` but never removes the track's `track.marker` from the playback layer and never calls `updatePlaybackMarkerVisibility()` (only `handleToggleFile` does). `playbackState.tracks` retains the stale track, so its marker stays on the map with a stale popup until Stop is pressed.

#### Steps to Reproduce
1. Start playback with 2+ visible tracks.
2. Remove one file mid-playback.
3. Observe the map.

#### Expected Behavior
The removed file's marker disappears immediately.

#### Actual Behavior
Marker (and popup) persist on the map; the track idles in the loop and is only cleaned up on Stop.

#### Proposed Fix
Remove the track's marker (and popup) and call `updatePlaybackMarkerVisibility()` on file removal.

#### Resolution
`handleRemoveFile` (at `js/events/eventHandlers.js`) now calls `updatePlaybackMarkerVisibility(playbackLayer)` after `removeGpxFile` — the removed file is gone from `gpxFiles`, so the visibility pass drops the stale track's marker from `playbackLayer` — then filters `playbackState.tracks` to remove the stale track, then `refreshUI()`. The order matters: visibility runs while the track is still in `playbackState.tracks` (so its marker is processed), and the track is filtered out afterwards so the animation loop no longer idles on it. Verified with a standalone smoke test: removing file B → tracks = ['A'], layers = ['markerA'] (markerB removed).

#### Related Issues
None
```
```markdown
### [BUG-026] File upload skips `refreshUI()` when any file is invalid or fails to parse

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/events/eventHandlers.js` (`setupFileUploadHandlers`)
- **Environment:** All browsers

#### Description
`loadedCount` is only incremented inside the `try` after `addGpxFile` succeeds. Non-`.gpx` files alert but never increment, and parse failures also never increment, so `loadedCount === files.length` never becomes true — `refreshUI()` never runs and the file list never opens/refreshes, even though files were added to the map.

#### Steps to Reproduce
1. Select one valid `.gpx` and one `.txt` file (or a `.gpx` that throws in `parseGPX`).

#### Expected Behavior
Both valid files are added, list refreshes, panel opens.

#### Actual Behavior
Tracks appear on the map but the file list stays hidden/stale until some unrelated action triggers `refreshUI`.

#### Proposed Fix
Increment `loadedCount` (or count completion) in the alert/catch paths too.

#### Resolution
`setupFileUploadHandlers` (at `js/events/eventHandlers.js`) now defines a `markLoaded()` helper that increments `loadedCount` and, when it reaches `files.length`, calls `refreshUI()` and opens the file list panel. `markLoaded()` is called in every path: after `addGpxFile` succeeds (try), after the parse-failure alert (catch), after the invalid-file alert (else), and from new `reader.onerror` and `reader.onabort` handlers, which alert/console.error and still count the file as completed. So `loadedCount === files.length` becomes true even when a file fails to read, is aborted, is invalid, or fails to parse, and `refreshUI()` runs. Verified with a Node harness around the extracted real `setupFileUploadHandlers`: mixed valid/invalid, parse failure, read error, read abort, and all-invalid scenarios all reach `refreshUI()` and open the file list panel.

#### Related Issues
None
```
```markdown
### [BUG-028] File-info modal: duplicated `closeInfoModal` id — visible modal's Close is dead

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P3
- **Component/Area:** `js/ui/fileInfo.js` (`createModal`)
- **Environment:** All browsers

#### Description
Every `showFileInfo` appends a new overlay with `<button id="closeInfoModal">`. `document.getElementById('closeInfoModal')` returns the *first* modal's button, so the click listener is attached to the oldest modal's button, not the new one. Clicking the top modal's own Close does nothing; clicking the (hidden) bottom modal's Close removes the top modal. No Escape-to-close, no `role="dialog"`/`aria-modal`, no focus management or focus return.

#### Steps to Reproduce
1. Open info for file A.
2. Open info for file B without closing A.
3. Click B's Close.

#### Expected Behavior
B closes.

#### Actual Behavior
Nothing happens.

#### Resolution
`createModal` (at `js/ui/fileInfo.js`) no longer embeds a shared `id="closeInfoModal"`; it creates the Close button with `document.createElement('button')` and binds the close handler directly to that button reference, so each modal's Close closes its own modal. Each modal's content container is marked `role="dialog"` and `aria-modal="true"` with an `aria-label` from the file display name (fallback `File information`). Opening a modal moves focus to its Close button; closing via button, backdrop click, or Escape removes the modal and its keydown listener and restores focus to the previously focused element. Open modals are tracked in a stack so only the topmost handles Escape and Tab; Tab/Shift+Tab are trapped within the modal's focusable elements. Verified with a Node smoke harness around the extracted real `createModal` (12/12 PASS): stacked modals, clicking top Close removes only the top modal, focus moves to the new modal and returns to the previous modal's Close then the original opener, Escape closes top only and prevents default, Tab trapping, inside click ignored, backdrop click closes, duplicate Close click is a no-op, and keydown listeners are removed on close.

#### Related Issues
None
```
```markdown
### [BUG-059] Start elevation `0` is hidden in the popup

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/gpx/fileManager.js`
- **Environment:** All browsers

#### Description
`${track.points[0].elevation ? ... : ''}` — sea-level elevation `0` is falsy and the "Start Elevation" line disappears.

#### Steps to Reproduce
1. Load a track starting at sea level.

#### Expected Behavior
Elevation 0 is shown.

#### Actual Behavior
Line disappears.

#### Resolution
`createGpxLayers` (at `js/gpx/fileManager.js`) now checks `track.points[0].elevation != null` instead of truthiness, so sea-level elevation `0` renders `Start Elevation: 0m` while `null`/`undefined` still omit the line. Verified with a Node smoke harness around the extracted real `createGpxLayers`: 0 and 12.5 shown, null/undefined hidden (4/4 PASS).

#### Related Issues
None
```
```markdown
### [BUG-062] Stop leaves the progress bar/slider/text stale

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js` (`stopPlayback`)
- **Environment:** All browsers

#### Description
`stopPlayback()` resets state but never resets `progressFill.style.width`, `progressSlider.value`, or `progressText`. After Stop the progress bar/slider remain at their last value and the text still describes the previous playback.

#### Steps to Reproduce
1. Start playback, let the progress reach ~50%.
2. Press Stop.

#### Expected Behavior
Progress UI resets to 0%.

#### Actual Behavior
Progress UI shows the last value.

#### Resolution
`stopPlayback` (at `js/events/eventHandlers.js`) now resets the progress UI after `resetPlaybackState()` and `updatePlaybackProgress()`, setting `progressFill.style.width = '0%'`, `progressSlider.value = 0`, and `progressText.textContent = '0 / 0 points'` when those elements exist. Verified with a Node syntax check and smoke harness around the extracted real `stopPlayback` (10/10 PASS): state/marker cleanup, call order, all three progress elements reset, and missing elements do not throw.

#### Related Issues
None
```
```markdown
### [BUG-071] `savePanelStates` can throw uncaught

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/ui/panelManager.js`
- **Environment:** All browsers

#### Description
`localStorage.setItem` is called without guards (unlike `restorePanelStates`). In storage-disabled/quota-exceeded browsers the exception escapes `stopDrag`/`stopResize` (mouseup handler).

#### Steps to Reproduce
1. Disable storage (Safari private mode / blocked cookies).
2. Drag a panel.

#### Expected Behavior
Drag completes.

#### Actual Behavior
Uncaught `QuotaExceededError` in console.

#### Resolution
`savePanelStates` (at `js/ui/panelManager.js`) now wraps `localStorage.setItem('gpxPanelStates', ...)` in `try/catch` and logs `Error saving panel states:` via `console.error`, matching `restorePanelStates`. Verified with a Node syntax check and smoke harness around the extracted real `savePanelStates` (6/6 PASS): normal save captures panel geometry/zIndex while skipping idless panels; a throwing `setItem` does not escape and logs the error.

#### Related Issues
None
```
```markdown
### [BUG-072] `updateFileList` has no null guard on `content`

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/ui/fileList.js`
- **Environment:** All browsers

#### Description
`const content = document.getElementById('fileListContent');` is dereferenced without `?.` (every other handler in the file uses `?.`). If the element is absent, `refreshUI()` throws.

#### Steps to Reproduce
1. n/a — code inspection (currently unreachable in the shipped HTML).

#### Expected Behavior
`content?.` guard.

#### Actual Behavior
`refreshUI()` throws if the element is absent.

#### Resolution
`updateFileList` (at `js/ui/fileList.js`) now returns immediately when `document.getElementById('fileListContent')` is missing, before grouping or rendering files. Verified with a Node syntax check and smoke harness around the extracted real `updateFileList` (4/4 PASS): missing content does not throw or group files, empty list renders `No GPX files loaded`, and non-empty list forwards baseline arguments to the renderer.

#### Related Issues
None
```
```markdown
### [BUG-049] Keyboard shortcuts fire while the file-info modal is open

- **Status:** Fixed
- **Severity:** Low
- **Priority:** P4
- **Component/Area:** `js/events/eventHandlers.js` (`setupKeyboardHandlers`)
- **Environment:** All browsers

#### Description
Space toggles play/pause and Enter stops playback regardless of whether a modal (file-info overlay) is open and focus is on the body. Escape does not close the modal either.

#### Steps to Reproduce
1. Open a file's info modal.
2. Click outside (focus moves to body).
3. Press Space.

#### Expected Behavior
Nothing (modal is open).

#### Actual Behavior
Playback starts behind the modal.

#### Resolution
`setupKeyboardHandlers` (at `js/events/eventHandlers.js`) now returns immediately from its `keydown` handler when `document.querySelector('[role="dialog"][aria-modal="true"]')` finds an open modal, suppressing Space/Enter playback shortcuts and line-drawing Escape handling; the modal's own listener added in BUG-028 handles Escape-to-close. Verified with a Node syntax check and smoke harness around the extracted real `setupKeyboardHandlers` (13/13 PASS): open modal ignores Space/Enter/Escape without preventing default, closed modal starts/pauses/resumes/stops playback and cancels line drawing, and INPUT/BUTTON/contentEditable targets remain ignored.

#### Related Issues
None
```
```markdown
### [BUG-033] `interpolateTimeAtDistance` extrapolates / returns the last point's time for early distances

- **Status:** Fixed
- **Severity:** Medium
- **Priority:** P2
- **Component/Area:** `js/analysis/analyzer.js`
- **Environment:** All browsers

#### Description
The loop `for (let i = 1; i < distances.length; i++)` only returns when both segment times are present and `distances[i] >= targetDistance`. For a target in an early segment (e.g. `targetDistance <= distances[1]`), if that segment has no timestamps, the loop continues to a later segment where `distances[i-1] > targetDistance`, so `t` is negative and the returned value is an *extrapolated* time — not the real time at that distance. If no segment has both times, it falls through and returns the **last point's** time for every distance.

#### Steps to Reproduce
1. Load a track with `time` present only on the final few points.
2. Run analysis; read the early samples.

#### Expected Behavior
Those samples are skipped (`null`).

#### Actual Behavior
Wildly wrong early times.

#### Resolution
`interpolateTimeAtDistance` (at `js/analysis/analyzer.js`) now rejects non-finite and negative targets with `null`, returns the first point's time only for an exact `0` target, returns `null` when the first containing segment has a zero span or an invalid endpoint time, and returns `null` after the loop instead of falling back to the last point's time. Verified with a Node syntax check and smoke harness around the extracted real `parsePointTime`, `interpolateTimeAtDistance`, and `calculateTimeDifferences` (33/33 PASS): valid interpolation, beyond-end/negative/NaN/infinite targets, early untimed segments, all-untimed tracks, invalid timestamps, duplicate distances, single-point tracks, and analysis samples with missing timestamps are all handled correctly.

#### Related Issues
None
```
