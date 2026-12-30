import { validate } from '../release-data.js';

// Only import the head of the feed at the public address. In particular, never
// copy versions that were tested privately before.
export function publishedSnapshot(previous, source) {
  const {id} = previous;
  const {version,date,changes} = source.releases[0];
  const entry = {version,date,changes};
  validate({schema:source.schema,id,releases:[entry]},id);
  if (id !== 'haushalt' || source.id !== id || source.releases[0].build) {
    throw Error('Veröffentlichte Version erforderlich');
  }
  const saved = validate(previous,id);
  if (version === saved[0].version && date === saved[0].date) return previous;
  const next = {schema:1,id,releases:[entry,...saved]};
  validate(next,id);
  return next;
}
