using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace TrBlazeUI.Primitives.RadioGroup;

/// <summary>
/// A headless radio group primitive that provides behavior and accessibility without styling.
/// </summary>
/// <typeparam name="TValue">The type of the value associated with radio group items.</typeparam>
/// <remarks>
/// <para>
/// The RadioGroup component is a headless primitive that handles all radio group behavior,
/// keyboard navigation (arrow keys), and accessibility features. It provides no default styling.
/// </para>
/// <para>
/// This primitive manages a group of mutually exclusive radio options, where only one option
/// can be selected at a time. It provides context to child RadioGroupItem components
/// via Blazor's CascadingValue mechanism.
/// </para>
/// <para>
/// Accessibility features (WCAG 2.1 AA):
/// <list type="bullet">
/// <item>Semantic radiogroup role</item>
/// <item>Arrow key navigation (Up/Down, Left/Right)</item>
/// <item>aria-disabled attribute for disabled state</item>
/// <item>aria-label for screen reader context</item>
/// <item>Automatic focus management during navigation</item>
/// </list>
/// </para>
/// </remarks>
/// <example>
/// Basic headless radio group:
/// <code>
/// &lt;RadioGroup @bind-Value="selectedOption"&gt;
///     &lt;RadioGroupItem Value="@("option1")" /&gt;
///     &lt;RadioGroupItem Value="@("option2")" /&gt;
/// &lt;/RadioGroup&gt;
/// </code>
/// </example>
public partial class RadioGroup<TValue> : ComponentBase
{
    private RadioGroupContext<TValue> context = new();
    private ElementReference objGroup;

    [Inject]
    private IJSRuntime JsRuntime { get; set; } = default!;

    /// <summary>
    /// Gets or sets the currently selected value.
    /// </summary>
    /// <remarks>
    /// This property supports two-way binding using the @bind-Value directive.
    /// Changes to this property trigger the ValueChanged event callback.
    /// </remarks>
    [Parameter]
    public TValue? Value { get; set; }

    /// <summary>
    /// Gets or sets the callback invoked when the selected value changes.
    /// </summary>
    /// <remarks>
    /// This event callback enables two-way binding with @bind-Value.
    /// It is invoked whenever a radio button is selected.
    /// </remarks>
    [Parameter]
    public EventCallback<TValue> ValueChanged { get; set; }

    /// <summary>
    /// Gets or sets whether the entire radio group is disabled.
    /// </summary>
    /// <remarks>
    /// When disabled, all radio items in the group cannot be selected.
    /// </remarks>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the ARIA label for the radio group.
    /// </summary>
    /// <remarks>
    /// Provides accessible text for screen readers to describe the purpose of the radio group.
    /// </remarks>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the content to be rendered inside the radio group.
    /// </summary>
    /// <remarks>
    /// Should contain RadioGroupItem components.
    /// </remarks>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    /// <summary>
    /// Gets or sets additional attributes to be applied to the container element.
    /// </summary>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    /// <summary>
    /// Selects a value and notifies listeners.
    /// </summary>
    /// <param name="aValue">The value to select.</param>
    private async Task SelectValueAsync(TValue aValue)
    {
        if (Disabled)
        {
            return;
        }

        Value = aValue;
        context.Value = aValue;
        await ValueChanged.InvokeAsync(aValue);
        StateHasChanged();
    }

    /// <inheritdoc />
    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender)
        {
            return;
        }

        try
        {
            await using var vModule = await JsRuntime.InvokeAsync<IJSObjectReference>(
                "import", "./_content/TrBlazeUI.Primitives/js/primitives/keyboard-nav.js");
            await vModule.InvokeVoidAsync("setupRadioGroup", objGroup);
        }
        catch (JSDisconnectedException)
        {
            // The circuit closed during setup.
        }
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        // Update context with current state
        context.Value = Value;
        context.Disabled = Disabled;
        context.SelectValue = SelectValueAsync;
    }
}
