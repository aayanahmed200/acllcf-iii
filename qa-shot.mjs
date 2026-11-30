const PORT = 9333;
const BASE = process.env.SITE || 'https://acllcf.vercel.app';

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find(t => t.type === 'page');
if (!page) throw new Error('no page target');

const ws = new WebSocket(page.webSocketDebuggerUrl);
const pending = new Map();
const events = [];
let seq = 0;

ws.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  } else {
    events.push(message);
  }
};

await new Promise(resolve => { ws.onopen = resolve; });

const send = (method, params = {}) =>
  new Promise(resolve => {
    const id = ++seq;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');

const sleep = ms => new Promise(r => setTimeout(r, ms));

const cases = [
  { name: 'home-320', url: '/', width: 320, height: 700, mobile: true },
  { name: 'home-390', url: '/', width: 390, height: 844, mobile: true },
  { name: 'home-768', url: '/', width: 768, height: 1024, mobile: true },
  { name: 'home-1440', url: '/', width: 1440, height: 900, mobile: false },
  { name: 'about-390', url: '/about', width: 390, height: 844, mobile: true },
  { name: 'wings-1440', url: '/wings', width: 1440, height: 1200, mobile: false },
  { name: 'contact-1440', url: '/contact', width: 1440, height: 1400, mobile: false },
  { name: 'leaderboard-1440', url: '/leaderboard', width: 1440, height: 1100, mobile: false },
  { name: 'about-1024', url: '/about', width: 1024, height: 900, mobile: false },
  { name: 'contact-390', url: '/contact', width: 390, height: 1000, mobile: true },
  { name: 'contact-map', url: '/contact', width: 1440, height: 900, mobile: false, scrollTo: '.map-frame' },
  { name: 'home-map', url: '/', width: 1440, height: 900, mobile: false, scrollTo: '.map-frame' },
  { name: 'home-1920', url: '/', width: 1920, height: 1080, mobile: false },
  { name: 'admin-390', url: '/admin', width: 390, height: 844, mobile: true },
  { name: '404-1440', url: '/missing-page', width: 1440, height: 900, mobile: false }
];

const report = [];

for (const item of cases) {
  events.length = 0;
  await send('Emulation.setDeviceMetricsOverride', {
    width: item.width,
    height: item.height,
    deviceScaleFactor: item.mobile ? 2 : 1,
    mobile: item.mobile
  });
  await send('Page.navigate', { url: BASE + item.url });
  await sleep(3200);

  if (item.scrollTo) {
    await send('Runtime.evaluate', {
      expression: `document.querySelector('${item.scrollTo}').scrollIntoView({ block: 'center' })`
    });
    await sleep(900);
  }

  const metrics = await send('Runtime.evaluate', {
    expression: `(() => {
      const de = document.documentElement;
      const wm = document.querySelector('.hero-wordmark');
      const nav = document.querySelector('.site-nav');
      return {
        title: document.title,
        scrollWidth: de.scrollWidth,
        innerWidth: window.innerWidth,
        overflow: de.scrollWidth > window.innerWidth + 1,
        wordmark: wm ? { size: getComputedStyle(wm).fontSize, width: Math.round(wm.getBoundingClientRect().width) } : null,
        navDisplay: nav ? getComputedStyle(nav).display : null,
        toggleDisplay: getComputedStyle(document.querySelector('.menu-toggle')).display,
        header: Math.round(document.querySelector('.site-header').getBoundingClientRect().height),
        brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc),
        h1: document.querySelector('h1')?.textContent?.trim().slice(0, 70) || null,
        mainId: document.querySelector('main')?.id || null,
        canvasHeight: de.scrollHeight
      };
    })()`,
    returnByValue: true
  });

  const errors = events.filter(e =>
    e.method === 'Runtime.exceptionThrown' ||
    (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') ||
    (e.method === 'Log.entryAdded' && e.params.entry.level === 'error')
  ).map(e => e.params.exceptionDetails?.text || e.params.entry?.text || e.params.args?.map(a => a.value).join(' '));

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  if (shot.result?.data) {
    await Bun.write(`screens/${item.name}.png`, Buffer.from(shot.result.data, 'base64'));
  }

  report.push({ case: item.name, ...metrics.result.result.value, errors });
}

console.log(JSON.stringify(report, null, 2));
ws.close();
