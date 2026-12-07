// Positioning service using Floating UI
// CDN: https://cdn.jsdelivr.net/npm/@floating-ui/dom@1.5.3/+esm

let floatingUI = null;
let stylesInjected = false;

/**
 * Injects required CSS for positioning primitives.
 * This ensures the library works without requiring manual CSS imports.
 */
function injectRequiredStyles() {
    if (stylesInjected) return;

    const css = `
        /* TrBlazeUI Primitives - Auto-injected positioning styles */
        [data-positioned="false"] {
            position: absolute !important;
            top: -9999px !important;
            left: -9999px !important;
            opacity: 0 !important;
            pointer-events: none !important;
            z-index: 50;
        }
    `;

    const style = document.createElement('style');
    style.setAttribute('data-trblazeui-primitives', 'positioning');
    style.textContent = css;
    document.head.appendChild(style);
    stylesInjected = true;
}

// Store cleanup functions with unique IDs to avoid passing functions through JS interop
const cleanupRegistry = new Map();
let cleanupIdCounter = 0;

/**
 * Lazy loads Floating UI from preloaded global or CDN with fallback
 */
async function loadFloatingUI() {
    if (floatingUI) return floatingUI;

    // Check for preloaded global first (from App.razor script)
    if (window.FloatingUIDOM) {
        floatingUI = window.FloatingUIDOM;
        return floatingUI;
    }

    try {
        // Try CDN first
        floatingUI = await import('https://cdn.jsdelivr.net/npm/@floating-ui/dom@1.5.3/+esm');
        return floatingUI;
    } catch (cdnError) {
        console.warn('Failed to load Floating UI from CDN, trying local fallback:', cdnError);

        try {
            // Try unpkg as alternative CDN
            floatingUI = await import('https://unpkg.com/@floating-ui/dom@1.5.3/+esm');
            return floatingUI;
        } catch (fallbackError) {
            console.error('Failed to load Floating UI from all sources:', fallbackError);
            throw new Error('Floating UI library could not be loaded. Please check network connection or bundle the library locally.');
        }
    }
}

/**
 * Checks if an element is ready for positioning (exists in DOM and is valid).
 * @param {HTMLElement} element - Element to check
 * @returns {boolean} True if element is ready
 */
export function isElementReady(element) {
    return element &&
           element instanceof Element &&
           document.body.contains(element);
}

/**
 * Waits for an element to be ready in the DOM.
 * @param {string} elementId - ID of the element to wait for
 * @param {number} maxWaitMs - Maximum time to wait in milliseconds
 * @param {number} intervalMs - Check interval in milliseconds
 * @returns {Promise<boolean>} True if element found, false otherwise
 */
export async function waitForElement(elementId, maxWaitMs = 100, intervalMs = 10) {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitMs) {
        const element = document.getElementById(elementId);
        if (element && document.body.contains(element)) {
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    return false;
}

/**
 * Tells how many screen pixels one CSS pixel of `left`/`top` covers for content placed in the body.
 * It is 1 unless the page is zoomed with CSS `zoom` (a desktop host's own zoom keys): then
 * getBoundingClientRect answers in screen pixels while the coordinates written back are zoomed
 * again, so every floating list landed that much further right and down (TR-023). Measured with a
 * probe rather than read from a property, so an engine that does not scale the rects answers 1.
 * @returns {number} The factor
 */
export function pageZoom() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:100px;top:0;width:0;height:0;margin:0;padding:0;border:0;visibility:hidden';
    document.body.appendChild(probe);
    const zoom = probe.getBoundingClientRect().left / 100;
    probe.remove();
    return zoom > 0 && Math.abs(zoom - 1) > 0.001 ? zoom : 1;
}

/**
 * A Floating UI platform for a zoomed page that does all its sums in screen pixels. The stock one
 * mixes screen pixels (rects) with CSS pixels (offsetWidth).
 * @param {Object} lib - Floating UI
 * @param {number} zoom - The page's zoom factor
 * @returns {Object} The platform
 */
