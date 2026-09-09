---
trigger: always_on
description: Guidelines on starting, connecting, and disconnecting from Blender MCP server.
---

## Blender MCP Connection and Launch Instructions

This project includes a local Blender Model Context Protocol (MCP) server integration to allow agents to interact with the 3D scene in Blender.

### Reconnecting/Starting Blender:
If Blender is closed or the connection to port `9876` fails:
1. Terminate any orphaned Blender processes:
   ```powershell
   Stop-Process -Name "blender" -Force -ErrorAction SilentlyContinue
   ```
2. Launch Blender with the wrapper script that loads the addon and starts the socket server:
   ```powershell
   Start-Process -FilePath "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -ArgumentList "--python", '"c:\Users\ASUS\Documents\2026\SEM 2\FYP\FYP1 D-Day\SourceCode\SD032_DriveMy_BolehEdit\.agents\mcp_servers\Blender-MCP-For-Antigravity\run_blender_mcp.py"' -RedirectStandardOutput "blender_stdout.txt" -RedirectStandardError "blender_stderr.txt"
   ```

### Disconnecting from Blender:
To shut down Blender cleanly:
- Execute `import bpy; bpy.ops.wm.quit_blender()` using the `execute_blender_code` tool.
- Alternatively, stop the process via:
  ```powershell
  Stop-Process -Name "blender" -Force
  ```
