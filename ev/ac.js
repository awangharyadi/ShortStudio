/* Studio Shorts · Adegan › AutoClip. Mesin AutoClip (github.com/zhouxiaoka/autoclip, MIT) dipasang sekali oleh bridge
   lokal dan dijalankan langsung tanpa membuka aplikasi AutoClip. Pengaturan dan hasilnya ada di sini. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast}=S;const IN_ART=!!S.IN_ART;
const BASE=/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(location.origin)?location.origin:'http://127.0.0.1:8765';
const REPO='https://github.com/zhouxiaoka/autoclip';
const PROV=[['ollama','Ollama (gratis, offline)'],['deepseek','DeepSeek'],['gemini','Gemini'],['openai','Lainnya (OpenAI)']];
const DEFM={deepseek:'deepseek-flash',gemini:'gemini-flash-lite-latest',openai:''};
const CATS=[['knowledge','Edukasi / pengetahuan'],['business','Bisnis / keuangan'],['opinion','Opini / komentar'],['experience','Pengalaman / cerita'],['speech','Pidato / ceramah'],['content_review','Ulasan'],['entertainment','Hiburan']];
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('studioShorts.'+k)||'null');localStorage.setItem('studioShorts.'+k,JSON.stringify(v))}catch(e){return null}};

/* ---------- section ---------- */
const sec=document.getElementById('sec-csumber');if(!sec)throw new Error('Clipper belum ada.');
let kl=sec.querySelector(':scope>.sub[data-sub="autoclip"]');if(!kl){kl=document.createElement('div');kl.className='sub';kl.dataset.sub='autoclip';const rw=sec.querySelector(':scope>.sub[data-sub="riwayat"]');rw?rw.before(kl):sec.appendChild(kl)}
if(S.SECS.csumber&&!S.SECS.csumber.subs.some(x=>x[0]==='autoclip')){const i=S.SECS.csumber.subs.findIndex(x=>x[0]==='riwayat');S.SECS.csumber.subs.splice(i<0?S.SECS.csumber.subs.length:i,0,['autoclip','AutoClip'])}
document.head.insertAdjacentHTML('beforeend',`<style>
.ac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.ac-clip{border:1px solid var(--line);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:6px;background:var(--panel)}
.ac-clip video{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:8px;background:#000}
.ac-clip b{font-size:13px;line-height:1.3}.ac-clip small{font-size:12px;color:var(--mute)}
.ac-log{font:12px/1.45 ui-monospace,Menlo,monospace;background:var(--soft);border-radius:10px;padding:8px 10px;max-height:150px;overflow:auto;white-space:pre-wrap;margin:0}
#acSet .row2{align-items:end}
</style>`);
kl.innerHTML=`<div class="card" data-ownjob id="acSet"><div class="ch"><h3>Pengaturan AutoClip</h3><span class="badge mute" id="acBadge">memeriksa…</span></div>
 <p class="hint">AutoClip memilih momen terbaik dari video panjang (podcast, wawancara, ceramah) dengan AI. Hasilnya masuk ke galeri Clipper untuk diberi caption, dibingkai ulang, dirender, dan diunggah. Mesinnya berjalan di dalam Studio Shorts, tanpa membuka aplikasi AutoClip.</p>
 <div id="acSetBody"></div></div>
 <div class="card" data-ownjob id="acSend" hidden><h3>Pilih momen dengan AutoClip</h3>
 <p class="hint" id="acSrc"></p>
 <label class="file">Subtitle SRT (opsional)<input type="file" id="acSrt" accept=".srt"></label>
 <div class="row2"><label>Jenis video<select id="acCat">${CATS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
 <label>Pilihan momen<select id="acMin"><option value="0.5">Lebih banyak klip</option><option value="0.7" selected>Seimbang</option><option value="0.85">Hanya yang terbaik</option></select></label></div>
 <div class="btns"><button class="btn primary" type="button" id="acGo">Potong video</button><button class="btn ghost" type="button" id="acStop" hidden>Batalkan</button></div>
 <div class="prog"><i id="acProg"></i></div><p class="hint" id="acInfo"></p></div>
 <div class="card" data-ownjob id="acRes" hidden><div class="ch"><h3>Momen pilihan AutoClip</h3><span class="badge mute" id="acCount"></span></div>
 <p class="hint">Masukkan ke galeri Clipper untuk diberi caption, format 9:16, dan dirender. Waktunya diambil dari video sumber Clipper yang sama.</p>
 <div class="btns"><button class="btn primary" type="button" id="acAll">Masukkan semua ke Clipper</button></div>
 <div class="ac-grid" id="acClips"></div><p class="hint" id="acResInfo"></p></div>`;

