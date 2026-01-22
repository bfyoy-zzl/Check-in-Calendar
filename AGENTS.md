# 打卡日历 (Overtime Calendar) - 项目文档

## 项目概述

打卡日历是一款基于 Electron 和 React 构建的现代化桌面应用程序，专注于工作与生活的平衡。该应用提供了一个轻量、安全、本地化的解决方案，帮助用户轻松记录每日的工作状态（加班、请假、休息），并提供自动化的月度统计功能。

**核心特点：**
- 数据完全本地存储（Local Storage），绝不上传云端
- 支持多用户系统，包含注册、登录、密保找回和访客模式
- 内置 2024-2026 年中国节假日算法（公历与农历）
- 可视化日历界面，支持加班、请假、休息三种记录类型
- 自动统计月度总加班时长、请假时长和休息天数
- 支持 JSON 格式的数据导出备份与导入恢复

## 技术栈

### 核心技术
- **Electron** (v29.1.0) - 桌面应用框架
- **React** (v18.2.0) - 前端 UI 框架
- **Vite** (v5.2.0) - 构建工具和开发服务器
- **Tailwind CSS** (v3.4.1) - UI 样式框架
- **Lucide React** (v0.344.0) - 图标库

### 移动端支持（可选）
- **Capacitor** (v8.0.0) - 用于构建 Android 应用

### 开发工具
- **ESLint** (v8.57.0) - 代码质量检查
- **PostCSS** + **Autoprefixer** - CSS 处理
- **electron-builder** (v24.13.3) - 打包工具

## 项目结构

```
MyCalendar/
├── src/                    # 源代码目录
│   ├── App.jsx            # 主应用组件（包含所有业务逻辑）
│   ├── App.css            # 应用样式
│   ├── main.jsx           # React 入口文件
│   ├── index.css          # 全局样式
│   └── assets/            # 静态资源
├── public/                # 公共资源
│   ├── icon.ico           # Windows 图标
│   ├── icon.png           # 应用图标
│   └── vite.svg           # Vite 图标
├── android/               # Android 项目（Capacitor）
├── dist/                  # 构建输出目录
├── release/               # 打包输出目录
├── electron-main.js       # Electron 主进程
├── capacitor.config.ts    # Capacitor 配置
├── vite.config.js         # Vite 配置
├── tailwind.config.js     # Tailwind CSS 配置
├── eslint.config.js       # ESLint 配置
└── package.json           # 项目依赖和脚本
```

## 构建和运行

### 开发模式

启动开发服务器（仅 Web）：
```bash
npm run dev
```

启动 Electron 桌面应用（开发模式）：
```bash
npm run electron
```

注意：`npm run electron` 会同时启动 Vite 开发服务器和 Electron 窗口。

### 构建生产版本

构建 Web 版本：
```bash
npm run build
```

构建 Windows 桌面应用（.exe）：
```bash
npm run electron:build
```

打包完成后，安装包将位于 `release/` 目录下。

### 代码检查

运行 ESLint 检查代码质量：
```bash
npm run lint
```

### 预览生产构建

```bash
npm run preview
```

## 开发约定

### 代码风格
- 使用 React Hooks 进行状态管理
- 所有组件使用函数式组件
- 使用 Tailwind CSS 进行样式设计
- 使用 Lucide React 图标库
- 遵循 ESLint 规则（React Hooks 和 React Refresh）

### 数据存储
- 所有用户数据存储在浏览器 Local Storage 中
- 用户信息存储键：`ot_users`
- 用户记录存储键：`ot_records_{username}`（访客模式：`ot_records_guest`）
- 最后登录用户：`ot_last_user`
- 记住密码：`ot_remember_pass`

### Electron 配置
- 固定窗口大小：1000x800（禁止调整大小、最大化、全屏）
- 窗口图标：`public/icon.png`（开发）/ `dist/icon.png`（生产）
- 禁用代理：`app.commandLine.appendSwitch('no-proxy-server')`
- 本地文件加载：从 `dist/index.html` 加载

### Capacitor 配置
- 应用 ID：`com.bfyoy.calendar`
- 应用名称：打卡日历
- Web 目录：`dist`
- Android 支持已配置

### Vite 配置
- Base 路径：`./`（用于 Capacitor Android 打包）
- React 插件已启用

## 核心功能模块

### 1. 用户认证系统
- **登录**：用户名 + 密码验证
- **注册**：用户名、密码、密保问题和答案
- **找回密码**：通过密保问题重置密码
- **访客模式**：无需登录的临时体验模式
- **记住密码**：可选的密码记忆功能
- **自动登录**：可选的自动登录功能

### 2. 日历系统
- **月视图**：42 格日历布局（6 行 7 列）
- **节日显示**：内置 2024-2026 年公历和农历节日
- **今日高亮**：当天日期用蓝色背景标记
- **月份切换**：支持上/下月切换和"今天"按钮

### 3. 记录类型
- **加班**：记录加班时长（支持 0.5h 步进），橙色标记
- **请假**：记录请假类型与时长，紫色标记
- **休息**：标记调休或周末状态，绿色标记（可附加加班时长）

### 4. 统计功能
- 自动计算当月总加班时长
- 自动计算当月总请假时长
- 自动统计当月休息天数

### 5. 数据管理
- **导出备份**：将用户记录导出为 JSON 文件
- **导入恢复**：从 JSON 文件恢复记录（会覆盖当前数据）
- **设置**：修改密码、切换自动登录、退出登录

## 重要注意事项

1. **数据隐私**：所有数据仅存储在本地，不上传云端
2. **窗口大小**：Electron 窗口固定为 1000x800，不可调整
3. **节假日数据**：仅支持 2024-2026 年的节日算法
4. **Capacitor 构建**：Vite base 必须设为 `'./'` 才能正常打包 Android
5. **本地存储**：数据存储在 Local Storage 中，清除浏览器数据会丢失记录

## 贡献指南

在修改代码时，请确保：
1. 遵循现有的代码风格和结构
2. 运行 `npm run lint` 确保代码符合 ESLint 规则
3. 测试核心功能（用户认证、日历记录、统计数据）
4. 保持数据存储格式的向后兼容性