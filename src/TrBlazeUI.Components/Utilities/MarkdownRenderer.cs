using Ganss.Xss;
using Markdig;
using Markdig.Extensions.GenericAttributes;

namespace TrBlazeUI.Components.Utilities;

/// <summary>
/// Turns Markdown into sanitized HTML for the MarkdownEditor preview and the read-only Markdown view.
/// </summary>
/// <remarks>
/// Both pipelines and the sanitizer are built once and are safe to share between threads.
/// </remarks>
internal static class MarkdownRenderer
{
    private static readonly MarkdownPipeline EditorPipeline = new MarkdownPipelineBuilder()
        .UseAdvancedExtensions()
        .UseAutoLinks()
        .Build();

    private static readonly MarkdownPipeline NoHtmlPipeline = BuildNoHtmlPipeline();

    private static readonly HtmlSanitizer Sanitizer = new();

    /// <summary>
    /// Converts Markdown to sanitized HTML.
    /// </summary>
    /// <param name="aMarkdown">The Markdown source.</param>
    /// <param name="aAllowRawHtml">
    /// True to let HTML written in the source through to the sanitizer; false to show it as text.
    /// </param>
    /// <returns>HTML that is safe to render as markup.</returns>
    /// <remarks>
    /// Converts with the pipeline chosen by <paramref name="aAllowRawHtml"/>, then sanitizes the result.
    /// </remarks>
    internal static string ToSafeHtml(string aMarkdown, bool aAllowRawHtml) =>
        Sanitizer.Sanitize(Markdig.Markdown.ToHtml(aMarkdown, aAllowRawHtml ? EditorPipeline : NoHtmlPipeline));

    /// <summary>
    /// Builds the pipeline for text the app did not write.
    /// </summary>
    /// <returns>A pipeline with raw HTML off and without the <c>{...}</c> attribute syntax.</returns>
    /// <remarks>
    /// The attribute syntax would let the source set a style or class on its own elements.
    /// </remarks>
    private static MarkdownPipeline BuildNoHtmlPipeline()
    {
        var vBuilder = new MarkdownPipelineBuilder()
            .UseAdvancedExtensions()
            .UseAutoLinks()
            .DisableHtml();
        vBuilder.Extensions.TryRemove<GenericAttributesExtension>();
        return vBuilder.Build();
    }
}
