$ErrorActionPreference = 'Stop'

$site = 'D:\wwwroot\maxvor'
$dataFile = Join-Path $site 'App_Data\site_data.json'
$uploadDir = Join-Path $site 'assets\uploads'

Write-Host '=== Paths ==='
Write-Output "SiteExists: $(Test-Path -LiteralPath $site -PathType Container)"
Write-Output "DynamicDataExists: $(Test-Path -LiteralPath $dataFile -PathType Leaf)"
Write-Output "UploadsExists: $(Test-Path -LiteralPath $uploadDir -PathType Container)"

if (Test-Path -LiteralPath $dataFile -PathType Leaf) {
    $data = Get-Content -LiteralPath $dataFile -Raw -Encoding UTF8 | ConvertFrom-Json
    Write-Host '=== Dynamic data summary ==='
    Write-Output "ProductsEn: $(@($data.productsEn).Count)"
    Write-Output "ArticlesEn: $(@($data.articlesEn).Count)"
    Write-Output "LastUpdated: $($data.lastUpdated)"
    Write-Output "HasFrenchProducts: $([bool]($null -ne $data.productsFr))"
    Write-Output "HasFrenchArticles: $([bool]($null -ne $data.articlesFr))"
}

if (Test-Path -LiteralPath $uploadDir -PathType Container) {
    $uploadFiles = @(Get-ChildItem -LiteralPath $uploadDir -File -Recurse)
    Write-Host '=== Uploads summary ==='
    Write-Output "UploadFileCount: $($uploadFiles.Count)"
    $uploadFiles | Sort-Object LastWriteTime -Descending | Select-Object -First 10 FullName,Length,LastWriteTime | Format-Table -AutoSize
}

Write-Host '=== Current static markers ==='
@('index.html','web.config','robots.txt','sitemap.xml','favicon.ico','site.webmanifest') | ForEach-Object {
    $path = Join-Path $site $_
    Write-Output "$_ : $(Test-Path -LiteralPath $path -PathType Leaf)"
}
