$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $ProjectRoot "backend"
$Frontend = Join-Path $ProjectRoot "frontend\index.html"
$Logs = Join-Path $ProjectRoot "logs"
$BundledMaven = "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd"

New-Item -ItemType Directory -Force -Path $Logs | Out-Null

function Test-WarWindBackend {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

if (-not (Test-WarWindBackend)) {
    if (Get-Command mvn -ErrorAction SilentlyContinue) {
        $Maven = "mvn"
    } elseif (Test-Path $BundledMaven) {
        $Maven = $BundledMaven
    } else {
        throw "Maven was not found. Install Maven or use IntelliJ IDEA bundled Maven."
    }

    Start-Process -FilePath $Maven `
        -ArgumentList "spring-boot:run" `
        -WorkingDirectory $Backend `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $Logs "backend.out.log") `
        -RedirectStandardError (Join-Path $Logs "backend.err.log") | Out-Null

    for ($i = 0; $i -lt 45; $i++) {
        if (Test-WarWindBackend) {
            break
        }
        Start-Sleep -Seconds 1
    }
}

if (Test-WarWindBackend) {
    Start-Process -FilePath $Frontend
    Write-Host "WarWind is running at http://localhost:8080"
    Write-Host "Frontend opened: $Frontend"
} else {
    Write-Host "Backend did not become ready. Check logs:"
    Write-Host (Join-Path $Logs "backend.out.log")
    Write-Host (Join-Path $Logs "backend.err.log")
    exit 1
}

