#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
// IconDataCheck — the build-output check behind REQ-UI-092 (Chatur TR-030).
//
// Usage (a .NET 10 file-based app; pass absolute paths, it runs from its own folder):
//   dotnet run tests/verify/tools/IconDataCheck/IconDataCheck.cs -- size <dll> [<dll> ...]
//   dotnet run tests/verify/tools/IconDataCheck/IconDataCheck.cs -- dump <dll> <out-file>
//   dotnet run tests/verify/tools/IconDataCheck/IconDataCheck.cs -- strip <dll>
//
// size:  fails when an icon assembly has a method body larger than MaxIlBytes, or references
//        System.Text.RegularExpressions. The icon components used to hold a generated table of
//        about 1,900 entries in one static constructor and ran a Regex.Replace on every render;
//        both went on 28 Nov 2026 as the suspected cause of Chatur TR-030. The Mac run of 29 Nov
//        showed they were not the cause (tests/mac-aot), but the assemblies are half the size
//        without them, and this keeps them out.
// dump:  writes every icon name and SVG body, one per line, so the data before and after a
//        change can be compared byte for byte.
// strip: compares the component's attribute stripping (IconDataFile.RemoveAttribute) with the
//        regular expressions it replaced, on every icon and every attribute it removes.
using System.Reflection;
using System.Reflection.Metadata;
using System.Reflection.PortableExecutable;
using System.Text;
using System.Text.RegularExpressions;

const int MaxIlBytes = 8 * 1024;

if (args.Length < 2)
{
    Console.Error.WriteLine("usage: size <dll>... | dump <dll> <out-file> | strip <dll>");
    return 2;
}

return args[0] switch
{
    "size" => CheckSizes(args[1..]),
    "dump" => Dump(args[1], args[2]),
    "strip" => CheckStrip(args[1]),
    _ => 2,
};

int CheckSizes(string[] aDlls)
{
    var vFailed = false;
    foreach (var vDll in aDlls)
    {
        using var vStream = File.OpenRead(vDll);
        using var vPe = new PEReader(vStream);
        var vMeta = vPe.GetMetadataReader();
        var vLargest = 0;
        var vLargestName = string.Empty;
        foreach (var vTypeHandle in vMeta.TypeDefinitions)
        {
            var vType = vMeta.GetTypeDefinition(vTypeHandle);
            foreach (var vMethodHandle in vType.GetMethods())
            {
                var vMethod = vMeta.GetMethodDefinition(vMethodHandle);
                if (vMethod.RelativeVirtualAddress == 0)
                {
                    continue;
                }

                var vSize = vPe.GetMethodBody(vMethod.RelativeVirtualAddress).Size;
                if (vSize > vLargest)
                {
                    vLargest = vSize;
                    vLargestName = $"{vMeta.GetString(vType.Name)}.{vMeta.GetString(vMethod.Name)}";
                }
            }
        }

        var vOk = vLargest <= MaxIlBytes;
        vFailed |= !vOk;
        Console.WriteLine($"{(vOk ? "PASS" : "FAIL")} {Path.GetFileName(vDll)}: largest method {vLargestName} {vLargest} IL bytes (limit {MaxIlBytes})");

        var vRegexUses = vMeta.TypeReferences
            .Select(h => vMeta.GetTypeReference(h))
            .Count(t => vMeta.GetString(t.Namespace) == "System.Text.RegularExpressions");
        vFailed |= vRegexUses > 0;
        Console.WriteLine($"{(vRegexUses == 0 ? "PASS" : "FAIL")} {Path.GetFileName(vDll)}: {vRegexUses} reference(s) to System.Text.RegularExpressions types");
    }

    return vFailed ? 1 : 0;
}

