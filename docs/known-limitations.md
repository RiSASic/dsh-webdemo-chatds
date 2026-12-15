# Known Limitations

Kept truthful and version-stamped. Last updated: 2026-12-15 (0.13.1).

## Not verified (implemented, but no real-usage acceptance)

- **Real web search billing**: the search protocol path is implemented and protocol-tested; real search with the official API was not exercised in acceptance (cost confirmation belongs to the user).
- **Voice transcription**: depends on the DeepSeek ASR endpoint and credentials; not exercised on Linux.
- **IME composition edge cases** and exhaustive font-size/width layout matrices.
- **DSH 0.3.0-rc.2 live-host re-verification**: 0.13.1 passes typecheck, build and automated tests; an isolated-host check covers forwarded health, page and icon requests. Login-expiry handling, API-key/account auth, persistence and Shadow DOM panel remount have not yet been re-accepted on a live host.

## Environment boundaries

- **Linux directory picker**: DSH's official `uiWorkspace.pickDirectory()` exists on web, but on hosts without a desktop portal the Host-side chooser may fail or hang. The settings page therefore always offers a manual absolute-path grant with the same Host-side validation.
- **Agent work-branch workspace picking**: the dialog lists registered DSH workspaces via the official registry; the directory picker is only offered when creating a new workspace.
- **Attachment filename sanitization**: non-ASCII filenames are rewritten to a whitelist (`[A-Za-z0-9._() -]`) on disk; message content is unaffected.

## Cost accounting

- Rich-channel usage is recorded into the `dsh-cost-meter` unified ledger through its official `external_usage.json` protocol (source `chatds-rich`, idempotent per message). The meter's native budget widget still counts the DSH ledger only; WebChat's budget view merges both and states the caveat in the UI.

## Compatibility

- Peer range declared for DSH `>=0.3.0-rc.2 <0.4.0-0` (0.12.6 and earlier targeted the DSH 0.2.x line). DSH 0.3.x is within the declared range; 0.4.0 and later are not claimed.
- macOS: untested.
- **Agent Side Chat** requires DSH Desktop; on Linux Web the component row exists but is disabled by default.

## Import/export

- Archives whose attachments were originally cloud-only references cannot restore the underlying blobs; the UI states this explicitly and preserves the metadata.
