(function(){"use strict";
var lang=document.documentElement.lang==="es"?"es":"en";
var T={en:{pack:"Pack of",mock:"500 mL bottles · illustrative mockup"},es:{pack:"Paquete de",mock:"botellas de 500 mL · maqueta ilustrativa"}}[lang];
// theme
var saved=localStorage.getItem("bbw-theme")||"auto";document.documentElement.dataset.theme=saved;
var tb=document.getElementById("themeBtn");
function themeLabel(){if(tb)tb.textContent=saved==="auto"?"◐":saved==="dark"?"☾":"☀";if(tb)tb.setAttribute("aria-label",(lang==="es"?"Tema: ":"Theme: ")+saved)}
themeLabel();
if(tb)tb.onclick=function(){saved=saved==="auto"?"light":saved==="light"?"dark":"auto";localStorage.setItem("bbw-theme",saved);document.documentElement.dataset.theme=saved;themeLabel()};
// menu
var mb=document.getElementById("menuBtn"),nav=document.getElementById("mainNav");
if(mb)mb.onclick=function(){var o=nav.classList.toggle("open");mb.setAttribute("aria-expanded",o)};
// sliders
document.querySelectorAll("[data-slider]").forEach(function(root){
 var slides=root.querySelectorAll(".slide,img.slideImg"),dots=root.querySelectorAll(".dots button"),i=0,timer;
 function show(n){i=(n+slides.length)%slides.length;slides.forEach(function(s,k){s.classList.toggle("on",k===i)});dots.forEach(function(d,k){d.setAttribute("aria-current",k===i?"true":"false")})}
 function auto(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;timer=setInterval(function(){show(i+1)},5000)}
 function stop(){clearInterval(timer)}
 dots.forEach(function(d,k){d.onclick=function(){stop();show(k);auto()}});
 root.addEventListener("pointerenter",stop);root.addEventListener("pointerleave",auto);root.addEventListener("focusin",stop);
 show(0);auto();
});
// pack selector
document.querySelectorAll("[data-pack]").forEach(function(box){
 var img=box.querySelector("img.packImg"),cap=box.querySelector(".packCap");
 box.querySelectorAll(".chip").forEach(function(ch){ch.onclick=function(){
  box.querySelectorAll(".chip").forEach(function(c){c.setAttribute("aria-pressed","false")});ch.setAttribute("aria-pressed","true");
  img.src="/assets/img/pack-"+ch.dataset.n+"-500ml-your-brand-bottled-water-mockup.webp?v=10";
  img.alt=T.pack+" "+ch.dataset.n+" — "+T.mock;cap.textContent=T.pack+" "+ch.dataset.n+" · "+T.mock;
  try{localStorage.setItem("bbw-pack",ch.dataset.n)}catch(e){}
 }});
});
// counties
var COUNTIES=["Alachua","Baker","Bay","Bradford","Brevard","Broward","Calhoun","Charlotte","Citrus","Clay","Collier","Columbia","DeSoto","Dixie","Duval","Escambia","Flagler","Franklin","Gadsden","Gilchrist","Glades","Gulf","Hamilton","Hardee","Hendry","Hernando","Highlands","Hillsborough","Holmes","Indian River","Jackson","Jefferson","Lafayette","Lake","Lee","Leon","Levy","Liberty","Madison","Manatee","Marion","Martin","Miami-Dade","Monroe","Nassau","Okaloosa","Okeechobee","Orange","Osceola","Palm Beach","Pasco","Pinellas","Polk","Putnam","St. Johns","St. Lucie","Santa Rosa","Sarasota","Seminole","Sumter","Suwannee","Taylor","Union","Volusia","Wakulla","Walton","Washington"];
document.querySelectorAll("select.county").forEach(function(s){COUNTIES.forEach(function(c){var o=document.createElement("option");o.textContent=c;o.value=c;s.appendChild(o)})});
// studio — canvas photo composite (Space original geometry, scaled to generated assets)
var st=document.getElementById("studio");
if(st){
 var cv=document.getElementById("bottleCanvas"),ctx=cv.getContext("2d");
 var brand=document.getElementById("brandName"),lc=document.getElementById("labelColor"),hex=document.getElementById("labelHex");
 var type="ribbed",cap="#1355a1",capName="Blue",logoData="",logoIm=null,savedId="";
 var LABEL={x:20,y:460,w:530,h:370},CAP={x:166,y:8,w:238,h:164},W=570,H=1700;
 var assets={};
 function okIm(im){return im&&im.complete&&im.naturalWidth>0}
 function loadAssets(t,cb){if(assets[t])return cb(assets[t]);
  var names=["bottle-photo","label-shading","cap-shading"],out={},n=0,done=false;
  function finish(){if(done)return;done=true;assets[t]=out;cb(out)}
  setTimeout(finish,5000);
  names.forEach(function(k){var im=new Image();
   im.onload=function(){out[k]=im;if(++n===3)finish()};
   im.onerror=function(){out[k]=null;if(++n===3)finish()};
   im.src="/assets/img/studio-"+t+"-500ml-"+k+".webp?v=7"});}
 function lum(hexv){var c=[1,3,5].map(function(i){return parseInt(hexv.substr(i,2),16)/255});
  c=c.map(function(v){return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});
  return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]}
 function inkFor(bg){var L=lum(bg),cw=1.05/(L+0.05),cd=(L+0.05)/(lum("#0a1628")+0.05);
  return cw>=cd?{ink:"#ffffff",ratio:cw}:{ink:"#0a1628",ratio:cd}}
 function labelPath(x){var r=LABEL;x.beginPath();x.moveTo(r.x,r.y+8);
  x.quadraticCurveTo(r.x+r.w/2,r.y-8,r.x+r.w,r.y+8);x.lineTo(r.x+r.w,r.y+r.h-8);
  x.quadraticCurveTo(r.x+r.w/2,r.y+r.h+8,r.x,r.y+r.h-8);x.closePath()}
 function drawTo(x,scale){
  var a=assets[type];if(!a)return;
  x.save();x.scale(scale,scale);x.clearRect(0,0,W,H);
  var ph=a["bottle-photo"];if(okIm(ph))x.drawImage(ph,0,0,W,H);
  // cap tint clipped to cap rect, shading overlay preserves ridges
  var capLayer=document.createElement("canvas");capLayer.width=W;capLayer.height=H;
  var cx2=capLayer.getContext("2d");cx2.beginPath();cx2.rect(CAP.x-14,CAP.y-14,CAP.w+28,CAP.h+28);cx2.clip();
  if(okIm(ph))cx2.drawImage(ph,0,0,W,H);cx2.globalCompositeOperation="source-in";cx2.fillStyle=cap;cx2.fillRect(0,0,W,H);
  x.save();x.beginPath();x.rect(CAP.x-14,CAP.y-14,CAP.w+28,CAP.h+28);x.clip();
  cx2.globalCompositeOperation="source-atop";cx2.globalAlpha=.22;if(okIm(a["cap-shading"]))cx2.drawImage(a["cap-shading"],0,0,W,H);
  x.globalAlpha=.95;x.drawImage(capLayer,0,0);
  x.restore();x.globalAlpha=1;x.globalCompositeOperation="source-over";
  // label base
  x.save();labelPath(x);x.clip();x.globalAlpha=1;x.globalCompositeOperation="source-over";x.fillStyle=lc.value;x.fillRect(LABEL.x-4,LABEL.y-12,LABEL.w+8,LABEL.h+24);x.fillStyle=lc.value;x.fillRect(LABEL.x-4,LABEL.y-12,LABEL.w+8,LABEL.h+24);
  x.globalCompositeOperation="overlay";x.globalAlpha=.55;if(okIm(a["label-shading"]))x.drawImage(a["label-shading"],0,0,W,H);
  x.globalAlpha=1;x.globalCompositeOperation="source-over";
  var ink=inkFor(lc.value).ink,cx=W/2,name=(brand.value||"").trim().toUpperCase()||"YOUR BRAND";
  x.fillStyle=ink;x.strokeStyle=ink;x.textAlign="center";x.textBaseline="alphabetic";
  var nameY=logoIm?648:602;
  if(logoIm){var s=Math.min(250/logoIm.width,78/logoIm.height),lw=logoIm.width*s,lh=logoIm.height*s;
   x.drawImage(logoIm,cx-lw/2,498+(78-lh)/2,lw,lh)}
  function fit(text,start){var size=start;x.font="800 "+size+"px Inter,system-ui,sans-serif";
   while(size>26&&x.measureText(text).width*0.84>LABEL.w*0.88){size-=4;x.font="800 "+size+"px Inter,system-ui,sans-serif"}return size}
  function drawName(text,y,size){x.save();x.translate(cx,y);x.scale(0.84,1);x.font="800 "+size+"px Inter,system-ui,sans-serif";x.fillText(text,0,0);x.restore()}
  var size=fit(name,logoIm?74:98);
  if(size<54&&name.indexOf(" ")>0){var words=name.split(/\s+/),mid=Math.ceil(words.length/2),
    l1=words.slice(0,mid).join(" "),l2=words.slice(mid).join(" ");
    size=Math.min(fit(l1,logoIm?66:80),fit(l2,logoIm?66:80));
    drawName(l1,nameY-0.55*size,size);drawName(l2,nameY+0.62*size,size);
  }else drawName(name,nameY,size);
  if(!logoIm){x.save();x.globalAlpha=.9;x.lineWidth=5;x.lineCap="round";x.beginPath();
   x.moveTo(cx-78,642);x.quadraticCurveTo(cx-38,622,cx+2,642);x.quadraticCurveTo(cx+42,662,cx+82,640);x.stroke();
   x.beginPath();x.moveTo(cx-52,662);x.quadraticCurveTo(cx-16,646,cx+22,662);x.stroke();
   x.beginPath();x.arc(cx+52,626,6,0,7);x.fill();x.restore()}
  try{x.letterSpacing="5px"}catch(e){}
  x.font="600 33px Inter,system-ui,sans-serif";
  x.fillText(lang==="es"?"AGUA PURIFICADA":"PURIFIED WATER",cx,logoIm?712:716);
  try{x.letterSpacing="0px"}catch(e){}
  x.save();x.globalAlpha=.92;x.font="700 29px Inter,system-ui,sans-serif";
  x.fillText("500 mL · 16.9 fl oz",cx,756);x.restore();
  // gloss
  var g=x.createLinearGradient(LABEL.x,0,LABEL.x+LABEL.w,0);
  g.addColorStop(0,"rgba(0,0,0,.26)");g.addColorStop(.16,"rgba(0,0,0,0)");
  g.addColorStop(.38,"rgba(255,255,255,.16)");g.addColorStop(.58,"rgba(255,255,255,0)");
  g.addColorStop(1,"rgba(0,0,0,.28)");x.fillStyle=g;x.fillRect(LABEL.x,LABEL.y-12,LABEL.w,LABEL.h+24);
  x.restore();x.restore();
 }
 function render(){loadAssets(type,function(){try{drawTo(ctx,1);
   var fb=document.getElementById("bottleFallback");
   if(fb){fb.src="/assets/img/studio-"+type+"-500ml-bottle-photo.jpg";
    if(okIm(assets[type]["bottle-photo"])){cv.hidden=false;fb.hidden=true}
    else{cv.hidden=true;fb.hidden=false}}
  }catch(e){var fb2=document.getElementById("bottleFallback");if(fb2){cv.hidden=true;fb2.hidden=false}}
   var r=inkFor(lc.value),pill=document.getElementById("contrastPill");
   pill.textContent=(r.ratio>=4.5?"✓ ":"⚠ ")+(lang==="es"?"Contraste de etiqueta ":"Label contrast ")+r.ratio.toFixed(1)+":1";
   pill.classList.toggle("bad",r.ratio<4.5);
   document.getElementById("contrastWarn").hidden=r.ratio>=7;
   cv.setAttribute("aria-label",(brand.value||"YOUR BRAND")+" 500 mL "+(type==="bullet"?"Bullet":(lang==="es"?"con estrías":"Ribbed"))+(lang==="es"?" maqueta de botella":" bottle mockup"));
  })}
 function edited(){savedId="";render()}
 brand.addEventListener("input",edited);
 lc.addEventListener("input",function(){hex.value=lc.value.toUpperCase();edited()});
 hex.addEventListener("input",function(){var v=hex.value.trim();
  if(/^#[0-9a-fA-F]{6}$/.test(v)){lc.value=v;document.getElementById("labelErr").textContent="";edited()}});
 hex.addEventListener("blur",function(){if(!/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())){
  document.getElementById("labelErr").textContent=lang==="es"?"Use un código hexadecimal como #16B8C9.":"Use a hex code like #16B8C9.";
  hex.value=lc.value.toUpperCase()}});
 st.querySelectorAll(".labelSw").forEach(function(b){b.onclick=function(){lc.value=b.dataset.label;hex.value=lc.value.toUpperCase();edited()}});
 st.querySelectorAll("[data-cap]").forEach(function(b){b.onclick=function(){cap=b.dataset.cap;capName=b.dataset.capName;
  st.querySelectorAll("[data-cap]").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});edited()}});
 st.querySelectorAll("[data-bottle]").forEach(function(b){b.onclick=function(){type=b.dataset.bottle;
  st.querySelectorAll("[data-bottle]").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});edited()}});
 st.querySelectorAll("[data-proof]").forEach(function(b){b.onclick=function(){
  document.getElementById("proofStage").classList.toggle("proofDark",b.dataset.proof==="dark");
  st.querySelectorAll("[data-proof]").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")})}});
 var logoErr=document.getElementById("logoErr");
 document.getElementById("logoFile").addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;
  function fail(m){logoErr.textContent=m;e.target.value=""}
  if(!document.getElementById("logoRights").checked)return fail(lang==="es"?"Confirme arriba que tiene derecho a usar este logo y luego elija el archivo de nuevo.":"Confirm above that you have the right to use this logo, then choose the file again.");
  if(!/image\/(png|jpeg|webp)$/.test(f.type))return fail(lang==="es"?"El logo debe ser PNG, JPEG o WebP. No se aceptan SVG ni HTML.":"Logo must be PNG, JPEG or WebP. SVG and HTML files are not accepted.");
  if(f.size>200000)return fail(lang==="es"?"El logo es demasiado grande. Use una imagen de 200,000 bytes o menos.":"Logo is too large. Use an image of 200,000 bytes or less.");
  var r=new FileReader();r.onload=function(){var im=new Image();
   im.onload=function(){logoData=r.result;logoIm=im;logoErr.textContent="";
    document.getElementById("removeLogo").hidden=false;edited()};
   im.onerror=function(){fail(lang==="es"?"No se pudo leer ese logo.":"That logo could not be read.")};
   im.src=r.result};r.readAsDataURL(f)});
 document.getElementById("removeLogo").onclick=function(){logoData="";logoIm=null;
  document.getElementById("logoFile").value="";this.hidden=true;edited()};
 function design(){return{name:brand.value.trim(),color:lc.value,cap:cap,capName:capName,shape:type,logo:logoData,lang:lang}}
 function saveDesign(){var d=design();if(!d.name){document.getElementById("studioMsg").textContent=lang==="es"?"Primero dé un nombre a su marca.":"Give your brand a name first.";brand.focus();return null}
  var list=[];try{list=JSON.parse(localStorage.getItem("bbw-designs")||"[]")}catch(e){}
  d.id="d"+Date.now();list.unshift(d);list=list.slice(0,12);
  try{localStorage.setItem("bbw-designs",JSON.stringify(list));localStorage.setItem("bbw-design",JSON.stringify(d))}catch(e){}
  savedId=d.id;renderSaved();return d}
 document.getElementById("studioForm").addEventListener("submit",function(e){e.preventDefault();
  if(saveDesign())document.getElementById("studioMsg").textContent=lang==="es"?"Diseño guardado en este navegador.":"Design saved in this browser."});
 document.getElementById("sendQuote").addEventListener("click",function(e){
  var d=saveDesign();if(!d){e.preventDefault();return}
  try{localStorage.setItem("bbw-attached-design",JSON.stringify(d))}catch(err){}
  this.href=(lang==="es"?"/es/quote/":"/quote/")+"?type="+encodeURIComponent(lang==="es"?"Marca privada":"Private label")+"&bottle="+type+"&design="+encodeURIComponent(d.name)});
 document.getElementById("downloadMock").onclick=function(){
  loadAssets(type,function(){var bw=760,bh=Math.round(H*bw/W),c=document.createElement("canvas");
   c.width=bw;c.height=bh+170;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
   var tmp=document.createElement("canvas");tmp.width=W;tmp.height=H;drawTo(tmp.getContext("2d"),1);
   x.drawImage(tmp,0,0,bw,bh);x.textAlign="center";x.fillStyle="#43566b";
   x.font="500 25px Inter,system-ui,sans-serif";
   x.fillText((lang==="es"?"Etiqueta ":"Label ")+lc.value.toUpperCase()+" · "+(lang==="es"?"tapa ":"cap ")+cap.toUpperCase()+" · "+(type==="bullet"?"Bullet":(lang==="es"?"Con estrías":"Ribbed"))+(lang==="es"?" (vista previa realista) · disponibilidad por confirmar":" (realistic preview) · availability to confirm"),bw/2,c.height-92,720);
   x.font="600 27px Inter,system-ui,sans-serif";
   x.fillText(lang==="es"?"Maqueta ilustrativa — no arte de producción":"Illustrative mockup only — not production artwork",bw/2,c.height-44);
   var slug=(brand.value||"brand").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"brand";
   var a=document.createElement("a");a.download="buybottlewater-mockup-"+slug+".png";a.href=c.toDataURL("image/png");a.click();
   document.getElementById("studioMsg").textContent=lang==="es"?"Maqueta ilustrativa descargada.":"Illustrative mockup downloaded."})};
 function renderSaved(){var list=[];try{list=JSON.parse(localStorage.getItem("bbw-designs")||"[]")}catch(e){}
  var sec=document.getElementById("savedDesigns"),grid=document.getElementById("savedGrid");
  sec.hidden=!list.length;grid.innerHTML="";
  list.forEach(function(d){var card=document.createElement("div");card.className="card";
   card.innerHTML="<b></b><p class=note></p>";card.querySelector("b").textContent=d.name;
   card.querySelector("p").textContent=(d.color||"").toUpperCase()+" · "+(d.shape==="bullet"?"Bullet":(lang==="es"?"Con estrías":"Ribbed"));
   var btn=document.createElement("button");btn.type="button";btn.className="btn ghost small";
   btn.textContent=lang==="es"?"Usar este diseño":"Use this design";
   btn.onclick=function(){brand.value=d.name;lc.value=d.color||"#0b6fae";hex.value=lc.value.toUpperCase();
    type=d.shape==="bullet"?"bullet":"ribbed";
    var caps={"#ffffff":"White","#1355a1":"Blue","#c1272d":"Red","#e75480":"Pink"};
    cap=caps[(d.cap||"").toLowerCase()]?d.cap.toLowerCase():"#1355a1";capName=caps[cap];
    st.querySelectorAll("[data-bottle]").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.bottle===type?"true":"false")});
    st.querySelectorAll("[data-cap]").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.cap===cap?"true":"false")});
    logoData=d.logo||"";logoIm=null;
    if(logoData){var im=new Image();im.onload=function(){logoIm=im;render()};im.src=logoData;
     document.getElementById("removeLogo").hidden=false}
    savedId="";render();window.scrollTo({top:0,behavior:"smooth"})};
   card.appendChild(btn);grid.appendChild(card)})}
 renderSaved();render();
}
// calculator
var calc=document.getElementById("calc");
if(calc){
 var ids=["volume","pack","casesPallet","palletsTruck","priceRibbed","priceBullet","freight"];
 var q=new URLSearchParams(location.search);
 ids.forEach(function(id){var el=document.getElementById(id);if(el&&q.get(id))el.value=q.get(id)});
 var ctype=q.get("type")==="bullet"?"bullet":"ribbed";
 function setType(t){ctype=t;calc.querySelectorAll("[data-ctype]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.ctype===t?"true":"false")});run()}
 calc.querySelectorAll("[data-ctype]").forEach(function(b){b.onclick=function(){setType(b.dataset.ctype)}});
 function num(id){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?0:v}
 function run(){var vol=Math.min(num("volume"),5000000),pack=num("pack")||24,cp=num("casesPallet"),pt=num("palletsTruck");
  var price=ctype==="bullet"?num("priceBullet"):num("priceRibbed"),fr=num("freight");
  var cases=pack?Math.ceil(vol/pack):0,pallets=cp?Math.ceil(cases/cp):0,ftl=(cp&&pt)?Math.ceil(cases/(cp*pt)):0;
  var order=cases*pack,cost=order*price,landed=cost+fr*ftl;
  var L=lang==="es"?["Cajas","Palés","Camiones completos (FTL)","Botellas en la orden","Costo estimado","Total con flete ingresado"]:["Cases","Pallets","Full truckloads (FTL)","Bottles ordered","Estimated product cost","Landed with entered freight"];
  document.getElementById("calcOut").innerHTML=L.map(function(l,i){var v=[cases,pallets,ftl,order,"$"+cost.toLocaleString(undefined,{maximumFractionDigits:2}),"$"+landed.toLocaleString(undefined,{maximumFractionDigits:2})][i];
   return "<p>"+l+": <b>"+(typeof v==="number"?v.toLocaleString():v)+"</b></p>"}).join("")+
   "<p class=note>"+(lang==="es"?"Estimación con sus supuestos ingresados (":"Estimate from your entered assumptions (")+(ctype==="bullet"?"Bullet":"Ribbed")+(lang==="es"?"). No es una cotización.":"). Not a quote.")+"</p>";
  var p=new URLSearchParams();ids.forEach(function(id){var v=document.getElementById(id).value;if(v)p.set(id,v)});p.set("type",ctype);
  history.replaceState(null,"","?"+p.toString());
  var ql=document.getElementById("calcToQuote");if(ql)ql.href=(lang==="es"?"/es/quote/":"/quote/")+"?pack="+pack+"&volume="+vol+"&type="+ctype;}
 ids.forEach(function(id){document.getElementById(id).addEventListener("input",run)});setType(ctype);
}
// quote form
var qf=document.getElementById("quoteForm");
if(qf){
 var qp=new URLSearchParams(location.search);
 ["pack","volume"].forEach(function(k){var el=document.getElementById("q-"+k);if(el&&qp.get(k))el.value=qp.get(k)});
 var bt=document.getElementById("q-bottle");if(bt&&qp.get("type"))bt.value=qp.get("type");
 qf.addEventListener("submit",function(e){e.preventDefault();
  if(document.getElementById("q-website").value)return;
  var data={};new FormData(qf).forEach(function(v,k){data[k]=v});
  if(/(\b\d{13,19}\b|password|pin)/i.test(JSON.stringify(data))){alert(lang==="es"?"No envíe números de tarjeta, PIN ni contraseñas.":"Never send card numbers, PINs or passwords.");return}
  var ref="BBW-"+Math.random().toString(36).slice(2,10).toUpperCase();data.reference=ref;data.lang=lang;data.page=location.href;
  var msg=document.getElementById("quoteMsg"),endpoint=window.BBW_QUOTE_ENDPOINT||"";
  function mailto(){var body=Object.keys(data).map(function(k){return k+": "+data[k]}).join("\n");
   location.href="mailto:domain@buybottlewater.com?subject="+encodeURIComponent("BuyBottleWater inquiry "+ref)+"&body="+encodeURIComponent(body);
   msg.textContent=(lang==="es"?"Referencia ":"Reference ")+ref+(lang==="es"?". Se abrió su correo para enviar la consulta a domain@buybottlewater.com — aún no se envió nada hasta que usted lo envíe.":". Your email app opened to send the inquiry to domain@buybottlewater.com — nothing is sent until you send it.");}
  if(!endpoint){mailto();return}
  msg.textContent=lang==="es"?"Enviando…":"Sending…";
  fetch(endpoint,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify(data)})
   .then(function(){msg.textContent=(lang==="es"?"Consulta recibida. Referencia ":"Inquiry received. Reference ")+ref+(lang==="es"?". Esto no es una cotización ni una orden.":". This is not a quote or an order.");qf.reset()})
   .catch(mailto);
 });
}

// partner form (bottling / shipping companies)
var pf=document.getElementById("partnerForm");
if(pf){
 var typeSel=document.getElementById("p-type");
 function togglePartner(){var t=typeSel.value;
  var b=document.getElementById("partnerBottling"),sh=document.getElementById("partnerShipping");
  if(b)b.hidden=(t==="shipping"); if(sh)sh.hidden=(t==="bottling");}
 typeSel.addEventListener("change",togglePartner);togglePartner();
 pf.addEventListener("submit",function(e){e.preventDefault();
  if(document.getElementById("p-website2").value)return;
  var data={formType:"partner"};new FormData(pf).forEach(function(v,k){if(v)data[k]=v});
  if(/(\d{13,19}|password|pin|secret|api[_ -]?key)/i.test(JSON.stringify(data))){alert(lang==="es"?"No envíe números de tarjeta, PIN, contraseñas ni claves secretas.":"Never send card numbers, PINs, passwords or secret keys.");return}
  var ref="BBW-P-"+Math.random().toString(36).slice(2,10).toUpperCase();data.reference=ref;data.lang=lang;data.page=location.href;
  var msg=document.getElementById("partnerMsg"),endpoint=window.BBW_QUOTE_ENDPOINT||"";
  function mailto(){var body=Object.keys(data).map(function(k){return k+": "+data[k]}).join("\n");
   location.href="mailto:domain@buybottlewater.com?subject="+encodeURIComponent("BuyBottleWater partner inquiry "+ref)+"&body="+encodeURIComponent(body);
   msg.textContent=(lang==="es"?"Referencia ":"Reference ")+ref+(lang==="es"?". Se abrió su correo para enviar la información a domain@buybottlewater.com — aún no se envió nada hasta que usted lo envíe.":". Your email app opened to send this to domain@buybottlewater.com — nothing is sent until you send it.");}
  if(!endpoint){mailto();return}
  msg.textContent=lang==="es"?"Enviando…":"Sending…";
  fetch(endpoint,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify(data)})
   .then(function(){msg.textContent=(lang==="es"?"Información recibida. Referencia ":"Partner information received. Reference ")+ref+(lang==="es"?". Esto no es un acuerdo ni una orden; verificaremos los datos antes de cualquier compromiso.":". This is not an agreement or an order; details will be verified before any commitment.");pf.reset();togglePartner()})
   .catch(mailto);
 });
}
})();
