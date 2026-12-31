/**
 * Keyboard navigation helper for primitives
 * Prevents default scroll behavior for navigation keys
 */

// Both the observer and listener belong to the group node, not the document.
export function setupRadioGroup(aGroup) {
    if (!aGroup) return;
    const vItems = () => Array.from(aGroup.querySelectorAll('button[role="radio"]'))
        .filter(aItem => aItem.closest('[role="radiogroup"]') === aGroup);
    const vSyncTabStop = () => {
        const vRadios = vItems();
        const vStop = vRadios.find(aItem => aItem.matches(':enabled[aria-checked="true"]'))
            ?? vRadios.find(aItem => aItem.matches(':enabled'));
        for (const vItem of vRadios) vItem.tabIndex = vItem === vStop ? 0 : -1;
    };
    vSyncTabStop();
    new MutationObserver(vSyncTabStop).observe(aGroup, {
        subtree: true, childList: true, attributeFilter: ['disabled', 'aria-checked']
    });

    aGroup.addEventListener('keydown', aEvent => {
        // Native button activation already supplies one click for Enter and Space.
        if (aEvent.defaultPrevented || aEvent.altKey || aEvent.ctrlKey || aEvent.metaKey) return;
        const vStep = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[aEvent.key];
        if (!vStep) return;
        const vEnabled = vItems().filter(aItem => aItem.matches(':enabled'));
        const vIndex = vEnabled.indexOf(aEvent.target);
        if (vIndex < 0) return;
        aEvent.preventDefault();
        const vNext = vEnabled[(vIndex + vStep + vEnabled.length) % vEnabled.length];
        vNext.focus();
        vNext.click();
    });
}

export function setupKeyboardNav(element, dotNetRef) {
    if (!element) return { dispose: () => {} };

    const handleKeyDown = (e) => {
        // Prevent default scroll behavior for navigation keys
        if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
            e.preventDefault();
        }
    };

    element.addEventListener('keydown', handleKeyDown);

    // Return cleanup function
    return {
        dispose: () => {
            element.removeEventListener('keydown', handleKeyDown);
        }
    };
}

/**
 * Gets menu items in DOM order within a container.
 * Includes menuitem, menuitemcheckbox, and menuitemradio roles.
 * An item inside a submenu list (a nested role="menu") belongs to that list, not to this one
 * (Chatur TR-020), so only items whose nearest menu is the container count.
 * @param {HTMLElement} container - The menu container element
 * @returns {HTMLElement[]} Array of menu item elements in DOM order
 */
function getMenuItemsInDomOrder(container) {
    if (!container) return [];
    const menu = container.closest('[role="menu"]') || container;
    return Array.from(container.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'))
        .filter(item => item.parentElement && item.parentElement.closest('[role="menu"]') === menu);
}

/**
 * Gets enabled (not disabled) menu items in DOM order.
 * @param {HTMLElement} container - The menu container element
 * @returns {HTMLElement[]} Array of enabled menu item elements in DOM order
 */
function getEnabledMenuItems(container) {
    return getMenuItemsInDomOrder(container).filter(item =>
        item.getAttribute('aria-disabled') !== 'true'
    );
}

/**
 * Navigates to the next menu item in DOM order.
 * @param {HTMLElement} container - The menu container element
 * @param {boolean} loop - Whether to loop from last to first
 * @returns {HTMLElement|null} The focused element, or null if none
 */
export function navigateNext(container, loop = true) {
    const items = getEnabledMenuItems(container);
    if (items.length === 0) return null;

    const currentIndex = items.findIndex(item => item === document.activeElement);
    let nextIndex;

    if (currentIndex === -1) {
        nextIndex = 0;
    } else if (currentIndex === items.length - 1) {
        nextIndex = loop ? 0 : currentIndex;
    } else {
        nextIndex = currentIndex + 1;
    }

    items[nextIndex]?.focus();
    return items[nextIndex] || null;
}

/**
 * Navigates to the previous menu item in DOM order.
 * @param {HTMLElement} container - The menu container element
 * @param {boolean} loop - Whether to loop from first to last
 * @returns {HTMLElement|null} The focused element, or null if none
 */
export function navigatePrevious(container, loop = true) {
    const items = getEnabledMenuItems(container);
    if (items.length === 0) return null;

    const currentIndex = items.findIndex(item => item === document.activeElement);
    let prevIndex;

    if (currentIndex === -1) {
        prevIndex = items.length - 1;
    } else if (currentIndex === 0) {
        prevIndex = loop ? items.length - 1 : 0;
    } else {
        prevIndex = currentIndex - 1;
    }

    items[prevIndex]?.focus();
    return items[prevIndex] || null;
}

/**
 * Navigates to the first menu item.
 * @param {HTMLElement} container - The menu container element
 * @returns {HTMLElement|null} The focused element, or null if none
 */
export function navigateFirst(container) {
    const items = getEnabledMenuItems(container);
    if (items.length === 0) return null;

    items[0]?.focus();
    return items[0] || null;
}

/**
 * Navigates to the last menu item.
 * @param {HTMLElement} container - The menu container element
 * @returns {HTMLElement|null} The focused element, or null if none
 */
export function navigateLast(container) {
    const items = getEnabledMenuItems(container);
    if (items.length === 0) return null;

    const lastIndex = items.length - 1;
    items[lastIndex]?.focus();
    return items[lastIndex] || null;
}
