const PORT = 9333;
const BASE = process.env.SITE || 'http://127.0.0.1:5501';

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
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
});
await send('Page.navigate', { url: BASE + '/' });
await sleep(2500);

const before = await evaluate(`(() => {
  const h = document.querySelector('.site-header').getBoundingClientRect();
  const w = document.querySelector('.hero-wordmark').getBoundingClientRect();
  const img = document.querySelector('.hero-media img');
  return {
    headerTop: Math.round(h.top), headerHeight: Math.round(h.height),
    wordmark: { top: Math.round(w.top), left: Math.round(w.left), width: Math.round(w.width), size: getComputedStyle(document.querySelector('.hero-wordmark')).fontSize },
    navCenter: Math.round(document.querySelector('.site-nav').getBoundingClientRect().left + document.querySelector('.site-nav').getBoundingClientRect().width / 2),
    viewportCenter: Math.round(window.innerWidth / 2),
    logo: Math.round(document.querySelector('.site-mark img').getBoundingClientRect().width),
    image: { current: img.currentSrc.split('/').pop(), natural: img.naturalWidth },
    heroHeight: Math.round(document.querySelector('.hero').getBoundingClientRect().height),
    scrollbar: getComputedStyle(document.documentElement).scrollbarColor
  };
})()`);

await evaluate('window.scrollTo(0, 1400)');
await sleep(700);

const after = await evaluate(`(() => {
  const h = document.querySelector('.site-header').getBoundingClientRect();
  return { scrollY: Math.round(window.scrollY), headerTop: Math.round(h.top), headerHeight: Math.round(h.height), scrolledClass: document.querySelector('.site-header').className };
})()`);

await send('Page.captureScreenshot', { format: 'png' }).then(shot => {
  if (shot?.data) return Bun.write('screens/scrolled-1440.png', Buffer.from(shot.data, 'base64'));
});

// Mobile menu
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: BASE + '/' });
await sleep(2500);
const menu = await evaluate(`(() => {
  document.querySelector('.menu-toggle').click();
  return new Promise(resolve => setTimeout(() => {
    const panel = document.getElementById('mobile-menu');
    resolve({
      expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
      visible: panel.getBoundingClientRect().height > 300,
      links: [...panel.querySelectorAll('a')].map(a => a.textContent.trim().replace(/^\\d+/, '').trim())
    });
  }, 500));
})()`);
const menuShot = await send('Page.captureScreenshot', { format: 'png' });
if (menuShot?.data) await Bun.write('screens/menu-390.png', Buffer.from(menuShot.data, 'base64'));

await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });

console.log(JSON.stringify({ before, after, menu }, null, 2));
ws.close();
