const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// 强制禁用代理，防止 v2rayN 干扰
app.commandLine.appendSwitch('no-proxy-server');

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 820,
    // 锁定窗口大小配置：
    minWidth: 1000,
    maxWidth: 1000,
    minHeight: 820,
    maxHeight: 820,
    resizable: false, // 禁止手动拉伸
    maximizable: false, // 禁止最大化
    fullscreenable: false, // 禁止全屏
    title: "打卡日历 v2.0.2",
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

  // 暴露文件操作 API 到渲染进程
  win.webContents.on('dom-ready', () => {
    win.webContents.executeJavaScript(`
      const { ipcRenderer } = require('electron');
      window.electronAPI = {
        selectFile: () => {
          return ipcRenderer.invoke('select-file');
        },
        readFile: (filePath) => {
          return ipcRenderer.invoke('read-file', filePath);
        },
        writeFile: (filePath, content) => {
          return ipcRenderer.invoke('write-file', filePath, content);
        }
      };
    `);
  });

  // IPC 处理

  ipcMain.handle('select-file', async () => {
    const result = await dialog.showSaveDialog(win, {
      title: '选择数据存储位置',
      defaultPath: 'calendar_data.json',
      filters: [
        { name: 'JSON Files', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    return result.canceled ? null : result.filePath;
  });

  ipcMain.handle('read-file', async (event, filePath) => {
    try {
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf-8');
      }
      return null;
    } catch (error) {
      console.error('读取文件失败:', error);
      return null;
    }
  });

  ipcMain.handle('write-file', async (event, filePath, content) => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return true;
    } catch (error) {
      console.error('写入文件失败:', error);
      throw error;
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});