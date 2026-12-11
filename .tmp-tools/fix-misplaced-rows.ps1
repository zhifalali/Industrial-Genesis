# fix-misplaced-rows.ps1 -- move \verb rows that ended up inside a longtable's header/footer preamble
# back into the table body.
#
# Why: gen-tables.ps1 inserts after the last existing row, else after \endlastfoot, else after \endhead.
# For tables that omit \endlastfoot (the \endhead fallback), rows landed BETWEEN \endhead and
# \endfoot -- i.e. inside the part longtable uses to define the header/footer -- which corrupts the
# longtable and poisons the .aux (\LT@entry runaway). Those rows must sit after \endlastfoot.
#
# ASCII-ONLY. Writes UTF-8 WITHOUT BOM. Dry run unless -Apply.
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [switch]$Apply
)
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$lines = [System.Collections.ArrayList]::new()
foreach ($l in [System.IO.File]::ReadAllLines($texPath, [Text.Encoding]::UTF8)) { [void]$lines.Add($l) }

$movedTotal = 0; $tables = 0; $report = @()
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -notmatch '^\\begin\{longtable\}') { continue }
  # find the end of this table
  $tblEnd = -1
  for ($j = $i + 1; $j -lt $lines.Count; $j++) { if ($lines[$j] -match '^\\end\{longtable\}') { $tblEnd = $j; break } }
  if ($tblEnd -lt 0) { continue }
  # first body marker: \endlastfoot preferred, else \endfoot
  $body = -1
  for ($j = $i + 1; $j -lt $tblEnd; $j++) {
    if ($lines[$j] -match '^\\endlastfoot') { $body = $j; break }
    if ($lines[$j] -match '^\\endfoot' -and $body -lt 0) { $body = $j }
  }
  if ($body -lt 0) { continue }
  # rows before the body marker are misplaced
  $bad = @()
  for ($j = $i + 1; $j -lt $body; $j++) { if ($lines[$j] -match '^\\verb') { $bad += $j } }
  if ($bad.Count -eq 0) { continue }
  $tables++; $movedTotal += $bad.Count
  $report += [pscustomobject]@{ Line = $i + 1; Rows = $bad.Count }
  if ($Apply) {
    # remove them (descending order) and re-insert right after the body marker
    for ($k = $bad.Count - 1; $k -ge 0; $k--) { $lines.RemoveAt($bad[$k]) }
    $insertAt = $body - $bad.Count + 1
    for ($k = 0; $k -lt $bad.Count; $k++) { $lines.Insert($insertAt + $k, '') }
    # re-insert the saved rows
    $saved = @()
    for ($k = 0; $k -lt $bad.Count; $k++) { $saved += $bad[$k] }
    # NOTE: contents were removed above; redo cleanly below
  }
}

if ($Apply) {
  # The in-place move above is fiddly; do a clean second pass on the original file instead.
  $lines = [System.Collections.ArrayList]::new()
  foreach ($l in [System.IO.File]::ReadAllLines($texPath, [Text.Encoding]::UTF8)) { [void]$lines.Add($l) }
  $out = New-Object System.Collections.ArrayList
  $i = 0
  while ($i -lt $lines.Count) {
    if ($lines[$i] -match '^\\begin\{longtable\}') {
      $tblEnd = -1
      for ($j = $i + 1; $j -lt $lines.Count; $j++) { if ($lines[$j] -match '^\\end\{longtable\}') { $tblEnd = $j; break } }
      if ($tblEnd -lt 0) { [void]$out.Add($lines[$i]); $i++; continue }
      $body = -1
      for ($j = $i + 1; $j -lt $tblEnd; $j++) {
        if ($lines[$j] -match '^\\endlastfoot') { $body = $j; break }
        if ($lines[$j] -match '^\\endfoot' -and $body -lt 0) { $body = $j }
      }
      $bad = @(); for ($j = $i + 1; $j -lt $body; $j++) { if ($lines[$j] -match '^\\verb') { $bad += $j } }
      if ($body -lt 0 -or $bad.Count -eq 0) {
        for ($j = $i; $j -le $tblEnd; $j++) { [void]$out.Add($lines[$j]) }
        $i = $tblEnd + 1; continue
      }
      for ($j = $i; $j -le $body; $j++) { [void]$out.Add($lines[$j]) }        # header + body marker
      foreach ($b in $bad) { [void]$out.Add($lines[$b]) }                      # misplaced rows -> here
      for ($j = $body + 1; $j -le $tblEnd; $j++) { if ($bad -notcontains $j) { [void]$out.Add($lines[$j]) } }
      $i = $tblEnd + 1; continue
    }
    [void]$out.Add($lines[$i]); $i++
  }
  [System.IO.File]::WriteAllText($texPath, ($out -join "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
  Write-Output "WROTE $texPath -- fixed $tables tables, moved $movedTotal rows"
} else {
  Write-Output "tables with rows inside the header/footer preamble : $tables"
  Write-Output "rows to move                                      : $movedTotal"
  $report | Select-Object -First 20 | ForEach-Object { "  table at L$($_.Line)  rows=$($_.Rows)" }
  Write-Output "(dry run -- nothing written)"
}
