# WebChat for DeepSeek Harness (ChatDS)

**Chat lightly by default inside DeepSeek Harness — hand off to the Agent only when real work begins.**

🌐 **Website**: [https://risasic.github.io/dsh-webdemo-chatds/](https://risasic.github.io/dsh-webdemo-chatds/)  
🇨🇳 **中文说明**: [README.zh-CN.md](README.zh-CN.md) · 📦 [Latest Release](https://github.com/RiSASic/dsh-webdemo-chatds/releases/latest) · [Changelog](CHANGELOG.md) · [Issues](https://github.com/RiSASic/dsh-webdemo-chatds/issues)

> WebChat is an independent community plugin for **DeepSeek Harness (DSH)** adapted from DeepSeek's open-source [chat-demo](https://github.com/deepseek-ai/chat-demo). It brings a fast, familiar everyday chat interface into DSH while reusing your existing DSH models, sessions, and Agent capabilities.
>
> **Not an official DeepSeek product**, and not a webview wrapper around `chat.deepseek.com`.

---

## Why WebChat?

DSH excels at coding, running commands, and automating workspace tasks — but for quick questions, translation, or reading a document, spinning up a full Agent with heavy tool definitions is often slower and more expensive than needed.

- **Open and chat immediately**: Reuse models already configured in DSH with zero duplicate API keys.
- **No unnecessary tool overhead**: Plain chat sends no extra tool schemas by default; thinking, web search, and local retrieval are opt-in.
- **Seamless Agent handoff**: When a conversation turns into a real coding task, branch it directly into a native DSH Agent workspace.
- **Reliable local history**: Sessions are stored in DSH rather than ephemeral browser storage, with Markdown / JSON / ZIP export.

---

## Three Modes at a Glance

| Mode | Best For | Key Difference |
| --- | --- | --- |
| **Chat** | Everyday Q&A, writing, translation, uploaded docs | Lightweight pure chat — no extra tools attached |
| **Plan (Read-Only)** | Searching & analyzing explicitly authorized folders | Read-only access; never modifies your files |
| **Agent Work Branch** | Coding, editing files, running commands | Hands off to DSH-native Agent with full sandbox & approval rules |

---

## Key Features

- **Familiar Reading & Math UI**: Streaming replies, KaTeX math formulas, Mermaid diagrams, code highlighting, session search/pin/archive.
- **Attachments & Authorized Local Retrieval**: Drag-and-drop files (with text extraction for common text & Office docs), or grant revocable read-only folder access on your DSH host.
- **Agent Side Chat (Optional)**: Open an independent side discussion next to a running Agent task without altering the main task.
- **Custom Appearance**: Tune accent colors, opacity, corner radius, reading width, font size, light/dark theme, and EN / ZH / JA UI languages.
- **Optional Integrations**: Works out of the box on its own, and connects automatically to `dsh-context`, `dsh-cost-meter`, and DSH voice input when installed.

---

## Installation

### Recommended: DSH Plugin Manager

Open **DSH → Plugins → Add plugin** and enter:

```text
dsh-webdemo-chatds
```

Enable **WebChat Main** to show **WebChat** in the sidebar. Enable **Agent Side Chat** separately if you want the side discussion panel.

### CLI Install

```bash
dsh plugin --profile web add dsh-webdemo-chatds
```

You can also download the `.tgz` package from [GitHub Releases](https://github.com/RiSASic/dsh-webdemo-chatds/releases/latest) and install it through DSH's plugin manager.

---

## Quick Start

1. Click **WebChat** in the left sidebar.
2. Pick any model already configured in DSH and start chatting.
3. Toggle **Deep Thinking**, **Web Search**, or attach files whenever needed.
4. Ready to make real edits? Create a DSH **Agent work branch** right from the message.

---

## Cost, Privacy & Compatibility

- **Cost**: WebChat does not include free model quota; actual cost depends on your chosen model and provider.
- **Privacy**: Model credentials stay in the DSH Host. Local folder retrieval is strictly opt-in, read-only, and revocable.
- **Requirements**: [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) **0.3.0-rc.2 or newer (below 0.4.0)**. For DSH 0.2.x, use WebChat 0.12.6 or earlier. Building from source requires Node.js **24.22.3+** and `pnpm`.

---

## Development

```bash
git clone https://github.com/RiSASic/dsh-webdemo-chatds.git
cd dsh-webdemo-chatds
corepack enable
pnpm install
pnpm --filter @dsh-chat/shared run build
pnpm -r run typecheck
pnpm -r run test
pnpm --filter dsh-webdemo-chatds run build
```

---

## License & Credits

Released under the [MIT License](LICENSE). Adapted from DeepSeek's open-source [chat-demo](https://github.com/deepseek-ai/chat-demo) with original notices preserved in [NOTICE](packages/chat-main/NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
