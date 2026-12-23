# Screenshots through _harness.html. Each entry: name|query|width|height
param([string]$list)
$shots = $list.Split(';')
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$outDir = Join-Path $env:TEMP 'sapc03-shots'; New-Item -ItemType Directory -Force -Path $outDir | Out-Null
foreach ($s in $shots) {
  $n, $q, $w, $h = $s.Split('|')
  $prof = Join-Path $env:TEMP ("sapc03-shot-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
  $png = Join-Path $outDir ($n + '-' + [guid]::NewGuid().ToString('N').Substring(0, 4) + '.png')
  $url = "file:///" + (($root -replace '\\', '/') + "/_harness.html?" + $q)
  $p = Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files', "--user-data-dir=$prof", "--window-size=$w,$h", '--virtual-time-budget=6000', "--screenshot=$png", $url) -PassThru -WindowStyle Hidden
  $t = 0; $last = -1; $stable = 0
  while ($t -lt 120) { Start-Sleep -Milliseconds 500; $t++; if (Test-Path $png) { $sz = (Get-Item $png).Length; if ($sz -eq $last -and $sz -gt 0) { $stable++ } else { $stable = 0 }; $last = $sz; if ($stable -ge 3) { break } } }
  try { taskkill /PID $p.Id /T /F 2>&1 | Out-Null } catch {}
  Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction SilentlyContinue
  "$png $last"
}
