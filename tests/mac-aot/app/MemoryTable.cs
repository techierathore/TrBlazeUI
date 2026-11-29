namespace MacAot;

/// <summary>
/// The statements of the "data-" scenarios. They run against a SQLite database that exists in
/// memory only (<c>Data Source=:memory:</c>) for the length of one read; no file is involved.
/// </summary>
public static class MemoryTable
{
    /// <summary>
    /// Builds the two-row table in the in-memory database.
    /// </summary>
    public const string SetUpSql =
        "CREATE TABLE Theme (ThemeId INTEGER PRIMARY KEY, Name TEXT, \"Values\" TEXT, Source TEXT);" +
        "INSERT INTO Theme (Name, \"Values\", Source) VALUES ('amber', '{}', 'built-in'), ('teal', '{}', 'built-in');";

    /// <summary>
    /// Reads the rows back.
    /// </summary>
    public const string ReadSql = "SELECT Name, \"Values\", Source FROM Theme ORDER BY ThemeId";

    /// <summary>
    /// Counts the rows.
    /// </summary>
    public const string CountSql = "SELECT COUNT(*) FROM Theme";
}
