"use strict";
const GID="xin-nghi",$=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const pickLang=()=>{const q=new URLSearchParams(location.search).get("lang");let st=null;try{st=localStorage.getItem("lang")}catch(e){}return [q,st].find(x=>x==="vi"||x==="en")||(/^vi/i.test(navigator.language||"")?"vi":"en")};
let LANG=pickLang();
/* ===== RNG / NGÀY ===== */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const dayKey=()=>new Date(Date.now() + 252e5).toISOString().slice(0, 10);
const dayNo=k=>Math.floor((Date.parse(k+"T00:00:00Z")-Date.parse("2026-01-01T00:00:00Z"))/864e5)+1;
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function parseCh(h){try{const m=/[#&]ch=([A-Za-z0-9_-]{1,200})/.exec(h||"");if(!m)return null;let t=m[1].replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const o=JSON.parse(decodeURIComponent(escape(atob(t))));if(o&&Number.isInteger(o.s)&&o.s>=0&&o.s<=4294967295&&Number.isInteger(o.sc)&&o.sc>=0&&o.sc<=100)return{s:o.s,sc:o.sc};return null}catch(e){return null}}
/* ngày lễ sắp tới (trong 3 ngày) theo giờ Việt Nam */
function holidayNear(k){const d=Date.parse(k+"T00:00:00Z");const y=+k.slice(0,4),list=HOLI.map(h=>[Date.UTC(y,h[1]-1,h[0]),h[2],h[3]]);if(TET[y])list.push([Date.UTC(y,TET[y][0]-1,TET[y][1]),"Tết Nguyên Đán","Lunar New Year"]);
 for(const h of list){const df=(h[0]-d)/864e5;if(df>=0&&df<=3)return h}return null}
