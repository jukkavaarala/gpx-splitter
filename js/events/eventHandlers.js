/**
 * Event Handlers
 * Central coordination of all application events
 */

import { parseGPX } from '../gpx/parser.js';
import { addGpxFile, removeGpxFile, toggleGpxFileVisibility, getVisibleBounds } from '../gpx/fileManager.js';
import { cropAllGpxFiles, undoCrop, hasBackup } from '../gpx/cropper.js';
import { showFileInfo } from '../ui/fileInfo.js';
import { updateFileList, toggleFileListPanel, toggleFileGroup, updateFileListToggleLabel } from '../ui/fileList.js';
import { gpxFiles, setBaselineSelection, getBaselineSelection, playbackState, resetPlaybackState } from '../state.js';
import { calculateTrackAnalysis } from '../analysis/analyzer.js';
import { drawAnalysisChart, handleChartClick, drawPlaybackMarkers } from '../analysis/chartRenderer.js';
import { showAnalysisPanel, hideAnalysisPanel, updateAnalysisInfo, updateAnalysisStats, showAnalysisError, showAnalysisInlineError } from '../analysis/analysisUI.js';
import { prepareTracksForPlayback, seekToPosition, seekPlaybackToDistance, getPlaybackStatusMessage, updateTrackPosition } from '../playback/playbackManager.js';
import { 
    createTrackPlaybackMarker, 
    updatePlaybackProgress, 
    updatePlaybackControls, 
    showPlaybackControls,
    updateTrackCountInfo,
    updateMapViewForPlayback,
    updatePlaybackMarkerVisibility,
    refreshPlaybackMarkers
} from '../playback/playbackUI.js';

let map, lineManager, playbackLayer;
let currentAnalysisChart = null;
let isUpdatingAnalysis = false;
let playbackMetrics = null;
let hasFittedInitialTrackBounds = false;
let isPlaybackChartDirty = false;

function startPlaybackMetrics(tracks) {
    playbackMetrics = {
        startedAt: performance.now(),
        frames: 0,
        frameTime: 0,
        markerTime: 0,
        progressTime: 0,
        mapTime: 0,
        chartTime: 0,
        sourcePoints: tracks.reduce((total, track) => total + track.sourcePointCount, 0),
        playbackPoints: tracks.reduce((total, track) => total + track.playbackPointCount, 0)
    };
}

function reportPlaybackMetrics() {
    if (!playbackMetrics || playbackMetrics.frames === 0) return;

    const metrics = playbackMetrics;
    const elapsed = performance.now() - metrics.startedAt;
    console.table({
        'Playback duration (s)': (elapsed / 1000).toFixed(1),
        'Frames': metrics.frames,
        'Average frame (ms)': (metrics.frameTime / metrics.frames).toFixed(2),
        'Markers (ms/frame)': (metrics.markerTime / metrics.frames).toFixed(2),
        'Chart (ms/frame)': (metrics.chartTime / metrics.frames).toFixed(2),
        'Map follow (ms/frame)': (metrics.mapTime / metrics.frames).toFixed(2),
        'Progress UI (ms/frame)': (metrics.progressTime / metrics.frames).toFixed(2),
        'Source points': metrics.sourcePoints,
        'Playback points held': metrics.playbackPoints,
        'Smoothing multiplier': (metrics.playbackPoints / Math.max(1, metrics.sourcePoints)).toFixed(2)
    });
    playbackMetrics = null;
}

/**
 * Redraw playback markers and clear the pending chart refresh flag
 */
function renderPlaybackChart() {
    if (!currentAnalysisChart) {
        isPlaybackChartDirty = false;
        return;
    }
    drawPlaybackMarkers(currentAnalysisChart);
    isPlaybackChartDirty = false;
}

/**
 * Initialize event handlers
 * @param {L.Map} mapInstance - Leaflet map instance
 * @param {LineManager} lineManagerInstance - Line manager instance
 * @param {L.LayerGroup} playbackLayerInstance - Playback layer
 */
