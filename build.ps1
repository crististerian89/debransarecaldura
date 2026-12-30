# Construiește paginile site-ului.
#   _src/       -> folderul principal (varianta tehnică)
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
$siteUrl = 'https://debransariradet.ro/'
$urls = @()
$navKeys = 'servicii', 'proces', 'preturi', 'despre', 'intrebari', 'contact'
$variants = @(
    @{ src = '_src';      out = '.' }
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

        $url = $siteUrl
        if ($_.Name -ne 'index.html') { $url += $_.Name }
        $urls += $url
        $html = $layout.Replace('{{title}}', $meta['title']).Replace('{{description}}', $meta['description'])
        $html = $html.Replace('{{url}}', $url)
        foreach ($k in $navKeys) {
            $val = if ($meta['nav'] -eq $k) { ' aria-current="page"' } else { '' }
            $html = $html.Replace("{{nav:$k}}", $val)
        }
        $html = $html.Replace('{{content}}', $body.TrimEnd())

        [IO.File]::WriteAllText((Join-Path $outDir $_.Name), $html, $utf8)
        Write-Host "  ok  $($_.Name)"
    }
}

# Harta site-ului si robots.txt
$items = ($urls | ForEach-Object { "  <url><loc>$_</loc></url>" }) -join "`n"
$xml = "<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`">`n$items`n</urlset>`n"
[IO.File]::WriteAllText((Join-Path $root 'sitemap.xml'), $xml, $utf8)
[IO.File]::WriteAllText((Join-Path $root 'robots.txt'), "User-agent: *`nAllow: /`nSitemap: ${siteUrl}sitemap.xml`n", $utf8)
