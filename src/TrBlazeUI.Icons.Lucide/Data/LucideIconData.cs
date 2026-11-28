// Hand-written since Chatur TR-030: the icon data is generated into Data/lucide-icons.tsv and Data/lucide-aliases.tsv (see GenerateIconData.ps1),
// an embedded resource read once, instead of a dictionary initialiser in this file.

namespace TrBlazeUI.Icons.Lucide.Data;

/// <summary>
/// Provides access to Lucide icon SVG data.
/// Contains 1665 icons from the Lucide icon set, plus 212 deprecated and
/// alternate names that resolve to one of them.
/// </summary>
public static class LucideIconData
{
    private static readonly IReadOnlyDictionary<string, string> Icons = IconDataFile.ReadMap("TrBlazeUI.Icons.Lucide.Data.lucide-icons.tsv");

    /// <summary>
    /// Maps the deprecated and alternate Lucide icon names to the canonical icon each
    /// one resolves to (for example "check-circle" to "circle-check-big"). Generated from
    /// the "aliases" section of lucide.json; every value is guaranteed to be a key of
    /// <see cref="Icons"/>, so a lookup through this map never dangles.
    /// </summary>
    private static readonly Dictionary<string, string> Aliases = IconDataFile.ReadMap("TrBlazeUI.Icons.Lucide.Data.lucide-aliases.tsv");

    /// <summary>
    /// Index of canonical icon names keyed by their hyphen-separated words sorted
    /// alphabetically, used to suggest a real icon for an unrecognised name whose words
    /// match one in a different order. Built on first use, which for a healthy app is never.
    /// </summary>
    private static readonly Lazy<Dictionary<string, string>> WordKeyIndex =
        new(BuildWordKeyIndex);

    /// <summary>
    /// Resolves an icon name to its canonical form, following the alias table when the name
    /// is one of the deprecated or alternate spellings.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <returns>The canonical icon name, or null when the name matches no icon and no alias.</returns>
    public static string? ResolveName(string name)
    {
        if (Icons.ContainsKey(name))
        {
            return name;
        }

        return Aliases.TryGetValue(name, out var canonical) ? canonical : null;
    }

    /// <summary>
    /// Retrieves the SVG content for the specified icon name. Deprecated and alternate
    /// spellings resolve through the alias table to their canonical icon, so names such as
    /// "check-circle" or "alert-triangle" render the icon they were renamed to instead of
    /// silently rendering nothing.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <returns>The SVG path data for the icon, or null if not found.</returns>
    public static string? GetIcon(string name)
    {
        if (Icons.TryGetValue(name, out var svg))
        {
            return svg;
        }

        return Aliases.TryGetValue(name, out var canonical) && Icons.TryGetValue(canonical, out var aliasSvg)
            ? aliasSvg
            : null;
    }

    /// <summary>
    /// Gets all available icon names. Canonical names only: the deprecated and alternate
    /// spellings are accepted by <see cref="GetIcon"/> and <see cref="IconExists"/> but are
    /// deliberately excluded here so that this enumeration (and <see cref="IconCount"/>)
    /// stays a count of distinct icons rather than of spellings, and so that icon browsers
    /// built on it do not show the same glyph several times under its old names.
    /// Call <see cref="GetAliases"/> when the alternate spellings are wanted too.
    /// </summary>
    /// <returns>An enumerable collection of canonical icon names.</returns>
    public static IEnumerable<string> GetAvailableIcons() => Icons.Keys;

    /// <summary>
    /// Gets the alias table: every deprecated or alternate icon name mapped to the canonical
    /// icon it resolves to.
    /// </summary>
    /// <returns>A read-only view of the alias-to-canonical-name map.</returns>
    public static IReadOnlyDictionary<string, string> GetAliases() => Aliases;

    /// <summary>
    /// Checks if an icon with the specified name exists, accepting the deprecated and
    /// alternate spellings in the alias table as well as canonical names.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <returns>True if the icon exists, false otherwise.</returns>
    public static bool IconExists(string name) => Icons.ContainsKey(name) || Aliases.ContainsKey(name);

    /// <summary>
    /// Gets the total number of available icons. Canonical icons only; the alternate
    /// spellings counted by <see cref="AliasCount"/> are not included.
    /// </summary>
    public static int IconCount => Icons.Count;

    /// <summary>
    /// Gets the number of deprecated and alternate icon names that resolve to a canonical icon.
    /// </summary>
    public static int AliasCount => Aliases.Count;

    /// <summary>
    /// Suggests a real icon for a name that matches neither an icon nor an alias, by looking
    /// for a canonical icon built from the same hyphen-separated words in a different order
    /// (for example "check-big-circle" suggests "circle-check-big"). Intended for diagnostics
    /// only, so that an unknown name is reported with a usable replacement instead of just
    /// rendering a blank placeholder.
    /// </summary>
    /// <param name="name">The unrecognised icon name (case-insensitive).</param>
    /// <returns>The suggested canonical icon name, or null when nothing close was found.</returns>
    public static string? FindSimilarIcon(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return null;
        }

        return WordKeyIndex.Value.TryGetValue(BuildWordKey(name), out var suggestion) ? suggestion : null;
    }

    /// <summary>
    /// Builds the word-order-insensitive lookup key for an icon name: its hyphen-separated
    /// words sorted alphabetically and rejoined.
    /// </summary>
    /// <param name="name">The icon name to key.</param>
    /// <returns>The normalised lookup key.</returns>
    private static string BuildWordKey(string name)
    {
        var words = name.Split('-', StringSplitOptions.RemoveEmptyEntries);
        Array.Sort(words, StringComparer.OrdinalIgnoreCase);
        return string.Join('-', words);
    }

    /// <summary>
    /// Builds the word-key index over every canonical icon name. A few icons share a key
    /// (for example "area-chart" and "chart-area"); the first in the dictionary's alphabetical
    /// order wins, which keeps the suggestion deterministic.
    /// </summary>
    /// <returns>The populated index.</returns>
    private static Dictionary<string, string> BuildWordKeyIndex()
    {
        var index = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        foreach (var iconName in Icons.Keys)
        {
            index.TryAdd(BuildWordKey(iconName), iconName);
        }

        return index;
    }
}

