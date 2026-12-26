// Kiểm luồng phim bằng click thật (vào/ra/đổi loài/thẻ/Back/#id/reduceMotion): node scripts/daiduong/check-cine-flow.js <mobile|desk>  (ảnh ra ./shots/flow)
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P=require('puppeteer-core');
const mode=process.argv[2]||'mobile',out='shots/flow';require('fs').mkdirSync(out,{recursive:true});
const sleep=t=>new Promise(r=>setTimeout(r,t));let fail=0;const ok=(c,m,x)=>{if(!c)fail++;console.log(c?'OK ':'FAIL',m,x===undefined?'':JSON.stringify(x))};
(async()=>{const b=await P.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--use-angle=metal','--mute-audio']});
const p=await b.newPage();await p.setViewport(mode==='mobile'?{width:375,height:553,isMobile:true,hasTouch:true}:{width:1280,height:720});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',c=>c.type()==='error'&&!/404/.test(c.text())&&errs.push(c.text().slice(0,150)));
const base='http://localhost:8123/dai-duong/';
// canh suốt mọi trang: không khung nào tiêu đề và phụ đề cùng hiện (cộng dồn qua các lần nạp bằng sessionStorage)
await p.evaluateOnNewDocument(()=>setInterval(()=>{const t=document.querySelector('.dd-cine .dd-title'),q=document.querySelector('.dd-cine-pill');
 if(t&&!t.hidden&&q&&!q.hidden)sessionStorage.setItem('dd-both',+(sessionStorage.getItem('dd-both')||0)+1)},40));
const label=()=>p.evaluate(()=>document.querySelector('.dd-cine-say')?.getAttribute('aria-label'));
const S=()=>p.evaluate(()=>{const k=window.__kp,c=k.cine;return{active:c.active,id:c.species?.id,hash:location.hash,depth:k.scene.depth,bar:k.bar.depth,card:!k.card.el.hidden,
 h:history.length,st:!!history.state?.ddCine,name:document.querySelector('.dd-cine .dd-title-name')?.textContent,sub:document.querySelector('.dd-cine-pill b')?.textContent,
 dock:getComputedStyle(document.querySelector('.kp-dk')?.parentElement||document.body).display,focus:document.activeElement?.className,cam:k.scene.R.camera.position.toArray().map(v=>+v.toFixed(1)),fov:k.scene.R.camera.fov,view:!!k.scene.R.camera.view?.enabled}});
const tap=async sel=>{const h=await p.waitForSelector(sel,{visible:true,timeout:8000});mode==='mobile'?await h.tap():await h.click();};
const shot=n=>p.screenshot({path:`${out}/${mode}-${n}.png`});
await p.goto(base+'?debug=1',{waitUntil:'load'});await p.waitForFunction(()=>window.__kp&&window.__cine);await sleep(3500);
await p.evaluate(()=>window.__kp.bar.set(60));await sleep(3000);
const s0=await S();await shot('0-ocean');
// 1. chạm con vật trong cảnh
let pt=null;for(let i=0;i<40&&!pt;i++){pt=await p.evaluate(()=>{for(let y=130;y<innerHeight-120;y+=14)for(let x=20;x<innerWidth-90;x+=14){const sp=window.__kp.scene.pick(x,y);if(sp)return{x,y,id:sp.id}}return null});if(!pt)await sleep(500)}
ok(!!pt,'có con vật để chạm',pt);
// con vật đang bơi có thể rời điểm chạm → tìm lại và chạm tối đa 4 lần. Lần 1: phản ứng + thẻ tên; "Xem phim" mở phim
for(let n=0;pt&&n<4;n++){mode==='mobile'?await p.touchscreen.tap(pt.x,pt.y):await p.mouse.click(pt.x,pt.y);await sleep(600);if(await p.evaluate(()=>!!document.querySelector('.dd-rc:not([hidden]) .dd-rc-go:not([hidden])')))break;
 pt=await p.evaluate(()=>{for(let y=130;y<innerHeight-120;y+=14)for(let x=20;x<innerWidth-90;x+=14){if(window.__kp.scene.pick(x,y))return{x,y}}return null})||pt;}
ok(await p.evaluate(()=>!window.__kp.cine.active&&!document.querySelector('.dd-rc').hidden),'chạm lần 1: phản ứng + thẻ tên, chưa mở phim');
await tap('.dd-rc-go');
if(pt){await sleep(2400);const s=await S();ok(s.active&&!s.card,'chạm trong cảnh mở phim (không mở thẻ)',{id:s.id,hash:s.hash});ok(await p.evaluate(id=>window.__kp.journal.has(id),s.id),'Sổ tay ghi nhận');await shot('1-film');
 // đổi loài
 await tap('.dd-cine-next');await sleep(2500);let n=await S();ok(n.active&&n.id!==s.id&&n.hash==='#'+n.id&&n.h===s.h,'loài sau (không thêm lịch sử)',{id:n.id,h:[s.h,n.h]});
 await tap('.dd-cine-prev');await sleep(2500);n=await S();ok(n.id===s.id,'loài trước');
 await tap('.dd-cine-info');await sleep(1200);n=await S();ok(n.card&&n.active,'Thông tin mở thẻ');await shot('2-card');
 await p.evaluate(()=>document.querySelector('.kp-card .kp-x').click());await sleep(800);n=await S();ok(!n.card&&n.active,'đóng thẻ về lại phim');
 await tap('.dd-cine-info');await sleep(600);await p.keyboard.press('Escape');await sleep(600);n=await S();ok(!n.card&&n.active,'Esc chỉ đóng thẻ, vẫn ở phim');
 await sleep(16000);n=await S();ok(n.active,'đợi 16 s vẫn ở phim');await shot('3-wait');
 await tap('.dd-cine-home');await sleep(2500);n=await S();ok(!n.active&&n.depth===s0.depth&&n.bar===s0.bar&&!n.hash&&!n.st,'Về đại dương: đúng độ sâu, sạch lịch sử',{depth:[s0.depth,n.depth],hash:n.hash,fov:n.fov,view:n.view});
 ok(n.fov===55&&!n.view,'máy quay trả lại');await shot('4-back');ok(Math.hypot(n.cam[0]-s0.cam[0],n.cam[2]-s0.cam[2])<6,'góc máy về như cũ',[s0.cam,n.cam]);}
// 2. tab Loài + Back trình duyệt
await p.evaluate(()=>[...document.querySelectorAll('.kp-dk')][1].click());await sleep(900);
await p.evaluate(()=>[...document.querySelectorAll('.kp-sheet .kp-cell')].find(b=>/Cá voi lưng gù/.test(b.textContent)).scrollIntoView());
const h=await p.evaluateHandle(()=>[...document.querySelectorAll('.kp-sheet .kp-cell')].find(b=>/Cá voi lưng gù/.test(b.textContent)));
mode==='mobile'?await h.tap():await h.click();await sleep(3500);let s=await S();ok(s.active&&s.id==='ca-voi-lung-gu','vào từ danh sách',s.id);
const intro=await p.evaluate(()=>[window.__cine.state.phase,!document.querySelector('.dd-cine .dd-title').hidden,document.querySelector('.dd-cine-pill').hidden]);
ok(intro[0]==='intro'&&intro[1]&&intro[2]&&await label()!=='Dừng','giới thiệu: chỉ tiêu đề, chưa kể',intro);
await p.waitForFunction(()=>document.querySelector('.dd-cine-say')?.getAttribute('aria-label')==='Dừng',{timeout:12000}).catch(()=>{});
const playing=await label();ok(playing==='Dừng','lời kể tự phát khi tiêu đề tan',playing);
await p.waitForFunction(()=>!document.querySelector('.dd-cine-pill').hidden,{timeout:5000}).catch(()=>{});
const two=await p.evaluate(()=>[document.querySelector('.dd-cine .dd-title').hidden,document.querySelector('.dd-cine-pill b').textContent,document.querySelector('.dd-cine-pill i').textContent]);
ok(two[0]&&two[1]&&two[2]&&two[1]!==two[2],'kể: chỉ phụ đề 2 dòng (vi + bản dịch)',two);
ok(/dd-cine/.test(s.focus),'focus vào phim',s.focus);
// kéo để xoay: giành quyền, camera đổi, buông 4 s mới chạy tiếp
await sleep(1500);const c1=await p.evaluate(()=>window.__cine.state.clock);
if(mode==='mobile'){const t=await p.touchscreen.touchStart(180,200);for(let i=1;i<=8;i++){await t.move(180+i*15,200+i*3);await sleep(30)}await t.end();}else{await p.mouse.move(600,300);await p.mouse.down();await p.mouse.move(760,330,{steps:8});await p.mouse.up();}
const c2=await p.evaluate(()=>window.__cine.state.clock);await sleep(2500);const c3=await p.evaluate(()=>window.__cine.state.clock);ok(Math.abs(c3-c2)<0.2,'đang giữ quyền: cú máy tạm dừng',[c1,c2,c3]);
await sleep(3000);const c4=await p.evaluate(()=>window.__cine.state.clock);ok(c4>c3+0.5,'buông 4 s thì quay tiếp',[c3,c4]);
await p.goBack();await sleep(2000);s=await S();ok(!s.active&&!s.hash&&s.depth===s0.depth,'Back trình duyệt thoát phim, đúng độ sâu',{d:s.depth});ok(p.url().startsWith(base),'vẫn ở trang',p.url());
// 3. Sổ tay
await p.evaluate(()=>[...document.querySelectorAll('.kp-dk')][2].click());await sleep(900);
const j=await p.evaluateHandle(()=>document.querySelector('.kp-jrow[data-met="1"]'));if(j.asElement()){mode==='mobile'?await j.tap():await j.click();await sleep(2500);s=await S();ok(s.active,'vào từ Sổ tay',s.id);
 await p.keyboard.press('ArrowRight');await sleep(1500);const n=await S();ok(n.id!==s.id,'phím → đổi loài');await p.keyboard.press('Escape');await sleep(2000);ok(!(await S()).active,'Esc về đại dương');}else ok(false,'Sổ tay có mục');
// 4. link #id
await p.goto('about:blank');await p.goto(base+'?debug=1#ca-ngua-kuda',{waitUntil:'load'});await p.waitForFunction(()=>window.__kp?.cine.active,{timeout:30000});await sleep(4000);s=await S();
const l=await p.evaluate(()=>[document.querySelector('.dd-cine-say')?.hidden,document.querySelector('.dd-cine-say')?.getAttribute('aria-label')]);ok(s.active&&s.id==='ca-ngua-kuda','link #id mở phim',l);await shot('5-hash-nonarr');
await p.goto('about:blank');await p.goto(base+'?debug=1#ca-voi-xanh',{waitUntil:'load'});await p.waitForFunction(()=>window.__kp?.cine.active,{timeout:30000});await sleep(4000);
const l2=await p.evaluate(()=>document.querySelector('.dd-cine-say')?.getAttribute('aria-label'));ok(l2==='Lời kể','#id không cử chỉ: hiện nút phát',l2);await tap('.dd-cine-say');await sleep(1200);
ok(await p.evaluate(()=>document.querySelector('.dd-cine-say').getAttribute('aria-label'))==='Dừng','bấm nút thì phát');await shot('6-hash-narr');
await tap('.dd-cine-mute');await tap('.dd-cine-next');await sleep(2000);ok(await p.evaluate(()=>localStorage.getItem('dd-cine-mute'))==='1','nhớ tắt tiếng');await p.evaluate(()=>localStorage.removeItem('dd-cine-mute'));
await p.goBack();await sleep(1500);ok(!(await S()).active&&p.url().startsWith(base),'Back từ #id: về đại dương',p.url());
// 5. reduceMotion: không tự xoay
await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await p.evaluate(()=>localStorage.clear());await p.goto('about:blank');await p.goto(base+'?debug=1#rua-bien-xanh',{waitUntil:'load'});await p.waitForFunction(()=>window.__cine?.state.ready,{timeout:30000});await sleep(8500);
// đo trong cùng một cú (reduceMotion vẫn chuyển cú bằng màn mờ): chờ qua lần đổi cú rồi mới lấy hai mẫu
const shotNo=()=>p.evaluate(()=>window.__cine.state.shot);let a,bb;
for(let i=0;i<4;i++){const k=await shotNo();await sleep(2500);if(await shotNo()!==k)continue;a=await S();await sleep(2000);bb=await S();if(await shotNo()===k)break;}ok(Math.hypot(a.cam[0]-bb.cam[0],a.cam[1]-bb.cam[1],a.cam[2]-bb.cam[2])<0.15,'reduceMotion: máy gần đứng yên',[a.cam,bb.cam]);
const both=await p.evaluate(()=>+(sessionStorage.getItem('dd-both')||0));ok(!both,'không lúc nào tiêu đề và phụ đề cùng hiện',both);
ok(!errs.length,'không lỗi console',errs.slice(0,5));console.log('FAIL =',fail);await b.close()})();
