using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Logging;
using TrBlazeUI.Icons.Lucide.Data;

namespace TrBlazeUI.Icons.Lucide.Components;

/// <summary>
/// Renders a Lucide icon as an inline SVG.
/// Provides a React-style API for easy integration with Blazor applications.
/// </summary>
public partial class LucideIcon : ComponentBase
{
    /// <summary>
    /// The name of the icon to render (e.g., "camera", "home", "user").
    /// Names are case-insensitive. Lucide's deprecated and alternate spellings
    /// (e.g. "check-circle", "alert-triangle") are accepted too and resolve to the
    /// canonical icon they were renamed to.
    /// </summary>
    [Parameter, EditorRequired]
    public string Name { get; set; } = string.Empty;

    /// <summary>
    /// Size of the icon in pixels. Default: 24.
    /// </summary>
    [Parameter]
    public int Size { get; set; } = 24;

    /// <summary>
    /// Color of the icon. Default: "currentColor" (inherits from parent).
    /// Accepts any valid CSS color value (hex, rgb, named colors, CSS variables, etc.).
    /// </summary>
    [Parameter]
    public string Color { get; set; } = "currentColor";

    /// <summary>
    /// Stroke width of the icon paths. Default: 2.0.
    /// Lucide icons are designed with a 2px stroke width.
    /// </summary>
    [Parameter]
    public double StrokeWidth { get; set; } = 2.0;

    /// <summary>
    /// Fill color of the icon. Default: "none" (no fill, stroke only).
    /// Set to "currentColor" to inherit from parent, or any valid CSS color value.
    /// </summary>
    [Parameter]
    public string Fill { get; set; } = "none";

    /// <summary>
    /// Additional CSS classes to apply to the SVG element.
    /// </summary>
    [Parameter]
    public string? Class { get; set; }

    /// <summary>
    /// ARIA label for accessibility (screen readers).
    /// When provided, the icon is exposed as an image with this accessible name
    /// (role="img" + aria-label). When omitted, the icon is treated as decorative
    /// and hidden from assistive technology (aria-hidden="true").
    /// </summary>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Additional SVG attributes (captured unmatched parameters).
    /// Allows passing any valid SVG attribute like data-*, style, etc.
    /// </summary>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    /// <summary>
    /// Gets the SVG content for the icon from the LucideIconData dictionary, which also
    /// resolves Lucide's deprecated and alternate names through its alias table.
    /// Returns null if the icon is not found.
    /// Removes hardcoded stroke and fill attributes to allow parameters to take effect.
    /// </summary>
    private string? SvgContent
    {
        get
        {
            var vRaw = LucideIconData.GetIcon(Name);
            if (vRaw == null)
            {
                return null;
            }

            var vKey = Name;
            lock (CacheLock)
            {
                if (StrippedBodies.TryGetValue(vKey, out var vCached))
                {
                    return vCached;
                }
            }

            // Remove stroke="..." and fill="..." so the outer SVG's stroke (Color) and fill (Fill) take effect.
            // Plain string code, not Regex: see IconDataFile (Chatur TR-030).
            var vContent = vRaw;
            vContent = IconDataFile.RemoveAttribute(vContent, "stroke");
            vContent = IconDataFile.RemoveAttribute(vContent, "fill");

            lock (CacheLock)
            {
                StrippedBodies[vKey] = vContent;
            }

            return vContent;
        }
    }

    /// <summary>
    /// Builds the CSS class string for the SVG element.
    /// Combines the base "lucide-icon" class with any custom classes.
    /// </summary>
    private string CssClass
    {
        get
        {
            var classes = new List<string> { "lucide-icon" };

            if (!string.IsNullOrWhiteSpace(Class))
            {
                classes.Add(Class);
            }

            return string.Join(" ", classes);
        }
    }

    /// <summary>
    /// Icon names that have already produced an unknown-name warning, so each
    /// bad id is logged once per application rather than once per render.
    /// </summary>
    private static readonly HashSet<string> WarnedUnknownNames = new(StringComparer.Ordinal);

    /// <summary>
    /// Stripped SVG bodies by icon name (and variant), so the attribute removal runs once per
    /// icon rather than on every render. Guarded by <see cref="CacheLock"/>.
    /// </summary>
    private static readonly Dictionary<string, string> StrippedBodies = new(StringComparer.OrdinalIgnoreCase);

    /// <summary>
    /// The lock for <see cref="StrippedBodies"/> and <see cref="WarnedUnknownNames"/>.
    /// </summary>
    private static readonly object CacheLock = new();


    /// <summary>
    /// Cached LoggerMessage delegate for the unknown-icon-name warning (CA1848).
    /// The second argument carries a ready-formatted " Did you mean '...'?" hint, or an
    /// empty string when nothing close enough was found - a blank placeholder is invisible
    /// on screen, so the name of the icon that was meant is the only usable diagnostic.
    /// </summary>
    private static readonly Action<ILogger, string, string, Exception?> LogUnknownIconName =
        LoggerMessage.Define<string, string>(
            LogLevel.Warning,
            new EventId(1, "TrBlazeUIUnknownIconName"),
            "TrBlazeUI LucideIcon: unknown icon name '{IconName}'. An empty placeholder is rendered instead. " +
            "Check the Lucide icon id.{Suggestion}");

    [Inject]
    private ILogger<LucideIcon> Logger { get; set; } = default!;

    /// <summary>
    /// The role attribute for the SVG: "img" when an accessible name is supplied, otherwise none.
    /// </summary>
    private string? IconRole => string.IsNullOrEmpty(AriaLabel) ? null : "img";

    /// <summary>
    /// aria-hidden="true" when the icon is decorative (no accessible name supplied).
    /// </summary>
    private string? AriaHiddenValue => string.IsNullOrEmpty(AriaLabel) ? "true" : null;

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        if (SvgContent == null && TryMarkWarned(Name))
        {
            var suggestion = LucideIconData.FindSimilarIcon(Name);
            var hint = suggestion == null ? string.Empty : $" Did you mean '{suggestion}'?";

            LogUnknownIconName(Logger, Name, hint, null);
        }
    }

    /// <summary>
    /// Records that an unknown name has been reported.
    /// </summary>
    /// <param name="aName">The unknown icon name.</param>
    /// <returns>True the first time a name is seen, so it is logged once per application.</returns>
    private static bool TryMarkWarned(string aName)
    {
        lock (CacheLock)
        {
            return WarnedUnknownNames.Add(aName);
        }
    }
}
