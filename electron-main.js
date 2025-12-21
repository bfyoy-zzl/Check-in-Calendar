const { app, BrowserWindow } = require('electron');
const path = require('path');

// 强制禁用代理，防止 v2rayN 干扰
app.commandLine.appendSwitch('no-proxy-server');

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    // 锁定窗口大小配置：
    minWidth: 1000,
    maxWidth: 1000,
    minHeight: 800,
    maxHeight: 800,
    resizable: false, // 禁止手动拉伸
    maximizable: false, // 禁止最大化
    fullscreenable: false, // 禁止全屏
    title: "打卡日历",
    // 图标配置
    icon: path.join(__dirname, app.isPackaged ? 'dist/icon.png' : 'public/icon.png'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
    },
    autoHideMenuBar: true,
  });

  // 离线加载模式 (最稳定)
  const localFile = path.join(__dirname, 'dist', 'index.html');
  console.log("正在加载本地文件:", localFile);
  win.loadFile(localFile);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});