import { chromium } from 'playwright';
// Usage: npx vite preview --port 4173 &  then  node scripts/screenshots.mjs "/dof" "/wb|night" "/reference||full"
// Each arg is route|theme|full. Output goes to $OUT (default ./screenshots).
import { mkdirSync } from 'node:fs';
const dir = process.env.OUT ?? 'screenshots';
mkdirSync(dir, { recursive: true });
const routes = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
for (const r of routes) {
  const [route, theme, full] = r.split('|');
  await page.goto(`http://localhost:4173/#${route}`);
  if (theme) { await page.evaluate((t) => localStorage.setItem('xt4:theme', JSON.stringify(t)), theme); await page.reload(); }
  await page.waitForTimeout(500);
  const name = (route.replace(/\//g, '_') + (theme ? '-' + theme : '') + (full ? '-full' : '')).replace(/^_/, '');
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: !!full });
}
console.log('errors:', errors);
await browser.close();
