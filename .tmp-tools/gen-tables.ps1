# gen-tables.ps1 -- fill the event method tables in kubejs.tex from the ProbeJS docs + a Chinese glossary.
#
# What it does, per event subsection in the "\part{event}" window:
#   1. fills a blank class name in "belongs to <X> class" and in \caption{...}
#   2. appends the md's methods (and fields) that are not in the table yet
#      - getters are paired with their matching field row ("same as above"), like the hand-written tables
#   3. Java types are mapped to the doc's JS-ish style (int->number, String->string, Object->any, ...)
#
# ASCII-ONLY (PS 5.1 reads BOM-less .ps1 as ANSI/GBK). Writes UTF-8 WITHOUT BOM.
# Usage:  & .\gen-tables.ps1            # dry run
#         & .\gen-tables.ps1 -Apply     # write kubejs.tex
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [switch]$Apply,
  [switch]$Verbose_
)
$texPath  = Join-Path $Root 'kubejs-word\kubejs.tex'
$apiPath  = Join-Path $Root '.tmp-tools\event-api.json'
$glossPath= Join-Path $Root '.tmp-tools\glossary-final.json'
$fieldPath= Join-Path $Root '.tmp-tools\field-gloss.json'
$clsOverPath = Join-Path $Root '.tmp-tools\class-overrides.json'

# ---- Chinese literals as ASCII-only char escapes ----
$C_IS      = [string][char]0x5C5E + [char]0x4E8E            # "belongs to"
$C_CLASS   = [string][char]0x7C7B                            # "class"
$C_HAVE    = [string]([char]0x62E5)+[char]0x6709+[char]0x4EE5+[char]0x4E0B+[char]0x65B9+[char]0x6CD5+[char]0xFF1A  # "have the following methods:"
$C_CAPSUF  = [string]([char]0x7684)+[char]0x65B9+[char]0x6CD5  # " methods"
$C_SAME    = [string]([char]0x540C)+[char]0x4E0A                # "same as above"
$C_FIELD   = [string]([char]0x5B57)+[char]0x6BB5                # "field"
$C_STATIC  = [string]([char]0x9759)+[char]0x6001                # "static"
$C_LP      = [string][char]0xFF08
$C_RP      = [string][char]0xFF09

if (-not (Test-Path $glossPath)) { throw "glossary not found: $glossPath" }
$gloss = @{}
$gj = Get-Content -LiteralPath $glossPath -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($p in $gj.PSObject.Properties) { $gloss[$p.Name] = $p.Value }
$fieldGloss = @{}
if (Test-Path $fieldPath) {
  $fj = Get-Content -LiteralPath $fieldPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($p in $fj.PSObject.Properties) { $fieldGloss[$p.Name] = $p.Value }
}
$clsOver = @{}
if (Test-Path $clsOverPath) {
  $cj = Get-Content -LiteralPath $clsOverPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($p in $cj.PSObject.Properties) { $clsOver[$p.Name] = [string]$p.Value }
}
$api = Get-Content -LiteralPath $apiPath -Raw -Encoding UTF8 | ConvertFrom-Json
$apiMap = @{}
foreach ($e in $api) { $apiMap[$e.Key] = $e }

function Conv-Type([string]$t) {
  if ($null -eq $t) { return '' }
  $t = $t.Trim()
  if ($t -eq '') { return '' }
  $t = $t -replace '\$', '.'
  switch -Regex ($t) {
    '^(int|long|short|byte|float|double|Integer|Long|Short|Byte|Float|Double|Number)$' { return 'number' }
    '^(boolean|Boolean)$' { return 'boolean' }
    '^void$' { return 'void' }
    '^(String|CharSequence)$' { return 'string' }
    '^Object$' { return 'any' }
    default { return $t }
  }
}
function Conv-Params([string]$p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return '' }
  $parts = @($p -split ',' | ForEach-Object { Conv-Type $_.Trim() })
  return ($parts -join ', ')
}
function Param-Count([string]$p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return 0 }
  return @($p -split ',').Count
}
function Property-Of([string]$m) {
  if ($m -match '^get([A-Z].*)$') { return ($Matches[1].Substring(0,1).ToLower() + $Matches[1].Substring(1)) }
  if ($m -match '^is([A-Z].*)$')  { return ($Matches[1].Substring(0,1).ToLower() + $Matches[1].Substring(1)) }
  return $null
}

$raw = [System.IO.File]::ReadAllText($texPath, [Text.Encoding]::UTF8)
$eol = if ($raw.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.ArrayList]::new()
foreach ($l in ($raw -split "`r`n|`n")) { [void]$lines.Add($l) }

$partStart = -1; $partEnd = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($partStart -lt 0 -and $lines[$i] -match '^\\part\{\u4E8B\u4EF6\}') { $partStart = $i }
  elseif ($partStart -ge 0 -and $lines[$i] -cmatch '^\\part\{java') { $partEnd = $i; break }
}

