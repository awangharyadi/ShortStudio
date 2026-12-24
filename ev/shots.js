/* Studio Shorts · Sutradara AI for Buat video: each scene becomes several shots that follow the narration. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,aiOK,aiJSON,clamp,optsHTML,IN_ART}=S;
const CAMS=[['wide','Lebar'],['close','Dekat'],['left','Kiri'],['right','Kanan'],['top','Atas'],['low','Bawah'],['push','Maju'],['pull','Mundur']];
const SRCS=[['cam','Kamera virtual (gratis)'],['pexels','Video & foto Pexels'],['chatgpt','ChatGPT manual (gratis)'],['openai','Gambar AI OpenAI (API)']];
const OAK=()=>{try{return(localStorage.getItem('studioShorts.openai')||'').trim()}catch(e){return''}};const OAQ=()=>{try{return localStorage.getItem('studioShorts.openaiQ')||'medium'}catch(e){return'medium'}};
const M=new Map();/* shot id → {kind:'video'|'image', el} */
const P=()=>S.P;const on=()=>!!P().shotsOn;const srcOf=()=>{const v=P().shotSrc;return SRCS.some(x=>x[0]===v)?v:(IN_ART?'cam':'pexels')};
const uid=()=>Math.random().toString(36).slice(2,9);
const key=(s,sh)=>`shot:${s.id}:${sh.id}`;
const BK=()=>'studioShorts.shots:'+(P().pid||'x');
function persist(){try{const m={};P().scenes.forEach(s=>{if(s.shots&&s.shots.length)m[s.id]=s.shots.map(({hf,...x})=>x)});localStorage.setItem(BK(),JSON.stringify(m))}catch(e){}}
function restore(){try{const m=JSON.parse(localStorage.getItem(BK())||'{}');let n=0;P().scenes.forEach(s=>{if(!s.shots&&Array.isArray(m[s.id])){s.shots=m[s.id];n++}});if(n)S.req()}catch(e){}}
const save=()=>{persist();S.changed(false)};

/* --- media cache --- */
async function load(s,sh){if(M.has(sh.id))return M.get(sh.id);if(!sh.media)return null;M.set(sh.id,null);
 try{const b=await S.mGet(key(s,sh));if(!b){sh.media=null;return null}
  if(sh.media==='video'){const v=S.mkVidEl(b);await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,8000)});if(!v.videoWidth){M.delete(sh.id);return null}const o={kind:'video',el:v};M.set(sh.id,o);S.req();return o}
  let im;try{im=await createImageBitmap(b)}catch(e){im=new Image();im.src=URL.createObjectURL(b);await im.decode()}const o={kind:'image',el:im};M.set(sh.id,o);S.req();return o}
 catch(e){M.delete(sh.id);return null}}
async function setMedia(s,sh,blob,kind){const old=M.get(sh.id);if(old&&old.kind==='video'){try{URL.revokeObjectURL(old.el.src);old.el.remove()}catch(e){}}M.delete(sh.id);await S.mPut(key(s,sh),blob);sh.media=kind;await load(s,sh)}
function dropMedia(s,sh){const old=M.get(sh.id);if(old&&old.kind==='video'){try{URL.revokeObjectURL(old.el.src);old.el.remove()}catch(e){}}M.delete(sh.id);S.mDel(key(s,sh));sh.media=null}

/* --- drawing: called at the top of drawBg --- */
let inner=false;
function current(seg,lt){const sh=seg.s.shots;if(!sh||!sh.length)return null;const f=clamp(lt/Math.max(seg.dur,.1));let i=0;for(let k=0;k<sh.length;k++)if(f>=(+sh[k].at||0)-1e-6)i=k;const a=(+sh[i].at||0)*seg.dur,b=i+1<sh.length?(+sh[i+1].at||1)*seg.dur:seg.dur;return{i,sh:sh[i],t0:a,len:Math.max(.2,b-a),lt:lt-a}}
function camXform(c,cam,p,W,H){/* p: 0..1 progress inside the shot */const z0={wide:1.04,close:1.55,left:1.4,right:1.4,top:1.4,low:1.4,push:1.08,pull:1.5}[cam]||1.1,z1={push:1.45,pull:1.08}[cam]||z0*1.06;const z=z0+(z1-z0)*p;
 const fx={left:.32,right:.68}[cam]||.5,fy={top:.3,low:.7,close:.42}[cam]||.5;const drift=(cam==='left'?1:cam==='right'?-1:0)*.03*W*p;
 c.translate(W/2,H/2);c.scale(z,z);c.translate(-W*fx+drift,-H*fy)}
