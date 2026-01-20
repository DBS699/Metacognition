const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');


function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 900,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.cjs'),
            webSecurity: false // Relax security for file:// loading debug
        },
        titleBarStyle: 'hiddenInset',
        vibrancy: 'under-window',
        visualEffectState: 'active'
    });

    if (isDev) {
        win.loadURL('http://localhost:3000');
    } else {
        win.loadFile('dist/index.html');
    }

    // Open external links in browser
    win.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    // DEBUG: Force DevTools
    win.webContents.openDevTools({ mode: 'detach' });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// --- IPC Handlers ---

// Replicate API Proxy (Solves CORS)
ipcMain.handle('replicate-request', async (event, { url, method, headers, body }) => {
    console.log(`[IPC] Proxying Replicate Request to: ${url}`);
    try {
        const fetch = (await import('node-fetch')).default;
        const response = await fetch(url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });

        const data = await response.json();

        return {
            ok: response.ok,
            status: response.status,
            data: data
        };
    } catch (error) {
        console.error("[IPC] Replicate Error:", error);
        return {
            ok: false,
            error: error.message
        };
    }
});