$sect = ''; $stat = [ordered]@{ Filled = 0; ToppedUp = 0; ClassFixed = 0; CapFixed = 0; RowsAdded = 0; NoApi = 0; NoTable = 0 }
$skipped = @()
# collect edits as (index, newText) so we can apply from the bottom up
$edits = @()
$report = @()

for ($i = $partStart; $i -lt $lines.Count; $i++) {
  # NOTE: the loop must re-check the end of the event part on every iteration. An index captured
  # before the loop goes stale as soon as rows are inserted (the array grows), which silently
  # skipped the last 29 subsections on the first attempt.
  if ($lines[$i] -cmatch '^\\part\{java') { break }
  if ($lines[$i] -match '^\\section\{([^}]*)\}') { $sect = $Matches[1]; continue }
  if ($lines[$i] -notmatch '^\\subsection\{([^}]*)\}') { continue }
  $sub = $Matches[1]; $key = "$sect/$sub"
  if (-not $apiMap.ContainsKey($key)) { $stat.NoApi++; $skipped += "$key (no api data)"; continue }

  # find the longtable block belonging to this subsection
  $tblStart = -1; $endLast = -1; $tblEnd = -1; $endHead = -1
  for ($j = $i + 1; $j -lt [Math]::Min($i + 200, $lines.Count); $j++) {
    if ($lines[$j] -match '^\\begin\{longtable\}') { $tblStart = $j }
    elseif ($lines[$j] -match '^\\endfirsthead') { $endHead = $j }
    elseif ($lines[$j] -match '^\\endhead') { $endHead = $j }
    elseif ($lines[$j] -match '^\\endlastfoot') { $endLast = $j }
    elseif ($lines[$j] -match '^\\end\{longtable\}') { $tblEnd = $j; break }
    elseif ($lines[$j] -match '^\\subsection\{') { break }
  }
  if ($tblEnd -lt 0) { $stat.NoTable++; $skipped += "$key (no longtable)"; continue }

  $cls = ($apiMap[$key].Class -replace '\s*\(third-party\)\s*', '').Trim()
  if ($clsOver.ContainsKey($key)) { $cls = $clsOver[$key] }
  # escape LaTeX text-mode specials by literal replacement (NOT -replace: '$' is special in the
  # .NET replacement pattern, so a regex replace would emit the wrong thing)
  $clsTex = $cls
  foreach ($ch in @('$', '&', '_', '%', '#')) { $clsTex = $clsTex.Replace($ch, '\' + $ch) }

  # --- 1. class name in the prose + caption (mutate in place; never defer indices) ---
  # NOTE the real line reads: 这里，\mintinline{js}{event}属于 类，拥有以下方法：
  # i.e. there is a fullwidth comma between the class word and the "has ..." words -- match loosely.
  $clsPat = '^\u8FD9\u91CC\uFF0C.*\u5C5E\u4E8E(.*?)\u7C7B'
  for ($j = $i + 1; $j -lt $tblEnd; $j++) {
    # NOTE: do NOT chain two -match calls -- the second one overwrites $Matches and it has no
    # capture group, which made $Matches[1] null. Use [regex]::Match and .Contains instead.
    $mm = [regex]::Match($lines[$j], $clsPat)
    $isClsLine = $mm.Success -and $lines[$j].Contains($C_HAVE)
    if ($isClsLine) {
      if ($mm.Groups[1].Value.Trim() -eq '' -and $clsTex) {
        $new = $lines[$j].Replace("$C_IS $C_CLASS", "$C_IS$clsTex$C_CLASS")
        if ($new -eq $lines[$j]) { $new = $lines[$j].Replace("$C_IS$C_CLASS", "$C_IS$clsTex$C_CLASS") }
        if ($new -ne $lines[$j]) { $lines[$j] = $new; $stat.ClassFixed++ }
      }
    }
    elseif ($lines[$j] -match ('^\\caption\{(.*?)' + [regex]::Escape($C_CAPSUF) + '\}(.*)$')) {
      $nm = $Matches[1].Trim(); $tail = $Matches[2]
      if ($nm -eq '' -and $clsTex) {
        $lines[$j] = '\caption{' + $clsTex + ' ' + $C_CAPSUF + '}' + $tail
        $stat.CapFixed++
      }
    }
  }

  # --- 2. existing rows -> which signatures are already documented ---
  # Scan the table body itself (tblStart..tblEnd). Do NOT anchor on \endlastfoot: some tables
  # (GTCEuServerEvents/oreVeins, ServerEvents/blockLootTables) omit it, and a stale -1 anchor made
  # the scan start at line 0 and swallow every \verb row in the document.
  $existing = @{}
  for ($j = $tblStart + 1; $j -lt $tblEnd; $j++) {
    if ($lines[$j] -match '^\\verb\|([^|]*)\|') {
      $sig = $Matches[1]
      if ($sig -match '^\s*([A-Za-z_$][\w$]*)\s*\((.*)\)') {
        $existing["$($Matches[1])/$(Param-Count $Matches[2])"] = $true
      }
      elseif ($sig -match '^\s*([A-Za-z_$][\w$]*)\s*:') {
        # field rows have no parentheses -- they MUST be tracked too, otherwise every run
        # re-appends them (that is how 182 duplicate field rows got in).
        $existing["field:$($Matches[1])"] = $true
      }
    }
  }
  $hadRows = $existing.Count
  # insert after the last existing row, else after the table header
  $lastRow = -1
  for ($j = $tblEnd - 1; $j -gt $tblStart; $j--) { if ($lines[$j] -match '^\\verb') { $lastRow = $j; break } }
  $insertAt = if ($lastRow -ge 0) { $lastRow + 1 }
              elseif ($endLast -ge 0) { $endLast + 1 }
              elseif ($endHead -ge 0) { $endHead + 1 }
              else { $tblStart + 1 }

  # --- 3. build the rows to add ---
  $fieldByName = @{}
  foreach ($f in $apiMap[$key].Fields) { $fieldByName[$f.Name] = $f }
  $usedFields = @{}
  $newRows = New-Object System.Collections.ArrayList

  foreach ($m in $apiMap[$key].Methods) {
    $mkey = "$($m.Name)/$(Param-Count $m.Params)"
    if ($existing.ContainsKey($mkey)) { continue }
    $existing[$mkey] = $true
    $gkey = "$($m.Name)($($m.Params))"
    $desc = if ($gloss.ContainsKey($gkey)) { $gloss[$gkey] } else { '' }
    if ($desc -eq '') { $desc = if ($gloss.ContainsKey("$($m.Name)()")) { $gloss["$($m.Name)()"] } else { '' } }
    if ($m.Static) { $desc = if ($desc) { "$desc$C_LP$C_STATIC$C_RP" } else { "$C_STATIC" } }
    $sig = "$($m.Name)($(Conv-Params $m.Params)): $(Conv-Type $m.Ret)"
    [void]$newRows.Add(('\verb|' + $sig + '| & ' + $desc + '\\'))
    # pair with its bean field, if any
    $prop = Property-Of $m.Name
    if ($prop -and $fieldByName.ContainsKey($prop) -and -not $usedFields.ContainsKey($prop) -and -not $existing.ContainsKey("field:$prop")) {
      $f = $fieldByName[$prop]; $usedFields[$prop] = $true; $existing["field:$prop"] = $true
      [void]$newRows.Add(('\verb|' + $f.Name + ': ' + (Conv-Type $f.Type) + '| & ' + $C_SAME + '\\'))
    }
  }
  foreach ($f in $apiMap[$key].Fields) {
    if ($usedFields.ContainsKey($f.Name) -or $existing.ContainsKey("field:$($f.Name)")) { continue }
    $usedFields[$f.Name] = $true
    $desc = if ($fieldGloss.ContainsKey($f.Name)) { $fieldGloss[$f.Name] } else { $C_FIELD }
    if ($f.Static) { $desc = "$desc$C_LP$C_STATIC$C_RP" }
    [void]$newRows.Add(('\verb|' + $f.Name + ': ' + (Conv-Type $f.Type) + '| & ' + $desc + '\\'))
  }

  if ($newRows.Count -gt 0) {
    if ($hadRows -eq 0) { $stat.Filled++ } else { $stat.ToppedUp++ }
    $stat.RowsAdded += $newRows.Count
    $report += [pscustomobject]@{ Event = $key; Class = $cls; Had = $hadRows; Added = $newRows.Count }
    if ($Apply) {
      foreach ($r in $newRows) { [void]$lines.Insert($insertAt, $r); $insertAt++ }
    }
  }
}

Write-Output "glossary entries : $($gloss.Count)"
Write-Output "field glossaries : $($fieldGloss.Count)"
Write-Output "empty tables filled      : $($stat.Filled)"
Write-Output "partial tables topped up : $($stat.ToppedUp)"
Write-Output "class names filled       : $($stat.ClassFixed)"
Write-Output "captions filled          : $($stat.CapFixed)"
Write-Output "rows added               : $($stat.RowsAdded)"
Write-Output "skipped                  : $($stat.NoApi + $stat.NoTable)"
if ($skipped.Count) { $skipped | ForEach-Object { "   SKIP $_" } }
Write-Output ""
Write-Output "=== events with the most rows added (top 20) ==="
$report | Sort-Object { -$_.Added } | Select-Object -First 20 | ForEach-Object { "  {0,-46} class={1,-38} had={2,2} +{3,3}" -f $_.Event, $_.Class, $_.Had, $_.Added }

if ($Apply) {
  $out = ($lines -join $eol)
  [System.IO.File]::WriteAllText($texPath, $out, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output ""
  Write-Output "WROTE $texPath ($($out.Length) chars)"
} else {
  Write-Output ""
  Write-Output "(dry run -- nothing written)"
}
