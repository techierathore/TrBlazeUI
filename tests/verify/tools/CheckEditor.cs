using System;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.JSInterop;
using TrBlazeUI.Components.RichTextEditor;

internal sealed class CheckEditor : IJSObjectReference
{
    private string? objOutput;

    /// <summary>REQ-FN-009: check the real Release editor's output at the JavaScript boundary.</summary>
    internal static async Task Main()
    {
        var vEditor = new RichTextEditor();
        var vSink = new CheckEditor();
        const BindingFlags vFlags = BindingFlags.Instance | BindingFlags.NonPublic;
        typeof(RichTextEditor).GetField("objJsModule", vFlags)!.SetValue(vEditor, vSink);
        typeof(RichTextEditor).GetField("objJsInitialized", vFlags)!.SetValue(vEditor, true);
        await vEditor.SetHtmlAsync("<p onclick=\"void(0)\"><strong>Keep</strong><script>discard</script></p>");
        Console.WriteLine(vSink.objOutput);
        if (vSink.objOutput != "<p><strong>Keep</strong></p>")
        {
            throw new InvalidOperationException("Expected formatting only, without the handler or script.");
        }
    }

    /// <inheritdoc/>
    public ValueTask<T> InvokeAsync<T>(string aIdentifier, object?[]? aArgs)
    {
        if (aIdentifier == "setHtml") objOutput = aArgs![1] as string;
        return ValueTask.FromResult(default(T)!);
    }

    /// <inheritdoc/>
    public ValueTask<T> InvokeAsync<T>(string aIdentifier, CancellationToken aCancellationToken, object?[]? aArgs)
        => InvokeAsync<T>(aIdentifier, aArgs);

    /// <inheritdoc/>
    public ValueTask DisposeAsync() => ValueTask.CompletedTask;
}
