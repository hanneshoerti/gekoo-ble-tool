// Gaskennlinie als Auswahl: anzeigen, ändern, schreiben (nur Maskenbits), Vergleich bei Änderung von außen.
const { chromium } = require('playwright');
(async () => {
  const shots = process.argv[2] || '.';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, colorScheme: 'dark' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://localhost:8765/index.html#demo');
  await page.waitForFunction(() => document.getElementById('paramState').textContent.includes('Gelesen'), null, { timeout: 10000 });
  await page.click('nav button[data-tab=params]');
  const sel = page.locator('.prm', { hasText: 'Gasannahme' }).locator('select');
  console.log('Anzeige:', await sel.evaluate((s) => s.options[s.selectedIndex].text), '| Wort 29 =', '0x' + (await page.evaluate(() => window.__gekooMockGet(29))).toString(16));
  await sel.selectOption({ label: 'Sportlich (Motion)' });
  await page.click('#reviewBtn');
  console.log('Dialog:', (await page.$$eval('#diffBody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')))).join(' | '));
  await page.check('#safeChk'); await page.click('#confirmWrite');
  await page.waitForFunction(() => /überprüft|fehlgeschlagen/.test(document.querySelector('.toast')?.textContent || ''), null, { timeout: 8000 });
  console.log('Geschrieben:', await page.textContent('.toast'), '| Wort 29 =', '0x' + (await page.evaluate(() => window.__gekooMockGet(29))).toString(16));
  // „Original-App“ stellt auf Violent und ändert zusätzlich ein fremdes Bit (Bit 3)
  await page.evaluate(() => window.__gekooMockSet(29, 0xc0c3 | 0x0008));
  await page.click('#readBtn');
  await page.waitForSelector('#extDiff:not([hidden])');
  console.log('Vergleich:', (await page.$$eval('#extDiff li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ')))).join(' || '));
  console.log('Anzeige jetzt:', await sel.evaluate((s) => s.options[s.selectedIndex].text));
  await page.evaluate(() => { document.querySelector('.toast')?.remove(); const r = [...document.querySelectorAll('.prm')].find((x) => x.textContent.includes('Gasannahme')); r.scrollIntoView({ block: 'center' }); });
  await page.screenshot({ path: `${shots}/ridingmode.png` });
  console.log('ERRORS', JSON.stringify(errors));
  await browser.close();
})();
