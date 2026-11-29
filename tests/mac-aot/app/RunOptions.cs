namespace MacAot;

/// <summary>
/// What this run draws and where it logs, read once from the command line.
/// </summary>
public static class RunOptions
{
    /// <summary>
    /// The scenario the screen draws; "button-lucide" (a Button holding a LucideIcon) by default.
    /// </summary>
    public static string Scenario { get; private set; } = "button-lucide";

    /// <summary>
    /// The log file. By default it sits beside the app bundle, which is under the test's bin folder.
    /// </summary>
    public static string LogPath { get; private set; } =
        Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "macaot.log"));

    /// <summary>
    /// Reads <c>--scenario name</c> and <c>--log path</c>; anything else is ignored.
    /// </summary>
    /// <param name="aArgs">The command line arguments.</param>
    public static void Read(string[] aArgs)
    {
        for (var vIndex = 0; vIndex < aArgs.Length - 1; vIndex++)
        {
            if (aArgs[vIndex] == "--scenario")
            {
                Scenario = aArgs[vIndex + 1];
            }
            else if (aArgs[vIndex] == "--log")
            {
                LogPath = aArgs[vIndex + 1];
            }
        }
    }
}
