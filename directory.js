import {validate,checkUpdate,older,monthLabel} from './release-data.js';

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
function item(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function showHistory(releases) {
  const groups = document.createDocumentFragment();
  let group, month;
  for (const {version,date,changes} of releases) {
    if (month !== date) {
      month = date;
      group = document.createElement('li');
      const heading = document.createElement('h4');
      const time = item('time',monthLabel(date));
      time.dateTime = date;
      heading.append(time);
      group.append(heading);
      groups.append(group);
    }
    const list = document.createElement('ul');
    list.append(...changes.map(line => item('li',line)));
    group.append(item('h5','Version ' + version),list);
  }
  historyList.replaceChildren(groups);
}

function bindVersion(button, open) {
  let taps = 0, last = 0;
  button.addEventListener('blur', () => { taps = 0; });
  button.addEventListener('click', event => {
    const now = performance.now();
    taps = now - last > 650 ? 1 : taps + 1;
    last = now;
    if (event.detail && taps < 3) return;
    taps = 0;
    button.focus({preventScroll:true});
    open();
  });
}

// Remove the obsolete daily snapshots only. Pins and display preferences stay intact.
for (const {id} of cards) {
  try {
    localStorage.removeItem('webfaden.history.' + id);
    localStorage.removeItem('webfaden.stamp.' + id);
  } catch { /* Storage is optional. */ }
}
const historyKey = id => 'webfaden.history.month.' + id;
const histories = new Map();
const requests = new Map();
const home = document.querySelector('.brand');
const idOf = card => card === home ? 'webfaden' : card.id;
const pathOf = card => card === home ? 'releases.json' : 'releases/' + card.id + '.json';

async function readHistory(url,id) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(5000), cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer'
  });
  if (!response.ok) throw Error('HTTP ' + response.status);
  const data = await response.json();
  validate(data,id);
  return data;
}

function displayStamp(card,version,date) {
  const button = card.querySelector('.version');
  button.textContent = version;
  button.setAttribute('aria-label','Versionshistorie von ' + (card === home ? 'webfaden' : title(card)) + ', ' + version);
  const time = card.querySelector('.release time');
  if (time) {
    time.dateTime = date;
    time.textContent = monthLabel(date);
  }
}

function display(card,data) {
  histories.set(card,data);
  const {version,date} = data.releases[0];
  displayStamp(card,version,date);
  if (dialog.open && dialog.dataset.id === idOf(card)) {
    showHistory(data.releases);
    status.textContent = '';
  }
}

function canDisplay(card,entry) {
  const current = card.querySelector('.version').textContent;
  const date = card.querySelector('time')?.dateTime;
  return card === home ? entry.version === current :
    (entry.version === current ? entry.date === date : older(current,entry.version) && entry.date >= date);
}

async function refresh(card) {
  const id = idOf(card);
  const visible = () => dialog.open && dialog.dataset.id === id;
  if (!histories.has(card)) {
    let saved;
    try {
      const current = await readHistory('./' + pathOf(card),id);
      if (canDisplay(card,current.releases[0])) saved = current;
    } catch { /* The HTML still contains the last release number. */ }
    if (card !== home) {
      try {
        const previous = JSON.parse(localStorage.getItem(historyKey(id)));
        validate(previous,id);
        if (saved) checkUpdate(previous.releases,saved.releases);
        if (canDisplay(card,previous.releases[0])) saved = previous;
      } catch { /* No compatible local snapshot. */ }
    }
    if (saved) display(card,saved);
    else if (visible()) status.textContent = 'Die Versionshistorie ist gerade nicht verfügbar.';
  }
  if (!card.dataset.feed) return;
  try {
    const fresh = await readHistory(card.dataset.feed,id);
    if (!canDisplay(card,fresh.releases[0])) throw Error('Veraltete Versionsdaten');
    const saved = histories.get(card);
    if (saved) checkUpdate(fresh.releases,saved.releases);
    display(card,fresh);
    try { localStorage.setItem(historyKey(id), JSON.stringify(fresh)); } catch {}
  } catch {
    if (visible() && histories.has(card)) status.textContent = 'Gespeicherter Stand. Der aktuelle Abruf ist fehlgeschlagen.';
  }
}

// A private Site is never contacted. This URL is public and contains no change log.
async function updatePrivateStamp(card) {
  function apply(data) {
    const {version,date} = data.current;
    validate({id:data.id,schema:data.schema,releases:[{version,date,changes:['Privat']}]},card.id);
    if (!canDisplay(card,data.current)) return;
    displayStamp(card,version,date);
    try { localStorage.setItem(key,JSON.stringify({id:card.id,schema:1,current:{version,date}})); } catch {}
  }
  const key = 'webfaden.stamp.month.' + card.id;
  try { apply(JSON.parse(localStorage.getItem(key))); } catch {}
  try {
    const response = await fetch('https://raw.githubusercontent.com/webfaden/webfaden.github.io/main/' + pathOf(card),
      {credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
    if (response.ok) apply(await response.json());
  } catch { /* The HTML or the last saved stamp remains visible. */ }
}

function update(card) {
  if (requests.has(card)) return;
  const task = card.hasAttribute('data-private') ? updatePrivateStamp(card) : refresh(card);
  requests.set(card, task.finally(() => requests.delete(card)));
}

function showDetails(card) {
  const own = card === home;
  dialog.dataset.id = idOf(card);
  dialog.querySelector('h2').textContent = own ? 'webfaden' : title(card);
  dialog.querySelector('#description').textContent = own ? '' : card.querySelector('.about').textContent;
  const launch = dialog.querySelector('a');
  launch.hidden = own;
  if (!own) launch.href = link(card).href;
  const isPrivate = card.hasAttribute('data-private');
  const current = histories.get(card);
  status.textContent = isPrivate ? 'Der Versionsverlauf ist privat.' : current ? '' : 'Versionen werden geladen…';
  showHistory(current?.releases || []);
  dialog.showModal();
  dialog.scrollTop = 0;
  update(card);
}

for (const card of [home,...cards]) {
  bindVersion(card.querySelector('.version'), () => showDetails(card));
  update(card);
}
window.addEventListener('online', () => cards.forEach(update));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) cards.forEach(update);
});
