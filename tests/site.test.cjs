const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const API = 'https://api.github.com/repos/a1175815821/MegaDownloader-Revival';
const CACHE = 'mdr2-cache-v2';
const DOWNLOAD = 'https://github.com/a1175815821/MegaDownloader-Revival/releases/download/v3.0.0/';
const release = {
  tag_name: 'v3.0.0', published_at: '2026-10-27T18:00:00Z', draft: false, prerelease: false,
  assets: [
    { name: 'portable.zip', size: 12345678, browser_download_url: DOWNLOAD + 'portable.zip', download_count: 2000 },
    { name: 'MegaDownloader.exe', size: 23456789, browser_download_url: DOWNLOAD + 'MegaDownloader.exe', download_count: 345 }
  ]
};
let server, browser, origin;
const failures = [];

before(async () => {
  const headersFile = await fs.readFile(path.join(ROOT, '_headers'), 'utf8');
  const csp = headersFile.match(/Content-Security-Policy: (.+)/)[1].trim();
  server = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      const filename = path.join(ROOT, pathname === '/' ? 'index.html' : pathname.slice(1));
      if (!filename.startsWith(ROOT + path.sep)) throw new Error('Outside root');
      const body = await fs.readFile(filename);
      const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }[path.extname(filename)] || 'text/plain';
      res.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Content-Security-Policy': csp });
      res.end(body);
    } catch {
      res.writeHead(404); res.end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
    : process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}) });
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  assert.deepEqual(failures, [], 'Uncaught page errors');
});

function saved({ stars = 11, dls = 100, age = 0, releaseAge = age } = {}) {
  return {
    version: 2,
    data: { stars, dls, release: {
      tag: release.tag_name, publishedAt: release.published_at,
      assets: release.assets.map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }))
    } },
    updated: { stars: Date.now() - age, dls: Date.now() - age, release: Date.now() - releaseAge }
  };
}

async function setup(options = {}) {
  const context = await browser.newContext({
    locale: 'zh-CN', timezoneId: 'Asia/Shanghai', reducedMotion: options.motion ? 'no-preference' : 'reduce',
    viewport: options.mobile ? { width: 390, height: 844 } : { width: 1440, height: 1100 },
    colorScheme: 'dark'
  });
  context.setDefaultTimeout(10000);
  await context.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await context.route('https://fonts.gstatic.com/**', route => route.abort());
  if (options.shots) {
    const png = await fs.readFile(path.join(ROOT, 'og.png'));
    await context.route('**/assets/img/*.png*', route => {
      const name = new URL(route.request().url()).pathname.split('/').pop();
      return options.shots.includes(name)
        ? route.fulfill({ contentType: 'image/png', body: png })
        : route.fulfill({ status: 404, body: '' });
    });
  }
  const calls = [];
  await context.route(API + '**', async route => {
    const url = new URL(route.request().url());
    calls.push(url.pathname + url.search);
    if (options.live) return route.continue();
    if (options.respond) return options.respond(route, url);
    if (options.delay) await new Promise(resolve => setTimeout(resolve, options.delay));
    const body = url.pathname.endsWith('/latest') ? release : url.pathname.endsWith('/releases') ? [release] : { stargazers_count: 77 };
    await route.fulfill({ json: body });
  });
  await context.addInitScript(({ cache, oldCache, noStorage, noObserver, noCanvas, theme }) => {
    if (cache !== undefined && !localStorage.getItem('test-seeded')) {
      localStorage.setItem('mdr2-cache-v2', typeof cache === 'string' ? cache : JSON.stringify(cache));
      localStorage.setItem('test-seeded', '1');
    }
    if (oldCache) localStorage.setItem('mdr2-cache-v1', JSON.stringify(oldCache));
    if (theme) localStorage.setItem('mdr-theme', theme);
    if (noStorage) {
      Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new Error('Storage disabled'); };
    }
    if (noObserver) window.IntersectionObserver = undefined;
    if (noCanvas) HTMLCanvasElement.prototype.getContext = () => null;
  }, options);
  const page = await context.newPage();
  page.on('pageerror', error => failures.push(error.message));
  if (options.clock) await page.clock.install();
  await page.goto(origin);
  await page.locator('.stats').scrollIntoViewIfNeeded();
  return { context, page, calls };
}

