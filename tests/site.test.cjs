const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(process.env.SITE_ROOT || path.join(__dirname, '..'));
const home = 'https://skypost.test/';
const repo = 'a1175815821/MegaDownloader-Revival';
const api = 'https://api.github.com/repos/' + repo;
const releases = 'https://github.com/' + repo + '/releases';
const files = ['MegaDownloader.exe', 'MegaDownloader-Revival-win-x86.zip'];
let browser, csp;

before(async () => {
  const headers = await readFile(process.env.SITE_HEADERS || path.join(root, '_headers'), 'utf8');
  csp = headers.match(/Content-Security-Policy: (.+)/)[1].trim();
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  const channel = process.env.PLAYWRIGHT_CHANNEL;
  const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const installedChrome = !existsSync(chromium.executablePath()) && existsSync(chrome);
  browser = await chromium.launch(executablePath ? { executablePath } : channel ? { channel }
    : installedChrome ? { executablePath: chrome } : {});
});

after(async () => browser?.close());

function github(url, names, version = 'v9.0') {
  if (url === api) return { json: { stargazers_count: 0 } };
  if (url === api + '/releases/latest') {
    const assets = names.map(name => ({ name, size: 11534336,
      browser_download_url: releases + '/download/' + version + '/' + name }));
    return { json: { tag_name: version, published_at: '2026-12-25T00:00:00Z', assets } };
  }
  const page = api + '/releases?per_page=100&page=';
  if (url === page + '1') return {
    headers: { Link: '<' + page + '2>; rel="next"' },
    json: [{ assets: [{ download_count: 38 }] }, { draft: true, assets: [{ download_count: 5 }] }],
  };
  if (url === page + '2') return { json: [{ prerelease: true, assets: [{ download_count: 4 }] }] };
  throw new Error('Unexpected request ' + url);
}

