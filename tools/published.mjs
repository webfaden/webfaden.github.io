import { validate,older } from '../release-data.js';

// Only import the head of the package the publisher has confirmed as live.
// In particular, never copy a private history or a test archive to Pages.
export function publishedSnapshot(previous, source, confirmed) {
  const {id} = previous;
  const {version,date,changes} = source.releases[0];
  const entry = {version,date,changes};
  validate({schema:source.schema,id,releases:[entry]},id);
  if (id === 'schnipsel') {
    const {current} = previous;
    if (older(version,current.version) || date < current.date ||
      (version === current.version && date !== current.date)) throw Error('Veralteter Stand');
    return {schema:1,id,current:{version,date},releases:[]};
  }
  if (id !== 'haushalt' || source.id !== id || version !== confirmed || source.releases[0].build) {
    throw Error('Bestätigte Produktionsversion erforderlich');
  }
  const saved = validate(previous,id);
  if (version === saved[0].version && date === saved[0].date) return previous;
  const next = {schema:1,id,releases:[entry,...saved]};
  validate(next,id);
  return next;
}
