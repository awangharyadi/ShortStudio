/* Studio Shorts · Publikasi › Unggah: hubungkan YouTube, Instagram dan TikTok lalu unggah otomatis lewat bridge lokal.
   Akses akun disimpan oleh bridge di komputer pengguna, tidak pernah di halaman ini. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,modal,closeModal,copyText,saveFile,slugify,fmtT}=S;
const IN_ART=!!S.IN_ART;
const BASE=/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(location.origin)?location.origin:'http://127.0.0.1:8765';
const PL=[
 {k:'yt',api:'youtube',name:'YouTube Shorts',ab:'Yt',col:'#ff0033',up:'https://studio.youtube.com/'},
 {k:'ig',api:'instagram',name:'Instagram Reels',ab:'Ig',col:'#d62976',up:'https://www.instagram.com/'},
 {k:'tt',api:'tiktok',name:'TikTok',ab:'Tt',col:'#111111',up:'https://www.tiktok.com/upload'}];
const LIM={ytTitle:100,ytDesc:5000,ytTags:500,ig:2200,tt:2200};

/* ---------- sections ---------- */
function addSub(sec,m){const el=document.getElementById('sec-'+sec);if(!el||el.querySelector(':scope>[data-sub="unggah"]'))return;
 el.querySelectorAll(':scope>.sub').forEach(s=>s.classList.remove('on'));
 el.insertAdjacentHTML('afterbegin',`<div class="sub on" data-sub="unggah" data-ownjob><div class="soc" data-m="${m}"></div></div>`)}
addSub('publikasi','create');addSub('cpub','clip');
if(S.SECS.publikasi){S.SECS.publikasi.subs=[['unggah','Unggah'],['kalender','Kalender']];S.SECS.publikasi.d='Hubungkan akun, biarkan AI menulis judul dan caption, lalu unggah ke YouTube Shorts, Instagram Reels, dan TikTok sekaligus.'}
if(S.SECS.cpub){S.SECS.cpub.subs=[['unggah','Unggah']];S.SECS.cpub.d='Unggah klip ke YouTube Shorts, Instagram Reels, dan TikTok sekaligus.'}
{const prev=window.__goAlias;window.__goAlias=(sec,sub)=>{let r=prev?prev(sec,sub):null;const s2=r?r[0]:sec,u2=r?r[1]:sub;
 if((s2==='publikasi'||s2==='cpub')&&/^(ringkas|ig|yt)$/.test(u2||''))r=[s2,'unggah'];
 const fs=r?r[0]:s2;if(fs==='publikasi'||fs==='cpub')setTimeout(()=>render(fs==='publikasi'?'create':'clip'),0);return r}}

document.head.insertAdjacentHTML('beforeend',`<style>
.soc .sacc{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.soc .sacc:last-of-type{border-bottom:0}
.soc .sab{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:13px}
.soc .sacc b{display:block;font-size:15px}.soc .sacc small{color:var(--mute);font-size:13px}
.soc .sacc small.on{color:#1e8e3e;font-weight:600}
.soc .soc-th{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}
.soc .soc-th>div:last-child{flex:1 1 240px;min-width:0}
.soc .soc-th .pv{flex:none;width:120px;align-self:flex-start;aspect-ratio:9/16;border-radius:10px;background:var(--soft2);overflow:hidden;display:grid;place-items:center;color:var(--mute);font-size:12px;text-align:center}
.soc .soc-th .pv.w{aspect-ratio:16/9;width:200px}
.soc .soc-th img{width:100%;height:100%;object-fit:cover;display:block}
.soc .sfh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.soc .sfh small{color:var(--mute);font-size:12px;font-variant-numeric:tabular-nums}.soc .sfh small.bad{color:var(--acc);font-weight:700}
.soc .splat{border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:12px}
.soc .splat h4{margin:0 0 8px;display:flex;align-items:center;gap:8px;font-size:15px}
.soc .splat h4 i{width:22px;height:22px;border-radius:6px;display:inline-grid;place-items:center;color:#fff;font-style:normal;font-size:10px;font-weight:800}
.soc .splat.off .sbody{display:none}
.soc .sjob{padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}.soc .sjob:last-child{border-bottom:0}
.soc .sjob .prog{margin-top:6px}.soc .sjob.err small{color:var(--acc)}
.soc .sjob a{font-weight:700}
.soc .slog{font-size:13px;color:var(--mute)}.soc .slog a{color:inherit}
.ssteps{margin:0 0 10px;padding-left:20px;font-size:14px;line-height:1.5}.ssteps li{margin:3px 0}
.ssteps code{background:var(--soft2);padding:1px 5px;border-radius:5px;font-size:12px;word-break:break-all}
</style>`);

/* ---------- state ---------- */
let PREF={};try{PREF=JSON.parse(localStorage.getItem('studioShorts.socPref')||'{}')||{}}catch(e){PREF={}}
const prefSave=()=>{try{localStorage.setItem('studioShorts.socPref',JSON.stringify(PREF))}catch(e){}};
const pref=k=>PREF[k]||(PREF[k]={yt:{on:true,privacy:'public',kids:false},ig:{on:true,feed:true},tt:{on:true,mode:'draft',privacy:'PUBLIC_TO_EVERYONE'}});
let CLIPST={};try{CLIPST=JSON.parse(localStorage.getItem('studioShorts.socClip')||'{}')||{}}catch(e){CLIPST={}}
const blank=()=>({yt:{title:'',desc:'',tags:''},ig:{caption:''},tt:{caption:''},thumb:{utama:'',pendukung:'',t:1},log:[]});
function st(m,key){if(m==='create'){const P=S.P;if(!P.soc||P.soc.pid!==P.pid){P.soc={...blank(),pid:P.pid}}return P.soc}
 if(!CLIPST[key])CLIPST[key]=blank();return CLIPST[key]}
