param([string]$page = 'day-1.html')
# Runs _overflow.html (iframes day-1.html at many widths) and prints which elements stick out.
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$prof = Join-Path $env:TEMP ("sapc03-ovf-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$dump = Join-Path $env:TEMP ("sapc03-ovf-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + ".html")
$url = "file:///" + (($root -replace '\\', '/') + "/_overflow.html?page=" + $page)
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', "--user-data-dir=$prof", '--virtual-time-budget=150000', '--window-size=1500,1000', '--dump-dom', $url) -RedirectStandardOutput $dump -NoNewWindow -Wait
$d = Get-Content $dump -Raw
if ($d -match '(?s)<pre id="out">(.*?)</pre>') { [System.Net.WebUtility]::HtmlDecode($Matches[1]) } else { "no output" }
Remove-Item -LiteralPath $dump -Force -ErrorAction SilentlyContinue; Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction SilentlyContinue
