using TrBlazeUI.Components.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Web;
using System.Linq.Expressions;

namespace TrBlazeUI.Components.Switch;

/// <summary>
/// Size variants for the Switch component.
/// </summary>
public enum SwitchSize
{
    /// <summary>
    /// Small size switch (h-5 w-9, thumb h-4 w-4).
    /// </summary>
    Small,

    /// <summary>
    /// Medium size switch (default) (h-6 w-11, thumb h-5 w-5).
    /// </summary>
    Medium,

    /// <summary>
    /// Large size switch (h-7 w-14, thumb h-6 w-6).
    /// </summary>
    Large
}

/// <summary>
/// A switch component that follows the shadcn/ui design system.
/// </summary>
/// <remarks>
/// <para>
/// The Switch component provides a customizable, accessible toggle control that supports
/// two-way data binding, form validation, and disabled states. It follows WCAG 2.1 AA
/// standards for accessibility and integrates with Blazor's event and form systems.
/// </para>
/// <para>
/// Features:
/// - Two-way binding support with @bind-Checked
/// - Form validation integration (EditContext)
/// - Multiple size variants (Small, Medium, Large)
/// - Disabled state support
/// - Full keyboard navigation (Space/Enter to toggle)
/// - ARIA attributes for screen readers
/// - Dark mode compatible via CSS variables
/// </para>
/// </remarks>
/// <example>
/// <code>
/// &lt;Switch @bind-Checked="isEnabled" Size="SwitchSize.Medium"&gt;
/// &lt;/Switch&gt;
/// </code>
/// </example>
public partial class Switch : ComponentBase
{
    private FieldIdentifier objFieldIdentifier;
    private EditContext? objEditContext;

    /// <summary>
    /// Gets or sets the cascaded EditContext from a parent EditForm.
    /// </summary>
    [CascadingParameter]
    private EditContext? CascadedEditContext { get; set; }

    /// <summary>
    /// Gets or sets whether the switch is checked (on).
    /// </summary>
    /// <remarks>
    /// This property supports two-way binding using the @bind-Checked directive.
    /// Changes to this property trigger the CheckedChanged event callback.
    /// </remarks>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>
    /// Gets or sets the callback invoked when the checked state changes.
    /// </summary>
    /// <remarks>
    /// This event callback enables two-way binding with @bind-Checked.
    /// It is invoked whenever the user toggles the switch state.
    /// </remarks>
    [Parameter]
    public EventCallback<bool> CheckedChanged { get; set; }

    /// <summary>
    /// Gets or sets whether the switch is disabled.
    /// </summary>
    /// <remarks>
    /// When disabled:
    /// - Switch cannot be clicked or focused
    /// - Opacity is reduced
    /// - Pointer events are disabled
    /// - aria-disabled attribute is set to true
    /// </remarks>
    [Parameter]
    public bool Disabled { get; set; }

    /// <summary>
    /// Gets or sets the size variant of the switch.
    /// </summary>
    /// <remarks>
    /// Available sizes:
    /// - Small: Compact switch for dense layouts
    /// - Medium: Default size (recommended)
    /// - Large: Prominent switch for primary actions
    /// </remarks>
    [Parameter]
    public SwitchSize Size { get; set; } = SwitchSize.Medium;

    /// <summary>
    /// Gets or sets whether the switch draws a visible border while it is off.
    /// </summary>
    /// <remarks>
    /// When true, a switch that is off sits on the muted surface (<c>bg-muted</c>) with a border in
    /// the theme's border colour (<c>border-border</c>) and a grey thumb (<c>bg-muted-foreground</c>);
    /// when on it looks like any other switch, with a transparent border. The off track changes too
    /// because themes commonly set <c>--input</c> equal to <c>--border</c>, so a rule on the default
    /// <c>bg-input</c> track would not show. When false (the default) nothing changes. A consumer's <c>Class="border-input"</c>
    /// cannot do this, because the base transparent border wins in the shipped stylesheet (TR-014).
    /// </remarks>
    [Parameter]
    public bool Outlined { get; set; }

    /// <summary>
    /// Gets or sets additional CSS classes to apply to the switch.
    /// </summary>
    /// <remarks>
    /// Custom classes are appended after the component's base classes,
    /// allowing for style overrides and extensions.
    /// </remarks>
    [Parameter]
    public string? Class { get; set; }

    /// <summary>
    /// Gets or sets the ARIA label for the switch.
    /// </summary>
    /// <remarks>
    /// Provides accessible text for screen readers when the switch
    /// doesn't have associated label text.
    /// </remarks>
    [Parameter]
    public string? AriaLabel { get; set; }

    /// <summary>
    /// Gets or sets the ID attribute for the switch element.
    /// </summary>
    /// <remarks>
    /// Used for associating the switch with label elements via htmlFor attribute.
    /// </remarks>
    [Parameter]
    public string? Id { get; set; }

    /// <summary>
    /// Gets or sets an expression that identifies the bound value.
    /// </summary>
    /// <remarks>
    /// Used for form validation integration. When provided, the switch
    /// registers with the EditContext and participates in form validation.
    /// </remarks>
    [Parameter]
    public Expression<Func<bool>>? CheckedExpression { get; set; }

