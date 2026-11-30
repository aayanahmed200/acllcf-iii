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
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return result?.result?.value;
};

await send('Page.enable');
await send('Runtime.enable');

await send('Emulation.setDeviceMetricsOverride', {
  width: 390, height: 844, deviceScaleFactor: 2, mobile: true
});
await send('Page.navigate', { url: BASE + '/' });
await sleep(3000);

const menu = await evaluate(`(() => {
  const toggle = document.querySelector('.menu-toggle');
  toggle.click();
  return new Promise(resolve => setTimeout(() => {
    const panel = document.getElementById('mobile-menu');
    resolve({
      expanded: toggle.getAttribute('aria-expanded'),
      panelDisplay: getComputedStyle(panel).display,
      panelVisible: panel.getBoundingClientRect().height > 200,
      bodyLocked: document.body.classList.contains('menu-open'),
      activeElement: document.activeElement && document.activeElement.textContent.trim().slice(0, 24),
      links: panel.querySelectorAll('a').length
    });
  }, 450));
})()`);

const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot?.data) await Bun.write('screens/menu-390.png', Buffer.from(shot.data, 'base64'));

await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
await sleep(500);

const closed = await evaluate(`(() => ({
  expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
  panelDisplay: getComputedStyle(document.getElementById('mobile-menu')).display,
  bodyLocked: document.body.classList.contains('menu-open'),
  focus: document.activeElement && document.activeElement.className
}))()`);

await send('Emulation.setDeviceMetricsOverride', {
  width: 768, height: 1024, deviceScaleFactor: 2, mobile: true
});
await send('Page.navigate', { url: BASE + '/contact' });
await sleep(3500);

const contact = await evaluate(`(() => {
  const frame = document.querySelector('.map-frame');
  const iframe = frame && frame.querySelector('iframe');
  return {
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    frameHeight: frame ? Math.round(frame.getBoundingClientRect().height) : null,
    iframeSrc: iframe ? iframe.getAttribute('src').slice(0, 60) : null,
    directions: [...document.querySelectorAll('a')].some(a => a.href.includes('dir/?api=1')),
    h1: document.querySelector('h1')?.textContent.trim()
  };
})()`);

console.log(JSON.stringify({ menu, closed, contact }, null, 2));
ws.close();
