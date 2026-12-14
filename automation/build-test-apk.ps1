[CmdletBinding()]
param(
    [ValidateSet('android-x64', 'android-arm64', 'android-arm')]
    [string]$TargetPlatform = 'android-x64'
)

$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$source = if ($env:MESHOP_SOURCE) {
    (Resolve-Path -LiteralPath $env:MESHOP_SOURCE).Path
} else {
    Join-Path (Split-Path -Parent $workspace) 'Meshop'
}
if (!(Test-Path -LiteralPath (Join-Path $source 'pubspec.yaml') -PathType Leaf)) {
    throw "Meshop source was not found at $source. Check MESHOP_SOURCE."
}

$inputs = @(
    'pubspec.yaml',
    'pubspec.lock',
    'analysis_options.yaml',
    'assets',
    'lib',
    'android/settings.gradle.kts',
    'android/build.gradle.kts',
    'android/gradle.properties',
    'android/gradle',
    'android/app/build.gradle.kts',
    'android/app/src'
)

# Build from a temporary copy so the test package config applies only to this APK.
$temporaryParent = (Resolve-Path -LiteralPath ([IO.Path]::GetTempPath())).Path
$staging = Join-Path $temporaryParent "meshop-appium-$([guid]::NewGuid())"
[void][IO.Directory]::CreateDirectory($staging)
try {
    foreach ($relativePath in $inputs) {
        $targetParent = Split-Path -Parent (Join-Path $staging $relativePath)
        [void][IO.Directory]::CreateDirectory($targetParent)
        Copy-Item -LiteralPath (Join-Path $source $relativePath) -Destination $targetParent -Recurse
    }

    $productsPath = Join-Path $staging 'assets/seed/products.json'
    $products = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($productsPath))
    $voucherProduct = [IO.File]::ReadAllText((Join-Path $workspace 'fixtures/voucher-product.json')) | ConvertFrom-Json
    if ($products.id -contains $voucherProduct.id) {
        throw "The Meshop catalog already contains the test product ID $($voucherProduct.id)."
    }
    $products += $voucherProduct
    [IO.File]::WriteAllText($productsPath, (ConvertTo-Json -InputObject $products -Depth 30))

    $testBuild = @"

android {
    buildTypes.named("debug") {
        applicationIdSuffix = ".appium"
    }
}
"@
    [IO.File]::AppendAllText((Join-Path $staging 'android/app/build.gradle.kts'), $testBuild)

    $manifestPath = Join-Path $staging 'android/app/src/main/AndroidManifest.xml'
    [xml]$manifest = [IO.File]::ReadAllText($manifestPath)
    $manifest.manifest.application.SetAttribute('label', 'http://schemas.android.com/apk/res/android', 'Meongshop Appium')
    $manifest.Save($manifestPath)

    Push-Location -LiteralPath $staging
    try {
        & flutter build apk --debug "--target-platform=$TargetPlatform"
        if ($LASTEXITCODE -ne 0) { throw 'The Meongshop Appium APK build failed.' }
    } finally {
        Pop-Location
    }

    $outputDirectory = Join-Path $workspace 'artifacts/apk'
    [void][IO.Directory]::CreateDirectory($outputDirectory)
    $apk = Join-Path $outputDirectory 'meshop-appium.apk'
    Copy-Item -LiteralPath (Join-Path $staging 'build/app/outputs/flutter-apk/app-debug.apk') -Destination $apk -Force
    Write-Output $apk
} finally {
    $resolvedStaging = (Resolve-Path -LiteralPath $staging).Path
    if ($resolvedStaging -eq $staging -and (Split-Path -Parent $resolvedStaging) -eq $temporaryParent) {
        Remove-Item -LiteralPath $resolvedStaging -Recurse -Force
    }
}
