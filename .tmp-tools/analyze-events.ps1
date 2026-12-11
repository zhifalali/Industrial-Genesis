# analyze-events.ps1 -- align kubejs.tex event subsections against the instance ProbeJS event docs.
# READ-ONLY: produces a gap list, modifies nothing.
# ASCII-ONLY on purpose: Windows PowerShell 5.1 reads BOM-less .ps1 as ANSI/GBK, which would
# mangle non-ASCII literals (this file must stay ASCII; Chinese matching uses \uXXXX regex escapes).
# Usage: & .\analyze-events.ps1
param(
  [string]$Root = 'G:\Desktop\Industrial Genesis',
  [string]$OutDir = ''
)
if (-not $OutDir) { $OutDir = Join-Path $Root '.tmp-tools' }
$texPath = Join-Path $Root 'kubejs-word\kubejs.tex'
$mdRoot  = Join-Path $Root '.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'

# Chinese literals used by the .tex, as regex escapes:
#   \u4E8B\u4EF6            = event        (\part{event})
#   \u0050\u0061\u0072\u0074 = Part
# NOTE: PowerShell -match is CASE-INSENSITIVE by default -- '^\\part\{java' would also hit
# '\part{JavaScript...}'. Match the java part case-sensitively.
$partEvent = '^\\part\{\u4E8B\u4EF6\}'          # \part{<event>}
$partJava  = '^\\part\{java'                     # \part{java...}  (case-sensitive!)
$folderKw  = '^\u6587\u4EF6\u5939\uFF1A(.*)$'    # <folder>:(...)

$tex = Get-Content -LiteralPath $texPath -Encoding UTF8
$partLine = ($tex | Select-String -Pattern $partEvent | Select-Object -First 1).LineNumber
$javaLine = ($tex | Select-String -CaseSensitive -Pattern $partJava | Select-Object -First 1).LineNumber
if (-not $partLine) { throw "event part not found in tex" }
if (-not $javaLine) { throw "java part not found in tex" }

$rec = @{}
$cur = $null; $sect = $null
for ($i = $partLine; $i -lt $javaLine - 1; $i++) {
  $l = $tex[$i]
  if ($l -match '^\\section\{([^}]*)\}') { $sect = $Matches[1]; $cur = $null }
  elseif ($l -match '^\\subsection\{([^}]*)\}') {
    $cur = New-Object System.Collections.Specialized.OrderedDictionary
    $cur.Add('Section', $sect); $cur.Add('Sub', $Matches[1]); $cur.Add('Line', $i + 1)
    $cur.Add('TexFolderRaw', ''); $cur.Add('TexFolders', ''); $cur.Add('TexRows', 0)
    $cur.Add('TexTable', $false); $cur.Add('TexExample', $false)
    $rec["$sect/$($Matches[1])"] = $cur
  }
  elseif ($null -ne $cur) {
    if ($l -match $folderKw) {
      $raw = $Matches[1]
      $cur['TexFolderRaw'] = $raw
      $f = @()
      if ($raw -match 'server')  { $f += 'SERVER' }
      if ($raw -match 'client')  { $f += 'CLIENT' }
      if ($raw -match 'startup') { $f += 'STARTUP' }
      $cur['TexFolders'] = ($f -join ',')
    }
    elseif ($l -match '^\\begin\{longtable\}') { $cur['TexTable'] = $true }
    elseif ($l -match '^\\verb') { $cur['TexRows'] = $cur['TexRows'] + 1 }
    elseif ($l -match '^\\begin\{minted\}\{js\}') { $cur['TexExample'] = $true }
  }
}

function Read-Md([string]$p) {
  $L = [System.IO.File]::ReadAllLines($p, [Text.Encoding]::UTF8)
  $types = ''; $cls = ''; $methods = 0; $fields = 0; $inM = $false; $inF = $false
  foreach ($l in $L) {
    if     ($l -match '^- Valid script types:\s*\[([^\]]*)\]') { $types = ($Matches[1] -replace '\s', '') }
    elseif ($l -match '^- Event class:\s*\[([^\]]+)\]')        { $cls = $Matches[1] }
    elseif ($l -match '^### Available fields:')  { $inF = $true;  $inM = $false }
    elseif ($l -match '^### Available methods:') { $inM = $true;  $inF = $false }
    elseif ($l -match '^### ')                   { $inM = $false; $inF = $false }
    elseif ($inM -and $l -match '^\|\s*([A-Za-z_$][\w$]*)\s*\|') { $methods++ }
    elseif ($inF -and $l -match '^\|\s*([A-Za-z_$][\w$]*)\s*\|') { $fields++ }
  }
  [pscustomobject]@{ Types = $types; Class = $cls; MdMethods = $methods; MdFields = $fields }
}

$rows = @()
foreach ($k in ($rec.Keys | Sort-Object)) {
  $t = $rec[$k]
  $mdPath = Join-Path $mdRoot ($k + '.md')
  $md = if (Test-Path $mdPath) { Read-Md $mdPath } else { [pscustomobject]@{ Types = 'MISSING'; Class = ''; MdMethods = -1; MdFields = -1 } }
  $rows += [pscustomobject]@{
    Event      = $k
    TexLine    = $t.Line
    TexFolders = $t.TexFolders
    MdTypes    = $md.Types
    FolderOK   = ($t.TexFolders -eq $md.Types)
    TexRows    = $t.TexRows
    MdMethods  = $md.MdMethods
    RowsOK     = ($t.TexRows -ge $md.MdMethods)
    Class      = $md.Class
    HasTable   = $t.TexTable
    HasExample = $t.TexExample
  }
}

Write-Output "event subsections in tex : $($rows.Count)"
$folderBad = @($rows | Where-Object { -not $_.FolderOK })
$rowsBad   = @($rows | Where-Object { -not $_.RowsOK })
$emptyTab  = @($rows | Where-Object { $_.TexRows -eq 0 })
$missingMd = @($rows | Where-Object { $_.MdTypes -eq 'MISSING' })
Write-Output "folder annotation mismatch : $($folderBad.Count)"
Write-Output "method table short of md  : $($rowsBad.Count)   (completely empty: $($emptyTab.Count))"
Write-Output "md file missing           : $($missingMd.Count)"
Write-Output ""
Write-Output "=== method-table gap (top 30 by deficit) ==="
$rowsBad | Sort-Object { $_.MdMethods - $_.TexRows } -Descending | Select-Object -First 30 |
  ForEach-Object { "{0,-45} texRows={1,3} mdMethods={2,3} deficit={3,3}  class={4}" -f $_.Event, $_.TexRows, $_.MdMethods, ($_.MdMethods - $_.TexRows), $_.Class }
Write-Output ""
Write-Output "=== folder annotation mismatches (all) ==="
$folderBad | ForEach-Object { "{0,-45} tex=[{1}] md=[{2}]" -f $_.Event, $_.TexFolders, $_.MdTypes }
Write-Output ""
Write-Output "=== empty method tables (all) ==="
$emptyTab | ForEach-Object { "{0,-45} mdMethods={1,3}  texLine {2}" -f $_.Event, $_.MdMethods, $_.TexLine }

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$rows | Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $OutDir 'event-gap.csv')
Write-Output ""
Write-Output "detail -> $(Join-Path $OutDir 'event-gap.csv')"
