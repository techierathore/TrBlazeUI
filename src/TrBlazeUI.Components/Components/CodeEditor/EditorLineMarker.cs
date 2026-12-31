namespace TrBlazeUI.Components.CodeEditor;

/// <summary>A debugger annotation in the line-number gutter.</summary>
/// <param name="Line">One-based logical line. Lines outside the document are ignored.</param>
/// <param name="Kind">The symbol to display.</param>
/// <param name="Tooltip">Plain text for the tooltip and accessible name. Defaults to the state name.</param>
public sealed record EditorLineMarker(int Line, EditorLineMarkerKind Kind, string? Tooltip = null)
{
    internal string Description => !string.IsNullOrWhiteSpace(Tooltip) ? Tooltip : Kind switch
    {
        EditorLineMarkerKind.Unbound => "Not bound",
        EditorLineMarkerKind.Stopped => "Stopped here",
        _ => "Breakpoint"
    };
}
