import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvCell } from '../../src/lib/utils/csv.ts';
import { safeWebUrl, safeAdminNextPath, sanitizePostgrestSearchTerm } from '../../src/lib/utils/safe-url.ts';
for (const value of ['=1+1','  =1+1','\t=1+1','\n@SUM(1)','+CMD','-1+1','@SUM(1)']) test(`CSV neutralizes ${JSON.stringify(value)}`,()=>assert.ok(csvCell(value).startsWith('"\'')));
test('CSV escapes quotes and preserves ordinary values',()=>{assert.equal(csvCell('A "quote"'),'"A ""quote"""');assert.equal(csvCell(null),'""');assert.equal(csvCell('Fixture'),'"Fixture"');});
for (const url of ['javascript:alert(1)','data:text/html,bad','//evil.invalid','https://user:pass@example.invalid','https://[']) test(`unsafe web URL rejected: ${url}`,()=>assert.equal(safeWebUrl(url),null));
test('safe map link is retained',()=>assert.equal(safeWebUrl('https://maps.google.com/?q=park'),'https://maps.google.com/?q=park'));
for (const badNext of ['https://evil.invalid','//evil.invalid','/admin-evil','/admin\\evil','/admin/login','/admin/login?next=/admin','/events']) test(`unsafe admin next redirect rejected: ${badNext}`,()=>assert.equal(safeAdminNextPath(badNext),'/admin'));
for (const okNext of ['/admin','/admin/events','/admin/registrations?status=confirmed']) test(`safe admin next redirect retained: ${okNext}`,()=>assert.equal(safeAdminNextPath(okNext),okNext));
test('PostgREST search term strips logic-tree delimiters and wildcards safely',()=>{
  assert.equal(sanitizePostgrestSearchTerm('Kids (Ages 4-7), "Clay" %_\\test'),'Kids Ages 4-7 Clay test');
  assert.equal(sanitizePostgrestSearchTerm('   '),'');
});
