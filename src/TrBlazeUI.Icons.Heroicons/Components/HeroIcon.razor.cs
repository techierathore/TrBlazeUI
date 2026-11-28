using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Logging;
using TrBlazeUI.Icons.Heroicons.Data;

namespace TrBlazeUI.Icons.Heroicons.Components;

/// <summary>
/// A Blazor component for rendering Heroicons SVG icons.
/// Supports 4 variants: Outline (24x24), Solid (24x24), Mini (20x20), and Micro (16x16).
/// </summary>
public partial class HeroIcon : ComponentBase
{
    /// <summary>
    /// The name of the icon to render (case-insensitive).
    /// Example: "camera", "home", "user"
    /// </summary>
    [Parameter, EditorRequired]
    public string Name { get; set; } = string.Empty;

    /// <summary>
    /// The icon variant to render.
    /// Default is Outline (24x24, stroke-based).
    /// </summary>
    [Parameter]
    public HeroIconVariant Variant { get; set; } = HeroIconVariant.Outline;

    /// <summary>
    /// The size of the icon in pixels.
    /// If not specified, uses the default size for the variant:
    /// - Outline: 24px
    /// - Solid: 24px
    /// - Mini: 20px
    /// - Micro: 16px
    /// </summary>
    [Parameter]
    public int? Size { get; set; }

    /// <summary>
    /// The color of the icon. Supports CSS color values.
    /// Default is "currentColor" (inherits from parent).
    /// Examples: "red", "#FF0000", "var(--primary)", "rgb(255, 0, 0)"
    /// </summary>
    [Parameter]
    public string Color { get; set; } = "currentColor";

    /// <summary>
    /// The stroke width for outline icons.
    /// Only applies to Outline variant. Ignored for Solid, Mini, and Micro.
    /// Default is 1.5 (Heroicons design standard for outline).
    /// </summary>
    [Parameter]
    public double? StrokeWidth { get; set; }

    /// <summary>
    /// Additional CSS classes to apply to the icon.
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
    /// Additional HTML attributes to apply to the SVG element.
    /// </summary>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    /// <summary>
    /// The SVG content for the icon.
    /// Retrieved from HeroIconData based on Name and Variant.
    /// Removes hardcoded stroke and fill attributes to allow the Color parameter to take effect.
    /// </summary>
    private string? SvgContent
    {
        get
        {
            var vRaw = HeroIconData.GetIcon(Name, Variant);
            if (vRaw == null)
            {
                return null;
            }

            var vKey = $"{Variant}:{Name}";
            lock (CacheLock)
            {
                if (StrippedBodies.TryGetValue(vKey, out var vCached))
                {
                    return vCached;
                }
            }

            // Remove stroke="..." and fill="..." so the outer SVG's attributes (Color) take effect.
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
    /// The computed size based on variant or user-specified size.
    /// </summary>
    private int ComputedSize
    {
        get
        {
            if (Size.HasValue)
            {
                return Size.Value;
            }

            return Variant switch
            {
                HeroIconVariant.Mini => 20,
                HeroIconVariant.Micro => 16,
                _ => 24  // Outline and Solid default to 24
            };
        }
    }

    /// <summary>
    /// The computed stroke width for outline icons.
    /// </summary>
    private double ComputedStrokeWidth => StrokeWidth ?? 1.5;

    /// <summary>
    /// The viewBox for the icon based on variant.
    /// </summary>
    private string ViewBox => Variant switch
    {
        HeroIconVariant.Mini => "0 0 20 20",
        HeroIconVariant.Micro => "0 0 16 16",
        _ => "0 0 24 24"  // Outline and Solid use 24x24 viewBox
    };

    /// <summary>
    /// Whether to apply stroke attributes (only for Outline variant).
    /// </summary>
    private bool IsOutline => Variant == HeroIconVariant.Outline;

    /// <summary>
    /// The fill attribute value based on variant.
    /// </summary>
    private string Fill => IsOutline ? "none" : Color;

    /// <summary>
    /// The stroke attribute value (only for Outline variant).
    /// </summary>
    private string? Stroke => IsOutline ? Color : null;

    /// <summary>
    /// The combined CSS class string.
    /// </summary>
    private string CssClass => string.IsNullOrEmpty(Class) ? string.Empty : Class;

    /// <summary>
    /// Icon name/variant pairs that have already produced an unknown-name warning, so each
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
    /// </summary>
    private static readonly Action<ILogger, string, string, Exception?> LogUnknownIconName =
        LoggerMessage.Define<string, string>(
            LogLevel.Warning,
            new EventId(1, "TrBlazeUIUnknownIconName"),
            "TrBlazeUI HeroIcon: unknown icon name '{IconName}' (variant {Variant}). An empty placeholder is rendered instead. " +
            "Check the Heroicons icon id.");

    [Inject]
    private ILogger<HeroIcon> Logger { get; set; } = default!;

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
        if (SvgContent == null && TryMarkWarned($"{Name}|{Variant}"))
        {
            LogUnknownIconName(Logger, Name, Variant.ToString(), null);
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
