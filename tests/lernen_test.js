/* Aufruf: node tests/lernen_test.js */
const A=require("assert"),fs=require("fs"),L=new Function(fs.readFileSync(__dirname+"/../src/lernen.js","utf8")+";return LERNEN")();
const p=(t,g)=>L.plan(t,g).join(" ");
A.equal(p([0,1,2,3,4,5],["walk","gym","swim"]),"walk gym walk swim walk walk frei");A.equal(p([0,1,2,3,4,5,6],["walk"]),"walk walk walk walk walk walk frei");A.equal(p([1,3,5],["walk","swim"]),"frei walk frei swim frei walk frei");
A.equal(p([2],["walk","rad"]),"frei frei rad frei frei frei frei");A.equal(p([0,2,4],["gym"]),"gym frei gym frei walk frei frei");A.equal(p([],[]),"walk frei walk frei frei walk frei");A.equal(p([0,2,4,5],["yoga","rad"]),"rad frei yoga frei rad yoga frei");
const W="walk gym walk swim walk walk frei".split(" "),wo=f=>Array.from({length:28},(_,n)=>{const i=n%7,a=W[i];return{i,a,t:"",n:false,...f(i,a,n)}}),alles=(i,a)=>({t:a==="frei"?"":a});
A.equal(L.vorschlag(wo(alles),W),null);A.equal(L.vorschlag(wo(alles).slice(1),W),null);
/* Studio nie gemacht: lieber spazieren; abgelehnt heißt Ruhe */
const nie=wo((i,a)=>({t:a==="gym"||a==="frei"?"":a}));let v=L.vorschlag(nie,W);A.equal(v.k,"weg-gym");A.equal(v.neu[1],"walk");A.notEqual(L.vorschlag(nie,W,k=>k==="weg-gym")?.k,"weg-gym");
/* Schwimmen klappt donnerstags nicht, aber sonntags */
v=L.vorschlag(wo((i,a,n)=>({t:i===3?"":i===6&&n>7?"swim":a==="frei"?"":a})),W);A.equal(v.k,"swim-3");A.equal(v.x,6);A.equal(v.neu.join(" "),"walk gym walk frei walk walk swim");
/* Montagsrunde klappt nie: Tag frei lassen; nur spaziert zählt als Runde */
v=L.vorschlag(wo((i,a)=>({t:i===0||a==="frei"?"":a})),W);A.equal(v.k,"walk-0");A.equal(v.neu[0],"frei");A.equal(L.vorschlag(wo((i,a)=>i===0?{n:true}:alles(i,a)),W),null);
A.equal(L.zeit([1000,1010,1020]),null);A.equal(L.zeit([1000,600,1010,1020]),1010);console.log("Lernen: ok");
