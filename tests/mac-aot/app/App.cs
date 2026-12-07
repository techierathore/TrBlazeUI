namespace MacAot;

/// <summary>
/// The MAUI application: one window holding the one page.
/// </summary>
public sealed class App : Application
{
    /// <inheritdoc />
    protected override Window CreateWindow(IActivationState? activationState) =>
        new(RunOptions.Scenario == "xaml-router" ? new XamlStartPage() : new MainPage()) { Title = "MacAot" };
}