async function synced(page) {
  await page.waitForFunction(() => document.querySelector('#syncStatus').getAttribute('aria-busy') === 'false' &&
    !document.querySelector('#syncStatus').textContent.includes('正在获取'));
}

async function counts(page) {
  return page.locator('[data-count="stars"], [data-count="dls"]').allTextContents();
}

test('fresh GitHub data, cache reload, language switches, download links and mobile labels', async () => {
  const { context, page, calls } = await setup({ mobile: true });
  try {
    await synced(page);
    assert.deepEqual(await counts(page), ['77', '2,345']);
    assert.equal(await page.locator('[data-download="zip"]').getAttribute('href'), DOWNLOAD + 'portable.zip');
    assert.equal(await page.locator('[data-download="exe"]').getAttribute('href'), DOWNLOAD + 'MegaDownloader.exe');
    assert.match(await page.locator('[data-i18n="hero.badge"]').textContent(), /v3\.0\.0.*2026-10-28/);
    assert.equal(await page.locator('[data-asset-size="zip"]').textContent(), '.ZIP · ≈ 12.3 MB');
    assert.equal(await page.locator('.m-bar [data-ver]').isVisible(), true);
    assert.equal(await page.locator('.m-bar [data-ver]').textContent(), 'v3.0.0');
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('h3[data-i18n-html="dl.a1"] small').count(), 1);
    assert.match(await page.locator('[data-i18n-html="dl.desc"]').textContent(), /v3\.0\.0/);
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('[data-asset-size="exe"]').textContent(), '.EXE · ≈ 23.5 MB');
    assert.match(await page.locator('.vs-table td:nth-child(3)').first().evaluate(el => getComputedStyle(el, '::before').content), /v3\.0\.0/);
    assert.equal(await page.evaluate(() => JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).softwareVersion), '3.0.0');
    const requestCount = calls.length;
    await page.reload(); await synced(page);
    assert.equal(calls.length, requestCount, 'Fresh cache avoids new requests');
    assert.deepEqual(await counts(page), ['77', '2,345']);
    await page.locator('.faq-q').first().click();
    assert.equal(await page.locator('.faq-q').first().getAttribute('aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true,
      JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
        const r = el.getBoundingClientRect(); return r.right > innerWidth && getComputedStyle(el).position !== 'fixed';
      }).slice(0, 15).map(el => ({ tag: el.tagName, class: el.className, right: el.getBoundingClientRect().right })))));
  } finally { await context.close(); }
});

test('2.6.9 headline keeps its line break through the scramble animation', async () => {
  const { context, page } = await setup({ motion: true });
  try {
    await page.waitForTimeout(2200);
    const zh = await page.locator('.hero h1 .grad-text').evaluate(el => ({ html: el.innerHTML, text: el.textContent }));
    assert.match(zh.html, /<br>/);
    assert.equal(zh.text, '2.6.9，远控升级，全面加固。');
    await page.locator('#langBtn').click();
    await page.waitForTimeout(2200);
    const en = await page.locator('.hero h1 .grad-text').evaluate(el => ({ html: el.innerHTML, text: el.textContent }));
    assert.match(en.html, /<br>/);
    assert.equal(en.text, '2.6.9.Remote 2.0, hardened.');
  } finally { await context.close(); }
});

test('2.6.9 features appear in the capability matrix, changelog and FAQ', async () => {
  const { context, page } = await setup({ cache: saved() });
  try {
    await synced(page);
    assert.equal(await page.locator('.cl-hero').first().locator('.cl-ver').textContent(), 'v2.6.9');
    assert.equal(await page.locator('.cell', { hasText: 'Web 远控 2.0' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: 'mega:// 按需注册' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: '多线程加速 · 校验提速' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: '流媒体与一整箱工具' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: '自动解压 · 事务式' }).count(), 1);
    assert.equal(await page.locator('.faq-q', { hasText: 'Web 远控 2.0 有什么新变化' }).count(), 1);
    assert.equal(await page.locator('.faq-q', { hasText: '升级到 2.6.9' }).count(), 1);
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('.cell', { hasText: 'Web remote 2.0' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: 'mega:// is opt-in' }).count(), 1);
    assert.equal(await page.locator('.cell', { hasText: 'Multi-threaded speed & faster checks' }).count(), 1);
    assert.equal(await page.locator('.faq-q', { hasText: 'What is new in Web remote 2.0' }).count(), 1);
  } finally { await context.close(); }
});

