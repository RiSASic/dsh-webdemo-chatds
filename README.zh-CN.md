# WebChat for DeepSeek Harness (ChatDS)

**在 DeepSeek Harness 里，把日常聊天变得像网页版一样轻快顺手。**

🌐 **项目主页**：[https://risasic.github.io/dsh-webdemo-chatds/](https://risasic.github.io/dsh-webdemo-chatds/)  
📦 **最新版下载**：[Releases](https://github.com/RiSASic/dsh-webdemo-chatds/releases/latest) · [English README](README.md) · [更新日志](CHANGELOG.md)

> **一句话说明白**：平时在 DSH 里只想随口问个问题、翻译一段话、传份文档聊聊，没必要每次都拉起一整套 Agent 和工具。**WebChat 默认让你轻装聊天，真需要写代码或改文件时，再一键交给 DSH Agent。**

> ℹ️ 这是一个独立的开源社区插件，基于 DeepSeek 官方开源的 [chat-demo](https://github.com/deepseek-ai/chat-demo) 适配改造，**并非 DeepSeek 官方产品**，也不是直接把官网网页塞进 iframe。

---

## 为什么装这个插件？

- **打开就能聊，不用先建工作区**：直接复用你在 DSH 里已经配好的模型，不用再填一遍 API Key。
- **简单问题不再大炮打蚊子**：默认不把一大堆工具塞给模型，深度思考、联网搜索和本地检索都按需开关。
- **聊着聊着要干活？无缝切给 Agent**：需要真正改代码、跑命令时，直接从某条聊天记录一键派生一个 DSH 原生 Agent 工作分支。
- **聊天记录稳稳存本地**：由 DSH 会话系统统一管理，不怕清浏览器缓存把记录清没了，还支持导出 Markdown / JSON / ZIP。

---

## 三种模式，按需切换

| 模式 | 适合干什么 | 特点 |
| --- | --- | --- |
| **Chat（日常聊天）** | 问问题、翻译、改文案、看上传的资料 | 默认不挂额外工具，轻快省心 |
| **Plan（只读分析）** | 在你授权的文件夹里查资料、做方案分析 | 只读不写，绝不乱动你的文件 |
| **Agent 工作分支** | 写代码、改文件、跑终端命令 | 交给 DSH 原生 Agent，完整遵守审批与沙箱规则 |

---

## 好用的细节

- **熟悉的阅读体验**：流式输出、公式渲染（KaTeX）、Mermaid 图表、代码高亮、会话搜索与归档。
- **文件与本地检索**：支持拖入/粘贴附件（含常见文本与 Office 文档文本提取）；若想检索电脑里的文件夹，需在设置中手动授权只读目录，随时可撤销。
- **Agent 侧边伴随聊（可选）**：在跑 DSH Agent 任务时，可在旁边开一个独立的讨论窗口随时提问，不打扰、不篡改主任务。
- **外观自由调节**：支持主题色、透明度、圆角、阅读宽度、字号、深浅色跟随，以及中/英/日三语界面。
- **生态联动（可选）**：装了 `dsh-context` / `dsh-cost-meter` 或语音组件时会自动对接，没装也能正常纯聊天。

---

## 怎么安装？

### 方式一：在 DSH 插件管理里直接装（最省事）

打开 **DSH → 插件（Plugins）→ 添加插件**，输入：

```text
dsh-webdemo-chatds
```

安装后启用 **WebChat Main**，左侧就会出现 **WebChat** 入口。如果需要侧边伴随聊，再单独开启 **Agent Side Chat** 即可。

### 方式二：命令行安装

```bash
dsh plugin --profile web add dsh-webdemo-chatds
```

> 如果你用的是桌面端（如 `desktop` profile），请在对应的 profile 或插件管理界面里安装。也可以到 [Releases](https://github.com/RiSASic/dsh-webdemo-chatds/releases/latest) 下载对应版本的 `.tgz` 包离线安装。

---

## 30 秒上手

1. 点左侧的 **WebChat** 进入聊天页。
2. 在输入框右下角选一个你在 DSH 里配好的模型，直接发消息。
3. 需要时再按需点开 **深度思考**、**联网搜索** 或上传附件。
4. 聊出方案后真要动手改项目？点该条回复上的按钮，直接派生 **Agent 工作分支**。

---

## 使用前须知

- **关于费用**：本插件不提供免费额度，实际消耗取决于你选择的模型和 API 服务；插件只是帮你减少纯聊天时不必要的工具上下文开销。
- **关于隐私与文件**：模型密钥统一由 DSH 托管，插件不会索要你的 API Key；本地目录检索默认关闭且严格只读。上传给云端模型的附件遵循对应模型服务商的隐私政策。
- **兼容性**：需要 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) **0.3.0-rc.2 及以上（低于 0.4.0）**；DSH 0.2.x 请使用 WebChat 0.12.6 或更早版本。源码开发需要 Node.js **24.22.3+** 与 pnpm。

---

## 从源码构建（开发者）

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

## 开源协议与致谢

本项目基于 [MIT License](LICENSE) 开源。客户端与流式协议核心改编自 DeepSeek 官方开源项目 [chat-demo](https://github.com/deepseek-ai/chat-demo)，相关版权与第三方声明见 [NOTICE](packages/chat-main/NOTICE) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

感谢 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 及社区众多优秀开源项目的启发与生态支持。
