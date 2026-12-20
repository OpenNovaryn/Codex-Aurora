[CmdletBinding()]
param([string]$InstallPath, [switch]$DryRun)
Set-StrictMode -Version 2
$ErrorActionPreference = 'Stop'

if ([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT) { throw 'This installer supports Windows only.' }
$names = @(
    'web/index.html', 'web/style.css', 'web/app.mjs', 'web/engine.mjs',
    'web/schema.mjs', 'web/codex-adapter.mjs', 'web/logo.svg',
    'web/nature-ocean.mjs', 'web/space.mjs', 'web/cyberpunk.mjs', 'web/ambient.mjs',
    'scripts/serve.mjs', 'scripts/Uninstall-Aurora.ps1',
    'LICENSE', 'Start-Aurora.ps1'
)
$defaultRoot = [Environment]::GetFolderPath('LocalApplicationData')
if (-not $defaultRoot) { throw 'LocalApplicationData is unavailable.' }
$defaultPath = [IO.Path]::Combine($defaultRoot, 'OpenNovaryn.Codex-Aurora')
if (-not $PSBoundParameters.ContainsKey('InstallPath')) { $InstallPath = $defaultPath }
if ($InstallPath -notmatch '^[A-Za-z]:[\\/]' -or $InstallPath.Substring(2).Contains(':')) { throw 'A local absolute path is required.' }
$destination = [IO.Path]::GetFullPath($InstallPath).TrimEnd('\','/')
$parent = [IO.Path]::GetDirectoryName($destination)
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\','/')
if ($destination -ne $defaultPath -and
    ($parent -ne $temp -or [IO.Path]::GetFileName($destination) -notmatch '^Aurora-Test-[A-Za-z0-9-]{1,48}$')) {
    throw 'Use the default path, or a direct child of Windows TEMP named Aurora-Test-<suffix>.'
}
function Assert-SafePath([string]$Path) {
    for ($current = $Path; $current; $current = [IO.Path]::GetDirectoryName($current)) {
        $entry = Get-Item -LiteralPath $current -Force -ErrorAction SilentlyContinue
        if ($entry -and ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "Linked path refused: $current" }
    }
}
function Assert-RegularFile([string]$Path) {
    Assert-SafePath $Path
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { throw "Required file missing: $Path" }
}
function Write-PrivateText([string]$Path,[string]$Text) {
    [IO.File]::WriteAllText($Path, $Text, [Text.UTF8Encoding]::new($false))
}
function Read-Manifest([string]$Directory) {
    $marker = Join-Path $Directory '.aurora-install.json'
    Assert-RegularFile $marker
    if ((Get-Item -LiteralPath $marker).Length -gt 8192) { throw 'Unexpected install manifest.' }
    $value = Get-Content -LiteralPath $marker -Raw | ConvertFrom-Json
    if ($value.product -cne 'OpenNovaryn/Codex-Aurora' -or $value.schema -ne 1) { throw 'Not an Aurora-managed installation.' }
    $properties = @($value.files.PSObject.Properties)
    if ($properties.Count -ne $names.Count) { throw 'Unexpected manifest file list.' }
    foreach ($name in $names) {
        $property = $value.files.PSObject.Properties[$name]
        if (-not $property -or $property.Name -cne $name -or $property.Value -cnotmatch '^[a-f0-9]{64}$') {
            throw 'Unexpected manifest file entry.'
        }
    }
    return $value
}
Assert-SafePath $destination
if (-not (Test-Path -LiteralPath $parent -PathType Container)) { throw 'Install parent does not exist.' }

$node = Get-Command -Name 'node.exe' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) { throw 'Node.js 22 or later must already be available on PATH.' }
$version = & $node.Source --version
if ($LASTEXITCODE -ne 0 -or "$version" -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 22) { throw 'Node.js 22 or later is required.' }

$source = Split-Path -Parent $PSScriptRoot
$launcher = @'
[CmdletBinding()]
param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
$node = Get-Command -Name 'node.exe' -CommandType Application -ErrorAction Stop | Select-Object -First 1
$arguments = @((Join-Path $PSScriptRoot 'scripts/serve.mjs'))
if ($DryRun) { $arguments += '--dry-run' }
& $node.Source @arguments
exit $LASTEXITCODE
'@
$sha = [Security.Cryptography.SHA256]::Create()
try { $launcherHash = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($launcher)))).Replace('-','').ToLowerInvariant() }
finally { $sha.Dispose() }
$hashes = [ordered]@{}
foreach ($name in $names) {
    if ($name -eq 'Start-Aurora.ps1') { $hashes[$name] = $launcherHash; continue }
    $file = Join-Path $source $name
    Assert-RegularFile $file
    $hashes[$name] = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant()
}

if (Test-Path -LiteralPath $destination) {
    $old = Read-Manifest $destination
    foreach ($name in $names) {
        $target = Join-Path $destination $name
        Assert-RegularFile $target
        if ($old.files.PSObject.Properties[$name].Value -cne $hashes[$name] -or
            (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() -cne $hashes[$name]) {
            throw 'A different or changed installation already exists; uninstall it explicitly before installing this version.'
        }
    }
    Write-Output "Aurora already installed and verified: $destination"
    return
}
if ($DryRun) { Write-Output "Dry run: would install Aurora to $destination. No files written."; return }

$stage = Join-Path $parent ('Aurora-Stage-' + [Guid]::NewGuid().ToString('N'))
Assert-SafePath $stage
if (Test-Path -LiteralPath $stage) { throw 'Staging path exists.' }
[void](New-Item -ItemType Directory -Path $stage)
foreach ($subdir in @('web','scripts')) { [void](New-Item -ItemType Directory -Path (Join-Path $stage $subdir)) }
try {
    foreach ($name in $names) {
        $target = Join-Path $stage $name
        if ($name -eq 'Start-Aurora.ps1') { Write-PrivateText $target $launcher }
        else { Copy-Item -LiteralPath (Join-Path $source $name) -Destination $target }
        if ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() -cne $hashes[$name]) {
            throw "Staging checksum mismatch: $name"
        }
    }
    $manifest = [ordered]@{ product = 'OpenNovaryn/Codex-Aurora'; schema = 1; files = $hashes }
    Write-PrivateText (Join-Path $stage '.aurora-install.json') ($manifest | ConvertTo-Json -Depth 4)
    Assert-SafePath $destination
    [IO.Directory]::Move($stage, $destination)
} catch {
    throw "Installation did not replace the destination. If a staging directory remains, inspect it separately: $stage. $($_.Exception.Message)"
}
Write-Output "Installed Aurora: $destination"
Write-Output 'Run Start-Aurora.ps1 to start the local companion; no application was launched.'
