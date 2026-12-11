# glossary-fix.ps1 -- normalise the draft glossary into a lookup keyed by "name(params)".
#
# Problems it fixes in the draft (produced separately):
#   1. keys were sometimes written as "getEntity():Entity" (return type appended) -> strip the suffix
#   2. generic methods had event-specific wording (e.g. getLevel() described from one event's doc)
#      -> apply explicit overrides for the high-frequency generic API
# Writes .tmp-tools/glossary-final.json (UTF-8, no BOM). ASCII-ONLY script.
param([string]$Root = 'G:\Desktop\Industrial Genesis')
$tmp = Join-Path $Root '.tmp-tools'
$draft   = Join-Path $tmp 'glossary.json'
$over    = Join-Path $tmp 'glossary-overrides.json'
$apiPath = Join-Path $tmp 'event-api.json'
$outPath = Join-Path $tmp 'glossary-final.json'

function Load-JsonMap([string]$p) {
  $h = @{}
  $o = Get-Content -LiteralPath $p -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($prop in $o.PSObject.Properties) { $h[$prop.Name] = [string]$prop.Value }
  return $h
}

$d = Load-JsonMap $draft
$ov = Load-JsonMap $over

# 1. normalise keys: drop a trailing ":ReturnType"
$norm = @{}
$stripped = 0
foreach ($k in $d.Keys) {
  $base = $k
  if ($k -match '^(.*?\([^)]*\)):\S+$') { $base = $Matches[1]; $stripped++ }
  # prefer an entry whose key had no return-type suffix; otherwise keep the first seen
  if (-not $norm.ContainsKey($base)) { $norm[$base] = $d[$k] }
  elseif ($d.ContainsKey($base)) { $norm[$base] = $d[$base] }
}

# 2. overrides win
$applied = 0
foreach ($k in $ov.Keys) { $norm[$k] = $ov[$k]; $applied++ }

# 3. coverage against what the tex generator actually needs
$api = Get-Content -LiteralPath $apiPath -Raw -Encoding UTF8 | ConvertFrom-Json
$need = @{}
foreach ($e in $api) { foreach ($m in $e.Methods) { $need["$($m.Name)($($m.Params))"] = $true } }
$missing = @($need.Keys | Where-Object { -not $norm.ContainsKey($_) -or $norm[$_] -eq '' })

Write-Output "draft entries      : $($d.Count)"
Write-Output "keys normalised    : $stripped"
Write-Output "overrides applied  : $applied"
Write-Output "final entries      : $($norm.Count)"
Write-Output "needed keys        : $($need.Count)"
Write-Output "still missing      : $($missing.Count)"
if ($missing.Count) { $missing | Sort-Object | ForEach-Object { "   MISSING $_" } }

$norm | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath $outPath -Encoding UTF8
Write-Output "wrote $outPath"
