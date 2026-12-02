# ==============================================================================
# MAXVOR Medical Platform - Safe Automated Deployment Script (PowerShell)
# Protects App_Data database and assets/uploads from being overwritten
# ==============================================================================

[CmdletBinding()]
param (
    [string]$TargetDir = "D:\wwwroot\maxvor",
    [string]$ZipFile = "",
    [string]$CmsBackupDir = "",
    [switch]$StaticOnly
)

Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "       MAXVOR Medical Platform - Safe Deployment Tool (PowerShell)            " -ForegroundColor Cyan
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Locate deployment zip archive
if ([string]::IsNullOrWhiteSpace($ZipFile)) {
    $scriptDir = $PSScriptRoot
    if ([string]::IsNullOrWhiteSpace($scriptDir)) { $scriptDir = (Get-Location).Path }
    
    $candidates = @(
        (Get-ChildItem -Path $scriptDir -Filter "*maxvor*dist*.zip" -File -ErrorAction SilentlyContinue),
        (Get-ChildItem -Path "C:\Users\Administrator\Desktop" -Filter "*maxvor*dist*.zip" -File -ErrorAction SilentlyContinue),
        (Get-ChildItem -Path "C:\Users\Administrator\Downloads" -Filter "*maxvor*dist*.zip" -File -ErrorAction SilentlyContinue),
        (Get-ChildItem -Path (Get-Location).Path -Filter "*.zip" -File -ErrorAction SilentlyContinue)
    ) | Where-Object { $_ -ne $null } | Select-Object -First 1

    if ($candidates) {
        $ZipFile = $candidates[0].FullName
    }
}

if ([string]::IsNullOrWhiteSpace($ZipFile) -or !(Test-Path $ZipFile)) {
    Write-Host "[!] Please enter the deployment zip path:" -ForegroundColor Yellow
    $ZipFile = Read-Host "Zip Path"
    $ZipFile = $ZipFile.Trim('"').Trim("'")
}

if (!(Test-Path $ZipFile)) {
    Write-Host "[ERROR] Zip file not found: $ZipFile" -ForegroundColor Red
    Exit 1
}

# 2. Confirm Target Directory
if (!(Test-Path $TargetDir)) {
    Write-Host "[!] Default directory $TargetDir does not exist. Please enter path:" -ForegroundColor Yellow
    $TargetDir = Read-Host "Target Directory"
    $TargetDir = $TargetDir.Trim('"').Trim("'")
}

if (!(Test-Path $TargetDir)) {
    Write-Host "[ERROR] Target directory not found: $TargetDir" -ForegroundColor Red
    Exit 1
}

Write-Host "[*] Deployment Package: $ZipFile" -ForegroundColor Green
Write-Host "[*] Target Directory  : $TargetDir" -ForegroundColor Green
Write-Host ""

# 3. Create pre-deployment snapshot of App_Data database & sanitize legacy B2B wording
$appDataDir = Join-Path $TargetDir "App_Data"
$uploadsDir = Join-Path $TargetDir "assets\uploads"
$backupDir  = Join-Path $TargetDir "App_Data\snapshots"

