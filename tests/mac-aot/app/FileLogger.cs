using Microsoft.Extensions.Logging;

namespace MacAot;

/// <summary>
/// Writes one category's log lines to <see cref="RunLog"/>.
/// </summary>
public sealed class FileLogger : ILogger
{
    private readonly string objCategory;

    /// <summary>
    /// Creates the logger of one category.
    /// </summary>
    /// <param name="aCategory">The category name.</param>
    public FileLogger(string aCategory)
    {
        objCategory = aCategory;
    }

    /// <inheritdoc />
    public IDisposable? BeginScope<TState>(TState state)
        where TState : notnull => null;

    /// <inheritdoc />
    public bool IsEnabled(LogLevel logLevel) => logLevel != LogLevel.None;

    /// <inheritdoc />
    public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
    {
        var vText = formatter(state, exception);
        RunLog.Write(exception == null
            ? $"LOG {logLevel} {objCategory}: {vText}"
            : $"LOG {logLevel} {objCategory}: {vText}{Environment.NewLine}{exception}");
    }
}
