using System.Diagnostics.CodeAnalysis;
using Microsoft.JSInterop;

namespace TrBlazeUI.Components.Chart;

/// <summary>
/// Wraps a JavaScript module reference so that releasing it after the circuit has closed is a no-op.
/// </summary>
/// <remarks>
/// <para>
/// The chart library schedules destruction and release independently. A late destroy call can
/// reach a module already released by the browser. A circuit ending is the ordinary way a Blazor Server
/// page ends, and the browser has already released the module by then, so there is nothing left to do.
/// </para>
/// <para>
/// Used only by <see cref="DisconnectSafeApexChart{TItem}"/>, at teardown (TfLens TR-039).
/// </para>
/// </remarks>
internal sealed class DisconnectSafeJSObjectReference : IJSObjectReference
{
    private const DynamicallyAccessedMemberTypes JsonSerialized =
        DynamicallyAccessedMemberTypes.PublicConstructors
        | DynamicallyAccessedMemberTypes.PublicFields
        | DynamicallyAccessedMemberTypes.PublicProperties;

    private readonly IJSObjectReference objInner;

    /// <summary>
    /// Initializes a new instance of the <see cref="DisconnectSafeJSObjectReference"/> class.
    /// </summary>
    /// <param name="aInner">The module reference every call is passed to.</param>
    public DisconnectSafeJSObjectReference(IJSObjectReference aInner) => objInner = aInner;

    /// <inheritdoc />
    public ValueTask<TValue> InvokeAsync<[DynamicallyAccessedMembers(JsonSerialized)] TValue>(
        string aIdentifier, object?[]? aArgs) =>
        ObserveTeardownAsync(objInner.InvokeAsync<TValue>(aIdentifier, aArgs));

    /// <inheritdoc />
    public ValueTask<TValue> InvokeAsync<[DynamicallyAccessedMembers(JsonSerialized)] TValue>(
        string aIdentifier, CancellationToken aCancellationToken, object?[]? aArgs) =>
        ObserveTeardownAsync(objInner.InvokeAsync<TValue>(aIdentifier, aCancellationToken, aArgs));

    private static async ValueTask<TValue> ObserveTeardownAsync<TValue>(ValueTask<TValue> aCall)
    {
        try
        {
            return await aCall.ConfigureAwait(false);
        }
        catch (JSException vError) when (vError.Message.StartsWith("JS object instance with ID ", StringComparison.Ordinal)
            && vError.Message.Contains("does not exist", StringComparison.Ordinal))
        {
            // This reference is installed only during Dispose. The module has already gone.
            return default!;
        }
        catch (JSDisconnectedException)
        {
            return default!;
        }
        catch (TaskCanceledException)
        {
            return default!;
        }
    }

    /// <summary>
    /// Releases the wrapped reference, ignoring a circuit that has already closed.
    /// </summary>
    /// <remarks>
    /// Steps: await the wrapped reference's own release; if the circuit is gone, the browser side no
    /// longer exists and the exception carries no information, so it is swallowed rather than left to
    /// fault a task nobody awaits.
    /// </remarks>
    /// <returns>A task that completes when the reference has been released or found already gone.</returns>
    public async ValueTask DisposeAsync()
    {
        try
        {
            await objInner.DisposeAsync().ConfigureAwait(false);
        }
        catch (JSDisconnectedException)
        {
            // The circuit closed first; the browser released the module with it.
        }
        catch (TaskCanceledException)
        {
            // The page went away before it answered; the module died with it (REQ-UI-028).
        }
    }
}
