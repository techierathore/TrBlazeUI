// Delegate to the group so a length or separator change needs no new listeners.
// Nothing outside the group retains it when Blazor removes the component.
export function attach(aGroup) {
    if (!aGroup) return;
    aGroup.addEventListener('beforeinput', aEvent => {
        if (aEvent.target.parentElement === aGroup && aEvent.data && !/^\p{Nd}$/u.test(aEvent.data)) {
            aEvent.preventDefault();
        }
    });
    aGroup.addEventListener('input', aEvent => {
        // Advance synchronously, before the next keystroke, even on Blazor Server.
        if (/^\p{Nd}$/u.test(aEvent.target.value)) move(aEvent, 1);
    });
    aGroup.addEventListener('keydown', aEvent => {
        if (aEvent.key === 'ArrowRight') move(aEvent, 1);
        if (aEvent.key === 'ArrowLeft' || (aEvent.key === 'Backspace' && !aEvent.target.value)) {
            move(aEvent, -1);
        }
    });
}

function move(aEvent, aStep) {
    const vBoxes = aEvent.currentTarget.querySelectorAll(':scope > input');
    const vIndex = Array.prototype.indexOf.call(vBoxes, aEvent.target);
    if (vIndex < 0) return;
    const vNext = vBoxes[vIndex + aStep];
    if (!vNext) return;
    if (aEvent.type === 'keydown') aEvent.preventDefault();
    vNext.focus();
    vNext.select();
}