function draw(c,seg,lt,gt){if(inner||!on()||seg.s.kind)return false;if(!seg.s.shots&&!draw.r){draw.r=1;restore()}const cur=current(seg,lt);if(!cur)return false;const W=S.W,H=S.H,p=clamp(cur.lt/cur.len),sh=cur.sh;
 const med=sh.media?M.get(sh.id):null;if(sh.media&&!M.has(sh.id))load(seg.s,sh);
 if(med&&med.el){const el=med.el,iw=med.kind==='video'?el.videoWidth:el.width,ih=med.kind==='video'?el.videoHeight:el.height;if(iw&&ih){
   if(med.kind==='video'&&!S.FASTR){const d=el.duration||1,want=((cur.lt%d)+d)%d;if(S.playing||S.exporting){if(el.paused)el.play().catch(()=>{});if(Math.abs(el.currentTime-want)>.35)el.currentTime=want}else{if(!el.paused)el.pause();if(Math.abs(el.currentTime-want)>.08&&!el.seeking)el.currentTime=want}}
   c.save();c.fillStyle='#000';c.fillRect(0,0,W,H);const sc=Math.max(W/iw,H/ih);c.translate(W/2,H/2);const z=med.kind==='image'?1.04+.12*(sh.cam==='pull'?1-p:p):1.02;c.scale(z,z);const dx=med.kind==='image'?((sh.cam==='left'?1:sh.cam==='right'?-1:0)*(p-.5)*W*.05):0;c.drawImage(el,-iw*sc/2+dx,-ih*sc/2,iw*sc,ih*sc);c.restore();
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.35,'rgba(0,0,0,.08)');g.addColorStop(.6,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,0,W,H);flash(c,cur,W,H);return true}}
 /* virtual camera on the scene's own picture */
 c.save();camXform(c,sh.cam||'wide',p,W,H);inner=true;try{S.drawBg(c,seg,lt,gt)}finally{inner=false}c.restore();flash(c,cur,W,H);return true}
function flash(c,cur,W,H){if(cur.i===0||cur.lt>.14)return;c.save();c.globalAlpha=.22*(1-cur.lt/.14);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore()}
async function prep(t){if(!on())return;const TL=S.TL;let k=TL.findIndex(g=>t<g.start+g.dur);if(k<0)k=TL.length-1;const seg=TL[k];if(!seg||!seg.s.shots)return;const cur=current(seg,t-seg.start);if(!cur||!cur.sh.media)return;
 const med=M.get(cur.sh.id)||await load(seg.s,cur.sh);if(med&&med.kind==='video'&&med.el.duration){const d=med.el.duration;await S.seekV(med.el,((cur.lt%d)+d)%d)}}
async function preload(){const jobs=[];P().scenes.forEach(s=>(s.shots||[]).forEach(sh=>{if(sh.media&&!M.get(sh.id))jobs.push(load(s,sh))}));await Promise.all(jobs)}

/* --- planning --- */
function heuristic(s,i,n){const seg=S.segOf(i),dur=seg?seg.dur:5;const k=n||clamp(Math.round(dur/2.6),2,4);const cams=[['wide','close','push'],['left','right','close'],['push','top','close'],['low','wide','pull']][i%4];const q=S.stockQuery(s,i);
 return Array.from({length:k},(_,j)=>({id:uid(),at:+(j/k).toFixed(3),cam:j===0?'wide':cams[j%cams.length],q,prompt:`${(s.head||'').replace(/\*/g,'')}. ${s.narr}`.slice(0,300),media:null}))}
