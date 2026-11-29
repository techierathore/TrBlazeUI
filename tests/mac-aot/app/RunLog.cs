using System.Globalization;
using System.Runtime.ExceptionServices;
using Microsoft.JSInterop;

namespace MacAot;

/// <summary>
/// The one log file of a run: Blazor's own Debug lines, every first-chance exception, and what
/// the page reports about itself.
/// </summary>
public static class RunLog
{
    private static readonly object WriteLock = new();

    [ThreadStatic]
    private static bool IsInsideHandler;

    /// <summary>
    /// Appends one line, with the time, and flushes it at once so a stall loses nothing.
    /// </summary>
    /// <param name="aLine">The text to write.</param>
    public static void Write(string aLine)
    {
        var vStamp = DateTime.Now.ToString("HH:mm:ss.fff", CultureInfo.InvariantCulture);
        lock (WriteLock)
        {
            File.AppendAllText(RunOptions.LogPath, $"{vStamp} {aLine}{Environment.NewLine}");
        }
    }

    /// <summary>
    /// Logs every first-chance, unhandled and unobserved exception of the process.
    /// </summary>
    public static void HookExceptions()
    {
        AppDomain.CurrentDomain.FirstChanceException += OnFirstChance;
        AppDomain.CurrentDomain.UnhandledException += (_, aArgs) =>
            Write($"UNHANDLED {aArgs.ExceptionObject}");
        TaskScheduler.UnobservedTaskException += (_, aArgs) =>
            Write($"UNOBSERVED {aArgs.Exception}");
    }

    /// <summary>
    /// Called by the page once a second with what its DOM really holds.
    /// </summary>
    /// <param name="aTick">The number of the report.</param>
    /// <param name="aReport">Counts of the drawn elements and the start of the markup.</param>
    [JSInvokable]
    public static void ReportPage(int aTick, string aReport) => Write($"PAGE {aTick} {aReport}");

    /// <summary>
    /// Writes one first-chance exception with its stack; guarded so that an exception thrown
    /// while logging cannot recurse.
    /// </summary>
    /// <param name="aSender">Not used.</param>
    /// <param name="aArgs">The exception.</param>
    private static void OnFirstChance(object? aSender, FirstChanceExceptionEventArgs aArgs)
    {
        if (IsInsideHandler)
        {
            return;
        }

        IsInsideHandler = true;
        try
        {
            var vException = aArgs.Exception;
            Write($"FIRSTCHANCE {vException.GetType().FullName}: {vException.Message}{Environment.NewLine}{vException.StackTrace ?? Environment.StackTrace}");
        }
        finally
        {
            IsInsideHandler = false;
        }
    }
}
