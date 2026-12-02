/* ===== GIAO DIỆN (sếp) ===== */
/* ===== SÁNG / TỐI: theo công tắc theme của Play Hub (localStorage "theme"), đổi tức thì khi đổi ở trang cha ===== */
const isDark=()=>document.documentElement.dataset.theme==="dark";
const hx=h=>{h=h.replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const lum=h=>{const x=hx(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*x[0]+.7152*x[1]+.0722*x[2]};
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return"#"+x.map((v,i)=>Math.round(v*(1-t)+y[i]*t).toString(16).padStart(2,"0")).join("")};
function themed(v,natDark){if(natDark==null||natDark===isDark())return v;const a=v["--accent"]||"#888888",o=Object.assign({},v);
 if(isDark()){o["--pbg"]="linear-gradient("+mix(a,"#000000",.78)+","+mix(a,"#000000",.9)+")";o["--panel"]=mix(a,"#0a0a18",.74);o["--ink"]="#f4f1ff";o["--muted"]="#b9b3d6";o["--line"]=mix(a,"#000000",.55);o["--good"]="#3ddc84";o["--bad"]="#ff7a7a";if(lum(a)<.18){o["--accent"]=mix(a,"#ffffff",.4);o["--on"]="#1a1030"}}
 else{o["--pbg"]="linear-gradient("+mix(a,"#ffffff",.86)+","+mix(a,"#ffffff",.94)+")";o["--panel"]="#ffffff";o["--ink"]=mix(a,"#000000",.82);o["--muted"]="#6b6488";o["--line"]=mix(a,"#ffffff",.62);o["--good"]="#1a9a55";o["--bad"]="#d23b3b";if(lum(a)>.25){o["--accent"]=mix(a,"#000000",.45);o["--on"]="#ffffff"}}return o}
addEventListener("storage",e=>{if(e.key==="theme"){document.documentElement.dataset.theme=e.newValue||"light";applySkin()}});
const PF={pro:null,
 skins:[{basic:{vars:{},deco:["📝","🗂️","☕"],css:"",face:"🧑‍💼",name:["Sếp Hùng","Boss Hung"]}}],
 catalog:[[{id:"basic",vi:"Sếp Hùng",en:"Boss Hung",e:"🧑‍💼"},{id:"coffee",vi:"Sếp Cà Phê",en:"Coffee Boss",e:"☕"},{id:"sport",vi:"Sếp Thể Thao",en:"Sporty Boss",e:"🏃"},{id:"zen",vi:"Sếp Triết Lý",en:"Zen Boss",e:"🧘"},{id:"startup",vi:"Sếp Startup",en:"Startup Boss",e:"🚀"}]],
 skinSel:[LS.get("xn-skin","basic")]};
const skinOf=()=>PF.skins[0][PF.skinSel[0]]||PF.skins[0].basic;
function applySkin(){const sk=skinOf(),pl=$("play");(pl._v||[]).forEach(k=>pl.style.removeProperty(k));const vv=Object.assign({},themed(sk.vars||{},sk.dark));if(/^#[0-9a-f]{6}$/i.test(vv["--accent"]||"")){const L=lum(vv["--accent"]);vv["--on"]=1.05/(L+.05)>=(L+.05)/.055?"#ffffff":"#14101e"}/* chữ trên nút nhấn luôn tương phản ≥4.5 với màu nhấn (check-skins.js) */pl._v=Object.keys(vv);for(const k of pl._v)pl.style.setProperty(k,vv[k]);$("skCss").textContent=sk.css||"";
 const d=$("deco");d.innerHTML="";const L=sk.deco||["📝"],R=mulberry32(11);for(let i=0;i<8;i++){const e=document.createElement("i");e.textContent=L[i%L.length];e.style.left=(R()*90)+"%";e.style.top=(26+R()*70)+"%";e.style.animationDelay=(-R()*8)+"s";d.appendChild(e)}}
const replyOf=(out,pick,bid)=>{const sk=skinOf(),bp=bid&&BOSSES[bid]&&BOSSES[bid].reply[out];
 const pool=(!isBasicSkin()&&sk.reply&&sk.reply[out])||(bp&&bp.length?bp:null)||BASIC_REPLY[out];return L2(pool[pick%pool.length])};