test('capability card animations run only while their card is on screen', async () => {
  const { context, page } = await setup({ motion: true });
  try {
    await synced(page);
    const first = page.locator('.cell').first();
    const last = page.locator('.cell').last();
    assert.equal(await first.evaluate(el => el.classList.contains('anim-on')), false);
    assert.equal(await first.locator('.mini-visual i').first().evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
    await first.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.cell').classList.contains('anim-on'));
    assert.equal(await first.locator('.mini-visual i').first().evaluate(el => getComputedStyle(el).animationPlayState), 'running');
    await last.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.cell')].pop().classList.contains('anim-on'));
    await page.waitForFunction(() => !document.querySelector('.cell').classList.contains('anim-on'));
    assert.equal(await first.locator('.mini-visual i').first().evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  } finally { await context.close(); }
});

test('new counts win over an in-progress animation of expired cached values', async () => {
  const { context, page } = await setup({ motion: true, delay: 250, cache: saved({ age: 7 * 3600000 }) });
  try {
    await synced(page);
    await page.waitForTimeout(1600);
    assert.deepEqual(await counts(page), ['77', '2,345']);
    assert.equal(await page.locator('#ghStars').textContent(), '★ 77');
  } finally { await context.close(); }
});

test('zero counts are valid data', async () => {
  const { context, page } = await setup({ respond: (route, url) => route.fulfill({
    json: url.pathname.endsWith('/latest') ? release : url.pathname.endsWith('/releases') ? [] : { stargazers_count: 0 }
  }) });
  try { await synced(page); assert.deepEqual(await counts(page), ['0', '0']); }
  finally { await context.close(); }
});

test('GitHub rate limiting preserves expired successful data and keeps the page interactive', async () => {
  const cache = saved({ age: 7 * 3600000 });
  const { context, page } = await setup({ cache, respond: route => route.fulfill({ status: 403, json: { message: 'API rate limit exceeded' } }) });
  try {
    await synced(page);
    assert.deepEqual(await counts(page), ['11', '100']);
    assert.match(await page.locator('#syncStatus').textContent(), /上次成功/);
    assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), CACHE), cache, 'Failures do not refresh cache timestamps');
    await page.locator('#langBtn').click();
    assert.match(await page.locator('#syncStatus').textContent(), /unavailable/);
    await page.locator('.faq-q').first().click();
    assert.equal(await page.locator('.faq-q').first().getAttribute('aria-expanded'), 'true');
  } finally { await context.close(); }
});

test('no cache and all requests failing never invent counts or a release version', async () => {
  const { context, page } = await setup({ respond: route => route.abort() });
  try {
    await synced(page);
    assert.deepEqual(await counts(page), ['--', '--']);
    assert.match(await page.locator('#syncStatus').textContent(), /暂无法获取/);
    assert.equal(await page.locator('[data-ver]').first().textContent(), '');
  } finally { await context.close(); }
});

test('download totals include all release pages and stable version comes from /latest', async () => {
  const { context, page, calls } = await setup({ respond: (route, url) => {
    if (url.pathname.endsWith('/latest')) return route.fulfill({ json: release });
    if (!url.pathname.endsWith('/releases')) return route.fulfill({ json: { stargazers_count: 77 } });
    if (url.searchParams.get('page') === '2') return route.fulfill({ json: [{ assets: [{ download_count: 9 }] }] });
    return route.fulfill({
      headers: { Link: `<${API}/releases?per_page=100&page=2>; rel="next"`, 'Access-Control-Expose-Headers': 'Link' },
      json: [{ tag_name: 'v4-beta', prerelease: true, assets: [{ download_count: 100 }] }, release]
    });
  } });
  try {
    await synced(page);
    assert.deepEqual(await counts(page), ['77', '2,454']);
    assert.ok(calls.some(url => url.includes('page=2')));
    assert.equal(await page.locator('[data-ver]').first().textContent(), 'v3.0.0');
  } finally { await context.close(); }
});

