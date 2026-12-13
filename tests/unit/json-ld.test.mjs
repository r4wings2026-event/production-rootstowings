import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonLd } from '../../src/lib/utils/json-ld.ts';
test('JSON-LD cannot close script element with stored event text',()=>{const value={name:'Fixture </script><script>window.__auditXss=1</script>'};const serialized=serializeJsonLd(value);assert.equal(serialized.includes('</script>'),false);assert.deepEqual(JSON.parse(serialized),value);});
