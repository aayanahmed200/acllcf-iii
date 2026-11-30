const PORT = 9333;
const BASE = process.env.SITE || 'https://acllcf.vercel.app';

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

await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE + '/contact' });
await sleep(2800);
await evaluate(`document.querySelector('.quiet-line').scrollIntoView({ block: 'center' })`);
await sleep(800);

const info = await evaluate(`(() => {
  const line = document.querySelector('.quiet-line');
  const link = line.querySelector('a');
  const style = getComputedStyle(link);
  return {
    text: line.textContent.trim(),
    href: link.getAttribute('href'),
    fontSize: style.fontSize,
    color: style.color,
    underline: style.borderBottomWidth
  };
})()`);

let shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot?.data) await Bun.write('screens/staff-link.png', Buffer.from(shot.data, 'base64'));

await evaluate(`document.querySelector('.quiet-line a').click()`);
await sleep(2500);
const afterClick = await evaluate(`({ url: location.pathname, heading: document.querySelector('h1')?.textContent })`);

await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: BASE + '/contact' });
await sleep(2500);
await evaluate(`document.querySelector('.quiet-line').scrollIntoView({ block: 'center' })`);
await sleep(700);
shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot?.data) await Bun.write('screens/staff-link-390.png', Buffer.from(shot.data, 'base64'));

console.log(JSON.stringify({ info, afterClick }, null, 2));
ws.close();