function persist(m){if(m==='create'){try{S.changed(false)}catch(e){}}else{try{const ks=Object.keys(CLIPST);ks.slice(0,-30).forEach(k=>delete CLIPST[k]);localStorage.setItem('studioShorts.socClip',JSON.stringify(CLIPST))}catch(e){}}}

/* ---------- what is being uploaded ---------- */
async function source(m){
 if(m==='create'){const P=S.P,k=P.kk||{};let r=S.lastRender;if(!r){try{const x=await S.mGet('lastRender');if(x&&x.blob)r=x}catch(e){}}
  const scenes=(P.scenes||[]).map(s=>s.narr||'').join(' ').trim();
  return{m,key:'create',title:(k.judul||P.title||k.topik||'').trim(),text:(k.naskah||scenes||'').slice(0,2500),kat:k.kategori||'',lang:k.bahasa||'Indonesia',
   blob:r&&r.blob,ext:r&&r.ext,wide:P.aspect==='16:9',goto:['ekspor','render'],gotoL:'Buka Render'}}
 const C=S.C,clips=(C&&C.clips)||[];if(!clips.length)return{m,key:'',empty:'Belum ada klip. Buat klip dulu.',goto:['csumber'],gotoL:'Buat klip'};
 let i=C.sel>=0&&clips[C.sel]?C.sel:0;const c=clips[i];let text='';try{const inf=S.cInfo(c);text=inf.segs.map(([a,b])=>(C.words||[]).filter(w=>w.s<b&&w.e>a).map(w=>w.t).join(' ')).join(' … ').slice(0,2500)}catch(e){}
 return{m,key:c.id,idx:i,title:(c.title||'Klip '+(i+1)).trim(),text,kat:'',lang:'Indonesia',blob:c.out&&c.out.blob,ext:c.out&&c.out.ext,wide:c.fmt==='16:9',
  options:clips.map((x,j)=>[j,`${j+1}. ${(x.title||'Klip '+(j+1)).slice(0,50)}${x.out?' · siap':''}`]),goto:['cklip'],gotoL:'Render klip'}}

/* ---------- accounts ---------- */
let STATUS=null;
async function api(path,opt={}){const r=await fetch(BASE+path,{cache:'no-store',...opt});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.detail||`Bridge menjawab ${r.status}`);return j}
async function loadStatus(){if(IN_ART){STATUS=null;return null}try{STATUS=await api('/social/status')}catch(e){STATUS={err:/Failed to fetch|NetworkError|Load failed/i.test(e.message)?'Bridge belum jalan atau versinya lama. Tutup lalu buka lagi "Buka Studio Shorts.command".':e.message}}return STATUS}
const conn=k=>{const p=PL.find(x=>x.k===k);return !!(STATUS&&STATUS[p.api]&&STATUS[p.api].connected)};

const STEPS={
 youtube:r=>`<ol class="ssteps">
  <li>Buka <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">Google Cloud Console</a> dan buat project baru (gratis).</li>
  <li>Buka <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">YouTube Data API v3</a>, tekan <b>Enable</b>.</li>
  <li>Buka <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">OAuth consent screen</a>: tipe <b>External</b>, isi nama aplikasi dan email. Di <b>Audience › Test users</b> tambahkan email Google channel kamu.</li>
  <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Credentials</a> › <b>Create credentials › OAuth client ID</b> › jenis <b>Desktop app</b>. Salin Client ID dan Client secret ke bawah.</li>
  <li>Tekan <b>Simpan</b>, lalu <b>Hubungkan</b> dan login dengan akun channel. Alamat kembali yang dipakai: <code>${esc(r||BASE+'/oauth/youtube')}</code></li></ol>
  <p class="hint">Selama project Google belum lolos audit YouTube API, video yang diunggah lewat API dikunci <b>Pribadi</b>. Ajukan audit gratis lewat formulir <a href="https://support.google.com/youtube/contact/yt_api_form" target="_blank" rel="noopener">YouTube API Services Audit</a> agar bisa langsung publik. Thumbnail kustom butuh channel yang sudah verifikasi nomor HP.</p>`,
 instagram:()=>`<ol class="ssteps">
  <li>Pastikan akun Instagram bertipe <b>Bisnis</b> atau <b>Kreator</b>.</li>
  <li>Buka <a href="https://developers.facebook.com/apps/creation/" target="_blank" rel="noopener">Meta for Developers</a> › <b>Create app</b>, pilih kasus penggunaan <b>Manage messaging &amp; content on Instagram</b>.</li>
  <li>Di <b>Instagram › API setup with Instagram login</b>, tekan <b>Add account</b> lalu login ke akun Instagram kamu.</li>
  <li>Tekan <b>Generate token</b> di samping akun itu, setujui izin <b>instagram_business_content_publish</b>, lalu salin tokennya ke bawah.</li>
  <li>Tekan <b>Simpan</b>. Studio Shorts memeriksa token, menampilkan nama akun, dan memperpanjang token otomatis.</li></ol>
  <p class="hint">Sampul Reels diambil dari detik video yang kamu pilih di Thumbnail, karena Instagram hanya menerima sampul berupa alamat web publik.</p>`,
 tiktok:(r)=>`<ol class="ssteps">
  <li>Buka <a href="https://developers.tiktok.com/apps/" target="_blank" rel="noopener">TikTok for Developers</a> › <b>Manage apps › Connect an app</b>.</li>
  <li>Tambahkan produk <b>Login Kit</b> dan <b>Content Posting API</b> (nyalakan <b>Direct Post</b>). Centang scope <b>user.info.basic</b>, <b>video.upload</b>, <b>video.publish</b>.</li>
  <li>Di Login Kit pilih platform <b>Desktop</b> dan isi Redirect URI: <code>${esc(r||BASE+'/oauth/tiktok')}</code></li>
  <li>Selama belum diaudit, aktifkan <b>Sandbox</b> dan tambahkan akun TikTok kamu sebagai <b>Target user</b>.</li>
  <li>Salin Client key dan Client secret ke bawah, tekan <b>Simpan</b>, lalu <b>Hubungkan</b>.</li></ol>
  <p class="hint">Aplikasi TikTok yang belum diaudit hanya boleh memposting sebagai <b>Hanya saya</b>. Karena itu pilihan bawaannya <b>Draf ke aplikasi TikTok</b>: video masuk ke kotak masuk TikTok, lalu kamu terbitkan publik dari HP dengan satu ketukan.</p>`};