export function initializeEventHandlers(mapInstance, lineManagerInstance, playbackLayerInstance) {
    map = mapInstance;
    lineManager = lineManagerInstance;
    playbackLayer = playbackLayerInstance;
    
    setupFileUploadHandlers();
    setupLineDrawingHandlers();
    setupCropHandlers();
    setupFileListHandlers();
    setupMapHandlers();
    setupHelpHandlers();
    setupPlaybackHandlers();
    setupAnalysisHandlers();
    setupKeyboardHandlers();
}

function setupMapHandlers() {
    document.getElementById('fitTracks')?.addEventListener('click', fitVisibleTracks);
}

function fitVisibleTracks() {
    const bounds = getVisibleBounds();
    if (bounds.length === 0) return;

    map.fitBounds(L.latLngBounds(bounds), { padding: [20, 20] });
    hasFittedInitialTrackBounds = true;
}

/**
 * Setup file upload event handlers
 */
function setupFileUploadHandlers() {
    document.getElementById('uploadGpx')?.addEventListener('click', function() {
        document.getElementById('gpxFileInput').click();
    });

    document.getElementById('gpxFileInput')?.addEventListener('change', function(e) {
        const files = Array.from(e.target.files);
        let loadedCount = 0;
        
        // BUG-026: count completion in every path (success, parse failure, invalid file) so refreshUI runs
        const markLoaded = () => {
            loadedCount++;
            if (loadedCount === files.length) {
                refreshUI();
                const fileList = document.getElementById('gpxFileList');
                if (fileList?.classList.contains('hidden')) {
                    toggleFileListPanel();
                }
            }
        };
        
        files.forEach(file => {
            if (file && file.name.toLowerCase().endsWith('.gpx')) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    try {
                        const gpxContent = event.target.result;
                        const gpxData = parseGPX(gpxContent);
                        addGpxFile(file.name, gpxData, map);
                        markLoaded();
                    } catch (error) {
                        alert(`Error parsing GPX file ${file.name}: ${error.message}`);
                        console.error('GPX parsing error:', error);
                        markLoaded();
                    }
                };
                // BUG-026: read failures/aborts must also count as completed so refreshUI runs
                reader.onerror = function() {
                    alert(`Error reading GPX file ${file.name}: ${reader.error?.message || 'Unknown error'}`);
                    console.error('GPX read error:', reader.error);
                    markLoaded();
                };
                reader.onabort = function() {
                    alert(`Reading GPX file ${file.name} was aborted`);
                    console.error('GPX read aborted:', file.name);
                    markLoaded();
                };
                reader.readAsText(file);
            } else {
                alert(`Invalid file: ${file.name}. Please select GPX files only.`);
                markLoaded();
            }
        });
        
        this.value = ''; // Clear input
    });
}

/**
 * Setup line drawing event handlers
 */
function setupLineDrawingHandlers() {
    document.getElementById('toggleCourseLines')?.addEventListener('click', function() {
        const controls = document.getElementById('courseLinesControls');
        if (!controls) return;

        const isHidden = controls.classList.toggle('hidden');
        this.textContent = 'Edit Course';
    });

    document.getElementById('closeCourseLines')?.addEventListener('click', function() {
        document.getElementById('courseLinesControls')?.classList.add('hidden');
        const toggleButton = document.getElementById('toggleCourseLines');
        if (toggleButton) toggleButton.textContent = 'Edit Course';
    });

    document.getElementById('showStartLine')?.addEventListener('click', function(event) {
        event.preventDefault();
        showLineOnMap(lineManager.getStartLine());
    });

    document.getElementById('showFinishLine')?.addEventListener('click', function(event) {
        event.preventDefault();
        showLineOnMap(lineManager.getFinishLine());
    });

    document.getElementById('addStartLine')?.addEventListener('click', function() {
        if (lineManager.isDrawingStartLine) {
            lineManager.resetDrawing();
            updateLineDrawingUI();
        } else {
            lineManager.startDrawingStartLine();
            this.classList.add('active');
            this.textContent = 'Click two points (Cancel)';
        }
    });

    document.getElementById('addFinishLine')?.addEventListener('click', function() {
        if (lineManager.isDrawingFinishLine) {
            lineManager.resetDrawing();
            updateLineDrawingUI();
        } else {
            lineManager.startDrawingFinishLine();
            this.classList.add('active');
            this.textContent = 'Click two points (Cancel)';
        }
    });

    document.getElementById('clearLines')?.addEventListener('click', function() {
        if (!lineManager.getStartLine() && !lineManager.getFinishLine()) {
            return;
        }

        if (!confirm('Clear both the start and finish lines?')) {
            return;
        }

        lineManager.clearAllLines();
        updateLineDrawingUI();
    });

    // Map click handler for line drawing
    map.on('click', function(e) {
        if (lineManager.isDrawing()) {
            const complete = lineManager.handleClick(e.latlng);
            if (complete) {
                updateLineDrawingUI();
            } else if (lineManager.drawingPoints.length === 1) {
                // Update button text after first point
                const button = lineManager.isDrawingStartLine ? 
                    document.getElementById('addStartLine') : 
                    document.getElementById('addFinishLine');
                if (button) button.textContent = 'Click second point (Cancel)';
            }
        }
    });
}

