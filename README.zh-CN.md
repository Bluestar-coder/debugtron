# Debugtron

[English](README.md) | [简体中文](README.zh-CN.md)

[![lint](https://github.com/pd4d10/debugtron/workflows/lint/badge.svg)](https://github.com/pd4d10/debugtron/actions)

Debugtron 是一个用于调试生产环境 Electron 应用的桌面工具。它基于 Electron、React 和 TypeScript 构建，提供了统一的图形界面，用于发现、启动和调试任意 Electron 应用，并集成专业的 DevTools 调试能力。

![截图](assets/0.png)

## 功能特性

- 自动发现应用：跨平台检测已安装的 Electron 应用，并提供可视化列表。
- 一键启动调试：为任意 Electron 应用附加调试参数启动，支持同时管理多个调试会话。
- DevTools 集成：可分别打开 Node.js 主进程与渲染进程对应的 Chrome DevTools。
- 实时日志监控：内置终端界面，可实时查看 stdout 和 stderr 输出。

## 适用场景

- 开发与测试：调试生产构建、分析性能问题、验证功能表现。
- 线上问题排查：定位已部署应用中的异常并复现客户问题。
- 质量保障：在目标应用未内建调试能力时，补充调试与排查手段。

## 安装

按你的平台下载最新版本：

**[从 GitHub Releases 下载](https://github.com/pd4d10/debugtron/releases)**

### 支持平台

- Windows（x64）
- macOS（Intel 与 Apple Silicon）
- Linux（x64，AppImage）

## 快速开始

1. 启动 Debugtron。
2. 从自动发现的 Electron 应用列表中选择目标应用。
3. 点击启动调试，为目标应用附加调试参数。
4. 使用 `Inspect` 按钮分别打开不同进程对应的 DevTools。
5. 在内置日志面板中查看应用实时输出。

## 开发

### 前置要求

- Node.js 18+
- Yarn 包管理器

### 本地启动

```bash
# 克隆仓库
git clone https://github.com/pd4d10/debugtron.git
cd debugtron

# 安装依赖
yarn install

# 以开发模式启动应用
yarn start

# 在本地打包应用
yarn package

# 生成可分发安装包
yarn make
```

### 项目结构

```text
src/
├── main/           # Electron 主进程逻辑
│   ├── actions.ts  # Redux thunk 动作
│   ├── targets/    # 本地与远程目标的发现和启动适配器
│   └── store.ts    # 主进程 Redux Store
├── renderer/       # React 前端界面
│   ├── app.tsx     # 主应用组件
│   ├── session.tsx # 调试会话界面
│   └── device-*.tsx# 设备列表与详情面板
├── reducers/       # Redux 状态管理
└── preload.ts      # 安全的 IPC 预加载脚本
```

## 贡献

欢迎提交 Issue、功能建议或 Pull Request。

### 开发约定

- 使用 TypeScript 严格模式。
- 遵循现有代码风格与项目结构。
- 提交信息应清晰表达改动目的。
- 涉及平台相关改动时，尽量在多平台上验证。

## 许可证

本项目采用 MIT License，详见 [LICENSE](LICENSE)。
