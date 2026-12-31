const R=process.argv[2], tipo=process.argv[3]||'normal';

const T=await import(`../${R}/src/meta/tarjetas.js`),P=await import(`../${R}/src/meta/progreso.js`),{default:D}=await import(`../${R}/src/datos/index.js`),B=await import(`../${R}/tools/bot.mjs`),M=await import(`../${R}/src/motor/viaje.js`);
const p=P.nuevoPerfil();p.semilla=40504;T.migrar(p);
const ver=[2,3,4,6,8,11,15,20,30,40];
console.log(R,'viaje | velocidad media (casillas/s) por estrato | % del tiempo casi parado | hondura');
for(let i=1;i<=40;i++){
  const ab=D.MUNDOS.filter(m=>P.mundoAbierto(p,D,m.id));p.mundo=ab.at(-1).id;
  const cfg=P.configViaje(p,D,{semilla:1000+i});
  if(ver.includes(i)){
    const V=M.creaViaje(cfg),b=B.creaBot(tipo,i);const d={};let n=0;
    while(V.fase!=='fin'&&n++<36000){const x=V.J.x,y=V.J.y,e=V.J.estrato,j=V.fase==='juego';b(V);V.paso(M.PASO);if(!j)continue;const v=Math.hypot(V.J.x-x,V.J.y-y)/M.PASO;const q=d[e]||=[0,0,0];q[0]+=v;q[1]++;if(v<1.2)q[2]++;}
    console.log(String(i).padStart(2),p.mundo.padEnd(8),Object.entries(d).filter(([k,q])=>q[1]>40).map(([k,q])=>`z${+k+1} ${(q[0]/q[1]).toFixed(1)} (${Math.round(100*q[2]/q[1])}% parado, ${(q[1]/60).toFixed(0)}s)`).join(' · '),'|',Math.round(V.resumen().prof)+' m');
  }
  P.aplicaViaje(p,D,B.juega(cfg,tipo));
  for(;;){const c=T.tarjetas(p).filter(t=>t.estado==='comprable').sort((a,b)=>a.precio-b.precio)[0];if(!c||!T.comprar(p,c.id).ok)break;}
}
