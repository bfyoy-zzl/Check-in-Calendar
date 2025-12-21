📅 打卡日历 (Overtime Calendar)

关注工作与生活的平衡，记录每一份付出与休息。

🚀 快速通道

🔗 [点击进入详细介绍页面](https://bfyoy-zzl.github.io/Check-in-Calendar/)

📥 [点击下载 Windows 桌面版](https://github.com/bfyoy-zzl/Check-in-Calendar/releases)

📖 项目简介

打卡日历 是一款基于 Electron 和 React 构建的现代化桌面应用程序。

在快节奏的职场生活中，记录工时往往是一件繁琐的小事，但对于个人的权益保障和生活平衡却至关重要。本项目旨在提供一个轻量、安全、本地化的解决方案，帮助您轻松记录每日的工作状态（加班、请假、休息），并提供自动化的月度统计功能。

数据完全存储在您的本地设备中，绝不上传云端，给您满满的安全感。

✨ 核心功能

📊 可视化日历：直观的月视图，清晰展示每日状态，操作简单顺滑。

🇨🇳 中国节假日支持：内置 2024-2026 年的公历与农历节日算法，自动标记春节、中秋、国庆等法定节假日。

📝 全面的记录类型：

加班：精确记录加班时长（支持 0.5h 步进）。

请假：记录请假类型与时长。

休息：标记调休或周末状态。

📈 自动统计：实时计算当月的总加班时长、请假时长及休息天数，月底复盘一目了然。

🔒 用户系统与隐私：

支持多用户切换，适合家庭或共享电脑使用。

账户注册、登录及密码保护，支持密保找回。

提供**“访客模式”**供临时体验。

数据隐私：所有数据仅存储在本地 (Local Storage)。

💾 数据备份：支持 JSON 格式的一键导出备份与导入恢复，换机无忧。

🎨 现代 UI 设计：基于 Tailwind CSS 设计，清爽简洁，固定 1000x800 窗口，体验稳定。

🛠️ 技术栈

本项目构建于现代前端技术栈之上：

Core: Electron (v29)

Frontend: React (v18)

Build Tool: Vite

Styling: Tailwind CSS

Icons: Lucide React

🚀 开发与构建

如果您是开发者，想要自己编译或修改代码：

1. 环境准备

请确保你的电脑上安装了 Node.js (建议 v16 或更高版本)。

2. 获取代码

git clone [https://github.com/bfyoy-zzl/Check-in-Calendar.git](https://github.com/bfyoy-zzl/Check-in-Calendar.git)
cd Check-in-Calendar


3. 安装依赖

npm install


4. 启动开发模式

# 同时启动 React 本地服务和 Electron 窗口
npm run electron


5. 打包发布

生成 Windows 可执行文件 (.exe)：

npm run electron:build


打包完成后，安装包将位于 release 目录下。

📄 许可证

本项目采用 MIT 许可证。