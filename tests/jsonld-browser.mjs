import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { serializeJsonLd } from '../src/lib/utils/json-ld.ts';
const browser=await chromium.launch({headless:true,args:['--disable-extensions','--no-first-run','--no-default-browser-check']});
try {
  const page=await browser.newPage();
  const value={name:'Fixture </script><script>window.__auditXss=1</script>'};
  await page.setContent('<script type="application/ld+json">'+JSON.stringify(value)+'</script>');
  const before=await page.evaluate(()=>window.__auditXss===1);assert.equal(before,true);
  await page.goto('about:blank');
  await page.setContent('<script type="application/ld+json">'+serializeJsonLd(value)+'</script>');
  const after=await page.evaluate(()=>window.__auditXss===1);assert.equal(after,false);
  console.log(JSON.stringify({baselineStoredScriptExecuted:before,fixedStoredScriptExecuted:after}));
} finally {await browser.close();}
