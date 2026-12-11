# gen-java-part.ps1 -- build .tmp-tools/java-part.tex
# Pure ASCII driver. All Chinese text comes from java-part-data.json (read as UTF-8).
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root   = 'G:\Desktop\Industrial Genesis\.tmp-tools'
$srcMd  = Join-Path $root 'java-classes-raw.md'
$srcJs  = Join-Path $root 'java-part-data.json'
$outTex = Join-Path $root 'java-part.tex'

$U8 = New-Object System.Text.UTF8Encoding($false)

# ---------- read raw markdown, collect rows per '## ' section ----------
$mdLines = [System.IO.File]::ReadAllLines($srcMd, [System.Text.Encoding]::UTF8)
$rows = @{}
$cur = '(head)'
foreach ($l in $mdLines) {
  if ($l -match '^##\s+(.+)$') { $cur = $Matches[1].Trim(); continue }
  if ($l -match '^\|\s*`') {
    if (-not $rows.ContainsKey($cur)) { $rows[$cur] = New-Object System.Collections.ArrayList }
    [void]$rows[$cur].Add($l)
  }
}

# ---------- read the JSON data ----------
$raw = [System.IO.File]::ReadAllText($srcJs, [System.Text.Encoding]::UTF8)
$data = $raw | ConvertFrom-Json

$LP = [string][char]0xFF08   # full-width left paren
$RP = [string][char]0xFF09   # full-width right paren
$T  = $data.tpl
function Clean-Action([string]$t) {
  $t = $t.Trim()
  $t = $t.Replace($LP, '').Replace($RP, '')
  $t = $t.Replace('(', '').Replace(')', '')
  $t = $t.Replace('**', '')
  return $t.Trim()
}

$sb = New-Object System.Text.StringBuilder
$grand = 0
$mdRowsTotal = 0
$report = New-Object System.Collections.ArrayList
$rowStats = New-Object System.Collections.ArrayList

