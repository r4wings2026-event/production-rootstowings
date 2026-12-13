import lighthouse, { desktopConfig } from 'lighthouse';
import { launch } from 'chrome-launcher';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const folder='.hallmark/audit/lighthouse';await mkdir(folder,{recursive:true});
const chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless=new','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check']});
const rows=[];
try{
  for(const path of ['/','/events/fixture-gathering','/contact'])for(const formFactor of ['mobile','desktop']){
    const config=formFactor==='desktop'?desktopConfig:undefined;
    const result=await lighthouse(`http://127.0.0.1:3100${path}`,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],blockedUrlPatterns:['*supabase.co*','*instagram.com*','*chat.whatsapp.com*']},config);
    const name=(path.replaceAll('/','_')||'home')+'-'+formFactor;
    await writeFile(`${folder}/${name}.json`,result.report[0]);await writeFile(`${folder}/${name}.html`,result.report[1]);
    const a=result.lhr.audits;
    const row={path,formFactor,scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,Math.round(value.score*100)])),lcpMs:a['largest-contentful-paint'].numericValue,fcpMs:a['first-contentful-paint'].numericValue,tbtMs:a['total-blocking-time'].numericValue,cls:a['cumulative-layout-shift'].numericValue,transferBytes:a['total-byte-weight'].numericValue,warnings:result.lhr.runWarnings};rows.push(row);console.log(JSON.stringify(row));
  }
}finally{await writeFile(`${folder}/summary.json`,JSON.stringify(rows,null,2));await chrome.kill();}
