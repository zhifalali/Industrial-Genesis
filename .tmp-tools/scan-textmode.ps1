# scan-textmode.ps1 -- find LaTeX text-mode hazards in the generated fragments.
# Validated scanner: reports how many lines it actually inspected, so a stuck verbatim flag is visible.
# ASCII-ONLY.
param([string]$Root = 'G:\Desktop\Industrial Genesis',
      [string[]]$Files = @('.tmp-tools\java-part.tex', '.tmp-tools\java-used-part.tex'))
foreach ($f in $Files) {
  $p = Join-Path $Root $f
  $L = [System.IO.File]::ReadAllLines($p, [Text.Encoding]::UTF8)
  $inV = $false
  $scanned = 0; $skipped = 0
  $verbNoDelim = @(); $caretLines = @(); $tildeLines = @(); $descBad = @(); $backslashText = @()
  for ($i = 0; $i -lt $L.Count; $i++) {
    $l = $L[$i]
    if ($l -match '^\s*\\begin\{(minted|verbatim|MintedVerbatim)\}') { $inV = $true; $skipped++; continue }
    if ($l -match '^\s*\\end\{(minted|verbatim|MintedVerbatim)\}')   { $inV = $false; $skipped++; continue }
    if ($inV) { $skipped++; continue }
    $scanned++
    # 1. \verb with no delimiter right after the macro
    foreach ($m in [regex]::Matches($l, '\\verb(?![|!+@/])')) {
      $tail = $l.Substring($m.Index)
      $verbNoDelim += [pscustomobject]@{ Line = $i + 1; Snippet = $tail.Substring(0, [Math]::Min(60, $tail.Length)) }
    }
    # 2. table description column
    if ($l -match '^\\verb\|[^|]*\| & (.*)\\\\$') {
      $d = $Matches[1]
      if ($d -match '[\^~]') { $descBad += [pscustomobject]@{ Line = $i + 1; Desc = $d } }
    }
    if ($l -match '\^') { $caretLines += [pscustomobject]@{ Line = $i + 1; Text = $l.Substring(0, [Math]::Min(100, $l.Length)) } }
    if ($l -match '~') { $tildeLines += [pscustomobject]@{ Line = $i + 1; Text = $l.Substring(0, [Math]::Min(100, $l.Length)) } }
  }
  Write-Output "===== $f ====="
  Write-Output "lines total=$($L.Count)  inspected=$scanned  inside-verbatim=$skipped"
  Write-Output "  \verb without delimiter : $($verbNoDelim.Count)"
  $verbNoDelim | Select-Object -First 12 | ForEach-Object { "     L$($_.Line): $($_.Snippet)" }
  Write-Output "  table desc with ^ or ~  : $($descBad.Count)"
  $descBad | Select-Object -First 12 | ForEach-Object { "     L$($_.Line): $($_.Desc)" }
  Write-Output "  any line with ^         : $($caretLines.Count)"
  $caretLines | Select-Object -First 8 | ForEach-Object { "     L$($_.Line): $($_.Text)" }
  Write-Output "  any line with ~         : $($tildeLines.Count)"
  $tildeLines | Select-Object -First 8 | ForEach-Object { "     L$($_.Line): $($_.Text)" }
  Write-Output ""
}