test('a failed later page does not publish a partial total; independent star refresh succeeds', async () => {
  const { context, page } = await setup({ cache: saved({ age: 7 * 3600000 }), respond: (route, url) => {
    if (url.pathname.endsWith('/latest')) return route.fulfill({ json: release });
    if (!url.pathname.endsWith('/releases')) return route.fulfill({ json: { stargazers_count: 88 } });
    if (url.searchParams.get('page') === '2') return route.fulfill({ status: 500, body: '' });
    return route.fulfill({ headers: { Link: `<${API}/releases?page=2>; rel="next"`, 'Access-Control-Expose-Headers': 'Link' }, json: [release] });
  } });
  try {
    await synced(page);
    assert.deepEqual(await counts(page), ['88', '100']);
    assert.match(await page.locator('#syncStatus').textContent(), /更新暂不可用/);
  } finally { await context.close(); }
});

test('an open tab refreshes counts after five minutes without re-fetching fresh release metadata', async () => {
  const { context, page, calls } = await setup({ cache: saved(), clock: true });
  try {
    await synced(page);
    assert.equal(calls.length, 0);
    await page.clock.fastForward(5 * 60000 + 1000);
    await page.waitForFunction(() => document.querySelector('[data-count="dls"]').textContent === '2,345');
    assert.equal(calls.length, 2);
    assert.equal(calls.some(url => url.endsWith('/latest')), false);
  } finally { await context.close(); }
});

test('automatic system theme survives reload; a manual selection overrides later system changes', async () => {
  const { context, page } = await setup();
  try {
    await synced(page);
    assert.equal(await page.evaluate(() => localStorage.getItem('mdr-theme')), null);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await page.reload(); await synced(page);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await page.locator('#themeBtn').click();
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.emulateMedia({ colorScheme: 'light' });
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.reload(); await synced(page);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  } finally { await context.close(); }
});

