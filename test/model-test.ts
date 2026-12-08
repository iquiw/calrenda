import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Time } from '../lib/time.ts';
import { AllDayEntry, CalRendaModel, PeriodEntry } from '../lib/model.ts';

test('period entry constructor', () => {
  const entry = new PeriodEntry('summary', [[1, 2], [3, 4]]);

  assert.strictEqual(entry.summary, 'summary');
  assert.deepStrictEqual(entry.start, new Time(1, 2));
  assert.deepStrictEqual(entry.end, new Time(3, 4));
});

test('period entry constructor with options', () => {
  const entry = new PeriodEntry('summary', [[10, 0], [11, 30]], { color: '#fff' });

  assert.strictEqual(entry.summary, 'summary');
  assert.deepStrictEqual(entry.start, new Time(10, 0));
  assert.deepStrictEqual(entry.end, new Time(11, 30));
  assert.strictEqual(entry.color, '#fff');
});

test('period entry period string', () => {
  const entry = new PeriodEntry('summary', [[0, 0], [23, 59]]);

  assert.strictEqual(entry.periodString, '0:00 ~ 23:59');
});

test('allday entry constructor', () => {
  const entry = new AllDayEntry('summary');

  assert.strictEqual(entry.summary, 'summary');
  assert.deepStrictEqual(entry.start, new Time(0, 0));
  assert.deepStrictEqual(entry.end, new Time(24, 0));
});

test('allday entry constructor with options', () => {
  const entry = new AllDayEntry('summary', { color: '#000'});

  assert.strictEqual(entry.summary, 'summary');
  assert.deepStrictEqual(entry.start, new Time(0, 0));
  assert.deepStrictEqual(entry.end, new Time(24, 0));
  assert.strictEqual(entry.color, '#000');
});

test('allday entry period string', () => {
  const entry = new AllDayEntry('summary');

  assert.strictEqual(entry.periodString, '終日');
});

test('model constructor', () => {
  const model = new CalRendaModel();

  assert.strictEqual(model.rowCount, 0);
  for (let _entry of model.entries()) {
    t.fail(); // not executed
  }
});

test('model single entry addition', () => {
  const entry = new AllDayEntry('summary');
  const model = new CalRendaModel();
  model.addEntry(entry);

  assert.strictEqual(model.rowCount, 1);
  const entries = model.entries();
  assert.deepStrictEqual(entries.next().value, [0, entry]);
});

test('model multiple entry additions without intersect', () => {
  const model = new CalRendaModel();
  const entry1 = new PeriodEntry('summary1', [[1, 0], [2, 0]]);
  const entry2 = new PeriodEntry('summary2', [[2, 0], [3, 0]]);
  const entry3 = new PeriodEntry('summary3', [[3, 0], [4, 0]]);
  model.addEntry(entry1);
  model.addEntry(entry2);
  model.addEntry(entry3);

  assert.strictEqual(model.rowCount, 1);
  const entries = model.entries();
  assert.deepStrictEqual(entries.next().value, [0, entry1]);
  assert.deepStrictEqual(entries.next().value, [0, entry2]);
  assert.deepStrictEqual(entries.next().value, [0, entry3]);
  assert.ok(entries.next().done);
});

test('model multiple entry additions with intersect', () => {
  const model = new CalRendaModel();
  const entry1 = new PeriodEntry('summary1', [[1, 0], [3, 0]]);
  const entry2 = new PeriodEntry('summary2', [[2, 0], [3, 0]]);
  const entry3 = new PeriodEntry('summary3', [[2, 0], [4, 0]]);
  model.addEntry(entry1);
  model.addEntry(entry2);
  model.addEntry(entry3);

  assert.strictEqual(model.rowCount, 3);
  const entries = model.entries();
  assert.deepStrictEqual(entries.next().value, [0, entry1]);
  assert.deepStrictEqual(entries.next().value, [1, entry2]);
  assert.deepStrictEqual(entries.next().value, [2, entry3]);
  assert.ok(entries.next().done);
});

test('model multiple entry additions with and without intersect', () => {
  const model = new CalRendaModel();
  const entry1 = new PeriodEntry('summary1', [[1, 0], [3, 0]]);
  const entry2 = new PeriodEntry('summary2', [[2, 0], [4, 0]]);
  const entry3 = new PeriodEntry('summary3', [[3, 0], [5, 0]]);
  const entry4 = new PeriodEntry('summary4', [[4, 0], [5, 0]]);
  const entry5 = new PeriodEntry('summary5', [[1, 0], [5, 0]]);
  model.addEntry(entry1);
  model.addEntry(entry2);
  model.addEntry(entry3);
  model.addEntry(entry4);
  model.addEntry(entry5);

  assert.strictEqual(model.rowCount, 3);
  const entries = model.entries();
  assert.deepStrictEqual(entries.next().value, [0, entry1]);
  assert.deepStrictEqual(entries.next().value, [0, entry3]);
  assert.deepStrictEqual(entries.next().value, [1, entry2]);
  assert.deepStrictEqual(entries.next().value, [1, entry4]);
  assert.deepStrictEqual(entries.next().value, [2, entry5]);
  assert.ok(entries.next().done);
});

test('model entry less than 1 hour period with intersect', () => {
  const entry1 = new PeriodEntry('summary1', [[1, 0], [1, 15]]);
  const entry2 = new PeriodEntry('summary2', [[1, 15], [1, 30]]);
  const model = new CalRendaModel();
  model.addEntry(entry1);
  model.addEntry(entry2);

  assert.strictEqual(model.rowCount, 2);
  const entries = model.entries();
  assert.deepStrictEqual(entries.next().value, [0, entry1]);
  assert.deepStrictEqual(entries.next().value, [1, entry2]);
  assert.ok(entries.next().done);
});

