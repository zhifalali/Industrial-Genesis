# verify-tables.ps1 -- strict completeness check for the generated event tables.
#
# Compares, per event, the SET of signatures in the ProbeJS md against the SET documented in the tex.
# Row-count comparison is not enough (a deduped overload can legitimately reduce the row count).
# READ-ONLY. ASCII-ONLY.
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [int]$ShowMissing = 15
)
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$mdRoot  = Join-Path $Root '.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'

function Param-Count([string]$p) {
  if ([string]::IsNullOrWhiteSpace($p)) { return 0 }
  return @($p -split ',').Count
}

# --- md side ---
function Md-Sigs([string]$path) {
  $L = [System.IO.File]::ReadAllLines($path, [Text.Encoding]::UTF8)
  $sigs = @{}; $mode = ''
  foreach ($l in $L) {
    if     ($l -match '^### Available methods:') { $mode = 'm'; continue }
    elseif ($l -match '^### ')                   { $mode = '' }
    elseif ($mode -eq 'm' -and $l.TrimStart().StartsWith('|')) {
      $c = @($l.Trim().Trim('|') -split '\|' | ForEach-Object { $_.Trim() })
      if ($c.Count -ge 3 -and $c[0] -ne 'Name' -and $c[0] -notmatch '^-+$') {
        $params = $c[1]
        $n = Param-Count $params
        $sigs["$($c[0])/$n"] = $true
      }
    }
  }
  return $sigs
}

# --- tex side: walk the event part, per subsection collect \verb signatures ---
$lines = [System.IO.File]::ReadAllLines($texPath, [Text.Encoding]::UTF8)
$sect = ''; $sub = $null; $cur = $null
$tex = @{}
for ($i = 0; $i -lt $lines.Count; $i++) {
  $l = $lines[$i]
  if ($l -cmatch '^\\part\{java') { break }
  if ($l -match '^\\section\{([^}]*)\}') { $sect = $Matches[1]; $cur = $null; continue }
  if ($l -match '^\\subsection\{([^}]*)\}') {
    $sub = $Matches[1]; $cur = @{}
    $tex["$sect/$sub"] = $cur
    continue
  }
  if ($null -ne $cur -and $l -match '^\\verb\|([^|]*)\|') {
    $sig = $Matches[1]
    if ($sig -match '^\s*([A-Za-z_$][\w$]*)\s*\((.*)\)') {
      $cur["$($Matches[1])/$(Param-Count $Matches[2])"] = $true
    }
  }
}

$tot = 0; $bad = 0; $missingTotal = 0; $details = @(); $notEvent = 0
foreach ($k in ($tex.Keys | Sort-Object)) {
  $mdPath = Join-Path $mdRoot ($k + '.md')
  # subsections outside the event part (the JS tutorial) have no ProbeJS doc -> not events
  if (-not (Test-Path $mdPath)) { $notEvent++; continue }
  $tot++
  $md = Md-Sigs $mdPath
  $miss = @($md.Keys | Where-Object { -not $tex[$k].ContainsKey($_) })
  if ($miss.Count -gt 0) {
    $bad++; $missingTotal += $miss.Count
    $details += [pscustomobject]@{ Event = $k; Miss = ($miss -join ' '); N = $miss.Count }
  }
}

Write-Output "non-event subsections     : $notEvent (skipped)"
Write-Output "event subsections checked : $tot"
Write-Output "events with missing sigs  : $bad"
Write-Output "total missing signatures  : $missingTotal"
Write-Output ""
if ($details.Count) {
  Write-Output "=== first $ShowMissing events with gaps ==="
  $details | Select-Object -First $ShowMissing | ForEach-Object { "  {0,-46} n={1}  {2}" -f $_.Event, $_.N, $_.Miss }
}
Write-Output ""
# per-event documented-signature counts, as a sanity histogram
$hist = $tex.GetEnumerator() | ForEach-Object { [pscustomobject]@{ Event = $_.Key; N = $_.Value.Count } }
Write-Output "documented signatures per event: min=$(($hist | Measure-Object N -Minimum).Minimum) max=$(($hist | Measure-Object N -Maximum).Maximum) avg=$([math]::Round(($hist | Measure-Object N -Average).Average,1)) total=$(($hist | Measure-Object N -Sum).Sum)"
