# Creeaza arhiva pentru cPanel: _hosting\debransariradet-site.zip
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
& (Join-Path $root 'build.ps1') | Out-Null
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('interlinks-' + [guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null
Get-ChildItem (Join-Path $root '_src\pages') -Filter *.html | ForEach-Object { Copy-Item (Join-Path $root $_.Name) $tmp }
foreach ($i in 'css', 'js', 'images') { Copy-Item (Join-Path $root $i) $tmp -Recurse }
foreach ($i in 'sitemap.xml', 'robots.txt', 'trimite.php', 'googlea0eef328328ade36.html') { Copy-Item (Join-Path $root $i) $tmp }
Copy-Item (Join-Path $PSScriptRoot 'htaccess') (Join-Path $tmp '.htaccess')
$zip = Join-Path $PSScriptRoot 'debransariradet-site.zip'
$names = Get-ChildItem $tmp -Force | ForEach-Object Name
& "$env:SystemRoot\System32\tar.exe" -a -c -f $zip -C $tmp $names
if ($LASTEXITCODE -ne 0) { throw 'Arhiva nu a putut fi creata.' }
Remove-Item $tmp -Recurse -Force
Write-Host "Gata: $zip"
