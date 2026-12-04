# FlowDocMake 0.4.0

## Authority Boundary

Owner: FlowDoc Project Control. Core owns document validation and rendering.
Service owns draft storage and access. Runtime preflight confirms the local
package and authoring contract before any draft mutation.

FlowDocMake uses document model 20 with FlowDoc Service 0.6.1 and Core 0.6.1.
It supports draft authoring, PDF previews and PDF tasks. The Service DOCX route
is separate. Publishing templates is outside this plugin.

## Build and connect

From the Project Control source checkout, run:

```sh
node tools/build-flowdocmake.mjs --candidate-profile tests/fixtures/flowdocmake-model20-release-profile.json --out <new-absolute-output-directory> --core-archive <absolute-path-to-reviewed-core-archive>
```

The downloaded ZIP already contains this build. Extract it with its hidden
files. From the matching Service checkout with the reviewed vendor archive,
run `npm ci` and `npm run build` to prepare the local Service code and MCP SDK.
Migrate the intended Service 0.6.1 database with `node dist/cli.js migrate`.
Run the reviewed Service image with the port published on `127.0.0.1`.

Set `FLOWDOCMAKE_CONFIG` to an absolute path to a protected local JSON file
with these fields:

| Field | Value |
| --- | --- |
| `pluginRoot` | Absolute path to the extracted FlowDocMake directory |
| `serviceRoot` | Absolute path to the matching built Service checkout with installed dependencies and the reviewed archive in `vendor` |
| `url` | HTTP URL and port published by the local Docker container, using `127.0.0.1` |
| `container` | Name of the corresponding Service Docker container |
| `credentialFile` | Absolute path to a protected file with the matching `AUTHORING_TOKEN` assignment |
| `python` | Python executable with `pypdf` and `Pillow` |
| `previewDirectory` | Absolute path to the local PDF output directory |

Install Python requirements with `python -m pip install pypdf Pillow`. Have
Docker and `pdftoppm` on PATH. Keep the JSON and credentials outside the
plugin directory. Pass `FLOWDOCMAKE_CONFIG` in the environment that
launches the MCP connection. Call `get_flowdocmake_context` and proceed after
it reports `ready: true`.

For example, on Windows PowerShell:

```powershell
$env:FLOWDOCMAKE_CONFIG = 'C:\FlowDoc\flowdocmake.local.json'
```

A local configuration might contain:

```json
{
  "pluginRoot": "C:\\FlowDoc\\flowdocmake-0.4.0",
  "serviceRoot": "C:\\FlowDoc\\flowdoc-service",
  "url": "http://127.0.0.1:3018",
  "container": "flowdoc-service",
  "credentialFile": "C:\\FlowDoc\\private\\authoring.env",
  "python": "python",
  "previewDirectory": "C:\\FlowDoc\\previews"
}
```

The Core archive SHA256 is
`024dd582926e35fdd3b8362c7eae81a81ded45000dc255799485c22c189ae27b`.
The 297-file installed-package identity SHA256 is
`95c5c3d9116d37b512abe193d161f8a4737efa1f7e51a790ccde3ecb1fed719e`.

Start with the [authoring workflow](skills/flowdocmake/references/docs/developer/authoring/workflow-start.md).
