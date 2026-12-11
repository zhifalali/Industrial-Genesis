# extract-events.ps1 -- dump structured event API data from the ProbeJS markdown docs.
# READ-ONLY. Outputs JSON + stats so the LaTeX tables can be generated deterministically.
# ASCII-ONLY (PS 5.1 reads BOM-less .ps1 as ANSI/GBK; Chinese would be mangled).
# Usage: & .\extract-events.ps1 [-OutJson <path>]
param(
  [string]$Root   = 'G:\Desktop\Industrial Genesis',
  [string]$OutJson = ''
)
if (-not $OutJson) { $OutJson = Join-Path $Root '.tmp-tools\event-api.json' }
$mdRoot = Join-Path $Root '.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'

function Parse-Md([string]$path) {
  $L = [System.IO.File]::ReadAllLines($path, [Text.Encoding]::UTF8)
  $types = ''; $cls = ''
  $fields = New-Object System.Collections.ArrayList
  $methods = New-Object System.Collections.ArrayList
  $docs = @{}
  $mode = ''; $curDoc = $null; $curDesc = New-Object System.Collections.ArrayList
  foreach ($l in $L) {
    if ($l -match '^- Valid script types:\s*\[([^\]]*)\]') { $types = ($Matches[1] -replace '\s',''); continue }
    if ($l -match '^- Event class:\s*(.+)$') {
      # three shapes seen in the wild:
      #   - Event class: [FooEventJS](url)
      #   - Event class: FooEventJS (third-party)
      #   - Event class: [After](url)          <- suspicious/truncated, caller verifies against the jar
      $raw = $Matches[1].Trim()
      if ($raw -match '^\[([^\]]+)\]') { $cls = $Matches[1] }
      elseif ($raw -match '^([^\s(]+)') { $cls = $Matches[1] }
      if ($raw -match '\(third-party\)') { $cls = "$cls (third-party)" }
      continue
    }
    if ($l -match '^### Available fields:')  { $mode='f'; continue }
    if ($l -match '^### Available methods:') { $mode='m'; continue }
    if ($l -match '^### Documented members:') {
      $mode='d'; continue
    }
    if ($l -match '^### ') { $mode='x'; continue }
    # NOTE: ProbeJS md table rows carry an EXTRA empty cell vs the header, e.g.
    #   | getItem |  |  | ItemStack | marked |
    #   | hasGameStage | String |  | boolean | marked |
    # Header is: Name | Parameters | Return type | Static?   -> rows: name|params|<blank>|return|static
    # So split on '|' and read by position instead of by regex groups.
    if ($mode -eq 'f' -and $l.TrimStart().StartsWith('|')) {
      $c = @($l.Trim().Trim('|') -split '\|' | ForEach-Object { $_.Trim() })
      if ($c.Count -ge 3 -and $c[0] -ne 'Name' -and $c[0] -ne '' -and $c[0] -notmatch '^-+$') {
        $st = if ($c.Count -ge 4) { $c[3] } else { $c[2] }
        [void]$fields.Add([pscustomobject]@{ Name=$c[0]; Type=$c[1]; Static=($st -eq [string][char]0x2714) })
      }
      continue
    }
    if ($mode -eq 'm' -and $l.TrimStart().StartsWith('|')) {
      $c = @($l.Trim().Trim('|') -split '\|' | ForEach-Object { $_.Trim() })
      if ($c.Count -ge 3 -and $c[0] -ne 'Name' -and $c[0] -ne '' -and $c[0] -notmatch '^-+$') {
        if ($c.Count -ge 5) { $p=$c[1]; $r=$c[3]; $s=$c[4] }
        else               { $p=$c[1]; $r=$c[2]; $s=if ($c.Count -ge 4) { $c[3] } else { '' } }
        [void]$methods.Add([pscustomobject]@{ Name=$c[0]; Params=$p; Ret=$r; Static=($s -eq [string][char]0x2714) })
      }
      continue
    }
    if ($mode -eq 'd') {
      if ($l -match '^- `(.+)`\s*$') {
        if ($curDoc) { $docs[$curDoc] = (($curDesc -join ' ') -replace '\s+',' ').Trim() }
        $curDoc = $Matches[1]; $curDesc = New-Object System.Collections.ArrayList
      }
      elseif ($curDoc -and $l -notmatch '^\s*```' -and $l.Trim() -ne '' -and $l -notmatch '^\s+- var\d+:' -and $l -notmatch '^  Parameters:') {
        [void]$curDesc.Add($l.Trim())
      }
    }
  }
  if ($curDoc) { $docs[$curDoc] = (($curDesc -join ' ') -replace '\s+',' ').Trim() }
  # attach docs to methods by name (+param count when ambiguous)
  foreach ($m in $methods) {
    $hit = $null
    foreach ($k in $docs.Keys) {
      if ($k -match ('^\S+\s+' + [regex]::Escape($m.Name) + '\((.*)\)$')) {
        $ps = $Matches[1].Trim()
        $n = if ($ps -eq '') { 0 } else { ($ps -split ',').Count }
        $mn = if ($m.Params -eq '') { 0 } else { ($m.Params -split ',').Count }
        if ($n -eq $mn) { $hit = $docs[$k]; break }
        if (-not $hit) { $hit = $docs[$k] }
      }
    }
    $m | Add-Member -NotePropertyName Doc -NotePropertyValue ($hit) -Force
  }
  [pscustomobject]@{
    Class   = $cls
    Types   = $types
    Fields  = @($fields)
    Methods = @($methods)
  }
}

