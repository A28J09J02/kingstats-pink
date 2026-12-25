/* Barcode über die Kamera: eingebauter Erkenner, sonst ZXing (lib/, wird erst hier geladen). scan(Video, Rahmen, Meldung, Treffer) → stopp() */
function scan(v,box,msg,cb){const me={on:true};let st=null;const aus=()=>{me.on=false;if(st)st.getTracks().forEach(t=>t.stop());st=null;v.srcObject=null},weg=()=>{if(document.hidden)aus()};document.addEventListener("visibilitychange",weg,{once:true});
 (async()=>{try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"environment",width:{ideal:1280},height:{ideal:720}}});if(!me.on)return aus();v.srcObject=st;await v.play();let dec;
  if("BarcodeDetector" in window){const bd=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});dec=async c=>{const r=await bd.detect(c);return r.length?r[0].rawValue:null}}
  else{if(!window.ZXing)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="lib/zxing.min.js";s.onload=ok;s.onerror=no;document.head.append(s)});
   const H=new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS,[ZXing.BarcodeFormat.EAN_13,ZXing.BarcodeFormat.EAN_8,ZXing.BarcodeFormat.UPC_A,ZXing.BarcodeFormat.UPC_E]],[ZXing.DecodeHintType.TRY_HARDER,true]]),rd=new ZXing.MultiFormatReader();rd.setHints(H);
   dec=async c=>{try{return rd.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(c)))).getText()}catch(e){return null}}}
  if(!me.on)return;msg("Barcode in den Rahmen halten, quer oder hochkant.");
  const cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true}),rv=document.createElement("canvas"),rx=rv.getContext("2d",{willReadFrequently:true});
  const tick=async()=>{if(!me.on)return;if(!box.isConnected)return aus();if(!v.videoWidth)return setTimeout(tick,120);
   /* nur den Bereich im Rahmen auswerten, das Video ist per object-fit:cover beschnitten */
   const a=v.getBoundingClientRect(),b=box.getBoundingClientRect(),vw=v.videoWidth,vh=v.videoHeight,k=Math.max(a.width/vw,a.height/vh),ox=(a.width-vw*k)/2,oy=(a.height-vh*k)/2,mx=b.width*.12,my=b.height*.15,
    sx=Math.max(0,(b.left-mx-a.left-ox)/k),sy=Math.max(0,(b.top-my-a.top-oy)/k),sw=Math.min(vw-sx,(b.width+2*mx)/k),sh=Math.min(vh-sy,(b.height+2*my)/k),sc=Math.min(1,800/Math.max(sw,sh));
   cv.width=Math.round(sw*sc);cv.height=Math.round(sh*sc);cx.drawImage(v,sx,sy,sw,sh,0,0,cv.width,cv.height);let c=null;try{c=await dec(cv)}catch(e){}
   if(!c){rv.width=cv.height;rv.height=cv.width;rx.setTransform(0,1,-1,0,rv.width,0);rx.drawImage(cv,0,0);rx.setTransform(1,0,0,1,0,0);try{c=await dec(rv)}catch(e){}}
   if(c&&me.on){aus();return cb(c)}setTimeout(tick,90)};tick()}
 catch(e){msg("Die Kamera ist nicht verfügbar. Du kannst die Nummer unten eintippen.")}})();return aus}
