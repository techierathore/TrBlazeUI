// Hand-written since Chatur TR-030: the icon data is generated into Data/feather-icons.tsv (see generate-icon-data.js),
// an embedded resource read once, instead of a dictionary initialiser in this file.

namespace TrBlazeUI.Icons.Feather.Data;

/// <summary>
/// Provides access to Feather icon SVG data.
/// Contains 286 icons from the Feather icon set.
/// </summary>
public static class FeatherIconData
{
    private static readonly IReadOnlyDictionary<string, string> Icons = IconDataFile.ReadMap("TrBlazeUI.Icons.Feather.Data.feather-icons.tsv");

    /// <summary>
    /// Retrieves the SVG content for the specified icon name.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <returns>The SVG path data for the icon, or null if not found.</returns>
    public static string? GetIcon(string name) =>
        Icons.TryGetValue(name, out var svg) ? svg : null;

    /// <summary>
    /// Gets all available icon names.
    /// </summary>
    /// <returns>An enumerable collection of icon names.</returns>
    public static IEnumerable<string> GetAvailableIcons() => Icons.Keys;

    /// <summary>
    /// Checks if an icon with the specified name exists.
    /// </summary>
    /// <param name="name">The name of the icon (case-insensitive).</param>
    /// <returns>True if the icon exists, false otherwise.</returns>
    public static bool IconExists(string name) => Icons.ContainsKey(name);

    /// <summary>
    /// Gets the total number of available icons.
    /// </summary>
    public static int IconCount => Icons.Count;
}