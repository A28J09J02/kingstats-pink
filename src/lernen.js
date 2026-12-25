/* Wochenplan aus den Startfragen und Vorschläge aus den letzten vier Wochen. Ohne Oberfläche, getestet in tests/lernen_test.js.
   Arten: walk, gym, swim, rad, matte, yoga, frei; Wochentage 0 = Montag bis 6 = Sonntag */
const LERNEN=(()=>{
 const REIHE=["gym","swim","rad","yoga","matte"],MAX={gym:2,swim:3};
 /* tage = Wochentage mit Zeit, gern = Arten. Ein Tag pro Woche bleibt immer frei. Spazieren ist die Basis, der Rest kommt je einmal dazu. */
 function plan(tage,gern){let D=[...new Set(tage)].sort();if(!D.length)D=[0,2,5];if(D.length>6)D=D.filter(x=>x!==6);const W=Array(7).fill("frei"),A=REIHE.filter(x=>gern.includes(x)),geh=!A.length||gern.includes("walk"),n=D.length;
  if(geh){D.forEach(d=>{W[d]="walk"});const P=[1,3,5].filter(i=>i<n);if(n===1)P.push(0);A.slice(0,P.length).forEach((a,i)=>{W[D[P[i]]]=a});return W}
  const Z={};D.forEach((d,i)=>{let a=null;for(let k=0;k<A.length&&!a;k++){const x=A[(i+k)%A.length];if((Z[x]||0)<(MAX[x]||7))a=x}a=a||"walk";Z[a]=(Z[a]||0)+1;W[d]=a});return W}
 /* L = die letzten 28 Tage {i, a: geplante Art, t: gemachte Art oder "", n: nur spaziert}, W = Plan, still(k) = Vorschlag k ruht noch.
    Ergebnis: {k, a, i, neu: Plan, x: Zieltag} oder null */
 function vorschlag(L,W,still=()=>false){if(L.length<28)return null;const ok=d=>d.t===d.a||d.a==="walk"&&d.n,tausch=(i,x)=>{const N=[...W];[N[i],N[x]]=[N[x],N[i]];return N},gut=i=>L.filter(d=>d.i===i&&ok(d)).length;
  for(const a of REIHE){const n=L.filter(d=>d.a===a).length;if(n>=4&&!L.some(d=>d.t===a)&&!still("weg-"+a))return{k:"weg-"+a,a,neu:W.map(x=>x===a?"walk":x)}}
  for(let i=0;i<7;i++){const a=W[i];if(a==="frei"||gut(i)>1)continue;const k=a+"-"+i;if(still(k))continue;
   const wo=[0,1,2,3,4,5,6].filter(x=>x!==i&&W[x]!==a).map(x=>[x,L.filter(d=>d.i===x&&(d.t===a||a==="walk"&&d.a==="frei"&&d.n)).length]).sort((p,q)=>q[1]-p[1])[0];
   if(wo&&wo[1]>=2)return{k,a,i,x:wo[0],neu:tausch(i,wo[0])};
   const w=a==="walk"?-1:[0,1,2,3,4,5,6].find(x=>W[x]==="walk"&&gut(x)>=3);if(w>=0)return{k,a,i,x:w,neu:tausch(i,w)};
   if(W.filter(x=>x!=="frei").length>3)return{k,a,i,neu:W.map((y,j)=>j===i?"frei":y)}}
  return null}
 /* übliche Uhrzeit (Minuten) aus mindestens 4 Einheiten: der mittlere Wert */
 const zeit=U=>U.length<4?null:[...U].sort((a,b)=>a-b)[Math.floor(U.length/2)];
 return{plan,vorschlag,zeit}})();
