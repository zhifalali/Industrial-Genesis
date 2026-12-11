# fix-folders.ps1 -- rewrite the "folder annotation" line of every event subsection in kubejs.tex
# so it matches the ProbeJS docs' "Valid script types" (the authoritative source).
#
# ASCII-ONLY (PS 5.1 reads BOM-less .ps1 as ANSI/GBK; Chinese literals use [char] escapes).
# Writes UTF-8 WITHOUT BOM (a BOM would make pdfLaTeX fail on U+FEFF).
#
# Usage:
#   & .\fix-folders.ps1            # dry run: print planned changes only
#   & .\fix-folders.ps1 -Apply     # write the file
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [switch]$Apply
)
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$mdRoot  = Join-Path $Root '.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'

# --- Chinese literals as ASCII-only char escapes ---
$KW_FOLDER = [string]([char]0x6587) + [char]0x4EF6 + [char]0x5939 + [char]0xFF1A   # folder + fullwidth colon
$SEP       = [string][char]0x3001                                                  # ideographic comma
$LBL_SERVER  = '\textbf{server\_scripts}'
$LBL_CLIENT  = '\textbf{client\_scripts}'
$LBL_STARTUP = '\textbf{startup\_scripts}'

$raw = [System.IO.File]::ReadAllText($texPath, [Text.Encoding]::UTF8)
$bom = ([System.IO.File]::ReadAllBytes($texPath)[0..2] -join ',') -eq '239,187,191'
$eol = if ($raw.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.ArrayList]::new()
foreach ($l in ($raw -split "`r`n|`n")) { [void]$lines.Add($l) }

# locate the event part .. java part window
$partStart = -1; $partEnd = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($partStart -lt 0 -and $lines[$i] -match '^\\part\{\u4E8B\u4EF6\}') { $partStart = $i }
  elseif ($partStart -ge 0 -and $lines[$i] -cmatch '^\\part\{java') { $partEnd = $i; break }
}

$sect = ''; $changes = @(); $skipped = @(); $same = 0; $noMd = 0
for ($i = $partStart; $i -lt $partEnd; $i++) {
  if ($lines[$i] -match '^\\section\{([^}]*)\}') { $sect = $Matches[1]; continue }
  if ($lines[$i] -notmatch '^\\subsection\{([^}]*)\}') { continue }
  $sub = $Matches[1]
  $annIdx = $i + 1
  if ($annIdx -ge $lines.Count -or $lines[$annIdx] -notmatch '^(.+?)\uFF1A(.*)$') { $skipped += "$sect/$sub (no annotation line)"; continue }
  $cur = $Matches[2]
  $mdPath = Join-Path $mdRoot ("$sect/$sub.md")
  if (-not (Test-Path $mdPath)) { $noMd++; $skipped += "$sect/$sub (no md)"; continue }
  $m = [regex]::Match([System.IO.File]::ReadAllText($mdPath, [Text.Encoding]::UTF8), '- Valid script types:\s*\[([^\]]*)\]')
  if (-not $m.Success) { $skipped += "$sect/$sub (no Valid script types)"; continue }
  $types = @($m.Groups[1].Value -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
  $lbls = @()
  foreach ($t in $types) {
    switch ($t) {
      'SERVER'  { $lbls += $LBL_SERVER }
      'CLIENT'  { $lbls += $LBL_CLIENT }
      'STARTUP' { $lbls += $LBL_STARTUP }
      default   { $lbls += "??$t" }
    }
  }
  $new = $KW_FOLDER + ($lbls -join $SEP)
  if ($cur.Trim() -eq ($lbls -join $SEP)) { $same++; continue }
  # normalize for comparison: which folders are named
  $oldSet = @(); foreach ($p in 'server', 'client', 'startup') { if ($cur -match $p) { $oldSet += $p } }
  $newSet = @(); foreach ($p in 'server', 'client', 'startup') { if ($new -match $p) { $newSet += $p } }
  $verdict = if (($oldSet -join ',') -eq ($newSet -join ',')) { 'ORDER-ONLY' } else { 'CHANGED' }
  $changes += [pscustomobject]@{ Line = $annIdx + 1; Event = "$sect/$sub"; Kind = $verdict; Old = $oldSet -join '+'; New = ($types -join '+') }
  if ($Apply) { $lines[$annIdx] = $new }
}

Write-Output "tex BOM present      : $bom"
Write-Output "line ending detected : $(if ($eol -eq "`r`n") { 'CRLF' } else { 'LF' })"
Write-Output "event part lines     : $($partStart+1) .. $($partEnd+1)"
Write-Output "annotation already OK: $same"
Write-Output "planned changes      : $($changes.Count)"
Write-Output "skipped              : $($skipped.Count)"
if ($skipped.Count) { $skipped | ForEach-Object { "   SKIP $_" } }
Write-Output ""
$changes | Group-Object Kind | ForEach-Object { "  $($_.Name): $($_.Count)" }
Write-Output ""
Write-Output "=== changed lines (set differs) ==="
$changes | Where-Object { $_.Kind -eq 'CHANGED' } | ForEach-Object { "  L{0,-6} {1,-45} {2,-14} -> {3}" -f $_.Line, $_.Event, $_.Old, $_.New }
Write-Output ""
Write-Output "=== order-only lines (same folders, different order) -- first 12 ==="
$changes | Where-Object { $_.Kind -eq 'ORDER-ONLY' } | Select-Object -First 12 | ForEach-Object { "  L{0,-6} {1,-45} {2,-14} -> {3}" -f $_.Line, $_.Event, $_.Old, $_.New }

if ($Apply) {
  $out = ($lines -join $eol)
  [System.IO.File]::WriteAllText($texPath, $out, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output ""
  Write-Output "WROTE $texPath  ($($out.Length) chars)"
} else {
  Write-Output ""
  Write-Output "(dry run -- nothing written)"
}
