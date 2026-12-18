# Run from the extracted courseflow folder in a NEW PowerShell terminal.
# This script does not change Windows security policies or delete source files.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
Write-Host 'CourseFlow: Windows clean installation' -ForegroundColor Cyan
if (-not (Test-Path '.\package.json')) { throw 'package.json missing: extract the full archive first.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm not found: install Node.js LTS and reopen VS Code.' }
Write-Host 'Close other editors/terminals using this project before continuing.'
if (Test-Path '.\node_modules') {
  try { Remove-Item -LiteralPath '.\node_modules' -Recurse -Force -ErrorAction Stop }
  catch {
    Write-Host 'Windows is holding a dependency file open. Close VS Code and all project terminals, then retry this script in a new PowerShell window.' -ForegroundColor Yellow
    throw
  }
}
Write-Host 'Installing from package.json (will create package-lock.json when missing)...'
& npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm install failed. Read the FIRST npm error above; do not run npm run dev yet.' }
& node scripts/diagnose-install.mjs
if ($LASTEXITCODE -ne 0) { throw 'Dependency diagnosis failed.' }
Write-Host 'Install finished. Run: npm run dev' -ForegroundColor Green
