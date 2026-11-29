namespace MacAot;

/// <summary>
/// One row of the table the "data-class" scenario reads.
/// </summary>
public sealed class ThemeRow
{
    /// <summary>The theme's name.</summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>The theme's values.</summary>
    public string Values { get; set; } = string.Empty;

    /// <summary>Where the theme came from.</summary>
    public string Source { get; set; } = string.Empty;
}
