# Production deployment — GitHub push + Vercel (frontend) + EC2 (backend).
#
# Usage (from backend/):
#   .\scripts\deploy.ps1 -Backend          # push GitHub, sync EC2, restart service
#   .\scripts\deploy.ps1 -Frontend         # push GitHub, build + Vercel production
#   .\scripts\deploy.ps1 -Backend -Frontend
#   .\scripts\deploy.ps1 -Backend -SkipGit # deploy only, no commit/push
#   .\scripts\push-github.ps1              # Git only
#   .\scripts\connect-ec2.ps1              # SSH to EC2
param(
    [switch]$Backend,
    [switch]$Frontend,
    [switch]$SkipBuild,
    [switch]$SkipGit,
    [string]$CommitMessage = "chore: production deploy"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $Backend -and -not $Frontend) {
    Write-Host @"
Production stack: GitHub + Vercel (frontend) + EC2 (backend).

  Full:     .\scripts\deploy.ps1 -Backend -Frontend
  Backend:  .\scripts\deploy.ps1 -Backend
  Frontend: .\scripts\deploy.ps1 -Frontend
  Git only: .\scripts\push-github.ps1 -CommitMessage "your message"

  Other:    .\scripts\deploy-ec2.ps1
            .\scripts\deploy-vercel-frontend.ps1
            .\scripts\connect-ec2.ps1

Order when deploying: 1) git commit + push  2) EC2 and/or Vercel

  -SkipGit      skip GitHub push
  -SkipBuild    frontend: deploy existing dist/ only
  -CommitMessage  default: chore: production deploy

Credentials:
  backend\.aws-ec2.env  (gitignored) — EC2
  .vercel.env           (gitignored) — Vercel CLI / CI
"@
    exit 0
}

if (-not $SkipGit) {
    Write-Host "=== Git -> GitHub ==="
    & (Join-Path $scriptDir "push-github.ps1") -CommitMessage $CommitMessage
    if ($LASTEXITCODE -ne 0) { throw "GitHub push failed ($LASTEXITCODE)" }
}

if ($Backend) {
    Write-Host "=== Backend -> EC2 ==="
    & (Join-Path $scriptDir "deploy-ec2.ps1")
    if ($LASTEXITCODE -ne 0) { throw "EC2 deploy failed ($LASTEXITCODE)" }
}

if ($Frontend) {
    Write-Host "=== Frontend -> Vercel ==="
    $vercelScript = Join-Path $scriptDir "deploy-vercel-frontend.ps1"
    if ($SkipBuild) {
        & $vercelScript -SkipBuild
    } else {
        & $vercelScript
    }
    if ($LASTEXITCODE -ne 0) { throw "Vercel deploy failed ($LASTEXITCODE)" }
}

Write-Host "Deploy finished."