# scan-classes.ps1 -- find Java/KubeJS types actually referenced by the pack's KubeJS scripts.
# READ-ONLY. ASCII-ONLY (PS 5.1 ANSI/GBK trap).
# Usage: & .\scan-classes.ps1
param([string]$Root = 'G:\Desktop\Industrial Genesis')
$kjs = Join-Path $Root '.minecraft\versions\Industrial Genesis\kubejs'
$scripts = Get-ChildItem -Recurse -File $kjs -Include *.js | Where-Object { $_.FullName -notmatch '\\probe\\' }

# identifiers that are KubeJS event groups / DSL names, not Java classes worth documenting
$exclude = @(
  'BlockEvents','ItemEvents','PlayerEvents','ServerEvents','StartupEvents','LevelEvents','EntityEvents',
  'ClientEvents','WorldgenEvents','CreateEvents','ArchEvents','GTCEuServerEvents','GTCEuStartupEvents',
  'MoreJSEvents','NetworkEvents','CommonAddedEvents','JEIEvents','JEIAddedEvents','Ponder','CDGEvents',
  'LDLibUI','LootJS','JadeEvents','CEncasedEvents','ProbeJSEvents','ForgeEvents','ForgeModEvents',
  'RegisterEvent','KubeJS','Java','Global','Item','Ingredient','ItemStack','Utils','JSON','NBT','API',
  'GT','Math','String','Number','Boolean','Array','Object','Map','Set','Error','RegExp','Promise','URL',
  'UUID','XP','ID','Tier','Sky','Chunk','Cube','Spawn','Ticks','Direction','Vec','Radius','Min','Max',
  'LOG','OK','NULL','TRUE','FALSE','NOTE','INFO','WARN','ERROR','DEBUG','CONST','THIS','SELF'
)

$idCount = @{}
$fqCount = @{}
$loadClass = @{}
foreach ($s in $scripts) {
  $t = Get-Content -LiteralPath $s.FullName -Raw -Encoding UTF8
  foreach ($m in [regex]::Matches($t, '(?<![\.\w$])([A-Z][A-Za-z0-9_]{2,})(?![\.\w$])')) {
    $n = $m.Groups[1].Value
    if ($exclude -contains $n) { continue }
    if (-not $idCount.ContainsKey($n)) { $idCount[$n] = 0 }
    $idCount[$n]++
  }
  foreach ($m in [regex]::Matches($t, '(?<![\w$])((?:[a-z][a-z0-9_]*\.){2,}[A-Z][A-Za-z0-9_\.\$]*)')) {
    $n = $m.Groups[1].Value
    if (-not $fqCount.ContainsKey($n)) { $fqCount[$n] = 0 }
    $fqCount[$n]++
  }
  foreach ($m in [regex]::Matches($t, "Java\.loadClass\(\s*['""]([^'""]+)['""]")) {
    $n = $m.Groups[1].Value
    if (-not $loadClass.ContainsKey($n)) { $loadClass[$n] = 0 }
    $loadClass[$n]++
  }
}

Write-Output "scripts scanned: $($scripts.Count)"
Write-Output ""
Write-Output "=== Java.loadClass(...) targets ==="
$loadClass.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object { "  {0,3}x {1}" -f $_.Value, $_.Key }
Write-Output ""
Write-Output "=== fully-qualified references ==="
$fqCount.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object { "  {0,3}x {1}" -f $_.Value, $_.Key }
Write-Output ""
Write-Output "=== bare capitalized identifiers (candidate class names), top 70 ==="
$idCount.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 70 | ForEach-Object { "  {0,4}x {1}" -f $_.Value, $_.Key }
Write-Output ""
Write-Output "=== where each fully-qualified name is used ==="
foreach ($k in $fqCount.Keys) {
  $hits = @()
  foreach ($s in $scripts) {
    if ((Get-Content -LiteralPath $s.FullName -Raw -Encoding UTF8).Contains($k)) { $hits += $s.Name }
  }
  "  {0}`n      -> {1}" -f $k, ($hits -join ', ')
}
