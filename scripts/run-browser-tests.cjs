const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright-core');

const root = path.resolve(__dirname, '..');
const origin = 'http://storefront.test';
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
};

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => {
      errors.push(`${request.url()}: ${request.failure()?.errorText}`);
    });

    await page.route(`${origin}/**`, async route => {
      const pathname = decodeURIComponent(new URL(route.request().url()).pathname);
      const file = path.resolve(root, '.' + pathname);
      const contentType = contentTypes[path.extname(file)];
      if (!file.startsWith(root + path.sep) || !contentType) {
        return route.fulfill({ status: 404, body: '' });
      }
      try {
        return await route.fulfill({ body: await readFile(file), contentType });
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return route.fulfill({ status: 404, body: '' });
      }
    });

    await page.goto(`${origin}/tests/tests.html`);
    const summary = await page.locator('.jasmine-overall-result')
      .filter({ hasText: /\d+ specs?, \d+ failures?|no specs found/i })
      .innerText({ timeout: 30000 });
    console.log(summary);
    const results = summary.match(/(\d+) specs?, (\d+) failures?/);
    if (errors.length || !results || Number(results[1]) < 12 || Number(results[2]) !== 0) {
      const failures = await page.locator('.jasmine-failure-list').allTextContents();
      throw new Error([...failures, ...errors].join('\n') || 'Jasmine suite did not pass in full.');
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