function wordsAt(s){/* sentence and clause starts as fractions of the scene, from the voice's word timings when there are any */const R=S.rt(s),el=R&&R.el;if(!el||!el.words||!el.words.length||!el.buf)return null;const d=el.buf.duration||1;return el.words.map(w=>({w:w.w,f:clamp(w.st/d)}))}
async function plan(){const b=$('#shPlan');b.disabled=true;const n=+($('#shN').value||0);S.buildTimeline();const sc=P().scenes.map((s,i)=>({s,i})).filter(x=>!x.s.kind&&x.s.narr.trim());
 try{if(aiOK()){info('AI menyusun shot untuk tiap scene…');const list=sc.map(({s,i})=>{const seg=S.segOf(i);const wt=wordsAt(s);return{i,judul:(s.head||'').replace(/\*/g,''),narasi:s.narr,detik:+(seg?seg.dur:5).toFixed(1),kata:wt?wt.map(x=>x.w+'@'+x.f.toFixed(2)).join(' '):undefined}});
   const r=await aiJSON(`Kamu sutradara video pendek vertikal untuk media sosial. Ubah tiap scene menjadi beberapa shot agar video tidak terasa seperti slide: potong gambar setiap 2-3 detik, tiap potongan mengikuti kalimat atau frasa narasi yang sedang dibacakan.
Untuk tiap scene buat ${n?n:'2-4 (tergantung durasi)'} shot. Tiap shot:
- at: posisi mulai shot sebagai pecahan durasi scene (0 sampai 1). Shot pertama at=0. Jika ada "kata" (kata@pecahan dari suara), mulai shot tepat di awal kalimat atau frasa yang ia gambarkan.
- cam: salah satu wide, close, left, right, top, low, push, pull. Variasikan; jangan dua shot berurutan dengan cam yang sama.
- q: 2-4 kata kunci bahasa Inggris untuk mencari video stok yang PERSIS menggambarkan frasa itu (benda, tindakan, tempat konkret).
- prompt: deskripsi gambar bahasa Inggris, sinematik, vertikal 9:16, konsisten antar shot (gaya, tokoh, warna), tanpa teks di gambar.
Data scene: ${JSON.stringify(list)}
Balas JSON {"scenes":[{"i":0,"shots":[{"at":0,"cam":"wide","q":"...","prompt":"..."}]}]}`);
   const by=new Map(((r&&r.scenes)||[]).map(x=>[+x.i,x.shots]));let made=0;
   sc.forEach(({s,i})=>{let arr=by.get(i);if(!Array.isArray(arr)||!arr.length){s.shots=heuristic(s,i,n);return}arr=arr.slice(0,6).map(x=>({id:uid(),at:clamp(+x.at||0),cam:CAMS.some(c=>c[0]===x.cam)?x.cam:'wide',q:String(x.q||S.stockQuery(s,i)).slice(0,80),prompt:String(x.prompt||'').slice(0,600),media:null})).sort((a,b)=>a.at-b.at);arr[0].at=0;(s.shots||[]).forEach(o=>dropMedia(s,o));s.shots=arr;made+=arr.length})
   info(`${made} shot disusun AI.`)}
  else{sc.forEach(({s,i})=>{(s.shots||[]).forEach(o=>dropMedia(s,o));s.shots=heuristic(s,i,n)});info('Shot disusun otomatis (tanpa AI): dipotong rata mengikuti durasi scene.')}
  P().shotsOn=true;save();render();if(srcOf()!=='cam')toast('Shot siap. Tekan Ambil visual untuk mengisi gambarnya.',{label:'Ambil visual',fn:fetchAll})}
 catch(e){info(e.message);toast(e.message)}finally{b.disabled=false}}

