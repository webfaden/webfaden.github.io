const cards = [...document.querySelectorAll('article')];
const pins = document.querySelector('#pins');
const notice = document.querySelector('#notice');
const search = document.querySelector('.search input');
const prefix = 'webfaden.pin.v1.';
const title = card => card.querySelector('h2 span').textContent;
const link = card => card.querySelector('h2 a');

function readPins() {
  try {
    return new Set(cards.map(({id}) => [id,Number(localStorage.getItem(prefix + id))])
      .filter(([,stamp]) => stamp > 0).sort((a,b) => a[1] - b[1]).map(([id]) => id));
  } catch { /* A blocked browser store must not prevent starting a project. */ }
  return new Set();
}

let selected = readPins();
function renderPins() {
  const links = [];
  for (const card of cards) {
    const button = card.querySelector('.pin');
    const active = selected.has(card.id);
    button.setAttribute('aria-pressed', String(active));
    button.title = title(card) + (active ? ' lösen' : ' anpinnen');
    button.setAttribute('aria-label', button.title);
  }
  for (const id of selected) {
    const card = document.getElementById(id);
    const shortcut = link(card).cloneNode(true);
    shortcut.dataset.id = id;
    shortcut.querySelector('.go').replaceWith(card.querySelector('.go svg').cloneNode(true));
    shortcut.prepend(card.querySelector('.category svg').cloneNode(true));
    links.push(shortcut);
  }
  pins.querySelector('div').replaceChildren(...links);
  pins.hidden = !links.length;
}

function toggle(card) {
  const remove = selected.has(card.id);
  if (remove) selected.delete(card.id);
  else selected.add(card.id);
  renderPins();
  notice.textContent = title(card) + (remove ? ' gelöst.' : ' angepinnt.');
  notice.className = 'sr';
  try {
    if (remove) localStorage.removeItem(prefix + card.id);
    else localStorage.setItem(prefix + card.id, String(Date.now()));
  } catch {
    notice.textContent += ' Der Browser erlaubt das Speichern nur bis zum nächsten Laden.';
    notice.className = '';
  }
}

function filter() {
  const words = search.value.toLocaleLowerCase('de').trim().split(/\s+/);
  for (const card of cards) {
    const content = card.querySelector('.copy').textContent.toLocaleLowerCase('de');
    card.hidden = !words.every(word => content.includes(word));
  }
  document.querySelector('#empty').hidden = cards.some(card => !card.hidden);
}

for (const card of cards) {
  card.querySelector('.pin').addEventListener('click', () => toggle(card));
  const info = card.querySelector('.info');
  info.title = 'Informationen zu ' + title(card);
  info.setAttribute('aria-label',info.title);
  info.addEventListener('click', () => showDetails(card));
  card.querySelector('.actions').hidden = false;
}
search.parentElement.hidden = false;
search.addEventListener('input', filter);
window.addEventListener('storage', event => {
  if (event.key === null || event.key.startsWith(prefix)) {
    selected = readPins();
    renderPins();
  }
});
renderPins();
filter();

const dialog = document.querySelector('#details');
const historyList = document.querySelector('#history');
const status = document.querySelector('#history-state');
const format = new Intl.DateTimeFormat('de-DE', {dateStyle:'medium',timeZone:'UTC'});
let activeRequest;

async function getHistory(url, id, signal, legacy = false) {
  const response = await fetch(url, {
    signal, cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer'
  });
  if (!response.ok) throw Error('HTTP ' + response.status);
  const data = await response.json();
  if (data.schema !== 1 || data.id !== id || !Array.isArray(data.releases) || !data.releases.length) {
    throw Error('Ungültige Historie');
  }
  const seen = new Set();
  let previous = '9999-12-31';
  for (const {version,date,changes} of data.releases) {
    if (!(legacy && version === null) && !(typeof version === 'string' && version.trim())) throw Error('Version fehlt');
    if (version && seen.has(version)) throw Error('Doppelte Version');
    if (version) seen.add(version);
    if (!(legacy && date === null)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0,10) !== date || date > previous) throw Error('Ungültiges Datum');
      previous = date;
    }
    if (!Array.isArray(changes) || !changes.length || !changes.every(line => typeof line === 'string' && line.trim())) throw Error('Änderungen fehlen');
  }
  return data.releases;
}

function item(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function showHistory(releases) {
  historyList.replaceChildren(...releases.map(({version,date,changes}) => {
    const row = document.createElement('li');
    const heading = document.createElement('div');
    heading.append(item('strong',version ? 'Version ' + version : 'Ohne Versionsnummer'));
    if (date) {
      const time = item('time',format.format(new Date(date)));
      time.dateTime = date;
      heading.append(time);
    } else heading.append(item('small','Datum unbekannt'));
    row.append(heading,...changes.map(line => item('p',line)));
    return row;
  }));
}

async function showDetails(card) {
  const id = card.id;
  const controller = new AbortController();
  activeRequest?.abort();
  activeRequest = controller;
  const {signal} = controller;
  dialog.dataset.id = id;
  dialog.querySelector('h2').textContent = title(card);
  dialog.querySelector('#description').textContent = card.querySelector('.about').textContent;
  dialog.querySelector('a').href = link(card).href;
  const isPrivate = card.hasAttribute('data-private');
  status.textContent = isPrivate ? 'Der Versionsverlauf ist privat.' : 'Versionen werden geladen…';
  historyList.replaceChildren();
  dialog.showModal();
  dialog.scrollTop = 0;
  if (isPrivate) return;
  let saved;
  try {
    saved = await getHistory('./releases/' + id + '.json',id,signal,true);
    if (signal.aborted) return;
    showHistory(saved);
    status.textContent = '';
  } catch {
    if (signal.aborted) return;
    status.textContent = 'Die Versionshistorie ist gerade nicht verfügbar.';
  }
  if (!card.dataset.feed) return;
  try {
    const fresh = await getHistory(card.dataset.feed,id,AbortSignal.any([signal,AbortSignal.timeout(5000)]));
    if (signal.aborted) return;
    if (saved) {
      const known = saved.filter(r => r.version && r.date);
      const versions = new Set(known.map(r => r.version));
      const retained = fresh.filter(r => versions.has(r.version));
      if (fresh[0].date < saved[0].date || known.some((r,i) =>
        retained[i]?.version !== r.version || retained[i]?.date !== r.date
      )) throw Error('Veraltete Daten');
    }
    showHistory(fresh);
    status.textContent = '';
  } catch {
    if (saved && !signal.aborted) status.textContent = 'Gespeicherter Stand. Der aktuelle Abruf ist fehlgeschlagen.';
  }
}
dialog.addEventListener('close', () => {
  if (!dialog.open) activeRequest?.abort();
});
