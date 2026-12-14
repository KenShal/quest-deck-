// Builds Steward.
//   1. app.html : the single-file app (also works as a claude.ai artifact), assembled from src/.
//   2. index.html + cloud.js + manifest + icons at the repo root: the standalone site GitHub Pages serves.
// Run: node web/build.mjs
// The Money tab lives in src/money/ and is copied unchanged from Quest Deck v1; this script injects it as is.
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const NAME = 'Steward';

/* ---------- 1. assemble app.html ---------- */
let events = rd('src/events.js');
const inject = (marker, file) => { if (!events.includes(marker)) throw new Error('build: marker missing ' + marker); events = events.replace(marker, '\n/* --- money (unchanged from v1) --- */\n' + rd(file) + '\n/* --- end money --- */\n'); };
inject('/*@@MONEY_CLICK@@*/', 'src/money/click.js');
inject('/*@@MONEY_CHANGE@@*/', 'src/money/change.js');
inject('/*@@MONEY_SUBMIT@@*/', 'src/money/submit.js');
const js = ['src/core.js', 'src/templates.js', 'src/timeline.js', 'src/daycal.js', 'src/views.js', 'src/sheets.js', 'src/money/money.js'].map(rd).join('\n') + '\n' + events;
const shell = `<div class="app"><nav class="side" id="side" aria-label="Main"></nav><main id="main"><div id="view"></div></main></div>
<nav class="tabbar" id="tabbar" aria-label="Main"></nav>
<button class="fab" id="fab" data-act="qlog" hidden aria-label="Log a spend">₹</button>
<button id="cloud-btn" type="button" hidden aria-hidden="true"></button>
<div id="sheet-root"></div><div id="timer-root"></div><div id="toasts" aria-live="polite"></div>`;
const app = `<title>${NAME}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
${rd('src/money/money.css')}
${rd('src/styles.css')}
</style>
${shell}
<script>
${js}
</script>`;
fs.writeFileSync(path.join(root, 'app.html'), app);

/* ---------- 2. standalone site ---------- */
let site = app.replace(`<title>${NAME}</title>\n`, '').replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '');
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${NAME}</title>
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${NAME}">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#f4f4f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<style>*,*::before,*::after{box-sizing:border-box}html,body{margin:0}</style>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"></script>
<script src="cloud.js"></script>
</head>
<body>
`;
fs.writeFileSync(path.join(root, 'index.html'), head + site + '\n</body>\n</html>\n');
fs.copyFileSync(path.join(root, 'web', 'cloud.js'), path.join(root, 'cloud.js'));
fs.writeFileSync(path.join(root, '.nojekyll'), '');
fs.writeFileSync(path.join(root, 'manifest.webmanifest'), JSON.stringify({
  name: NAME, short_name: NAME, start_url: './', scope: './', display: 'standalone',
  background_color: '#f4f4f7', theme_color: '#5856d6',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
}, null, 2));

// app icon: white check on an indigo-to-violet gradient, 4x supersampled
function icon(size) {
  const a = [0x58, 0x56, 0xd6], b = [0x8e, 0x4f, 0xd8], fg = [255, 255, 255], ss = 4;
  const pts = [[0.27, 0.53], [0.43, 0.68], [0.74, 0.35]], w = 0.085;
  const seg = (px, py, [ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  };
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let hit = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const px = (x + (sx + 0.5) / ss) / size, py = (y + (sy + 0.5) / ss) / size;
        if (Math.min(seg(px, py, pts[0], pts[1]), seg(px, py, pts[1], pts[2])) < w) hit++;
      }
      const g = (x + y) / (2 * size), al = hit / (ss * ss), o = y * (size * 3 + 1) + 1 + x * 3;
      for (let c = 0; c < 3; c++) { const bg = a[c] + (b[c] - a[c]) * g; raw[o + c] = Math.round(bg + (fg[c] - bg) * al); }
    }
  }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const v of buf) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const s of [180, 192, 512]) fs.writeFileSync(path.join(root, `icon-${s}.png`), icon(s));
console.log('built app.html and the site at the repo root');
