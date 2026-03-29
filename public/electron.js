const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const isDev = require('electron-is-dev');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, '../src/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
  });

  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC Handlers for file operations
const notesDir = path.join(os.homedir(), 'Documents', 'Notes-md');

// Ensure Notes-md directory exists
if (!fs.existsSync(notesDir)) {
  fs.mkdirSync(notesDir, { recursive: true });
}

ipcMain.handle('get-file-tree', async () => {
  return buildFileTree(notesDir);
});

ipcMain.handle('read-file', async (event, filePath) => {
  const fullPath = path.join(notesDir, filePath);
  try {
    const content = fs.readFileSync(fullPath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  const fullPath = path.join(notesDir, filePath);
  try {
    fs.writeFileSync(fullPath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('create-file', async (event, filePath) => {
  const fullPath = path.join(notesDir, filePath);
  try {
    fs.writeFileSync(fullPath, '', 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('create-folder', async (event, folderPath) => {
  const fullPath = path.join(notesDir, folderPath);
  try {
    fs.mkdirSync(fullPath, { recursive: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-item', async (event, itemPath, itemType) => {
  const fullPath = path.join(notesDir, itemPath);
  try {
    if (itemType === 'folder') {
      fs.rmSync(fullPath, { recursive: true, force: true });
    } else {
      fs.unlinkSync(fullPath);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

function buildFileTree(dirPath) {
  const items = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  entries.forEach((entry) => {
    const relativePath = path.relative(notesDir, path.join(dirPath, entry.name));
    if (entry.isDirectory()) {
      items.push({
        name: entry.name,
        path: relativePath,
        type: 'folder',
        children: buildFileTree(path.join(dirPath, entry.name)),
      });
    } else if (entry.name.endsWith('.md')) {
      items.push({
        name: entry.name,
        path: relativePath,
        type: 'file',
      });
    }
  });

  return items.sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === 'folder' ? -1 : 1;
  });
}
