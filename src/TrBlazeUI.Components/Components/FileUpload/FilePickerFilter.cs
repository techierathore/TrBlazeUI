namespace TrBlazeUI.Components.FileUpload;

/// <summary>Supplies MIME hints for pickers that ignore extension tokens (Kal TR-UI-014).</summary>
internal static class FilePickerFilter
{
    private static readonly Dictionary<string, string> MimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".json"] = "application/json",
        [".zip"] = "application/zip",
        [".pdf"] = "application/pdf",
        [".txt"] = "text/plain",
        [".csv"] = "text/csv",
        [".xml"] = "application/xml",
        [".doc"] = "application/msword",
        [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [".xls"] = "application/vnd.ms-excel",
        [".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        [".ppt"] = "application/vnd.ms-powerpoint",
        [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".gif"] = "image/gif",
        [".webp"] = "image/webp",
        [".svg"] = "image/svg+xml",
        [".mp3"] = "audio/mpeg",
        [".mp4"] = "video/mp4"
    };

    internal static string? Expand(string? aAccept)
    {
        if (string.IsNullOrWhiteSpace(aAccept) || !aAccept.Contains('.')) return aAccept;

        var vTokens = aAccept.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        var vSeen = new HashSet<string>(vTokens, StringComparer.OrdinalIgnoreCase);
        var vHints = new List<string>();
        foreach (var vToken in vTokens)
        {
            if (MimeTypes.TryGetValue(vToken, out var vType) && vSeen.Add(vType))
                vHints.Add(vType);
        }

        return vHints.Count == 0 ? aAccept : string.Join(',', vTokens.Concat(vHints));
    }
}
