// Comprueba que una partida de una versión anterior carga en la nueva: node tools/compatibilidad.mjs <carpetaVieja> <carpetaNueva> <captura.png>
import http from 'node:http'; import {readFile} from 'node:fs/promises'; import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
let R=process.argv[2]+'/'; const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png'};
const s=http.createServer(async(q,r)=>{const u=q.url.split(/[?#]/)[0];try{const b=await readFile(R+(u==='/'?'index.html':u.slice(1)));r.writeHead(200,{'content-type':T[u.split('.').pop()]||'text/html','cache-control':'no-store'});r.end(b)}catch{r.writeHead(404);r.end()}});
await new Promise(o=>s.listen(0,o)); const U=`http://localhost:${s.address().port}/index.html#debug`;
const b=await chromium.launch(); const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
await c.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
const err=[]; const abre=async()=>{const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(U);await p.waitForFunction(()=>window.__tt);await p.waitForTimeout(700);return p};
const ver=p=>p.evaluate(()=>{const q=window.__tt.estado.perfil;return JSON.stringify({v:q.v??q.version,viajes:q.viajes,gemas:q.gemas,claves:Object.keys(q).length,resto:JSON.stringify(q).length})});
let p=await abre(); const cdp=await c.newCDPSession(p); const t=(k,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:k,touchPoints:k==='touchEnd'?[]:[{x,y,id:1}]});
for(let v=0;v<1;v++){await t('touchStart',195,600);for(let i=0;i<150;i++){await t('touchMove',195+Math.sin(i/9)*140,570);await p.waitForTimeout(60);const f=await p.evaluate(()=>window.__tt.estado.viaje?.fase);if(f==='mutacion'){await p.waitForTimeout(500);await p.locator('.carta').first().tap();await t('touchStart',195,600)}if(f==='fin')break}await t('touchEnd')}
await p.close(); p=await abre(); console.log('v1',await ver(p)); await p.close();
R=process.argv[3]+'/'; p=await abre(); console.log('v2',await ver(p)); await p.screenshot({path:process.argv[4]}); await p.close(); p=await abre(); console.log('v2 otra vez',await ver(p));
console.log('errores',err); await b.close(); s.close();
