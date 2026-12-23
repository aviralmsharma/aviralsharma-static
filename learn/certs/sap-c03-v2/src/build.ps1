# Builds the v2 SAP-C03 guide as seasons and episodes (season = one of the five days, episode = one section).
#   index.html                    home: continue watching, season picker, every episode with its length and progress
#   seasonN/eNN-<slug>.html       one episode = common/head.html + the section + its flashcards and sources + "Up next"
#   seasonN/eNN-season-finale.html the season's exam (pool from all of its episodes) and the season's flashcards
#   mock.html, revision.html
# Content comes unchanged from src/dayN (the same files as the 5-day version). Reads and writes UTF-8 without BOM.
# Run: powershell -NoProfile -File .\src\build.ps1
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$out = Split-Path $here -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
function ReadPart($p) { [System.IO.File]::ReadAllText($p, $enc) }
function Slug($s) { $x = ($s.ToLower() -replace '[^a-z0-9]+', '-').Trim('-'); if ($x.Length -gt 60) { $x = $x.Substring(0, $x.Substring(0, 61).LastIndexOf('-')) }; return $x }
function JsStr($s) { return "'" + ($s -replace '\\', '\\' -replace "'", "\'") + "'" }
function JsonStr($s) { return '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
function Attr($s) { return $s.Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;') }

$daysJson = ReadPart (Join-Path $here 'days.json')
$days = $daysJson | ConvertFrom-Json

# ---------- every episode in order ----------
$book = @()
foreach ($d in $days) {
  $dir = Join-Path $here $d.id
  if (-not (Test-Path $dir)) { continue }
  $k = 0
  foreach ($s in $d.sections) {
    $k++
    $nn = 'e{0:D2}' -f $k
    if ($s.id -eq 'exam') {
      $book += [pscustomobject]@{ key = "$($d.id)-exam"; sec = 'exam'; sn = [int]$d.n; en = $k; did = $d.id; t = 'Season finale: exam'; g = $s.g; lv = 'ex'; min = [int]$s.min; file = "season$($d.n)/$nn-season-finale.html"; exam = $true }
    } else {
      $book += [pscustomobject]@{ key = $s.id; sec = $s.id; sn = [int]$d.n; en = $k; did = $d.id; t = $s.t; g = $s.g; lv = $s.lv; min = [int]$s.min; file = "season$($d.n)/$nn-$(Slug $s.t).html"; exam = $false }
    }
  }
}
$bookJson = '[' + (($book | ForEach-Object {
  '{"key":' + (JsonStr $_.key) + ',"sec":' + (JsonStr $_.sec) + ',"sn":' + $_.sn + ',"en":' + $_.en + ',"t":' + (JsonStr $_.t) + ',"g":' + (JsonStr $_.g) + ',"lv":' + (JsonStr $_.lv) + ',"min":' + $_.min + ',"file":' + (JsonStr $_.file) + ',"exam":' + $(if ($_.exam) { 'true' } else { 'false' }) + '}'
}) -join ',') + ']'

# ---------- shared parts ----------
$epCss = ReadPart (Join-Path $here 'common\episodes.css')
$epJs = ReadPart (Join-Path $here 'common\episodes.js')
$head = (ReadPart (Join-Path $here 'common\head.html')).Replace('{{EPCSS}}', $epCss)
$tail = ReadPart (Join-Path $here 'common\chapter_tail.html')
$parts = ReadPart (Join-Path $here 'common\chapter_parts.html')
function Part($name) { $m = [regex]::Match($parts, '(?s)<!-- @@' + $name + ' -->\s*(.*?)\s*<!-- @@'); if (-not $m.Success) { throw "part $name missing" }; return $m.Groups[1].Value + "`n" }
$pExam = Part 'EXAM'; $pFlash = Part 'FLASH'; $pSources = Part 'SOURCES'
$engine = ReadPart (Join-Path $here 'common\engine.js')
$extras = (ReadPart (Join-Path $here 'common\extras.js')) + "`n" + (ReadPart (Join-Path $here 'common\glossary.js'))
$episodeJs = ReadPart (Join-Path $here 'common\chapter.js')

# old output folders from the earlier chapter layout
foreach ($n in 1..5) { $old = Join-Path $out "day$n"; if (Test-Path $old) { Remove-Item -LiteralPath $old -Recurse -Force } }

$written = 0
for ($i = 0; $i -lt $book.Count; $i++) {
  $c = $book[$i]
  $d = $days | Where-Object { $_.id -eq $c.did }
  $dir = Join-Path $here $c.did
  $prev = if ($i -gt 0) { $book[$i - 1] } else { $null }
  $next = if ($i -lt $book.Count - 1) { $book[$i + 1] } else { $null }
  $code = "S$($c.sn):E$($c.en)"
  $title = "$code $($c.t)"
  $season = 'Season ' + $c.sn + ': ' + ($d.title -replace '^Day \d+ - ', '')
  $top = ''
  if ($prev) { $top += '<a class="chnb" href="../' + $prev.file + '" title="Previous: ' + (Attr "S$($prev.sn):E$($prev.en) $($prev.t)") + '">&#8249;</a>' }
  $top += '<button id="epbtn" type="button" title="Pick any episode of any season">Episodes</button>'
  if ($next) { $top += '<a class="chnb" href="../' + $next.file + '" title="Next: ' + (Attr "S$($next.sn):E$($next.en) $($next.t)") + '">&#8250;</a>' }
  $top += '<a href="../index.html" title="Home: every season and episode">Home</a>'
  $h = $head.Replace('{{TITLE}}', $title).Replace('{{SUBTITLE}}', $season).Replace('{{DAYNAV}}', '').Replace('{{TOPNAV}}', $top).Replace('{{REL}}', '../')
  if ($c.exam) {
    $dataFiles = Get-ChildItem -Path $dir -Filter '*_data.js' -File | Sort-Object Name
    $body = $pExam.Replace('{{EXAMMIN}}', [string]$d.examMin) + $tail.Replace('{{FLASH}}', $pFlash).Replace('{{SOURCES}}', '')
    $anims = @()
  } else {
    $html = Get-ChildItem -Path $dir -Filter ('*_' + $c.sec + '.html') -File | Select-Object -First 1
    if (-not $html) { throw "no html for $($c.sec)" }
    $dataFiles = @(Get-ChildItem -Path $dir -Filter ('*_' + $c.sec + '_data.js') -File)
    $anims = @(Get-ChildItem -Path $dir -Filter ('*_' + $c.sec + '_anim.js') -File)
    $dataText = ($dataFiles | ForEach-Object { ReadPart $_.FullName }) -join "`n"
    $fl = if ($dataText -match 'FLASH\.push\(\s*\{') { $pFlash } else { '' }
    $so = if ($dataText -match 'SOURCES\.push\(\s*\{') { $pSources } else { '' }
    $body = (ReadPart $html.FullName) + "`n" + $tail.Replace('{{FLASH}}', $fl).Replace('{{SOURCES}}', $so)
  }
  $data = "var DAYS = " + $daysJson.Trim() + ";`nvar BOOK = " + $bookJson + ";`nvar CUR = " + $i + ", REL = '../';`n" +
          "var PAGE = Object.assign({}, DAYS[" + ($c.sn - 1) + "], {id:" + (JsStr $c.key) + ", title:" + (JsStr $title) + ", subtitle:" + (JsStr $season) + ", breakMin:0});`n" +
          "var SECTIONS = DAYS[" + ($c.sn - 1) + "].sections.filter(function(s){ return s.id === " + (JsStr $c.sec) + "; });`nPAGE.sections = SECTIONS;`nvar TOOLS = [];`nvar QUIZ = {}, EXAM = [], FLASH = [], SOURCES = [];`n"
  $script = "`n<script>`n'use strict';`n" + $data + (($dataFiles | ForEach-Object { ReadPart $_.FullName }) -join "`n") + "`n" + $engine + "`n" + $extras + "`n" + (($anims | ForEach-Object { ReadPart $_.FullName }) -join "`n") + "`n" + $epJs + "`n" + $episodeJs + "`n</script>`n</body>`n</html>`n"
  $target = Join-Path $out $c.file
  New-Item -ItemType Directory -Force -Path (Split-Path $target -Parent) | Out-Null
  [System.IO.File]::WriteAllText($target, $h + $body + $script, $enc)
  $written++
}
"wrote $written episode pages"

# ---------- home, mock exam, revision sheet ----------
$sCss = ReadPart (Join-Path $here 'common\standalone.css')
$sJs = ReadPart (Join-Path $here 'common\standalone.js')
$gloss = ReadPart (Join-Path $here 'common\glossary.js')
$homePage = (ReadPart (Join-Path $here 'common\home.html')).Replace('{{CSS}}', $sCss).Replace('{{EPCSS}}', $epCss).Replace('{{DAYS}}', $daysJson.Trim()).Replace('{{BOOK}}', $bookJson).Replace('{{JS}}', $sJs).Replace('{{EPJS}}', $epJs).Replace('{{GLOSSARY}}', $gloss)
[System.IO.File]::WriteAllText((Join-Path $out 'index.html'), $homePage, $enc)
"wrote index.html ($([math]::Round($homePage.Length/1024)) KB)"

$mapFile = Join-Path $env:TEMP 'sapc03-v2-map.json'
$map = '{' + (($book | Where-Object { -not $_.exam } | ForEach-Object { (JsonStr $_.sec) + ':' + (JsonStr $_.file) }) -join ',') + '}'
[System.IO.File]::WriteAllText($mapFile, $map, $enc)
[Console]::OutputEncoding = $enc
$pool = (& node (Join-Path $here 'tools\export_pool.js') $mapFile | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or -not $pool.StartsWith('[')) { throw 'export_pool.js failed' }
$pool = $pool.Replace('</', '<\/')
$mock = (ReadPart (Join-Path $here 'common\mock.html')).Replace('{{CSS}}', $sCss).Replace('{{POOL}}', $pool).Replace('{{JS}}', $sJs).Replace('{{GLOSSARY}}', $gloss)
[System.IO.File]::WriteAllText((Join-Path $out 'mock.html'), $mock, $enc)
"wrote mock.html ($([math]::Round($mock.Length/1024)) KB)"
$rev = (ReadPart (Join-Path $here 'common\revision.html')).Replace('{{CSS}}', $sCss).Replace('{{CONTENT}}', (ReadPart (Join-Path $here 'common\revision_content.html'))).Replace('{{JS}}', $sJs).Replace('{{GLOSSARY}}', $gloss)
[System.IO.File]::WriteAllText((Join-Path $out 'revision.html'), $rev, $enc)
"wrote revision.html ($([math]::Round($rev.Length/1024)) KB)"
