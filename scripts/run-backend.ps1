$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $ProjectRoot "backend"
$BundledMaven = "F:\IntelliJ IDEA 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd"

Set-Location $Backend

if (Get-Command mvn -ErrorAction SilentlyContinue) {
    mvn spring-boot:run
} elseif (Test-Path $BundledMaven) {
    & $BundledMaven spring-boot:run
} else {
    throw "Maven was not found on PATH and the IntelliJ bundled Maven path does not exist."
}

