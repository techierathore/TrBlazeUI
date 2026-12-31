/**
 * File Upload JavaScript interop module.
 * Handles drag-and-drop file transfers to Blazor's InputFile component.
 */

// Blazor's resize request can stay pending on an unsupported codec. Decode explicitly
// so an image error rejects, and never send the original file over the circuit.
export async function preview(input, index, name) {
    const file = input?.files[index];
    if (!file || file.name !== name) return null;
    try {
        const bitmap = await createImageBitmap(file);
        try {
            const scale = Math.min(1, 200 / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            // Stream the thumbnail so even detailed PNGs fit through a Server circuit.
            return await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
        } finally {
            bitmap.close();
        }
    } catch {
        return null;
    }
}

/**
 * Initializes the drop zone for file uploads.
 * @param {HTMLElement} dropZoneElement - The drop zone container element.
 * @param {HTMLInputElement} inputFileElement - The InputFile element.
 * @returns {Object} Cleanup object with dispose method.
 */
export function initializeDropZone(dropZoneElement, inputFileElement) {
    if (!dropZoneElement || !inputFileElement) {
        console.warn('FileUpload: Missing dropZone or inputFile element');
        return { dispose: () => {} };
    }

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.dataTransfer?.files?.length > 0) {
            // Transfer files to the InputFile element
            inputFileElement.files = e.dataTransfer.files;

            // Dispatch change event to trigger Blazor's InputFile handler
            const event = new Event('change', { bubbles: true });
            inputFileElement.dispatchEvent(event);
        }
    };

    // Add event listeners
    dropZoneElement.addEventListener('dragover', handleDragOver);
    dropZoneElement.addEventListener('drop', handleDrop);

    // Return cleanup object
    return {
        dispose: () => {
            dropZoneElement.removeEventListener('dragover', handleDragOver);
            dropZoneElement.removeEventListener('drop', handleDrop);
        }
    };
}
