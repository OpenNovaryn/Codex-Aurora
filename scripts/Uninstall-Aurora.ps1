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

if (-not (Test-Path -LiteralPath $destination)) { Write-Output 'Aurora is not installed at this path.'; return }
$old = Read-Manifest $destination
# Validate every owned item before deleting anything. Missing managed files are
# safe to skip, making it possible to retry after a transient IO failure.
$existing = @()
foreach ($name in $names) {
    $target = Join-Path $destination $name
    Assert-SafePath $target
    if (-not (Test-Path -LiteralPath $target)) { continue }
    Assert-RegularFile $target
    if ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() -cne $old.files.PSObject.Properties[$name].Value) {
        throw "An Aurora-managed file was modified. Nothing was removed: $name"
    }
    $existing += $target
}
if ($DryRun) { Write-Output "Dry run: would remove $($existing.Count) unchanged Aurora-managed files. No files removed."; return }
foreach ($target in $existing) { Assert-RegularFile $target; [IO.File]::Delete($target) }
$marker = Join-Path $destination '.aurora-install.json'
Assert-RegularFile $marker
[IO.File]::Delete($marker)
foreach ($directory in @((Join-Path $destination 'web'), (Join-Path $destination 'scripts'), $destination)) {
    Assert-SafePath $directory
    if ((Test-Path -LiteralPath $directory -PathType Container) -and
        -not (Get-ChildItem -LiteralPath $directory -Force | Select-Object -First 1)) {
        [IO.Directory]::Delete($directory, $false)
    }
}
Write-Output 'Removed Aurora-managed files. Unrelated files and browser preferences were not changed.'
