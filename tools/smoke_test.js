#!/usr/bin/env node
/* Browser smoke test for index.html -- exercises real page behavior, not
   just data shape. This is what catches a render-time crash that
   verify_data.js cannot, since that script only ever inspects the D array
   and never runs the code that reads it. See docs/reference.md's 2026-09-27
   incident note: a missing b[] field parsed fine and looked correct in
   every Node-side check, but crashed cardHTML()/passes() the moment a
   real page actually rendered an affected entry -- breaking search and
   Rabbit Holes navigation in what looked like two unrelated bugs.

   Rabbit Holes is checked BEFORE search, deliberately: typing a query
   navigates off the default home/Atlas tab, and .rh-card stops existing
   in the DOM. An earlier draft of this exact script shipped with that
   ordering backwards and silently "passed" by timing out on a selector
   that no longer existed -- fixed here, called out so it isn't
   reintroduced by a future edit.

   Needs Playwright installed (see tools/package.json) and a Chromium
   build available -- either the one this repo's dev sandbox has
   pre-installed at /opt/pw-browsers/chromium, or Playwright's own
   bundled browser (`npx playwright install --with-deps chromium`), which
   is what CI installs since that fixed sandbox path won't exist there. */
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');

const LOCAL_CHROMIUM = '/opt/pw-browsers/chromium';
const launchOpts = fs.existsSync(LOCAL_CHROMIUM) ? { executablePath: LOCAL_CHROMIUM } : {};

// Category-word terms: broad, common, high collision risk with ANY
// pre-existing entry regardless of what a recent change touched -- this
// is what actually found the 2026-09-27 incident, not a term specific to
// whatever was just added.
const CATEGORY_SEARCH_TERMS = ['wheel', 'frame', 'fork', 'drive', 'comp', 'emtb', 'susp', 'transport', 'tech'];
const MIN_EXPECTED_CARDS = 1; // any of these terms returning 0 is itself suspicious

