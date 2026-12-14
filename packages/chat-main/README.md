# dsh-webdemo-chatds

WebChat for DeepSeek Harness — the Main chat surface, Agent Side Chat and optional Data Sharing.

ChatDS 0.12.4 restores three settings levels, adds the live designer to Appearance, and gives global prompts and templates separate tabs. The location picker also accepts custom place names.

ChatDS 0.12.3 includes LaTeX copying with math delimiters, a five-tab settings center, a searchable location picker, and message batch actions under the conversation's More menu. Settings and conversations stay in their existing stores.

Deleting selected messages updates the active conversation, future model context, search, exports, and sharing previews. Older plugin versions can still display the original records. Make a backup before switching versions.

## Install

For the stable version, install **WebChat / ChatDS** from the DSH plugin manager. Use a separate profile for any release from the `next` channel.

Command line:

```bash
dsh plugin --profile web add dsh-webdemo-chatds@latest
```

## Data Sharing (optional, off by default)

Data Sharing is a separate plugin row. It moves selected chat text between devices you own:

- Ed25519 device identity authenticates pairing and handshakes.
- LAN sessions use fresh ephemeral X25519 keys and directional AES-256-GCM keys.
- WebDAV objects use one-time recipient prekeys and a fresh per-message key, so exporting the current device key does not decrypt historical objects.
- LAN discovery finds nearby devices. The sync password authenticates enrollment.
- On Windows, the LAN switch manages ChatDS rules for the current TCP port and mDNS on the Private profile.

To start sharing, enable Data Sharing in the DSH plugin manager. In ChatDS settings, allow LAN connections on each device, set the device sync password on the first device, then use **Join existing devices** on the second. Keep the devices on the same LAN for enrollment.

The project repository contains the full security design, changelog and acceptance reports. [ChatDS repository](https://github.com/Ritacuk/dsh-webdemo-chatds)

## License

MIT. See [LICENSE](LICENSE).