/**
 * Fit the map view to a course line.
 * @param {Object|null} courseLine - Course line with a Leaflet polyline
 */
function showLineOnMap(courseLine) {
    if (!courseLine?.line) return;

    map.fitBounds(courseLine.line.getBounds(), {
        padding: [80, 80],
        animate: true,
        duration: 0.8
    });
}

/**
 * Update line drawing UI buttons
 */
function updateLineDrawingUI() {
    const startBtn = document.getElementById('addStartLine');
    const finishBtn = document.getElementById('addFinishLine');
    const startStatus = document.getElementById('startLineStatus');
    const finishStatus = document.getElementById('finishLineStatus');
    const showStartLink = document.getElementById('showStartLine');
    const showFinishLink = document.getElementById('showFinishLine');
    const startLine = lineManager.getStartLine();
    const finishLine = lineManager.getFinishLine();
    
    if (startBtn) {
        startBtn.classList.remove('active');
        startBtn.textContent = 'Add Start Line';
    }
    if (finishBtn) {
        finishBtn.classList.remove('active');
        finishBtn.textContent = finishLine ? 'Edit Finish Line' : 'Add Finish Line';
    }
    if (startBtn) {
        startBtn.textContent = startLine ? 'Edit Start Line' : 'Add Start Line';
    }
    if (startStatus) {
        startStatus.textContent = startLine ? 'Set' : 'Not set';
        startStatus.classList.toggle('set', Boolean(startLine));
    }
    if (finishStatus) {
        finishStatus.textContent = finishLine ? 'Set' : 'Not set';
        finishStatus.classList.toggle('set', Boolean(finishLine));
    }
    if (showStartLink) {
        showStartLink.classList.toggle('hidden', !startLine);
    }
    if (showFinishLink) {
        showFinishLink.classList.toggle('hidden', !finishLine);
    }
}

/**
 * Setup crop/undo handlers
 */
function setupCropHandlers() {
    updateCropButtonVisibility();

    document.getElementById('cropGpxFiles')?.addEventListener('click', function() {
        const result = cropAllGpxFiles(lineManager.getStartLine(), lineManager.getFinishLine(), map);
        
        if (!result.success) {
            alert(result.message);
            return;
        }
        
        // Build message
        let message = `Successfully cropped ${result.croppedCount} GPX file(s) into ${result.lapsCreated} lap segments.`;
        
        if (result.filesWithoutIntersections.length > 0) {
            message += `\n\n${result.filesWithoutIntersections.length} file(s) were hidden because they don't intersect with the defined lines:\n`;
            message += result.filesWithoutIntersections.map(name => `• ${name}`).join('\n');
        }
        
        message += '\n\nUse "Undo Crop" to restore original files.';
        alert(message);
        
        refreshUI();
        updateCropButtonVisibility();
    });

    document.getElementById('undoCrop')?.addEventListener('click', function() {
        if (undoCrop(map)) {
            alert('Successfully restored original GPX files.');
            refreshUI();
            updateCropButtonVisibility();
        } else {
            alert('No backup available to restore.');
        }
    });
}

/**
 * Update crop/undo button visibility
 */