function accModal(k){const p=PL.find(x=>x.k===k),s=(STATUS&&STATUS[p.api])||{};
 const fields={youtube:`<label>Client ID<input type="text" id="sxA" autocomplete="off" spellcheck="false" placeholder="${s.configured?'Tersimpan · isi untuk mengganti':'xxxx.apps.googleusercontent.com'}"></label><label>Client secret<input type="password" id="sxB" autocomplete="off" placeholder="${s.configured?'Tersimpan':'GOCSPX-…'}"></label>`,
  instagram:`<label>Access token Instagram<input type="password" id="sxA" autocomplete="off" placeholder="${s.configured?'Tersimpan · isi untuk mengganti':'IGAA…'}"></label>`,
  tiktok:`<label>Client key<input type="text" id="sxA" autocomplete="off" spellcheck="false" placeholder="${s.configured?'Tersimpan · isi untuk mengganti':''}"></label><label>Client secret<input type="password" id="sxB" autocomplete="off" placeholder="${s.configured?'Tersimpan':''}"></label>
   <label>Redirect URI<input type="text" id="sxC" spellcheck="false" value="${esc(s.redirect||BASE+'/oauth/tiktok')}"></label><label class="tog"><span>PKCE (wajib untuk platform Desktop)</span><input type="checkbox" class="sw-t" id="sxD"${s.pkce!==false?' checked':''}></label>`}[p.api];
 modal(`Atur ${p.name}`,`${STEPS[p.api](s.redirect)}<div class="soc-form">${fields}</div><p class="hint">Kunci dan token disimpan bridge di komputer ini (<code>~/.studio-shorts/social.json</code>), tidak di halaman dan tidak di file proyek.</p><p class="hint" id="sxInfo"></p>`,
  [{label:'Tutup'},{label:'Simpan',primary:true,fn:async()=>{await saveAcc(p);return false}}]);}