/* --- visuals per shot --- */
async function pexels(s,sh,used){const key=S.PXK();if(!key)throw Object.assign(new Error('Isi API key Pexels dulu di Gaya › Visual.'),{fatal:1});const tgtH=P().aspect==='16:9'?1080:1920;
 let j={};try{j=await S.pxGet(`videos/search?query=${encodeURIComponent(sh.q)}&orientation=${S.pxOrient()}&per_page=10&size=medium`,key)}catch(e){if(e.fatal)throw e}
 for(const v of(j.videos||[]).filter(v=>!used.has('v'+v.id)).slice(0,4)){const f=(v.video_files||[]).filter(f=>/mp4/.test(f.file_type||'')&&f.height&&f.height<=2200).sort((a,b)=>Math.abs(a.height-tgtH)-Math.abs(b.height-tgtH))[0];if(!f)continue;
  try{const blob=await S.pxBlob(f.link);if(blob.size>60e6)continue;await setMedia(s,sh,blob,'video');used.add('v'+v.id);sh.by=(v.user&&v.user.name)||'Pexels';return true}catch(e){}}
 try{j=await S.pxGet(`search?query=${encodeURIComponent(sh.q)}&orientation=${S.pxOrient()}&per_page=10`,key)}catch(e){if(e.fatal)throw e;j={}}
 for(const ph of(j.photos||[]).filter(p=>!used.has('p'+p.id)).slice(0,3)){const src=ph.src||{};try{const blob=await S.pxBlob(S.pxOrient()==='portrait'?(src.portrait||src.large2x):(src.large2x||src.large));await setMedia(s,sh,blob,'image');used.add('p'+ph.id);sh.by=ph.photographer||'Pexels';return true}catch(e){}}
 return false}
const OA_MODELS=['gpt-image-2.6-flare','gpt-image-2.5-flare','gpt-image-2','gpt-image-1.5','gpt-image-1-mini'];let OA_OK='',OA_SZ='';
function oaSizes(){const a=P().aspect;const l=a==='16:9'?['1824x1024','1536x1024','1024x1024']:a==='1:1'?['1024x1024']:['1024x1824','1024x1536','1024x1024'];return OA_SZ&&l.includes(OA_SZ)?[OA_SZ,...l.filter(x=>x!==OA_SZ)]:l}
async function oaImg(prompt){if(IN_ART)throw Object.assign(new Error('Gambar OpenAI hanya dari versi lokal.'),{fatal:1});const k=OAK();if(!k)throw Object.assign(new Error('Isi API key OpenAI dulu di kartu Sutradara AI.'),{fatal:1});
 const models=OA_OK?[OA_OK,...OA_MODELS.filter(m=>m!==OA_OK)]:OA_MODELS;let last='';
 for(const m of models){for(const size of oaSizes()){let r;try{r=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+k},body:JSON.stringify({model:m,prompt:prompt+'\nNo text, no captions, no watermark.',size,quality:OAQ(),n:1})})}catch(e){throw Object.assign(new Error('Tidak bisa terhubung ke OpenAI.'),{fatal:1})}
  let j={};try{j=await r.json()}catch(e){}const msg=(j.error&&j.error.message)||'';const code=(j.error&&(j.error.code||j.error.type))||'';
  if(r.ok){const d=(j.data||[])[0]||{};let blob=null;if(d.b64_json){const bin=atob(d.b64_json),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);blob=new Blob([u],{type:'image/png'})}else if(d.url){try{blob=await(await fetch(d.url)).blob()}catch(e){}}if(!blob)throw new Error('OpenAI tidak mengirim gambar.');OA_OK=m;OA_SZ=size;return blob}
  if(r.status===401)throw Object.assign(new Error('API key OpenAI ditolak. Periksa lagi key-nya.'),{fatal:1});
  if(r.status===429||/insufficient_quota|billing/i.test(code+msg))throw Object.assign(new Error('Saldo atau kuota OpenAI habis. Isi saldo di platform.openai.com › Billing.'),{fatal:1});
  if(r.status===403&&/verif/i.test(msg))throw Object.assign(new Error('Organisasi OpenAI perlu diverifikasi dulu untuk model gambar (platform.openai.com › Settings › Organization).'),{fatal:1});
  if(/moderation|safety|content_policy/i.test(code+msg))throw new Error('Prompt shot ini ditolak filter OpenAI. Ubah prompt-nya.');
  if(/size/i.test(msg)&&r.status===400){last=msg;continue}
  if(r.status===404||/model/i.test(msg)){last=msg||'model tidak tersedia';break}
  last=msg||String(r.status);break}}
 throw new Error('OpenAI gagal membuat gambar ('+String(last).slice(0,120)+').')}