test('navigation controls and content fit narrow and wide screens in both languages', async () => {
  const { context, page } = await setup();
  try {
    await synced(page);
    for (const lang of ['zh-CN', 'en']) {
      if (lang === 'en') await page.locator('#langBtn').click();
      for (const width of [320, 390, 540, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // Force a rendered frame after viewport emulation and retain images for visual QA.
        await fs.mkdir(path.join(ROOT, 'test-results'), { recursive: true });
        await page.screenshot({ path: path.join(ROOT, 'test-results', `layout-${lang}-${width}.png`), animations: 'disabled' });
        const layout = await page.evaluate(() => ({
          viewport: innerWidth, document: document.documentElement.scrollWidth,
          overflow: [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > innerWidth &&
            !el.closest('.bg-fx,#glow,.hero-stage,.ticker,.megaband,.cta')).slice(0, 15).map(el => ({
            tag: el.tagName, class: el.className, text: el.textContent.slice(0, 70), right: el.getBoundingClientRect().right
          })),
          controls: [...document.querySelectorAll('.nav-cta button, .nav-cta a')].map(el => ({
            id: el.id || el.className, left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right
          }))
        }));
        assert.ok(layout.document <= width, `${lang} ${width}px document: ${JSON.stringify(layout)}`);
        assert.ok(layout.controls.every(el => el.left >= 0 && el.right <= width), `${lang} ${width}px controls: ${JSON.stringify(layout)}`);
      }
    }
  } finally { await context.close(); }
});

test('live GitHub smoke check', { skip: !process.env.LIVE_GITHUB }, async () => {
  const { context, page } = await setup({ live: true });
  try {
    await synced(page);
    const data = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), CACHE);
    assert.ok(data && Number.isSafeInteger(data.data.stars) && Number.isSafeInteger(data.data.dls));
    assert.ok(data.data.release.tag);
    assert.equal(await page.locator('#syncStatus').textContent().then(text => text.includes('暂不可用')), false);
    console.log('Live GitHub:', JSON.stringify(data.data));
    await fs.mkdir(path.join(ROOT, 'test-results'), { recursive: true });
    await page.screenshot({ path: path.join(ROOT, 'test-results', 'live-desktop.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(ROOT, 'test-results', 'live-mobile.png'), animations: 'disabled' });
  } finally { await context.close(); }
});

test('the demo countdown advances in seconds', async () => {
  const { context, page } = await setup({ motion: true, clock: true });
  try {
    await synced(page);
    const seconds = value => value.split(':').reduce((minutes, second) => minutes * 60 + Number(second), 0);
    const start = seconds(await page.locator('#quotaTime').textContent());
    await page.clock.runFor(2100);
    const elapsed = start - seconds(await page.locator('#quotaTime').textContent());
    assert.ok(elapsed >= 1 && elapsed <= 3, `elapsed ${elapsed} seconds`);
  } finally { await context.close(); }
});

test('the 2.6 workbench demo switches modes and keeps selection maths consistent', async () => {
  const { context, page } = await setup({ shots: [] });
  try {
    await synced(page);
    assert.equal(await page.locator('.wb-view[data-view="add"]').isVisible(), true);
    assert.equal(await page.locator('[data-shots]').isHidden(), true, 'Screenshot strip stays hidden without real captures');

    await page.locator('[data-wb-mode="tree"]').click();
    assert.equal(await page.locator('.wb-view[data-view="pick"]').isVisible(), true);
    assert.equal(await page.locator('[data-pick-count]').textContent(), '3');
    assert.equal(await page.locator('[data-pick-size]').textContent(), '4.8 GB');

    const files = page.locator('.wb-tree .tr.file');
    await files.nth(3).click();
    assert.deepEqual(
      [await page.locator('[data-pick-count]').textContent(), await page.locator('[data-pick-size]').textContent()],
      ['4', '5.8 GB'], 'Ticking pack-02 adds one file and 1.0 GB');
    await files.nth(0).click();
    assert.deepEqual(
      [await page.locator('[data-pick-count]').textContent(), await page.locator('[data-pick-size]').textContent()],
      ['3', '4.2 GB'], 'Unticking 01.Opening removes 1.6 GB');

    await page.locator('[data-wb-mode="search"]').click();
    await page.locator('#wbSearch').fill('iso');
    assert.equal(await page.locator('.wb-row:not(.hide)').count(), 2);
    await page.locator('#wbSearch').press('Escape');
    assert.equal(await page.locator('.wb-row:not(.hide)').count(), 5);

    await page.locator('[data-wb-mode="schedule"]').click();
    assert.equal(await page.locator('.wb-view[data-view="sched"]').isVisible(), true);

    await page.locator('#wbPanelClose').click();
    assert.equal(await page.locator('#wbPanel').isHidden(), true);
    await page.locator('[data-wb-mode="flow"]').click();
    assert.equal(await page.locator('.wb-view[data-view="add"]').isVisible(), true);
  } finally { await context.close(); }
});

test('cloud drive demo toggles rows and keeps the selected count in sync', async () => {
  const { context, page } = await setup();
  try {
    await page.locator('[data-wb-mode="drive"]').click();
    assert.equal(await page.locator('.wb-view[data-view="drive"]').isVisible(), true);
    assert.equal(await page.locator('[data-drive-count]').textContent(), '2');
    await page.locator('.wb-ditem').nth(2).click();
    assert.equal(await page.locator('[data-drive-count]').textContent(), '3');
    assert.equal(await page.locator('.wb-ditem').nth(2).locator('.cbx').textContent(), '✓');
    await page.locator('.wb-ditem').first().click();
    assert.equal(await page.locator('[data-drive-count]').textContent(), '2');
    assert.equal(await page.locator('.wb-ditem').first().locator('.cbx').textContent(), '');
    await page.locator('.wb-ditem').nth(3).focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('[data-drive-count]').textContent(), '3');
    assert.equal(await page.locator('.wb-ditem').nth(3).getAttribute('aria-checked'), 'true');
    await page.locator('#wbDriveAdd').click();
    assert.match(await page.locator('#wbToast').textContent(), /3 个文件/);
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('[data-i18n="wb.dBtn"]').textContent(), 'Download from drive');
    assert.equal(await page.locator('[data-i18n="mock.id1"]').first().textContent(), 'Work');
  } finally { await context.close(); }
});

