# Windows per-user installer

The unsigned PowerShell scripts copy only Aurora's own files. They do not
modify or locate Codex, edit the registry/PATH, install Node, start a server,
or download anything. No administrator rights are required. Node.js 22 or
later must already be on PATH, and the extracted source ZIP must stay intact.

From the extracted release directory, in PowerShell:

```powershell
.\scripts\Install-Aurora.ps1 -DryRun
.\scripts\Install-Aurora.ps1
& (Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'OpenNovaryn.Codex-Aurora\Start-Aurora.ps1')
```

Open the loopback URL printed by the launcher. Stop the server with Ctrl+C.
If Windows or organizational policy prevents running unsigned scripts, use
the portable route, `node scripts/serve.mjs`, rather than changing policy.

An identical reinstall is a no-op. To replace a release, first stop the
server and run the uninstaller from your extracted copy:

```powershell
.\scripts\Uninstall-Aurora.ps1 -DryRun
.\scripts\Uninstall-Aurora.ps1
```

The uninstaller refuses to remove modified managed files, retains files
Aurora doesn't own, and does not clear browser preferences. When checking
the installer in a disposable directory, use `-InstallPath` pointing at a
direct child of Windows TEMP named `Aurora-Test-<suffix>`. Both scripts
check that the selected directory and its parents are not links.