async function saveAcc(p){const v=id=>{const el=$('#'+id);return el?(el.type==='checkbox'?el.checked:el.value.trim()):''};const info=t=>{const el=$('#sxInfo');if(el)el.textContent=t};
 const body={platform:p.api};if(p.api==='youtube'){body.client_id=v('sxA');body.client_secret=v('sxB')}else if(p.api==='instagram'){body.token=v('sxA')}else{body.client_key=v('sxA');body.client_secret=v('sxB');body.redirect=v('sxC');body.pkce=v('sxD')}
 if(p.api==='instagram'&&!body.token&&!(STATUS&&STATUS.instagram&&STATUS.instagram.configured)){info('Tempel access token dulu.');return}
 info('Menyimpan…');try{const j=await api('/social/config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});await loadStatus();
  if(p.api==='instagram'){closeModal();toast(`Instagram terhubung: @${j.name}${j.type&&!/BUSINESS|CREATOR|MEDIA_CREATOR/i.test(j.type)?' (bukan akun Bisnis/Kreator, unggah Reels bisa ditolak)':''}`);render(CURM)}
  else{closeModal();render(CURM);toast('Tersimpan. Tekan Hubungkan untuk login.')}}catch(e){info(e.message)}}
let polling=0;
function connect(k){const p=PL.find(x=>x.k===k);const w=window.open(BASE+`/social/${p.api}/auth`,'_blank');if(!w){toast('Jendela login diblokir browser. Izinkan pop-up untuk halaman ini.');return}
 toast(`Login ${p.name} di tab baru. Halaman ini menunggu…`);const my=++polling,t0=Date.now();
 const tick=async()=>{if(my!==polling)return;await loadStatus();if(conn(k)){render(CURM);toast(`${p.name} terhubung.`);return}if(Date.now()-t0<300000)setTimeout(tick,2500)};setTimeout(tick,3000)}
async function disconnect(k){const p=PL.find(x=>x.k===k);try{await api('/social/disconnect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({platform:p.api})});await loadStatus();render(CURM);toast(`${p.name} diputus. Kunci dan token dihapus dari komputer ini.`)}catch(e){toast(e.message)}}

/* ---------- thumbnail ---------- */
const THUMBS=new Map(),TURL=new Map();
/* cache per project; for Buat video the thumbnail is shared with Ekspor › Thumbnail and the newest one wins */
const tk=v=>`${(S.P&&S.P.pid)||''}:${v.key}`,tAge=b=>(b&&b.lastModified)||0;
async function thumbOf(v){const key=tk(v);if(THUMBS.has(key))return THUMBS.get(key);let b=null;try{b=await S.mGet('socthumb:'+v.key)}catch(e){}
 if(v.m==='create'){let kb=null;try{kb=await S.mGet('kkthumb')}catch(e){}if(kb&&(!b||tAge(kb)>tAge(b)))b=kb}THUMBS.set(key,b||null);return b||null}
async function setThumb(v,b){const f=new File([b],'thumbnail.jpg',{type:b.type||'image/jpeg',lastModified:Date.now()});const key=tk(v);THUMBS.set(key,f);if(TURL.has(key)){URL.revokeObjectURL(TURL.get(key));TURL.delete(key)}
 try{await S.mPut('socthumb:'+v.key,f)}catch(e){}if(v.m==='create'){try{await S.mPut('kkthumb',f)}catch(e){}window.dispatchEvent(new CustomEvent('ss-thumb',{detail:{from:'soc'}}))}}
window.addEventListener('ss-thumb',e=>{if(e.detail&&e.detail.from==='soc')return;for(const k of [...THUMBS.keys()])if(/:create$/.test(k)){THUMBS.delete(k);if(TURL.has(k)){URL.revokeObjectURL(TURL.get(k));TURL.delete(k)}}});
function frameAt(blob,t){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),vd=document.createElement('video');vd.muted=true;vd.playsInline=true;vd.preload='auto';
 const done=(x,e)=>{URL.revokeObjectURL(u);vd.removeAttribute('src');e?rej(e):res(x)};vd.onerror=()=>done(null,new Error('Video tidak bisa dibaca untuk mengambil frame.'));
 vd.onloadedmetadata=()=>{vd.currentTime=Math.min(Math.max(.05,t),Math.max(.05,(vd.duration||1)-.1))};
 vd.onseeked=()=>{const cv=document.createElement('canvas');cv.width=vd.videoWidth;cv.height=vd.videoHeight;cv.getContext('2d').drawImage(vd,0,0);done(cv)};vd.src=u})}
/* the words are drawn by the app, so they are always sharp and spelled right */
async function compose(src,wide,utama,pendukung){const [w,h]=wide?[1280,720]:[1080,1920];const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
 const iw=src.width,ih=src.height,sc=Math.max(w/iw,h/ih);c.drawImage(src,(w-iw*sc)/2,(h-ih*sc)/2,iw*sc,ih*sc);
 const g=c.createLinearGradient(0,h*.42,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');c.fillStyle=g;c.fillRect(0,0,w,h);
 const U=String(utama||'').toUpperCase().trim(),Pd=String(pendukung||'').trim();try{await document.fonts.load(`${Math.round(w*.1)}px Anton`)}catch(e){}
 if(U){const wrap=(t,fs,maxW)=>{c.font=`${fs}px Anton, Impact, sans-serif`;const out=[];let line='';for(const wd of t.split(/\s+/)){const tt=line?line+' '+wd:wd;if(c.measureText(tt).width>maxW&&line){out.push(line);line=wd}else line=tt}if(line)out.push(line);return out};
  let fs=Math.round(w*(wide?.11:.14)),L=wrap(U,fs,w*.88);while((L.length>3||L.some(l=>c.measureText(l).width>w*.92))&&fs>36){fs-=6;L=wrap(U,fs,w*.88)}
  const y0=h*(wide?.88:.84)-L.length*fs*1.05-(Pd?fs*.55:0);c.textAlign='center';c.textBaseline='top';c.lineJoin='round';
  L.forEach((ln,i)=>{const y=y0+i*fs*1.05;c.font=`${fs}px Anton, Impact, sans-serif`;c.lineWidth=fs*.14;c.strokeStyle='#000';c.strokeText(ln,w/2,y);c.fillStyle=i===0?'#FFD23F':'#fff';c.fillText(ln,w/2,y)});
  if(Pd){const ps=Math.round(fs*.42),y=y0+L.length*fs*1.05+fs*.1;c.font=`700 ${ps}px Poppins, Arial, sans-serif`;const tw=Math.min(c.measureText(Pd).width,w*.9);c.fillStyle='#E8452C';c.fillRect(w/2-tw/2-ps*.5,y-ps*.15,tw+ps,ps*1.35);c.fillStyle='#fff';c.fillText(Pd,w/2,y,w*.9)}}
 let q=.9,b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));while(b&&b.size>1.9e6&&q>.5){q-=.1;b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q))}return b}

