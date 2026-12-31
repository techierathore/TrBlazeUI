namespace TrBlazeUI.Components.CodeEditor;

/// <summary>The debugger state shown beside a source line.</summary>
public enum EditorLineMarkerKind
{
    /// <summary>A bound breakpoint, shown as a filled circle.</summary>
    Breakpoint,

    /// <summary>A breakpoint not yet bound to code, shown as an open circle.</summary>
    Unbound,

    /// <summary>The current execution position, shown as an arrow.</summary>
    Stopped
}
