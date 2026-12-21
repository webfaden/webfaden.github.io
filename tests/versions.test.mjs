import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publishedSnapshot } from '../tools/published.mjs';
import { validate, checkUpdate } from '../release-data.js';

const previous = {version:'0.9.9',date:'2026-01-02',changes:['Bisherige Fassung']};
const latest = {version:'0.10.0',date:'2026-01-02',changes:['Neue Fassung']};
const data = {id:'haushalt',schema:1,releases:[previous]};
const source = {id:'haushalt',schema:1,releases:[{...latest,internal:'intern'}],archive:[previous]};

test('Nur die bestätigte Produktion ergänzen und den bisherigen Verlauf erhalten', () => {
  const next = publishedSnapshot(data,source,latest.version);
  assert.deepEqual(next,{...data,releases:[latest,previous]});
  assert.deepEqual(publishedSnapshot(next,source,latest.version),next);
  assert.throws(() => publishedSnapshot(data,source,previous.version));
  assert.throws(() => publishedSnapshot(data,{...source,releases:[{...latest,build:'test'}]},latest.version));
});

test('Private Versionen geben genau Nummer und Datum frei', () => {
  const saved = {schema:1,id:'schnipsel',releases:[],current:{version:previous.version,date:previous.date}};
  const next = publishedSnapshot(saved,{...source,id:'private-id'});
  assert.deepEqual(next,{...saved,current:{version:latest.version,date:latest.date}});
  assert.throws(() => publishedSnapshot(next,data));
});

test('Echte Daten, dreiteilige Nummern und vollständige Historie erzwingen', () => {
  for (const patch of [{date:'2026-02-29'},{version:'01.2.3'},{version:'1.2'},{changes:[' ']}]) {
    assert.throws(() => validate({...data,releases:[{...latest,...patch}]},data.id));
  }
  assert.throws(() => validate({...data,releases:[previous,latest]},data.id));
  assert.throws(() => checkUpdate([latest],[previous]));
  assert.throws(() => checkUpdate([previous],[latest,previous]));
  checkUpdate([latest,previous],[previous]);
});
