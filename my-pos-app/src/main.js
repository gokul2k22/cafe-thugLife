const { app, BrowserWindow, Menu, ipcMain } = require("electron");
const path = require("path");
const isDev = require("electron-is-dev");

/**
 * Creates the main application window.
 * Configures window dimensions, web preferences for security, and loads the React app.
 */
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      // Path to the preload script, which helps securely expose Node.js APIs to the renderer.
      preload: path.join(__dirname, "preloader.js"),
      // Disables Node.js integration in the renderer process for security reasons.
      nodeIntegration: false,
      // Isolates the renderer's JavaScript context from Electron's internal APIs for security.
      contextIsolation: true,
      // Disables the 'remote' module, which is deprecated and has security implications.
      enableRemoteModule: false,
    },
  });

  // Load the React application.
  // In development, it loads from the React development server (localhost:3000).
  // In production, it loads the compiled React build from the file system.
  const startURL = isDev ? "http://localhost:3000" : `file://${path.join(__dirname, "../build/index.html")}`;

  mainWindow.loadURL(startURL);

  // Open DevTools automatically in development mode for easier debugging.
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  // Remove the default Electron menu to provide a clean, application-specific UI,
  // which is common for POS systems.
  Menu.setApplicationMenu(null);

  // --- IPC Main Handlers ---
  // Listen for messages from the renderer process (your React app).
  // Example: A 'log-message' channel for the renderer to send logs to the main process.
  ipcMain.on("log-message", (event, message) => {
    console.log("[Renderer Log]:", message);
  });

  // Example: An 'invoke' handler to get the application version from the main process.
  ipcMain.handle("get-app-version", () => {
    return app.getVersion();
  });

  // Add more IPC handlers here as needed for native functionalities
  // e.g., print receipts, open native dialogs, save/load local config.
  // Example: ipcMain.handle('print-receipt', async (event, data) => { /* printing logic */ });
}

// --- Application Lifecycle Events ---

// This event is fired when Electron has finished initializing and is ready to create browser windows.
// This is the ideal place to create your main window.
app
  .whenReady()
  .then(createWindow)
  .catch((err) => {
    console.error("Failed to create window on app ready:", err);
    app.quit(); // Quit if window creation fails at startup
  });

// Quits the application when all windows are closed,
// unless on macOS (darwin) where applications typically remain active in the dock.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// On macOS, if the dock icon is clicked and no windows are open, re-create a window.
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Optional: Implement this if your POS app needs to respond to deep links or custom URL schemes.
// For example, "pos-app://order/123" could open the app to a specific order.
// app.setAsDefaultProtocolClient('pos-app');
