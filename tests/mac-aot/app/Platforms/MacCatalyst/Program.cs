using UIKit;

namespace MacAot;

/// <summary>
/// The entry point of the Mac Catalyst test app.
/// </summary>
public static class Program
{
    /// <summary>
    /// Reads the run options, hooks the exception log, then starts UIKit.
    /// </summary>
    /// <param name="aArgs">The command line: <c>--scenario name --log path</c>.</param>
    private static void Main(string[] aArgs)
    {
        RunOptions.Read(aArgs);
        RunLog.HookExceptions();
        RunLog.Write($"MACAOT start scenario={RunOptions.Scenario} dynamic-code={System.Runtime.CompilerServices.RuntimeFeature.IsDynamicCodeSupported} culture={System.Globalization.CultureInfo.CurrentCulture.Name} ui-culture={System.Globalization.CultureInfo.CurrentUICulture.Name}");
        UIApplication.Main(aArgs, null, typeof(MacAppHost));
    }
}
