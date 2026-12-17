import test from 'node:test';
import assert from 'node:assert/strict';
import { isChristmas } from '../src/ui/christmas.ts';

test('Christmas lights up on 1 December and goes out after 6 January, every year', () => {
  for (const year of [2026, 2027]) {
    assert.equal(isChristmas(new Date(year, 10, 30, 23, 59, 59)), false);
    assert.equal(isChristmas(new Date(year, 11, 1)), true);
    assert.equal(isChristmas(new Date(year, 11, 31, 23, 59, 59)), true);
    assert.equal(isChristmas(new Date(year + 1, 0, 6, 23, 59, 59)), true);
    assert.equal(isChristmas(new Date(year + 1, 0, 7)), false);
    assert.equal(isChristmas(new Date(year + 1, 6, 1)), false);
  }
});
