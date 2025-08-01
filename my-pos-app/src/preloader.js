const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // Example: Exposing an IPC method to send data from React to main process
  sendDataToMain: (data) => ipcRenderer.send("data-from-renderer", data),
  // Example: Exposing an IPC method to receive data from main process in React
  onDataFromMain: (callback) => ipcRenderer.on("data-from-main", (event, data) => callback(data)),
  // Example: Exposing a method to get app version
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
});

// You can expose other Node.js or Electron APIs here if needed, but only what's absolutely necessary.
// For example, if you need to interact with the file system for local storage:
// contextBridge.exposeInMainWorld('fileSystem', {
//   readConfig: () => ipcRenderer.invoke('read-config'),
//   writeConfig: (data) => ipcRenderer.invoke('write-config', data)
// });
