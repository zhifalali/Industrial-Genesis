# check-java-part.ps1 -- independent self check of .tmp-tools/java-part.tex
# Pure ASCII. Run: pwsh -File check-java-part.ps1
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root  = 'G:\Desktop\Industrial Genesis\.tmp-tools'
$tex   = Join-Path $root 'java-part.tex'
$md    = Join-Path $root 'java-classes-raw.md'

$fails = 0
function Check([string]$name, [bool]$ok, [string]$detail) {
  if ($ok) { Write-Host ('PASS  ' + $name + '  ' + $detail) }
  else     { Write-Host ('FAIL  ' + $name + '  ' + $detail); $script:fails++ }
}

$bytes = [System.IO.File]::ReadAllBytes($tex)
$text  = [System.IO.File]::ReadAllText($tex, [System.Text.Encoding]::UTF8)
$lines = $text -split "`r?`n"

# ---------- info ----------
$fi = New-Object System.IO.FileInfo $tex
Write-Host ('file      : ' + $tex)
Write-Host ('size      : ' + $fi.Length + ' bytes')
Write-Host ('lines     : ' + $lines.Count)
$bom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)
Write-Host ('bom       : ' + $bom)
Write-Host ''

# ---------- 1. verb pipe pairing ----------
$verbLines = @($lines | Where-Object { $_.Contains('\verb|') })
$badVerb = @()
foreach ($l in $verbLines) { if (([regex]::Matches($l, '\|')).Count -ne 2) { $badVerb += $l } }
Check 'check1 \verb pipe pairing' ($badVerb.Count -eq 0) ('rows=' + $verbLines.Count + ' bad=' + $badVerb.Count)
foreach ($b in $badVerb) { Write-Host ('      ' + $b) }

# ---------- 2. environment pairing ----------
$ltBegin = ([regex]::Matches($text, '\\begin\{longtable\}')).Count
$ltEnd   = ([regex]::Matches($text, '\\end\{longtable\}')).Count
Check 'check2a longtable pairing' ($ltBegin -eq $ltEnd -and $ltBegin -eq 7) ('begin=' + $ltBegin + ' end=' + $ltEnd)
$mBegin = ([regex]::Matches($text, '\\begin\{minted\}')).Count
$mEnd   = ([regex]::Matches($text, '\\end\{minted\}')).Count
Check 'check2b minted pairing' ($mBegin -eq $mEnd -and $mBegin -eq 7) ('begin=' + $mBegin + ' end=' + $mEnd)

# ---------- 3. action cells free of & % $ # _ { } backslash ----------
$badAct = @()
foreach ($l in $verbLines) {
  # a row is: \verb|<sig>| & <action>\\
  $m = [regex]::Match($l, '^\\verb\|[^|]*\|\s&\s(.*)\\\\$')
  if (-not $m.Success) { $badAct += ('BAD ROW SHAPE: ' + $l); continue }
  $act = $m.Groups[1].Value
  if ($act -match '[&%$#_\\{}]') { $badAct += $l }
  if ($act.Trim() -eq '') { $badAct += ('EMPTY ACTION: ' + $l) }
}
Check 'check3 action cells clean' ($badAct.Count -eq 0) ('bad=' + $badAct.Count)
foreach ($b in $badAct) { Write-Host ('      ' + $b) }

# ---------- 4. non BMP characters ----------
$surrogates = ([regex]::Matches($text, '[\uD800-\uDFFF]')).Count
$nonBmp     = ([regex]::Matches($text, '[\uD800-\uDBFF][\uDC00-\uDFFF]')).Count
Check 'check4 no non BMP chars' ($surrogates -eq 0) ('surrogates=' + $surrogates + ' pairs=' + $nonBmp)

# ---------- 5. row counts vs source ----------
$mdLines = [System.IO.File]::ReadAllLines($md, [System.Text.Encoding]::UTF8)
$cur = '(head)'
$src = @{}
foreach ($l in $mdLines) {
  if ($l -match '^##\s+(.+)$') { $cur = $Matches[1].Trim(); continue }
  if ($l -match '^\|\s*`') {
    if (-not $src.ContainsKey($cur)) { $src[$cur] = New-Object System.Collections.ArrayList }
    [void]$src[$cur].Add($l)
  }
}
$sections = @('java.math.BigInteger','java.math.BigDecimal','net.minecraft.world.item.Item',
              'net.minecraft.world.level.block.Block','net.minecraft.world.entity.Entity',
              'net.minecraft.world.phys.AABB','dev.latvian.mods.kubejs.util.JsonIO')