function zoomedPlatform(lib, zoom) {
    // Where the floating element's coordinates start, in screen pixels from the viewport.
    const origin = (floating, strategy) => {
        if (strategy === 'fixed') return { x: 0, y: 0 };
        const parent = floating.offsetParent;
        if (!parent || parent === document.body || parent === document.documentElement) {
            return { x: -window.scrollX, y: -window.scrollY };
        }
        const rect = parent.getBoundingClientRect();
        return {
            x: rect.left + (parent.clientLeft - parent.scrollLeft) * zoom,
            y: rect.top + (parent.clientTop - parent.scrollTop) * zoom
        };
    };
    const dimensions = element => ({ width: element.offsetWidth * zoom, height: element.offsetHeight * zoom });
    let from = { x: 0, y: 0 };

    return {
        ...lib.platform,
        getElementRects: ({ reference, floating, strategy }) => {
            from = origin(floating, strategy);
            const rect = reference.getBoundingClientRect();
            return {
                reference: { x: rect.left - from.x, y: rect.top - from.y, width: rect.width, height: rect.height },
                floating: { x: 0, y: 0, ...dimensions(floating) }
            };
        },
        getDimensions: dimensions,
        getClippingRect: () => ({ x: 0, y: 0, width: window.innerWidth, height: window.innerHeight }),
        convertOffsetParentRelativeRectToViewportRelativeRect: ({ rect }) =>
            ({ ...rect, x: rect.x + from.x, y: rect.y + from.y }),
        getOffsetParent: () => window,
        getScale: () => ({ x: 1, y: 1 })
    };
}

/**
 * Computes the optimal position for a floating element.
 * @param {HTMLElement} reference - Reference element
 * @param {HTMLElement} floating - Floating element to position
 * @param {Object} options - Positioning options
 * @returns {Promise<Object>} Position result with x, y, placement
 */
export async function computePosition(reference, floating, options = {}) {
    // Inject required CSS on first use
    injectRequiredStyles();

    // Validate elements before proceeding
    if (!isElementReady(reference)) {
        throw new Error('Reference element is not ready or not in DOM');
    }
    if (!isElementReady(floating)) {
        throw new Error('Floating element is not ready or not in DOM');
    }

    try {
        const lib = await loadFloatingUI();

    const {
        placement = 'bottom',
        offset: offsetValue = 8,
        flip = true,
        shift = true,
        padding = 8,
        strategy = 'absolute',
        matchReferenceWidth = false,
        minReferenceWidth = false
    } = options;

    const zoom = pageZoom();
    const gap = padding * zoom;

    const middleware = [
        lib.offset(offsetValue * zoom)
    ];

    if (flip) {
        middleware.push(lib.flip({ padding: gap }));
    }

    if (shift) {
        middleware.push(lib.shift({ padding: gap }));
    }

    // Add arrow middleware if arrow element provided
    if (options.arrow) {
        middleware.push(lib.arrow({ element: options.arrow }));
    }

    // Add size middleware to match floating element width to reference element
    if (matchReferenceWidth) {
        middleware.push(lib.size({
            apply({ rects, elements }) {
                Object.assign(elements.floating.style, {
                    width: `${rects.reference.width / zoom}px`,
                    minWidth: `${rects.reference.width / zoom}px`,
                    maxWidth: `${rects.reference.width / zoom}px`
                });
            }
        }));
    } else if (minReferenceWidth) {
        // At least as wide as the reference, wider when the content needs it, never wider than the
        // window (Chatur TR-026: a Select's long options wrapped inside a list held to its button).
        middleware.push(lib.size({
            padding: gap,
            apply({ rects, elements }) {
                Object.assign(elements.floating.style, {
                    width: '',
                    minWidth: `${rects.reference.width / zoom}px`,
                    maxWidth: zoom === 1
                        ? `calc(100vw - ${2 * padding}px)`
                        : `${window.innerWidth / zoom - 2 * padding}px`
                });
            }
        }));
    }

    const result = await lib.computePosition(reference, floating, {
        placement,
        middleware,
        strategy,
        ...(zoom === 1 ? {} : { platform: zoomedPlatform(lib, zoom) })
    });

        return {
            x: result.x / zoom,
            y: result.y / zoom,
            placement: result.placement,
            transformOrigin: getTransformOrigin(result.placement),
            strategy: result.strategy || strategy
        };
    } catch (error) {
        console.error('Failed to compute position:', error);
        throw error;  // Re-throw for caller to handle
    }
}

/**
 * Applies computed position to a floating element.
 * @param {HTMLElement} floating - The floating element
 * @param {Object} position - Position result from computePosition
 * @param {boolean} makeVisible - Whether to make the element visible after positioning
 */
