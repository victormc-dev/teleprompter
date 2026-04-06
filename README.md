# 智能提词器 (Smart Teleprompter)

一款跨平台的桌面提词器应用，支持实时语音识别和自动滚动。使用 Electron、React 和 Transformers.js 构建。

![平台](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-blue)
![许可证](https://img.shields.io/badge/license-MIT-green)

## 功能特性

- **实时语音识别**：自动检测语音并滚动内容
  - 浏览器 Web Speech API（内置，无需下载）
  - 本地 Whisper 模型（Transformers.js，离线支持）
  - OpenAI Whisper API
  - Azure 语音服务
  - 自定义 API 端点

- **智能高亮**：朗读时自动高亮当前词汇

- **丰富的显示设置**：
  - 字体大小、字重、行高
  - 文字颜色和高亮颜色
  - 左/中/右对齐
  - 浅色/深色/跟随系统主题

- **滚动模式**：
  - 自动滚动（与语音同步）
  - 手动滚动

- **多语言支持**：支持 10+ 种语音识别语言

## 技术栈

- **框架**：Electron 28
- **前端**：React 18 + TypeScript
- **样式**：TailwindCSS
- **动画**：Framer Motion
- **状态管理**：Zustand
- **本地 AI**：@xenova/transformers (Whisper)
- **构建**：Vite + electron-builder

## 安装

### 下载安装

下载适合您平台的最新版本：

- **macOS**: `Teleprompter-1.0.0-arm64.dmg`
- **Windows**: 即将推出
- **Linux**: 即将推出

### 源码构建

```bash
# 克隆并安装依赖
cd teleprompter
npm install --ignore-scripts

# 构建 Web 资源
npm run build

# 打包为桌面应用
npm run electron:build
```

## 使用说明

1. **输入文本**：直接输入或粘贴脚本，或导入 `.txt` 文件
2. **配置设置**：点击齿轮图标调整显示参数，选择语音服务和模型
3. **开始**：点击录音按钮并开始说话
4. **观看**：提词器将自动滚动并高亮您正在阅读的词汇

### 设置选项

| 设置项 | 说明 |
|--------|------|
| 主题 | 浅色 / 深色 / 跟随系统 |
| 字体大小 | 16px - 72px |
| 字重 | 100 - 900 |
| 滚动速度 | 0.5x - 2.0x |
| 语言 | 语音识别语言 |

## 项目结构

```
teleprompter/
├── src/
│   ├── main/index.ts          # Electron 主进程
│   ├── preload/preload.ts     # 预加载脚本
│   └── renderer/
│       ├── App.tsx            # 主应用组件
│       ├── components/
│       │   ├── TextInput.tsx  # 文本输入视图
│       │   ├── TeleprompterView.tsx  # 提词器主显示
│       │   ├── ControlBar.tsx # 播放控制栏
│       │   └── SettingsPanel.tsx     # 设置面板
│       ├── hooks/
│       │   └── useWhisper.ts  # 本地 Whisper 模型钩子
│       └── store/
│           └── settingsStore.ts      # 状态管理
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## API 配置

### OpenAI Whisper
- API Key：`sk-...`
- 端点：默认 OpenAI

### Azure 语音
- API Key：Azure 订阅密钥
- 端点：`https://{region}.api.cognitive.microsoft.com`

### 自定义 API
- 支持任意 REST API 端点
- 可配置端点和 API Key

## 开发命令

```bash
# 启动开发服务器
npm run dev

# 启动 Electron 开发模式
npm run electron:dev

# 生产环境构建
npm run build
```

## 许可证

MIT

## 致谢

- [Transformers.js](https://huggingface.co/docs/transformers.js) - 本地 AI 推理
- [Framer Motion](https://www.framer.com/motion/) - 流畅动画效果