const aiReady=()=>!IN_ART&&!!OAK();const aiWho=()=>'OpenAI';
const aiImg=prompt=>oaImg(prompt);
async function openai(s,sh){const b=await oaImg(sh.prompt);await setMedia(s,sh,b,'image');sh.by='OpenAI';return true}
function gptLink(sh){const ar=P().aspect==='16:9'?'16:9 horizontal':P().aspect==='1:1'?'1:1 persegi':'9:16 vertikal';return 'https://chatgpt.com/?q='+encodeURIComponent(`Buatkan gambar ${ar}, tanpa teks di dalam gambar: ${sh.prompt}`)}
async function pasteImg(s,sh){try{const items=await navigator.clipboard.read();for(const it of items){const t=it.types.find(x=>x.startsWith('image/'));if(t){const b=await it.getType(t);await setMedia(s,sh,b,'image');sh.by='Tempel';save();render();toast('Gambar ditempel ke shot.');return}}toast('Clipboard belum berisi gambar. Di ChatGPT, klik kanan gambar › Salin gambar, lalu tekan Tempel gambar lagi.')}
 catch(e){toast('Browser tidak mengizinkan membaca clipboard. Unduh gambarnya, lalu pakai Pasang file.')}}
async function fetchAll(){const src=srcOf();if(src==='cam'){toast('Kamera virtual memakai gambar scene sendiri; tidak ada yang perlu diambil.');return}if(src==='chatgpt'){toast('Untuk ChatGPT, tekan Buka di ChatGPT di tiap shot, salin gambarnya, lalu Tempel gambar.');return}
 const b=$('#shFetch');b.disabled=true;const all=[];P().scenes.forEach((s,i)=>(s.shots||[]).forEach(sh=>all.push([s,i,sh])));const todo=all.filter(([,,sh])=>!sh.media);let ok=0,miss=0;const used=new Set();
 try{for(const [n,[s,i,sh]] of todo.entries()){info(`Mengambil visual ${n+1}/${todo.length}: scene ${i+1} · "${src==='pexels'?sh.q:sh.prompt.slice(0,50)}"`);$('#shProg').style.width=((n+1)/todo.length*100)+'%';
   try{const r=src==='pexels'?await pexels(s,sh,used):await openai(s,sh);r?ok++:miss++}catch(e){if(e.fatal){info(e.message);toast(e.message);break}miss++}}
  save();render();info(`${ok} shot terisi${miss?`, ${miss} tidak ketemu (tetap memakai kamera virtual)`:''}.`)}finally{b.disabled=false;$('#shProg').style.width='0%'}}

