import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const types = {js:'text/javascript', css:'text/css', html:'text/html', svg:'image/svg+xml', png:'image/png', webmanifest:'application/manifest+json', json:'application/json'};
let upgrade = '';
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
  const type = types[file.split('.').pop()];
  try {
    if (!type || !/^[\w./-]+$/.test(file) || file.includes('..')) throw Error();
    let data = await readFile(new URL('../' + file, import.meta.url));
    if (upgrade && file === 'sw.js') data = data.toString().replace("prefix + '", "prefix + 'next-");
    if (upgrade === 'broken' && file === 'releases/bildwerk.json') data = '<html>Fehler</html>';
    res.writeHead(200, {'Content-Type': type + '; charset=utf-8'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE || undefined});
try {
  const context = await browser.newContext();
  for (const host of ['*.chatgpt.site','*.webfaden.workers.dev']) await context.route('https://' + host + '/**',route=>route.fulfill({body:'Ziel'}));
  await context.route('https://raw.githubusercontent.com/**',route=>route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => console.error(e.message));
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.setItem('webfaden.stamp.schnipsel','old');
    localStorage.setItem('webfaden.history.haushalt','old');
  });
  await page.reload();
  assert.ok(await page.evaluate(() => !localStorage.getItem('webfaden.stamp.schnipsel') &&
    !localStorage.getItem('webfaden.history.haushalt')));
  const snapshots = new Map();
  assert.equal(await page.locator('a[href*="github.com"]').count(), 0);
  assert.equal(await page.locator('article a[target="_blank"][rel~="noopener"][rel~="noreferrer"]').count(), 14);
  for (const [id,query] of [['merkwerk','Europa'],['schnipsel','Videobearbeitung']]) {
    await page.getByRole('searchbox').fill(query);
    const link = page.locator('article:visible h2 a');
    assert.equal(await link.getAttribute('href'), 'https://' + id + '.webfaden.workers.dev/');
  }
  await page.getByRole('searchbox').fill('');
  console.log('Projektlinks OK');
  for (const id of ['haushalt','bildwerk','klarzeigen','intervalltimer','merkwerk','schnipsel','zeitverlauf','tastenraum','fitnesstests','designsammlung','wuerfelrennen','silvesterspiel','gewichtsreise','minispielmix']) {
    const snapshot = JSON.parse(await readFile(new URL('../releases/' + id + '.json',import.meta.url)));
    snapshots.set(id,snapshot.releases);
    const {version,date} = snapshot.releases[0];
    const row = page.locator('#' + id + ' .release');
    assert.equal(await row.locator('button').innerText(), version);
    assert.equal(await row.locator('time').getAttribute('datetime'), date);
    assert.equal(await row.locator('time').innerText(), new Intl.DateTimeFormat('de-DE',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date)));
  }
  const triple = async (target, version, touch=false) => {
    const button = target.locator(version);
    if (touch) {
      await button.tap();
      await button.tap();
      assert.equal(await target.getByRole('dialog').count(), 0);
      await button.tap();
    } else {
      await button.dblclick();
      assert.equal(await target.getByRole('dialog').count(), 0);
      await button.blur();
      await button.click({clickCount:3});
    }
    await target.getByRole('dialog').waitFor();
    await target.keyboard.press('Escape');
    assert.ok(await button.evaluate(b => b === document.activeElement));
    await button.press('Enter');
    await target.getByRole('dialog').waitFor();
    await target.keyboard.press('Escape');
  };
  const own = JSON.parse(await readFile(new URL('../releases.json',import.meta.url)));
  assert.equal(await page.locator('.brand .version').innerText(),own.releases[0].version);
  await triple(page, '.brand .version');
  await page.locator('.brand .version').press('Enter');
  await page.getByText('Version ' + own.releases[0].version,{exact:true}).waitFor();
  assert.equal(await page.locator('#history h4').count(),new Set(own.releases.map(r=>r.date)).size);
  await page.keyboard.press('Escape');
  await triple(page, '#bildwerk .version');
  assert.equal(context.pages().length,1);
  const byName = name => page.getByRole('button',{name,exact:true});
  assert.equal(await page.locator('#schnipsel .access, #schnipsel[data-private]').count(),0);
  await byName('Schnipsel anpinnen').click();
  await page.locator('#pins').getByText('Schnipsel').waitFor();
  await byName('Schnipsel lösen').click();
  await byName('Bildwerk anpinnen').click();
  await byName('Klarzeigen anpinnen').click();
  await page.reload();
  const pins = page.getByRole('region',{name:'Angepinnt'});
  assert.equal(await pins.getByRole('link').count(),2);
  assert.equal(await pins.locator('a[target="_blank"][rel~="noopener"]').count(),2);
  await byName('Bildwerk lösen').press('Enter');
  assert.equal(await pins.getByRole('link').count(),1);
  await page.getByRole('searchbox').fill('Training');
  assert.deepEqual(await page.locator('article:visible').evaluateAll(cards=>cards.map(c=>c.id)),['intervalltimer']);
  await page.getByRole('searchbox').fill('');
  console.log('Pins und Suche OK');
  const checkHistory = async (id,releases) => {
    const info = page.locator('#' + id + ' .info');
    await info.click();
    const modal = page.getByRole('dialog');
    await modal.locator('h5').first().waitFor();
    assert.deepEqual(await modal.locator('h4 time').evaluateAll(nodes=>nodes.map(n=>n.dateTime)),
      [...new Set(releases.map(r=>r.date))]);
    assert.deepEqual(await modal.locator('h5').allTextContents(),releases.map(r=>'Version ' + r.version));
    for (const date of new Set(releases.map(r=>r.date))) {
      const group = modal.locator('#history > li').filter({has:page.locator('time[datetime="' + date + '"]')});
      assert.deepEqual(await group.locator('ul li').allTextContents(), releases.filter(r=>r.date===date).flatMap(r=>r.changes));
    }
    await page.keyboard.press('Escape');
    assert.ok(await info.evaluate(b=>b===document.activeElement));
  };
  for (const entry of snapshots) await checkHistory(...entry);
  console.log('Projektinformationen und Fokus OK');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  await page.context().setOffline(true);
  await page.reload();
  for (const entry of snapshots) await checkHistory(...entry);
  assert.ok(await page.locator('#merkwerk img, #schnipsel img').evaluateAll(images =>
    images.length === 2 && images.every(image => image.complete && image.naturalWidth > 0)));
  await page.context().setOffline(false);
  await byName('Klarzeigen lösen').click();
  assert.equal(await pins.count(),0);
  console.log('Offline-Neustart und Lösen OK');
  for(const width of [320,360,390,451,540,768,1024,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Überbreite '+width);
    if(width===451){
      await page.evaluate(()=>document.documentElement.style.fontSize='200%');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Überbreite bei doppelter Schrift');
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    }
    if(process.env.SHOTS && [390,540,1280].includes(width)){
      if (width === 540) await byName('Dunkelmodus').click();
      await page.screenshot({path:'../webfaden-'+width+'.png',fullPage:true});
    }
  }
  console.log('320–1280 px OK');
  const sibling = await page.context().newPage();
  await sibling.goto(url);
  await Promise.all([byName('Bildwerk anpinnen').click(),sibling.getByRole('button',{name:'Klarzeigen anpinnen'}).click()]);
  await page.reload();
  assert.equal(await pins.getByRole('link').count(),2);
  await sibling.close();
  await page.setViewportSize({width:540,height:1000});
  if(process.env.SHOTS) await page.screenshot({path:'../webfaden-pins.png'});
  const opened = page.waitForEvent('popup');
  await page.locator('#bildwerk img').click({force:true});
  const popup = await opened;
  await popup.waitForLoadState();
  assert.equal(await popup.evaluate(()=>window.opener),null);
  await popup.close();
  await page.locator('#bildwerk').evaluate(card=>card.dataset.feed='/feed.json');
  const stored = JSON.parse(await readFile(new URL('../releases/bildwerk.json',import.meta.url)));
  let feed = {...stored,releases:stored.releases.slice(1,3)};
  await page.route('**/feed.json',r=>r.fulfill({json:feed}));
  const openHistory = async () => {
    await byName('Informationen zu Bildwerk').click();
    await page.waitForFunction(()=>document.querySelector('#history-state').textContent.startsWith('Gespeicherter'));
    await page.getByText('Version ' + stored.releases[0].version,{exact:true}).waitFor();
    await byName('Schließen').click();
  };
  await openHistory();
  feed = {...stored,id:'anderes-projekt'};
  await openHistory();
  const nextVersion = (Number(stored.releases[0].version.split('.')[0])+1) + '.0.0';
  feed = {...stored,releases:[{version:nextVersion,date:stored.releases[0].date,changes:['Neue Ausgabe']},...stored.releases]};
  await byName('Informationen zu Bildwerk').click();
  await page.getByText('Neue Ausgabe').waitFor();
  assert.equal(await page.locator('#bildwerk .version').innerText(), nextVersion);
  if (process.env.SHOTS) await page.screenshot({path:'../webfaden-dialog.png'});
  await byName('Schließen').click();
  console.log('Mehrere Tabs, separates Fenster und Versionsabruf OK');
  const installUpdate = () => page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return new Promise((resolve,reject) => {
      const timer = setTimeout(()=>reject(Error('Update fehlt')),6000);
      reg.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        worker.addEventListener('statechange',()=>{
          if (['installed','redundant'].includes(worker.state)) {
            clearTimeout(timer);
            resolve(worker.state);
          }
        });
      },{once:true});
      reg.update().catch(reject);
    });
  });
  upgrade='broken';
  assert.equal(await installUpdate(),'redundant');
  await context.setOffline(true);
  await page.reload();
  await byName('Informationen zu Bildwerk').click();
  await page.getByText('Neue Ausgabe').waitFor();
  assert.equal(await page.locator('#bildwerk .version').innerText(),nextVersion);
  await page.keyboard.press('Escape');
  await page.getByRole('searchbox').fill('Video');
  const idle = await context.newPage();
  await idle.goto(url);
  await idle.locator('#pins a').first().waitFor();
  await page.bringToFront();
  const idleReload = idle.waitForEvent('load',{timeout:15000});
  upgrade='ready';
  await context.setOffline(false);
  await idleReload;
  assert.equal(await idle.locator('#pins a').count(),2);
  await idle.close();
  const activate = page.getByRole('button',{name:'Jetzt aktualisieren'});
  await activate.waitFor();
  assert.equal(await page.getByRole('searchbox').inputValue(),'Video');
  await Promise.all([page.waitForEvent('load'),activate.click()]);
  await page.locator('#pins a').first().waitFor();
  assert.equal(await page.locator('#pins a').count(),2);
  assert.equal(await page.locator('#update-ready').isVisible(),false);
  const repair = await context.newPage();
  repair.setDefaultTimeout(7500);
  await repair.goto(url + '/aktualisieren/');
  await repair.getByRole('button',{name:'Jetzt aktualisieren'}).click();
  await repair.getByRole('link',{name:'Übersicht öffnen'}).click();
  await repair.locator('#merkwerk .version').waitFor();
  assert.equal(await repair.locator('#pins a').count(),2);
  await repair.close();
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto(url);
  assert.equal(await reopened.locator('#pins a').count(),2);
  console.log('Fehlgeschlagenes Update, Wiederholung und Neustart OK');
  const touch=await browser.newContext({hasTouch:true,viewport:{width:360,height:780},reducedMotion:'reduce'});
  await touch.route('https://raw.githubusercontent.com/**',route=>route.abort());
  const small=await touch.newPage();
  await small.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
  await small.goto(url);
  await triple(small, '#merkwerk .version', true);
  await small.getByRole('button',{name:'Klarzeigen anpinnen'}).tap();
  assert.equal(await small.locator('#pins a').count(),1);
  assert.ok(await small.getByText(/Browser erlaubt/).isVisible());
  console.log('Touch und blockierter Speicher OK');
} finally { await browser.close(); server.close(); }
