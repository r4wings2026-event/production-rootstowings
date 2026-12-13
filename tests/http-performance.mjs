import {writeFileSync,readdirSync,statSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const samples=[];
for(const path of ['/','/events','/events/fixture-gathering','/contact','/admin/login']){
 const times=[];let size=0;for(let i=0;i<5;i++){const start=performance.now();const response=await fetch('http://127.0.0.1:3100'+path);const body=await response.arrayBuffer();if(!response.ok)throw new Error(`${path}: HTTP ${response.status}`);times.push(performance.now()-start);size=body.byteLength;}
 samples.push({path,requests:times.length,medianMs:Math.round([...times].sort((a,b)=>a-b)[2]*10)/10,maxMs:Math.round(Math.max(...times)*10)/10,htmlBytes:size});
}
const files=[];const walk=dir=>{for(const name of readdirSync(dir)){const file=dir+'/'+name;if(statSync(file).isDirectory())walk(file);else if(file.endsWith('.js'))files.push({file,bytes:statSync(file).size,gzipBytes:gzipSync(readFileSync(file)).length});}};walk('.next/static/chunks');
const report={environment:'Local production build, fixture backend, unthrottled loopback. Not browser Web Vitals or load capacity.',samples,javascript:{chunks:files.length,totalBytes:files.reduce((a,f)=>a+f.bytes,0),gzipBytes:files.reduce((a,f)=>a+f.gzipBytes,0),largest:files.sort((a,b)=>b.bytes-a.bytes).slice(0,5)}};
writeFileSync('.hallmark/audit/http-performance.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