int Dump(string aDll, string aOut)
{
    var vAssembly = Assembly.LoadFrom(Path.GetFullPath(aDll));
    var vLines = new List<string>();
    foreach (var vType in vAssembly.GetExportedTypes().Where(t => t.Name.EndsWith("IconData", StringComparison.Ordinal)))
    {
        var vVariantType = vAssembly.GetExportedTypes().FirstOrDefault(t => t.IsEnum && t.Name.EndsWith("IconVariant", StringComparison.Ordinal));
        var vGetNames = vType.GetMethods().First(m => m.Name == "GetAvailableIcons");
        var vGetIcon = vType.GetMethods().First(m => m.Name == "GetIcon");
        var vVariants = vVariantType is null ? new object?[] { null } : Enum.GetValues(vVariantType).Cast<object?>().ToArray();
        foreach (var vVariant in vVariants)
        {
            var vArgs = vVariant is null ? Array.Empty<object>() : new[] { vVariant };
            foreach (var vName in ((IEnumerable<string>)vGetNames.Invoke(null, vArgs)!).Order(StringComparer.Ordinal))
            {
                var vIconArgs = vVariant is null ? new object[] { vName } : new[] { vName, vVariant };
                vLines.Add($"{vVariant}\t{vName}\t{vGetIcon.Invoke(null, vIconArgs)}");
            }
        }

        var vGetAliases = vType.GetMethod("GetAliases");
        if (vGetAliases is not null)
        {
            foreach (var vPair in ((IReadOnlyDictionary<string, string>)vGetAliases.Invoke(null, null)!).OrderBy(p => p.Key, StringComparer.Ordinal))
            {
                vLines.Add($"alias\t{vPair.Key}\t{vPair.Value}\t{(vGetIcon.Invoke(null, new object[] { vPair.Key }) as string)?.Length}");
            }
        }
    }

    File.WriteAllLines(aOut, vLines, new UTF8Encoding(false));
    Console.WriteLine($"{vLines.Count} lines -> {aOut}");
    return 0;
}

int CheckStrip(string aDll)
{
    var vAssembly = Assembly.LoadFrom(Path.GetFullPath(aDll));
    var vStripper = vAssembly.GetTypes().First(t => t.Name == "IconDataFile")
        .GetMethod("RemoveAttribute", BindingFlags.Static | BindingFlags.NonPublic)!;
    var vBodies = new List<string>();
    var vData = vAssembly.GetExportedTypes().First(t => t.Name.EndsWith("IconData", StringComparison.Ordinal));
    var vVariantType = vAssembly.GetExportedTypes().FirstOrDefault(t => t.IsEnum && t.Name.EndsWith("IconVariant", StringComparison.Ordinal));
    var vGetNames = vData.GetMethods().First(m => m.Name == "GetAvailableIcons");
    var vGetIcon = vData.GetMethods().First(m => m.Name == "GetIcon");
    var vVariants = vVariantType is null ? new object?[] { null } : Enum.GetValues(vVariantType).Cast<object?>().ToArray();
    foreach (var vVariant in vVariants)
    {
        var vArgs = vVariant is null ? Array.Empty<object>() : new[] { vVariant };
        foreach (var vName in (IEnumerable<string>)vGetNames.Invoke(null, vArgs)!)
        {
            var vIconArgs = vVariant is null ? new object[] { vName } : new[] { vName, vVariant };
            vBodies.Add((string)vGetIcon.Invoke(null, vIconArgs)!);
        }
    }

    // Edge cases the icon data does not carry: upper case, several spaces, no space, no closing quote.
    vBodies.Add("<path  STROKE=\"red\"\tfill=\"x\" d=\"M0\"/>");
    vBodies.Add("<path stroke=\"a\"stroke=\"b\" xstroke=\"c\" stroke-width=\"2\"/>");
    vBodies.Add("<g stroke=\"open");

    var vMismatches = 0;
    foreach (var vBody in vBodies)
    {
        foreach (var vAttribute in new[] { "stroke", "fill" })
        {
            var vExpected = Regex.Replace(vBody, $@"\s+{vAttribute}=""[^""]*""", "", RegexOptions.IgnoreCase);
            var vActual = (string)vStripper.Invoke(null, new object[] { vBody, vAttribute })!;
            if (vExpected != vActual)
            {
                vMismatches++;
                if (vMismatches <= 5)
                {
                    Console.WriteLine($"MISMATCH {vAttribute}: {vBody}\n  regex : {vExpected}\n  string: {vActual}");
                }
            }
        }
    }

    Console.WriteLine($"{(vMismatches == 0 ? "PASS" : "FAIL")} {Path.GetFileName(aDll)}: {vBodies.Count} bodies x 2 attributes, {vMismatches} differ from the regex");
    return vMismatches == 0 ? 0 : 1;
}