/* ---------- bridge ---------- */
async function api(path,opt={}){let r;try{r=await fetch(BASE+'/autoclip/engine'+path,{cache:'no-store',...opt})}catch(e){throw new Error('Bridge lokal tidak jalan. Buka lewat "Buka Studio Shorts.command".')}
 const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j={detail:t.slice(0,200)}}
 if(r.status===404&&/Tidak dikenal: \/autoclip/.test(j.detail||t))throw Object.assign(new Error('old'),{old:1});
 if(!r.ok)throw new Error(j.detail||`Bridge menjawab ${r.status}`);return j}
const info=(id,t)=>{const el=$('#'+id);if(el)el.textContent=t||''};
let ST=null,OLM=[];
async function acStatus(doc){if(IN_ART){ST={art:1};return ST}try{ST=await api('/status'+(doc?'?doctor=1':''));ST.saved=ST.provider}catch(e){ST={err:e.old?'old':e.message}}return ST}
async function olList(){try{const d=await (await fetch(BASE+'/ollama/api/tags',{cache:'no-store'})).json();const rk=n=>/^gemma4:12b/i.test(n)?0:/^gemma4/i.test(n)?1:/^qwen3\.5/i.test(n)?2:5;
 OLM=(d.models||[]).filter(m=>!m.remote_host).map(m=>m.name).sort((a,b)=>rk(a)-rk(b))}catch(e){OLM=[]}return OLM}

/* ---------- settings card ---------- */
function setBody(){const b=$('#acBadge'),box=$('#acSetBody');$('#acSend').hidden=!(ST&&ST.installed);
 if(!ST||ST.art){b.textContent='versi lokal';box.innerHTML=`<div class="note info"><b>Butuh versi lokal</b><span>Mesin AutoClip dipasang di laptop lewat bridge, jadi fitur ini hanya ada saat Studio Shorts dibuka dari <b>Buka Studio Shorts.command</b>.</span></div>`;return}
 if(ST.err){b.textContent='bridge';box.innerHTML=ST.err==='old'?`<div class="note"><b>Bridge perlu dimulai ulang</b><span>Tutup Studio Shorts lalu buka lagi lewat <b>Buka Studio Shorts.command</b>.</span></div>`:`<div class="note"><b>Bridge tidak terjangkau</b><span>${esc(ST.err)}</span></div>`;return}
 const ins=ST.install||{};const running=ins.state==='running';
 if(!ST.installed||running||ins.state==='error'){b.textContent=running?'memasang…':'belum dipasang';b.className='badge mute';
  box.innerHTML=`<p>Pasang mesin AutoClip sekali saja (unduhan sekitar 700 MB: AutoClip, Python khusus, dan Whisper untuk transkrip). Setelah itu semuanya berjalan dari sini.</p>
   <div class="btns"><button class="btn primary" type="button" id="acInstall"${running?' disabled':''}>${running?'Memasang…':ins.state==='error'?'Coba pasang lagi':'Pasang AutoClip'}</button><a class="btn ghost" href="${REPO}" target="_blank" rel="noopener">Tentang AutoClip</a></div>
   ${ins.error?`<p class="hint" style="color:var(--acc)">${esc(ins.error)}</p>`:''}${(ins.log||[]).length?`<pre class="ac-log" id="acLog">${esc((ins.log||[]).slice(-8).join('\n'))}</pre>`:''}`;
  if(running)setTimeout(()=>refresh(),3000);return}
 b.textContent='siap · v'+(ST.version||'?');b.className='badge ok';
 const p=ST.provider||'ollama',CS=S.CS||{keys:{},model:{}};
 const appKey=p==='deepseek'?(CS.keys&&CS.keys.deepseek):p==='gemini'?(CS.keys&&CS.keys.gemini):'';
 const model=ST.model||(p==='ollama'?(OLM[0]||''):p==='deepseek'?((CS.model&&CS.model.deepseek)||DEFM.deepseek):DEFM[p]||'');
 box.innerHTML=`<div class="row2"><label>AI pemilih momen<select id="acProv">${PROV.map(([k,l])=>`<option value="${k}"${k===p?' selected':''}>${l}</option>`).join('')}</select></label>
  <label>Model${p==='ollama'?`<select id="acModel">${OLM.length?OLM.map(m=>`<option${m===model?' selected':''}>${esc(m)}</option>`).join(''):'<option value="">Belum ada model Ollama</option>'}</select>`:`<input id="acModel" value="${esc(model)}" spellcheck="false">`}</label></div>
  ${p==='openai'?`<label>Alamat API (base URL)<input id="acBase" value="${esc(ST.base_url||'')}" placeholder="https://…/v1" spellcheck="false"></label>`:''}
  ${p!=='ollama'?`<label>API key<input type="password" id="acKey" autocomplete="off" placeholder="${ST.has_key&&ST.saved===p?'Tersimpan · isi untuk mengganti':appKey?'Kosongkan untuk memakai key '+(p==='deepseek'?'DeepSeek':'Gemini')+' dari Studio Shorts':'Wajib diisi'}"></label>`:''}
  <p class="hint">${p==='ollama'?(OLM.length?'Gratis dan offline. Model teratas dipilih otomatis; gemma4:12b dipakai begitu selesai diunduh.':'Ollama belum punya model. Unduh model dulu di aplikasi Ollama.'):'Teks transkrip dikirim ke layanan AI ini untuk memilih momen. Video tetap diproses di laptop.'}</p>
  <div class="btns"><button class="btn" type="button" id="acSave">Simpan pengaturan</button><button class="btn ghost" type="button" id="acDoc">Periksa mesin</button></div><p class="hint" id="acSetInfo"></p>`}
