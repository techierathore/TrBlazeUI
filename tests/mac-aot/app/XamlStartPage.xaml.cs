using WebKit;

namespace MacAot;

/// <summary>
/// The XAML page of the "xaml-router" scenario: start path set in code and a handler that touches
/// the native web view once it exists, as an app's zoom or theming code does.
/// </summary>
public partial class XamlStartPage : ContentPage
{
    /// <summary>
    /// Builds the page from its XAML.
    /// </summary>
    public XamlStartPage()
    {
        InitializeComponent();
        blazorWebView.StartPath = "/start";
        blazorWebView.BlazorWebViewInitialized += (_, aArgs) =>
        {
            if (aArgs.WebView is WKWebView vWebView)
            {
                var vLevel = Preferences.Default.Get("macaot.zoom", 1.0);
                vWebView.PageZoom = (nfloat)vLevel;
                Preferences.Default.Set("macaot.zoom", vLevel);
                RunLog.Write($"MACAOT web view initialised, zoom {vLevel}");
            }
        };
    }
}
