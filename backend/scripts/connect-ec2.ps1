# Open SSH session to production EC2 (backend host).
# Config: backend/.aws-ec2.env

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $scriptDir "_env-file.ps1")

$backendRoot = Get-BackendRoot -ScriptsDir $scriptDir
$envPath = Join-Path $backendRoot ".aws-ec2.env"
Import-DeployEnvFile -Path $envPath

$hostName = $env:EC2_HOST
$user = if ($env:EC2_USER) { $env:EC2_USER } else { "ubuntu" }
$key = $env:EC2_SSH_KEY
$sshPort = if ($env:EC2_SSH_PORT) { $env:EC2_SSH_PORT } else { "22" }

if (-not $hostName) {
    throw "EC2_HOST is required in .aws-ec2.env"
}

$sshArgs = @("-p", $sshPort)
if ($key) {
    $sshArgs += @("-i", $key)
}

Write-Host "Connecting to ${user}@${hostName} ..."
& ssh @sshArgs "${user}@${hostName}"