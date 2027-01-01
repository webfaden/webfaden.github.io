// Run on a trusted checkout. Fetch only the public feeds approved for this directory.
import { readFile,writeFile } from 'node:fs/promises';
import { validate,checkUpdate } from '../release-data.js';

import { publishedSnapshot } from './published.mjs';

const root = new URL('../',import.meta.url);
const html = await readFile(new URL('index.html',root),'utf8');
const read = async url => JSON.parse(await readFile(url,'utf8'));
const save = (url,data) => writeFile(url,JSON.stringify(data,null,2)+'\n');
const feeds = {
  haushalt:'haushalt',
  bildwerk:'bildwerk', intervalltimer:'intervalltimer', klarzeigen:'klarzeigen', merkwerk:'merkwerk',
  schnipsel:'65745e76-4184-48b3-a5ea-f68bfc6dcaa9',
  zeitverlauf:'zeitverlauf', tastenraum:'tastenraum', fitnesstests:'a9b79c06-13a2-46ed-8282-15db95c67c9b',
  designsammlung:'dc-6fe8-7363', wuerfelrennen:'wuerfelrennen', silvesterspiel:'silvesterspiel', gewichtsreise:'gewichtsreise', minispielmix:'minispielmix'
};
for (const [id,sourceId] of Object.entries(feeds)) {
  const article = html.split('<article id="' + id + '"')[1]?.split('</article>')[0];
  const origin = article?.match(/<h2><a href="(https:\/\/[a-z0-9.-]+\.(?:chatgpt\.site|webfaden\.workers\.dev)\/)"/)?.[1];
  if (!origin || article.includes('data-private')) throw Error('Keine öffentliche Quelle für ' + id);
  const snapshot = new URL('releases/' + id + '.json',root);
  const saved = validate(await read(snapshot),id);
  try {
    const response = await fetch(new URL('releases.json',origin), {
      credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error('Kein JSON');
    const source = await response.json();
    if (id === 'haushalt') {
      // Its feed also lists versions from before the public address. Add only what is live.
      const next = publishedSnapshot(await read(snapshot),source);
      await save(snapshot,next);
      console.log(id,next.releases[0].version,next.releases[0].date);
      continue;
    }
    const fresh = validate(source,sourceId);
    checkUpdate(fresh,saved);
    const releases = fresh.map(({version,date,changes}) => ({version,date,changes}));
    await save(snapshot,{schema:1,id,releases});
    console.log(id,releases[0].version,releases[0].date);
  } catch (error) {
    console.warn(id,'Letzter gültiger Stand bleibt erhalten.',error.message);
    process.exitCode = 1;
  }
}
await import('./offline.mjs');
