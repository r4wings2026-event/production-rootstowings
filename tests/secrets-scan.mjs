import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:30*1024*1024});
const paths=git(['rev-list','--objects','--all']).split('\n').map(line=>{const index=line.indexOf(' ');return {sha:line.slice(0,index),path:line.slice(index+1)};}).filter(row=>/\.(?:[cm]?js|tsx?|md|sql|json|ya?ml|env|example)$/.test(row.path)||/(?:^|\/)\.env(?:\.|$)/.test(row.path));
const seen=new Set(),findings=[];
const patterns=[['private key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/],['AWS key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],['Supabase secret',/\bsb_secret_[A-Za-z0-9_-]{24,}\b/],['assigned privileged credential',/(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_DB_URL|RESEND_API_KEY|VERCEL_TOKEN)\s*=\s*["']?([A-Za-z0-9_./:+-]{24,})/]];
for(const row of paths){if(seen.has(row.sha))continue;seen.add(row.sha);const text=git(['cat-file','-p',row.sha]);for(const [index,line]of text.split('\n').entries())for(const [kind,regex]of patterns){if(regex.test(line)&&!/(?:your[-_]|example|\[YOUR-PASSWORD\]|fixture)/i.test(line))findings.push({kind,blob:row.sha,file:row.path,line:index+1});}}
const report={scope:'All unique text blobs reachable from local Git refs, excluding unreferenced objects and remote-only history',blobsScanned:seen.size,commits:Number(git(['rev-list','--count','--all']).trim()),findings};
writeFileSync('.hallmark/audit/history-secrets.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(findings.length)process.exitCode=1;
