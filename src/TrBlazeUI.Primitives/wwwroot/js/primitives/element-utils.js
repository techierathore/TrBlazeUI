import { pageZoom, sizeToAnchor } from './positioning.js';
import { triggerAutofocus } from './portal.js';

/**
 * Element utilities for common DOM operations
 * Provides reusable functions to replace eval() calls
 */

/**
 * Shows an element by setting opacity and pointer-events.
 * Used as fallback when positioning setup fails.
 * @param {string} elementId - The ID of the element to show
 */
export function showElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.opacity = '1';
        element.style.pointerEvents = 'auto';
    }
}

/**
 * Places a floating element near its anchor and shows it. The fallback FloatingPortal
 * uses when the positioning library fails (Sevak TR-041): before it, a failed computePosition left
 * the list parked at -9999px, so the user saw nothing happen. Returns the coordinates applied so
 * the component can keep them across re-renders.
 * @param {HTMLElement} anchor - The element the floating content belongs to
 * @param {HTMLElement} floating - The floating content
 * @param {number} offset - Gap in pixels between the two
 * @param {boolean} allowAnchorOverlap - Rescue a panel that cannot fit above or below
 * @param {boolean} matchAnchorWidth - Size the panel before measuring it
 * @param {boolean} minAnchorWidth - Allow growth to fit content up to the viewport
 * @returns {{x: number, y: number, minWidth?: number, maxWidth?: number}|null} The applied bounds
 */
export function placeUnderAnchor(anchor, floating, offset = 4, allowAnchorOverlap = false, matchAnchorWidth = false, minAnchorWidth = false) {
    if (!anchor || !floating || !document.body.contains(anchor) || !document.body.contains(floating)) {
        return null;
    }
    const rect = anchor.getBoundingClientRect();
    // The rect is in screen pixels; left/top are CSS pixels, which a zoomed page scales (TR-023).
    const zoom = pageZoom();
    floating.style.position = 'fixed';
    const bounds = sizeToAnchor(floating, rect.width / zoom, zoom, 8, matchAnchorWidth, minAnchorWidth);
    const maxX = (window.innerWidth - floating.getBoundingClientRect().width) / zoom - 8;
    const maxY = window.innerHeight / zoom - floating.offsetHeight - 8;
    const below = rect.bottom / zoom + offset;
    const above = rect.top / zoom - offset - floating.offsetHeight;
    const x = Math.max(0, Math.min(rect.left / zoom, maxX));
    const y = !allowAnchorOverlap || below <= maxY ? below : above >= 8 ? above : Math.max(0, maxY);
    floating.style.left = `${x}px`;
    floating.style.top = `${y}px`;
    floating.style.visibility = 'visible';
    floating.style.opacity = '1';
    floating.style.pointerEvents = 'auto';
    floating.dataset.placementEngine = 'fallback';
    triggerAutofocus(floating);
    return { x, y, ...bounds };
}

/**
 * Scrolls an element into view with configurable options.
 * @param {string} elementId - The ID of the element to scroll into view
 * @param {string} block - The block alignment ('nearest', 'start', 'center', 'end')
 * @param {string} behavior - The scroll behavior ('instant', 'smooth', 'auto')
 */
export function scrollIntoView(elementId, block = 'nearest', behavior = 'instant') {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            block: block,
            behavior: behavior
        });
    }
}

/**
 * Focuses an element by its ID.
 * @param {string} elementId - The ID of the element to focus
 */
export function focusElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.focus();
    }
}
