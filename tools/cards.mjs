import { readFile,writeFile } from 'node:fs/promises';
import { validate } from '../release-data.js';

const root = new URL('../',import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path,root),'utf8'));
const entry = new URL('index.html',root);
let html = await readFile(entry,'utf8');
const number = (id,version) => '<button class="version" type="button" aria-haspopup="dialog" aria-controls="details" aria-label="Versionshistorie von ' + id + ', ' + version + '">' + version + '</button>';
const latest = validate(await read('releases.json'),'webfaden')[0];
html = html.replace(/(>webfaden)(?:<button class="version"[^<]*<\/button>)?<\/div>/, '$1' + number('webfaden',latest.version) + '</div>');
for (const [article,id,attributes] of html.matchAll(/<article id="([a-z0-9-]+)"([^>]*)>[\s\S]*?<\/article>/g)) {
  const data = await read('releases/' + id + '.json');
  const isPrivate = /\sdata-private\b/.test(attributes);
  if (isPrivate && (data.id !== id || data.schema !== 1 || data.releases?.length !== 0 ||
    Object.keys(data).some(key => !['id','schema','current','releases'].includes(key)) ||
    Object.keys(data.current).sort().join() !== 'date,version' || /\sdata-feed\b/.test(attributes))) {
    throw Error('Private Versionsdaten: ' + id);
  }
  const [release] = validate(isPrivate ? {...data, releases:[{...data.current,changes:['Privat']}]} : data,id);
  const title = article.match(/<h2><a [^>]+><span[^>]*>([^<]+)<\/span>/)[1];
  const date = release.date.split('-').reverse().join('.');
  const line = '<div class="release">' + number(title, release.version) +
    ' <time datetime="' + release.date + '">' + date + '</time></div>';
  const updated = article.replace(/<\/h2>(?:\s*<div class="release">.*?<\/div>)?/, '</h2>\n          ' + line);
  html = html.replace(article,updated);
}
if (process.argv.includes('--check')) {
  if (await readFile(entry,'utf8') !== html) throw Error('Veraltete Versionsanzeige');
} else await writeFile(entry,html);
