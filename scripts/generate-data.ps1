$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AiRoot = Join-Path $ProjectRoot "warwind-ai"

Set-Location $AiRoot
python -m engine.main generate --military 10000 --cyber 5000 --economic 4000 --logs 1200 --mongo

