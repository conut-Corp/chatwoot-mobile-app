param(
  [int]$Port = 8082,
  [int]$TimeoutSeconds = 180
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$nodeExe = 'C:\Users\Admin\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$expoCli = Join-Path $projectRoot 'node_modules\expo\bin\cli'
$logPath = Join-Path $projectRoot 'web-smoke-test.log'
$errPath = Join-Path $projectRoot 'web-smoke-test.err.log'

while (Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue) {
  $Port++
}

if (-not (Test-Path $nodeExe)) { throw "Node runtime not found: $nodeExe" }
if (-not (Test-Path $expoCli)) { throw "Expo CLI not found: $expoCli" }

Remove-Item $logPath -Force -ErrorAction SilentlyContinue
Remove-Item $errPath -Force -ErrorAction SilentlyContinue
$env:EXPO_NO_DOCTOR = '1'
$process = Start-Process -FilePath $nodeExe `
  -ArgumentList @($expoCli, 'start', '--web', '--port', "$Port", '--clear') `
  -WorkingDirectory $projectRoot `
  -RedirectStandardOutput $logPath `
  -RedirectStandardError $errPath `
  -PassThru

$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
$seen = 0
$bundled = $false
$ready = $false
$errors = [System.Collections.Generic.List[string]]::new()

try {
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $logPath) {
      $lines = @(Get-Content $logPath)
      if (Test-Path $errPath) { $lines += @(Get-Content $errPath) }
      if ($lines.Count -gt $seen) {
        $newLines = $lines[$seen..($lines.Count - 1)]
        $seen = $lines.Count
        foreach ($line in $newLines) {
          if ($line -match 'Web Bundled') { $bundled = $true }
          if ($line -match 'Web\s+ERROR|ERROR\s|Error:|TypeError:|ReferenceError:|Invariant Violation') {
            $errors.Add($line)
            Write-Host "BUG: $line" -ForegroundColor Red
          }
        }
      }
    }
    try {
      $response = Invoke-WebRequest -Uri "http://localhost:$Port" -UseBasicParsing -TimeoutSec 2
      if ($response.StatusCode -eq 200) { $ready = $true }
    } catch { }
    if (($bundled -or $ready) -and $errors.Count -eq 0) {
      Start-Sleep -Seconds 3
      $finalLines = @(Get-Content $logPath)
      if (Test-Path $errPath) { $finalLines += @(Get-Content $errPath) }
      $lateErrors = $finalLines | Where-Object { $_ -match 'Web\s+ERROR|ERROR\s|Error:|TypeError:|ReferenceError:|Invariant Violation' }
      if (-not $lateErrors) {
        Write-Host "SUCCESS: Web bundled without console/runtime errors." -ForegroundColor Green
        Write-Host "URL: http://localhost:$Port"
        exit 0
      }
    }
    if ($process.HasExited -and -not $bundled) { break }
  }
  Write-Host "FAILED: Web did not reach a clean state within $TimeoutSeconds seconds." -ForegroundColor Red
  if (Test-Path $logPath) { Get-Content $logPath -Tail 80 }
  if (Test-Path $errPath) { Get-Content $errPath -Tail 80 }
  exit 1
}
finally {
  if (-not $process.HasExited) { Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue }
}
