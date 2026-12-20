#!/usr/bin/env node
/* Quality check for index.html: speed, broken files, console errors and
   accessibility. Runs in CI after smoke_test.js (see verify-data.yml).

   smoke_test.js asks "does every feature still work?". This script asks
   "how well does the page do it?", on a mid-range phone profile:

   HARD FAILS (the job goes red):
     - an uncaught error or a console.error while loading, rendering every
       card, searching or switching themes
     - a request for a file that does not exist (drawing, thumbnail, font)
     - an <img> in any card pointing at a file that is not in the repo
     - a drawing description (alt text) that comes out different from the
       card data, e.g. cut short by a quote mark inside it (escAttr() in
       index.html prevents this; made blocking 2026-12-19 once clean)

   REPORTED, NOT BLOCKING (printed and written to the job summary):
     - timings: first paint, full card list render, a search, scroll smoothness
     - text whose colour contrast is below WCAG AA, per theme
     - controls that show no visible focus ring when reached with Tab
     - duplicate element ids

   The reported items are informational on purpose: timings vary run to run
   on shared CI machines, and a contrast fix changes how the page looks,
   which is Jon's call. Promote an item to a hard fail once it is clean.

   Timings run with the CPU slowed 4x (Chrome DevTools' "mid-tier mobile"
   setting) on a 412 x 915 phone viewport. They are comparable run to run on
   the same CI machine type, not real-phone milliseconds.

   Needs the same Playwright + Chromium as smoke_test.js; no other package. */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const http = require('http');

const ROOT = path.resolve(__dirname, '..');
/* The page is served over http://127.0.0.1, not opened as file://: Chrome
   blocks CSS mask images (the PMR carpet header) on file:// as cross-origin,
   which logs a console error that a real visitor never sees. */
let FILE_URL = '';
const MIME = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
function startServer() {
  const server = http.createServer((req, res) => {
    let rel;
    try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
    const file = path.join(ROOT, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => { FILE_URL = `http://127.0.0.1:${server.address().port}/index.html`; r(server); }));
}
const LOCAL_CHROMIUM = '/opt/pw-browsers/chromium';
const launchOpts = fs.existsSync(LOCAL_CHROMIUM) ? { executablePath: LOCAL_CHROMIUM } : {};

/* ---- Tuning constants ---- */
const CPU_SLOWDOWN = 4;                 // 4 = DevTools "mid-tier mobile"; 1 = no slowdown
const PHONE = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true };
const SEARCH_TERMS = ['fork', 'horst link', 'shimano'];
const SCROLL_MS = 3000;                 // how long the scroll-smoothness test scrolls
const SCROLL_STEP_PX = 40;              // pixels scrolled per animation frame
const JANK_FRAME_MS = 50;               // a frame longer than this is a visible stutter
const CONTRAST_CARDS_OPENED = 3;        // cards opened per theme before sampling contrast
const CONTRAST_MAX_ELEMENTS = 1500;     // text elements sampled per theme
const FOCUS_TAB_PRESSES = 40;           // how many Tab presses the focus check walks
const THEMES = ['wmbc', 'comba', 'camba', 'cambr', 'gazette']; // the .swatch data-set values
const REPORT_LIMIT = 12;                // examples printed per reported list

const hardFailures = [];
const summary = [];
const say = (line) => { console.log(line); summary.push(line); };

