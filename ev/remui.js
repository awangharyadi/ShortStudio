/* Studio Shorts · Remotion inside the app: preview with @remotion/player and render the MP4 in the
   browser with @remotion/web-renderer, using the same composition as the studio-shorts-remotion project. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,esc,toast,optsHTML}=S;
const BASE=new URL('rem/',document.currentScript?document.currentScript.src:location.href).href;
let MOD=null;const lib=async()=>MOD||(MOD=await import(BASE+'web.js'));
const OPT=()=>{try{return JSON.parse(localStorage.getItem('studioShorts.remweb')||'{}')}catch(e){return{}}};
const saveOpt=o=>{try{localStorage.setItem('studioShorts.remweb',JSON.stringify(o))}catch(e){}};
let URLS=[];const freeUrls=()=>{URLS.forEach(u=>{try{URL.revokeObjectURL(u)}catch(e){}});URLS=[]};
const put=(f,b,mime)=>{const u=URL.createObjectURL(b instanceof Blob?b:new Blob([b],{type:mime||'application/octet-stream'}));URLS.push(u);return u};
const info=t=>{$('#rwInfo').textContent=t||''};
async function props(){if(!S.P.scenes.some(s=>(s.narr||'').trim()||(s.head||'').trim()))throw new Error('Belum ada scene.');freeUrls();const o=OPT();
 const r=await S.remProps(put,t=>info(t),{trans:o.trans||'campur',capPos:o.cap||'bawah',progress:o.progress!==false});return r.props}
let AC=null,OUT=null;
/* Render without this card's UI: used by other tabs (Prompt). Returns {blob,seconds}. */
async function renderBlob(o={}){if(!S.P.scenes.some(s=>(s.narr||'').trim()||(s.head||'').trim()))throw new Error('Belum ada scene.');const R=await lib();freeUrls();const op=OPT();
 const r=await S.remProps(put,o.onStep,{trans:op.trans||'campur',capPos:op.cap||'bawah',progress:op.progress!==false});const p=r.props;
 const chk=await R.check(p);if(chk&&chk.canRender===false)throw new Error('Browser ini belum bisa merender dengan Remotion: '+(chk.issues||[]).map(i=>i.message||i.type).join('; '));
 return R.render(p,{fontBase:BASE,signal:o.signal,onProgress:x=>{if(o.onProgress)o.onProgress(x.progress!=null?x.progress:x.frame/Math.max(1,x.total))}})}
async function preview(){const b=$('#rwPrev');b.disabled=true;try{info('Memuat Remotion…');const R=await lib();const p=await props();
 const ov=document.createElement('div');ov.id='rwOv';ov.innerHTML=`<div class="rwbox"><div class="rwhead"><b>Pratinjau Remotion</b><button class="btn sm" id="rwClose">Tutup</button></div><div id="rwPlayer"></div></div>`;document.body.appendChild(ov);
 const m=R.mountPlayer($('#rwPlayer'),p,BASE);info(`Pratinjau ${m.width}×${m.height}, ${m.seconds.toFixed(1)} dtk.`);
 const close=()=>{try{R.unmountPlayer()}catch(e){}ov.remove()};$('#rwClose').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close()})}
 catch(e){toast(e.message);info(e.message)}finally{b.disabled=false}}
