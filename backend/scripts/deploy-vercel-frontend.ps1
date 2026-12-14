# Build Vite app and deploy to Vercel production.
# Config: .vercel.env at repo root (copy from .vercel.env.example)
# Requires: Node.js, npm, and Vercel CLI (`npm i -g vercel` or npx vercel)

param([switch]$SkipBuild)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $scriptDir "_env-file.ps1")

$repoRoot = Get-RepoRoot -ScriptsDir $scriptDir
$vercelEnv = Join-Path $repoRoot ".vercel.env"
if (Test-Path -LiteralPath $vercelEnv) {
    Import-DeployEnvFile -Path $vercelEnv
}

# Vercel CLI reads VERCEL_ORG_ID + VERCEL_PROJECT_ID from the environment when set in .vercel.env

Push-Location $repoRoot
try {
  if (-not $SkipBuild) {
    Write-Host "npm ci ..."
    npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }

    Write-Host "npm run build (production) ..."
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "build failed" }
  } else {
    if (-not (Test-Path (Join-Path $repoRoot "dist"))) {
      throw "dist/ missing; run without -SkipBuild first"
    }
  }

  $vercelArgs = @("deploy", "--prod", "--yes")
  if ($env:VERCEL_TOKEN) {
    $vercelArgs += @("--token", $env:VERCEL_TOKEN)
  }

  Write-Host "vercel deploy --prod ..."
  if (Get-Command vercel -ErrorAction SilentlyContinue) {
    & vercel @vercelArgs
  } else {
    & npx --yes vercel@latest @vercelArgs
  }
  if ($LASTEXITCODE -ne 0) { throw "vercel deploy failed ($LASTEXITCODE)" }

  Write-Host "Vercel production deploy complete."
} finally {
  Pop-Location
}
exit 0