/* Aufruf: node tests/koerper_test.js */
const A=require("assert"),fs=require("fs"),K=new Function(fs.readFileSync(__dirname+"/../src/koerper.js","utf8")+";return KOERPER")();
const n=(m,von,o={})=>({m,wach:10,von,bis:von+m+10,tief:60,rem:90,kern:m-150,...o});
/* Schlaf */
let s=K.schlaf([n(420,0),n(420,0),n(420,60),n(420,60)]);A.equal(s.sieben,4);A.equal(s.abw,30);A.equal(s.von,30);A.equal(K.schlaf([n(400,-30)]).abw,null);
/* Fitness-Wert: volle Punkte, fehlende Teile zählen nicht als schlecht, Schlaf allein reicht nicht */
const o={st:Array(7).fill(9000),sw:60000,einh:[4,4],sl:Array(7).fill(n(440,0)),rp:[60,60,60],rpAlt:[63,63,63,63,63]};
A.equal(K.fit(o).wert,100);A.equal(K.fit({...o,rp:[]}).wert,100);A.equal(K.fit({...o,st:[],einh:null}).wert,null);A.equal(K.fit({...o,sl:[],rp:[],einh:null}).wert,null);
const w=K.fit({...o,st:Array(7).fill(4286),einh:[2,4]}).wert;A.ok(w>65&&w<75,w);
/* Kalorienziel: P in Tagen und kg */
const P=(r,t=[0,7,14,21])=>t.map(d=>[d,75+r*d/7]),q={plan:.29,summe:0,protokoll:true,platz:300};
A.ok(Math.abs(K.trend(P(-.3))+.3)<1e-9);A.equal(K.schritt({...q,P:P(-.3)}),0);A.equal(K.schritt({...q,P:P(0)}),-100);A.equal(K.schritt({...q,P:P(-.9)}),100);
A.equal(K.schritt({...q,P:P(0),protokoll:false}),0);A.equal(K.schritt({...q,P:P(0),platz:60}),0);A.equal(K.schritt({...q,P:P(0),summe:-200}),0);A.equal(K.schritt({...q,P:P(-.9),summe:300}),0);
A.equal(K.schritt({...q,P:P(0,[0,3,6,9])}),0);A.equal(K.schritt({...q,P:P(0,[0,10,20])}),0);/* Ziel prüfen; jeder Vorschlag muss selbst bestehen */
const z={h:168,w:75,z:69,tage:148,max:.45};A.equal(K.abnehmen(z).art,"ok");let v=K.abnehmen({...z,tage:42});A.equal(v.art,"schnell");A.equal(K.abnehmen({...z,tage:v.tage2}).art,"ok");A.equal(K.abnehmen({...z,tage:42,z:v.zBis}).art,"ok");v=K.abnehmen({...z,z:54});A.equal(v.art,"leicht");A.notEqual(K.abnehmen({...z,z:v.zMin}).art,"leicht");A.equal(K.abnehmen({...z,z:75}).rt,0);
console.log("Körper-Werte: ok");
