# Commit tracked changes and push current branch to GitHub remotes.
# Skips if the working tree is clean. Does not add gitignored secrets (.env, .aws-ec2.env).

param(
    [string]$CommitMessage = "chore: production deploy"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $scriptDir "_env-file.ps1")

$repoRoot = Get-RepoRoot -ScriptsDir $scriptDir
Push-Location $repoRoot
try {
    if (-not (Test-Path (Join-Path $repoRoot ".git"))) {
        throw "Not a git repository: $repoRoot"
    }

    $branch = (git rev-parse --abbrev-ref HEAD).Trim()
    if ($branch -eq "HEAD") {
        throw "Detached HEAD; checkout a branch before deploy."
    }

    git add -A
    $staged = git diff --cached --name-only
    if (-not $staged) {
        Write-Host "Git: nothing to commit (working tree clean). Skipping push."
        exit 0
    }

    Write-Host "Git: staging the following:"
    $staged | ForEach-Object { Write-Host "  $_" }

    $secretPattern = '\.env$|\.pem$|credentials'
    $risky = $staged | Where-Object { $_ -match $secretPattern }
    if ($risky) {
        throw "Refusing to commit possible secrets: $($risky -join ', '). Add to .gitignore or unstage."
    }

    $gitName = if ($env:DEPLOY_GIT_USER_NAME) { $env:DEPLOY_GIT_USER_NAME } else { "dittocodes" }
    $gitEmail = if ($env:DEPLOY_GIT_USER_EMAIL) { $env:DEPLOY_GIT_USER_EMAIL } else { "113219748+dittocodes@users.noreply.github.com" }
    git -c "user.name=$gitName" -c "user.email=$gitEmail" commit -m $CommitMessage
    if ($LASTEXITCODE -ne 0) {
        throw "git commit failed ($LASTEXITCODE)"
    }

    $remotes = @("origin")
    if ((git remote) -contains "btc1") {
        $remotes += "btc1"
    }

    foreach ($remote in $remotes | Select-Object -Unique) {
        Write-Host "Git: pushing $branch -> $remote ..."
        git push $remote $branch
        if ($LASTEXITCODE -ne 0) {
            throw "git push $remote failed ($LASTEXITCODE)"
        }
    }

    Write-Host "Git: push complete ($branch)."
} finally {
    Pop-Location
}
exit 0