export function applyPosition(floating, position, makeVisible = false) {
    if (!floating || !position) return;

    // Apply all positioning styles atomically to prevent flash
    // Use higher z-index for fixed positioning (nested dropdowns) to ensure they appear above parent popovers
    const zIndex = position.strategy === 'fixed' ? '9999' : '50';
    Object.assign(floating.style, {
        position: position.strategy || 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: zIndex,
        transformOrigin: position.transformOrigin || ''
    });

    // If makeVisible is true, show the element after positioning
    // Set all visibility-related properties to ensure the element is fully visible
    if (makeVisible) {
        // Use requestAnimationFrame to ensure position is applied before visibility
        requestAnimationFrame(() => {
            // Use setProperty with 'important' to override any CSS animations/transitions
            floating.style.setProperty('visibility', 'visible', 'important');
            floating.style.setProperty('opacity', '1', 'important');
            floating.style.setProperty('pointer-events', 'auto', 'important');
            // Also ensure position is not being reset by CSS
            floating.style.setProperty('top', floating.style.top, 'important');
            floating.style.setProperty('left', floating.style.left, 'important');

            // Dispatch event to signal element is now visible and positioned
            floating.dispatchEvent(new CustomEvent('trblazeui:visible', { bubbles: true }));
        });
    }
}

/**
 * Sets up auto-update for dynamic positioning.
 * @param {HTMLElement} reference - Reference element
 * @param {HTMLElement} floating - Floating element
 * @param {Object} options - Positioning options
 * @returns {Object} Disposable object with id and apply() method for cleanup
 */
export async function autoUpdate(reference, floating, options = {}) {
    try {
        const lib = await loadFloatingUI();

    const update = async () => {
        const position = await computePosition(reference, floating, options);
        applyPosition(floating, position);
    };

    // Initial position
    await update();

        // Set up auto-update - this returns a cleanup function
        const cleanupFunc = lib.autoUpdate(reference, floating, update);

        // Store cleanup function in registry with unique ID
        const id = cleanupIdCounter++;
        cleanupRegistry.set(id, cleanupFunc);

        // Return disposable object with ID (no functions in the object)
        return {
            _cleanupId: id,
            apply: function() {
                const cleanup = cleanupRegistry.get(this._cleanupId);
                if (cleanup) {
                    cleanup();
                    cleanupRegistry.delete(this._cleanupId);
                }
            }
        };
    } catch (error) {
        console.error('Failed to set up auto-update:', error);
        throw error;  // Re-throw for caller to handle
    }
}

/**
 * Gets the transform-origin based on placement for animations.
 * @param {string} placement - The placement value
 * @returns {string} CSS transform-origin value
 */
function getTransformOrigin(placement) {
    const placements = {
        'top': 'bottom center',
        'top-start': 'bottom left',
        'top-end': 'bottom right',
        'bottom': 'top center',
        'bottom-start': 'top left',
        'bottom-end': 'top right',
        'left': 'center right',
        'left-start': 'top right',
        'left-end': 'bottom right',
        'right': 'center left',
        'right-start': 'top left',
        'right-end': 'bottom left'
    };

    return placements[placement] || 'center';
}

/**
 * Sets up positioning using element IDs. Waits for elements to appear in DOM before positioning.
 * This decouples C# timing from portal rendering - JS handles all waiting.
 * @param {string} referenceId - ID of the reference (trigger) element
 * @param {string} floatingId - ID of the floating (content) element
 * @param {Object} options - Positioning options (placement, offset, flip, shift, padding, strategy, maxWaitMs)
 * @returns {Promise<Object>} Disposable object with cleanup method, or no-op if elements not found
 */
export async function setupPositioningById(referenceId, floatingId, options = {}) {
    const maxWaitMs = options.maxWaitMs || 200;

    // Wait for both elements to appear in DOM
    const [refReady, floatReady] = await Promise.all([
        waitForElement(referenceId, maxWaitMs),
        waitForElement(floatingId, maxWaitMs)
    ]);

    if (!refReady || !floatReady) {
        console.warn(`setupPositioningById: Elements not found within ${maxWaitMs}ms - ref: ${refReady}, float: ${floatReady}`);
        return {
            _cleanupId: -1,
            apply: function() {}
        };
    }

    const reference = document.getElementById(referenceId);
    const floating = document.getElementById(floatingId);

    // Use existing autoUpdate logic
    return await autoUpdate(reference, floating, options);
}

/**
 * Focuses an element by ID, waiting for it to appear in DOM if necessary.
 * @param {string} elementId - ID of the element to focus
 * @param {number} maxWaitMs - Maximum time to wait in milliseconds
 * @returns {Promise<boolean>} True if focus succeeded, false otherwise
 */
export async function focusById(elementId, maxWaitMs = 200) {
    const ready = await waitForElement(elementId, maxWaitMs);
    if (!ready) {
        return false;
    }

    const element = document.getElementById(elementId);
    if (element) {
        try {
            element.focus();
            return true;
        } catch (e) {
            console.warn(`focusById: Could not focus element ${elementId}:`, e);
            return false;
        }
    }
    return false;
}
