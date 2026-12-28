/* node tests/wetter_test.js */
const A=require('assert'),W=require('../src/wetter.js');
const tag=(f={})=>{const h={};for(let i=0;i<24;i++)h[i]={T:8,A:7,pp:5,mm:0,code:2,g:20,...(typeof f==='function'?f(i):f)};return{h,auf:8.5,unter:16.5}};
const b=(f,min=40,rad=false,ab)=>W.best(tag(f),min,rad,ab);
A.equal(b().lv,0);A.ok(b().s>=9&&b().s<=15,'bei Tageslicht');A.equal(b({mm:.9,pp:90}).lv,2);A.equal(b({mm:.9,pp:90}).grund,'Regen');
A.equal(b(i=>i<=13||i>15?{mm:1,pp:90}:{}).s,13,'trockenes Fenster');A.equal(b({pp:55}).lv,1);A.equal(b({T:0,A:-3,mm:.2}).grund,'Glätte');A.equal(b({T:0,A:-3}).lv,0,'trockene Kälte ist in Ordnung');A.equal(b({A:-9}).lv,2);A.equal(b({g:70}).lv,2);
A.equal(b({},30,true).grund,'Kälte');A.equal(b({T:15,A:15},30,true).lv,0);A.equal(b({T:15,A:15,pp:60},30,true).lv,2);A.equal(b({},40,false,22),null);A.equal(W.best(null,40),null);
const D=W.lesen({hourly:{time:['2026-12-29T08:00'],temperature_2m:[3],apparent_temperature:[1],precipitation_probability:[null],precipitation:[0],weather_code:[1],wind_gusts_10m:[9]},daily:{time:['2026-12-29'],sunrise:['2026-12-29T08:30'],sunset:['2026-12-29T16:15']}});
A.deepEqual(D['2026-12-29'],{h:{8:{T:3,A:1,pp:0,mm:0,code:1,g:9}},auf:8.5,unter:16.25});A.match(W.url({lat:1,lon:2}),/latitude=1&longitude=2/);console.log('Wetter: ok');
