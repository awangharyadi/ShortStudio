/* Studio Shorts · Qwen3 TTS on this computer (MLX, via studio-bridge.py). Shared by Audio › Narasi (per scene) and Buat video › Narasi (whole script). */
(()=>{const S=window.__SSI;if(!S||window.__qwen)return;const $=S.$,$$=S.$$,esc=S.esc,toast=S.toast;
const base=()=>/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&location.protocol==='http:'?location.origin:'http://127.0.0.1:8765';
const Q=()=>{const C=S.CS;const q=C.qwen||(C.qwen={});if(q.lang==null)q.lang='auto';if(q.voice==null)q.voice='';if(q.voice2==null)q.voice2='';if(q.model==null)q.model='';return q};
const qsave=()=>{try{S.csave()}catch(e){}};
const LANGS=[['auto','Otomatis'],['english','Inggris'],['chinese','Mandarin'],['japanese','Jepang'],['korean','Korea'],['german','Jerman'],['french','Prancis'],['russian','Rusia'],['portuguese','Portugis'],['spanish','Spanyol'],['italian','Italia']];
const LN=Object.fromEntries(LANGS);
let ST=null,stAt=0,stP=null;
async function api(p,o={},ms=0){if(S.IN_ART)throw new Error('Qwen3 TTS hanya bisa dipakai dari versi lokal (Buka Studio Shorts.command), karena halaman Claude tidak bisa menjangkau komputer kamu.');
 const ctl=ms?new AbortController():null;const tm=ctl?setTimeout(()=>ctl.abort(),ms):0;let r;
 try{r=await fetch(base()+p,{cache:'no-store',...o,...(ctl?{signal:ctl.signal}:{})})}catch(e){throw new Error(ctl&&ctl.signal.aborted?'Qwen3 TTS terlalu lama menjawab.':'Bridge lokal belum jalan: klik dua kali "Buka Studio Shorts.command", lalu muat ulang halaman ini.')}finally{clearTimeout(tm)}
 let j=null;try{j=await r.json()}catch(e){}
 if(!j&&r.status===404)throw new Error('studio-bridge.py versi lama: tutup jendela Terminal Studio Shorts lalu buka lagi "Buka Studio Shorts.command".');
 if(!r.ok)throw new Error('Qwen3 TTS: '+((j&&j.detail)||('kode '+r.status)));return j||{}}
async function status(force){if(!force&&ST&&Date.now()-stAt<8000)return ST;if(stP)return stP;stP=api('/qwen/status'+(force?'?recheck=1':''),{},120000).then(j=>{ST=j;stAt=Date.now();return j}).finally(()=>{stP=null});return stP}
const readyModels=st=>(st&&st.models||[]).filter(m=>m.ready);
function curModel(st){const ms=readyModels(st);const q=Q();return ms.find(m=>m.id===q.model)||ms[0]||null}
const b64=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
/* text → {buf, blob}; voice = id of a saved voice sample (clone models) */
async function tts(text,o={}){const q=Q();const st=await status();const m=curModel(st);if(!st.ok)throw new Error('Mesin Qwen3 TTS (mlx-audio) belum terpasang. Buka Narasi lalu tekan "Pasang mesin Qwen3 TTS".');if(!m)throw new Error('Model Qwen3-TTS tidak ditemukan di ~/.cache/huggingface.');
 const j=await api('/qwen/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,model:m.id,voice:o.voice||q.voice,lang:o.lang||q.lang,temperature:q.temp||undefined})},900000);
 const u=b64(j.audio);const blob=new Blob([u],{type:'audio/wav'});const buf=await S.decode(u.buffer.slice(0));return {buf,blob,u8:u,secs:j.secs}}
/* per scene, like Edge: caption timing is read from the voice itself */
async function scene(s,i,persist=true){const text=S.stripDir(s.narr);if(!text)throw new Error('Narasi scene ini kosong.');const r=await tts(text);
 const el={buf:r.buf,words:null,text:s.narr,src:'qwen'};el.words=S.voiceWords(el,s.narr);el._aw=null;S.rt(s).el=el;if(persist)S.mPut(`el:${s.id}`,{b:r.blob,words:el.words,text:s.narr});return el}
/* ---------- panel (same card in both places) ---------- */
function panel(id,o={}){return `<div class="qw" data-qw="${id}">
 <p class="hint" data-qst>Memeriksa Qwen3 TTS di komputer ini…</p>
 <div class="btns" data-qinst hidden><button class="btn primary" type="button" data-qact="install">Pasang mesin Qwen3 TTS</button><button class="btn ghost" type="button" data-qact="recheck">Periksa lagi</button></div>
 <div data-qbody hidden>
  <label>Model<select data-qf="model"></select></label>
  <label>${o.two?'<span data-qv1l>Suara penutur 1</span>':'Suara (contoh yang ditiru)'}<select data-qf="voice"></select></label>
  ${o.two?'<label data-qv2w hidden><span data-qv2l>Suara penutur 2</span><select data-qf="voice2"></select></label>':''}
  <div class="btns"><label class="btn">Tambah contoh suara<input type="file" accept="audio/*" data-qadd hidden></label><button class="btn ghost" type="button" data-qact="del">Hapus contoh ini</button></div>
  <label>Transkrip contoh suara<textarea rows="2" data-qtext placeholder="Tulis persis kalimat yang diucapkan di rekaman contoh. Wajib, supaya suaranya ditiru dengan benar."></textarea></label>
  <label>Bahasa bacaan<select data-qf="lang">${LANGS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
  <p class="hint" data-qlang></p>
  <div class="btns"><button class="btn" type="button" data-qact="test">Dengar contoh</button></div>
 </div>
 <p class="hint" data-qinfo></p></div>`}
const VI=v=>`${v.name}${v.dur?` · ${v.dur} dtk`:''}${v.text?'':' · transkrip belum diisi'}`;
async function render(force){const ps=$$('.qw');if(!ps.length)return;let st=null,err='';try{st=await status(force)}catch(e){err=e.message}const q=Q();
 for(const p of ps){const set=(sel,t)=>{const el=p.querySelector(sel);if(el)el.textContent=t};const body=p.querySelector('[data-qbody]'),inst=p.querySelector('[data-qinst]');
  if(!st){set('[data-qst]',err);body.hidden=true;inst.hidden=true;continue}
  const I=st.install||{},ms=st.models||[],rm=readyModels(st),m=curModel(st);
  inst.hidden=!!st.ok;inst.querySelector('[data-qact=install]').disabled=I.state==='running';
  if(!st.ok)set('[data-qst]',I.state==='running'?`Memasang: ${I.log}`:I.state==='error'?`Pemasangan gagal: ${I.log}`:`Model ${ms.length?ms.map(x=>x.id.split('/')[1]).join(', ')+' sudah ada':'Qwen3-TTS belum ada'}, tapi mesin penjalannya (mlx-audio) belum ditemukan. Tekan Pasang mesin Qwen3 TTS (sekali saja, butuh internet).`);
  else set('[data-qst]',rm.length?`Siap: mlx-audio ${st.mlx_audio} · ${rm.length} model di komputer ini. Pertama kali dipakai, model dimuat dulu (sekitar setengah menit).`:'mlx-audio siap, tapi belum ada model Qwen3-TTS di ~/.cache/huggingface.');
  body.hidden=!st.ok||!rm.length;if(body.hidden)continue;
  const ms2=p.querySelector('[data-qf=model]');ms2.innerHTML=rm.map(x=>`<option value="${esc(x.id)}">${esc(x.id.split('/')[1])}${x.kind==='clone'?' · tiru suara':''}</option>`).join('');ms2.value=m.id;
  const vs=st.voices||[];const vopt=cur=>vs.length?vs.map(v=>`<option value="${v.id}"${v.id===cur?' selected':''}>${esc(VI(v))}</option>`).join(''):'<option value="">Belum ada, tambahkan contoh suara</option>';
  if(q.voice&&!vs.some(v=>v.id===q.voice))q.voice='';if(!q.voice&&vs.length)q.voice=vs[0].id;
  p.querySelector('[data-qf=voice]').innerHTML=vopt(q.voice);const v2=p.querySelector('[data-qf=voice2]');if(v2){if(q.voice2&&!vs.some(v=>v.id===q.voice2))q.voice2='';v2.innerHTML=vopt(q.voice2||q.voice)}
  const cv=vs.find(v=>v.id===q.voice);const ta=p.querySelector('[data-qtext]');if(document.activeElement!==ta)ta.value=cv?cv.text:'';ta.disabled=!cv;p.querySelector('[data-qact=del]').disabled=!cv;
  p.querySelector('[data-qf=lang]').value=q.lang||'auto';
  set('[data-qlang]',m.kind==='clone'?'Model ini meniru suara dari contoh rekaman 5–15 detik yang jernih. Bahasa Indonesia belum termasuk bahasa resmi Qwen3-TTS: pilih Otomatis, hasilnya bisa sedikit beraksen. Dengar contoh dulu sebelum membuat semua narasi.':'Bahasa Indonesia belum termasuk bahasa resmi Qwen3-TTS: pilih Otomatis, hasilnya bisa sedikit beraksen.')}
 if(st&&st.install&&st.install.state==='running')setTimeout(()=>render(true),4000)}
const pInfo=(p,t)=>{const el=p&&p.querySelector('[data-qinfo]');if(el)el.textContent=t};
/* voice sample: mono 24 kHz WAV, at most 15 s from the loudest part's start */
async function addVoice(p,file){pInfo(p,'Menyiapkan contoh suara…');try{const src=await S.decode(await file.arrayBuffer());const sr=24000,len=Math.min(src.duration,15);
  const oc=new OfflineAudioContext(1,Math.ceil(len*sr),sr);const b=oc.createBufferSource();b.buffer=src;b.connect(oc.destination);b.start(0,0,len);const out=await oc.startRendering();
  const wav=S.bufWav(out);const name=String(file.name||'Suara').replace(/\.[^.]+$/,'').slice(0,40);
  const j=await api('/qwen/voice',{method:'POST',headers:{'Content-Type':'audio/wav','X-Name':encodeURIComponent(name),'X-Dur':String(len.toFixed(1))},body:wav});
  Q().voice=j.id;qsave();ST=null;await render();pInfo(p,`${name} ditambahkan${src.duration>15?' (dipotong jadi 15 detik pertama)':''}. Sekarang tulis transkripnya: kalimat yang diucapkan di rekaman itu.`);const ta=p.querySelector('[data-qtext]');if(ta)ta.focus()}
 catch(e){pInfo(p,e.message)}}
let tT=0;
document.addEventListener('input',e=>{const ta=e.target.closest('[data-qtext]');if(!ta)return;const id=Q().voice;if(!id)return;clearTimeout(tT);tT=setTimeout(async()=>{try{const j=await api('/qwen/voice/edit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,text:ta.value.trim()})});if(ST)ST.voices=j.voices}catch(x){toast(x.message)}},600)});
document.addEventListener('change',e=>{const el=e.target;const p=el.closest('.qw');if(!p)return;
 if(el.matches('[data-qadd]')&&el.files[0]){addVoice(p,el.files[0]);el.value='';return}
 const f=el.dataset.qf;if(f){Q()[f]=el.value;qsave();render();window.dispatchEvent(new Event('qwen-change'))}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-qact]');if(!b)return;const p=b.closest('.qw');const a=b.dataset.qact;
 try{if(a==='install'){await api('/qwen/install',{method:'POST'});ST=null;render(true)}
  else if(a==='recheck'){ST=null;render(true)}
  else if(a==='del'){const id=Q().voice;const v=(ST&&ST.voices||[]).find(x=>x.id===id);if(!v||!confirm(`Hapus contoh suara "${v.name}"?`))return;await api('/qwen/voice/edit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,delete:true})});Q().voice='';qsave();ST=null;render()}
  else if(a==='test'){b.disabled=true;const t0=b.textContent;b.textContent='Membuat contoh…';pInfo(p,'Membuat contoh suara…');
   try{const r=await tts('Halo! Ini contoh suara untuk video pendekmu. Seru, kan?');const ac=S.ac();await ac.resume();const s=ac.createBufferSource();s.buffer=r.buf;s.connect(ac.destination);s.start();pInfo(p,`Contoh ${r.buf.duration.toFixed(1)} detik, dibuat dalam ${r.secs} detik.`)}finally{b.disabled=false;b.textContent=t0}}}
 catch(x){pInfo(p,x.message);toast(x.message)}});
try{if(S.P.voiceSrc==='qwen')setTimeout(()=>{try{S.renderControls()}catch(e){}},0)}catch(e){}
window.__qwen={status,tts,scene,panel,render,Q,LANGS,get ST(){return ST}};
})();