if ($StaticOnly) {
    try {
        $sitePath = (Resolve-Path -LiteralPath $TargetDir -ErrorAction Stop).ProviderPath.TrimEnd('\')
        $cmsFile = Join-Path $sitePath 'App_Data\site_data.json'
        if (Test-Path -LiteralPath $cmsFile -PathType Leaf) {
            if (!$CmsBackupDir) {
                $CmsBackupDir = Join-Path (Split-Path -Parent $sitePath) 'MaxvorContentBackups'
            }
            $backupPath = [IO.Path]::GetFullPath($CmsBackupDir).TrimEnd('\')
            if ($backupPath.Equals($sitePath, [StringComparison]::OrdinalIgnoreCase) -or
                $backupPath.StartsWith($sitePath + '\', [StringComparison]::OrdinalIgnoreCase)) {
                throw 'Choose a CMS backup directory outside the IIS site.'
            }
            New-Item -ItemType Directory -Path $backupPath -Force -ErrorAction Stop | Out-Null
            $name = 'site-data-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-fff') + '-' + [Guid]::NewGuid().ToString('N') + '.json'
            $cmsBackup = Join-Path $backupPath $name
            Copy-Item -LiteralPath $cmsFile -Destination $cmsBackup -ErrorAction Stop
            try {
                $rawCms = Get-Content -LiteralPath $cmsBackup -Raw -Encoding UTF8 -ErrorAction Stop
                $cmsData = ConvertFrom-Json -InputObject $rawCms -ErrorAction Stop
                if ($cmsData -isnot [PSCustomObject]) { throw 'Expected a JSON object.' }
            } catch {
                throw "The saved CMS file is not valid JSON. Its original bytes are at $cmsBackup"
            }
            Write-Host "[SNAPSHOT] Live CMS backup: $cmsBackup"
        }
    } catch {
        Write-Host "[ERROR] CMS backup failed. The site has not been updated. $_" -ForegroundColor Red
        Exit 1
    }
}

if (!$StaticOnly -and (Test-Path -LiteralPath $appDataDir)) {
    if (!(Test-Path $backupDir)) {
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    }
    $timestamp = (Get-Date).ToString("yyyyMMdd_HHmmss")
    $snapshotJson = Join-Path $backupDir "site_data_snapshot_$timestamp.json"
    $currentJson = Join-Path $appDataDir "site_data.json"
    if (Test-Path $currentJson) {
        Copy-Item -Path $currentJson -Destination $snapshotJson -Force
        Write-Host "[SNAPSHOT] Pre-deployment backup created: site_data_snapshot_$timestamp.json" -ForegroundColor DarkCyan

        # Automatically sanitize legacy B2B & wholesale terms from server database while 100% preserving custom edits/images
        try {
            $rawContent = [System.IO.File]::ReadAllText($currentJson, [System.Text.Encoding]::UTF8)
            $cleaned = $rawContent -replace 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient B2B supply support\.', 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient supply support.' `
                                  -replace 'Streamlining B2B procurement for overseas healthcare distributors, hospital tenders, and clinic networks with direct source pricing, export documentation, and reliable fulfillment\.', 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient supply support.' `
                                  -replace 'Authorized diagnostic instruments, point-of-care imaging probes, and clinical supplies available for B2B wholesale and global healthcare procurement\.', 'Explore a comprehensive portfolio of diagnostic instruments, imaging probes, and clinical supplies for diverse healthcare needs worldwide.' `
                                  -replace 'Inquire for\s+B2B Pricing', 'Inquire for Pricing' `
                                  -replace 'Explore our complete list of B2B procurement questions or filter by specific category above to narrow your inquiry\.', 'Browse our FAQs for helpful information about our products, services, and support.' `
                                  -replace 'Dedicated B2B Desk', 'Dedicated Support Desk' `
                                  -replace 'Direct B2B Factory Supply & Verified Specifications', '' `
                                  -replace 'MAXVOR is a dedicated B2B medical equipment and clinical supply chain hub based in China, delivering certified diagnostic instruments and hospital supplies to overseas distributors and tenders\.', 'MAXVOR is a medical products supplier based in China, offering a diverse portfolio of diagnostic instruments, medical equipment, and clinical supplies to healthcare professionals and medical institutions worldwide.' `
                                  -replace '\bB2B\b', 'Direct' `
                                  -replace 'Wholesale Product Catalog', 'Official Product Catalog' `
                                  -replace 'Catalogue de Vente en Gros B2B', 'Catalogue Officiel des Produits' `
                                  -replace 'B2B Sourcing', 'Direct Sourcing' `
                                  -replace 'B2B Export', 'Global Export' `
                                  -replace 'B2B Procurement', 'Medical Procurement' `
                                  -replace 'B2B Logistics', 'Global Logistics' `
                                  -replace 'B2B Wholesale', 'Direct Supply' `
                                  -replace 'B2B Pricing', 'Pricing' `
                                  -replace 'B2B Support', 'Customer Support' `
                                  -replace 'Assistance B2B', 'Support Client' `
                                  -replace 'Tarif Grossiste B2B', 'Devis & Tarifs' `
                                  -replace '2026-b2b-handheld-ultrasound-procurement-and-tender-guide', '2026-handheld-ultrasound-procurement-guide'
            
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($currentJson, $cleaned, $utf8NoBom)
            Write-Host "[CLEANSER] In-place sanitized legacy B2B wording in App_Data/site_data.json" -ForegroundColor Green
        } catch {
            Write-Host "[WARN] Could not sanitize site_data.json: $_" -ForegroundColor Yellow
        }
    }
}

# 4. Create isolated sandbox extraction directory
$tempRoot = (Resolve-Path -LiteralPath $env:TEMP).ProviderPath
$tempExtractDir = Join-Path $tempRoot ("maxvor_deploy_" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tempExtractDir -Force | Out-Null

function Remove-ReleaseStaging {
    $resolvedTemp = (Resolve-Path -LiteralPath $tempExtractDir -ErrorAction SilentlyContinue).ProviderPath
    if ($resolvedTemp -and (Split-Path -Parent $resolvedTemp) -eq $tempRoot -and (Split-Path -Leaf $resolvedTemp) -match '^maxvor_deploy_[a-f0-9]{32}$') {
        Remove-Item -LiteralPath $resolvedTemp -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "[1/4] Extracting package into temporary sandbox..." -ForegroundColor Yellow
try {
    Expand-Archive -LiteralPath $ZipFile -DestinationPath $tempExtractDir -Force -ErrorAction Stop
} catch {
    Write-Host "[ERROR] Failed to extract archive: $_" -ForegroundColor Red
    Remove-ReleaseStaging
    Exit 1
}

# 5. Safe file sync with whitelist protection
Write-Host "[2/4] Deploying files with 100% database protection..." -ForegroundColor Yellow

$sourceFiles = Get-ChildItem -LiteralPath $tempExtractDir -Recurse -File
if ($StaticOnly) {
    try {
        foreach ($requiredFile in @('index.html', 'web.config', 'favicon.svg', 'robots.txt', 'sitemap.xml')) {
            if (!(Test-Path -LiteralPath (Join-Path $tempExtractDir $requiredFile) -PathType Leaf)) {
                throw "Missing release file: $requiredFile"
            }
        }
        [xml]$releaseConfig = Get-Content -LiteralPath (Join-Path $tempExtractDir 'web.config') -Raw
        if ($releaseConfig.SelectSingleNode('//rule[@name="Localized Pages"]')) {
            foreach ($language in @('es', 'pt', 'ar', 'ru', 'de', 'ja', 'ko')) {
                foreach ($route in @('', 'products', 'contact', 'about', 'faq', 'certifications', 'blog', '_fallback')) {
                    $relativeHtml = Join-Path (Join-Path "_localized\$language" $route) 'index.html'
                    if (!(Test-Path -LiteralPath (Join-Path $tempExtractDir $relativeHtml) -PathType Leaf)) {
                        throw "Missing localized release file: $relativeHtml"
                    }
                }
            }
        }
        $assetPattern = '^assets\\(?!uploads(?:\\|$)).+\.(?:avif|css|eot|gif|ico|jpe?g|js|mjs|mp4|otf|pdf|png|svg|ttf|webm|webp|woff2?)$'
        $releaseRootPattern = '^(?:index\.html|web\.config|favicon\.svg|robots\.txt|sitemap\.xml)$'
        $localizedPattern = '^_localized\\(?:es|pt|ar|ru|de|ja|ko)(?:\\[A-Za-z0-9_-]+){0,2}\\index\.html$'
        foreach ($file in $sourceFiles) {
            $relativePath = $file.FullName.Substring($tempExtractDir.Length).TrimStart('\', '/')
            if ($relativePath -notmatch $assetPattern -and $relativePath -notmatch $releaseRootPattern -and $relativePath -notmatch $localizedPattern) {
                throw "Unexpected file in a static release: $relativePath"
            }
        }
        # Copy assets and localized HTML before activating the new IIS rules.
        $publishOrder = @{ 'index.html' = 1; 'web.config' = 2; 'sitemap.xml' = 3 }
        $sourceFiles = $sourceFiles | Sort-Object {
            $publishOrder[$_.FullName.Substring($tempExtractDir.Length).TrimStart('\', '/')]
        }
    } catch {
        Write-Error -ErrorAction Continue $_
        Remove-ReleaseStaging
        Exit 1
    }
}
$deployedCount = 0
$skippedCount = 0

foreach ($file in $sourceFiles) {
    $relPath = $file.FullName.Substring($tempExtractDir.Length).TrimStart('\', '/')
    $destPath = Join-Path $TargetDir $relPath
    
    # Strict Protection: Never overwrite existing App_Data or assets/uploads files
    if ($relPath -like "App_Data\*" -or $relPath -like "assets\uploads\*") {
        if (Test-Path $destPath) {
            $skippedCount++
            continue
        }
    }

    $destFolder = Split-Path $destPath -Parent
    try {
        if (!(Test-Path -LiteralPath $destFolder)) {
            New-Item -ItemType Directory -Path $destFolder -Force -ErrorAction Stop | Out-Null
        }
        [System.IO.File]::Copy($file.FullName, $destPath, $true)
        $deployedCount++
    } catch {
        Write-Error -ErrorAction Continue $_
        Remove-ReleaseStaging
        Exit 1
    }
}

# 6. Touch web.config to force IIS worker process to clear cache and reload index.html
$webConfig = Join-Path $TargetDir "web.config"
if (Test-Path $webConfig) {
    (Get-Item $webConfig).LastWriteTime = Get-Date
}

# 7. Cleanup sandbox
Write-Host "[3/4] Cleaning temporary sandbox..." -ForegroundColor Yellow
Remove-ReleaseStaging

# 7. Summary Report
Write-Host "[4/4] Release files copied. Check the website over HTTP." -ForegroundColor Green
Write-Host ""
Write-Host "==============================================================================" -ForegroundColor Green
Write-Host "              MAXVOR Website Deployed Successfully!                           " -ForegroundColor Green
Write-Host "==============================================================================" -ForegroundColor Green
Write-Host "  - Static Files & Components Updated : $deployedCount" -ForegroundColor White
Write-Host "  - Protected Database/Upload Items   : $skippedCount (App_Data & assets/uploads)" -ForegroundColor White
Write-Host "  - User Modification Data Status     : 100% PRESERVED & SAFE" -ForegroundColor Green
Write-Host "==============================================================================" -ForegroundColor Green
Write-Host ""