/* --- panel --- */
const info=t=>{const e=$('#shInfo');if(e)e.textContent=t};
function render(){restore();const box=$('#shList');if(!box)return;const p=P(),src=srcOf();$('#shOn').checked=on();$('#shSrc').innerHTML=optsHTML(SRCS,src);
 $('#shHint').textContent={cam:'Gratis dan langsung: tiap shot memotong ke sudut berbeda dari gambar scene (lebar, dekat, kiri, kanan) dengan gerak kamera.',pexels:IN_ART?'Pexels hanya bisa diambil dari versi lokal. Di Claude, pakai Kamera virtual atau ChatGPT manual.':'Tiap shot dicarikan video atau foto stok dari kata kunci yang cocok dengan frasa narasinya. Butuh API key Pexels (gratis).',chatgpt:'Gratis lewat aplikasi ChatGPT: tiap shot punya tombol Buka di ChatGPT yang membawa prompt-nya. Setelah gambar jadi, klik kanan gambar › Salin gambar, lalu tekan Tempel gambar di shot itu (atau unduh dan Pasang file).',openai:IN_ART?'Gambar OpenAI hanya dari versi lokal (key tidak disimpan di versi Claude).':'Tiap shot dibuatkan gambar AI GPT Image dari prompt-nya, lalu diberi gerak kamera. Butuh API key OpenAI dengan saldo; biaya per gambar tergantung kualitas.'}[src];
 $('#shFetch').hidden=src==='cam'||src==='chatgpt';const oa=$('#shOA');oa.hidden=src!=='openai'||IN_ART;$('#shOAKey').value=OAK();$('#shOAQ').value=OAQ();
 const sc=p.scenes.map((s,i)=>({s,i})).filter(x=>x.s.shots&&x.s.shots.length);$('#shCount').textContent=sc.length?`${sc.reduce((a,x)=>a+x.s.shots.length,0)} shot di ${sc.length} scene`:'Belum ada shot';
 box.innerHTML=sc.map(({s,i})=>`<details class="shsc"${sc.length<=3?' open':''}><summary><b>Scene ${i+1}</b> <span>${esc((s.head||'').replace(/\*/g,'').slice(0,60))}</span> <em>${s.shots.length} shot</em></summary>
  ${s.shots.map((sh,j)=>`<div class="shot" data-sc="${s.id}" data-sh="${sh.id}"><div class="shh"><span class="badge${sh.media?' ok':' mute'}">${j+1} · ${Math.round((+sh.at||0)*100)}%</span><select data-shcam aria-label="Sudut kamera">${optsHTML(CAMS,sh.cam||'wide')}</select><span class="hint">${sh.media?(sh.media==='video'?'Video':'Foto')+(sh.by?' · '+esc(sh.by):''):'Kamera virtual'}</span></div>
   <label>Kata kunci stok<input data-shq value="${esc(sh.q||'')}"></label><label>Prompt gambar/video AI<textarea rows="2" data-shp>${esc(sh.prompt||'')}</textarea></label>
   <div class="btns"><label class="file btn sm">Pasang file<input type="file" accept="video/*,image/*" data-shfile></label>${sh.media?'<button class="btn sm ghost" data-shrm>Pakai kamera virtual</button>':''}<button class="btn sm" data-shpaste>Tempel gambar</button><button class="btn sm" data-shcopy>Salin prompt</button>${src==='chatgpt'?`<a class="btn sm primary" href="${esc(gptLink(sh))}" target="_blank" rel="noopener" data-shgpt>Buka di ChatGPT</a>`:''}</div></div>`).join('')}</details>`).join('')||'<p class="hint">Tekan Rencanakan shot untuk memecah tiap scene menjadi beberapa potongan gambar.</p>'}
