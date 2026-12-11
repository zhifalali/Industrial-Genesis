# dedup-rows.ps1 -- remove duplicate \verb rows inside each event table of kubejs.tex.
#
# Context: the first three passes of gen-tables.ps1 re-appended FIELD rows (they carry no parentheses,
# so the generator's "already documented" scan never saw them). This drops later copies, keeping the
# first occurrence and preserving order. READ-ONLY unless -Apply.
# ASCII-ONLY. Writes UTF-8 WITHOUT BOM.
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [switch]$Apply
)
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$raw = [System.IO.File]::ReadAllText($texPath, [Text.Encoding]::UTF8)
$eol = if ($raw.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.ArrayList]::new()
foreach ($l in ($raw -split "`r`n|`n")) { [void]$lines.Add($l) }

$drop = @{}
$sect = ''; $sub = $null; $seen = $null
$perEvent = @{}
for ($i = 0; $i -lt $lines.Count; $i++) {
  $l = $lines[$i]
  if ($l -cmatch '^\\part\{java') { break }
  if ($l -match '^\\section\{([^}]*)\}') { $sect = $Matches[1]; $sub = $null; $seen = $null; continue }
  if ($l -match '^\\subsection\{([^}]*)\}') { $sub = $Matches[1]; $seen = @{}; continue }
  if ($null -eq $seen) { continue }
  if ($l -match '^\\verb\|([^|]*)\|') {
    $sig = $Matches[1].Trim()
    if ($seen.ContainsKey($sig)) {
      $drop[$i] = $true
      $k = "$sect/$sub"
      if (-not $perEvent.ContainsKey($k)) { $perEvent[$k] = 0 }
      $perEvent[$k]++
    } else { $seen[$sig] = $true }
  }
}

Write-Output "duplicate rows found : $($drop.Count)"
Write-Output "events affected      : $($perEvent.Count)"
if ($perEvent.Count) {
  $perEvent.GetEnumerator() | Sort-Object { -$_.Value } | Select-Object -First 12 | ForEach-Object { "  {0,-46} {1}" -f $_.Key, $_.Value }
}

if ($Apply -and $drop.Count) {
  $out = New-Object System.Collections.ArrayList
  for ($i = 0; $i -lt $lines.Count; $i++) { if (-not $drop.ContainsKey($i)) { [void]$out.Add($lines[$i]) } }
  [System.IO.File]::WriteAllText($texPath, ($out -join $eol), (New-Object System.Text.UTF8Encoding($false)))
  Write-Output ""
  Write-Output "WROTE $texPath -- removed $($drop.Count) lines, $($lines.Count) -> $($out.Count)"
} elseif ($Apply) {
  Write-Output "nothing to remove"
} else {
  Write-Output "(dry run -- nothing written)"
}
