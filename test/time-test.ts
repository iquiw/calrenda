import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Time, Period } from '../lib/time.ts';

test('time constructor and accessors', () => {
  const time = new Time(1, 2);
  assert.strictEqual(time.hour, 1);
  assert.strictEqual(time.minute, 2);
});

test('time constructor with default values', () => {
  let time = new Time(1);
  assert.strictEqual(time.minute, 0);

  time = new Time()
  assert.strictEqual(time.hour, 0);
  assert.strictEqual(time.minute, 0);
});

test('time compares', () => {
  assert.ok(new Time(1).compareTo(new Time(0)) > 0);
  assert.ok(new Time(3).compareTo(new Time(1)) > 0);
  assert.ok(new Time(0).compareTo(new Time(1)) < 0);
  assert.ok(new Time(1).compareTo(new Time(3)) < 0);

  assert.ok(new Time(10, 1).compareTo(new Time(10, 0)) > 0);
  assert.ok(new Time(10, 9).compareTo(new Time(9, 10)) > 0);
  assert.ok(new Time(9, 10).compareTo(new Time(10, 9)) < 0);

  assert.strictEqual(new Time(0).compareTo(new Time(0)), 0);
  assert.strictEqual(new Time(10).compareTo(new Time(10)), 0);
  assert.strictEqual(new Time(3, 30).compareTo(new Time(3, 30)), 0);
});

test('time to string', () => {
  assert.strictEqual(new Time(0, 0).toString(), '0:00');
  assert.strictEqual(new Time(5, 6).toString(), '5:06');
  assert.strictEqual(new Time(12, 34).toString(), '12:34');
});

test('period to string', () => {
  assert.strictEqual(new Period(new Time(), new Time()).toString(), '0:00 ~ 0:00')
  assert.strictEqual(new Period(new Time(1, 2), new Time(34, 56)).toString(), '1:02 ~ 34:56')
});

test('period extend', () => {
  assert.deepStrictEqual(new Period(new Time(10), new Time(11)).extend(), new Period(new Time(10), new Time(11)));
  assert.deepStrictEqual(new Period(new Time(10, 10), new Time(10, 20)).extend(), new Period(new Time(10, 10), new Time(11, 10)));
});

test('period intersect', () => {
  assert.ok(new Period(new Time(20), new Time(22)).intersect(new Period(new Time(20), new Time(22))));
  assert.ok(new Period(new Time(20), new Time(22)).intersect(new Period(new Time(21), new Time(23))));
  assert.ok(new Period(new Time(21), new Time(23)).intersect(new Period(new Time(20), new Time(22))));
  assert.ok(new Period(new Time(20), new Time(23)).intersect(new Period(new Time(21), new Time(22))));
  assert.ok(new Period(new Time(21, 15), new Time(21, 30)).intersect(new Period(new Time(21), new Time(22))));

  assert.ok(!new Period(new Time(21, 15), new Time(21, 45)).intersect(new Period(new Time(21, 45), new Time(22))));
});
