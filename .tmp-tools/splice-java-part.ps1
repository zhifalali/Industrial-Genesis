# splice-java-part.ps1 -- replace the body of \part{java类} in kubejs.tex with generated LaTeX.
#
# Keeps the \part{java类} line and everything from \part{KubeJS实例} onwards untouched; everything
# between them is replaced by the concatenation of the given fragment files.
# ASCII-ONLY. Writes UTF-8 WITHOUT BOM. Dry run unless -Apply.
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [string[]]$Fragment = @('.tmp-tools\java-part.tex', '.tmp-tools\java-used-part.tex'),
  [switch]$Apply
)
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$lines = [System.Collections.ArrayList]::new()
foreach ($l in [System.IO.File]::ReadAllLines($texPath, [Text.Encoding]::UTF8)) { [void]$lines.Add($l) }

$startIdx = -1; $endIdx = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($startIdx -lt 0 -and $lines[$i] -cmatch '^\\part\{java') { $startIdx = $i }
  elseif ($startIdx -ge 0 -and $lines[$i] -match '^\\part\{KubeJS') { $endIdx = $i; break }
}
if ($startIdx -lt 0) { throw 'part{java...} not found' }
if ($endIdx -lt 0) { throw 'part{KubeJS...} not found (end of java part)' }

Write-Output "java part   : lines $($startIdx+1) .. $($endIdx+1)  (body to replace: $($endIdx - $startIdx - 1) lines)"

$newBody = New-Object System.Collections.ArrayList
[void]$newBody.Add('')
foreach ($frag in $Fragment) {
  $p = Join-Path $Root $frag
  if (-not (Test-Path $p)) { Write-Output "  MISSING fragment: $frag (skipped)"; continue }
  $fl = [System.IO.File]::ReadAllLines($p, [Text.Encoding]::UTF8)
  [void]$newBody.Add('% ===== ' + (Split-Path $frag -Leaf) + ' =====')
  foreach ($l in $fl) { [void]$newBody.Add($l) }
  [void]$newBody.Add('')
  Write-Output "  + $frag ($($fl.Count) lines)"
}

Write-Output "new body    : $($newBody.Count) lines"

if ($Apply) {
  $out = New-Object System.Collections.ArrayList
  for ($i = 0; $i -le $startIdx; $i++) { [void]$out.Add($lines[$i]) }
  foreach ($l in $newBody) { [void]$out.Add($l) }
  for ($i = $endIdx; $i -lt $lines.Count; $i++) { [void]$out.Add($lines[$i]) }
  [System.IO.File]::WriteAllText($texPath, ($out -join "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
  Write-Output "WROTE $texPath -- $($lines.Count) -> $($out.Count) lines"
} else {
  Write-Output "(dry run -- nothing written)"
}
