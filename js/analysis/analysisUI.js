/**
 * Analysis UI
 * Manages the analysis panel and statistics display
 */

import { setAnalysisVisible, setAnalysisChart, setAnalysisResult } from '../state.js';
import { calculateTrackDistance } from '../utils/geometry.js';
import { formatDistance, formatDuration, calculateTrackDuration, escapeHtml } from '../utils/formatters.js';

/**
 * Show analysis panel
 */
export function showAnalysisPanel() {
    const controls = document.getElementById('analysisControls');
    if (controls) {
        controls.classList.remove('hidden');
        setAnalysisVisible(true);
    }
}

/**
 * Hide analysis panel
 */
export function hideAnalysisPanel() {
    const controls = document.getElementById('analysisControls');
    if (controls) {
        controls.classList.add('hidden');
        setAnalysisVisible(false);
        setAnalysisChart(null);
        setAnalysisResult(null);
    }
}

/**
 * Update analysis info text
 * @param {Object} analysisResult - Analysis result
 */
export function updateAnalysisInfo(analysisResult) {
    const analysisInfo = document.getElementById('analysisInfo');
    if (analysisInfo) {
        analysisInfo.classList.remove('analysis-error');
        analysisInfo.textContent =
            `Baseline: ${analysisResult.baseline.fileName} | Comparing ${analysisResult.comparisons.length} track(s) | Click graph to seek playback`;
    }
}

/**
 * Show an analysis error as an inline message instead of a blocking dialog
 * @param {string} message - Error message
 */
export function showAnalysisInlineError(message) {
    const analysisInfo = document.getElementById('analysisInfo');
    if (analysisInfo) {
        analysisInfo.classList.add('analysis-error');
        analysisInfo.textContent = message;
    }
}

/**
 * Update analysis statistics display
 * @param {Object} analysisResult - Analysis result
 */
export function updateAnalysisStats(analysisResult) {
    const statsContainer = document.getElementById('analysisStats');
    if (!statsContainer) return;

    const legendContainer = document.getElementById('analysisLegend');
    if (legendContainer) {
        let legendHtml = `
            <div class="analysis-legend-item">
                <span class="analysis-legend-color" style="background-color: ${analysisResult.baseline.color};"></span>
                <span>Baseline: ${escapeHtml(analysisResult.baseline.fileName)} (<span class="analysis-legend-delta">0.0s</span>)</span>
            </div>
        `;

        analysisResult.comparisons.forEach(comparison => {
            const finalDifference = comparison.stats?.finalDifference ?? 0;
            const finalDifferenceText = `${finalDifference >= 0 ? '+' : ''}${finalDifference.toFixed(1)}s`;
            legendHtml += `
                <div class="analysis-legend-item">
                    <span class="analysis-legend-color" style="background-color: ${comparison.color};"></span>
                    <span>${escapeHtml(comparison.fileName)} (<span class="analysis-legend-delta" data-file-id="${comparison.fileId}" data-track-index="${comparison.trackIndex}" data-lap-number="${comparison.lapNumber ?? ''}">${finalDifferenceText}</span>)</span>
                </div>
            `;
        });

        legendContainer.innerHTML = legendHtml;
    }
    const statsPanel = statsContainer.closest('.analysis-stats');
    if (statsPanel && analysisResult?.baseline?.color) {
        statsPanel.style.setProperty(
            'border-left',
            `4px solid ${analysisResult.baseline.color}`,
            'important'
        );
    }
    
    // Calculate baseline statistics
    const baselineDistance = calculateTrackDistance(analysisResult.baseline.points);
    const baselineDuration = calculateTrackDuration(analysisResult.baseline.points);
    
    let statsHtml = `
        <div style="margin-bottom: 15px; padding: 10px; background-color: #f8f9fa; border-radius: 5px;">
            <strong>Baseline:</strong> ${escapeHtml(analysisResult.baseline.fileName)}<br>
            <strong>Distance:</strong> ${formatDistance(baselineDistance)}<br>
            <strong>Duration:</strong> ${formatDuration(baselineDuration)}
        </div>
    `;
    
    // Add comparison track statistics
    analysisResult.comparisons.forEach((comparison) => {
        const stats = comparison.stats;
        if (stats) {
            const comparisonDistance = calculateTrackDistance(comparison.points);
            const comparisonDuration = calculateTrackDuration(comparison.points);
            const distanceDiff = comparisonDistance - baselineDistance;
            const durationDiff = comparisonDuration && baselineDuration ? 
                                comparisonDuration - baselineDuration : null;
            
            statsHtml += `
                <div style="margin-bottom: 15px; padding: 10px; border-left: 4px solid ${comparison.color}; background-color: #f8f9fa;">
                    <div style="color: ${comparison.color}; font-weight: bold; margin-bottom: 5px;">${escapeHtml(comparison.fileName)}:</div>
                    <strong>Distance:</strong> ${formatDistance(comparisonDistance)}`;
            
            if (Math.abs(distanceDiff) > 0.001) {
                statsHtml += ` (${distanceDiff >= 0 ? '+' : ''}${formatDistance(Math.abs(distanceDiff))})`;
            }
            
            statsHtml += `<br><strong>Duration:</strong> ${formatDuration(comparisonDuration)}`;
            
            if (durationDiff !== null) {
                const durationDiffSeconds = durationDiff / 1000;
                statsHtml += ` (${durationDiffSeconds >= 0 ? '+' : ''}${durationDiffSeconds.toFixed(1)}s)`;
            }
            
            statsHtml += `<br>
                    <strong>Time Analysis:</strong><br>
                    &nbsp;&nbsp;Average: ${stats.average >= 0 ? '+' : ''}${stats.average.toFixed(1)}s<br>
                    &nbsp;&nbsp;Final: ${stats.finalDifference >= 0 ? '+' : ''}${stats.finalDifference.toFixed(1)}s<br>
                    &nbsp;&nbsp;Range: ${stats.minimum.toFixed(1)}s to ${stats.maximum.toFixed(1)}s
                </div>
            `;
        }
    });
    
    statsContainer.innerHTML = statsHtml;
}

/**
 * Show analysis error message
 * @param {string} message - Error message
 */
export function showAnalysisError(message) {
    alert(message);
}