// Serve the checkout directly in Chromium. No server, Internet access or live releases needed.
async function visit(t, { names = files, hash = '', version, cache, ...options } = {}) {
  const page = await browser.newPage({ locale: 'zh-CN', reducedMotion: 'reduce', colorScheme: 'light',
    viewport: { width: 390, height: 844 }, ...options });
  if (cache) await page.addInitScript(cache => localStorage.setItem('mdr-github.v3', JSON.stringify(cache)), cache);
  const errors = [], requests = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route('**/*', async route => {
    const url = route.request().url();
    try {
      if (url.startsWith(home)) {
        const file = new URL(url).pathname.slice(1) || 'index.html';
        return await route.fulfill({ path: path.join(root, file), headers: { 'Content-Security-Policy': csp } });
      }
      requests.push(url);
      const reply = github(url, names || [], version);
      if (!names) return await route.abort();
      await route.fulfill({ ...reply, headers: { 'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'Link', ...reply.headers } });
    } catch (error) {
      errors.push(error.message);
      await route.abort();
    }
  });
  await page.goto(home + hash);
  return { page, requests };
}

test('paginates downloads, excludes drafts and reuses release data on reload', async t => {
  const { page, requests } = await visit(t);
  await page.waitForFunction(() => document.querySelector('#sync').textContent.includes('42'));
  assert.match(await page.innerText('#sync'), /42 次累计下载 · 0 GitHub Stars/);
  assert.equal(await page.innerText('.edition b'), 'v9.0');
  assert.equal(await page.getAttribute('.edition', 'href'), releases + '/latest');
  await page.click('.actions .yellow');
  assert.deepEqual(await page.locator('.package:visible').evaluateAll(links => links.map(a => a.href)),
    files.map(name => releases + '/download/v9.0/' + name));
  assert.deepEqual(await page.locator('.size').allTextContents(), ['11.0 MiB', '11.0 MiB']);
  assert.equal(requests.length, 4);
  await page.reload();
  assert.equal(await page.innerText('.edition b'), 'v9.0');
  assert.equal(requests.length, 4);
});

test('shows only matching packages and keeps stable download links when offline', async t => {
  const { page } = await visit(t, { names: ['debug.zip', files[0]] });
  await page.click('.actions .yellow');
  await page.waitForSelector('#package-note:visible');
  assert.match(await page.innerText('#package-note'), /ZIP/);
  assert.equal(await page.locator('.package:visible').count(), 1);
  assert.equal(await page.getAttribute('[data-file=exe]', 'href'), releases + '/download/v9.0/' + files[0]);
  const { page: offline } = await visit(t, { names: null });
  await offline.waitForFunction(() => document.querySelector('#sync').textContent.includes('暂未同步'));
  await offline.click('.actions .yellow');
  assert.deepEqual(await offline.locator('.package:visible').evaluateAll(links => links.map(a => a.href)),
    files.map(name => releases + '/latest/download/' + name));
});

test('mobile navigation, bilingual FAQ, theme and language persistence', async t => {
  const { page } = await visit(t);
  await page.click('#hamburger');
  assert.equal(await page.evaluate(() => document.activeElement.hash), '#features');
  await page.keyboard.press('Escape');
  assert.ok(await page.isHidden('#links'));
  await page.click('#hamburger');
  await page.click('#links [href="#faq"]');
  await page.waitForURL(home + '#faq');
  assert.ok(await page.isHidden('#links'));
  await page.fill('#faq-search', '配额');
  assert.equal(await page.locator('details').count(), 1);
  await page.click('summary');
  await page.click('#language');
  await page.click('[data-lang=en]');
  assert.match(await page.innerText('details[open] summary'), /quota/i);
  await page.fill('#faq-search', 'ZIP    EXE');
  assert.equal(await page.locator('details').count(), 2);
  await page.fill('#faq-search', 'no-such-entry');
  assert.equal(await page.locator('details').count(), 0);
  await page.click('#clear-search');
  assert.ok(await page.locator('#faq-search').evaluate(el => el === document.activeElement));
  await page.click('#theme');
  await page.reload();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
});

test('keeps the language and theme chosen on the previous site', async t => {
  const { page } = await visit(t);
  await page.evaluate(() => {
    localStorage.setItem('mdr-lang', 'en');
    localStorage.setItem('mdr-theme', 'dark');
  });
  await page.reload();
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
});

test('old section links open the intended dialog and clean up on close', async t => {
  const { page } = await visit(t, { hash: '#workbench' });
  await page.waitForSelector('#sim-tab-0');
  await page.keyboard.press('Escape');
  await page.waitForURL(home);
  await page.waitForSelector('#simulation .sim', { state: 'detached' });
  for (const hash of ['#story', '#vs', '#performance']) {
    await page.goto(home + hash);
    await page.waitForSelector('#comparison:visible');
    await page.click('.close');
    await page.waitForURL(home);
  }
});

test('demo links remote controls to the queue and resets state on exit', async t => {
  const { page } = await visit(t);
  await page.click('.benefit [data-page="5"]');
  await page.click('#sim-page-5 .sim-go');
  await page.click('.sim-queue');
  assert.equal(await page.locator('.job[data-state=paused]').count(), 2);
  assert.equal(await page.locator('.job[data-state=done]').count(), 1);
  await page.click('#sim-tab-0');
  await page.click('#sim-page-0 .sim-go');
  assert.ok(await page.locator('.sim-folder input').first().evaluate(el => el.indeterminate));
  await page.click('.sim-folder');
  await page.click('#sim-page-0 .sim-go');
  assert.equal(await page.locator('.job').count(), 7);
  await page.fill('#sim-page-1 input', 'Seaside');
  assert.equal(await page.locator('.job').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.job').count(), 7);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#simulation .sim', { state: 'detached' });
  await page.click('.actions .ivory');
  await page.click('#sim-tab-1');
  assert.equal(await page.locator('.job').count(), 3);
});

test('gallery keyboard navigation, zoom and expanded changelog', async t => {
  const { page } = await visit(t, { viewport: { width: 1280, height: 800 } });
  await page.click('.picker-options button:first-child');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.textContent('#counter'), '08 / 08');
  await page.click('.monitor');
  await page.keyboard.press('ArrowRight');
  await page.locator('#large').evaluate(el => el.decode());
  assert.equal(await page.getAttribute('#large', 'src'), 'assets/img/workspace-light.png');
  await page.click('#zoom');
  assert.equal(await page.getAttribute('#zoom', 'aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await page.click('.earlier');
  assert.equal(await page.locator('.release:visible').count(), 8);
  await page.click('.earlier');
  assert.equal(await page.locator('.release:visible').count(), 3);
});

for (const locale of ['zh-CN', 'en-US']) {
  test(locale + ' layout stays within the viewport at responsive breakpoints', async t => {
    const { page } = await visit(t, { locale });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390, 540, 541, 740, 741, 870, 871, 991, 1120, 1121, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const fits = await page.evaluate(() => {
        const box = sel => document.querySelector(sel).getBoundingClientRect();
        return document.documentElement.scrollWidth <= innerWidth && box('.actions .ivory').right < innerWidth
          && box('.requirements').bottom < box('.sky').bottom && box('.utility').right <= box('.headrow').right + 1
          && (innerWidth <= 870 || (box('.brand').right < box('#links').left && box('#links').right < box('.utility').left));
      });
      assert.ok(fits, 'Overflow at ' + width + 'px');
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await page.click('.actions .ivory');
    for (let i = 0; i < 8; i++) {
      await page.click('#sim-tab-' + i);
      assert.ok(await page.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth), 'Demo tab ' + i);
    }
  });
}

test('static links, changelog and FAQ remain useful without JavaScript', async t => {
  const { page } = await visit(t, { javaScriptEnabled: false, viewport: { width: 320, height: 568 } });
  assert.equal(await page.locator('button:visible').count(), 0);
  assert.equal(await page.locator('.release:visible').count(), 8);
  assert.equal(await page.locator('details:visible').count(), 21);
  assert.equal(await page.getAttribute('.actions a', 'href'), releases + '/latest');
  await page.click('summary');
  assert.ok(await page.isVisible('details[open] p'));
});


test('2.7.0 uses the curated highlight and links the official checksum asset', async t => {
  const { page } = await visit(t, { version: 'v2.7.0', names: [...files, 'SHA256SUMS.txt'] });
  await page.waitForFunction(() => document.querySelector('#sync').textContent.includes('42'));
  assert.equal(await page.innerText('.edition b'), 'v2.7.0');
  assert.equal(await page.innerText('.edition-label'), '全新传输中心');
  assert.equal(await page.getAttribute('.edition', 'href'), '#changelog');
  assert.match(await page.title(), /2\.7\.0/);
  await page.click('.actions .yellow');
  assert.equal(await page.getAttribute('.checksums', 'href'), releases + '/download/v2.7.0/SHA256SUMS.txt');
  assert.ok(await page.isVisible('.checksums'));
  assert.match(await page.locator('[data-file=zip]').innerText(), /完整解压/);
  await page.keyboard.press('Escape');
  await page.click('#language');
  await page.click('[data-lang=en]');
  assert.equal(await page.innerText('.edition-label'), 'New workspace');
  await page.click('.actions .yellow');
  assert.match(await page.locator('[data-view=download]').innerText(), /replace the EXE, or all files/i);
});

test('a website release refreshes old version metadata inside its six-hour cache', async t => {
  const stamp = Date.now();
  const cache = {
    release: { time: stamp, value: { version: 'v2.6.9', published: '2026-12-24T00:00:00Z',
      exe: { url: releases + '/download/v2.6.9/' + files[0], size: 1 },
      zip: { url: releases + '/download/v2.6.9/' + files[1], size: 1 } } },
    stars: { time: stamp, value: 0 }, downloads: { time: stamp, value: 42 },
  };
  const { page, requests } = await visit(t, { version: 'v2.7.0', cache });
  await page.waitForFunction(() => document.querySelector('.edition b').textContent === 'v2.7.0');
  assert.deepEqual(requests, [api + '/releases/latest']);
  await page.click('.actions .yellow');
  assert.equal(await page.getAttribute('[data-file=exe]', 'href'), releases + '/download/v2.7.0/' + files[0]);
  assert.ok(await page.isHidden('.checksums'));
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mdr-github.v3')).release.curated), 'v2.7.0');
});

test('inbox preview, local comparison and collections require explicit queuing', async t => {
  const { page } = await visit(t);
  await page.click('.benefit [data-page="6"]');
  assert.equal(await page.locator('[role=tab]').count(), 8);
  assert.equal(await page.locator('.sim-preview').count(), 1);
  await page.click('.sim-paste');
  assert.equal(await page.locator('.sim-preview').count(), 2);
  assert.ok(await page.isDisabled('.sim-paste'));
  await page.locator('.sim-star').first().click();
  assert.equal(await page.locator('.sim-star').first().getAttribute('aria-pressed'), 'true');
  await page.click('#sim-tab-1');
  assert.equal(await page.locator('.job').count(), 3);
  await page.click('#sim-tab-6');
  await page.locator('.sim-preview').first().click();
  assert.ok(await page.isDisabled('#sim-page-0 .sim-missing'));
  await page.click('#sim-page-0 .sim-compare');
  await page.click('#sim-page-0 .sim-missing');
  assert.match(await page.innerText('#sim-page-0 [role=status]'), /已选 2 项 · 128 MB/);
  assert.equal(await page.locator('#sim-page-0 .sim-group label:not(.sim-folder) input:checked').count(), 2);
  assert.match(await page.innerText('.sim-compare-note'), /不能证明内容相同/);
  await page.click('#sim-page-0 .sim-go');
  assert.equal(await page.locator('.job').count(), 5);
  assert.ok(await page.isVisible('.job:has-text("Trailer.mp4")'));
  assert.equal(await page.locator('.job:has-text("Pilot.png")').count(), 0);
  await page.click('#sim-tab-7');
  assert.ok(await page.isDisabled('.sim-prioritize'));
  await page.click('#sim-page-7 .sim-compare');
  await page.click('.sim-prioritize');
  assert.equal(await page.locator('.sim-focus[aria-pressed=true]').count(), 1);
  assert.equal(await page.locator('.job[data-state=paused]').count(), 1);
  assert.equal(await page.locator('.job[data-state=waiting]').count(), 2);
  await page.click('#sim-tab-5');
  assert.match(await page.innerText('#sim-page-5 [role=status]'), /等待优先任务 2/);
  await page.click('#sim-tab-7');
  await page.click('.sim-review');
  assert.ok(await page.isDisabled('#sim-page-0 .sim-go'));
  await page.click('.sim-back');
  await page.click('#sim-tab-7');
  assert.match(await page.innerText('#sim-page-7'), /路径和大小匹配/);
  assert.match(await page.innerText('#sim-page-7'), /冲突待核对/);
  assert.ok(!(await page.innerText('#sim-page-7')).includes('undefined'));
});

test('focusing a task preserves manual pauses and restores waiting tasks on completion', async t => {
  const { page } = await visit(t);
  await page.clock.install();
  await page.click('.actions .ivory');
  await page.click('#sim-page-0 .sim-go');
  await page.click('#sim-page-0 .sim-compare');
  await page.click('#sim-page-0 .sim-missing');
  await page.click('#sim-page-0 .sim-go');
  const target = page.locator('.job:has-text("Trailer.mp4")');
  await target.locator('.sim-focus').click();
  const waiting = page.locator('.job:has-text("Clouds.mp4") progress');
  const value = await waiting.getAttribute('value');
  await page.clock.runFor(2000);
  assert.equal(await waiting.getAttribute('value'), value);
  assert.equal(await page.locator('.job[data-state=paused]').count(), 1);
  await page.clock.runFor(14000);
  assert.equal(await target.getAttribute('data-state'), 'done');
  assert.equal(await page.locator('.job[data-state=waiting]').count(), 0);
  assert.equal(await page.locator('.job[data-state=paused]').count(), 1);
  assert.ok(await target.locator('.sim-focus').isDisabled());
});

test('one-time scheduling previews local time and validates enabled state and past dates', async t => {
  const { page } = await visit(t, { timezoneId: 'Asia/Shanghai' });
  await page.clock.install({ time: new Date('2027-01-01T15:30:00Z') });
  await page.click('.actions .ivory');
  await page.click('#sim-tab-2');
  assert.match(await page.innerText('#sim-page-2 [role=status]'), /当前处于下载时段/);
  await page.click('[data-schedule=once]');
  assert.ok(await page.isHidden('.sim-daily'));
  await page.fill('[type=datetime-local]', '2027-01-02T08:30');
  assert.match(await page.innerText('#sim-page-2 [role=status]'), /2027-01-02 08:30（本地时间）/);
  await page.fill('[type=datetime-local]', '2027-01-01T08:30');
  assert.match(await page.innerText('#sim-page-2 [role=status]'), /未来/);
  await page.uncheck('.sim-once [type=checkbox]');
  assert.match(await page.innerText('#sim-page-2 [role=status]'), /未启用/);
  await page.click('[data-schedule=daily]');
  assert.ok(await page.isHidden('.sim-once'));
  assert.match(await page.innerText('#sim-page-2 [role=status]'), /23:00 – 07:00/);
});

test('all official gallery images decode in both themes without changing unpaired screenshots', async t => {
  const { page } = await visit(t, { viewport: { width: 1280, height: 800 } });
  const themes = ['light', 'dark'];
  for (const theme of themes) {
    if (theme === 'dark') await page.click('#theme');
    const choices = page.locator('.picker-options button');
    assert.equal(await choices.count(), 8);
    for (let i = 0; i < await choices.count(); i++) {
      await choices.nth(i).click();
      await page.locator('.monitor img').evaluate(img => img.decode());
      const source = await page.getAttribute('.monitor img', 'src');
      assert.match(source, /^assets\/img\/workspace/);
      if (i === 0) assert.equal(source, 'assets/img/workspace-' + theme + '.png');
      assert.equal(await page.innerText('#counter'), '0' + (i + 1) + ' / 08');
    }
  }
});
