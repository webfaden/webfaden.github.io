const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const formatter = new Intl.DateTimeFormat('de-DE',{year:'numeric', month:'long', timeZone:'UTC'});
export const monthLabel = date => formatter.format(new Date(date));

export const older = (a,b) => {
  const values = b.split('.').map(Number);
  for (const [i,n] of a.split('.').map(Number).entries()) {
    if (n !== values[i]) return n < values[i];
  }
  return false;
};

export function validate(data, id) {
  if (data.schema !== 1 || data.id !== id || !Array.isArray(data.releases) || !data.releases.length) {
    throw Error('Ungültige Historie');
  }
  let previous;
  for (const entry of data.releases) {
    const {version, date, changes} = entry;
    if (typeof version !== 'string' || !versionPattern.test(version)) throw Error('Ungültige Version');
    if (typeof date !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) {
      throw Error('Ungültiger Monat');
    }
    if (previous && (date > previous.date || !older(version, previous.version))) throw Error('Reihenfolge');
    if (!Array.isArray(changes) || !changes.length || !changes.every(line => typeof line === 'string' && line.trim() &&
      !/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}\.\d{1,2}\.\d{4})\b/.test(line))) {
      throw Error('Änderungen fehlen oder enthalten Tagesdaten');
    }
    previous = entry;
  }
  return data.releases;
}

export function checkUpdate(fresh, saved) {
  const offset = fresh.length - saved.length;
  if (offset < 0 || saved.some(({version,date},i) =>
    fresh[i+offset].version !== version || fresh[i+offset].date !== date)) {
    throw Error('Unvollständige oder veraltete Historie');
  }
}
