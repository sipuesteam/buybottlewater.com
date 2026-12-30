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
  img.src="/assets/img/pack-"+ch.dataset.n+"-500ml-your-brand-bottled-water-mockup.jpg";
  img.alt=T.pack+" "+ch.dataset.n+" — "+T.mock;cap.textContent=T.pack+" "+ch.dataset.n+" · "+T.mock;
  try{localStorage.setItem("bbw-pack",ch.dataset.n)}catch(e){}
 }});
});
// counties
var COUNTIES=["Alachua","Baker","Bay","Bradford","Brevard","Broward","Calhoun","Charlotte","Citrus","Clay","Collier","Columbia","DeSoto","Dixie","Duval","Escambia","Flagler","Franklin","Gadsden","Gilchrist","Glades","Gulf","Hamilton","Hardee","Hendry","Hernando","Highlands","Hillsborough","Holmes","Indian River","Jackson","Jefferson","Lafayette","Lake","Lee","Leon","Levy","Liberty","Madison","Manatee","Marion","Martin","Miami-Dade","Monroe","Nassau","Okaloosa","Okeechobee","Orange","Osceola","Palm Beach","Pasco","Pinellas","Polk","Putnam","St. Johns","St. Lucie","Santa Rosa","Sarasota","Seminole","Sumter","Suwannee","Taylor","Union","Volusia","Wakulla","Walton","Washington"];
document.querySelectorAll("select.county").forEach(function(s){COUNTIES.forEach(function(c){var o=document.createElement("option");o.textContent=c;o.value=c;s.appendChild(o)})});
// studio
var st=document.getElementById("studio");
if(st){
 var img=document.getElementById("bottleImg"),ov=document.getElementById("labelOv"),capT=document.getElementById("capTint");
 var brand=document.getElementById("brandName"),sub=document.getElementById("brandSub"),lc=document.getElementById("labelColor"),tc=document.getElementById("textColor"),logoImg=document.getElementById("logoImg");
 var type="ribbed",logoData="";
 function render(){document.getElementById("ovBrand").textContent=brand.value||"YOUR BRAND";document.getElementById("ovSub").textContent=sub.value||(lang==="es"?"AGUA PURIFICADA":"PURIFIED WATER");
  ov.style.background=lc.value;ov.style.color=tc.value;
  img.src="/assets/img/studio-"+type+"-500ml-bottle-photo.jpg";
  ov.style.top=type==="bullet"?"44%":"46%";capT.style.top=type==="bullet"?"2.6%":"3.2%";}
 st.querySelectorAll("[data-bottle]").forEach(function(b){b.onclick=function(){type=b.dataset.bottle;st.querySelectorAll("[data-bottle]").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});render()}});
 [brand,sub,lc,tc].forEach(function(el){el.addEventListener("input",render)});
 st.querySelectorAll("[data-cap]").forEach(function(b){b.onclick=function(){capT.style.background=b.dataset.cap}});
 document.getElementById("logoFile").addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;
  if(!/image\/(png|jpeg|webp)/.test(f.type)||f.size>200000){alert(lang==="es"?"Logo PNG/JPEG/WebP, máximo 200 KB.":"Logo must be PNG/JPEG/WebP, max 200 KB.");return}
  var r=new FileReader();r.onload=function(){logoData=r.result;logoImg.src=logoData;logoImg.style.display="block"};r.readAsDataURL(f)});
 document.getElementById("saveDesign").onclick=function(){localStorage.setItem("bbw-design",JSON.stringify({type:type,brand:brand.value,sub:sub.value,lc:lc.value,tc:tc.value,cap:capT.style.background}));
  document.getElementById("studioMsg").textContent=lang==="es"?"Diseño guardado en este navegador.":"Design saved in this browser."};
 try{var d=JSON.parse(localStorage.getItem("bbw-design")||"null");if(d){type=d.type||type;brand.value=d.brand||brand.value;sub.value=d.sub||sub.value;lc.value=d.lc||lc.value;tc.value=d.tc||tc.value;capT.style.background=d.cap||""}}catch(e){}
 document.getElementById("downloadMock").onclick=function(){
  var c=document.createElement("canvas");c.width=900;c.height=1200;var x=c.getContext("2d");
  var im=new Image();im.onload=function(){x.fillStyle="#fff";x.fillRect(0,0,900,1200);x.drawImage(im,90,0,720,960);
   x.globalCompositeOperation="multiply";x.fillStyle=capT.style.background||"transparent";x.fillRect(395,58,110,44);x.globalCompositeOperation="source-over";
   x.fillStyle=lc.value;x.beginPath();x.ellipse(450,500,165,105,0,0,7);x.fill();
   x.fillStyle=tc.value;x.textAlign="center";x.font="900 44px system-ui";
   var words=(brand.value||"YOUR BRAND").split(" "),line="",yy=480;
   words.forEach(function(w){if((line+" "+w).length>14){x.fillText(line,450,yy);yy+=48;line=w}else line=line?line+" "+w:w});x.fillText(line,450,yy);
   x.font="700 24px system-ui";x.fillText(sub.value||"PURIFIED WATER",450,yy+42);x.font="600 22px system-ui";x.fillText("500 mL · 16.9 FL OZ",450,yy+74);
   function finish(){x.fillStyle="#43566a";x.font="20px system-ui";x.fillText(lang==="es"?"Maqueta ilustrativa — BuyBottleWater.com":"Illustrative mockup — BuyBottleWater.com",450,1130);
    var a=document.createElement("a");a.download="buybottlewater-"+type+"-label-mockup.png";a.href=c.toDataURL("image/png");a.click()}
   if(logoData){var li=new Image();li.onload=function(){x.drawImage(li,400,400,100,60);finish()};li.src=logoData}else finish();
  };im.src=img.src};
 render();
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
})();