function updateCropButtonVisibility() {
    const cropBtn = document.getElementById('cropGpxFiles');
    const undoBtn = document.getElementById('undoCrop');
    
    if (hasBackup()) {
        cropBtn?.classList.add('hidden');
        undoBtn?.classList.remove('hidden');
    } else {
        cropBtn?.classList.remove('hidden');
        undoBtn?.classList.add('hidden');
    }
}

/**
 * Setup file list handlers
 */
function setupFileListHandlers() {
    document.getElementById('toggleFileList')?.addEventListener('click', toggleFileListPanel);
    updateFileListToggleLabel();
    
    document.getElementById('closeFileList')?.addEventListener('click', function() {
        const fileList = document.getElementById('gpxFileList');
        fileList?.classList.add('hidden');
        updateFileListToggleLabel();
    });
    
    // Make functions globally available for onclick handlers
    window.handleShowInfo = (fileId, lapNumber) => {
        showFileInfo(fileId, lapNumber, lineManager.getStartLine(), lineManager.getFinishLine());
    };
    
    window.handleSetBaseline = (fileId, trackIndex, lapNumber) => {
        setBaselineSelection(fileId, trackIndex, lapNumber);
        refreshUI();
    };
    
    window.handleToggleFile = (fileId) => {
        toggleGpxFileVisibility(fileId, map);
        isPlaybackChartDirty = true;
        refreshUI();
        updatePlaybackMarkerVisibility(playbackLayer);
        if (isPlaybackChartDirty) renderPlaybackChart();
    };
    
    window.handleRemoveFile = (fileId) => {
        removeGpxFile(fileId, map);
        // BUG-025: drop markers for removed file (file is gone from gpxFiles, so updatePlaybackMarkerVisibility removes them)
        updatePlaybackMarkerVisibility(playbackLayer);
        playbackState.tracks = playbackState.tracks.filter(track => track.fileId !== fileId);
        isPlaybackChartDirty = true;
        refreshUI();
        if (isPlaybackChartDirty) renderPlaybackChart();
    };
    
    window.toggleFileGroup = toggleFileGroup;
}

/**
 * Setup help window handlers
 */
function setupHelpHandlers() {
    document.getElementById('toggleHelp')?.addEventListener('click', function() {
        const help = document.getElementById('helpControls');
        if (!help) return;

        const isHidden = help.classList.toggle('hidden');
        this.textContent = isHidden ? 'Show Help' : 'Hide Help';
    });

    document.getElementById('closeHelp')?.addEventListener('click', function() {
        document.getElementById('helpControls')?.classList.add('hidden');
        const toggleButton = document.getElementById('toggleHelp');
        if (toggleButton) toggleButton.textContent = 'Show Help';
    });
}

/**
 * Setup playback event handlers
 */
function setupPlaybackHandlers() {
    window.handleStartPlayback = startPlayback;

    document.getElementById('togglePlayback')?.addEventListener('click', function() {
        const controls = document.getElementById('playbackControls');
        if (!controls) return;

        const isHidden = controls.classList.toggle('hidden');
        this.textContent = 'Playback';
    });
    
    document.getElementById('playPauseBtn')?.addEventListener('click', function() {
        if (!playbackState.isPlaying) {
            startPlayback();
        } else if (playbackState.isPaused) {
            resumePlayback();
        } else {
            pausePlayback();
        }
    });

    document.getElementById('stopBtn')?.addEventListener('click', stopPlayback);
    
    document.getElementById('closePlayback')?.addEventListener('click', function() {
        stopPlayback();
        document.getElementById('playbackControls')?.classList.add('hidden');
        const toggleButton = document.getElementById('togglePlayback');
        if (toggleButton) toggleButton.textContent = 'Playback';
    });

    document.getElementById('playbackSpeed')?.addEventListener('change', function() {
        const newSpeed = parseFloat(this.value);
        
        if (playbackState.isPlaying && !playbackState.isPaused) {
            const now = Date.now();
            playbackState.tracks.forEach(track => {
                if (track.startTime && track.trackStartTime) {
                    const currentRealElapsed = ((now - track.startTime) - track.pausedTime) * playbackState.speed;
                    track.startTime = now - (currentRealElapsed / newSpeed) - track.pausedTime;
                }
            });
        }
        
        playbackState.speed = newSpeed;
    });

    document.getElementById('smoothInterpolation')?.addEventListener('change', function() {
        playbackState.smoothInterpolation = this.checked;
        
        // When enabling smooth interpolation during playback, don't reset positions
        // Let it naturally transition to smooth mode at the next point advancement
        // When disabling smooth interpolation, clear the interpolation data immediately
        if (!this.checked && playbackState.tracks) {
            playbackState.tracks.forEach(track => {
                track.currentPosition = null;
                track.targetPosition = null;
                track.interpolationProgress = 0;
            });
        }
        // When enabling smooth mode, don't touch the positions - they'll be set up
        // naturally when the next point is reached in the animation loop
    });

    document.getElementById('followLocation')?.addEventListener('change', function() {
        playbackState.followLocation = this.checked;
    });

    document.getElementById('progressSlider')?.addEventListener('input', function() {
        if (playbackState.tracks.length > 0) {
            seekToPosition(parseFloat(this.value));
            refreshPlaybackMarkers(playbackLayer);
            updatePlaybackProgress();
            renderPlaybackChart();
        }
    });
}

