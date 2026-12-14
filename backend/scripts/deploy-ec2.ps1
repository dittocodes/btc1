# Sync backend to EC2 and restart systemd service.
# Config: backend/.aws-ec2.env (copy from .aws-ec2.env.example)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $scriptDir "_env-file.ps1")

$backendRoot = Get-BackendRoot -ScriptsDir $scriptDir
$envPath = Join-Path $backendRoot ".aws-ec2.env"
Import-DeployEnvFile -Path $envPath

$hostName = $env:EC2_HOST
$user = if ($env:EC2_USER) { $env:EC2_USER } else { "ubuntu" }
$remoteDir = if ($env:EC2_REMOTE_DIR) { $env:EC2_REMOTE_DIR } else { "/opt/btc/backend" }
$service = if ($env:EC2_SERVICE_NAME) { $env:EC2_SERVICE_NAME } else { "btc.service" }
$key = $env:EC2_SSH_KEY
$sshPort = if ($env:EC2_SSH_PORT) { $env:EC2_SSH_PORT } else { "22" }

if (-not $hostName) {
    throw "EC2_HOST is required in .aws-ec2.env"
}

$sshArgs = @("-p", $sshPort, "-o", "StrictHostKeyChecking=accept-new")
$scpArgs = @("-P", $sshPort, "-o", "StrictHostKeyChecking=accept-new")
if ($key) {
    $sshArgs += @("-i", $key)
    $scpArgs += @("-i", $key)
}

$target = "${user}@${hostName}"
$stagingName = "btc-backend-deploy.tar.gz"
$stagingPath = Join-Path $env:TEMP $stagingName

Write-Host "Packaging backend from $backendRoot ..."
Push-Location $backendRoot
try {
    $excludes = @(
        "--exclude=./.venv",
        "--exclude=./venv",
        "--exclude=./tech",
        "--exclude=./__pycache__",
        "--exclude=./**/__pycache__",
        "--exclude=./.pytest_cache",
        "--exclude=./uploads",
        "--exclude=./.env",
        "--exclude=./.aws-ec2.env",
        "--exclude=./test_reports"
    )
    if (Test-Path $stagingPath) { Remove-Item -Force $stagingPath }
    & tar -czf $stagingPath @excludes .
    if ($LASTEXITCODE -ne 0) { throw "tar failed ($LASTEXITCODE)" }
} finally {
    Pop-Location
}

Write-Host "Uploading to ${target}:${remoteDir} ..."
& ssh @sshArgs $target "mkdir -p '$remoteDir'"
if ($LASTEXITCODE -ne 0) { throw "ssh mkdir failed" }

& scp @scpArgs $stagingPath "${target}:/tmp/$stagingName"
if ($LASTEXITCODE -ne 0) { throw "scp failed" }

$remoteCmd = @"
set -e
cd '$remoteDir'
tar -xzf /tmp/$stagingName
rm -f /tmp/$stagingName
if [ -x ./.venv/bin/pip ]; then
  ./.venv/bin/pip install -q -r requirements.txt
elif command -v pip3 >/dev/null 2>&1; then
  pip3 install -q -r requirements.txt
fi
sudo systemctl restart '$service'
sudo systemctl is-active --quiet '$service' && echo Service '$service' is active
"@

Write-Host "Extracting on EC2 and restarting $service ..."
& ssh @sshArgs $target $remoteCmd
if ($LASTEXITCODE -ne 0) { throw "remote deploy failed" }

Remove-Item -Force $stagingPath -ErrorAction SilentlyContinue
Write-Host "EC2 deploy complete."
exit 0