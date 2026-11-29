using System.Text;

namespace TrBlazeUI.Icons.Heroicons.Data;

/// <summary>
/// Reads the icon tables from the tab-separated files embedded in this assembly, and strips
/// colour attributes from an icon's SVG body without a regular expression.
/// </summary>
/// <remarks>
/// The tables used to be generated C# dictionary initialisers: one static constructor with about
/// 1,900 entries. They were moved out on 28 Nov 2026 as the suspected cause of
/// Chatur TR-030. The Mac run of 29 Nov 2026 showed that it was not the cause: a precompiled
/// (Mono AOT) Mac Catalyst app draws the icons with either form (<c>tests/mac-aot</c>). The data now lives in an
/// embedded resource read once, so no method in the assembly is large, and the per-render work
/// is plain string code. <c>tests/verify/tools/IconDataCheck</c> holds the line.
/// </remarks>
internal static class IconDataFile
{
    /// <summary>
    /// Reads a two-column embedded table into a case-insensitive map, in file order.
    /// </summary>
    /// <param name="aResourceName">The manifest resource name of the table.</param>
    /// <returns>The first column mapped to the second.</returns>
    internal static Dictionary<string, string> ReadMap(string aResourceName)
    {
        var vMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var vCells in ReadRows(aResourceName, 2))
        {
            vMap[vCells[0]] = vCells[1];
        }

        return vMap;
    }

    /// <summary>
    /// Reads an embedded tab-separated table. Blank lines and lines starting with '#' are skipped;
    /// the last column keeps any further tab characters.
    /// </summary>
    /// <param name="aResourceName">The manifest resource name of the table.</param>
    /// <param name="aColumnCount">The number of columns each row has.</param>
    /// <returns>The rows, in file order.</returns>
    internal static List<string[]> ReadRows(string aResourceName, int aColumnCount)
    {
        var vAssembly = typeof(IconDataFile).Assembly;
        using var vStream = vAssembly.GetManifestResourceStream(aResourceName)
            ?? throw new InvalidOperationException(
                $"The icon table '{aResourceName}' is missing from {vAssembly.GetName().Name}.");
        using var vReader = new StreamReader(vStream, Encoding.UTF8);

        var vRows = new List<string[]>();
        string? vLine;
        while ((vLine = vReader.ReadLine()) != null)
        {
            if (vLine.Length == 0 || vLine[0] == '#')
            {
                continue;
            }

            var vCells = vLine.Split('\t', aColumnCount);
            if (vCells.Length == aColumnCount)
            {
                vRows.Add(vCells);
            }
        }

        return vRows;
    }

    /// <summary>
    /// Removes every <c>name="…"</c> attribute that follows whitespace, together with that
    /// whitespace, ignoring case. Same result as the regular expression
    /// <c>\s+name="[^"]*"</c> with IgnoreCase, which this replaces.
    /// </summary>
    /// <param name="aSvg">The SVG body.</param>
    /// <param name="aAttributeName">The attribute to remove, for example <c>stroke</c>.</param>
    /// <returns>The body without the attribute.</returns>
    internal static string RemoveAttribute(string aSvg, string aAttributeName)
    {
        var vNeedle = aAttributeName + "=\"";
        var vBuilder = (StringBuilder?)null;
        var vCopied = 0;
        var vSearch = 0;

        while (true)
        {
            var vAt = aSvg.IndexOf(vNeedle, vSearch, StringComparison.OrdinalIgnoreCase);
            if (vAt < 0)
            {
                break;
            }

            var vClose = aSvg.IndexOf('"', vAt + vNeedle.Length);
            var vStart = vAt;
            while (vStart > vCopied && char.IsWhiteSpace(aSvg[vStart - 1]))
            {
                vStart--;
            }

            if (vClose < 0 || vStart == vAt)
            {
                vSearch = vAt + 1;
                continue;
            }

            vBuilder ??= new StringBuilder(aSvg.Length);
            vBuilder.Append(aSvg, vCopied, vStart - vCopied);
            vCopied = vClose + 1;
            vSearch = vCopied;
        }

        if (vBuilder is null)
        {
            return aSvg;
        }

        vBuilder.Append(aSvg, vCopied, aSvg.Length - vCopied);
        return vBuilder.ToString();
    }
}