async function saveSet(){const p=$('#acProv').value,body={provider:p,model:($('#acModel')||{}).value||'',base_url:($('#acBase')||{}).value||''};
 const k=(($('#acKey')||{}).value||'').trim(),CS=S.CS||{keys:{}};
 if(k)body.api_key=k;else if(!ST.has_key||ST.saved!==p){const ak=p==='deepseek'?CS.keys&&CS.keys.deepseek:p==='gemini'?CS.keys&&CS.keys.gemini:'';if(ak)body.api_key=ak;else if(p!=='ollama')body.clear_key=1}
 if(p!=='ollama'&&!body.api_key&&!(ST.has_key&&ST.saved===p)){info('acSetInfo','Isi API key dulu.');return false}
 try{await api('/config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});await refresh();info('acSetInfo','Tersimpan.');return true}catch(e){info('acSetInfo',e.message);return false}}

/* ---------- run ---------- */
let JOB=null,busy=false;
async function stage(file,ext){let r;try{r=await fetch(`${BASE}/autoclip/engine/stage?ext=${ext}`,{method:'POST',body:file})}catch(e){throw new Error('Bridge lokal tidak jalan.')}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.detail||'Bridge menolak file.');return j.file}
const tc=x=>{x=Math.max(0,+x||0);const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s_=Math.floor(x%60),ms=Math.round((x%1)*1000);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s_).padStart(2,'0')},${String(ms).padStart(3,'0')}`};
const secOf=t=>{const m=String(t||'').match(/(\d+):(\d+):(\d+)[,.](\d+)/);return m?+m[1]*3600+ +m[2]*60+ +m[3]+ +m[4]/1000:+t||0};
function srtFromWords(ws){const out=[];let cur=[];const flush=()=>{if(!cur.length)return;out.push(`${out.length+1}\n${tc(cur[0].s)} --> ${tc(cur[cur.length-1].e)}\n${cur.map(w=>w.t).join(' ')}\n`);cur=[]};
 for(const w of ws){cur.push(w);if(cur.length>=10||(cur[cur.length-1].e-cur[0].s)>4||/[.!?]$/.test(w.t))flush()}flush();return out.join('\n')}
function srcInfo(){const C=S.C;const el=$('#acSrc');if(!el)return;el.innerHTML=C&&C.file?`Video sumber: <b>${esc(C.name||'video')}</b>${C.dur?` · ${Math.round(C.dur/60)} menit`:''}. ${(C.words||[]).length?'Transkrip Clipper ikut dikirim, jadi tidak perlu Whisper.':'Belum ada transkrip; AutoClip membuatnya dengan Whisper di laptop, kecuali kamu memberi file SRT.'}`:'Belum ada video. Pilih video panjang dulu di <b>Buat klip</b>, lalu kembali ke sini.'}
async function go(){if(busy)return;const C=S.C,v=C&&C.file;if(!v){toast('Pilih video panjang dulu di Buat klip.');S.go('csumber','buat');return}
 if(ST.provider==='ollama'&&!OLM.length){toast('Ollama belum punya model. Pilih AI lain di pengaturan atau unduh model Ollama.');return}
 busy=true;$('#acGo').disabled=true;const prog=$('#acProg');
 try{info('acInfo',`Mengirim ${v.name}…`);prog.style.width='2%';const ext=(String(v.name||'video.mp4').split('.').pop()||'mp4').toLowerCase();
  const vid=await stage(v,ext);const s=$('#acSrt').files[0];const ws=(C.words||[]).filter(w=>w&&w.t&&isFinite(w.s));
  const srt=s?await stage(s,'srt'):ws.length?await stage(new Blob([srtFromWords(ws)],{type:'text/plain'}),'srt'):'';
  const name=(v.name.replace(/\.[^.]+$/,'')).slice(0,80);
  const r=await api('/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({video:vid,srt,name,category:$('#acCat').value,min_score:+$('#acMin').value})});
  JOB=r.job;LS('acJob',JOB);await poll()}
 catch(e){info('acInfo',e.message);prog.style.width='0'}finally{busy=false;$('#acGo').disabled=false;$('#acStop').hidden=true}}
async function poll(){const prog=$('#acProg');$('#acStop').hidden=false;const t0=Date.now();
 for(;;){let j;try{j=await api('/job?id='+JOB)}catch(e){info('acInfo',e.message);return}
  prog.style.width=Math.max(2,j.progress||0)+'%';info('acInfo',`${j.msg||''} · ${Math.round((Date.now()-t0)/60000)} menit`);
  if(j.state!=='running'){$('#acStop').hidden=true;info('acInfo',j.msg||'');if(j.state==='done')show(j);return}
  await new Promise(r=>setTimeout(r,2500))}}

/* ---------- clips → Clipper ---------- */
let CLIPS=[];
const clipURL=i=>`${BASE}/autoclip/engine/file?job=${encodeURIComponent(JOB)}&i=${i}`;
const fmt=x=>`${Math.floor(x/60)}:${String(Math.round(x%60)).padStart(2,'0')}`;
function show(j){CLIPS=j.clips||[];$('#acRes').hidden=false;info('acCount',`${CLIPS.length} momen`);
 $('#acClips').innerHTML=CLIPS.length?CLIPS.map((c,i)=>{const a=secOf(c.start),b=secOf(c.end);return `<div class="ac-clip"><video src="${clipURL(c.i)}" preload="metadata" muted controls playsinline></video><b>${esc(c.title)}</b><small>${fmt(a)}–${fmt(b)} · ${Math.round(b-a)} dtk${c.score!=null?` · skor ${c.score}`:''}</small>
  <button class="btn sm" type="button" data-acuse="${i}">Masukkan ke Clipper</button></div>`}).join('')
  :'<p class="hint">Belum ada momen. Coba pilihan "Lebih banyak klip".</p>'}
function addToClipper(list){const C=S.C;if(!C||!C.file){toast('Video sumber Clipper tidak ada. Pilih video yang sama di Buat klip.');return 0}let n=0;
 for(const c of list){const a=secOf(c.start),b=Math.min(secOf(c.end),C.dur||1e9);if(!(b>a))continue;const sc=Math.round(+c.score||0);
  C.clips.push(S.mkClip({s:a,e:b,title:String(c.title||'').slice(0,120),reason:c.reason||'Dipilih AutoClip',sc:{hook:sc,flow:sc,value:sc,total:sc},heat:sc/100}));n++}
 if(n){try{S.renderCGal()}catch(e){}try{S.cSelect(C.clips.length-n)}catch(e){}try{S.cSessSoon&&S.cSessSoon()}catch(e){}}return n}
function useOne(i){const n=addToClipper([CLIPS[i]]);if(n){info('acResInfo','Masuk ke galeri Clipper.');toast('Klip ditambahkan ke Clipper.',{label:'Buka galeri',fn:()=>S.go('cklip')})}}
function useAll(){const n=addToClipper(CLIPS);if(n){info('acResInfo',`${n} klip masuk ke galeri Clipper.`);S.go('cklip')}}

/* ---------- events ---------- */
async function refresh(doc){srcInfo();await acStatus(doc);if(ST&&ST.installed&&ST.provider==='ollama'&&!OLM.length)await olList();setBody();
 if(ST&&ST.installed&&!JOB){const last=LS('acJob');if(last){JOB=last;try{const j=await api('/job?id='+JOB);if(j.state==='running')poll();else if(j.state==='done')show(j)}catch(e){JOB=null}}}}
kl.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='acInstall'){try{await api('/install',{method:'POST'});setTimeout(refresh,600)}catch(x){toast(x.message)}}
 else if(b.id==='acSave')saveSet();
 else if(b.id==='acDoc'){info('acSetInfo','Memeriksa…');await refresh(true);const d=(ST&&ST.doctor)||{};info('acSetInfo',`FFmpeg ${d.ffmpeg?'ada':'belum ada'} · Whisper ${d.whisper==='installed'?'siap':d.whisper||'belum'} · AI ${ST.provider}${ST.model?' ('+ST.model+')':''}`)}
 else if(b.id==='acGo')go();
 else if(b.id==='acStop'&&JOB){api('/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:JOB})}).catch(()=>{})}
 else if(b.id==='acAll')useAll();else if(b.dataset.acuse!=null)useOne(+b.dataset.acuse)});
kl.addEventListener('change',async e=>{if(e.target.id==='acProv'){ST.provider=e.target.value;ST.model='';if(ST.provider==='ollama')await olList();setBody()}});
{const prev=window.__goAlias;window.__goAlias=(sec,sub)=>{const r=prev?prev(sec,sub):null;const s2=r?r[0]:sec,u2=r?r[1]:sub;if(s2==='csumber'&&u2==='autoclip')setTimeout(()=>{srcInfo();refresh()},0);return r}}
window.__ac={status:acStatus,refresh,api,show}}
