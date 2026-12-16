using Microsoft.AspNetCore.Components;
using TrBlazeUI.Primitives.Utilities;

namespace TrBlazeUI.Components.Utilities;

/// <summary>
/// Moves the focus into a pop-up that has just opened, so the Tab key reaches its buttons.
/// </summary>
internal static class PanelFocus
{
    /// <summary>
    /// Focuses the panel without scrolling the page.
    /// </summary>
    /// <remarks>
    /// The pop-up may be closed, or its page left, before the browser answers. There is then nothing
    /// to focus, and the failed call must not end the session.
    /// </remarks>
    /// <param name="aPanel">The pop-up's outer element.</param>
    /// <returns>A task that completes when the browser has answered.</returns>
    public static async Task MoveToAsync(ElementReference aPanel)
    {
        try
        {
            await aPanel.FocusAsync(preventScroll: true).ConfigureAwait(false);
        }
        catch (Exception vException) when (JSTeardown.IsTeardownFault(vException) || vException is InvalidOperationException)
        {
            // The panel is no longer on the page.
        }
    }
}