/* ---------- AI: viral titles and captions ---------- */
function guide(v){return `Kamu adalah ahli pertumbuhan YouTube Shorts, Instagram Reels, dan TikTok di Indonesia. Tulis metadata unggahan yang memaksimalkan klik, tonton sampai habis, simpan, dan bagikan, tanpa clickbait yang menipu.
Video: "${v.title||'(tanpa judul)'}"${v.kat?`, kategori ${v.kat}`:''}. Bahasa penonton: ${v.lang||'Indonesia'}.
Isi video (naskah/transkrip): ${String(v.text||'').slice(0,2200)||'(tidak ada, simpulkan dari judul)'}

Aturan:
${v.wide?`YOUTUBE (video mendatar biasa, bukan Shorts)
- judul maks 70 karakter: kata kunci utama di depan, memancing rasa penasaran atau janji manfaat yang spesifik. Tanpa #Shorts.
- deskripsi: 2 kalimat hook berisi kata kunci, lalu 1 paragraf ringkasan isi, ajakan subscribe dan komentar, baris terakhir 3 tagar relevan.`:`YOUTUBE SHORTS
- judul maks 70 karakter: kata kunci utama di depan, memancing rasa penasaran atau janji manfaat yang spesifik (angka, kontras, pertanyaan). Akhiri dengan " #Shorts".
- deskripsi: baris pertama kalimat hook berisi kata kunci; 2 kalimat ringkas isi; ajakan subscribe dan komentar; baris terakhir 3 tagar relevan.`}
- tags: 12 sampai 15 kata kunci pencarian (campur umum dan spesifik, bahasa Indonesia), tanpa tanda pagar.
INSTAGRAM REELS
- caption: 125 karakter pertama adalah hook terkuat (tampil sebelum "selengkapnya"); lalu 2 sampai 4 baris pendek bernilai (pakai baris baru, emoji secukupnya); ajakan simpan atau bagikan ke teman; satu pertanyaan untuk komentar; kata kunci alami untuk pencarian Instagram; terakhir 3 sampai 5 tagar spesifik niche, tanpa #fyp.
TIKTOK
- caption: 1 sampai 2 kalimat (maks 150 karakter sebelum tagar) berisi hook dan kata kunci yang dicari orang di TikTok, ditutup pertanyaan pancingan komentar; lalu 3 sampai 5 tagar (campur niche dan topik luas).
THUMBNAIL
- utama: maks 4 kata yang bikin penasaran, beda dari judul. pendukung: maks 5 kata.
Semua teks dalam bahasa ${v.lang||'Indonesia'}.
JSON: {"yt":{"title":"...","desc":"...","tags":["..."]},"ig":{"caption":"..."},"tt":{"caption":"..."},"thumb":{"utama":"...","pendukung":"..."}}`}
function heur(v){const t=(v.title||'Video baru').trim(),w=t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,'').split(/\s+/).filter(x=>x.length>3).slice(0,4),tags=w.map(x=>'#'+x).join(' ');
 return{yt:{title:v.wide?t.slice(0,100):(t.slice(0,90)+' #Shorts'),desc:`${t}\n\nTonton sampai habis, lalu tulis pendapatmu di komentar. Subscribe untuk video berikutnya.\n\n${tags}`,tags:w},ig:{caption:`${t} 👇\n\nSimpan video ini dan bagikan ke teman yang perlu tahu.\nMenurutmu bagaimana?\n\n${tags}`},tt:{caption:`${t}. Kamu setuju? ${tags}`},thumb:{utama:t.split(' ').slice(0,4).join(' '),pendukung:''}}}
