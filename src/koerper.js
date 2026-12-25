/* Rechnen ohne Oberfläche: Schlafanalyse, Fitness-Wert und Anpassung des Kalorienziels. Getestet in tests/koerper_test.js */
const KOERPER=(()=>{
 const mw=L=>L.length?L.reduce((a,x)=>a+x,0)/L.length:0,klemm=(x,a,b)=>Math.max(a,Math.min(b,x));
 /* L = Nächte {m, wach, von, bis, …}; von und bis in Minuten ab Mitternacht des Aufwachtags. abw = mittlere Abweichung der Schlafmitte */
 function schlaf(L){const Z=L.filter(x=>x.von!=null),mi=Z.map(x=>(x.von+x.bis)/2),m=mw(mi);
  return{n:L.length,m:mw(L.map(x=>x.m)),wach:mw(L.map(x=>x.wach)),sieben:L.filter(x=>x.m>=420).length,von:Z.length?mw(Z.map(x=>x.von)):null,bis:Z.length?mw(Z.map(x=>x.bis)):null,abw:Z.length>=3?mw(mi.map(x=>Math.abs(x-m))):null,
   anteil:k=>{const P=L.filter(x=>x.tief||x.rem);return P.length?mw(P.map(x=>x[k]/x.m*100)):0}}}
 /* Fitness-Wert 0 bis 100 aus bis zu vier Teilen. Fehlende Teile fallen weg, statt als schlecht zu zählen.
    o = {st: Schritte je Tag, sw: Wochenziel, einh: [geschafft, Ziel] oder null, sl: Nächte, rp: Ruhepuls zuletzt, rpAlt: Ruhepuls davor} */
 const GEW={schritte:35,einheiten:25,schlaf:25,puls:15};
 function fit(o){const T={};
  if(o.st.length>=3)T.schritte=klemm(mw(o.st)*7/o.sw,0,1)*100;
  if(o.einh&&o.einh[1])T.einheiten=klemm(o.einh[0]/o.einh[1],0,1)*100;
  if(o.sl.length>=3){const s=schlaf(o.sl),d=mw(o.sl.map(x=>klemm((x.m-240)/180,0,1)));T.schlaf=100*(s.abw==null?d:.7*d+.3*klemm(1-(s.abw-30)/90,0,1))}
  if(o.rp.length>=3&&o.rpAlt.length>=5)T.puls=klemm(70+10*(mw(o.rpAlt)-mw(o.rp)),0,100);
  const K=Object.keys(T);if(K.length<2||T.schritte==null&&T.einheiten==null)return{wert:null,teile:T};
  return{wert:Math.round(K.reduce((s,k)=>s+T[k]*GEW[k],0)/K.reduce((s,k)=>s+GEW[k],0)),teile:T}}
 /* Gewichtsverlauf in kg pro Woche (Ausgleichsgerade); braucht 4 Werte über mindestens 18 Tage. P = [[Tag als Zahl, kg]] */
 function trend(P){if(P.length<4||P.at(-1)[0]-P[0][0]<18)return null;const x=mw(P.map(p=>p[0])),y=mw(P.map(p=>p[1]));return 7*P.reduce((s,p)=>s+(p[0]-x)*(p[1]-y),0)/P.reduce((s,p)=>s+(p[0]-x)**2,0)}
 /* Änderung in 100er-Schritten oder 0. o = {P, plan: kg pro Woche, summe: bisherige Anpassung, protokoll: Essen wird eingetragen und liegt nah am Ziel,
    platz: kcal bis zur Untergrenze} */
 function schritt(o){const t=trend(o.P);if(t==null)return 0;const ab=-t;
  if(ab>Math.max(.6,o.plan*1.8))return o.summe<300?100:0;
  if(ab<o.plan*.4&&o.protokoll&&o.platz>=100)return o.summe>-200?-100:0;return 0}
 /* Ist das Abnehmziel realistisch? o = {h: cm, w: jetzt, z: Ziel, tage, max: kg pro Woche}. art: ok, leicht (Zielgewicht zu niedrig für die Größe, Grenze BMI 20)
    oder schnell; dazu Vorschläge: zMin = kleinstes sinnvolles Ziel, tage2 = nötige Tage, zBis = bis zum Datum erreichbar */
 function abnehmen(o){const rest=Math.max(0,o.w-o.z),zMin=Math.ceil(20*(o.h/100)**2*2)/2;if(rest>0&&o.z<20*(o.h/100)**2)return{art:"leicht",zMin:Math.min(o.w,zMin)};
  const rt=rest/Math.max(1,o.tage)*7;if(rt<=o.max+1e-9)return{art:"ok",rt};return{art:"schnell",rt,tage2:Math.ceil(rest/o.max*7),zBis:o.w-Math.floor(o.max*Math.max(0,o.tage)/7*2)/2}}
 return{schlaf,fit,trend,schritt,abnehmen,GEW,mw}})();
