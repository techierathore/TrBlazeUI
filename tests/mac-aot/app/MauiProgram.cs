using Microsoft.Extensions.Logging;
using TrBlazeUI.Components.Toast;
using TrBlazeUI.Primitives.Extensions;

namespace MacAot;

/// <summary>
/// Builds the MAUI app: a Blazor web view, and Blazor's own log at Debug into the run log.
/// </summary>
public static class MauiProgram
{
    /// <summary>
    /// Creates the app.
    /// </summary>
    /// <returns>The built app.</returns>
    public static MauiApp CreateMauiApp()
    {
        var vBuilder = MauiApp.CreateBuilder();
        vBuilder.UseMauiApp<App>();
        vBuilder.Services.AddMauiBlazorWebView();
        vBuilder.Services.AddTrBlazeUIPrimitives();
        vBuilder.Services.AddScoped<ToastService>();
#if MACAOT_DEMOS
        TrBlazeUI.Demo.Extensions.ServiceCollectionExtensions.AddTrBlazeUIDemo(vBuilder.Services);
#endif
        vBuilder.Logging.ClearProviders();
        vBuilder.Logging.AddProvider(new FileLoggerProvider());
        vBuilder.Logging.SetMinimumLevel(LogLevel.Information);
        vBuilder.Logging.AddFilter("Microsoft.AspNetCore.Components", LogLevel.Debug);
        return vBuilder.Build();
    }
}
