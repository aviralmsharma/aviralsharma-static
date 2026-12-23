# Runs check_all.html in a throwaway Edge profile (so your real progress is never touched) and prints the results.
# Usage: powershell -NoProfile -File src\tools\check_all.ps1 [-only N]   (N = test only the first N chapters)
param([int]$only = 0, [int]$budget = 600000)
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$prof = Join-Path $env:TEMP ("sapc03v2-chk-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$dump = Join-Path $env:TEMP ("sapc03v2-chk-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + ".html")
$q = if ($only) { "?only=$only" } else { "" }
$url = "file:///" + (($PSScriptRoot -replace '\\', '/') + "/check_all.html" + $q)
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', "--user-data-dir=$prof", "--virtual-time-budget=$budget", '--window-size=1500,1000', '--dump-dom', $url) -RedirectStandardOutput $dump -NoNewWindow -Wait
$d = [System.IO.File]::ReadAllText($dump, (New-Object System.Text.UTF8Encoding($false)))
if ($d -match '(?s)<pre id="out">(.*?)</pre>') { [System.Net.WebUtility]::HtmlDecode($Matches[1]) } else { "no output" }
Remove-Item -LiteralPath $dump -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction SilentlyContinue