async function render(){const b=$('#rwRender');if(AC){AC.abort();return}const t0=performance.now();
 try{b.textContent='Batal';info('Memuat Remotion…');const R=await lib();const p=await props();
  const chk=await R.check(p);if(chk&&chk.canRender===false)throw new Error('Browser ini belum bisa merender dengan Remotion: '+(chk.issues||[]).map(i=>i.message||i.type).join('; '));
  AC=new AbortController();info('Merender dengan Remotion…');$('#rwProg').style.width='0%';
  const r=await R.render(p,{fontBase:BASE,signal:AC.signal,onProgress:x=>{const pr=x.progress!=null?x.progress:x.frame/Math.max(1,x.total);$('#rwProg').style.width=(pr*100).toFixed(1)+'%';const el=(performance.now()-t0)/1000;const eta=pr>.03?el*(1-pr)/pr:0;info(`Merender ${Math.round(pr*100)}%${eta?` · sisa sekitar ${Math.ceil(eta)} dtk`:''}`)}});
  if(OUT)try{URL.revokeObjectURL(OUT.url)}catch(e){}OUT={blob:r.blob,url:URL.createObjectURL(r.blob)};
  $('#rwRes').hidden=false;$('#rwVid').src=OUT.url;info(`Selesai: MP4 ${(r.blob.size/1048576).toFixed(1)} MB · ${r.seconds.toFixed(1)} dtk video · dirender ${Math.round((performance.now()-t0)/1000)} dtk.`);toast('Video Remotion siap.')}
 catch(e){const msg=AC&&AC.signal.aborted?'Render dibatalkan.':String(e&&e.message||e);toast(msg);info(msg)}
 finally{AC=null;b.textContent='Render MP4 dengan Remotion';$('#rwProg').style.width='0%'}}
function mount(){const exp=$('#remExp');if(!exp||$('#rwCard'))return;const card=exp.closest('.card');const o=OPT();
 document.head.insertAdjacentHTML('beforeend',`<style>#rwOv{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
 .rwbox{background:var(--panel);border-radius:18px;padding:12px;width:min(92vw,520px);max-height:94vh;display:flex;flex-direction:column;gap:8px}.rwhead{display:flex;justify-content:space-between;align-items:center}
 #rwPlayer{flex:1;min-height:0;display:flex;justify-content:center}#rwPlayer>div{max-height:80vh}#rwVid{width:100%;max-height:420px;border-radius:12px;background:#000}</style>`);
 card.insertAdjacentHTML('beforebegin',`<div class="card" id="rwCard"><div class="ch"><h3>Remotion di browser</h3><span class="badge mute">Remotion 4</span></div>
  <p class="hint">Render memakai mesin Remotion langsung di aplikasi ini, tanpa Node atau terminal: judul beranimasi, caption per kata, transisi antar-scene, Ken Burns pada foto, suara, dan musik.</p>
  <div class="row2"><label>Transisi<select id="rwTrans">${optsHTML([['campur','Campur'],['fade','Pudar'],['slide','Geser'],['wipe','Sapu'],['potong','Potong langsung']],o.trans||'campur')}</select></label><label>Posisi caption<select id="rwCap">${optsHTML([['bawah','Bawah'],['tengah','Tengah']],o.cap||'bawah')}</select></label></div>
  <label class="tog"><span>Bilah progres di atas</span><input type="checkbox" class="sw-t" id="rwProgOn"${o.progress===false?'':' checked'}></label>
  <div class="btns"><button class="btn" id="rwPrev">Pratinjau</button><button class="btn primary" id="rwRender">Render MP4 dengan Remotion</button></div>
  <div class="prog"><i id="rwProg"></i></div><p class="hint" id="rwInfo">Buat suara di Audio dulu supaya caption ikut waktu suara.</p>
  <div id="rwRes" hidden><video id="rwVid" controls playsinline></video><div class="btns"><button class="btn primary" id="rwSave">Simpan MP4</button></div></div>
  <p class="hint">Remotion gratis untuk perorangan dan perusahaan dengan maksimal 3 karyawan (remotion.dev/license). Visual Sutradara AI (shot) belum ikut di render Remotion; pakai Render cepat di atas untuk itu.</p></div>`);
 const set=(k,v)=>{const x=OPT();x[k]=v;saveOpt(x)};
 $('#rwTrans').addEventListener('change',e=>set('trans',e.target.value));$('#rwCap').addEventListener('change',e=>set('cap',e.target.value));$('#rwProgOn').addEventListener('change',e=>set('progress',e.target.checked));
 $('#rwPrev').addEventListener('click',preview);$('#rwRender').addEventListener('click',render);
 $('#rwSave').addEventListener('click',()=>{if(OUT)S.saveFile(`${S.slugify(S.P.title||'video')}-remotion.mp4`,OUT.blob)})}
mount();
window.__remweb={preview,render,lib,renderBlob,OPT,saveOpt};
}
