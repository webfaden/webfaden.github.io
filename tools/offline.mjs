import './cards.mjs';
import { readFile,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../',import.meta.url);
const read = path => readFile(new URL(path,root));
const html = (await read('index.html')).toString();
const files = new Set(['/','/release-data.js','/releases.json']);
for (const [,path] of html.matchAll(/(?:src|href)="([^"#:/]+(?:\/[^"#:]*)?)"/g)) files.add('/'+path);
for (const [,id,attributes] of html.matchAll(/<article id="([a-z0-9-]+)"([^>]*)>/g)) {
  const name = 'releases/' + id + '.json';
  const history = JSON.parse(await read(name));
  if(history.id !== id || history.schema !== 1 || !Array.isArray(history.releases)) throw Error(name);
  if (/\sdata-private\b/.test(attributes)) {
    if (history.releases.length || /\sdata-feed\b/.test(attributes)) throw Error('Private Versionsdaten: ' + id);
  } else if (!history.releases.length) throw Error(name);
  files.add('/'+name);
}
const manifest = JSON.parse(await read('manifest.webmanifest'));
for (const icon of manifest.icons) files.add('/'+icon.src);
const worker = (await read('sw.js')).toString();
const mask = /const cacheName = prefix \+ '[^']+';\s*const checksums = \{[^}]*\};\s*const files = \[[^\]]*\];/;
if(!mask.test(worker)) throw Error('Cache-Bereich fehlt');
const hash = createHash('sha256').update(worker.replace(mask,''));
const checksums = {};
for (const path of files) {
  const contents = await read(path==='/'?'index.html':path.slice(1));
  hash.update(path).update(contents);
  if (path.endsWith('.json')) checksums[path] = createHash('sha256').update(contents).digest('hex');
}
const version = hash.digest('hex').slice(0,16);
const result = worker.replace(mask,"const cacheName = prefix + '" + version + "';\nconst checksums = " + JSON.stringify(checksums,null,2) + ";\nconst files = " + JSON.stringify([...files],null,2) + ";");
if (process.argv.includes('--check')) {
  if(result !== worker) throw Error('Offline-Dateien mit node tools/offline.mjs aktualisieren');
} else await writeFile(new URL('sw.js',root),result);
console.log(version,files.size,'Dateien');
