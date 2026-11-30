const PORT = 9333;
const BASE = process.env.SITE || 'http://127.0.0.1:3005';
const PASSWORD = process.env.PASSWORD;

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
const pending = new Map();
let seq = 0;

ws.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message.result);
    pending.delete(message.id);
  }
};

await new Promise(resolve => { ws.onopen = resolve; });
const send = (method, params = {}) =>
  new Promise(resolve => {
    const id = ++seq;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evaluate = async expression =>
  (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))?.result?.value;

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE + '/admin' });
await sleep(2500);

const loginState = await evaluate(`document.querySelector('.admin-login') ? 'form' : 'other'`);

const signedIn = await evaluate(`fetch('/api/admin/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ password: ${JSON.stringify(PASSWORD)} })
}).then(r => r.status)`);

await send('Page.navigate', { url: BASE + '/admin' });
await sleep(2500);

const workspace = await evaluate(`(() => ({
  signedIn: Boolean(document.querySelector('.admin-grid')),
  fields: [...document.querySelectorAll('.admin-grid input, .admin-grid select')].length,
  panels: [...document.querySelectorAll('.panel h2')].map(h => h.textContent),
  error: document.querySelector('.form-error')?.textContent || null
}))()`);

const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot?.data) await Bun.write('screens/admin-workspace.png', Buffer.from(shot.data, 'base64'));

console.log(JSON.stringify({ loginState, signedIn, workspace }, null, 2));
ws.close();