test('cloud subscription demo toggles filters and queues a new file', async () => {
  const { context, page } = await setup();
  try {
    await page.locator('[data-wb-mode="subs"]').click();
    assert.equal(await page.locator('.wb-view[data-view="subs"]').isVisible(), true);
    assert.equal(await page.locator('[data-subs-new]').textContent(), '1');
    const exts = page.locator('.wb-exts [data-ext]');
    assert.equal(await exts.nth(0).getAttribute('class'), 'on');
    await exts.nth(0).click();
    assert.equal(await exts.nth(0).getAttribute('class'), '');
    await exts.nth(2).click();
    assert.equal(await exts.nth(2).getAttribute('class'), 'on');
    await page.locator('#wbSubMode i').nth(1).click();
    assert.equal(await page.locator('#wbSubMode i').nth(1).getAttribute('class'), 'on');
    assert.equal(await page.locator('#wbSubsCheck').isEnabled(), true);
    await page.locator('#wbSubsCheck').click();
    await page.waitForFunction(() => document.querySelectorAll('.wb-subitem').length === 4);
    assert.equal(await page.locator('.wb-subitem.fresh .dn').textContent(), '2026-11-assets.7z');
    assert.equal(await page.locator('[data-subs-new]').textContent(), '2');
    assert.match(await page.locator('#wbToast').textContent(), /1 个文件/);
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('[data-i18n="wb.subsCheck"]').textContent(), 'Check now');
    assert.equal(await page.locator('[data-i18n="wb.subsOn"]').textContent(), 'Subscribed');
  } finally { await context.close(); }
});

test('public share subscription demo switches scope and identity, then subscribes', async () => {
  const { context, page } = await setup();
  try {
    await page.locator('[data-wb-mode="pub"]').click();
    assert.equal(await page.locator('.wb-view[data-view="pub"]').isVisible(), true);
    assert.equal(await page.locator('[data-pub-add]').textContent(), '0');
    await page.locator('#wbPubScope i').nth(1).click();
    assert.equal(await page.locator('[data-pub-add]').textContent(), '39');
    await page.locator('#wbPubId i').nth(1).click();
    assert.equal(await page.locator('#wbPubId i').nth(1).getAttribute('class'), 'on');
    assert.equal(await page.locator('#wbPubId i').nth(0).getAttribute('class'), '');
    await page.locator('#wbPubBtn').click();
    assert.match(await page.locator('#wbPubBtn').getAttribute('class'), /is-done/);
    assert.match(await page.locator('#wbToast').textContent(), /39 个文件加入队列/);
    assert.equal(await page.locator('#wbPubBtn .pub-done').textContent(), '已订阅 · 每日 02:00');
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('#wbPubBtn .pub-done').textContent(), 'Subscribed · daily 02:00');
    assert.equal(await page.locator('#wbPubScope i').nth(1).textContent(), 'Backfill existing');
    assert.equal(await page.locator('[data-i18n="wb.pubShare"]').textContent(), 'Public share');
  } finally { await context.close(); }
});

test('file tree supports keyboard selection, mixed state and full-path filtering', async () => {
  const { context, page } = await setup();
  try {
    await page.locator('[data-wb-mode="tree"]').click();
    const folder = page.getByRole('checkbox', { name: 'Design.Assets' });
    const file = page.getByRole('checkbox', { name: 'pack-02.7z' });
    assert.equal(await folder.evaluate(el => el.indeterminate), true);
    await file.focus();
    await page.keyboard.press('Space');
    assert.equal(await file.isChecked(), true);
    assert.equal(await folder.isChecked(), true);
    await folder.focus();
    await page.keyboard.press('Space');
    assert.equal(await file.isChecked(), false);
    assert.equal(await folder.evaluate(el => el.indeterminate), false);
    await page.locator('#wbTreeSearch').fill('Design.Assets/pack-01.7z');
    assert.equal(await page.locator('.wb-tree .tr.file:not(.hide)').count(), 1);
    assert.equal(await page.locator('.wb-tree .tr.file:not(.hide) .tx').textContent(), 'pack-01.7z');
  } finally { await context.close(); }
});

