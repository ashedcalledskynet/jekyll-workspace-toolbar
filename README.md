# Jekyll Workspace Toolbar

Preview published and scheduled Jekyll content from the VS Code editor toolbar.

## Installation
Stop running servers, disable Jekyll Run and the generic Workspace Toolbar Buttons extension, then install the VSIX. Merge the example files into your workspace .vscode directory and reload VS Code. Existing v0.2.6 users need no configuration changes.

## Controls
- Start Jekyll: normal preview.
- Start Jekyll Future: include future posts.
- Stop Jekyll: stop either mode.
- Restart Jekyll: preserve the managed server mode.

Starting or switching opens the default browser after HTTP readiness (up to 120 seconds). Restart does not open another tab. Set `workspaceToolbar.jekyllOpenBrowser` to false to disable automatic opening.

## Configuration
See examples/.vscode in the source archive. Enable the toolbar with `workspaceToolbar.jekyllEnabled`; `workspaceToolbar.jekyllPort` defaults to 4000 and must match both tasks. Tasks must be named Jekyll and Jekyll Future.

## Limitations
Single-root workspaces only. External listener inspection is Windows-only and requires confirmation before termination. External servers cannot be restarted because their original arguments are unknown. Task state includes startup and does not prove HTTP readiness. No debug sessions are stopped. v0.2.6 was tested by the user on Windows; v0.2.7 branding changes have not been tested in the live UI.

MIT licence.

## Migration from prototype
Stop servers and uninstall local-workspace-tools.workspace-toolbar-jekyll-prototype before installing this release. Reload VS Code. Existing workspace settings and tasks remain unchanged. The SVG master is included in the source; the extension uses its PNG rendering.