function mount(){const host=document.querySelector('#sec-gaya .sub[data-sub="tampilan"]');if(!host||$('#shBox'))return;
 document.head.insertAdjacentHTML('beforeend','<style>.shsc{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--soft)}.shsc summary{cursor:pointer;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.shsc summary span{color:var(--mute);font-size:13px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shsc summary em{font-style:normal;font-size:12px;color:var(--mute)}.shot{border-top:1px solid var(--line);padding-top:10px;margin-top:10px;display:flex;flex-direction:column;gap:8px}.shh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.shh select{width:auto;min-height:36px}#shList{display:flex;flex-direction:column;gap:8px}</style>');
 host.insertAdjacentHTML('afterbegin',`<div class="card" id="shBox"><div class="ch"><h3>Sutradara AI</h3><span class="badge mute" id="shCount"></span></div>
  <p class="hint">Supaya tidak terasa seperti slide: tiap scene dipecah jadi 2–4 shot yang berganti mengikuti kalimat narasi, masing-masing dengan sudut kamera dan visual sendiri. Buat suara dulu di Audio agar potongannya pas dengan narasi.</p>
  <label class="tog"><span>Pakai shot<small>Matikan untuk kembali ke satu gambar per scene</small></span><input type="checkbox" class="sw-t" id="shOn"></label>
  <div class="row2"><label>Sumber visual<select id="shSrc"></select></label><label>Shot per scene<select id="shN"><option value="0">Otomatis</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></label></div>
  <p class="hint" id="shHint"></p>
  <div id="shOA" hidden><div class="row2"><label>API key OpenAI<input type="password" id="shOAKey" autocomplete="off" placeholder="sk-…"></label><label>Kualitas<select id="shOAQ"><option value="low">Rendah · paling murah</option><option value="medium">Sedang · disarankan</option><option value="high">Tinggi · paling mahal</option></select></label></div><p class="hint">Key disimpan di browser ini saja. Buat di platform.openai.com › API keys, dan isi saldo di Billing.</p></div>
  <div class="btns"><button class="btn primary" id="shPlan">Rencanakan shot</button><button class="btn" id="shFetch">Ambil visual</button><button class="btn ghost" id="shClear">Hapus semua shot</button></div>
  <div class="prog"><i id="shProg"></i></div><p class="hint" id="shInfo"></p><div id="shList"></div></div>`);
 $('#shOn').addEventListener('change',e=>{P().shotsOn=e.target.checked;save()});
 $('#shSrc').addEventListener('change',e=>{P().shotSrc=e.target.value;save();render()});
 $('#shOAKey').addEventListener('change',e=>{try{localStorage.setItem('studioShorts.openai',e.target.value.trim())}catch(x){}info(e.target.value.trim()?'Key OpenAI disimpan.':'Key OpenAI dihapus.')});
 $('#shOAQ').addEventListener('change',e=>{try{localStorage.setItem('studioShorts.openaiQ',e.target.value)}catch(x){}});
 $('#shPlan').addEventListener('click',plan);$('#shFetch').addEventListener('click',fetchAll);
 $('#shClear').addEventListener('click',()=>{P().scenes.forEach(s=>{(s.shots||[]).forEach(sh=>dropMedia(s,sh));delete s.shots});save();render();info('Semua shot dihapus.')});
 const box=$('#shList'),find=el=>{const d=el.closest('[data-sh]');if(!d)return[];const s=P().scenes.find(x=>x.id===d.dataset.sc);return[s,s&&(s.shots||[]).find(x=>x.id===d.dataset.sh)]};
 box.addEventListener('change',async e=>{const [s,sh]=find(e.target);if(!sh)return;if(e.target.matches('[data-shcam]')){sh.cam=e.target.value;save()}
  if(e.target.matches('[data-shfile]')){const f=e.target.files[0];if(!f)return;if(f.size>150e6){toast('File terlalu besar (maks. 150 MB).');return}await setMedia(s,sh,f,f.type.startsWith('video')?'video':'image');sh.by='File sendiri';save();render()}});
 box.addEventListener('input',e=>{const [s,sh]=find(e.target);if(!sh)return;if(e.target.matches('[data-shq]'))sh.q=e.target.value;if(e.target.matches('[data-shp]'))sh.prompt=e.target.value;clearTimeout(box.t);box.t=setTimeout(()=>save(),600)});
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const [s,sh]=find(b);if(!sh)return;if(b.matches('[data-shrm]')){dropMedia(s,sh);save();render()}if(b.matches('[data-shpaste]'))pasteImg(s,sh);if(b.matches('[data-shcopy]'))S.copyText(sh.prompt||'');});
 render()}
mount();
new MutationObserver(()=>{const g=document.getElementById('sec-gaya');if(g&&g.classList.contains('on'))render()}).observe(document.getElementById('sec-gaya'),{attributes:true,attributeFilter:['class']});
window.__shots={draw,prep,preload,render,oaImg,aiImg,aiReady,aiWho};S.req();
}
