// Keeps the shared plan alive on ntfy.sh (messages expire after 12h) and backs it up to state.json
import fs from 'fs';import zlib from 'zlib';
const NT='https://ntfy.sh/petersons-xmas26-c2bb4c6b8b1508fa';
const dec=m=>m.startsWith('z:')?zlib.gunzipSync(Buffer.from(m.slice(2),'base64')).toString():m;
const tx=await (await fetch(NT+'/json?poll=1&since=all')).text();
let best=null,raw=null,t=0;
for(const l of tx.split('\n')){if(!l)continue;const m=JSON.parse(l);if(m.event!=='message')continue;try{const o=JSON.parse(dec(m.message));if(o.v&&o.s&&(!best||o.v>=best.v)){best=o;raw=m.message;t=m.time}}catch(e){}}
const file='state.json';const cur=JSON.parse(fs.readFileSync(file,'utf8'));
if(!best){await fetch(NT,{method:'POST',body:JSON.stringify(cur)});console.log('republished backup');}
else{ if(Date.now()/1000-t>4*3600){await fetch(NT,{method:'POST',body:raw});console.log('refreshed');}
 if(best.v>cur.v){fs.writeFileSync(file,JSON.stringify(best));console.log('backup updated');}}
