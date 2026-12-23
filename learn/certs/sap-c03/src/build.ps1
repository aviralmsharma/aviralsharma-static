# Builds the SAP-C03 guide: index.html (hub) and one day-N.html per day folder that exists.
# Day page = common/head.html + <day>/*.html (sorted) + common/toolkit.html
#          + <script> DAYS/PAGE data, <day>/*_data.js, common/engine.js, common/extras.js, <day>/*_anim.js </script>
# Reads and writes UTF-8 without BOM. Run: powershell -NoProfile -File .\src\build.ps1
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$out = Split-Path $here -Parent
$enc = New-Object System.Text.UTF8Encoding($false)
function ReadPart($p) { [System.IO.File]::ReadAllText($p, $enc) }
function PartsOf($dir, $filter) { Get-ChildItem -Path $dir -Filter $filter -File | Sort-Object Name | ForEach-Object { ReadPart $_.FullName } }

$daysJson = ReadPart (Join-Path $here 'days.json')
$days = $daysJson | ConvertFrom-Json
$built = @{}
foreach ($d in $days) { $built[$d.id] = Test-Path (Join-Path $here $d.id) }

# Day switcher as one dropdown (a row of Day buttons wrapped in the narrow sidebar)
function DayNav($currentId) {
  $s = '<select class="daysel" title="Go to the hub or another day" onchange="if(this.value)location.href=this.value"><option value="index.html">Hub - all five days</option>'
  foreach ($d in $days) {
    $val = if ($built[$d.id]) { $d.file } else { '' }
    $sel = if ($d.id -eq $currentId) { ' selected' } else { '' }
    $dis = if ($built[$d.id]) { '' } else { ' disabled' }
    $suffix = if ($built[$d.id]) { '' } else { ' (not built yet)' }
    $s += '<option value="' + $val + '"' + $sel + $dis + '>' + $d.title + $suffix + '</option>'
  }
  $s += '<option value="mock.html">Mock exam - 75 questions</option><option value="revision.html">Revision sheet - 15-20 min</option>'
  return $s + '</select>'
}

$head = ReadPart (Join-Path $here 'common\head.html')
$toolkit = ReadPart (Join-Path $here 'common\toolkit.html')
$engine = ReadPart (Join-Path $here 'common\engine.js')
$extras = (ReadPart (Join-Path $here 'common\extras.js')) + "`n" + (ReadPart (Join-Path $here 'common\glossary.js'))

for ($i = 0; $i -lt $days.Count; $i++) {
  $d = $days[$i]
  if (-not $built[$d.id]) { continue }
  $dir = Join-Path $here $d.id
  $h = $head.Replace('{{TITLE}}', $d.title).Replace('{{SUBTITLE}}', $d.subtitle).Replace('{{DAYNAV}}', (DayNav $d.id))
  $body = (PartsOf $dir '*.html') -join "`n"
  # days without their own Start section get a short "Today's plan" card at the top
  if (-not ($d.sections | Where-Object { $_.lv -eq 'lt' })) {
    $body = (ReadPart (Join-Path $here 'common\dayplan.html')).Replace('{{TITLE}}', $d.title).Replace('{{SUBTITLE}}', $d.subtitle) + "`n" + $body
  }
  $tk = $toolkit.Replace('{{EXAMMIN}}', [string]$d.examMin)
  $data = "var DAYS = " + $daysJson.Trim() + ";`nvar PAGE = DAYS[" + $i + "];`nvar SECTIONS = PAGE.sections;`n" +
          "var TOOLS = [{id:'flash',t:'Flashcards'},{id:'sources',t:'Sources'}];`nvar QUIZ = {}, EXAM = [], FLASH = [], SOURCES = [];`n"
  $script = "`n<script>`n'use strict';`n" + $data + ((PartsOf $dir '*_data.js') -join "`n") + "`n" + $engine + "`n" + $extras + "`n" + ((PartsOf $dir '*_anim.js') -join "`n") + "`n</script>`n</body>`n</html>`n"
  $html = $h + $body + $tk + $script
  $target = Join-Path $out $d.file
  [System.IO.File]::WriteAllText($target, $html, $enc)
  "wrote $($d.file) ($([math]::Round($html.Length/1024)) KB)"
}

# hub
$hubT = ReadPart (Join-Path $here 'common\hub.html')
$builtJs = ($days | ForEach-Object { '"' + $_.id + '":' + $(if ($built[$_.id]) { 'true' } else { 'false' }) }) -join ','
$hub = $hubT.Replace('{{DAYS}}', $daysJson.Trim()).Replace('{{BUILT}}', '{' + $builtJs + '}')
[System.IO.File]::WriteAllText((Join-Path $out 'index.html'), $hub, $enc)
"wrote index.html ($([math]::Round($hub.Length/1024)) KB)"

# mock exam and revision sheet: standalone pages sharing standalone.css/js and the glossary
$sCss = ReadPart (Join-Path $here 'common\standalone.css')
$sJs = ReadPart (Join-Path $here 'common\standalone.js')
$gloss = ReadPart (Join-Path $here 'common\glossary.js')
[Console]::OutputEncoding = $enc
$pool = (& node (Join-Path $here 'tools\export_pool.js') | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or -not $pool.StartsWith('[')) { throw 'export_pool.js failed' }
$pool = $pool.Replace('</', '<\/')   # never close the <script> early
$mock = (ReadPart (Join-Path $here 'common\mock.html')).Replace('{{CSS}}', $sCss).Replace('{{POOL}}', $pool).Replace('{{JS}}', $sJs).Replace('{{GLOSSARY}}', $gloss)
[System.IO.File]::WriteAllText((Join-Path $out 'mock.html'), $mock, $enc)
"wrote mock.html ($([math]::Round($mock.Length/1024)) KB)"
$rev = (ReadPart (Join-Path $here 'common\revision.html')).Replace('{{CSS}}', $sCss).Replace('{{CONTENT}}', (ReadPart (Join-Path $here 'common\revision_content.html'))).Replace('{{JS}}', $sJs).Replace('{{GLOSSARY}}', $gloss)
[System.IO.File]::WriteAllText((Join-Path $out 'revision.html'), $rev, $enc)
"wrote revision.html ($([math]::Round($rev.Length/1024)) KB)"
