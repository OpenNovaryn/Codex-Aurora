$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2
$target = Join-Path ([IO.Path]::GetTempPath()) ('Aurora-Test-' + [Guid]::NewGuid().ToString('N'))
$install = Join-Path $PSScriptRoot 'Install-Aurora.ps1'
$uninstall = Join-Path $PSScriptRoot 'Uninstall-Aurora.ps1'
function Need($condition, [string]$message) { if (-not $condition) { throw $message } }
& $install -InstallPath $target -DryRun
Need (-not (Test-Path -LiteralPath $target)) 'Installer dry run created a directory.'
& $install -InstallPath $target
$marker = Join-Path $target '.aurora-install.json'
Need (Test-Path -LiteralPath $marker -PathType Leaf) 'Manifest not created.'
$initial = (Get-FileHash -LiteralPath $marker).Hash
& $install -InstallPath $target
Need ((Get-FileHash -LiteralPath $marker).Hash -eq $initial) 'Identical reinstall modified the manifest.'
& (Join-Path $target 'Start-Aurora.ps1') -DryRun
if ($LASTEXITCODE) { throw 'Installed launcher failed its dry run.' }
$userFile = Join-Path $target 'local-notes.txt'
Set-Content -LiteralPath $userFile -Value 'Keep this.'
& $uninstall -InstallPath $target -DryRun
Need (Test-Path -LiteralPath $marker) 'Uninstall dry run removed the manifest.'
$managed = Join-Path $target 'web/logo.svg'
$original = [IO.File]::ReadAllBytes($managed)
try {
    Add-Content -LiteralPath $managed -Value 'Modification'
    $blocked = $false
    try { & $uninstall -InstallPath $target } catch { $blocked = $_.Exception.Message -like '*modified*' }
    Need $blocked 'Modified managed file was not refused.'
    Need (Test-Path -LiteralPath $marker) 'Refused uninstall unexpectedly removed the manifest.'
} finally { [IO.File]::WriteAllBytes($managed, $original) }
& $uninstall -InstallPath $target
Need (-not (Test-Path -LiteralPath $managed)) 'Managed file remains.'
Need (-not (Test-Path -LiteralPath $marker)) 'Manifest remains.'
Need (Test-Path -LiteralPath $userFile) 'Unexpected file was removed.'
$blocked = $false
try { & $install -InstallPath $target } catch { $blocked = $true }
Need $blocked 'Installer accepted an existing unowned directory.'
Need (Test-Path -LiteralPath $userFile) 'Unexpected file was removed during refusal.'
[IO.File]::Delete($userFile)
[IO.Directory]::Delete($target, $false)
Write-Output 'Installer smoke passed: dry runs, installation, verified no-op, launcher, refusal, uninstall, preservation.'
