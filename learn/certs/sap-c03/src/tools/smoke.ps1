# Headless Edge smoke test of a built page. Usage: powershell -NoProfile -File src\tools\smoke.ps1 day-1.html
# Injects an error collector after <head> and a runner before </body>, dumps the DOM, prints the runner output.
param([string]$page = 'day-1.html', [int]$budget = 8000, [string]$runner = 'smoke_runner.js')
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
$src = [System.IO.File]::ReadAllText((Join-Path $root $page), $enc)
$collector = '<script>window.__errs=[];window.addEventListener("error",function(e){window.__errs.push((e.message||"")+" @"+(e.lineno||"")+":"+(e.colno||""));});</script>'
$runner = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot $runner), $enc)
$i = $src.IndexOf('<head>') + 6
$html = $src.Substring(0, $i) + $collector + $src.Substring($i)
$j = $html.LastIndexOf('</body>')
$html = $html.Substring(0, $j) + "<script>`n" + $runner + "`n</script>`n" + $html.Substring($j)
$tmp = Join-Path $root '_smoke_tmp.html'
[System.IO.File]::WriteAllText($tmp, $html, $enc)
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$prof = Join-Path $env:TEMP ("sapc03-smoke-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$dump = Join-Path $env:TEMP ("sapc03-smoke-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + ".html")
$url = "file:///" + ($tmp -replace '\\', '/')
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=$prof", "--virtual-time-budget=$budget", '--window-size=1400,1000', '--dump-dom', $url) -RedirectStandardOutput $dump -NoNewWindow -Wait
$d = [System.IO.File]::ReadAllText($dump, $enc)
if ($d -match '(?s)<pre id="smokeout">(.*?)</pre>') { [System.Net.WebUtility]::HtmlDecode($Matches[1]) } else { "NO RUNNER OUTPUT (page may have crashed). Dump size: " + $d.Length }
Remove-Item -LiteralPath $tmp, $dump -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction SilentlyContinue