(async () => {
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const filePath = 'file://' + path.resolve(__dirname, '..', 'index.html');
  await page.goto(filePath);
  await page.waitForTimeout(600);

  let failed = false;

  // Rabbit Holes -- clicking one always renders the FULL unfiltered list
  // (see jumpToCard() in index.html), so this alone touches every entry
  // in D on a single click, making it a stronger whole-file check than
  // any individual search term below.
  // A guided tour (.rh-tour) opens only its own stops, so the full-list
  // check clicks the first automatic hole instead (not the non-bike one either).
  errors.length = 0;
  await page.click('.rh-card:not(.rh-tour):not(.rh-nb) >> nth=0');
  await page.waitForTimeout(400);
  const rhCards = await page.locator('.card').count();
  console.log(`rabbit hole click: ${rhCards} cards rendered, errors: ${JSON.stringify(errors)}`);
  if (errors.length || rhCards < MIN_EXPECTED_CARDS) {
    failed = true;
    console.error('::error::Rabbit Holes click crashed or rendered too few cards.');
  }

  /* Non-bike Rabbit Hole (NB): its pinned hole opens a list of exactly the NB
     cards, a #p= link to an NB card opens it from the bike list, and NB cards
     never reach search, which runs over D only. */
  {
    errors.length = 0;
    await page.evaluate(() => { activeTab = DEFAULT_TAB; listTheme = null; renderTabs(); render(); });
    await page.waitForTimeout(200);
    await page.click('.rh-card.rh-nb');
    await page.waitForTimeout(400);
    const nb = await page.evaluate(() => ({ tab: activeTab, n: NB.length, shown: document.querySelectorAll('#nbList .card').length, total: document.querySelectorAll('.card').length, search: countForQuery('Skurf') }));
    await page.evaluate(() => { activeTab = 'all'; renderTabs(); render(); jumpToCard(cardRef(NB[0])); });
    await page.waitForTimeout(500);
    const opened = await page.evaluate(() => { const c = document.getElementById('p-' + cardRef(NB[0])); return { tab: activeTab, open: !!(c && c.classList.contains('open')) }; });
    console.log(`non-bike rabbit hole: tab ${nb.tab}, ${nb.shown} of ${nb.n} cards, search hits ${nb.search}, #p= opens: ${JSON.stringify(opened)}, errors: ${JSON.stringify(errors)}`);
    if (errors.length || nb.tab !== 'nb' || nb.shown !== nb.n || nb.total !== nb.n || nb.search !== 0 || !opened.open || opened.tab !== 'nb') {
      failed = true;
      console.error('::error::Non-bike Rabbit Hole: wrong list, leaked into search, or #p= link did not open its card.');
    }
    await page.evaluate(() => { activeTab = DEFAULT_TAB; listTheme = null; renderTabs(); render(); });
  }

  /* Guided tours: every tour opens its stops in order (count matches the
     tour), its first card shows a "Next stop" sentence, Next steps to stop 2,
     the URL carries #tour=, the last stop has the way back, and Back returns
     to the rabbit-hole row. Then a #tour= link opens on its first stop. */
  {
    errors.length = 0;
    const tours = await page.evaluate(() => RABBIT_HOLES.filter(h => h.tour).map(h => ({ key: h.tour, n: tourStops(h).length, first: cardRef(tourStops(h)[0].d) })));
    const bad = [];
    for (const tr of tours) {
      await page.evaluate(() => { activeTab = DEFAULT_TAB; listTheme = null; renderTabs(); render(); });
      await page.waitForTimeout(150);
      const btn = page.locator(`.rh-card[data-tour="${tr.key}"]`);
      if (!(await btn.count())) { bad.push(`${tr.key}: no rabbit-hole card`); continue; }
      await btn.first().evaluate(b => b.click());
      await page.waitForTimeout(450);
      const r = await page.evaluate(() => {
        const open = document.querySelector('.card.open');
        return { cards: document.querySelectorAll('#timeline .card').length, open: open && open.id, note: !!(open && open.querySelector('.tour-note')),
          pos: open && open.querySelector('.cn-pos') && open.querySelector('.cn-pos').textContent, hash: location.hash,
          back: !document.getElementById('whereBack').hidden };
      });
      if (r.cards !== tr.n || r.open !== 'p-' + tr.first || !r.note || !/tour=/.test(r.hash) || !r.back) bad.push(`${tr.key}: ${JSON.stringify(r)}`);
    }
    // Walk one tour to its end and back out.
    await page.evaluate(() => { activeTab = DEFAULT_TAB; listTheme = null; renderTabs(); render(); });
    await page.waitForTimeout(150);
    await page.locator('.rh-tour').first().evaluate(b => b.click());
    await page.waitForTimeout(450);
    let steps = 0;
    while (steps < 15) {
      const nx = page.locator('.card.open .cn-next');
      if (!(await nx.count()) || await nx.isDisabled()) break;
      await nx.click(); await page.waitForTimeout(250); steps++;
    }
    const endOk = await page.locator('.card.open .tour-end .tour-back').count();
    await page.locator('.card.open .tour-back').click();
    await page.waitForTimeout(500);
    const home = await page.evaluate(() => ({ tab: activeTab, row: !!document.getElementById('rhRow'), theme: listTheme }));
    await page.goto('about:blank');
    await page.goto(filePath + '#tour=' + tours[0].key);
    await page.waitForTimeout(1200);
    const deep = await page.evaluate(() => ({ open: (document.querySelector('.card.open') || {}).id, cards: document.querySelectorAll('#timeline .card').length }));
    console.log(`guided tours: ${tours.length} open their stops (${bad.length} bad), walked ${steps} steps, end note ${endOk}, back home ${JSON.stringify(home)}, #tour= link ${JSON.stringify(deep)}, errors: ${JSON.stringify(errors)}`);
    if (bad.length || !tours.length || !endOk || home.tab !== 'stats' || !home.row || home.theme || deep.open !== 'p-' + tours[0].first || deep.cards !== tours[0].n || errors.length) {
      failed = true;
      console.error('::error::Guided tour check failed: ' + bad.join(' | '));
    }
    await page.goto('about:blank');
    await page.goto(filePath);
    await page.waitForTimeout(600);
  }

  for (const q of CATEGORY_SEARCH_TERMS) {
    errors.length = 0;
    await page.fill('#searchInput', '');
    await page.fill('#searchInput', q);
    await page.waitForTimeout(500);
    const cards = await page.locator('.card').count();
    console.log(`search "${q}": ${cards} cards, errors: ${JSON.stringify(errors)}`);
    if (errors.length || cards < MIN_EXPECTED_CARDS) {
      failed = true;
      console.error(`::error::search "${q}" crashed or returned suspiciously few cards.`);
    }
  }

  /* A country in the search box finds the cards made or based there. The easyLOOP card says Austria in both languages and its brand is
     registered in BRAND_HQ, so "Austria" (and the French "Autriche") must list it (Jon, 2026-12-22). */
  for (const [q, want] of [['Austria', '12715482'], ['Autriche', '12715482'], ['California', '12391334']]) {
    errors.length = 0;
    await page.fill('#searchInput', '');
    await page.fill('#searchInput', q);
    await page.waitForTimeout(400);
    const hit = await page.evaluate(w => shownRefs.includes(w), want);
    console.log(`country search "${q}" lists card ${want}: ${hit}, errors: ${JSON.stringify(errors)}`);
    if (!hit || errors.length) { failed = true; console.error(`::error::search "${q}" did not list card ${want}.`); }
  }
  await page.fill('#searchInput', '');

  /* Patent numbers pasted in the shapes Google Patents, the USPTO and PDF
     front pages print must find their card first: publication numbers that
     only appear in prose and drawing names, kind codes, commas, slashes,
     EP/DE/design/reissue numbers, a whole Google Patents link. */
  const NUMBER_SEARCHES = [
    ['US20200009908', '11220133'], ['US 2020/0009908 A1', '11220133'], ['US11220133B2', '11220133'],
    ['11,220,133', '11220133'], ['EP 3 590 815 B1', '11220133'],
    ['https://patents.google.com/patent/US20200009908A1/en', '11220133'],
    ['DE 10 2008 011 364 A1', 'DE102008011364A1'], ['US D860,061 S', '10196106'], ['RE39159', '5628524'],
    ['US20060197306', '7216883'],
  ];
  for (const [q, want] of NUMBER_SEARCHES) {
    errors.length = 0;
    await page.fill('#searchInput', '');
    await page.fill('#searchInput', q);
    await page.waitForTimeout(300);
    const first = await page.evaluate(() => shownRefs[0]);
    if (first !== want || errors.length) {
      failed = true;
      console.error(`::error::number search "${q}" showed ${first} first, expected ${want}; errors: ${JSON.stringify(errors)}`);
    }
  }
  console.log(`number search: ${NUMBER_SEARCHES.length} pasted formats checked`);

  /* Every Brands / Inventors chip must return at least one card. A registered
     name that no entry's who[] uses renders a chip that filters to nothing
     (BMC and SCOR did, 2026-10-07). verify_data.js catches it from the data;
     this checks the rendered behavior. */
  errors.length = 0;
  await page.fill('#searchInput', '');
  await page.waitForTimeout(300);
  /* Speed: each chip click re-renders every card twice, and with ~330 chips
     this loop took ~44 of CI's ~50 minutes. On a pull request it checks a
     sample of CHIP_SAMPLE chips spread across the list (the starting point
     moves each day, so the whole list is covered over a couple of weeks);
     verify_data.js already checks every name against the data. SMOKE_FULL=1
     clicks every chip: set on pushes to main, the nightly run and by hand. */
  const CHIP_SAMPLE = 20;
  const full = process.env.SMOKE_FULL === '1';
  const dayOffset = Math.floor(Date.now() / 86400000);
  const chipResult = await page.evaluate(([full, sample, day]) => {
    const out = [];
    const all = [...document.querySelectorAll('.chip[data-fset="brand"], .chip[data-fset="inv"]')];
    let pick = all;
    if (!full && all.length > sample) {
      const step = all.length / sample, off = day % Math.max(1, Math.floor(step));
      pick = Array.from({ length: sample }, (_, i) => all[Math.min(all.length - 1, Math.floor(i * step) + off)]);
    }
    pick.forEach(b => {
      b.click();
      if (!document.querySelectorAll('.card').length) out.push(b.dataset.fset + ':' + b.dataset.fkey);
      b.click();
    });
    return { out, checked: pick.length, total: all.length };
  }, [full, CHIP_SAMPLE, dayOffset]);
  const emptyChips = chipResult.out;
  console.log(`brand/inventor chips checked: ${chipResult.checked} of ${chipResult.total}${full ? ' (full run)' : ' (sample; SMOKE_FULL=1 for all)'}`);
  console.log(`brand/inventor chips returning zero cards: ${JSON.stringify(emptyChips)}, errors: ${JSON.stringify(errors)}`);
  if (emptyChips.length || errors.length) {
    failed = true;
    console.error('::error::Filter chips that return no results: ' + emptyChips.join(', '));
  }

  /* Card cross-links ([[card:ref|text]] -> a.card-xref): from each end of the
     required pairs, open the card, click the link, and confirm the target card
     opens. Keep in step with REQUIRED_CROSSLINKS in verify_data.js. */
  const XLINK_PAIRS = [['615003', '667348'], ['667348', '615003'], ['9701361', '10088020'], ['10088020', '9701361'], ['7934739', '11091219'], ['11091219', '7934739'], ['11155217', '863199'], ['863199', '11155217'], ['11155217', '906223'], ['906223', '11155217'], ['906223', '863199']];
  for (const [from, to] of XLINK_PAIRS) {
    errors.length = 0;
    await page.evaluate(ref => jumpToCard(ref), from);
    await page.waitForTimeout(500);
    const link = page.locator(`#p-${from} a.card-xref[data-xref="${to}"]`).first();
    const found = await link.count();
    if (found) await link.click();
    await page.waitForTimeout(500);
    const opened = await page.locator(`#p-${to}.open`).count();
    console.log(`cross-link ${from} -> ${to}: link found ${found}, target opened ${opened}, errors: ${JSON.stringify(errors)}`);
    if (!found || !opened || errors.length) {
      failed = true;
      console.error(`::error::Cross-link ${from} -> ${to} is missing or did not open its target.`);
    }
  }

  /* [[link:https://…|text]] in prose renders as a new-tab anchor (Boost 148 card). */
  errors.length = 0;
  await page.evaluate(() => jumpToCard('boost-148-spacing-the-un-patent'));
  await page.waitForTimeout(500);
  const ext = await page.locator('#p-boost-148-spacing-the-un-patent a.card-ext[target="_blank"][href^="https://www.pinkbike.com/"]').count();
  console.log(`external prose link on Boost 148 card: ${ext}, errors: ${JSON.stringify(errors)}`);
  if (!ext || errors.length) { failed = true; console.error('::error::External [[link:]] did not render on the Boost 148 card.'); }

  /* A plain left click on an outside link must open the page, not be caught by
     the card-link click handler (which jumped to an undefined card and showed
     the "entry has moved" note until 2026-12-21). The guide's address is
     answered locally so this check needs no network. */
  errors.length = 0;
  await page.context().route('https://www.postmillenniumrenaissance.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>guide</p>' }));
  await page.evaluate(() => jumpToCard('12715482'));
  await page.waitForTimeout(500);
  const guideLink = page.locator('#p-12715482 a.card-ext[href="https://www.postmillenniumrenaissance.com/euro/"]').first();
  const guideFound = await guideLink.count();
  let popupUrl = '';
  if (guideFound) {
    const [popup] = await Promise.all([page.waitForEvent('popup', { timeout: 5000 }).catch(() => null), guideLink.click()]);
    if (popup) { await popup.waitForLoadState().catch(() => {}); popupUrl = popup.url(); await popup.close(); }
  }
  await page.waitForTimeout(300);
  const noticeShown = await page.locator('#linkNotice:not([hidden])').count();
  console.log(`outside link click on easyLOOP card: link found ${guideFound}, opened ${popupUrl || 'nothing'}, moved-entry note shown ${noticeShown}, errors: ${JSON.stringify(errors)}`);
  if (!guideFound || !popupUrl.startsWith('https://www.postmillenniumrenaissance.com/euro') || noticeShown || errors.length) {
    failed = true;
    console.error('::error::A plain click on an outside [[link:]] did not open its page (easyLOOP card, Europe guide link).');
  }

  /* "Show all" links in a card's facts strip (showAllHTML in index.html): the
     GT flex-joint card offers GT and Rear Suspension; a click opens that one
     chip's filtered list, Back reopens the card, and the cell stays inside the
     card at phone width. */
  {
    errors.length = 0;
    const ref = '5797613';
    await page.evaluate(r => jumpToCard(r), ref);
    await page.waitForTimeout(500);
    const links = await page.locator(`#p-${ref} .meta-all a.sa-link`).evaluateAll(as => as.map(a => `${a.dataset.saSet}:${a.dataset.saKey}`));
    const want = await page.evaluate(() => ({ gt: D.filter(d => d.who.includes('GT')).length, susp: D.filter(d => d.cat === 'susp').length }));
    await page.locator(`#p-${ref} a.sa-link[data-sa-set="brand"]`).first().click();
    await page.waitForTimeout(600);
    const brandView = await page.evaluate(() => ({ tab: activeTab, on: [...state.brand], hash: location.hash,
      shown: shownRefs.length, allGT: shownRefs.every(r => (cardByRef(r).who || []).includes('GT')) }));
    await page.goBack();
    await page.waitForTimeout(800);
    const backOpen = await page.locator(`#p-${ref}.open`).count();
    await page.locator(`#p-${ref} a.sa-link[data-sa-set="cat"]`).first().click();
    await page.waitForTimeout(600);
    const catView = await page.evaluate(() => ({ tab: activeTab, on: [...state.cat], shown: shownRefs.length }));
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goBack();
    await page.waitForTimeout(800);
    const fit = await page.evaluate(r => { const c = document.querySelector(`#p-${r}`), m = c && c.querySelector('.meta-all');
      if (!m) return null; const cb = c.getBoundingClientRect(), mb = m.getBoundingClientRect(); return { inside: mb.right <= cb.right + 1, h: Math.round(mb.height) }; }, ref);
    await page.setViewportSize({ width: 1280, height: 720 }); // Playwright's default page size, which the checks below were written against
    console.log(`show-all links on ${ref}: ${JSON.stringify(links)}, brand view ${JSON.stringify(brandView)} (want ${want.gt}), back reopened ${backOpen}, category view ${JSON.stringify(catView)} (want ${want.susp}), phone fit ${JSON.stringify(fit)}, errors: ${JSON.stringify(errors)}`);
    if (!links.includes('brand:GT') || !links.includes('cat:susp') || brandView.tab !== 'brand' || brandView.on.join() !== 'GT'
        || !brandView.hash.includes('brand=GT') || brandView.shown !== want.gt || !brandView.allGT || !backOpen
        || catView.tab !== 'cat' || catView.on.join() !== 'susp' || catView.shown !== want.susp || !fit || !fit.inside || errors.length) {
      failed = true;
      console.error('::error::A card\'s "Show all" link did not open the right filtered list, Back did not reopen the card, or the links overflow the card at phone width.');
    }
  }

  /* Old slug deep links must still open their card (REF_ALIASES in index.html). */
  for (const [oldRef, newRef] of [['priority-stillpoint-suspension-system', '20250256807'], ['hayes-hydraulic-disc-brake', '5390771'], ['isospeed-decoupler', '10086899']]) {
    errors.length = 0;
    await page.evaluate(ref => jumpToCard(ref), oldRef);
    await page.waitForTimeout(500);
    const opened = await page.locator(`#p-${newRef}.open`).count();
    console.log(`alias ${oldRef} -> ${newRef}: opened ${opened}, errors: ${JSON.stringify(errors)}`);
    if (!opened || errors.length) { failed = true; console.error(`::error::Old deep link #p=${oldRef} no longer opens its card.`); }
  }

  /* Card views (grid / plate / tint / text -- VIEW_MODES in index.html).
     Each is a different layout of the same cards, so what can break is: the
     default for the viewport, switching rendering nothing or throwing, the text
     view quietly loading images, a thumbnail path that does not resolve, the
     grid's open-card reordering losing a card, the saved choice, and the
     toggle's French label. */
  const VIEW_KEYS = ['grid', 'plate', 'tint', 'text'];
  /* render() builds a long list in batches (index.html, LIST BUILT IN BATCHES);
     fillList() finishes it, so the counts below see every card. */
  const showAll = () => page.evaluate(() => { activeTab = 'all'; renderTabs(); render(); fillList(); });
  const finishList = () => page.evaluate(() => fillList());

  // Defaults by width, from a clean slate (no saved choice).
  for (const [w, h, want] of [[1280, 800, 'grid'], [390, 844, 'plate']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=all');
    await p.waitForTimeout(600);
    const got = await p.getAttribute('#timeline', 'data-view');
    console.log(`default view at ${w}px: ${got} (want ${want}), errors: ${JSON.stringify(errs)}`);
    if (got !== want || errs.length) { failed = true; console.error(`::error::Default card view at ${w}px is ${got}, expected ${want}.`); }
    await ctx.close();
  }

  // Every view renders every card, without errors.
  await showAll();
  const expectedCards = await page.evaluate(() => D.length);
  for (const v of VIEW_KEYS) {
    errors.length = 0;
    await page.click(`.view-btn[data-view="${v}"]`);
    await page.waitForTimeout(400);
    await finishList();
    const attr = await page.getAttribute('#timeline', 'data-view');
    const cards = await page.locator('#timeline .card').count();
    const thumbs = await page.locator('#timeline .thumb').count();
    const wantThumbs = v === 'text' ? 0 : expectedCards;
    console.log(`view ${v}: data-view=${attr}, ${cards} cards, ${thumbs} thumbnails, errors: ${JSON.stringify(errors)}`);
    if (attr !== v || cards !== expectedCards || thumbs !== wantThumbs || errors.length) {
      failed = true;
      console.error(`::error::Card view "${v}" rendered ${cards}/${expectedCards} cards and ${thumbs} thumbnails (want ${wantThumbs}) or threw.`);
    }
  }

  // Thumbnail files: every card's first-drawing thumbnail must load as itself,
  // not through the full-size fallback. (A fallback is correct behaviour for a
  // thumbnail not generated yet, but CI should say so: run tools/make_thumbs.py.)
  await page.click('.view-btn[data-view="grid"]');
  await page.waitForTimeout(300);
  await finishList();
  const thumbReport = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('#timeline .thumb img[data-full]')];
    imgs.forEach(i => { i.loading = 'eager'; });
    await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); setTimeout(r, 8000); })));
    await new Promise(r => setTimeout(r, 400));
    const bad = imgs.filter(i => !(i.complete && i.naturalWidth > 0 && /\/pictures\/thumbs\//.test(decodeURIComponent(i.currentSrc || i.src)))).map(i => i.dataset.full);
    return { total: imgs.length, bad };
  });
  console.log(`thumbnails: ${thumbReport.total - thumbReport.bad.length}/${thumbReport.total} load from pictures/thumbs/${thumbReport.bad.length ? ', not: ' + thumbReport.bad.slice(0, 8).join(', ') : ''}`);
  if (!thumbReport.total || thumbReport.bad.length) {
    failed = true;
    console.error('::error::Some card thumbnails are missing or broken. Run: python3 tools/make_thumbs.py');
  }

  // Grid: opening a card promotes it to the front of its row; closing puts it back.
  errors.length = 0;
  const order = () => page.evaluate(() => [...document.querySelectorAll('#timeline .tl > .card')].map(c => c.id).join(','));
  const before = await order();
  const target = await page.evaluate(() => { const c = document.querySelectorAll('#timeline .tl > .card')[6]; return c.id; });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click(`#${target} .chead`);
  await page.waitForTimeout(300);
  const openState = await page.evaluate(id => {
    const list = [...document.querySelectorAll('#timeline .tl > .card')];
    const c = document.getElementById(id);
    const i = list.indexOf(c);
    return { open: c.classList.contains('open'), rowMateBefore: list.slice(0, i).some(x => !x.classList.contains('open') && x.offsetTop === c.offsetTop), same: list.length };
  }, target);
  await page.click(`#${target} .chead`);
  await page.waitForTimeout(300);
  const after = await order();
  console.log(`grid open/close: open ${openState.open}, tile left of it on its row ${openState.rowMateBefore}, order restored ${before === after}, errors: ${JSON.stringify(errors)}`);
  if (!openState.open || openState.rowMateBefore || before !== after || errors.length) {
    failed = true;
    console.error('::error::Grid view open/close left a hole, lost a card or changed the order.');
  }

  // The choice is remembered, and the toggle is labelled in French.
  await page.click('.view-btn[data-view="tint"]');
  await page.waitForTimeout(300);
  const saved = await page.evaluate(() => localStorage.getItem('pmr-patent-atlas-view'));
  await page.reload();
  await page.waitForTimeout(600);
  const restored = await page.getAttribute('#timeline', 'data-view');
  await page.click('.langbtn[data-lang="fr"]');
  await page.waitForTimeout(300);
  const frTip = await page.getAttribute('.view-btn[data-view="grid"]', 'title');
  await page.click('.langbtn[data-lang="en"]');
  console.log(`view saved "${saved}", restored "${restored}", French tooltip: ${frTip}`);
  if (saved !== 'tint' || restored !== 'tint' || !/Grille/.test(frTip || '')) {
    failed = true;
    console.error('::error::The chosen card view is not remembered, or the toggle is not translated.');
  }
  await page.evaluate(() => { try { localStorage.removeItem('pmr-patent-atlas-view'); } catch (e) {} });

  /* Match tab (Patent Match): a full round plays to the end without errors,
     every drawing on the board loads, and the pool is read live from D --
     every entry with a drawing and a summary -- so it can't drift behind the
     atlas the way the old standalone match/index.html snapshot did. */
  errors.length = 0;
  await page.click('.tab-btn[data-tab="match"]');
  await page.waitForTimeout(600);
  const pool = await page.evaluate(() => ({
    game: matchPool().length,
    drawn: D.filter(d => firstDrawing(d) && (d.s || d.w)).length
  }));
  for (let k = 0; k < 9; k++) {
    const tile = page.locator('button.mg-img').first();
    if (!(await tile.count())) break;
    const i = await tile.getAttribute('data-mg');
    await tile.click();
    await page.click(`.mg-desc[data-mg="${i}"]`);
    await page.waitForTimeout(80);
  }
  const mgDone = await page.locator('.mg-done').count();
  const mgBroken = await page.evaluate(() =>
    [...document.querySelectorAll('.mg-img img')].filter(im => !im.complete || !im.naturalWidth).length);
  console.log(`match tab: pool ${pool.game}/${pool.drawn}, round complete: ${mgDone === 1}, broken drawings: ${mgBroken}, errors: ${JSON.stringify(errors)}`);
  if (errors.length || mgDone !== 1 || mgBroken || pool.game !== pool.drawn || pool.game < 1) {
    failed = true;
    console.error('::error::Match tab crashed, could not finish a round, showed a broken drawing, or its pool is not every drawn entry.');
  }

  /* Match game modes (Guess the decade, Timeline, Daily drawing): each opens
     from its #mode= link, plays to the end without errors, and never shows a
     drawing from GAME_HIDDEN_DRAWINGS (those thumbnails print their own date,
     which is the answer). The Daily drawing must not be the day's Patent of
     the day, and must still play with localStorage blocked. */
  errors.length = 0;
  const modeUrl = m => filePath + '#tab=match&mode=' + m;
  const openMode = async m => { await page.goto('about:blank'); await page.goto(modeUrl(m)); await page.waitForTimeout(500); }; // a full load: a hash-only goto would not re-read the link
  await openMode('decade');
  for (let k = 0; k < 10; k++) {
    await page.locator('.mg-choice:not([disabled])').first().click();
    await page.click('#mgNext');
  }
  const decDone = await page.locator('.mg-done').count();
  await openMode('timeline');
  const tlYears = await page.evaluate(() => MG.tl.order.map(d => d.y));
  for (let i = 0; i < tlYears.length; i++) {       // selection sort through the tap-to-swap UI
    const ys = await page.evaluate(() => MG.tl.order.map(d => d.y));
    let m = i; for (let j = i + 1; j < ys.length; j++) if (ys[j] < ys[m]) m = j;
    if (m !== i) { await page.click(`[data-mg-tl="${i}"]`); await page.click(`[data-mg-tl="${m}"]`); }
  }
  await page.click('#mgTlCheck');
  const tlPerfect = await page.evaluate(() => timelineScore() === MG.tl.order.length);
  const tlGapOk = await page.evaluate(() => { const y = MG.tl.order.map(d => d.y); return y.every((a, i) => y.every((b, j) => i === j || Math.abs(a - b) >= TIMELINE_MIN_GAP_YR)); });
  await openMode('daily');
  const daily = await page.evaluate(() => ({ notPotd: MG.daily.d !== patentOfTheDay(MG.daily.key), opts: MG.daily.opts.length, ans: cardRef(MG.daily.d) }));
  await page.click(`[data-mg-day="${daily.ans}"]`);
  const dayWon = await page.evaluate(() => MG.daily.rec.won);
  await page.evaluate(() => { try { localStorage.removeItem('pmr-patent-atlas-daily'); } catch (e) {} });
  const hiddenLeak = await page.evaluate(() => { const h = new Set(GAME_HIDDEN_DRAWINGS); return gamePool().filter(d => h.has(drawingStem(firstDrawing(d)))).length; });
  const modeErrors = errors.slice();
  const blocked = await browser.newPage();
  const blockedErrors = [];
  blocked.on('pageerror', e => blockedErrors.push(e.message));
  await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  await blocked.goto(modeUrl('daily')); await blocked.waitForTimeout(500);
  const blockedAns = await blocked.evaluate(() => cardRef(MG.daily.d));
  await blocked.click(`[data-mg-day="${blockedAns}"]`);
  const blockedWon = await blocked.evaluate(() => MG.daily.rec.won);
  await blocked.close();
  console.log(`match modes: decade done ${decDone === 1}, timeline sorted ${tlPerfect} gap ok ${tlGapOk}, daily ${daily.opts} options not POTD ${daily.notPotd} won ${dayWon}, storage blocked won ${blockedWon}, hidden drawings in pool ${hiddenLeak}, errors: ${JSON.stringify(modeErrors.concat(blockedErrors))}`);
  if (modeErrors.length || blockedErrors.length || decDone !== 1 || !tlPerfect || !tlGapOk || !daily.notPotd || daily.opts < 4 || !dayWon || !blockedWon || hiddenLeak) {
    failed = true;
    console.error('::error::A Match game mode (decade, timeline or daily) crashed, could not finish, or showed a drawing that prints its own date.');
  }

  // "See it move" linkage viewers: every LINKAGE_MODELS card opens its
  // viewer, draws, and the slider moves the readout. A model whose pivots
  // can't reach its stated travel, or whose card ref is wrong, fails here.
  const lkRefs = await page.evaluate(() => LINKAGE_MODELS.map(m => m.card));
  for (const ref of lkRefs) {
    errors.length = 0;
    await page.evaluate(r => jumpToCard(r), ref);
    await page.waitForTimeout(400);
    const card = page.locator(`[id="p-${ref}"]`);
    const found = await card.count();
    let paths = 0, imgs = 0, imgsOk = true, before = '', after = '', lkOpen = false;
    if (found) {
      if (!(await card.evaluate(c => c.classList.contains('open')))) await card.locator('.chead').click();
      // the viewer opens with its card (setCardOpen); fail if it didn't
      lkOpen = await card.evaluate(c => c.querySelector('.lk-fig details').open);
      if (!lkOpen) await card.locator('.lk-fig summary').click();
      await page.waitForTimeout(300);
      paths = await card.locator('.lk-svg path').count();
      // sprite models draw the sheet's own pixels: every image must load
      imgs = await card.locator('.lk-svg image').count();
      if (imgs) {
        await page.waitForTimeout(500);
        imgsOk = await card.evaluate(c => Promise.all([...c.querySelectorAll('.lk-svg image')].map(im =>
          new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = im.href.baseVal; }))).then(a => a.every(Boolean)));
      }
      before = await card.locator('.lk-read').innerText();
      await card.locator('.lk-fig input[type=range]').fill('1000');
      await page.waitForTimeout(100);
      after = await card.locator('.lk-read').innerText();
    }
    console.log(`linkage viewer ${ref}: card ${found}, opened with card ${lkOpen}, ${paths} paths, ${imgs} sheet images${imgs ? (imgsOk ? ' loaded' : ' NOT loaded') : ''}, slider moves readout ${before !== after}, errors: ${JSON.stringify(errors)}`);
    if (!found || !lkOpen || errors.length || (imgs ? !imgsOk : paths < 20) || before === after) {
      failed = true;
      console.error(`::error::The linkage viewer on card ${ref} did not draw or respond.`);
    }
  }

  /* Landing wall (LANDING_THEMES): at phone width 6 tiles show, from 640px 9;
     every tile's drawing loads; each chip repaints the wall from its own
     theme; ?start= and #start= pick the theme (an unknown key falls back);
     and tapping a tile opens that entry's card. */
  for (const [w, wantVisible] of [[390, 6], [1280, 9]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath);
    await p.waitForTimeout(800);
    const wall = await p.evaluate(async () => {
      const visible = () => [...document.querySelectorAll('.lw-tile')].filter(t => t.offsetParent !== null);
      const imgs = [...document.querySelectorAll('.lw-tile img')];
      await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); setTimeout(r, 8000); })));
      const broken = imgs.filter(i => !i.naturalWidth).length;
      const chips = [...document.querySelectorAll('.lw-chip')];
      const wrongTheme = [];
      for (const c of chips) {
        c.click();
        const th = LANDING_THEMES.find(x => x.key === c.dataset.lw);
        const pool = new Set(landingPool(th));
        if (c.getAttribute('aria-pressed') !== 'true' || !landingPick().every(d => pool.has(d) && firstDrawing(d))) wrongTheme.push(th.key);
      }
      return { visible: visible().length, total: document.querySelectorAll('.lw-tile').length, broken, chips: chips.length, wrongTheme, hash: location.hash };
    });
    console.log(`landing wall at ${w}px: ${wall.visible}/${wall.total} tiles visible (want ${wantVisible}), broken drawings ${wall.broken}, ${wall.chips} chips, wrong theme ${JSON.stringify(wall.wrongTheme)}, hash ${wall.hash}, errors: ${JSON.stringify(errs)}`);
    if (wall.visible !== wantVisible || wall.broken || wall.chips < 3 || wall.wrongTheme.length || !/start=/.test(wall.hash) || errs.length) {
      failed = true;
      console.error(`::error::Landing wall at ${w}px is wrong: tiles, drawings, chips or theme switching.`);
    }
    await ctx.close();
  }
  /* A theme with 6-8 drawn entries (no-patent) shows exactly 6 tiles at desktop
     width too, so its second row is full and there is no third row. */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(filePath + '#start=no-patent');
    await p.waitForTimeout(700);
    const small = await p.evaluate(() => ({
      on: document.querySelector('.lw-chip[aria-pressed="true"]')?.dataset.lw,
      pool: landingPool(LANDING_THEMES.find(x => x.key === 'no-patent')).length,
      visible: [...document.querySelectorAll('.lw-tile')].filter(t => t.offsetParent !== null).length,
      allNp: landingPick().every(d => d.np && firstDrawing(d)),
    }));
    const want = small.pool >= 9 ? 9 : 6;
    console.log(`landing no-patent at 1280px: theme ${small.on}, ${small.visible} tiles (want ${want}, pool ${small.pool}), all no-patent ${small.allNp}`);
    if (small.on !== 'no-patent' || small.visible !== want || !small.allNp) {
      failed = true;
      console.error('::error::No-patent landing theme is missing, mis-sized or shows a patented entry.');
    }
    await ctx.close();
  }
  /* "Show all": the wall's button puts every drawing of the theme on screen (oldest first, all visible even on a
     phone, where tiles 7+ are normally hidden), "Show fewer" brings the same few back, and Shuffle or another
     theme ends it. */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#start=rear-2010s');
    await p.waitForTimeout(700);
    const read = () => p.evaluate(() => {
      const tiles = [...document.querySelectorAll('#lwGrid .lw-tile')], b = document.getElementById('lwAll');
      const yrs = tiles.map(t => +t.querySelector('.lw-yr').textContent);
      return { dom: tiles.length, visible: tiles.filter(t => t.offsetParent !== null).length, sorted: yrs.every((y, i) => !i || yrs[i - 1] <= y),
               expanded: b.getAttribute('aria-expanded'), pool: landingPool(landingTheme()).length, refs: landingPick().map(cardRef).join() };
    });
    const a = await read();
    await p.click('#lwAll'); await p.waitForTimeout(300);
    const b = await read();
    await p.click('#lwAll'); await p.waitForTimeout(300);
    const c = await read();
    await p.click('#lwAll'); await p.waitForTimeout(200); await p.click('#lwShuffle'); await p.waitForTimeout(300);
    const d = await read();
    await p.click('#lwAll'); await p.waitForTimeout(200); await p.click('.lw-chip[data-lw="front"]'); await p.waitForTimeout(300);
    const e = await read();
    const good = a.expanded === 'false' && a.dom === 9
      && b.expanded === 'true' && b.dom === b.pool && b.visible === b.pool && b.sorted
      && c.expanded === 'false' && c.refs === a.refs
      && d.expanded === 'false' && d.dom === 9
      && e.expanded === 'false' && e.dom === 9;
    console.log(`landing Show all: ${a.dom} -> ${b.dom} of ${b.pool} (${b.visible} visible, oldest first ${b.sorted}) -> back to the same ${c.dom}; Shuffle collapses ${d.dom}; new theme collapses ${e.dom}; errors: ${JSON.stringify(errs)}`);
    if (!good || errs.length) { failed = true; console.error('::error::The landing wall "Show all" button misbehaved.'); }
    await ctx.close();
  }
  for (const [url, want] of [['?start=litigation', 'litigation'],['#start=drivetrains', 'drivetrains'], ['#start=hubs-wheels', 'hubs-wheels'], ['#start=rear-2020s', 'rear-2020s'], ['?start=no-such-theme', null], ['', null]]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + url);
    await p.waitForTimeout(700);
    const got = await p.evaluate(() => ({ on: document.querySelector('.lw-chip[aria-pressed="true"]')?.dataset.lw, today: landingDefaultKey() }));
    const expect = want || 'rear-1990s'; // a plain or unknown link opens the first theme
    if (!want && got.today !== 'rear-1990s') { failed = true; console.error('::error::landingDefaultKey() is not the first theme.'); }
    let opened = 1;
    if (want) {
      const ref = await p.evaluate(() => cardRef(landingPick()[0]));
      await p.click('.lw-tile >> nth=0');
      await p.waitForTimeout(700);
      opened = await p.locator(`[id="p-${ref}"].open`).count();
    }
    console.log(`landing link ${url}: theme ${got.on} (want ${expect}), first tile opens its card ${!!opened}, errors: ${JSON.stringify(errs)}`);
    if (got.on !== expect || !opened || errs.length) {
      failed = true;
      console.error(`::error::Landing link ${url} picked the wrong theme or its tile did not open a card.`);
    }
    await ctx.close();
  }

  /* Constellation drag: pressing on a dot and moving pulls it, and the dots
     it is linked to follow (the default, no mode switch needed). */
  {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=cite');
    await p.waitForTimeout(2500);
    await p.evaluate(() => { citeStopSpin(); document.getElementById('cmCanvas').scrollIntoView({ block: 'center' }); });   // the web layout auto-spins; hold it still so the dot stays under the pointer
    await p.waitForTimeout(300);
    const info = await p.evaluate(() => {
      const ns = citeNodes(), ls = citeLinks(), deg = new Map();
      ls.forEach(l => { deg.set(l.s, (deg.get(l.s) || 0) + 1); deg.set(l.d, (deg.get(l.d) || 0) + 1); });
      const n = ns.find(m => deg.get(m) >= 4 && deg.get(m) <= 8 && !m.ext) || ns[0];
      const pr = citeProj(n.x, n.y_, n.z), r = document.getElementById('cmCanvas').getBoundingClientRect();
      const nb = ls.filter(l => l.s === n || l.d === n).map(l => (l.s === n ? l.d : l.s));
      window.__drag = { n, nb };
      return { sx: r.left + pr[0], sy: r.top + pr[1], pos: nb.map(m => [m.x, m.y_, m.z]) };
    });
    await p.mouse.move(info.sx, info.sy); await p.mouse.down();
    for (let i = 1; i <= 30; i++) { await p.mouse.move(info.sx + i * 6, info.sy + i * 2); await p.waitForTimeout(30); }
    const moved = await p.evaluate(pos => window.__drag.nb.map((m, i) => Math.hypot(m.x - pos[i][0], m.y_ - pos[i][1], m.z - pos[i][2])), info.pos);
    await p.mouse.up();
    const ok = moved.length > 0 && moved.some(d => d > 8);
    console.log(`constellation drag: neighbours moved ${moved.map(d => d.toFixed(0)).join(',')}, errors: ${JSON.stringify(errs)}`);
    if (!ok || errs.length) { console.error('::error::Dragging a constellation dot did not move its linked dots.'); process.exitCode = 1; }
    await ctx.close();
  }

  /* Constellation on a phone: a fingertip a little off a dot still grabs and pulls it
     (a mouse needs 10 px, a finger gets 24), and the dot keeps its place under the finger. */
  {
    const ctx = await browser.newContext({ ...devices['iPhone 13'] });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=cite');
    await p.waitForTimeout(2500);
    await p.evaluate(() => { citeStopSpin(); document.getElementById('cmCanvas').scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(400);
    const cdp = await ctx.newCDPSession(p);
    const tp = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) });
    const s = await p.evaluate(() => {
      const r = document.getElementById('cmCanvas').getBoundingClientRect();
      const n = citeNodes().find(m => { const q = citeProj(m.x, m.y_, m.z); return !m.ext && q[0] > 50 && q[0] < r.width - 50 && q[1] > 50 && q[1] < r.height - 50; });
      const q = citeProj(n.x, n.y_, n.z); window.__tn = n;
      return { x: r.left + q[0], y: r.top + q[1] };
    });
    await tp('touchStart', [[s.x + 15, s.y]]);
    for (let i = 1; i <= 12; i++) { await tp('touchMove', [[s.x + 15 + i * 4, s.y]]); await p.waitForTimeout(25); }
    const got = await p.evaluate(() => ({ pull: CITE.drag.pull, held: !!window.__tn.held, yaw: CITE.yaw }));
    await tp('touchEnd', []);
    /* A tap after a drag must still select a dot (the drag flag once stuck on, so taps did nothing until a reload). */
    await p.waitForTimeout(150);
    const t2 = await p.evaluate(() => {
      CITE.sel = null; citeProject();
      const r = document.getElementById('cmCanvas').getBoundingClientRect();
      const n = citeNodes().find(m => !m.ext && m.sx > 50 && m.sx < r.width - 50 && m.sy > 50 && m.sy < r.height - 50);
      return { x: r.left + n.sx, y: r.top + n.sy };
    });
    await tp('touchStart', [[t2.x, t2.y]]); await p.waitForTimeout(50); await tp('touchEnd', []); await p.waitForTimeout(200);
    const tapSel = await p.evaluate(() => !!CITE.sel);
    /* A ghost finger (a pointerup that never arrived after a pinch) must not block the next tap. */
    await p.evaluate(() => { CITE.sel = null; CITE.pts.set(999, [10, 10]); CITE.pinch = 40; citeSelect(null); });
    await tp('touchStart', [[t2.x, t2.y]]); await p.waitForTimeout(50); await tp('touchEnd', []); await p.waitForTimeout(200);
    const ghostSel = await p.evaluate(() => !!CITE.sel);
    console.log(`constellation tap with a ghost finger selects a dot: ${ghostSel}`);
    if (!ghostSel) { console.error('::error::A lost pointerup left the constellation ignoring taps.'); process.exitCode = 1; }
    console.log(`constellation tap after a drag selects a dot: ${tapSel}`);
    if (!tapSel) { console.error('::error::A tap on a constellation dot after a drag did not select it.'); process.exitCode = 1; }
    /* Back button: hidden after one dot, shown after a second, returns to the first and hides again. */
    const back = await (async () => {
      await p.evaluate(() => { citeSelect(null); CITE.back = []; });   // deselect first (that remembers the old dot), then wipe the history
      const [a, b2] = await p.evaluate(() => CITE.N.filter(n => n.cin > 0).slice(0, 2).map(n => n.ref));
      const read = () => p.evaluate(() => ({ hidden: document.getElementById('cmBack').hidden, sel: CITE.sel && CITE.sel.ref }));
      const pick = r => p.evaluate(ref => citeSelect(CITE.N.find(n => n.ref === ref)), r);
      await pick(a); const s1 = await read();
      await pick(b2); const s2 = await read();
      const readF = () => p.evaluate(() => document.getElementById('cmFwd').hidden);
      const f2 = await readF();
      await p.click('#cmBack'); await p.waitForTimeout(300); const s3 = await read();
      const f3 = await readF();
      await p.click('#cmFwd'); await p.waitForTimeout(300); const s4 = await read();
      const f4 = await readF();
      await p.click('#cmBack'); await p.waitForTimeout(300);
      await pick(b2); const f5 = await readF();     // a fresh pick clears Forward
      return { ok: s1.hidden && !s2.hidden && s3.sel === a && s3.hidden && f2 && !f3 && s4.sel === b2 && !s4.hidden && f4 && f5, s1, s2, s3, s4, f2, f3, f4, f5 };
    })();
    console.log(`constellation Back and Forward buttons: Back returns to the first dot, Forward returns to the second, a new pick clears Forward: ${back.ok}`);
    if (!back.ok) { console.error(`::error::The constellation Back/Forward buttons misbehaved: ${JSON.stringify(back)}`); process.exitCode = 1; }
    /* Metro Spread out: the neighbours separate but every one stays on its own line (the nearest line centre is its own), nothing is pinned,
       the chosen dot and some neighbours are on screen, and Put back returns every station exactly. */
    const metroSpread = await (async () => {
      await p.evaluate(() => { citeSelect(null); CITE.back = []; CITE.fwd = []; citeSetView('metro'); });
      await p.waitForTimeout(600);
      const ref = await p.evaluate(() => { for (const x of CITE.N) { const nb = citeNeighbors(x); const c = new Set(nb.out.concat(nb.inn).map(o => o.n)).size; if (c >= 5 && c <= 9) return x.ref; } return null; });
      if (!ref) return { ok: false, ref };
      await p.evaluate(r => { const n = CITE.N.find(x => x.ref === r); citeSelect(n); citeFlyTo(n); }, ref); await p.waitForTimeout(1200);
      const orig = await p.evaluate(() => CITE.N.map(n => [n.ref, n.x, n.y_]));
      await p.click('[data-cm-spread]'); await p.waitForTimeout(1400);
      const r = await p.evaluate(() => {
        const c = CITE.sel, nb = citeNeighbors(c), list = [...new Set(nb.out.concat(nb.inn).map(o => o.n))], L = CITE.lanes;
        const nearest = y => L.reduce((a, l) => Math.abs(l.cy - y) < Math.abs(a.cy - y) ? l : a).cat;
        const on = n => n.sx >= 0 && n.sx <= CITE.W && n.sy >= 0 && n.sy <= CITE.H;
        return { offLine: [c].concat(list).filter(n => nearest(n.y_) !== n.cat).length, pinned: list.filter(n => n.pinned).length, moved: list.filter(n => Math.abs(n.y_ - n.hy) > .5 || Math.abs(n.x - n.hx) > .5).length,
                 selOn: on(c), nOn: list.filter(on).length, putBack: document.querySelector('[data-cm-spread]').textContent === t('cmapSpreadBack') };
      });
      await p.click('[data-cm-spread]'); await p.waitForTimeout(1400);
      const left = await p.evaluate(o => { const m = new Map(o.map(a => [a[0], a])); return CITE.N.filter(n => Math.abs(m.get(n.ref)[1] - n.x) > .5 || Math.abs(m.get(n.ref)[2] - n.y_) > .5).length; }, orig);
      await p.evaluate(() => { citeSelect(null); CITE.back = []; CITE.fwd = []; citeSetView('map'); });
      await p.waitForTimeout(600);
      return Object.assign({ ok: r.offLine === 0 && r.pinned === 0 && r.moved > 0 && r.selOn && r.nOn >= 3 && r.putBack && left === 0, left }, r);
    })();
    console.log(`constellation Metro Spread out keeps neighbours on their lines: ${metroSpread.ok} (${JSON.stringify(metroSpread)})`);
    if (!metroSpread.ok) { console.error(`::error::Spread out in the Metro view misbehaved: ${JSON.stringify(metroSpread)}`); process.exitCode = 1; }
    /* Label-other-dots button: hidden until more than 25 dots are highlighted; each press names dots not just named (repeats only at the end of a round), never more than the first page. */
    const relabel = await (async () => {
      await p.evaluate(() => { citeSelect(null); CITE.back = []; CITE.fwd = []; });
      const hiddenNone = await p.evaluate(() => document.getElementById('cmLbl').hidden);
      const big = await p.evaluate(() => { for (const x of CITE.N.slice().sort((a, b) => (b.cin || 0) - (a.cin || 0))) { const nb = citeNeighbors(x); if (new Set(nb.out.concat(nb.inn).map(o => o.n)).size > 25) return x.ref; } return null; });
      const small = await p.evaluate(() => { for (const x of CITE.N) { const nb = citeNeighbors(x); const c = new Set(nb.out.concat(nb.inn).map(o => o.n)).size; if (c >= 2 && c < 10) return x.ref; } return null; });
      if (!big || !small) return { ok: false, big, small };
      await p.evaluate(r => citeSelect(CITE.N.find(n => n.ref === r)), small); await p.waitForTimeout(200);
      const hiddenSmall = await p.evaluate(() => document.getElementById('cmLbl').hidden);
      await p.evaluate(r => citeSelect(CITE.N.find(n => n.ref === r)), big); await p.waitForTimeout(300);
      const shownBig = await p.evaluate(() => !document.getElementById('cmLbl').hidden);
      const set0 = await p.evaluate(() => CITE.lblDrawn.map(n => n.ref));
      // Unnamed dots that can still carry a name (not on the far side of the cloud). With fewer than a page of them left, the round
      // is ending and names already shown may fill the page, so a repeat is allowed only then.
      const pool = await p.evaluate(() => { const shown = new Set(CITE.lblDrawn); const nb = citeNeighbors(CITE.sel);
        return [...new Set(nb.out.concat(nb.inn).map(o => o.n))].filter(n => !shown.has(n) && citeNear(n) > CITE_LABEL_MIN_NEAR).length; });
      await p.click('#cmLbl'); await p.waitForTimeout(200);
      const set1 = await p.evaluate(() => CITE.lblDrawn.map(n => n.ref));
      const overlap = set1.filter(r => set0.includes(r)).length;
      // A label that would cover another is skipped, so a page can name fewer dots than the first did, never more.
      const endOfRound = pool < set0.length;
      return { ok: hiddenNone && hiddenSmall && shownBig && set0.length > 0 && set1.length > 0 && set1.length <= set0.length && (overlap === 0 || endOfRound), hiddenNone, hiddenSmall, shownBig, set0, set1, overlap, pool };
    })();
    console.log(`constellation label-other-dots button: hidden at 25 or fewer highlighted, shown above, a press names different dots, no more than the first page: ${relabel.ok}`);
    if (!relabel.ok) { console.error(`::error::The constellation label-other-dots button misbehaved: ${JSON.stringify(relabel)}`); process.exitCode = 1; }
    console.log(`constellation touch: finger 15px off a dot pulls=${got.pull}, errors: ${JSON.stringify(errs)}`);
    if (!got.pull || errs.length) { console.error('::error::A fingertip near a constellation dot did not grab it.'); process.exitCode = 1; }
    await ctx.close();
  }

  /* Constellation: showing the outside-the-Atlas patents must leave a usable map
     (finite zoom, every dot on a sane radius), in the tab and on the standalone page. */
  {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=cite');
    await p.waitForTimeout(2000);
    await p.click('#cmExt');
    await p.waitForTimeout(2000);
    const a = await p.evaluate(() => ({ k: CITE.k, max: Math.max(...citeNodes().map(n => Math.hypot(n.x, n.y_, n.z))) }));
    const p2 = await ctx.newPage();
    await p2.goto(filePath.replace(/index\.html$/, 'citations/index.html'));
    await p2.waitForTimeout(1500);
    await p2.click('#extBtn');
    await p2.waitForTimeout(2000);
    const b2 = await p2.evaluate(() => ({ k: state.k, max: Math.max(...nodes().map(n => Math.hypot(n.x, n.y_))) }));
    console.log(`constellation outside patents: tab k ${a.k.toFixed(2)} max ${a.max.toFixed(0)}; page k ${b2.k.toFixed(2)} max ${b2.max.toFixed(0)}`);
    const sane = o => isFinite(o.k) && o.k > 0.05 && o.max < 5000;
    if (!sane(a) || !sane(b2) || errs.length) { console.error('::error::Showing outside patents blew up the constellation layout.'); process.exitCode = 1; }
    await ctx.close();
  }

  /* Citations tab (#tab=cite, renderCite()): the map draws, every CITE_MAP ref
     names a live card, Fights and Citations are icon-only tabs that still
     carry a name, and "Open the card" lands on that card. */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=cite');
    await p.waitForTimeout(1500);
    const a = await p.evaluate(() => {
      const refs = new Set(D.map(cardRef));
      const cv = document.getElementById('cmCanvas');
      const ink = cv ? [...cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data].some((v, i) => i % 4 === 3 && v > 0) : false;
      return {
        dead: CITE_MAP.nodes.filter(r => !refs.has(r)),
        /* An "outside the Atlas" patent whose number is now a card's own: the map data is older than the cards (rebuild with tools/citation_map). */
        stale: (() => {
          const norm = x => String(x).replace(/^US/, '').replace(/(A|B|E)\d?$/, '');
          const have = new Set(); D.forEach(d => { if (d.num) have.add(norm(d.num)); (d.nums || []).forEach(n => have.add(norm(n))); });
          return CITE_MAP.ext.filter(x => have.has(norm(x.pn))).map(x => x.pn);
        })(),
        nodes: CITE_MAP.nodes.length, ink,
        named: ['fights', 'cite'].map(k => { const b = document.querySelector(`.tab-btn[data-tab="${k}"]`); return !!b && b.classList.contains('tab-icon-only') && !!b.querySelector('svg') && b.textContent.trim().length > 0 && !!b.title; }),
        overflow: document.documentElement.scrollWidth - innerWidth
      };
    });
    await p.click('.cm-tables button[data-cm-i]');
    await p.waitForTimeout(300);
    const want = await p.evaluate(() => document.querySelector('[data-cm-open]').dataset.cmOpen);
    await p.click('[data-cm-open]');
    await p.waitForTimeout(900);
    const b = await p.evaluate(() => ({ tab: activeTab, open: [...document.querySelectorAll('.card.open')].map(c => c.id) }));
    console.log(`citations tab: ${a.nodes} cards, dead refs ${JSON.stringify(a.dead)}, stale outside patents ${JSON.stringify(a.stale)}, map drawn ${a.ink}, icon-only tabs named ${a.named}, overflow ${a.overflow}px; open card ${want} -> tab ${b.tab}, ${b.open.length} open, errors: ${JSON.stringify(errs)}`);
    if (a.dead.length || a.stale.length || !a.ink || a.named.includes(false) || a.overflow > 0 || b.tab !== 'all' || b.open.length !== 1 || errs.length) {
      failed = true;
      console.error('::error::The Citations tab is wrong (dead CITE_MAP ref, a stale outside-the-Atlas patent that now has a card, blank map, unnamed icon tab, or Open the card failed).');
    }
    await ctx.close();
  }

  /* Ratio page (#tab=cite&page=ratio, renderRatio()): every CITE_RATIO ref names
     a live card, the chart draws one dot per plotted card, tapping a dot shows
     its counts and "Open the card" lands on that card, the Constellation
     button returns to the map, and neither language leaves the page wider
     than the phone. */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=cite&page=ratio');
    await p.waitForSelector('#rtStage svg circle', { timeout: 15000 });
    const a = await p.evaluate(() => {
      const refs = new Set(D.map(cardRef));
      return {
        rows: CITE_RATIO.rows.length,
        dead: CITE_RATIO.rows.filter(r => !refs.has(REF_ALIASES[r[0]] || r[0])).map(r => r[0]),
        shown: RT.kept.length, dots: document.querySelectorAll('#rtStage .rt-dots circle').length,
        tables: document.querySelectorAll('.cm-tables tbody tr').length,
        overflow: document.documentElement.scrollWidth - innerWidth
      };
    });
    const pos = await p.evaluate(() => { const c = document.querySelector('#rtStage .rt-dots circle'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await p.mouse.click(pos[0], pos[1]);
    await p.waitForTimeout(300);
    const want = await p.evaluate(() => { const b = document.querySelector('#rtPanel [data-rt-open]'); return b ? b.dataset.rtOpen : null; });
    await p.setViewportSize({ width: 390, height: 844 });
    const fr = await p.evaluate(() => { state.lang = 'fr'; renderCite(); return { overflow: document.documentElement.scrollWidth - innerWidth, title: document.querySelector('.cm-pages [aria-pressed=true]').textContent }; });
    await p.evaluate(() => { state.lang = 'en'; renderCite(); });
    await p.click('[data-cm-page="map"]');
    await p.waitForTimeout(500);
    const back = await p.evaluate(() => ({ canvas: !!document.getElementById('cmCanvas'), page: CITE.page }));
    await p.evaluate(() => citeSetPage('ratio'));
    await p.waitForSelector('#rtStage svg circle');
    await p.evaluate(() => document.querySelector('#rtPanel')?.scrollIntoView());
    await p.click('[data-rt-i]');
    await p.click('[data-rt-open]');
    await p.waitForTimeout(900);
    const b = await p.evaluate(() => ({ tab: activeTab, open: [...document.querySelectorAll('.card.open')].map(c => c.id) }));
    console.log(`ratio page: ${a.rows} rows, dead refs ${JSON.stringify(a.dead)}, ${a.dots}/${a.shown} dots drawn, ${a.tables} table rows, overflow ${a.overflow}px en / ${fr.overflow}px fr; dot panel offers ${want}; map button -> canvas ${back.canvas}; table row opens tab ${b.tab}, ${b.open.length} card open`);
    if (!a.rows || a.dead.length || a.dots !== a.shown || !a.dots || !a.tables || a.overflow > 0 || fr.overflow > 0 || !want || !back.canvas || back.page !== 'map' || b.tab !== 'all' || b.open.length !== 1 || errs.length) {
      failed = true;
      console.error('::error::The Ratio page is wrong (no rows, a dead ref, a missing dot, a wide page, a dot that offers no card, or a button that failed).');
    }
    await ctx.close();
  }

  /* Category tab group: Status/Story/Inventors/Brands are sub-tabs under
     Category (TAB_GROUP_KEYS). The sub-row shows only inside the group, the
     Category tab lights for any member, it reopens the last sub-tab used, and
     old #tab=<sub> links still land on that pane. */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(filePath + '#tab=brand');
    await p.waitForTimeout(700);
    const st = () => p.evaluate(() => ({
      main: [...document.querySelectorAll('#filterTabs .tab-btn')].map(b => b.dataset.tab || 'group'),
      subHidden: document.getElementById('subTabs').hidden,
      groupOn: document.querySelector('.tab-group').classList.contains('on'),
      active: activeTab,
      brandPane: !document.getElementById('rowBrand').closest('.hidden-pane')
    }));
    const a = await st();
    await p.click('.tab-btn[data-tab="stats"]');
    await p.waitForTimeout(300);
    const b = await st();
    await p.click('.tab-group');
    await p.waitForTimeout(300);
    const c = await st();
    console.log(`category group: main tabs ${a.main.join(',')}; #tab=brand -> sub-row shown ${!a.subHidden}, group lit ${a.groupOn}, brand pane ${a.brandPane}; Atlas hides sub-row ${b.subHidden}; group reopens ${c.active}, errors: ${JSON.stringify(errs)}`);
    if (a.main.some(k => ['cat', 'st', 'badge', 'inv', 'brand'].includes(k)) || a.subHidden || !a.groupOn || a.active !== 'brand' || !a.brandPane || !b.subHidden || c.active !== 'brand' || errs.length) {
      failed = true;
      console.error('::error::The Category tab group (sub-tabs) is wrong.');
    }
    await ctx.close();
  }

  // Per-card link pages (p/<ref>/, tools/build_card_pages.js): the generator
  // must compute exactly the refs the page's own cardRef() does, or a shared
  // link would open a page for the wrong card (or none), and the Share button
  // must copy that page's address.
  {
    const genRefs = JSON.parse(require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build_card_pages.js'), '--refs'], { encoding: 'utf8' }));
    const p = await browser.newPage();
    await p.goto(filePath);
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ refs: D.concat(NB).map(cardRef), url: cardShareUrl(cardRef(D[0])), urlFr: (state.lang='fr', cardShareUrl(cardRef(D[0]))) }));
    const diff = r.refs.map((x, i) => x === genRefs[i] ? null : `${x} vs ${genRefs[i]}`).filter(Boolean);
    const urlOk = r.url === `https://postmillenniumrenaissance.com/atlas/#p=${encodeURIComponent(r.refs[0])}` && r.urlFr === r.url + '&lang=fr';
    console.log(`card link pages: ${r.refs.length} refs, ${diff.length} differ from build_card_pages.js; share url ${r.url}`);
    if (diff.length || r.refs.length !== genRefs.length || !urlOk) {
      failed = true;
      console.error(`::error::build_card_pages.js refs disagree with cardRef() (${diff.slice(0, 5).join('; ')}) or the Share URL is wrong.`);
    }
    await p.close();
  }

  await browser.close();
  if (failed) {
    console.error('\n::error::Browser smoke test FAILED.');
    process.exit(1);
  }
  console.log('\nBrowser smoke test passed.');
})().catch(e => {
  console.error('::error::Smoke test script itself threw:', e);
  process.exit(1);
});
