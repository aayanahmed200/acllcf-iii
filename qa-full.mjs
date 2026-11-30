const PORT = 9333;
const BASE = process.env.SITE || 'https://acllcf.vercel.app';
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
const pending = new Map();
let seq = 0;
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
};
await new Promise(r => { ws.onopen = r; });
const send = (method, params = {}) => new Promise(res => {
  const id = ++seq; pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))?.result?.value;

await send('Page.enable');
await send('Runtime.enable');

const shots = [
  { name: 'full-home-1440', url: '/', width: 1440, scale: 0.42 },
  { name: 'full-about-1440', url: '/about', width: 1440, scale: 0.42 },
  { name: 'full-leaderboard-1440', url: '/leaderboard', width: 1440, scale: 0.55 },
  { name: 'full-home-390', url: '/', width: 390, mobile: true, scale: 0.5 }
];

for (const item of shots) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: item.width, height: 900, deviceScaleFactor: 1, mobile: Boolean(item.mobile)
  });
  await send('Page.navigate', { url: BASE + item.url });
  await sleep(3200);
  await evaluate(`document.querySelectorAll('img').forEach(i => { if (!i.loading) i.loading = 'eager'; }); window.scrollTo(0, document.body.scrollHeight); 0`);
  await sleep(1200);
  await evaluate(`window.scrollTo(0, 0); 0`);
  await sleep(600);
  const height = await evaluate('document.documentElement.scrollHeight');
  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: item.width, height: Math.min(height, 6000), scale: item.scale }
  });
  if (shot?.data) await Bun.write(`screens/${item.name}.png`, Buffer.from(shot.data, 'base64'));
  console.log(item.name, height);
}
ws.close();
