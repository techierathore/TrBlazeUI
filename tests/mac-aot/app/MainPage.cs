using Microsoft.AspNetCore.Components.WebView.Maui;

namespace MacAot;

/// <summary>
/// The one page: a Blazor web view showing <see cref="Components.Main"/>.
/// </summary>
public sealed class MainPage : ContentPage
{
    /// <summary>
    /// Builds the web view and its root component.
    /// </summary>
    public MainPage()
    {
        var vIsRouter = RunOptions.Scenario == "router";
        var vWebView = new BlazorWebView { HostPage = "wwwroot/index.html" };
        if (vIsRouter)
        {
            vWebView.StartPath = "/start";
        }

        var vRoot = vIsRouter ? typeof(Shape.Routes) : typeof(Components.Main);
#if MACAOT_DEMOS
        // "demo:/components/button" opens that page of the library's demo, with the demo's own router.
        if (RunOptions.Scenario.StartsWith("demo:", StringComparison.Ordinal))
        {
            vWebView.StartPath = RunOptions.Scenario["demo:".Length..];
            vRoot = typeof(TrBlazeUI.Demo.Routes);
        }
#endif
        vWebView.RootComponents.Add(new RootComponent { Selector = "#app", ComponentType = vRoot });
        Content = vWebView;
    }
}