test('screenshots follow the site theme and fall back when one image is missing', async () => {
  const { context, page } = await setup({ shots: ['workbench-dark.png', 'workbench-light.png', 'preflight.png'] });
  try {
    await page.waitForFunction(() => document.querySelectorAll('.shot:not([hidden])').length === 2);
    const images = page.locator('.shot:not([hidden]) img');
    await page.waitForFunction(() => [...document.querySelectorAll('.shot:not([hidden]) img')].every(img => img.complete && img.naturalWidth > 0));
    assert.equal(new URL(await images.nth(0).getAttribute('src'), origin).pathname, '/assets/img/workbench-dark.png');
    await page.locator('#themeBtn').click();
    await page.waitForFunction(() => new URL(document.querySelector('.shot img').src).pathname.endsWith('workbench-light.png'));
    assert.equal(new URL(await images.nth(1).getAttribute('src'), origin).pathname, '/assets/img/preflight.png');
    assert.equal(await page.locator('.shot[hidden]').count(), 3);
  } finally { await context.close(); }
});

test('bundled native screenshots load in both themes with full-size links and translated descriptions', async () => {
  const { context, page } = await setup();
  try {
    await page.locator('[data-shots]').waitFor({ state: 'visible' });
    await page.locator('[data-shots]').scrollIntoViewIfNeeded();
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await page.locator('#themeBtn').click();
      await page.waitForFunction(theme => [...document.querySelectorAll('.shot img')].every(img =>
        img.complete && img.naturalWidth > 0 &&
        (new URL(img.src).pathname.endsWith('preflight.png') || new URL(img.src).pathname.endsWith('mega-drive.png') ||
          new URL(img.src).pathname.endsWith('mega-account.png') || new URL(img.src).pathname.endsWith(`-${theme}.png`))), theme);
      const captures = await page.locator('.shot').evaluateAll(figures => figures.map(fig => {
        const img = fig.querySelector('img');
        return { hidden: fig.hidden, width: img.naturalWidth, linked: fig.querySelector('a').href === img.src };
      }));
      assert.equal(captures.length, 5);
      assert.ok(captures.every(capture => !capture.hidden && capture.width > 800 && capture.linked));
    }
    const originalAlt = await page.locator('.shot img').first().getAttribute('alt');
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('.shot img').first().getAttribute('alt'), 'Workbench · download identity');
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('.shot img').first().getAttribute('alt'), originalAlt);
  } finally { await context.close(); }
});

test('internal anchors, IDs and translated markup stay valid', async () => {
  const { context, page } = await setup();
  try {
    await synced(page);
    const issues = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      return {
        duplicateIDs: ids.filter((id, index) => ids.indexOf(id) !== index),
        missingAnchors: [...document.querySelectorAll('a[href^="#"]')].map(el => el.getAttribute('href').slice(1)).filter(id => !document.getElementById(id))
      };
    });
    assert.deepEqual(issues, { duplicateIDs: [], missingAnchors: [] });
    await page.locator('#langBtn').click();
    assert.equal(await page.locator('[data-i18n]').evaluateAll(elements => elements.some(el => /<\/?(?:b|small|em|span|br)[\s>]/.test(el.textContent))), false);
    assert.deepEqual(await page.locator('[data-i18n], [data-i18n-html]').evaluateAll(elements => elements.filter(el => /[\u3400-\u9fff]/.test(el.textContent)).map(el => el.dataset.i18n || el.dataset.i18nHtml)), [], 'English copy must not fall back to Chinese');
  } finally { await context.close(); }
});

