// Run on a trusted checkout. Fetch only the public feeds approved for this directory.
import { readFile,writeFile } from 'node:fs/promises';
import { validate,checkUpdate,older } from '../release-data.js';

const root = new URL('../',import.meta.url);
const html = await readFile(new URL('index.html',root),'utf8');
const read = async url => JSON.parse(await readFile(url,'utf8'));
const save = (url,data) => writeFile(url,JSON.stringify(data,null,2)+'\n');
const feeds = ['bildwerk','intervalltimer','klarzeigen','merkwerk'];
const [mode,file] = process.argv.slice(2);
if (mode === '--schnipsel' && file) {
  // The operator supplies the locally verified package after its private deployment.
  const snapshot = new URL('releases/schnipsel.json',root);
  const {version,date} = (await read(file)).releases[0];
  const { current } = await read(snapshot);
  validate({schema:1,id:'schnipsel',releases:[{version,date,changes:['Privat']}]},'schnipsel');
  if (older(version,current.version) || date < current.date) throw Error('Veralteter Stand');
  await save(snapshot,{schema:1,id:'schnipsel',current:{version,date},releases:[]});
} else if (!mode) {
  for (const id of feeds) {
    const article = html.split('<article id="' + id + '"')[1]?.split('</article>')[0];
    const origin = article?.match(/<h2><a href="(https:\/\/[a-z0-9.-]+\.chatgpt\.site\/)"/)?.[1];
    if (!origin || article.includes('data-private')) throw Error('Keine öffentliche Quelle für ' + id);
    const snapshot = new URL('releases/' + id + '.json',root);
    const saved = validate(await read(snapshot),id);
    try {
      const response = await fetch(new URL('releases.json',origin), {
        credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error('Kein JSON');
      const fresh = validate(await response.json(),id);
      checkUpdate(fresh,saved);
      const releases = fresh.map(({version,date,changes}) => ({version,date,changes}));
      await save(snapshot,{schema:1,id,releases});
      console.log(id,releases[0].version,releases[0].date);
    } catch (error) {
      console.warn(id,'Letzter gültiger Stand bleibt erhalten.',error.message);
      process.exitCode = 1;
    }
  }
} else throw Error('Aufruf: node tools/sync.mjs [--schnipsel <lokale releases.json>]');
await import('./offline.mjs');
