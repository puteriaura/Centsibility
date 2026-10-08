# B1 Docker and Hyper-V check — 8 October 2026

**CONFIRMED:** no Docker Desktop uninstall registration was found under HKLM/HKCU, including the 32-bit uninstall registry. Neither standard executable path exists: `C:\Program Files\Docker\Docker\Docker Desktop.exe` or `C:\Users\ASUS\AppData\Local\Programs\Docker\Docker\Docker Desktop.exe`. No Docker Desktop installation was found by these checks. This conclusion is stronger than merely finding no `docker` command on PATH; it does not enumerate arbitrary portable/custom installation directories.

The requested `systeminfo` command succeeded outside the restricted CIM/filesystem context. Its entire Hyper-V Requirements section is:

```text
Hyper-V Requirements:          A hypervisor has been detected. Features required for Hyper-V will not be displayed.
```

**CONFIRMED:** systeminfo does not expose separate firmware/SLAT/DEP requirement values when a hypervisor is detected. The earlier Worker B statement that firmware virtualization is disabled must not be treated as established by this output. No BIOS setting was changed.

Exact next step: install Docker Desktop using the official Windows installer, then start Docker Desktop and confirm its engine is running. If the installer requests WSL prerequisites or a reboot, complete those user-controlled installation steps. Do not change BIOS based on the earlier report. Installation/startup was not performed in this task. Docker availability does not itself prove a direct disposable Postgres target; that separate gate still requires the configured URL and two verified backend connections.
