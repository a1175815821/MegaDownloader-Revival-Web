// Generate the site's share card with the same artwork, fonts and text as the hero.
const { existsSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function main() {
  const root = path.resolve(__dirname, '..');
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  const channel = process.env.PLAYWRIGHT_CHANNEL;
  const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const installedChrome = !existsSync(chromium.executablePath()) && existsSync(chrome);
  const browser = await chromium.launch(executablePath ? { executablePath } : channel ? { channel }
    : installedChrome ? { executablePath: chrome } : {});
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1,
      locale: 'zh-CN', colorScheme: 'light', reducedMotion: 'reduce',
    });
    await page.route('https://api.github.com/**', route => route.abort());
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await page.addStyleTag({ content: `
      .mast, .actions, .requirements, .edition { display: none }
      .sky { height: 630px; border: none }
      .lead { padding-top: 158px; width: 56% }
      .airmail { top: 20%; right: 0; width: 39% }
      .description { font-size: 21px; margin-top: 26px }
      h1 { margin-top: 0 }
      .flight { width: 89% }
      .lights i:nth-child(3) { left: 71%; top: 87% }
    ` });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('.sky img')].map(img => img.decode()));
    });
    await page.screenshot({ path: path.join(root, 'og.png') });
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