async function aiWrite(m){const v=CURV;if(!v)return;const b=$('#socAi');if(b){b.disabled=true;b.textContent='AI menulis…'}
 const s=st(m,v.key);let j=null,note='';
 try{if(S.aiOK())j=await S.aiJSON(guide(v));else note='AI belum aktif, jadi teks dibuat dari judul. Aktifkan AI di Clipper › Setelan › AI untuk hasil lebih baik.'}catch(e){note='AI gagal ('+e.message+'). Teks dibuat dari judul.'}
 if(!j||typeof j!=='object')j=heur(v);
 const str=x=>String(x==null?'':x).trim();
 s.yt.title=str(j.yt&&j.yt.title).slice(0,LIM.ytTitle)||s.yt.title;s.yt.desc=str(j.yt&&j.yt.desc)||s.yt.desc;
 const tg=j.yt&&j.yt.tags;s.yt.tags=(Array.isArray(tg)?tg:str(tg).split(',')).map(x=>str(x).replace(/^#/,'')).filter(Boolean).join(', ')||s.yt.tags;
 s.ig.caption=str(j.ig&&j.ig.caption)||s.ig.caption;s.tt.caption=str(j.tt&&j.tt.caption)||s.tt.caption;
 if(j.thumb){s.thumb.utama=str(j.thumb.utama)||s.thumb.utama;s.thumb.pendukung=str(j.thumb.pendukung)}
 if(m==='create'&&s.ig.caption){S.P.postCap=s.ig.caption;const pc=$('#postCap');if(pc)pc.value=s.ig.caption}
 persist(m);await render(m);toast(note||'Judul, deskripsi, caption, dan teks thumbnail sudah diisi. Periksa lalu ubah bila perlu.')}

/* ---------- rendering ---------- */
let CURM='create',CURV=null;
const cnt=(n,max)=>`<small class="${n>max?'bad':''}">${n.toLocaleString('id-ID')}/${max.toLocaleString('id-ID')}</small>`;
function fld(path,label,val,max,rows){const id='sf_'+path.replace('.','_');return `<label for="${id}"><span class="sfh"><span>${label}</span>${cnt(val.length,max)}</span>${rows?`<textarea id="${id}" rows="${rows}" data-sf="${path}">${esc(val)}</textarea>`:`<input type="text" id="${id}" data-sf="${path}" value="${esc(val)}">`}</label>`}
async function render(m){CURM=m;const box=document.querySelector(`.soc[data-m="${m}"]`);if(!box)return;
 const v=await source(m);CURV=v;if(!IN_ART&&!STATUS)await loadStatus();
 if(v.empty){box.innerHTML=`<div class="note info"><b>Belum ada yang bisa diunggah</b><span>${esc(v.empty)}</span><button class="btn sm" data-sgo="${v.goto.join('/')}">${v.gotoL}</button></div>`;return}
 const s=st(m,v.key),pf=pref(m),th=await thumbOf(v);let tu='';if(th){const key=tk(v);if(!TURL.has(key))TURL.set(key,URL.createObjectURL(th));tu=TURL.get(key)}
 const vidOK=!!v.blob,mp4=/mp4/i.test(v.ext||'');
 const acc=IN_ART?`<div class="note info"><b>Unggah otomatis jalan di versi lokal</b><span>Akses akun YouTube, Instagram, dan TikTok disimpan oleh bridge di komputer kamu, jadi tombol unggah hanya ada saat Studio Shorts dibuka dari <b>Buka Studio Shorts.command</b>. Di sini AI tetap menulis teks; unduh video dan thumbnail lalu unggah manual.</span></div>`
  :STATUS&&STATUS.err?`<div class="note"><b>Bridge tidak terjangkau</b><span>${esc(STATUS.err)}</span><button class="btn sm" data-sact="retry">Coba lagi</button></div>`
  :PL.map(p=>{const a=(STATUS&&STATUS[p.api])||{};return `<div class="sacc"><span class="sab" style="background:${p.col}">${p.ab}</span><div><b>${p.name}</b><small class="${a.connected?'on':''}">${a.connected?'Terhubung'+(a.name?' · '+esc(a.name):''):a.configured?(p.api==='instagram'?'Token tersimpan, belum terverifikasi':'Kunci tersimpan, belum login'):'Belum diatur'}</small></div>
   <div class="btns" style="margin:0">${a.connected?`<button class="btn sm" data-sact="disc" data-k="${p.k}">Putuskan</button>`:p.api!=='instagram'&&a.configured?`<button class="btn sm primary" data-sact="conn" data-k="${p.k}">Hubungkan</button>`:''}<button class="btn sm" data-sact="setup" data-k="${p.k}">${a.configured?'Atur':'Atur akun'}</button></div></div>`}).join('');
 const pick=v.options&&v.options.length>1?`<label>Klip<select data-ssel>${v.options.map(([i,t])=>`<option value="${i}"${i===v.idx?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`:'';
 const vid=vidOK?`<p class="hint">${esc(v.title||'Video')} · ${(v.ext||'mp4').toUpperCase()} · ${(v.blob.size/1048576).toFixed(1)} MB${mp4?'':' · Instagram butuh MP4, pilih format MP4 saat render'}</p>`
  :`<div class="note"><b>Video belum dirender</b><span>Render dulu, lalu kembali ke sini.</span><button class="btn sm" data-sgo="${v.goto.join('/')}">${v.gotoL}</button></div>`;
 const plat=(p,body)=>{const on=pf[p.k].on;return `<div class="splat${on?'':' off'}"><label class="tog"><h4><i style="background:${p.col}">${p.ab}</i>${p.name}</h4><input type="checkbox" class="sw-t" data-spf="${p.k}.on"${on?' checked':''}></label><div class="sbody">${body}</div></div>`};
 const sel=(path,opts,val)=>`<select data-spf="${path}">${opts.map(([k,l])=>`<option value="${k}"${k===val?' selected':''}>${l}</option>`).join('')}</select>`;
 box.innerHTML=`
 <div class="card"><h3>1 · Akun</h3>${acc}</div>
 <div class="card"><h3>2 · Video dan thumbnail</h3>${pick}${vid}
  <div class="soc-th"><div class="pv${v.wide?' w':''}">${tu?`<img src="${tu}" alt="Thumbnail">`:'Belum ada thumbnail'}</div><div>
   <div class="row2"><label>Tulisan utama<input type="text" data-sf="thumb.utama" value="${esc(s.thumb.utama)}" placeholder="Maks 4 kata"></label><label>Tulisan pendukung<input type="text" data-sf="thumb.pendukung" value="${esc(s.thumb.pendukung)}" placeholder="Opsional"></label></div>
   <label>Ambil frame dari detik ke<input type="number" min="0" step="0.5" data-sf="thumb.t" value="${+s.thumb.t||1}"></label>
   <div class="btns"><button class="btn" data-sact="grab"${vidOK?'':' disabled'}>Buat dari frame video</button>${m==='create'?`<button class="btn" data-sgo="ekspor/thumb">Buat dengan AI gambar</button>`:''}<label class="btn">Pakai gambar sendiri<input type="file" accept="image/*" data-soc-th hidden></label>${tu?`<button class="btn" data-sact="tdl">Unduh</button>`:''}</div>
   <p class="hint">YouTube memakai gambar ini sebagai thumbnail. Instagram dan TikTok memakai frame di detik yang dipilih sebagai sampul.</p></div></div></div>
 <div class="card"><h3>3 · Judul dan caption</h3>
  <p class="hint">AI menulis judul, deskripsi, tag, caption, dan tagar khusus tiap platform dengan pola yang terbukti menaikkan klik, simpan, dan komentar. Semuanya bisa kamu ubah.</p>
  <div class="btns"><button class="btn primary" id="socAi" data-sact="ai">${s.yt.title||s.ig.caption?'Tulis ulang dengan AI':'Tulis otomatis dengan AI'}</button></div>
  ${plat(PL[0],`${fld('yt.title','Judul',s.yt.title,LIM.ytTitle)}${fld('yt.desc','Deskripsi',s.yt.desc,LIM.ytDesc,5)}${fld('yt.tags','Tag (pisahkan dengan koma)',s.yt.tags,LIM.ytTags)}
   <div class="row2"><label>Visibilitas${sel('yt.privacy',[['public','Publik'],['unlisted','Tidak publik'],['private','Pribadi']],pf.yt.privacy)}</label><label class="tog" style="align-self:end"><span>Konten anak</span><input type="checkbox" class="sw-t" data-spf="yt.kids"${pf.yt.kids?' checked':''}></label></div>`)}
  ${plat(PL[1],`${fld('ig.caption','Caption',s.ig.caption,LIM.ig,6)}<label class="tog"><span>Tampilkan juga di grid profil</span><input type="checkbox" class="sw-t" data-spf="ig.feed"${pf.ig.feed?' checked':''}></label>`)}
  ${plat(PL[2],`${fld('tt.caption','Caption',s.tt.caption,LIM.tt,4)}
   <div class="row2"><label>Cara kirim${sel('tt.mode',[['draft','Draf ke aplikasi TikTok'],['direct','Langsung terbit']],pf.tt.mode)}</label><label>Privasi (langsung terbit)${sel('tt.privacy',[['PUBLIC_TO_EVERYONE','Publik'],['MUTUAL_FOLLOW_FRIENDS','Teman'],['FOLLOWER_OF_CREATOR','Pengikut'],['SELF_ONLY','Hanya saya']],pf.tt.privacy)}</label></div>`)}
 </div>
 <div class="card"><h3>4 · Unggah</h3>
  ${IN_ART?`<div class="btns"><button class="btn primary" data-sact="vdl"${vidOK?'':' disabled'}>Unduh video</button><button class="btn" data-sact="copy" data-k="yt">Salin teks YouTube</button><button class="btn" data-sact="copy" data-k="ig">Salin caption Instagram</button><button class="btn" data-sact="copy" data-k="tt">Salin caption TikTok</button></div>`
  :`<div class="btns"><button class="btn primary" id="socGo" data-sact="go">Unggah sekarang</button><button class="btn" data-sact="vdl"${vidOK?'':' disabled'}>Unduh video</button></div>`}
  <p class="hint" id="socNote">${IN_ART?'':esc(readyNote(v,pf))}</p><div id="socJobs"></div>
  ${s.log&&s.log.length?`<div class="slog"><b>Riwayat unggahan</b>${s.log.slice(-6).reverse().map(x=>`<div>${esc(new Date(x.at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}))} · ${esc(x.name)} · ${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">buka</a>`:''} ${esc(x.msg||'')}</div>`).join('')}</div>`:''}
 </div>`;
 renderJobs()}
function readyNote(v,pf){const on=PL.filter(p=>pf[p.k].on);if(!v.blob)return 'Render video dulu.';if(!on.length)return 'Nyalakan minimal satu platform.';
 const miss=on.filter(p=>!conn(p.k));return miss.length?`Belum terhubung: ${miss.map(p=>p.name).join(', ')}. Platform itu dilewati.`:`Siap diunggah ke ${on.map(p=>p.name).join(', ')}.`}

/* ---------- uploading ---------- */
const JOBS=[];
function renderJobs(){const box=$('#socJobs');if(!box)return;box.innerHTML=JOBS.filter(j=>j.m===CURM).map(j=>`<div class="sjob${j.state==='error'?' err':''}"><b>${esc(j.name)}</b> · <small>${esc(j.msg||'')}</small>${j.url?` · <a href="${esc(j.url)}" target="_blank" rel="noopener">Lihat postingan</a>`:''}${j.state==='running'?`<div class="prog"><i style="width:${j.progress||0}%"></i></div>`:''}</div>`).join('')}
async function stage(blob,type){const r=await fetch(BASE+'/social/stage',{method:'POST',headers:{'Content-Type':type},body:blob});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.detail||'Bridge menolak file.');return j.file}
let busy=false;
async function publish(m){if(busy)return;const v=CURV,pf=pref(m),s=st(m,v.key);if(!v||!v.blob){toast('Render video dulu.');return}
 await loadStatus();if(STATUS&&STATUS.err){toast(STATUS.err);render(m);return}
 let todo=PL.filter(p=>pf[p.k].on&&conn(p.k));if(!todo.length){toast('Hubungkan minimal satu akun yang dinyalakan.');return}
 const mp4=/mp4/i.test(v.ext||'');if(!mp4&&todo.some(p=>p.k==='ig')){toast('Instagram dilewati: butuh video MP4.');todo=todo.filter(p=>p.k!=='ig')}
 const bad=[];if(todo.some(p=>p.k==='yt')&&!s.yt.title.trim())bad.push('judul YouTube kosong');if(s.yt.title.length>LIM.ytTitle)bad.push('judul YouTube terlalu panjang');
 if(s.ig.caption.length>LIM.ig||s.tt.caption.length>LIM.tt)bad.push('caption terlalu panjang');if(((s.ig.caption.match(/#[\p{L}\p{N}_]+/gu)||[]).length)>30)bad.push('Instagram maks 30 tagar');
 if(bad.length){toast('Periksa dulu: '+bad.join(', ')+'.');return}
 busy=true;const btn=$('#socGo');if(btn){btn.disabled=true;btn.textContent='Mengunggah…'}
 const mine=todo.map(p=>({m,k:p.k,name:p.name,state:'running',progress:0,msg:'Mengirim video ke bridge…',url:''}));JOBS.splice(0,JOBS.length,...JOBS.filter(j=>j.m!==m),...mine);renderJobs();
 try{const file=await stage(v.blob,mp4?'video/mp4':'video/webm');let thumb='';const th=await thumbOf(v);if(th)thumb=await stage(th,'image/jpeg');
  const off=Math.round((+s.thumb.t||1)*1000),tags=s.yt.tags.split(',').map(x=>x.trim()).filter(Boolean);
  await Promise.all(mine.map(async j=>{const p=PL.find(x=>x.k===j.k);const meta={platform:p.api,file,thumb_offset:off,ai:true,lang:/inggris|english/i.test(v.lang)?'en':'id'};
   if(j.k==='yt')Object.assign(meta,{title:s.yt.title,description:s.yt.desc,tags,privacy:pf.yt.privacy,kids:pf.yt.kids,thumb});
   if(j.k==='ig')Object.assign(meta,{caption:s.ig.caption,feed:pf.ig.feed});
   if(j.k==='tt')Object.assign(meta,{caption:s.tt.caption,mode:pf.tt.mode,privacy:pf.tt.privacy});
   try{const r=await api('/social/publish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)});j.msg='Mulai mengunggah…';renderJobs();
    for(;;){await new Promise(r=>setTimeout(r,1500));let x;try{x=await api('/social/job?id='+r.job)}catch(e){j.msg='Menunggu bridge…';renderJobs();continue}
     Object.assign(j,{state:x.state,progress:x.progress,msg:x.msg,url:x.url||''});renderJobs();if(x.state!=='running')break}}
   catch(e){Object.assign(j,{state:'error',msg:e.message})}
   if(j.state==='done'){s.log=(s.log||[]).concat({at:Date.now(),name:j.name,url:j.url,msg:''}).slice(-20);persist(m)}renderJobs()}));
  const ok=mine.filter(j=>j.state==='done').length;toast(ok===mine.length?'Semua unggahan selesai.':`${ok} dari ${mine.length} unggahan selesai. Lihat pesan di bawah tombol.`)}
 catch(e){mine.forEach(j=>{if(j.state==='running')Object.assign(j,{state:'error',msg:e.message})});renderJobs();toast(e.message)}
 finally{busy=false;const b=$('#socGo');if(b){b.disabled=false;b.textContent='Unggah sekarang'}}}

/* ---------- events ---------- */
const inSoc=el=>el&&el.closest&&el.closest('.soc');
document.addEventListener('input',e=>{const el=e.target;if(!inSoc(el)||!CURV)return;
 if(el.dataset.sf){const [a,b]=el.dataset.sf.split('.');const s=st(CURM,CURV.key);s[a][b]=b==='t'?Math.max(0,+el.value||0):el.value;
  const small=el.closest('label')&&el.closest('label').querySelector('.sfh small');const max={'yt.title':LIM.ytTitle,'yt.desc':LIM.ytDesc,'yt.tags':LIM.ytTags,'ig.caption':LIM.ig,'tt.caption':LIM.tt}[el.dataset.sf];
  if(small&&max){small.outerHTML=cnt(el.value.length,max)}
  if(CURM==='create'&&el.dataset.sf==='ig.caption'){S.P.postCap=el.value;const pc=$('#postCap');if(pc)pc.value=el.value}
  clearTimeout(inSoc.t);inSoc.t=setTimeout(()=>persist(CURM),400)}});
document.addEventListener('change',async e=>{const el=e.target;if(!inSoc(el)||!CURV)return;
 if(el.dataset.spf){const [a,b]=el.dataset.spf.split('.');pref(CURM)[a][b]=el.type==='checkbox'?el.checked:el.value;prefSave();if(b==='on')el.closest('.splat').classList.toggle('off',!el.checked);const n=$('#socNote');if(n&&!IN_ART)n.textContent=readyNote(CURV,pref(CURM));return}
 if(el.matches('[data-ssel]')){try{S.cSelect?S.cSelect(+el.value):(S.C.sel=+el.value)}catch(x){S.C.sel=+el.value}render(CURM);return}
 if(el.matches('[data-soc-th]')&&el.files[0]){const f=el.files[0];try{const bm=await createImageBitmap(f);const b=await compose(bm,CURV.wide,'','');await setThumb(CURV,b);render(CURM);toast('Thumbnail dipasang.')}catch(x){toast('Gambar tidak bisa dibaca.')}}});
document.addEventListener('click',async e=>{const el=e.target.closest&&e.target.closest('[data-sact],[data-sgo]');if(!el||!inSoc(el))return;e.preventDefault();
 if(el.dataset.sgo){const [a,b]=el.dataset.sgo.split('/');S.go(a,b);return}
 const act=el.dataset.sact,k=el.dataset.k,v=CURV;
 if(act==='retry'){STATUS=null;render(CURM)}
 else if(act==='setup')accModal(k);else if(act==='conn')connect(k);else if(act==='disc')disconnect(k);
 else if(act==='ai')aiWrite(CURM);else if(act==='go')publish(CURM);
 else if(act==='grab'){if(!v||!v.blob)return;el.disabled=true;try{const s=st(CURM,v.key);const cv=await frameAt(v.blob,+s.thumb.t||1);await setThumb(v,await compose(cv,v.wide,s.thumb.utama,s.thumb.pendukung));render(CURM);toast('Thumbnail dibuat dari frame video.')}catch(x){toast(x.message)}finally{el.disabled=false}}
 else if(act==='tdl'){const b=await thumbOf(v);if(b)saveFile(`${slugify(v.title||'thumbnail')}-thumbnail.jpg`,b)}
 else if(act==='vdl'){if(v&&v.blob)saveFile(`${slugify(v.title||'video')}.${v.ext||'mp4'}`,v.blob)}
 else if(act==='copy'){const s=st(CURM,v.key);copyText(k==='yt'?`${s.yt.title}\n\n${s.yt.desc}\n\nTag: ${s.yt.tags}`:s[k].caption);toast('Disalin.')}});

window.__soc={render,source,compose,guide,heur,st,pref,get status(){return STATUS},loadStatus}}
