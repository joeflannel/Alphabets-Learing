# PowerShell setup script for Alphabet Mind
# - Installs Node.js LTS if missing (via winget when available)
# - Installs dependencies
# - Builds the app
# - Serves the production build

$ErrorActionPreference = 'Stop'

try {
  Set-Location -Path $PSScriptRoot
} catch {
  Write-Host "Failed to change directory to script root: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

function Test-NodeReady {
  try {
    $ver = node -v 2>$null
    if (-not $ver) { return $false }
    $clean = ($ver -replace '^[vV]', '').Trim()
    $parsed = [version]$clean
    return ($parsed.Major -ge 18)
  } catch {
    return $false
  }
}

function Install-NodeIfMissing {
  Write-Host "Node.js 18+ not found. Attempting automatic installation (LTS)..." -ForegroundColor Yellow

  $wingetCmd = Get-Command winget -ErrorAction SilentlyContinue
  if ($wingetCmd) {
    try {
      Write-Host "Installing Node.js LTS via winget..." -ForegroundColor Cyan
      winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent | Out-Null
      # Ensure common install path is visible in current session
      $nodePath = Join-Path $Env:ProgramFiles 'nodejs'
      if (Test-Path $nodePath) { $env:PATH = "$nodePath;$env:PATH" }
      Start-Sleep -Seconds 3
      if (Test-NodeReady) { return $true }
    } catch {
      Write-Host "winget failed to install Node.js: $($_.Exception.Message)" -ForegroundColor Yellow
    }
  } else {
    Write-Host "winget is not available on this system." -ForegroundColor Yellow
  }

  Write-Warning "Automatic Node install could not be completed. Please install Node.js LTS from https://nodejs.org and re-run this script."
  return $false
}

if (-not (Test-NodeReady)) {
  if (-not (Install-NodeIfMissing)) { exit 1 }
}

Write-Host "Installing dependencies (npm install)..." -ForegroundColor Cyan
try {
  npm install --no-fund --no-audit
} catch {
  Write-Host "npm install failed: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

Write-Host "Building production bundle (npm run build)..." -ForegroundColor Cyan
try {
  npm run build --silent
} catch {
  Write-Host "Build failed: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

Write-Host "Starting local server (npm run serve:dist)..." -ForegroundColor Green
Write-Host "When ready, open http://localhost:4173 in your browser." -ForegroundColor Green

# Keep the current console attached to the server process
npm run serve:dist


