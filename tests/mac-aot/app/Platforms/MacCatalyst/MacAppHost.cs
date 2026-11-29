using Foundation;

namespace MacAot;

/// <summary>
/// The UIKit application delegate (registered as AppDelegate); it only builds the MAUI app.
/// </summary>
[Register("AppDelegate")]
public class MacAppHost : MauiUIApplicationDelegate
{
    /// <inheritdoc />
    protected override MauiApp CreateMauiApp() => MauiProgram.CreateMauiApp();
}
