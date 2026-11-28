# Regenerates Data/heroicons.tsv from heroicons.json. The work is done by generate-icon-data.js,
# so the two scripts can never produce different tables (Chatur TR-030 moved the data out of
# HeroIconData.cs into this embedded table).
$script = Join-Path $PSScriptRoot "generate-icon-data.js"
node $script
if ($LASTEXITCODE -ne 0) { throw "generate-icon-data.js failed with exit code $LASTEXITCODE" }