for (const [name, options] of [
  ['the old broken cache format', { oldCache: { ts: Date.now(), stars: 53, dls: 2172, tag: 'v2.5.8' } }],
  ['malformed JSON cache', { cache: '{broken' }],
  ['structurally invalid cache', { cache: { version: 2, data: { stars: -10, dls: '100' }, updated: { stars: Date.now(), dls: Date.now() } } }],
  ['blocked storage', { noStorage: true }],
  ['unavailable canvas and IntersectionObserver', { noCanvas: true, noObserver: true, motion: true }]
]) {
  test(`recovers from ${name}`, async () => {
    const { context, page } = await setup(options);
    try {
      await synced(page);
      assert.deepEqual(await counts(page), ['77', '2,345']);
      await page.locator('.faq-q').first().click();
      assert.equal(await page.locator('.faq-q').first().getAttribute('aria-expanded'), 'true');
    } finally { await context.close(); }
  });
}

test('mobile navigation supports both languages, keyboard dismissal and section links', async () => {
  const { context, page } = await setup({ mobile: true });
  try {
    await page.setViewportSize({ width: 320, height: 844 });
    const menu = page.locator('#menuBtn');
    for (const lang of ['zh-CN', 'en']) {
      if (lang === 'en') await page.locator('#langBtn').click();
      assert.equal(await menu.isVisible(), true);
      assert.equal(await page.locator('#navLinks').isVisible(), false);
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('#navLinks a:visible').count(), 7);
      const bounds = await page.locator('#navLinks').boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 320);
      assert.match(await menu.getAttribute('aria-label'), lang === 'en' ? /Close/ : /关闭/);
      await page.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      assert.equal(await menu.evaluate(el => document.activeElement === el), true);
      await menu.click();
      await page.locator('#navLinks a[href="#download"]').click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await page.waitForFunction(() => location.hash === '#download');
    }
    await menu.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForFunction(() => document.querySelector('#menuBtn').getAttribute('aria-expanded') === 'false');
    assert.equal(await menu.isVisible(), false);
    assert.equal(await page.locator('#navLinks').isVisible(), true);
  } finally { await context.close(); }
});

test('workbench tabs support arrow keys, Home and End with one tab stop', async () => {
  const { context, page } = await setup();
  try {
    const tabs = page.locator('.wb-tab');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#wb-tab-tree').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('.wb-view[data-view="pick"]').isVisible(), true);
    assert.equal(await page.locator('.wb-tab[tabindex="0"]').count(), 1);
    assert.equal(await page.locator('#wbDemo').getAttribute('aria-labelledby'), 'wb-tab-tree');
    await page.keyboard.press('End');
    assert.equal(await page.locator('#wb-tab-pub').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('.wb-view[data-view="pub"]').isVisible(), true);
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#wb-tab-flow').getAttribute('aria-selected'), 'true');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#wb-tab-pub').getAttribute('aria-selected'), 'true');
  } finally { await context.close(); }
});

test('animated demo pauses offscreen and in hidden pages, then resumes', async () => {
  const { context, page } = await setup({ motion: true, clock: true });
  try {
    await synced(page);
    await page.locator('.mock').scrollIntoViewIfNeeded();
    await page.clock.runFor(1200);
    const row = page.locator('[data-bar]').first();
    const before = await row.getAttribute('style');
    await page.clock.runFor(1200);
    assert.notEqual(await row.getAttribute('style'), before);
    await page.locator('#download').scrollIntoViewIfNeeded();
    await page.clock.runFor(250);
    const paused = await row.getAttribute('style');
    await page.clock.runFor(1500);
    assert.equal(await row.getAttribute('style'), paused);
    await page.locator('.mock').scrollIntoViewIfNeeded();
    await page.clock.runFor(500);
    assert.notEqual(await row.getAttribute('style'), paused);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const hidden = await row.getAttribute('style');
    await page.clock.runFor(1500);
    assert.equal(await row.getAttribute('style'), hidden);
    assert.equal(await page.locator('html').evaluate(el => el.hasAttribute('data-page-hidden')), true);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.clock.runFor(500);
    assert.notEqual(await row.getAttribute('style'), hidden);
  } finally { await context.close(); }
});