/**
 * Setup analysis event handlers
 */
function setupAnalysisHandlers() {
    document.getElementById('analyzeTracks')?.addEventListener('click', function() {
        updateTrackAnalysis();
    });

    const chartContainer = document.getElementById('analysisChart');
    if (chartContainer && typeof ResizeObserver !== 'undefined') {
        const chartResizeObserver = new ResizeObserver(() => resizeAnalysisChart());
        chartResizeObserver.observe(chartContainer);
    }

    document.getElementById('closeAnalysis')?.addEventListener('click', hideAnalysisPanel);
}

/**
 * Resize and redraw the analysis chart at the container's native resolution
 */
function resizeAnalysisChart() {
    const canvas = document.getElementById('differenceChart');
    const chartContainer = document.getElementById('analysisChart');
    if (!canvas || !chartContainer || !currentAnalysisChart) return;

    const width = Math.max(400, Math.floor(chartContainer.clientWidth - 24));
    const height = Math.max(200, Math.round(width / 2));
    if (canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    currentAnalysisChart = drawAnalysisChart(currentAnalysisChart.analysisResult, canvas);

    if (playbackState.tracks.length > 0) {
        renderPlaybackChart();
    } else {
        isPlaybackChartDirty = false;
    }
}

/**
 * Recalculate and render the track analysis
 */
function updateTrackAnalysis(isExplicit = true) {
    if (isUpdatingAnalysis) return;
    isUpdatingAnalysis = true;

    try {
        const result = calculateTrackAnalysis(lineManager.getStartLine(), lineManager.getFinishLine());

        if (!result.success) {
            if (isExplicit) {
                showAnalysisError(result.message);
            } else {
                showAnalysisInlineError(result.message);
            }
            isUpdatingAnalysis = false;
            return;
        }

        // BUG-022: store the matched/default baseline, but keep the stored selection
        // when an explicitly selected baseline is hidden or removed.
        const baseline = result.baseline;
        if (baseline.baselineFound || !baseline.baselineRequested) {
            const baselineLapNumber = baseline.lapNumber ?? null;
            setBaselineSelection(
                baseline.fileId,
                baseline.trackIndex,
                baselineLapNumber
            );
        }
        refreshUI();

        showAnalysisPanel();
        updateAnalysisInfo(result);
        if (baseline.baselineRequested && !baseline.baselineFound) {
            // Shown after updateAnalysisInfo so the notice is not cleared
            showAnalysisInlineError('Baseline unavailable');
        }

        const canvas = document.getElementById('differenceChart');
        if (canvas) {
            currentAnalysisChart = drawAnalysisChart(result, canvas);

            // Add click handler for seeking
            if (!canvas.hasClickListener) {
                canvas.addEventListener('click', function(e) {
                    const distance = handleChartClick(e, currentAnalysisChart);
                    if (distance !== null) {
                        seekPlaybackToDistance(distance);
                        refreshPlaybackMarkers(playbackLayer);
                        updatePlaybackProgress();
                        renderPlaybackChart();
                    }
                });
                canvas.hasClickListener = true;
                canvas.style.cursor = 'pointer';
            }
        }

        updateAnalysisStats(result);

        if (currentAnalysisChart) {
            if (playbackState.tracks.length > 0) {
                renderPlaybackChart();
            } else {
                isPlaybackChartDirty = false;
            }
        }
    } catch (err) {
        showAnalysisError(`Analysis failed: ${err.message}`);
    } finally {
        isUpdatingAnalysis = false;
    }
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardHandlers() {
    document.addEventListener('keydown', function(e) {
        // Ignore shortcuts while a modal dialog is open
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
            return;
        }
        
        // Cancel line drawing with Escape
        if (e.key === 'Escape' && lineManager.isDrawing()) {
            lineManager.resetDrawing();
            updateLineDrawingUI();
            return;
        }
        
        // Ignore playback shortcuts while interacting with form controls or editable content
        const targetTag = e.target?.tagName;
        if (e.target?.isContentEditable ||
            targetTag === 'INPUT' || targetTag === 'TEXTAREA' ||
            targetTag === 'SELECT' || targetTag === 'BUTTON') {
            return;
        }
        
        // Playback shortcuts (only when not drawing)
        if (!lineManager.isDrawing()) {
            if (e.key === ' ') { // Spacebar for play/pause
                e.preventDefault();
                if (!playbackState.isPlaying) {
                    startPlayback();
                } else if (playbackState.isPaused) {
                    resumePlayback();
                } else {
                    pausePlayback();
                }
            } else if (e.key === 'Enter') { // Enter for stop
                e.preventDefault();
                stopPlayback();
            }
        }
    });
}

/**
 * Start playback
 */
function startPlayback() {
    const { tracks, maxPoints } = prepareTracksForPlayback(
        lineManager.getStartLine(), 
        lineManager.getFinishLine()
    );
    
    if (tracks.length === 0) {
        alert('No visible tracks available for playback. Please load and show some GPX files first.');
        return;
    }
    
    // The dropdown is the source of truth (browsers may restore its value on reload)
    const speedSelect = document.getElementById('playbackSpeed');
    const selectedSpeed = parseFloat(speedSelect?.value);
    if (selectedSpeed > 0) playbackState.speed = selectedSpeed;
    
    playbackState.tracks = tracks;
    playbackState.maxPoints = maxPoints;
    playbackState.isPlaying = true;
    playbackState.isPaused = false;
    playbackState.lastUpdateTime = Date.now();
    isPlaybackChartDirty = true;
    startPlaybackMetrics(tracks);
    const smoothInterpolation = document.getElementById('smoothInterpolation');
    if (smoothInterpolation) smoothInterpolation.disabled = true;
    
    showPlaybackControls();
    updateTrackCountInfo(getPlaybackStatusMessage(lineManager.getStartLine(), lineManager.getFinishLine()));
    updatePlaybackControls('playing');
    
    animatePlayback();
}

/**
 * Pause playback
 */
function pausePlayback() {
    playbackState.isPaused = true;
    playbackState.pauseStartTime = Date.now();
    
    if (playbackState.animationId) {
        cancelAnimationFrame(playbackState.animationId);
        playbackState.animationId = null;
    }
    
    updatePlaybackControls('paused');
}

/**
 * Resume playback
 */
function resumePlayback() {
    const allComplete = playbackState.tracks.every(track => track.isComplete);
    
    if (allComplete) {
        stopPlayback();
        startPlayback();
        return;
    }
    
    if (playbackState.pauseStartTime > 0) {
        const pauseDuration = Date.now() - playbackState.pauseStartTime;
        playbackState.tracks.forEach(track => {
            track.pausedTime += pauseDuration;
        });
        playbackState.pauseStartTime = 0;
    }
    
    playbackState.isPaused = false;
    playbackState.lastUpdateTime = Date.now();
    updatePlaybackControls('playing');
    
    animatePlayback();
}

/**
 * Stop playback
 */
function stopPlayback() {
    reportPlaybackMetrics();
    playbackState.isPlaying = false;
    playbackState.isPaused = false;
    const smoothInterpolation = document.getElementById('smoothInterpolation');
    if (smoothInterpolation) smoothInterpolation.disabled = false;
    
    if (playbackState.animationId) {
        cancelAnimationFrame(playbackState.animationId);
        playbackState.animationId = null;
    }
    
    playbackState.tracks.forEach(track => {
        if (track.marker) {
            playbackLayer.removeLayer(track.marker);
            track.marker = null;
        }
    });
    
    resetPlaybackState();
    renderPlaybackChart();
    updatePlaybackControls('stopped');
    updatePlaybackProgress();

    const progressFill = document.getElementById('progressFill');
    const progressSlider = document.getElementById('progressSlider');
    const progressText = document.getElementById('progressText');
    if (progressFill) progressFill.style.width = '0%';
    if (progressSlider) progressSlider.value = 0;
    if (progressText) progressText.textContent = '0 / 0 points';
}

/**
 * BUG-024: find the last point whose timestamp is <= targetTime.
 * Advances multiple points per frame so high-speed playback keeps pace.
 */
function advanceToTime(track, targetTime) {
    let targetIndex = track.currentPointIndex;
    for (let i = track.currentPointIndex + 1; i <= track.endIndex; i++) {
        const point = track.points[i];
        const pointTime = point?.time ? Date.parse(point.time) : NaN;
        if (!Number.isFinite(pointTime)) {
            continue;
        }
        if (pointTime > targetTime) {
            break;
        }
        targetIndex = i;
    }
    return targetIndex;
}

/**
 * Animate playback (main animation loop)
 */
function animatePlayback() {
    if (!playbackState.isPlaying || playbackState.isPaused) return;
    
    const frameStart = performance.now();
    const now = Date.now();
    const deltaTime = now - playbackState.lastUpdateTime;
    
    // Update tracks based on realtime timestamps
    let hasActiveMarkers = false;
    let hasVisibleTrackMoved = false;
    
    const markerStart = performance.now();
    playbackState.tracks.forEach(track => {
        const file = gpxFiles.get(track.fileId);
        const isTrackVisible = file && file.visible;
        const previousPointIndex = track.currentPointIndex;
        const previousUsingInterpolatedStart = track.usingInterpolatedStart;
        
        if (!track.isComplete && track.currentPointIndex <= track.endIndex) {
            const currentPoint = track.points[track.currentPointIndex];
            const nextPoint = track.points[track.currentPointIndex + 1];
            const currentPointTime = currentPoint?.time ? Date.parse(currentPoint.time) : NaN;
            const nextPointTime = nextPoint?.time ? Date.parse(nextPoint.time) : NaN;
            
            // Check if it's time to advance to the next point
            let shouldAdvance = false;
            
            if (track.startTime === null) {
                // First point - initialize timing and position
                track.startTime = now;
                track.fallbackElapsed = 0;
                
                const position = updateTrackPosition(track);
                createTrackPlaybackMarker(track, position.lat, position.lng, playbackLayer);
                
                track.trackStartTime = Number.isFinite(currentPointTime) ? currentPointTime : null;
                if (isTrackVisible) hasActiveMarkers = true;
            } else if (track.usingInterpolatedStart &&
                       Number.isFinite(track.trackStartTime) &&
                       Number.isFinite(currentPointTime)) {
                // When using interpolated start, add a small delay before moving to first GPS point
                const interpolatedDelay = 500; // 0.5 second delay at start line
                const realElapsed = ((now - track.startTime) - track.pausedTime) * playbackState.speed;
                
                shouldAdvance = realElapsed >= interpolatedDelay;
                track.fallbackElapsed = 0;
                if (!shouldAdvance && isTrackVisible) hasActiveMarkers = true;
            } else if (!nextPoint) {
                // The final point has been displayed; no next point is needed to complete playback.
                track.isComplete = true;
            } else if (Number.isFinite(track.trackStartTime) &&
                       Number.isFinite(currentPointTime) &&
                       Number.isFinite(nextPointTime)) {
                // Both points have usable timestamps, so retain the GPX timing.
                const trackElapsed = nextPointTime - track.trackStartTime;
                const realElapsed = ((now - track.startTime) - track.pausedTime) * playbackState.speed;
                shouldAdvance = realElapsed >= trackElapsed;
                track.fallbackElapsed = 0;
                if (!shouldAdvance && isTrackVisible) hasActiveMarkers = true;
            } else {
                // Missing/invalid timestamps use a per-track accumulator across animation frames.
                const interval = 1000 / playbackState.speed;
                track.fallbackElapsed = (track.fallbackElapsed || 0) + Math.max(0, deltaTime);
                shouldAdvance = track.fallbackElapsed >= interval;
                if (isTrackVisible) hasActiveMarkers = true;
            }
            
            if (shouldAdvance && track.startTime !== null) {
                track.fallbackElapsed = 0;
                if (track.usingInterpolatedStart) {
                    track.usingInterpolatedStart = false;
                    // The hold at the interpolated start is not part of the GPX timeline
                    track.startTime = now;
                    track.pausedTime = 0;
                } else {
                    // BUG-024: advance to the last point whose timestamp <= realElapsed
                    const realElapsed = ((now - track.startTime) - track.pausedTime) * playbackState.speed;
                    const targetTime = track.trackStartTime !== null ? track.trackStartTime + realElapsed : null;
                    if (targetTime !== null) {
                        track.currentPointIndex = Math.min(advanceToTime(track, targetTime), track.endIndex);
                    } else {
                        track.currentPointIndex++;
                    }
                }
                
                if (isTrackVisible) hasActiveMarkers = true;
                
                // Mark track as complete if we've reached the end
                if (track.currentPointIndex > track.endIndex) {
                    track.isComplete = true;
                }
            } else if (isTrackVisible && !track.isComplete) {
                hasActiveMarkers = true;
            }
            
            // Update marker position
            const position = updateTrackPosition(track);
            
            if (position && isTrackVisible) {
                createTrackPlaybackMarker(track, position.lat, position.lng, playbackLayer);
            }
        }

        const trackMoved = track.currentPointIndex !== previousPointIndex ||
            track.usingInterpolatedStart !== previousUsingInterpolatedStart;
        if (isTrackVisible && trackMoved) {
            hasVisibleTrackMoved = true;
        }
    });
    if (playbackMetrics) playbackMetrics.markerTime += performance.now() - markerStart;
    
    const progressStart = performance.now();
    updatePlaybackProgress();
    if (playbackMetrics) playbackMetrics.progressTime += performance.now() - progressStart;
    const mapStart = performance.now();
    updateMapViewForPlayback(map);
    if (playbackMetrics) playbackMetrics.mapTime += performance.now() - mapStart;
    
    if (currentAnalysisChart && (hasVisibleTrackMoved || isPlaybackChartDirty)) {
        const chartStart = performance.now();
        drawPlaybackMarkers(currentAnalysisChart);
        isPlaybackChartDirty = false;
        if (playbackMetrics) playbackMetrics.chartTime += performance.now() - chartStart;
    }
    
    // Check if all tracks are complete
    if (!hasActiveMarkers) {
        const hasVisibleTracks = playbackState.tracks.some(track => {
            const file = gpxFiles.get(track.fileId);
            return file && file.visible;
        });
        
        if (!hasVisibleTracks) {
            console.log('No visible tracks - stopping playback');
        } else {
            console.log('All visible tracks completed - stopping playback');
        }
        stopPlayback();
        return;
    }
    
    playbackState.lastUpdateTime = now;
    if (playbackMetrics) {
        playbackMetrics.frames++;
        playbackMetrics.frameTime += performance.now() - frameStart;
    }
    playbackState.animationId = requestAnimationFrame(animatePlayback);
}

/**
 * Refresh all UI elements
 */
function refreshUI() {
    const baseline = getBaselineSelection();
    
    updateFileList({
        onShowInfo: window.handleShowInfo,
        onSetBaseline: window.handleSetBaseline,
        onToggleFile: window.handleToggleFile,
        onRemoveFile: window.handleRemoveFile
    }, baseline.fileId, baseline.lapNumber);
    
    if (!hasFittedInitialTrackBounds) fitVisibleTracks();

    if (!isUpdatingAnalysis && !document.getElementById('analysisControls')?.classList.contains('hidden')) {
        updateTrackAnalysis(false);
    }
}