function watch(page, label, sink) {
  page.on('pageerror', e => sink.push(`${label}: uncaught error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') sink.push(`${label}: console.error: ${m.text()}`); });
  const local = u => u.startsWith('http://127.0.0.1:');
  const rel = u => decodeURIComponent(new URL(u).pathname).replace(/^\//, '');
  page.on('requestfailed', r => { if (local(r.url())) sink.push(`${label}: request failed: ${rel(r.url())}`); });
  page.on('response', r => { if (local(r.url()) && r.status() >= 400) sink.push(`${label}: missing file: ${rel(r.url())}`); });
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch(launchOpts);

  /* ---------- 1. Timings on a slowed phone ---------- */
  {
    const ctx = await browser.newContext(PHONE);
    const page = await ctx.newPage();
    const errs = [];
    watch(page, 'timing', errs);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });

    await page.goto(FILE_URL, { waitUntil: 'load', timeout: 120000 });
    const load = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] || {};
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return {
        fcp: fcp ? Math.round(fcp.startTime) : null,
        domReady: Math.round(nav.domContentLoadedEventEnd || 0),
        load: Math.round(nav.loadEventEnd || 0),
        nodes: document.getElementsByTagName('*').length,
      };
    });

    const full = await page.evaluate(async () => {
      const twoFrames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const t0 = performance.now();
      activeTab = 'all'; renderTabs(); render();
      const tBuilt = performance.now();
      await twoFrames();
      const tFirst = performance.now();
      const firstCards = document.querySelectorAll('#timeline .card').length;
      /* The rest of the list is built in background batches (index.html,
         LIST BUILT IN BATCHES); wait for them, then measure the whole list. */
      const t1 = performance.now();
      while (listQueue) await new Promise(r => setTimeout(r, 20));
      await twoFrames();
      return {
        build: Math.round(tBuilt - t0),
        total: Math.round(tFirst - t0),
        firstCards,
        cards: document.querySelectorAll('#timeline .card').length,
        rest: Math.round(performance.now() - t1),
        nodes: document.getElementsByTagName('*').length,
        htmlKB: Math.round(document.getElementById('timeline').innerHTML.length / 1024),
      };
    });

    const searches = [];
    for (const q of SEARCH_TERMS) {
      searches.push(await page.evaluate(async (q) => {
        const twoFrames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t0 = performance.now();
        searchQ = q; render();
        await twoFrames();
        const ms = Math.round(performance.now() - t0);
        const shown = shownRefs.length; // cards in the result, built or still queued
        searchQ = ''; render();
        await twoFrames();
        return { q, ms, shown };
      }, q));
    }

    const scroll = await page.evaluate(async ([ms, step]) => {
      activeTab = 'all'; renderTabs(); render();
      window.scrollTo(0, 0);
      const frames = [];
      let last = performance.now();
      const end = last + ms;
      await new Promise(resolve => {
        function tick(now) {
          frames.push(now - last); last = now;
          window.scrollBy(0, step);
          if (now < end) requestAnimationFrame(tick); else resolve();
        }
        requestAnimationFrame(tick);
      });
      frames.shift();
      return frames;
    }, [SCROLL_MS, SCROLL_STEP_PX]);
    const avg = scroll.reduce((a, b) => a + b, 0) / Math.max(1, scroll.length);
    const janky = scroll.filter(f => f > JANK_FRAME_MS).length;

    say('## Speed (phone viewport, CPU slowed ' + CPU_SLOWDOWN + 'x)');
    say('');
    say('| Measure | Result |');
    say('|---|---|');
    say(`| First paint | ${load.fcp ?? 'n/a'} ms |`);
    say(`| Page ready (DOMContentLoaded) | ${load.domReady} ms |`);
    say(`| Page loaded | ${load.load} ms |`);
    say(`| First cards on screen (${full.firstCards} of ${full.cards}) | ${full.total} ms (${full.build} ms building HTML) |`);
    say(`| Rest of the list, built in the background | ${full.rest} ms |`);
    say(`| Card list size | ${full.htmlKB} KB of HTML, ${full.nodes} page elements |`);
    searches.forEach(s => say(`| Search "${s.q}" (${s.shown} cards) | ${s.ms} ms |`));
    say(`| Scrolling the full list | ${Math.round(1000 / avg)} fps average, ${janky} of ${scroll.length} frames over ${JANK_FRAME_MS} ms |`);
    say('');
    hardFailures.push(...errs);
    await ctx.close();
  }

  /* ---------- 2. Every card renders cleanly; files and alt text ---------- */
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  watch(page, 'cards', errs);
  await page.goto(FILE_URL, { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => { activeTab = 'all'; renderTabs(); render(); });
  await page.waitForTimeout(500);

  // Every <img> in the card list must name a file that exists in the repo.
  const srcs = await page.evaluate(() => [...new Set([...document.querySelectorAll('#timeline img')].map(i => i.getAttribute('src')).filter(Boolean))]);
  const missingFiles = srcs.filter(s => !/^(data:|https?:)/.test(s)).filter(s => !fs.existsSync(path.join(ROOT, decodeURIComponent(s.split('#')[0].split('?')[0]))));
  say(`## Files`);
  say('');
  say(`${srcs.length} image files referenced by the card list; ${missingFiles.length} missing.`);
  missingFiles.forEach(f => hardFailures.push(`card image file missing: ${f}`));

  // Alt text must come out exactly as written in the card data (both languages).
  const altReport = await page.evaluate(() => {
    const bad = [];
    const box = document.createElement('div');
    const langs = ['en', 'fr'];
    const saved = state.lang;
    for (const L of langs) {
      state.lang = L;
      D.forEach(d => {
        const figs = d.imgs || (d.img ? [{ src: d.img, alt: d.imgAlt }] : []);
        const want = figs.map(f => tx(f.alt) || null);
        if (!want.some(Boolean)) return;
        box.innerHTML = cardHTML(d);
        const got = [...box.querySelectorAll('.patent-fig img')].map(i => i.getAttribute('alt'));
        want.forEach((w, i) => { if (w && got[i] !== w) bad.push(`${cardRef(d)} (${L}): "${(got[i] || '').slice(-40)}" should end "${w.slice(-40)}"`); });
      });
    }
    state.lang = saved;
    return bad;
  });
  say('');
  say('## Drawing descriptions (alt text)');
  say('');
  say(altReport.length ? `${altReport.length} come out different from the card data:` : 'Every drawing description matches the card data.');
  altReport.forEach(x => hardFailures.push(`alt text differs from the card data: ${x}`));
  altReport.slice(0, REPORT_LIMIT).forEach(x => say(`- ${x}`));

  // Duplicate ids confuse screen readers (aria-labelledby, label for=).
  const dupIds = await page.evaluate(() => {
    const seen = {}; document.querySelectorAll('[id]').forEach(e => { seen[e.id] = (seen[e.id] || 0) + 1; });
    return Object.entries(seen).filter(([, n]) => n > 1).map(([id, n]) => `${id} x${n}`);
  });
  say('');
  say(`Duplicate element ids with every card shown: ${dupIds.length ? dupIds.slice(0, REPORT_LIMIT).join(', ') : 'none'}`);

  /* ---------- 3. Contrast, per theme ---------- */
  const contrast = [];
  for (const theme of THEMES) {
    await page.evaluate(t => { const s = document.querySelector(`.swatch[data-set="${t}"]`); if (s) s.click(); }, theme);
    await page.evaluate(n => { document.querySelectorAll('#timeline .chead').forEach((h, i) => { if (i < n) h.click(); }); }, CONTRAST_CARDS_OPENED);
    await page.waitForTimeout(300);
    const found = await page.evaluate(max => {
      const lum = c => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const L = c => 0.2126 * lum(c.r) + 0.7152 * lum(c.g) + 0.0722 * lum(c.b);
      function bgOf(el) {
        for (let e = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // gradient or picture: can't judge
          const c = rgb(cs.backgroundColor);
          if (c && c.a >= 0.95) return c;
        }
        return { r: 255, g: 255, b: 255, a: 1 };
      }
      const out = [];
      const els = [...document.querySelectorAll('body *')].filter(e => {
        if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return false;
        return [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      }).slice(0, max);
      for (const e of els) {
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden' || +cs.opacity < 0.5) continue;
        const fg = rgb(cs.color), bg = bgOf(e);
        if (!fg || !bg || fg.a < 0.5) continue;
        const a = L(fg), b = L(bg);
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
        const need = (px >= 24 || (bold && px >= 18.66)) ? 3 : 4.5;
        if (ratio < need) {
          const name = e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
          out.push({ name, ratio: Math.round(ratio * 100) / 100, need, text: e.textContent.trim().slice(0, 30) });
        }
      }
      return out;
    }, CONTRAST_MAX_ELEMENTS);
    const byName = {};
    found.forEach(f => { const k = f.name; if (!byName[k] || byName[k].ratio > f.ratio) byName[k] = { ...f, n: (byName[k] ? byName[k].n : 0) + 1 }; else byName[k].n++; });
    contrast.push({ theme, total: found.length, worst: Object.values(byName).sort((a, b) => a.ratio - b.ratio) });
  }
  say('');
  say('## Colour contrast (WCAG AA, reported, not blocking)');
  say('');
  contrast.forEach(c => {
    say(`- **${c.theme}**: ${c.total} text elements below AA${c.worst.length ? '; worst: ' + c.worst.slice(0, 5).map(w => `${w.name} ${w.ratio}:1 (needs ${w.need}) "${w.text}"`).join('; ') : ''}`);
  });
  await page.evaluate(() => { const s = document.querySelector('.swatch[data-set="wmbc"]'); if (s) s.click(); });

  /* ---------- 4. Keyboard focus ring ---------- */
  await page.goto(FILE_URL, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(400);
  const noRing = [];
  for (let i = 0; i < FOCUS_TAB_PRESSES; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
      const label = (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30);
      return ring ? null : `${e.tagName.toLowerCase()} "${label}"`;
    });
    if (r && !noRing.includes(r)) noRing.push(r);
  }
  say('');
  say('## Keyboard focus (reported, not blocking)');
  say('');
  say(noRing.length ? `${noRing.length} of the first ${FOCUS_TAB_PRESSES} Tab stops show no focus ring: ${noRing.slice(0, REPORT_LIMIT).join('; ')}` : `All of the first ${FOCUS_TAB_PRESSES} Tab stops show a focus ring.`);

  hardFailures.push(...errs);
  await browser.close();
  server.close();

  /* ---------- Result ---------- */
  say('');
  say('## Hard failures');
  say('');
  const uniq = [...new Set(hardFailures)];
  say(uniq.length ? uniq.slice(0, 40).map(x => `- ${x}`).join('\n') : 'None.');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '# Quality check\n\n' + summary.join('\n') + '\n');
  if (uniq.length) {
    uniq.slice(0, 40).forEach(x => console.error('::error::' + x));
    process.exit(1);
  }
})().catch(e => { console.error('::error::quality_check.js crashed: ' + (e && e.stack || e)); process.exit(1); });
