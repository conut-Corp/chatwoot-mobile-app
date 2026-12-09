[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectRoot,

    [string]$OutputDir,

    [string]$DeviceSerial
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$resolvedProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (-not $OutputDir) {
    $OutputDir = Join-Path $resolvedProjectRoot 'PLAN-FIX-BUGS'
}
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

function Resolve-Tool([string]$Name, [string[]]$Candidates) {
    $command = Get-Command $Name -ErrorAction SilentlyContinue
    if ($command) {
        if ($command.Path) { return $command.Path }
        return $command.Source
    }
    foreach ($candidate in $Candidates) {
        if ($candidate -and (Test-Path -LiteralPath $candidate)) { return $candidate }
    }
    return $null
}

$androidHome = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { $null }
$adbCandidates = @()
if ($androidHome) { $adbCandidates += (Join-Path $androidHome 'platform-tools\adb.exe') }
$adbPath = Resolve-Tool 'adb' $adbCandidates

$devices = @()
if ($adbPath) {
    $devices = & $adbPath devices | Select-Object -Skip 1 | Where-Object { $_ -match '\tdevice\s*$' } | ForEach-Object { ($_ -split '\s+')[0] }
}

if (-not $DeviceSerial) {
    if ($devices.Count -eq 1) {
        $DeviceSerial = $devices[0]
    } elseif ($devices.Count -gt 1) {
        throw 'More than one online adb device exists. Pass -DeviceSerial explicitly.'
    }
}

$deviceInfo = [ordered]@{}
if ($adbPath -and $DeviceSerial) {
    $getprop = {
        param([string]$Property)
        (& $adbPath -s $DeviceSerial shell getprop $Property 2>$null | Out-String).Trim()
    }
    $deviceInfo = [ordered]@{
        serial = $DeviceSerial
        model = & $getprop 'ro.product.model'
        abi = & $getprop 'ro.product.cpu.abi'
        abilist = & $getprop 'ro.product.cpu.abilist'
        apiLevel = & $getprop 'ro.build.version.sdk'
    }
}

$lockfiles = @('pnpm-lock.yaml', 'yarn.lock', 'package-lock.json') | ForEach-Object {
    [ordered]@{ name = $_; exists = Test-Path -LiteralPath (Join-Path $resolvedProjectRoot $_) }
}

$context = [ordered]@{
    collectedAt = (Get-Date).ToString('o')
    projectRoot = $resolvedProjectRoot
    outputDir = (Resolve-Path -LiteralPath $OutputDir).Path
    tools = [ordered]@{
        adb = $adbPath
        javaHome = $env:JAVA_HOME
        androidHome = $androidHome
        nodePath = $env:NODE_PATH
    }
    device = $deviceInfo
    lockfiles = $lockfiles
    files = [ordered]@{
        packageJson = Test-Path -LiteralPath (Join-Path $resolvedProjectRoot 'package.json')
        gradleWrapper = Test-Path -LiteralPath (Join-Path $resolvedProjectRoot 'android\gradlew.bat')
        npmrc = Test-Path -LiteralPath (Join-Path $resolvedProjectRoot '.npmrc')
        metroConfig = Test-Path -LiteralPath (Join-Path $resolvedProjectRoot 'metro.config.js')
    }
    note = 'Read-only preflight. This script does not install, build, clean, delete, or modify source files.'
}

$outputPath = Join-Path $OutputDir 'android-build-context.json'
$context | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $outputPath -Encoding utf8
$context | ConvertTo-Json -Depth 8
Write-Output "Saved: $outputPath"