    /// <summary>
    /// Gets or sets additional HTML attributes to splat onto the switch element.
    /// </summary>
    /// <remarks>
    /// Captures unmatched attributes (e.g. <c>data-testid</c>, arbitrary <c>data-*</c>) and
    /// forwards them to the underlying switch, like a well-behaved Blazor component (TR-008).
    /// </remarks>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    /// <summary>
    /// Gets whether the switch is in an invalid state (for validation).
    /// </summary>
    private bool IsInvalid
    {
        get
        {
            if (objEditContext != null && CheckedExpression != null && objFieldIdentifier.FieldName != null)
            {
                return objEditContext.GetValidationMessages(objFieldIdentifier).Any();
            }
            return false;
        }
    }

    /// <summary>
    /// Gets the computed CSS classes for the switch track element.
    /// </summary>
    /// <remarks>
    /// Combines:
    /// - Base switch track styles (rounded, transitions)
    /// - Size-specific dimensions
    /// - State-specific classes (checked, disabled)
    /// - Focus ring for keyboard navigation
    /// - Custom classes from the Class parameter
    /// Uses the cn() utility for intelligent class merging and Tailwind conflict resolution.
    /// </remarks>
    private string CssClass => ClassNames.cn(
        // Base switch styles (from shadcn/ui)
        "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2",
        "transition-colors focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        // Size variants
        Size switch
        {
            SwitchSize.Small => "h-5 w-9",
            SwitchSize.Medium => "h-6 w-11",
            SwitchSize.Large => "h-7 w-14",
            _ => "h-6 w-11"
        },
        // Checked state styling; an Outlined switch that is off sits on the muted surface, because
        // themes commonly set --input equal to --border and a rule on a bg-input track would not show (TR-014)
        Checked ? "bg-primary" : Outlined ? "bg-muted" : "bg-input",
        // Border colour: visible only when Outlined and off (TR-014); transparent otherwise
        Outlined && !Checked ? "border-border" : "border-transparent",
        // Custom classes (if provided)
        Class
    );

    /// <summary>
    /// Gets the computed CSS classes for the switch thumb element.
    /// </summary>
    /// <remarks>
    /// Combines:
    /// - Base thumb styles (rounded circle, background)
    /// - Size-specific dimensions
    /// - A left margin that slides the thumb to the end of the track when checked
    /// - Smooth transitions
    /// Uses the cn() utility for intelligent class merging and Tailwind conflict resolution.
    /// The thumb is moved by <c>margin-left</c>, not by a <c>translate-x-*</c> utility. Tailwind v4,
    /// which builds the shipped stylesheet, writes <c>translate-x-5</c> as the <c>translate</c>
    /// property; Tailwind v3 writes the same class as <c>transform</c>. A page that also runs a v3
    /// compiler (the Tailwind Play script, for example) got both, so the thumb moved twice its
    /// distance and ended outside the track (AstroLyfe TR-034). Both versions write <c>ml-5</c> as
    /// the same <c>margin-left</c>, so the thumb moves once whichever stylesheet wins.
    /// </remarks>
    private string ThumbCssClass
    {
        get
        {
            // Size variants and the checked thumb's offset (track width minus thumb width, inside the border)
            var (vThumbSize, vOffset) = Size switch
            {
                SwitchSize.Small => ("h-4 w-4", Checked ? "ml-4" : "ml-0"),
                SwitchSize.Medium => ("h-5 w-5", Checked ? "ml-5" : "ml-0"),
                SwitchSize.Large => ("h-6 w-6", Checked ? "ml-7" : "ml-0"),
                _ => ("h-5 w-5", Checked ? "ml-5" : "ml-0")
            };

            return ClassNames.cn(
                // Base thumb styles; transition-all animates the margin as the thumb slides
                "pointer-events-none block shrink-0 rounded-full shadow-lg ring-0 transition-all",
                // Thumb colour: an Outlined switch that is off greys its thumb so it reads on the muted track (TR-014)
                Outlined && !Checked ? "bg-muted-foreground" : "bg-background",
                // Size and offset
                vThumbSize,
                vOffset
            );
        }
    }

    /// <summary>
    /// Handles the checked state change from the primitive and wraps form validation.
    /// </summary>
    private async Task HandleCheckedChanged(bool value)
    {
        // Only hold local state when uncontrolled (no bound CheckedChanged consumer). In
        // controlled mode the bound Checked prop is the source of truth, so we do NOT flip
        // internal state optimistically — if the consumer intercepts the change and leaves
        // Checked unchanged (e.g. a confirmation gate), the switch re-renders back to the
        // prop-driven position instead of diverging (TR-009).
        if (!CheckedChanged.HasDelegate)
        {
            Checked = value;
        }

        await CheckedChanged.InvokeAsync(value);

        // Notify EditContext of field change for validation
        if (objEditContext != null && CheckedExpression != null && objFieldIdentifier.FieldName != null)
        {
            objEditContext.NotifyFieldChanged(objFieldIdentifier);
        }
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        // Initialize EditContext integration if available
        if (CascadedEditContext != null && CheckedExpression != null)
        {
            objEditContext = CascadedEditContext;
            objFieldIdentifier = FieldIdentifier.Create(CheckedExpression);
        }
    }
}
