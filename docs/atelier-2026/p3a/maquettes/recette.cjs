const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');
const axe = require('axe-core');

(async () => {
  const [base, proof] = process.argv.slice(2);
  const browser = await chromium.launch({executablePath: '/usr/bin/chromium'});
  const audit = {version: browser.version(), errors: [], external: [], essais: [], formats: []};
  try {
    const context = await browser.newContext({serviceWorkers: 'block'});
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
      audit.external.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => audit.errors.push(String(error)));
    await page.goto(base);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus-visible').getAttribute('href'), '#laboratoires');
    for (const [lab, input, option, predicted, expected] of [
      ['rle', 'longueur', '254', 254, 254], ['rle', 'longueur', '255', 255, 255], ['rle', 'longueur', '256', 256, 255],
      ['references', 'operation', 'remplacer', 6, 3], ['references', 'operation', 'modifier', 6, 6],
      ['relations', 'jour', '5', 2, 2], ['relations', 'jour', '6', 2, 1],
    ]) {
      const area = page.locator('#' + lab);
      await area.locator('select[name="' + input + '"]').selectOption(option);
      await area.locator('[name=prediction]').fill(String(predicted));
      assert.equal(await area.locator('output').textContent(), '');
      const button = area.getByRole('button');
      await button.focus();
      await page.keyboard.press('Enter');
      const observed = await area.locator('output').textContent();
      assert.ok(observed.startsWith(`Prédiction : ${predicted}. Observation : ${expected}.`));
      audit.essais.push({lab, option, observed});
      await area.locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await area.locator('details').evaluate(node => node.open), true);
      await page.keyboard.press('Enter');
    }
    for (const [width, height] of [[390,844],[1440,900],[1920,1080]]) {
      await page.setViewportSize({width,height});
      for (const theme of ['clair','sombre','projecteur']) {
        await page.locator('#theme').selectOption(theme);
        const horizontal = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        await page.screenshot({path: path.join(proof,`maquette-${width}-${theme}.png`), fullPage: true});
        await page.addScriptTag({content: axe.source});
        const result = await page.evaluate(() => window.axe.run());
        audit.formats.push({width,height,theme,horizontal,violations:result.violations,incomplete:result.incomplete});
        assert.equal(horizontal,false);
        assert.deepEqual(result.violations.map(item=>item.id),[]);
      }
    }
    assert.deepEqual(audit.errors, []);
    assert.deepEqual(audit.external, []);
    console.log('PASS 7 essais, clavier, focus, 9 formats et 3 thèmes, contrôle axe-core.');
  } finally {
    await fs.writeFile(path.join(proof, 'maquettes.json'), JSON.stringify(audit, null, 2));
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
