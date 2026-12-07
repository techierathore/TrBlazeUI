using Microsoft.Extensions.Logging;

namespace MacAot;

/// <summary>
/// Sends every log line of the app to <see cref="RunLog"/>.
/// </summary>
public sealed class FileLoggerProvider : ILoggerProvider
{
    /// <inheritdoc />
    public ILogger CreateLogger(string categoryName) => new FileLogger(categoryName);

    /// <inheritdoc />
    public void Dispose()
    {
    }
}