$srcRows = 0
$srcMethods = 0
$srcSigs = New-Object System.Collections.ArrayList
foreach ($s in $sections) {
  $srcRows += $src[$s].Count
  foreach ($r in $src[$s]) {
    $m = [regex]::Match($r, '^\|\s*`([^`]*)`([^|]*)\|')
    [void]$srcSigs.Add($m.Groups[1].Value)
    foreach ($mm in [regex]::Matches($m.Groups[2].Value, '`([^`]*)`')) { [void]$srcSigs.Add($mm.Groups[1].Value.Trim()) }
  }
}
$srcMethods = $srcSigs.Count

$texSigs = New-Object System.Collections.ArrayList
foreach ($l in $verbLines) {
  $m = [regex]::Match($l, '^\\verb\|([^|]*)\|')
  [void]$texSigs.Add($m.Groups[1].Value)
}
Write-Host ('source    : rows=' + $srcRows + ' methods=' + $srcMethods)
Write-Host ('output    : rows=' + $texSigs.Count)
$missing = @($srcSigs | Where-Object { $texSigs -notcontains $_ })
$extra   = @($texSigs | Where-Object { $srcSigs -notcontains $_ })
Check 'check5a output covers source signatures' ($missing.Count -eq 0) ('missing=' + $missing.Count + ' extra=' + $extra.Count)
foreach ($x in $missing) { Write-Host ('      MISSING: ' + $x) }
foreach ($x in $extra)   { Write-Host ('      EXTRA  : ' + $x) }
Check 'check5b source 367 rows expanded to 376 signatures' ($srcRows -eq 367 -and $srcMethods -eq 376) ('rows=' + $srcRows + ' methods=' + $srcMethods)
Check 'check5c output row count equals source expansion' ($texSigs.Count -eq $srcMethods) ('out=' + $texSigs.Count + ' expected=' + $srcMethods)

# ---------- 6. duplicate signatures inside one section ----------
$secNames = @('BigInteger','BigDecimal','Item','Block','Entity','AABB','JsonIO')
$perSection = @{}
$curSec = ''
foreach ($l in $lines) {
  $sm = [regex]::Match($l, '^\\section\{([^}]*)\}')
  if ($sm.Success) { $curSec = $sm.Groups[1].Value; $perSection[$curSec] = New-Object System.Collections.ArrayList; continue }
  $vm = [regex]::Match($l, '^\\verb\|([^|]*)\|')
  if ($vm.Success -and $curSec -ne '') { [void]$perSection[$curSec].Add($vm.Groups[1].Value) }
}
$dup = @()
foreach ($k in $perSection.Keys) {
  foreach ($g in ($perSection[$k] | Group-Object | Where-Object { $_.Count -gt 1 })) { $dup += ($k + ': ' + $g.Name + ' x' + $g.Count) }
}
Check 'check6 no duplicate signature inside a section' ($dup.Count -eq 0) ('dups=' + $dup.Count)
foreach ($d in $dup) { Write-Host ('      ' + $d) }
$secCountLine = ($secNames | ForEach-Object { $_ + '=' + $perSection[$_].Count }) -join ' '
Write-Host ('per-section rows: ' + $secCountLine)

# ---------- 7. structural expectations ----------
$chapters = @($lines | Where-Object { $_ -match '^\\chapter\{' })
$sectionsOut = @($lines | Where-Object { $_ -match '^\\section\{' })
$parts = @($lines | Where-Object { $_ -match '^\\part' })
Check 'check7a chapters' ($chapters.Count -eq 3) ($chapters -join ' / ')
Check 'check7b sections' ($sectionsOut.Count -eq 7) (($sectionsOut | ForEach-Object { $_ -replace '\\section\{','' -replace '\}','' }) -join ',')
Check 'check7c no part line' ($parts.Count -eq 0) ('part lines=' + $parts.Count)
Check 'check7d first line is the first chapter' ($lines[0] -eq '\chapter{' + [char]0x6570 + [char]0x5B66 + [char]0x76F8 + [char]0x5173 + '}') ('line0=' + $lines[0])
$tbCount = ([regex]::Matches($text, '\\textbf\{')).Count
Check 'check7e four labels per section' ($tbCount -eq 28) ('textbf count=' + $tbCount)
$bigskip = ([regex]::Matches($text, '\\bigskip')).Count
Check 'check7f bigskip between sections' ($bigskip -eq 7) ('bigskip count=' + $bigskip)
$caps = @($lines | Where-Object { $_ -match '^\\caption\{' })
Check 'check7g captions' ($caps.Count -eq 7) (($caps | ForEach-Object { $_ -replace '\\caption\{','' -replace '\}\\\\','' }) -join ' / ')

# ---------- 8. braces balanced ----------
$open  = ([regex]::Matches($text, '\{')).Count
$close = ([regex]::Matches($text, '\}')).Count
Check 'check8 braces balanced' ($open -eq $close) ('open=' + $open + ' close=' + $close)

Write-Host ''
if ($fails -eq 0) { Write-Host 'ALL CHECKS PASSED' } else { Write-Host ('FAILED CHECKS: ' + $fails) }
