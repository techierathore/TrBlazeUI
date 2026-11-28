// Hand-written since Chatur TR-030: the icon data is generated into Data/heroicons.tsv (see generate-icon-data.js),
// an embedded resource read once, instead of a dictionary initialiser in this file.

namespace TrBlazeUI.Icons.Heroicons.Data;

/// <summary>
/// Icon variant for Heroicons.
/// </summary>
public enum HeroIconVariant
{
    /// <summary>Outline variant (24x24, stroke-based)</summary>
    Outline,

    /// <summary>Solid variant (24x24, filled)</summary>
    Solid,

    /// <summary>Mini variant (20x20, filled)</summary>
    Mini,

    /// <summary>Micro variant (16x16, filled)</summary>
    Micro
}

/// <summary>
/// Provides access to Heroicons SVG data.
/// Contains 1288 total icons across 4 variants.
/// </summary>
public static class HeroIconData
{
    /// <summary>
    /// Every variant's table, read once from the embedded <c>Data/heroicons.tsv</c>
    /// (variant, name, SVG body). Declared first: the variant fields below read it.
    /// </summary>
    private static readonly Dictionary<string, Dictionary<string, string>> Variants = ReadVariants();

    /// <summary>
    /// The table a variant gets when the data file has no row for it.
    /// </summary>
    private static readonly Dictionary<string, string> EmptyVariant = new(StringComparer.OrdinalIgnoreCase);

    private static readonly IReadOnlyDictionary<string, string> OutlineIcons = Variants.GetValueOrDefault("outline") ?? EmptyVariant;

    private static readonly IReadOnlyDictionary<string, string> SolidIcons = Variants.GetValueOrDefault("solid") ?? EmptyVariant;

    private static readonly IReadOnlyDictionary<string, string> MiniIcons = Variants.GetValueOrDefault("mini") ?? EmptyVariant;

    private static readonly IReadOnlyDictionary<string, string> MicroIcons = Variants.GetValueOrDefault("micro") ?? EmptyVariant;

    /// <summary>
    /// Retrieves the SVG content for the specified icon name and variant.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <param name="variant">The icon variant.</param>
    /// <returns>The SVG path data for the icon, or null if not found.</returns>
    public static string? GetIcon(string name, HeroIconVariant variant)
    {
        var dictionary = variant switch
        {
            HeroIconVariant.Outline => OutlineIcons,
            HeroIconVariant.Solid => SolidIcons,
            HeroIconVariant.Mini => MiniIcons,
            HeroIconVariant.Micro => MicroIcons,
            _ => OutlineIcons
        };

        return dictionary.TryGetValue(name, out var svg) ? svg : null;
    }

    /// <summary>
    /// Gets all available icon names for a specific variant.
    /// </summary>
    /// <param name="variant">The icon variant.</param>
    /// <returns>An enumerable collection of icon names.</returns>
    public static IEnumerable<string> GetAvailableIcons(HeroIconVariant variant)
    {
        return variant switch
        {
            HeroIconVariant.Outline => OutlineIcons.Keys,
            HeroIconVariant.Solid => SolidIcons.Keys,
            HeroIconVariant.Mini => MiniIcons.Keys,
            HeroIconVariant.Micro => MicroIcons.Keys,
            _ => OutlineIcons.Keys
        };
    }

    /// <summary>
    /// Checks if an icon with the specified name exists in the given variant.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <param name="variant">The icon variant.</param>
    /// <returns>True if the icon exists, false otherwise.</returns>
    public static bool IconExists(string name, HeroIconVariant variant)
    {
        return variant switch
        {
            HeroIconVariant.Outline => OutlineIcons.ContainsKey(name),
            HeroIconVariant.Solid => SolidIcons.ContainsKey(name),
            HeroIconVariant.Mini => MiniIcons.ContainsKey(name),
            HeroIconVariant.Micro => MicroIcons.ContainsKey(name),
            _ => OutlineIcons.ContainsKey(name)
        };
    }

    /// <summary>
    /// Gets the total number of available icons across all variants.
    /// </summary>
    public static int TotalIconCount => OutlineIcons.Count + SolidIcons.Count + MiniIcons.Count + MicroIcons.Count;

    /// <summary>
    /// Gets the number of outline icons.
    /// </summary>
    public static int OutlineIconCount => OutlineIcons.Count;

    /// <summary>
    /// Gets the number of solid icons.
    /// </summary>
    public static int SolidIconCount => SolidIcons.Count;

    /// <summary>
    /// Gets the number of mini icons.
    /// </summary>
    public static int MiniIconCount => MiniIcons.Count;

    /// <summary>
    /// Gets the number of micro icons.
    /// </summary>
    public static int MicroIconCount => MicroIcons.Count;

    /// <summary>
    /// Reads <c>Data/heroicons.tsv</c> into one case-insensitive table per variant, in file order.
    /// </summary>
    /// <returns>The tables keyed by variant name (outline, solid, mini, micro).</returns>
    private static Dictionary<string, Dictionary<string, string>> ReadVariants()
    {
        var vVariants = new Dictionary<string, Dictionary<string, string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var vCells in IconDataFile.ReadRows("TrBlazeUI.Icons.Heroicons.Data.heroicons.tsv", 3))
        {
            if (!vVariants.TryGetValue(vCells[0], out var vTable))
            {
                vTable = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
                vVariants[vCells[0]] = vTable;
            }

            vTable[vCells[1]] = vCells[2];
        }

        return vVariants;
    }
}
