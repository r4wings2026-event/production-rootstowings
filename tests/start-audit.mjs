import { spawn } from 'node:child_process';
import { startBackend, backendURL } from './fixtures/backend.mjs';
const backend=startBackend();
const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:backendURL,NEXT_PUBLIC_SUPABASE_ANON_KEY:'fixture-anon-not-a-real-key',NEXT_PUBLIC_SITE_URL:'http://127.0.0.1:3100',SUPABASE_SERVICE_ROLE_KEY:'',SUPABASE_DB_URL:'',INSTAGRAM_ACCESS_TOKEN:'',NEXT_TELEMETRY_DISABLED:'1'};
const run=args=>new Promise(resolve=>{const child=spawn(process.execPath,['node_modules/next/dist/bin/next',...args],{env,stdio:'inherit'});process.once('SIGTERM',()=>child.kill());process.once('SIGINT',()=>child.kill());child.on('exit',code=>resolve(code??1));});
if(process.argv.includes('--serve-built')){
  await run(['start','-p','3100','-H','127.0.0.1']);
}else if(process.argv.includes('--production')){
  const code=await run(['build','--webpack']);if(code){backend.close();process.exit(code);}
  await run(['start','-p','3100','-H','127.0.0.1']);
}else await run(['dev','--webpack','-p','3100','-H','127.0.0.1']);
backend.close();
