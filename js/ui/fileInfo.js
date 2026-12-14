/**
 * File Information Modal
 * Displays detailed information about GPX files and laps
 */

import { gpxFiles } from '../state.js';
import { calculateTrackDistance } from '../utils/geometry.js';
import { formatDistance, formatDuration, calculateTrackDuration, escapeHtml } from '../utils/formatters.js';
import { getTrackSegments } from '../utils/trackSegments.js';

/**
 * Show information modal for a GPX file or lap
 * @param {number} fileId - File ID
 * @param {number|null} lapNumber - Lap number (null for entire file)
 * @param {Object} startLine - Start line object
 * @param {Object} finishLine - Finish line object
 */
export function showFileInfo(fileId, lapNumber, startLine, finishLine) {
    const file = gpxFiles.get(fileId);
    if (!file) {
        alert('File not found');
        return;
    }
    
    let trackData;
    let displayName;
    
    if (lapNumber !== null) {
        // Check if this is a standalone lap file
        const lapMatch = file.fileName.match(/^(.+?) \((?:Track (\d+), )?Lap (\d+)\)(.*)$/);
        if (lapMatch) {
            // Use all data from lap file
            const allPoints = [];
            file.data.tracks.forEach(track => {
                for (const point of track.points) allPoints.push(point);
            });
            trackData = { points: allPoints };
            displayName = file.fileName;
        } else {
            // Find the requested lap across all tracks
            for (const track of file.data.tracks) {
                if (!track || !track.points || track.points.length === 0) continue;
                const laps = getTrackSegments(track, startLine, finishLine);
                const lap = laps.find(l => l.lapNumber === lapNumber);
                if (lap && lap.points.length > 1) {
                    trackData = { points: lap.points };
                    displayName = `${file.fileName} - Lap ${lapNumber}`;
                    break;
                }
            }
        }
    } else {
        // Use all tracks from the file
        const allPoints = [];
        file.data.tracks.forEach(track => {
            for (const point of track.points) allPoints.push(point);
        });
        trackData = { points: allPoints };
        displayName = file.fileName;
    }
    
    if (!trackData || !trackData.points.length) {
        alert('No track data available');
        return;
    }
    
    // Calculate statistics
    const distance = calculateTrackDistance(trackData.points);
    const duration = calculateTrackDuration(trackData.points);
    const pointCount = trackData.points.length;
    
    const startTime = trackData.points[0].time ? 
        new Date(trackData.points[0].time).toLocaleString() : 'N/A';
    const endTime = trackData.points[trackData.points.length - 1].time ? 
        new Date(trackData.points[trackData.points.length - 1].time).toLocaleString() : 'N/A';
    
    // Calculate elevation info
    const elevationData = trackData.points
        .filter(p => p.elevation !== null)
        .map(p => p.elevation);
    
    let elevationInfo = '';
    if (elevationData.length > 0) {
        const minElevation = elevationData.reduce((min, e) => Math.min(min, e), Infinity);
        const maxElevation = elevationData.reduce((max, e) => Math.max(max, e), -Infinity);
        const elevationGain = maxElevation - minElevation;
        elevationInfo = `
            <p><strong>Elevation:</strong> ${minElevation.toFixed(0)}m - ${maxElevation.toFixed(0)}m (${elevationGain.toFixed(0)}m gain)</p>
        `;
    }
    
    const infoContent = `
        <div style="max-width: 400px;">
            <h3>${escapeHtml(displayName)}</h3>
            <p><strong>Distance:</strong> ${formatDistance(distance)}</p>
            <p><strong>Duration:</strong> ${formatDuration(duration)}</p>
            <p><strong>Points:</strong> ${pointCount}</p>
            <p><strong>Start Time:</strong> ${startTime}</p>
            <p><strong>End Time:</strong> ${endTime}</p>
            ${elevationInfo}
            <p><strong>Tracks:</strong> ${file.data.tracks.length}</p>
            <p><strong>Routes:</strong> ${file.data.routes.length}</p>
            <p><strong>Waypoints:</strong> ${file.data.waypoints.length}</p>
        </div>
    `;
    
    // Create modal
    createModal(infoContent, displayName);
}

const modalStack = [];

/**
 * Create and display a modal dialog
 * @param {string} content - HTML content for the modal
 * @param {string} title - Accessible title for the modal
 */
function createModal(content, title) {
    const previousFocus = document.activeElement;
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.tabIndex = -1;
    modalContent.setAttribute('role', 'dialog');
    modalContent.setAttribute('aria-modal', 'true');
    modalContent.setAttribute('aria-label', title || 'File information');
    modalContent.style.cssText = `
        background: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        max-width: 90%;
        max-height: 90%;
        overflow: auto;
    `;
    modalContent.innerHTML = content;

    const footer = document.createElement('div');
    footer.style.cssText = 'text-align: right; margin-top: 20px;';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = 'Close';
    closeButton.style.cssText = 'padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;';
    footer.appendChild(closeButton);
    modalContent.appendChild(footer);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    let closed = false;

    const closeModal = () => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', handleKeyDown);
        const index = modalStack.indexOf(modal);
        if (index !== -1) {
            modalStack.splice(index, 1);
        }
        modal.remove();
        if (previousFocus && typeof previousFocus.focus === 'function' &&
            (typeof document.contains !== 'function' || document.contains(previousFocus))) {
            previousFocus.focus();
        }
    };

    const handleKeyDown = (event) => {
        if (modalStack[modalStack.length - 1] !== modal) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
            return;
        }

        if (event.key !== 'Tab') return;

        const focusable = Array.from(modalContent.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ));
        if (focusable.length === 0) {
            event.preventDefault();
            modalContent.focus();
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!modalContent.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    modalStack.push(modal);
    document.addEventListener('keydown', handleKeyDown);
    closeButton.addEventListener('click', closeModal);

    // Click outside to close
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    closeButton.focus();
}