$out = New-Object System.Collections.ArrayList
foreach ($grp in (Get-ChildItem -Directory $mdRoot | Sort-Object Name)) {
  foreach ($f in (Get-ChildItem -File -Filter *.md $grp.FullName | Sort-Object Name)) {
    $p = Parse-Md $f.FullName
    [void]$out.Add([pscustomobject]@{
      Key     = "$($grp.Name)/$($f.BaseName)"
      Group   = $grp.Name
      Event   = $f.BaseName
      Class   = $p.Class
      Types   = $p.Types
      Fields  = $p.Fields
      Methods = $p.Methods
    })
  }
}

New-Item -ItemType Directory -Force -Path (Split-Path $OutJson) | Out-Null
$out | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $OutJson -Encoding UTF8

# ---- stats ----
$allM = @($out | ForEach-Object { $_.Methods } | ForEach-Object { $_ })
$distinct = $allM | Group-Object Name | Sort-Object Count -Descending
$withDoc = @($allM | Where-Object { $_.Doc })
Write-Output "events parsed          : $($out.Count)"
Write-Output "method rows (all)      : $($allM.Count)"
Write-Output "distinct method names  : $($distinct.Count)"
Write-Output "rows with english doc  : $($withDoc.Count)"
Write-Output "distinct w/ english doc: $(($withDoc | Group-Object Name).Count)"
Write-Output ""
Write-Output "=== top 45 method names by frequency (name | rows | hasDoc) ==="
$distinct | Select-Object -First 45 | ForEach-Object {
  $n = $_.Name; $d = @($_.Group | Where-Object { $_.Doc }).Count
  "{0,4}x  {1,-30} doc={2}/{3}" -f $_.Count, $n, $d, $_.Count
}
Write-Output ""
Write-Output "=== events with NO class name parsed (need manual look) ==="
@($out | Where-Object { -not $_.Class }) | ForEach-Object { "  $($_.Key)" }
Write-Output ""
Write-Output "=== suspicious class names (not ending in EventJS/JS) ==="
@($out | Where-Object { $_.Class -and $_.Class -notmatch 'JS$' }) | ForEach-Object { "  {0,-45} -> {1}" -f $_.Key, $_.Class }
Write-Output ""
Write-Output "json -> $OutJson"

