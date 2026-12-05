import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../../scripts/apply-review';

test('parseCsv reads comma files with quotes, BOM and CRLF', () => {
  const rows = parseCsv('\uFEFFid,rw_fixed,reviewer_note\r\na,"Ni ""byiza"", cyane",ok\r\nb,,\r\n');
  assert.deepEqual(rows, [
    ['id', 'rw_fixed', 'reviewer_note'],
    ['a', 'Ni "byiza", cyane', 'ok'],
    ['b', '', ''],
  ]);
});

test('parseCsv reads semicolon files saved by Excel in French locales', () => {
  const rows = parseCsv('id;rw_fixed;reviewer_note\na;Muraho, neza;ok\n');
  assert.deepEqual(rows[1], ['a', 'Muraho, neza', 'ok']);
});

test('parseCsv keeps line breaks inside quoted cells', () => {
  const rows = parseCsv('id,note\nx,"line one\nline two"\n');
  assert.equal(rows[1][1], 'line one\nline two');
});
