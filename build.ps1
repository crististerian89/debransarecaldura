# Construiește paginile site-ului.
#   _src/       -> folderul principal (varianta tehnică)
#   _src-cald/  -> folderul cald/     (varianta caldă)
# Rulare:  powershell -ExecutionPolicy Bypass -File .\build.ps1
#
# Fiecare fișier din pages/ începe cu un bloc:
# <!--
# title: Titlul paginii
# description: Descrierea pentru Google
# nav: servicii
# -->
# Restul fișierului e conținutul paginii, pus în layout.html la {{content}}.

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$navKeys = 'servicii', 'proces', 'preturi', 'despre', 'intrebari', 'contact'
$variants = @(
    @{ src = '_src';      out = '.' },
    @{ src = '_src-cald'; out = 'cald' }
)

foreach ($v in $variants) {
    $srcDir = Join-Path $root $v.src
    if (-not (Test-Path $srcDir)) { continue }
    $outDir = Join-Path $root $v.out
    if (-not (Test-Path $outDir)) { New-Item -ItemType Directory $outDir | Out-Null }
    $layout = [IO.File]::ReadAllText((Join-Path $srcDir 'layout.html'), $utf8)
    Write-Host "[$($v.src)]"

    Get-ChildItem (Join-Path $srcDir 'pages') -Filter *.html | ForEach-Object {
        $src = [IO.File]::ReadAllText($_.FullName, $utf8)
        $m = [regex]::Match($src, '(?s)^\s*<!--(.*?)-->\s*')
        if (-not $m.Success) { throw "Lipsește antetul în $($_.Name)" }
        $meta = @{}
        foreach ($line in $m.Groups[1].Value -split "`r?`n") {
            if ($line -match '^\s*(\w+)\s*:\s*(.+?)\s*$') { $meta[$Matches[1]] = $Matches[2] }
        }
        $body = $src.Substring($m.Length)

        $html = $layout.Replace('{{title}}', $meta['title']).Replace('{{description}}', $meta['description'])
        foreach ($k in $navKeys) {
            $val = if ($meta['nav'] -eq $k) { ' aria-current="page"' } else { '' }
            $html = $html.Replace("{{nav:$k}}", $val)
        }
        $html = $html.Replace('{{content}}', $body.TrimEnd())

        [IO.File]::WriteAllText((Join-Path $outDir $_.Name), $html, $utf8)
        Write-Host "  ok  $($_.Name)"
    }
}