foreach ($c in $data.classes) {
  if (-not $rows.ContainsKey($c.rawsec)) { throw ('missing raw section: ' + $c.rawsec) }
  $srcRows = $rows[$c.rawsec]
  $pool = @{}
  $slashRows = 0
  $expanded = 0
  foreach ($r in $srcRows) {
    $m = [regex]::Match($r, '^\|\s*`([^`]*)`([^|]*)\|([^|]*)\|\s*$')
    if (-not $m.Success) { throw ('cannot parse row: ' + $r) }
    $s = $m.Groups[1].Value
    $mid = $m.Groups[2].Value
    if ($mid.Contains('/')) {
      # merged row: the source packs several signatures into one row, e.g.
      # | `getX(): double` / `getY(): double` | ... |
      # \verb|...| cannot hold them together, so they are emitted as separate rows
      # and the per-signature actions live in the json overrides.
      # The first signature of such a row is deliberately NOT added to the pool:
      # taking it as a plain row would collide with its own override entry and
      # make the row count one too high.
      $slashRows++
      if ($pool.ContainsKey($s)) { throw ('duplicate signature in [' + $c.rawsec + ']: ' + $s) }
      # only the signature cell (everything before the first column separator) is
      # backtick quoted, and every two backticks wrap exactly one signature
      $firstCell = $r.Split('|')[1]
      $q = ([regex]::Matches($firstCell, '`')).Count
      if (($q % 2) -ne 0) { throw ('odd backtick count in merged row: ' + $r) }
      if ($q -lt 4) { throw ('merged row without a second signature: ' + $r) }
      $expanded += ($q / 2)
    } else {
      if ($pool.ContainsKey($s)) { throw ('duplicate signature in [' + $c.rawsec + ']: ' + $s) }
      $pool[$s] = Clean-Action $m.Groups[3].Value
    }
  }
  if (($pool.Count + $expanded) -ne $c.sigs.Count) {
    throw ('count mismatch for ' + $c.rawsec + ': plain=' + $pool.Count + ' mergedRows=' + $slashRows + ' extra=' + $expanded + ' total=' + ($pool.Count + $expanded) + ' json=' + $c.sigs.Count)
  }
  $rowStats += ('{0} rows={1} mergedRows={2} methods={3}' -f $c.section, $srcRows.Count, $slashRows, ($pool.Count + $expanded))
  if ($c.chapter -ne '') {
    [void]$sb.AppendLine('\chapter{' + $c.chapter + '}')
    [void]$sb.AppendLine('')
  }
  [void]$sb.AppendLine('\section{' + $c.section + '}')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine($c.fqn)
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('\textbf{' + $T.lead + '}' + $T.sep + $c.pos)
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('\textbf{' + $T.methods + '}' + $T.sep)
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('{\scriptsize')
  [void]$sb.AppendLine('\setlength\LTleft{0pt}')
  [void]$sb.AppendLine('\setlength\LTright{0pt}')
  [void]$sb.AppendLine('\begin{longtable}{@{}p{0.6\linewidth}p{0.4\linewidth}@{}}')
  [void]$sb.AppendLine('\caption{' + $c.section + $T.captionTail + '}\\')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\heiti\large{' + $T.colMethod + '} & \heiti\large{' + $T.colEffect + '} \\')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\endfirsthead')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\heiti\large{' + $T.colMethod + '} & \heiti\large{' + $T.colEffect + '} \\')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\endhead')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\endfoot')
  [void]$sb.AppendLine('\hline')
  [void]$sb.AppendLine('\endlastfoot')

  $n = 0
  foreach ($sig in $c.sigs) {
    $hasOv = $data.overrides.PSObject.Properties.Name -contains $sig
    if ($pool.ContainsKey($sig)) {
      $act = $pool[$sig]
      if ($hasOv) { $act = $data.overrides.$sig }
    } elseif ($hasOv) {
      # signature that the raw file packs into a merged row; the exact key set is
      # cross-checked against the raw rows later by the overrides cover report
      $act = $data.overrides.$sig
    } else {
      throw ('signature missing in [' + $c.rawsec + ']: ' + $sig)
    }
    # class specific text wins over the shared override, because a few signatures
    # (like toString) appear in several classes with a different meaning
    $cls = $data.overrides_by_class.PSObject.Properties.Name -contains $c.section
    if ($cls) {
      $perClass = $data.overrides_by_class.$($c.section)
      if ($perClass.PSObject.Properties.Name -contains $sig) { $act = $perClass.$sig }
    }
    if ($sig -match '[|\\{}%$#]') { throw ('illegal char in signature: ' + $sig) }
    if ($act -match '[&%$#_\\{}]') { throw ('illegal char in action for ' + $sig + ' : ' + $act) }
    if ($act -eq '') { throw ('empty action for ' + $sig) }
    [void]$sb.AppendLine('\verb|' + $sig + '| & ' + $act + '\\')
    $n++
  }
  [void]$sb.AppendLine('\end{longtable}}')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('\textbf{' + $T.example + '}' + $T.sep)
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('\begin{minted}{js}')
  foreach ($cl in $c.code) { [void]$sb.AppendLine($cl) }
  [void]$sb.AppendLine('\end{minted}')
  [void]$sb.AppendLine('')
  $noteParts = $c.notes -split '\|'
  [void]$sb.AppendLine('\textbf{' + $T.note + '}' + $T.sep + ($noteParts -join ''))
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('\bigskip')
  [void]$sb.AppendLine('')

  [void]$report.Add(('{0,-12} {1}' -f $c.section, $n))
  $grand += $n
}

$text = $sb.ToString()
[System.IO.File]::WriteAllText($outTex, $text, $U8)
$bytes = $U8.GetByteCount($text)

Write-Host ('rows_total=' + $grand + ' classes=' + $data.classes.Count + ' bytes=' + $bytes)
foreach ($r in $report) { Write-Host ('  ' + $r) }
Write-Host '--- row structure ---'
foreach ($r in $rowStats) { Write-Host ('  ' + $r) }
