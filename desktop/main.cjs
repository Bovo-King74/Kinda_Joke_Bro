const { app, BrowserWindow, protocol, net, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

protocol.registerSchemesAsPrivileged([{ scheme: 'oikia', privileges: {
  standard: true, secure: true, supportFetchAPI: true, stream: true
} }]);
// Resolve the existing Electron profile before changing the displayed name.
app.setName('KJB Escape Room');
const saveProfile = app.getPath('userData');
app.setName('Kinda Joke Bro');
app.setPath('userData', saveProfile);
app.whenReady().then(() => {
  const root = path.join(__dirname, 'dist');
  protocol.handle('oikia', request => {
    const url = new URL(request.url);
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); }
    catch { return new Response(null, {status: 400}); }
    if (pathname.includes('\0')) return new Response(null, {status: 400});
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (url.host !== 'casa' || !file.startsWith(root + path.sep)) return new Response(null, {status: 403});
    return net.fetch(pathToFileURL(file).href);
  });
  session.defaultSession.setPermissionRequestHandler((_web, permission, reply) => reply(permission === 'fullscreen'));
  const win = new BrowserWindow({title: app.getName(), width: 1280, height: 800, minWidth: 440, minHeight: 400,
    webPreferences: {sandbox: true, contextIsolation: true, nodeIntegration: false}});
  win.webContents.setWindowOpenHandler(() => ({action: 'deny'}));
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== 'oikia://casa/' && url !== 'oikia://casa/index.html') event.preventDefault();
  });
  win.on('page-title-updated', event => event.preventDefault());
  win.loadURL('oikia://casa/');
});
app.on('window-all-closed', () => app.quit());
