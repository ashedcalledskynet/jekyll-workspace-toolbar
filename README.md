# Jekyll Workspace Toolbar

Preview published and scheduled Jekyll content from the VS Code editor toolbar.

## Installation
Requires VS Code 1.85 or later and a working Jekyll project with Ruby and Bundler.

Download the VSIX from [GitHub Releases](https://github.com/ashedcalledskynet/jekyll-workspace-toolbar/releases) once a release is available. Stop running servers and disable Jekyll Run and the generic Workspace Toolbar Buttons extension if installed. In VS Code, open Extensions, select the ellipsis menu and choose **Install from VSIX**. Merge the [example files](https://github.com/ashedcalledskynet/jekyll-workspace-toolbar/tree/main/examples/.vscode) into your workspace `.vscode` directory, preserving unrelated settings and tasks, and reload VS Code. Existing v0.2.6 users need no configuration changes.

## Controls
- Start Jekyll: normal preview.
- Start Jekyll Future: include future posts.
- Stop Jekyll: stop either mode.
- Restart Jekyll: preserve the managed server mode.

Starting or switching opens the default browser after HTTP readiness (up to 120 seconds). Restart does not open another tab. Set `workspaceToolbar.jekyllOpenBrowser` to false to disable automatic opening.

## Configuration
See examples/.vscode in the source archive. Enable the toolbar with `workspaceToolbar.jekyllEnabled`; `workspaceToolbar.jekyllPort` defaults to 4000 and must match both tasks. Tasks must be named Jekyll and Jekyll Future.

## Limitations
Single-root workspaces only. External listener inspection is Windows-only and requires confirmation before termination. External servers cannot be restarted because their original arguments are unknown. Task state includes startup and does not prove HTTP readiness. No debug sessions are stopped. v0.2.6 was tested by the user on Windows; v0.2.9 installation and branding were verified in VS Code. Comprehensive cross-platform testing has not been performed.

MIT licence.

## Migration from prototype
Stop servers and uninstall local-workspace-tools.workspace-toolbar-jekyll-prototype before installing this release. Reload VS Code. Existing workspace settings and tasks remain unchanged. The SVG master is included in the source; the extension uses its PNG rendering.
