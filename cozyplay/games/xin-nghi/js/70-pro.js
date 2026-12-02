/* ===== SẾP TRẢ PHÍ ===== */
const subUrl=()=>"../../../subscribe.html?from="+encodeURIComponent("cozyplay/index.html#"+GID)+"&plan=month";
const passToken=()=>{try{const p=JSON.parse(localStorage.getItem("pass"));return p&&p.token}catch(e){return null}};
const track=(k,a)=>{try{fetch("/api/paywall",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({f:k,k:a})}).catch(()=>{})}catch(e){}};
let payFor=null;
function openSkins(){$("skH").textContent="🎨 "+T("skin");$("skG").innerHTML="";PF.catalog[0].forEach(c=>{const locked=c.id!=="basic"&&!PF.skins[0][c.id],b=document.createElement("button");b.type="button";b.className="skc"+(locked?" lock":"")+(PF.skinSel[0]===c.id?" on":"");b.innerHTML='<span class="e">'+c.e+"</span>"+(LANG==="vi"?c.vi:c.en);b.onclick=()=>locked?openPay(c.id):choose(c.id);$("skG").appendChild(b)});$("ovSkin").hidden=false}
function choose(id){PF.skinSel[0]=id;LS.set("xn-skin",id);$("ovSkin").hidden=true;applySkin();renderHome()}
function openPay(id){payFor=id;track(GID+"_skin","view");$("pwP").textContent=T("lockP");$("pwGo").textContent=T("go");$("pwGo").href=subUrl();$("pwTrial").textContent=T("trial");$("pwTrial").hidden=LS.get("xn-trial","")===dayKey();$("ovSkin").hidden=true;$("ovPay").hidden=false}
$("pwGo").onclick=()=>track(GID+"_skin","click");$("pwNo").onclick=()=>{$("ovPay").hidden=true;openSkins()};
$("pwTrial").onclick=async()=>{try{await PF.loadPro(true);LS.set("xn-trial",dayKey());track(GID+"_skin","trial");PF.skinRestore=PF.skinSel[0];PF.skinSel[0]=payFor;$("ovPay").hidden=true;begin(newSeed(),"practice",null)}catch(e){toast(T("tried"),2200);$("ovPay").hidden=true}};
$("bSkin").onclick=openSkins;$("skX").onclick=()=>$("ovSkin").hidden=true;
const fetchT=(u,o,ms)=>{const c=new AbortController(),id=setTimeout(()=>c.abort(),ms);return fetch(u,Object.assign({signal:c.signal},o)).finally(()=>clearTimeout(id))};
PF.loadPro=async function(trial,ticket){const tk=ticket||passToken(),cacheable=!trial&&!ticket;let src=null,r=null;
 try{r=await fetchT("/api/pro/"+GID+".js"+(trial?"?trial=1":""),{headers:tk?{Authorization:"Bearer "+tk}:{},cache:"no-store"},8000)}catch(e){r=null}
 if(r&&r.ok){src=await r.text();if(cacheable)LS.set("xn-pro-src",{src})}
 else{if(r&&r.status>=400&&r.status<500&&r.status!==429){if(r.status===401&&cacheable)try{localStorage.removeItem("xn-pro-src")}catch(e){}throw new Error("pro_"+r.status)}
  const c=cacheable?LS.get("xn-pro-src",null):null,p=LS.get("pass",null);if(c&&c.src&&p&&p.exp&&new Date(p.exp)>new Date())src=c.src;else throw new Error("pro_offline")}
 new Function("PF",src)(PF);if(cacheable)PF.fetchTicket();
 if(cacheable&&PF.pro&&!PF.pro.trial){if(!LS.get("xn-auto",0)){LS.set("xn-auto",1);if(PF.skinSel[0]==="basic"){const f=Object.keys(PF.skins[0]).find(i=>i!=="basic");if(f){PF.skinSel[0]=f;LS.set("xn-skin",f)}}}}
 applySkin();if(!$("home").hidden)renderHome()};
PF.lockPro=function(){for(const id of Object.keys(PF.skins[0]))if(id!=="basic")delete PF.skins[0][id];PF.pro=null;if(PF.skinRestore!=null){PF.skinSel[0]=PF.skinRestore;PF.skinRestore=null}if(!PF.skins[0][PF.skinSel[0]])PF.skinSel[0]="basic";applySkin()};
PF.fetchTicket=function(){const t=passToken();if(!t||(window.NP&&NP.helper)||!PF.pro||PF.pro.trial)return;fetchT("/api/pro/ticket",{method:"POST",headers:{Authorization:"Bearer "+t},cache:"no-store"},6000).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ticket){PF.ticket=j.ticket;PF.ticketAt=Date.now()}}).catch(()=>{})};
addEventListener("online",()=>{if(!PF.ticket)PF.fetchTicket()});setInterval(()=>{if(PF.pro&&!PF.pro.trial&&(!PF.ticket||Date.now()-(PF.ticketAt||0)>20*36e5))PF.fetchTicket()},60000);
window.PF=PF;
