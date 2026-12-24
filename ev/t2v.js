/* Studio Shorts · Buat video › Adegan › Teks ke video. Klip pendek per adegan:
   Puter (Wan / Seedance, kuota gratis bulanan per akun Puter), Google Veo lewat Gemini API
   (model penerus Veo, berbayar, memakai API key Gemini versi lokal), atau manual lewat Google Flow,
   Gemini, Meta AI, dan Grok Imagine. AI juga bisa menulis naskah sutradara tiap adegan sebagai
   prompt teks atau JSON. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast}=S;const IN_ART=!!S.IN_ART;
const sec=document.getElementById('sec-kadegan');if(!sec)throw new Error('Langkah Adegan belum ada.');
const kl=sec.querySelector(':scope>.sub[data-sub="klip"]');const hold=document.getElementById('kkHold');
if(kl){[...kl.children].forEach(c=>hold?hold.appendChild(c):c.remove())}
if(S.SECS.kadegan)S.SECS.kadegan.subs=S.SECS.kadegan.subs.map(([k,l])=>k==='klip'?['klip','Teks ke video']:[k,l]);
const MODELS=[['togetherai:wan-ai/wan2.7-t2v','Wan 2.7'],['bytedance/seedance-1.0-lite','Seedance 1.0 Lite'],['byteplus/seedance-1-0-pro-fast-251015','Seedance 1.0 Pro Fast']];
const MANUAL=[['https://labs.google/fx/tools/flow','Google Flow (Veo)'],['https://gemini.google.com/','Gemini (Veo)'],['https://www.meta.ai/','Meta AI'],['https://grok.com/imagine','Grok Imagine']];
/* Google retired the Veo preview models from the Gemini API; Gemini Omni Flash is the video model there now */
const GMODELS=[['gemini-omni-1.1-flash','Gemini Omni 1.1 Flash']];
const GRES=[['360p','360p · ±$0,03/dtk'],['720p','720p · ±$0,10/dtk']];
const GRATE={'360p':.03,'720p':.10};
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('studioShorts.'+k)||'null');localStorage.setItem('studioShorts.'+k,JSON.stringify(v))}catch(e){return null}};
const ST=Object.assign({eng:IN_ART?'manual':'puter',model:MODELS[0][0],sec:5,img:true,gmodel:GMODELS[0][0],gres:'720p',fmt:'text',wmode:'auto',wres:'480',wsec:5,wimg:true,wfast:true},LS('t2v')||{});if(IN_ART)ST.eng='manual';const save=()=>LS('t2v',ST);
document.head.insertAdjacentHTML('beforeend',`<style>
.tv-list{display:flex;flex-direction:column;gap:12px}
.tv-row{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--panel)}
.tv-row .pv{aspect-ratio:9/16;border-radius:8px;overflow:hidden;background:var(--soft2);display:grid;place-items:center;font-size:11px;color:var(--mute);text-align:center}
.tv-row.w .pv{aspect-ratio:16/9}
.tv-row .pv img,.tv-row .pv video{width:100%;height:100%;object-fit:cover;display:block}
.tv-row textarea{font-size:13px}.tv-row b{font-size:14px}
.tv-row .btns{margin:6px 0 0}
.tv-row textarea.json{font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.45}
@media (max-width:640px){.tv-row{grid-template-columns:72px minmax(0,1fr)}}
</style>`);
kl.innerHTML=`<div class="card"><div class="ch"><h3>Naskah sutradara</h3><span class="badge mute" id="tvDirB"></span></div>
 <p class="hint">AI menulis arahan video tiap adegan dari naskah: bidikan, gerak kamera, tokoh, aksi, latar, cahaya, dan suara sekitar. Ciri tokoh ditulis lengkap di tiap adegan agar wajahnya konsisten.</p>
 <label>Bentuk prompt<div class="seg" id="tvFmt"><button type="button" data-tvfmt="text">Prompt teks</button><button type="button" data-tvfmt="json">JSON</button></div></label>
 <div class="btns"><button class="btn primary" type="button" id="tvDir">Tulis naskah sutradara</button><button class="btn" type="button" id="tvCopyAll">Salin semua</button></div>
 <p class="hint" id="tvDirInfo"></p></div>
 <div class="card" data-ownjob><h3>Buat klip video</h3>
 <p class="hint">Ubah adegan jadi klip bergerak. Klip menggantikan gambar adegan itu; narasi dan subtitle tetap.</p>
 <label>Cara membuat<select id="tvEng">${IN_ART?'':'<option value="puter">Puter · langsung dari app (kuota gratis bulanan)</option><option value="google">Google Veo · lewat API key Gemini (berbayar)</option><option value="wan">Wan 2.2 · ComfyUI di komputer ini (gratis)</option>'}<option value="manual">Manual · Google Flow, Gemini, Meta AI, atau Grok</option></select></label>
 <div data-tveng="google">
  <div class="row2"><label>Model<select id="tvGModel">${GMODELS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
  <label>Resolusi<select id="tvGRes">${GRES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label></div>
  <label class="kk-check"><input type="checkbox" id="tvGImg"><span>Pakai gambar adegan sebagai frame awal, supaya tokoh tetap sama</span></label>
  <p class="hint" id="tvGHint">Google sudah memensiunkan model Veo preview di Gemini API; penggantinya Gemini Omni Flash. Video tidak masuk kuota gratis: aktifkan billing di Google AI Studio untuk key ini. Biaya dihitung per detik video.</p>
  <div class="btns"><button class="btn primary" type="button" id="tvGAll">Buat untuk adegan yang belum punya klip</button></div></div>
 <div data-tveng="wan">
  <p class="hint" id="tvWHint">Memeriksa ComfyUI…</p>
  <div class="row2"><label>Model<select id="tvWMode"><option value="auto">Otomatis</option></select></label>
  <label>Resolusi<select id="tvWRes"><option value="480">480p (lebih cepat)</option><option value="720">720p</option></select></label></div>
  <div class="row2"><label>Durasi<select id="tvWSec"><option value="3">3 detik</option><option value="5">5 detik</option></select></label><span></span></div>
  <label class="kk-check"><input type="checkbox" id="tvWImg"><span>Hidupkan gambar adegan (gambar → video), supaya tokoh tetap sama</span></label>
  <label class="kk-check" id="tvWFastW" hidden><input type="checkbox" id="tvWFast"><span>Mode cepat 4 langkah (LoRA Lightning/LightX2V yang ada di ComfyUI)</span></label>
  <label class="kk-check"><input type="checkbox" id="tvWLong"><span>Izinkan proses lama (lebih dari 3 jam per klip)</span></label>
  <p class="hint">ComfyUI harus sedang terbuka. Di Mac, satu klip bisa memakan 5–30 menit kalau model muat di memori. Kalau tidak muat, Studio Shorts menghentikannya otomatis supaya Mac tidak macet berjam-jam.</p>
  <div class="btns"><button class="btn" type="button" id="tvWCheck">Cek ComfyUI</button><button class="btn ghost" type="button" id="tvWClear">Kosongkan antrean ComfyUI</button><button class="btn primary" type="button" id="tvWAll">Buat untuk adegan yang belum punya klip</button></div></div>
 <div data-tveng="puter">
  <div class="row2"><label>Model<select id="tvModel">${MODELS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
  <label>Durasi<select id="tvSec"><option value="5">5 detik</option><option value="8">8 detik</option><option value="10">10 detik</option></select></label></div>
  <label class="kk-check"><input type="checkbox" id="tvImg"><span>Hidupkan gambar adegan yang sudah ada (gambar → video), supaya tokoh tetap sama</span></label>
  <p class="hint">Butuh akun Puter gratis; jendela login muncul saat pertama membuat klip. Tiap akun dapat kuota gratis bulanan, dan video memakai kuota cukup banyak, jadi buat untuk adegan penting saja.</p>
  <div class="btns"><button class="btn" type="button" id="tvTest">Coba tanpa kuota</button><button class="btn primary" type="button" id="tvAll">Buat untuk adegan yang belum punya klip</button></div></div>
 <div data-tveng="manual"><ol class="kk-steps"><li>Salin prompt adegan di bawah (teks atau JSON).</li><li>Buka salah satu: ${MANUAL.map(([u,l])=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join(' · ')}. Pilih format ${'<span id="tvAr"></span>'}, tempel prompt, lalu buat videonya. Kuota gratis tiap layanan tergantung akunmu.</li><li>Unduh hasilnya, lalu pasang lewat tombol <b>Pasang video</b> di adegan itu.</li></ol></div>
 <div class="btns"><button class="btn ghost" type="button" id="tvStop" hidden>Hentikan</button></div><div class="prog"><i id="tvProg"></i></div><p class="hint" id="tvInfo"></p></div>
 <div class="tv-list" id="tvList"></div>`;
const info=t=>{const e=$('#tvInfo');if(e)e.textContent=t||''};

/* ---------- Puter ---------- */
let PUT=null;
function loadPuter(){if(window.puter)return Promise.resolve(window.puter);if(PUT)return PUT;
 PUT=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://js.puter.com/v2/';sc.onload=()=>window.puter?res(window.puter):rej(new Error('Puter tidak termuat.'));sc.onerror=()=>{PUT=null;rej(new Error('Puter tidak bisa dimuat. Periksa koneksi internet.'))};document.head.appendChild(sc)});return PUT}
const sizeOf=()=>S.P.aspect==='16:9'?'1280x720':S.P.aspect==='1:1'?'960x960':'720x1280';
const motion=()=>S.P.aspect==='16:9'?'cinematic horizontal shot':'vertical 9:16 shot';
const durOf=s=>Math.max(4,Math.min(8,Math.round(+s.ft||+s.dur||5)));
function basePrompt(s){let p='';try{p=window.__kk.fullPrompt(s)}catch(e){p=String(s.head||s.narr||'')}return p}
function textDefault(s){return `${basePrompt(s)} Gentle natural motion, ${motion()}, smooth camera move, about ${durOf(s)} seconds. No dialogue, no narration, no music, soft ambient sound only. No text, no captions, no watermark.`}
function jsonDefault(s){return JSON.stringify({scene:basePrompt(s).replace(/\n/g,' '),camera:{shot:'medium shot',movement:'slow push-in'},aspect_ratio:S.P.aspect==='16:9'?'16:9':'9:16',duration_seconds:durOf(s),audio:{dialogue:'none',music:'none',ambience:'soft ambient sound'},negative:'text, captions, subtitles, watermark, logo, extra fingers, distorted face'},null,2)}
const isJ=()=>ST.fmt==='json';
/* what is sent and shown: the director prompt in the chosen form, or a default built from the scene */
function promptOf(s){return isJ()?(s.t2vj||jsonDefault(s)):(s.t2vp||textDefault(s))}
async function blobOfVideo(v,path,P){try{if(path){const b=await P.fs.read(path);if(b&&b.size)return b}}catch(e){}
 const r=await fetch(v.src||v);if(!r.ok)throw new Error('Video tidak bisa diambil.');return await r.blob()}
async function makeOne(i,test){const s=S.P.scenes[i];if(!s)return;const P=await loadPuter();
 if(!test&&P.auth&&!P.auth.isSignedIn()){info('Masuk ke akun Puter di jendela yang muncul…');await P.auth.signIn()}
 const opt={model:ST.model,seconds:+ST.sec||5,size:sizeOf()};
 if(ST.img&&!test){let b=null;try{b=await S.mGet(`img:${s.id}`)}catch(e){}if(b)opt.input_reference=b}
 const path=test?'':`studio-shorts/${s.id}-${Date.now()}.mp4`;if(path)opt.puter_output_path=path;
 const v=await P.ai.txt2vid((s.t2vp||promptOf(s)),test?true:opt);const blob=await blobOfVideo(v,path,P);
 await use(s,blob,test?'Puter (contoh)':'Puter · '+(MODELS.find(m=>m[0]===ST.model)||['',''])[1]);return true}
/* ---------- Wan 2.2 in ComfyUI on this computer: 5B (TI2V, one model) or 14B (high + low noise, text or image to video), safetensors or GGUF ---------- */
let WI=null;
async function wanScan(force){const I=await S.cfInfo(force);const un=[...(I.gguf||[]).map(n=>({n,c:'UnetLoaderGGUF'})),...I.unet.map(n=>({n,c:'UNETLoader'}))].filter(x=>/wan/i.test(x.n));let ram=0;try{const st=await(await S.lFetch('comfy','/system_stats',{},8000)).json();ram=((st.system||{}).ram_total||0)/2**30}catch(e){}
 const f=re=>un.find(x=>re.test(x.n));const clip=I.clip.find(n=>/umt5/i.test(n)),cg=(I.cgguf||[]).find(n=>/umt5/i.test(n));
 const T5=cg?{n:cg,c:'CLIPLoaderGGUF'}:clip?{n:clip,c:'CLIPLoader'}:null;
 const v22=I.vae.find(n=>/wan2\.?2.*vae|wan_?2\.2_vae/i.test(n)),v21=I.vae.find(n=>/wan_?2\.?1.*vae|wan2\.1_vae/i.test(n))||I.vae.find(n=>/wan.*vae/i.test(n)&&n!==v22);
 const m5=f(/ti2v.*5b|5b.*ti2v|wan2\.?2.*5b/i);
 const th=f(/t2v.*high|high.*t2v/i),tl=f(/t2v.*low|low.*t2v/i),ih=f(/i2v.*high|high.*i2v/i),il=f(/i2v.*low|low.*i2v/i);
 const L=(I.lora||[]).filter(n=>/lightx2v|lightning|4.?step/i.test(n)&&/wan/i.test(n));const lo=(kind,lvl)=>L.find(n=>new RegExp(kind,'i').test(n)&&new RegExp(lvl,'i').test(n))||L.find(n=>new RegExp(lvl,'i').test(n)&&!/(t2v|i2v)/i.test(n));
 const modes=[];if(m5&&T5&&v22)modes.push(['5b','Wan 2.2 5B (TI2V)']);if(th&&tl&&T5&&v21)modes.push(['14t','Wan 2.2 14B · teks ke video']);if(ih&&il&&T5&&v21)modes.push(['14i','Wan 2.2 14B · gambar ke video']);
 const miss=[];if(!T5)miss.push('umt5_xxl (text encoder)');if(!m5&&!th&&!ih)miss.push('model Wan 2.2 (diffusion_models)');if((th||ih)&&!v21)miss.push('wan_2.1_vae');if(m5&&!(th||ih)&&!v22)miss.push('wan2.2_vae');
 WI={I,T5,v22,v21,m5,th,tl,ih,il,lora:{th:lo('t2v','high'),tl:lo('t2v','low'),ih:lo('i2v','high'),il:lo('i2v','low')},modes,miss,ram,ok:I.has('SaveVideo')&&I.has('CreateVideo'),adv:I.has('KSamplerAdvanced')};return WI}
/* rough memory the chosen files need (GB): weights stay loaded together, plus working memory for the video */
const fileGB=x=>{if(!x)return 0;const n=x.n||x;const q=/q(\d)/i.exec(n);if(/\.gguf$/i.test(n)){const b=q?+q[1]:8;return /14b/i.test(n)?14*b/8:/5b/i.test(n)?5*b/8+.4:6*b/8}return /14b/i.test(n)?(/fp8/i.test(n)?14.3:28.6):/5b/i.test(n)?(/fp8/i.test(n)?5:10):/umt5/i.test(n)?(/fp8/i.test(n)?6.7:11.4):5};
function wanNeedGB(W,mode){const t5=fileGB(W.T5);if(mode==='5b')return fileGB(W.m5)+t5+1.4+2.5;const hi=mode==='14i'?W.ih:W.th;return fileGB(hi)+t5+.3+3}
function wanMemNote(W,mode){if(!W||!W.ram||!mode)return '';const need=wanNeedGB(W,mode),ram=W.ram;if(need<ram*.8)return '';
 return `Perkiraan memori: model ini butuh sekitar ${Math.round(need)} GB, padahal Mac ini punya ${Math.round(ram)} GB. Mac akan memakai swap dan satu klip bisa berjam-jam sampai seharian. Pakai versi GGUF (misalnya Wan2.2-TI2V-5B-Q4_K_M.gguf dan umt5-xxl-encoder-Q5_K_M.gguf lewat custom node ComfyUI-GGUF) supaya muat.`}
const wanPickMode=(W,img)=>{const has=k=>W.modes.some(m=>m[0]===k);const m=ST.wmode;if(m!=='auto'&&has(m)){if(m==='14i'&&!img)return has('14t')?'14t':has('5b')?'5b':m;return m}
 if(img&&has('14i'))return has('5b')&&ST.wres!=='720'?'5b':'14i';if(has('5b'))return '5b';if(has('14t'))return '14t';return has('14i')&&img?'14i':''};
function wanLenF(fps){const s=Math.max(2,Math.min(5,+ST.wsec||5));return Math.round(s*fps/4)*4+1}
function wanWH(m){const v=S.P.aspect==='16:9',sq=S.P.aspect==='1:1';if(ST.wres==='720')return m==='5b'?(sq?[960,960]:v?[1280,704]:[704,1280]):(sq?[960,960]:v?[1280,720]:[720,1280]);return sq?[640,640]:v?[832,480]:[480,832]}
function wan14Graph(W,mode,prompt,img){const i2v=mode==='14i',hi=i2v?W.ih:W.th,lo=i2v?W.il:W.tl,[w,h]=wanWH(mode),len=wanLenF(16);const fast=ST.wfast&&(i2v?W.lora.ih&&W.lora.il:W.lora.th&&W.lora.tl);const steps=fast?4:20,cfg=fast?1:3.5,seed=S.cfSeed();
 const g={'1':{class_type:hi.c,inputs:{unet_name:hi.n,...(hi.c==='UNETLoader'?{weight_dtype:'default'}:{})}},'2':{class_type:lo.c,inputs:{unet_name:lo.n,...(lo.c==='UNETLoader'?{weight_dtype:'default'}:{})}},
  '3':{class_type:W.T5.c,inputs:{clip_name:W.T5.n,type:'wan',...(W.T5.c==='CLIPLoader'?{device:'default'}:{})}},'4':{class_type:'VAELoader',inputs:{vae_name:W.v21}},
  '7':{class_type:'CLIPTextEncode',inputs:{text:prompt,clip:['3',0]}},'8':{class_type:'CLIPTextEncode',inputs:{text:S.WAN_NEG,clip:['3',0]}}};let mh=['1',0],ml=['2',0];
 if(fast){g['20']={class_type:'LoraLoaderModelOnly',inputs:{model:mh,lora_name:i2v?W.lora.ih:W.lora.th,strength_model:1}};g['21']={class_type:'LoraLoaderModelOnly',inputs:{model:ml,lora_name:i2v?W.lora.il:W.lora.tl,strength_model:1}};mh=['20',0];ml=['21',0]}
 g['5']={class_type:'ModelSamplingSD3',inputs:{model:mh,shift:8}};g['6']={class_type:'ModelSamplingSD3',inputs:{model:ml,shift:8}};let pos=['7',0],neg=['8',0],lat;
 if(i2v){g['10']={class_type:'LoadImage',inputs:{image:img}};g['9']={class_type:'WanImageToVideo',inputs:{positive:pos,negative:neg,vae:['4',0],width:w,height:h,length:len,batch_size:1,start_image:['10',0]}};pos=['9',0];neg=['9',1];lat=['9',2]}
 else{g['9']={class_type:'EmptyHunyuanLatentVideo',inputs:{width:w,height:h,length:len,batch_size:1}};lat=['9',0]}
 const half=Math.round(steps/2),ks=(model,an,lat2,a,b,rl)=>({class_type:'KSamplerAdvanced',inputs:{model,add_noise:an,noise_seed:seed,steps,cfg,sampler_name:'euler',scheduler:'simple',positive:pos,negative:neg,latent_image:lat2,start_at_step:a,end_at_step:b,return_with_leftover_noise:rl}});
 g['11']=ks(['5',0],'enable',lat,0,half,'enable');g['12']=ks(['6',0],'disable',['11',0],half,10000,'disable');
 g['13']={class_type:'VAEDecode',inputs:{samples:['12',0],vae:['4',0]}};g['14']={class_type:'CreateVideo',inputs:{images:['13',0],fps:16}};g['15']={class_type:'SaveVideo',inputs:{video:['14',0],filename_prefix:'studio/wan14',format:'mp4',codec:'auto'}};return {g,steps,fast,w,h,len}}
function wan5Graph(W,prompt,img){const [w,h]=wanWH('5b'),len=wanLenF(24);const g={'37':{class_type:W.m5.c,inputs:{unet_name:W.m5.n,...(W.m5.c==='UNETLoader'?{weight_dtype:'default'}:{})}},'38':{class_type:W.T5.c,inputs:{clip_name:W.T5.n,type:'wan',...(W.T5.c==='CLIPLoader'?{device:'default'}:{})}},'39':{class_type:'VAELoader',inputs:{vae_name:W.v22}},
 '6':{class_type:'CLIPTextEncode',inputs:{text:prompt,clip:['38',0]}},'7':{class_type:'CLIPTextEncode',inputs:{text:S.WAN_NEG,clip:['38',0]}},'48':{class_type:'ModelSamplingSD3',inputs:{model:['37',0],shift:8}},
 '55':{class_type:'Wan22ImageToVideoLatent',inputs:{vae:['39',0],width:w,height:h,length:len,batch_size:1}},
 '3':{class_type:'KSampler',inputs:{model:['48',0],seed:S.cfSeed(),steps:20,cfg:5,sampler_name:'uni_pc',scheduler:'simple',positive:['6',0],negative:['7',0],latent_image:['55',0],denoise:1}},
 '8':{class_type:'VAEDecode',inputs:{samples:['3',0],vae:['39',0]}},'57':{class_type:'CreateVideo',inputs:{images:['8',0],fps:24}},'58':{class_type:'SaveVideo',inputs:{video:['57',0],filename_prefix:'studio/wan5',format:'mp4',codec:'auto'}}};
 if(img){g['56']={class_type:'LoadImage',inputs:{image:img}};g['55'].inputs.start_image=['56',0]}return {g,steps:20,fast:false,w,h,len}}
function wanHintText(W){if(!W)return '';if(!W.modes.length)return `ComfyUI terhubung, tapi model Wan 2.2 belum lengkap: ${W.miss.join(', ')||'model tidak dikenali'}. Taruh file di folder ComfyUI/models (diffusion_models, text_encoders, vae), lalu tekan Cek ComfyUI.`;
 if(!W.ok)return 'ComfyUI kamu belum punya node CreateVideo / SaveVideo. Perbarui ComfyUI ke versi terbaru.';
 const fx=(W.lora.th&&W.lora.tl)||(W.lora.ih&&W.lora.il);const mn=wanMemNote(W,wanPickMode(W,false));return `ComfyUI siap. Ditemukan: ${W.modes.map(m=>m[1]).join(', ')}${fx?' · LoRA cepat 4 langkah':''}.${mn?' '+mn:''}`}
async function wanCheck(force){const h=$('#tvWHint');try{const W=await wanScan(force);if(h)h.textContent=wanHintText(W);const sel=$('#tvWMode');if(sel){sel.innerHTML='<option value="auto">Otomatis</option>'+W.modes.map(([k,l])=>`<option value="${k}">${l}</option>`).join('');sel.value=W.modes.some(m=>m[0]===ST.wmode)?ST.wmode:'auto'}
  const fw=$('#tvWFastW');if(fw)fw.hidden=!((W.lora.th&&W.lora.tl)||(W.lora.ih&&W.lora.il));return W}
 catch(e){WI=null;if(h)h.textContent=/terhubung|menghubungi|refused|50[234]/i.test(e.message)?'ComfyUI belum terbuka. Buka aplikasi ComfyUI (Comfy Desktop) dulu, tunggu sampai siap, lalu tekan Cek ComfyUI.':e.message;return null}}
async function wanClear(){try{const q=await(await S.lFetch('comfy','/queue',{},8000)).json();const pend=(q.queue_pending||[]).map(x=>x[1]),run=(q.queue_running||[]).map(x=>x[1]);
  if(!pend.length&&!run.length){info('ComfyUI tidak sedang mengerjakan apa pun.');return}
  if(!confirm(`Hapus ${pend.length} antrean dan hentikan ${run.length} pekerjaan yang sedang jalan di ComfyUI?`))return;
  if(pend.length)await S.lFetch('comfy','/queue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clear:true})},8000);
  if(run.length)await S.lFetch('comfy','/interrupt',{method:'POST'},8000);try{await S.lFetch('comfy','/free',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({unload_models:true,free_memory:true})},8000)}catch(e){}
  info(`Antrean dikosongkan. ${run.length?'Pekerjaan yang sedang jalan dihentikan di langkah berikutnya; kalau ComfyUI tetap sibuk lama, tutup lalu buka lagi ComfyUI.':''}`)}catch(e){info('ComfyUI belum terbuka.')}}
let WSTOP=false;
/* ComfyUI prints sampler progress ("3/20 [01:10<05:00, 15.2s/it]") to its log: read it to show real progress and to stop a run that would take hours */
async function wanProg(){try{const j=await(await S.lFetch('comfy','/internal/logs/raw',{},6000)).json();const es=(j.entries||[]).slice(-40).reverse();for(const e of es){const m=/(\d+)\/(\d+)\s*\[([\d:]+)<([\d:?]+),\s*([\d.]+)(s\/it|it\/s)/.exec(String(e.m||''));if(m){const spi=m[6]==='s/it'?+m[5]:1/(+m[5]||1);return {k:+m[1],n:+m[2],spi,left:m[4],t:Date.parse(e.t)}}}}catch(e){}return null}
const hms=s=>s>=3600?`${Math.floor(s/3600)} jam ${Math.round(s%3600/60)} menit`:s>=60?`${Math.round(s/60)} menit`:`${Math.round(s)} detik`;
async function wOne(i,tick){const s=S.P.scenes[i];if(!s)return;const W=WI||await wanScan(true);if(!W.modes.length)throw new Error(wanHintText(W));if(!W.ok)throw new Error(wanHintText(W));
 try{const q=await(await S.lFetch('comfy','/queue',{},8000)).json();const busy=[...(q.queue_running||[]),...(q.queue_pending||[])].length;if(busy)throw new Error(`ComfyUI masih mengerjakan ${busy} pekerjaan lain. Tunggu selesai atau tekan "Kosongkan antrean ComfyUI".`)}catch(e){if(/masih mengerjakan/.test(e.message))throw e}
 let img='',ib=null;if(ST.wimg){try{ib=await S.mGet(`img:${s.id}`)}catch(e){}}const mode=wanPickMode(W,!!ib);if(!mode)throw new Error('Tidak ada model Wan 2.2 yang cocok untuk adegan ini.');
 if(ib&&(mode==='5b'||mode==='14i'))img=await S.cfUpload(ib,`studio_${s.id}.png`);
 const prompt=(isJ()?(s.t2vp||textDefault(s)):promptOf(s)).slice(0,1500);const G=mode==='5b'?wan5Graph(W,prompt,img||null):wan14Graph(W,mode,prompt,img||null);
 const t0=Date.now();let lastP=0,pinfo='';const tk=async(sec,pos)=>{if(Date.now()-lastP>10000){lastP=Date.now();const p=await wanProg();if(p&&p.t>=t0-5000){const rest=p.spi*(p.n-p.k);pinfo=`langkah ${p.k}/${p.n} · sisa sekitar ${hms(rest)}`;
   if(p.k>=1&&rest>3*3600&&!ST.wlong){S.cfStop(`Terlalu lambat: satu langkah butuh ${hms(p.spi)}, jadi klip ini perlu sekitar ${hms(rest)} lagi. Biasanya karena memori Mac tidak cukup untuk model ini. Pakai model GGUF yang lebih kecil, turunkan resolusi atau durasi, atau centang "Izinkan proses lama".`)}}
   else if(!p||p.t<t0-5000){if(sec>2700&&!ST.wlong&&wanMemNote(W,mode))S.cfStop(`Terlalu lambat: setelah 45 menit belum selesai satu langkah pun. ${wanMemNote(W,mode)}`);else if(sec>120)pinfo='memuat model atau langkah pertama (bisa beberapa menit)'}}tick(sec,pinfo||pos)};
 const files=await S.cfRun(G.g,tk,(ST.wlong?24*60:150)*60e3);const f=files.find(x=>/\.(mp4|webm|mov|mkv)$/i.test(x.filename))||files.find(x=>x.anim);if(!f)throw new Error('ComfyUI tidak menghasilkan file video.');
 const blob=await S.cfFile(f);await use(s,blob,`Wan 2.2 ${mode==='5b'?'5B':'14B'} · lokal`);return true}
async function wRun(list){if(busy)return;busy=true;WSTOP=false;const prog=$('#tvProg');let ok=0,stop='';const J=vjob('Wan 2.2 membuat klip video');const t0=Date.now();
 try{const W=await wanCheck(true);if(!W)throw new Error($('#tvWHint').textContent);
  {const mn=wanMemNote(W,wanPickMode(W,ST.wimg));if(mn&&!ST.wlong&&!confirm(mn+'\n\nTetap coba? Studio Shorts akan menghentikannya kalau ternyata lebih dari 3 jam.'))throw new Error('Dibatalkan. '+mn)}
  for(let n=0;n<list.length&&!stop&&!VSTOP;n++){const i=list[n];prog.style.width=Math.round(n/list.length*100)+'%';const avg=n?Math.round((Date.now()-t0)/n/60000):0;
   const tick=(sec,pos)=>info(`Wan 2.2 adegan ${i+1} (${n+1} dari ${list.length}) · ${pos||'diproses'}${sec?` · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`:''}${avg?` · rata-rata ${avg} menit per klip`:''}`);tick(0,'mengirim');
   try{await wOne(i,tick);ok++}catch(e){if(VSTOP)break;const m=e.message||'gagal';info(`Adegan ${i+1}: ${m}`);if(/belum terbuka|belum lengkap|Perbarui|terhubung|menolak|memori|Tidak bisa|Terlalu lambat|masih mengerjakan|terlalu lama/i.test(m))stop=m}}
  prog.style.width='100%';if(ok)info(`${ok} klip Wan 2.2 dipasang${stop?`. Berhenti: ${stop}`:''}.`)}
 catch(e){info(e.message)}
 finally{busy=false;vdone(J);if(VSTOP)info(`Dihentikan. ${ok} klip sudah dipasang.`);render();setTimeout(()=>{prog.style.width='0'},1500)}}
/* ---------- Google (Gemini API video model) ---------- */
const GB='https://generativelanguage.googleapis.com/v1beta';
const gKey=()=>String((S.CS&&S.CS.keys&&S.CS.keys.gemini)||'').trim();
function findVid(o,d=0){if(!o||typeof o!=='object'||d>8)return null;if((o.type==='video'||/^video\//.test(o.mime_type||o.mimeType||''))&&(o.data||o.uri))return o;
 for(const v of Array.isArray(o)?o:Object.values(o)){const r=findVid(v,d+1);if(r)return r}return null}
const b64blob=(b64,type)=>{const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'video/mp4'})};
const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(new Error('Gambar tidak bisa dibaca.'));r.readAsDataURL(b)});
function gErr(st,tx){let m='';try{const j=JSON.parse(tx);m=(j.error&&(j.error.message||j.error.status))||''}catch(e){m=tx.slice(0,200)}
 if(st===401||st===403&&/key/i.test(m))return 'API key Gemini ditolak. Periksa key di Pengaturan clipper › AI.';
 if(st===429||/billing|free tier|quota|RESOURCE_EXHAUSTED|limit: 0/i.test(m))return 'Video Google tidak masuk kuota gratis. Aktifkan billing untuk key ini di Google AI Studio, atau pakai cara Manual (Google Flow / Gemini).';
 if(st===404||/not found|not supported/i.test(m))return `Model ${ST.gmodel} tidak tersedia untuk key ini. ${m}`.trim();
 if(/safety|blocked|policy/i.test(m))return 'Prompt ditolak filter keamanan Google. Ubah deskripsi adegan lalu coba lagi.';
 return `Google ${st}: ${m||'gagal'}`}
let GAC=null;
async function gOne(i){const s=S.P.scenes[i];if(!s)return;const key=gKey();if(!key)throw new Error('API key Gemini belum diisi. Buka Pengaturan clipper › AI.');
 let text=promptOf(s);const input=[];
 if(ST.gimg){let b=null;try{b=await S.mGet(`img:${s.id}`)}catch(e){}if(b){input.push({type:'image',mime_type:b.type||'image/png',data:await blobB64(b)});text='<FIRST_FRAME> Animate this image. '+text}}
 const body={model:ST.gmodel,input:input.length?[...input,{type:'text',text}]:text,response_format:{type:'video',aspect_ratio:S.P.aspect==='16:9'?'16:9':'9:16',resolution:ST.gres}};
 GAC=new AbortController();const to=setTimeout(()=>GAC.abort(),8*60e3);let r;
 try{r=await fetch(GB+'/interactions',{method:'POST',signal:GAC.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)})}
 catch(e){throw new Error(GAC.signal.aborted?(VSTOP?'Dihentikan.':'Google terlalu lama membuat video (lebih dari 8 menit).'):'Google tidak bisa dihubungi. Periksa internet.')}finally{clearTimeout(to)}
 const tx=await r.text();if(!r.ok)throw new Error(gErr(r.status,tx));let j={};try{j=JSON.parse(tx)}catch(e){throw new Error('Jawaban Google tidak terbaca.')}
 const v=findVid(j);if(!v)throw new Error(gErr(r.status,JSON.stringify(j.error||j).slice(0,300)));
 let blob;if(v.data)blob=b64blob(v.data,v.mime_type||v.mimeType);
 else{const u=/^https?:/.test(v.uri)?v.uri:`${GB}/${String(v.uri).replace(/^\/?(v1beta\/)?/,'')}`;const d=await fetch(u,{headers:{'x-goog-api-key':key}});if(!d.ok)throw new Error('Video Google tidak bisa diunduh ('+d.status+').');blob=await d.blob()}
 if(!blob.size)throw new Error('Video Google kosong.');
 await use(s,blob,'Google · '+(GMODELS.find(m=>m[0]===ST.gmodel)||[ST.gmodel,ST.gmodel])[1]);return true}
async function gRun(list){if(busy)return;const est=list.reduce((a,i)=>a+durOf(S.P.scenes[i]),0)*(GRATE[ST.gres]||.1);
 if(!confirm(`Buat ${list.length} klip dengan Google (${ST.gres}). Perkiraan biaya sekitar US$${est.toFixed(2)}, ditagih ke akun Google untuk API key ini. Lanjutkan?`))return;
 busy=true;const prog=$('#tvProg');let ok=0,stop='';const J=vjob('Google membuat klip video');
 try{for(let n=0;n<list.length&&!stop&&!VSTOP;n++){const i=list[n];info(`Google membuat klip adegan ${i+1} (${n+1} dari ${list.length}); bisa 1–3 menit per klip…`);prog.style.width=Math.round(n/list.length*100)+'%';
   try{await gOne(i);ok++}catch(e){if(VSTOP)break;const m=e.message||'gagal';info(`Adegan ${i+1}: ${m}`);if(/kuota gratis|ditolak|belum diisi|tidak tersedia|terlalu lama|dihubungi/.test(m))stop=m}}
  prog.style.width='100%';if(ok)info(`${ok} klip Google dipasang${stop?`. Berhenti: ${stop}`:''}.`)}
 finally{busy=false;vdone(J);if(VSTOP)info(`Dihentikan. ${ok} klip sudah dipasang.`);render();setTimeout(()=>{prog.style.width='0'},1500)}}

async function use(s,blob,by){await S.setSceneVid(s,blob);await S.mPut(`vid:${s.id}`,blob);s.stock={t:'video',id:'t2v:'+Date.now(),by,url:''};S.changed(true);try{S.renderScenes()}catch(e){}try{window.__kk.renderScenes()}catch(e){}}
let busy=false;
let VSTOP=false;const vjob=l=>{VSTOP=false;const sb=$('#tvStop');if(sb)sb.hidden=false;return window.__job?window.__job.start(l,{cancel:haltV}):{end(){}}};
function haltV(){VSTOP=true;try{GAC&&GAC.abort()}catch(e){}if(ST.eng==='wan'){try{S.cfStop()}catch(e){}}info('Menghentikan pembuatan klip…')}
const vdone=J=>{J.end();const sb=$('#tvStop');if(sb)sb.hidden=true};
async function run(list,test){if(busy)return;busy=true;const prog=$('#tvProg');let ok=0;const J=vjob('Membuat klip video');
 try{for(let n=0;n<list.length&&!VSTOP;n++){const i=list[n];info(`${test?'Mengambil contoh':'Membuat klip'} adegan ${i+1} (${n+1} dari ${list.length})…`);prog.style.width=Math.round(n/list.length*100)+'%';
   try{await makeOne(i,test);ok++}catch(e){const m=String(e&&(e.message||e.error||e)||'');info(`Adegan ${i+1}: ${/insufficient|funds|allowance|credit|quota|limit/i.test(m)?'kuota gratis Puter habis untuk bulan ini. Pakai cara manual.':m||'gagal'}`);if(/insufficient|funds|allowance|credit|quota/i.test(m))break}}
  prog.style.width='100%';if(ok)info(`${ok} klip dipasang${test?' (contoh tanpa kuota)':''}.`)}
 finally{busy=false;vdone(J);if(VSTOP)info(`Dihentikan. ${ok} klip sudah dipasang.`);render();setTimeout(()=>{prog.style.width='0'},1500)}}

/* ---------- director script ---------- */
let DBUSY=false;
async function direct(){if(DBUSY)return;const sc=S.P.scenes||[];if(!sc.length){toast('Buat adegan dulu.');return}
 if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info2('Aktifkan AI dulu di Clipper › Setelan › AI.');return}
 DBUSY=true;const b=$('#tvDir');b.disabled=true;let k={};try{k=window.__kk.K()}catch(e){}
 const tk=(k.tokoh||[]).filter(x=>x.nama),bd=(k.benda||[]).filter(x=>x.nama);let style='';try{style=window.__kk.styleName()}catch(e){}
 try{for(let a=0;a<sc.length;a+=8){const part=sc.slice(a,a+8);info2(`AI menulis arahan adegan ${a+1}–${a+part.length} dari ${sc.length}…`);
   const j=await S.aiJSON(`Kamu sutradara video ${S.P.aspect==='16:9'?'YouTube mendatar 16:9':'pendek vertikal 9:16'} berjudul "${k.judul||k.topik||''}". Gaya visual: ${style||'sinematik'}.
Tokoh tetap: ${tk.length?tk.map(x=>`${x.nama} (${x.desc||x.jenis||''})`).join('; '):'tidak ada'}.
Benda/lokasi: ${bd.length?bd.map(x=>`${x.nama} (${x.desc||x.jenis||''})`).join('; '):'-'}.
Untuk tiap adegan, tulis arahan video dalam bahasa Inggris untuk model video Google (Veo / Gemini Omni). Satu adegan = satu bidikan berkelanjutan sesuai durasinya, menggambarkan isi narasinya. Setiap kali tokoh muncul, tulis ulang ciri fisik dan pakaiannya lengkap agar konsisten. Narasi direkam terpisah: video tanpa dialog, tanpa narator, tanpa musik, hanya suara sekitar. Tanpa teks atau tulisan di layar.
${part.map((x,i)=>`${a+i+1}. (${durOf(x)} detik) ${x.narr}`).join('\n')}
JSON: {"adegan":[{"no":1,"prompt":"satu paragraf prompt teks","json":{"shot":{"framing":"","camera_movement":"","lens":""},"subject":"","action":"","setting":{"location":"","time_of_day":"","weather":""},"lighting":"","style":"","audio":{"ambience":"","sfx":"","dialogue":"none","music":"none"},"duration_seconds":6,"aspect_ratio":"${S.P.aspect==='16:9'?'16:9':'9:16'}","negative":"text, captions, watermark"}}]}`);
   (j.adegan||[]).forEach((x,i)=>{const s=sc[(+x.no||a+i+1)-1];if(!s)return;if(x.prompt)s.t2vp=String(x.prompt).trim();if(x.json&&typeof x.json==='object'){x.json.duration_seconds=durOf(s);s.t2vj=JSON.stringify(x.json,null,2)}})}
  S.changed(false);const n=sc.filter(s=>s.t2vp||s.t2vj).length;info2(`Naskah sutradara siap untuk ${n} adegan. Periksa, sunting kalau perlu, lalu buat klipnya.`)}
 catch(e){info2(e.message)}finally{DBUSY=false;b.disabled=false;render()}}
const info2=t=>{const e=$('#tvDirInfo');if(e)e.textContent=t||''};
function copyAll(){const sc=S.P.scenes||[];if(!sc.length){toast('Belum ada adegan.');return}
 const t=isJ()?JSON.stringify(sc.map((s,i)=>{let o;try{o=JSON.parse(promptOf(s))}catch(e){o={prompt:promptOf(s)}}return {adegan:i+1,...o}}),null,2):sc.map((s,i)=>`Adegan ${i+1} (${durOf(s)} detik):\n${promptOf(s)}`).join('\n\n');
 S.copyText(t);toast(`Arahan ${sc.length} adegan disalin (${isJ()?'JSON':'teks'}).`)}

/* ---------- list ---------- */
const URLS=new Map();
async function thumb(s){try{const b=await S.mGet(`vid:${s.id}`);if(b)return{t:'v',u:URL.createObjectURL(b)}}catch(e){}try{const b=await S.mGet(`img:${s.id}`);if(b)return{t:'i',u:URL.createObjectURL(b)}}catch(e){}return null}
async function render(){const box=$('#tvList');if(!box)return;URLS.forEach(u=>URL.revokeObjectURL(u));URLS.clear();
 $('#tvEng').value=ST.eng;$('#tvModel').value=ST.model;$('#tvSec').value=String(ST.sec);$('#tvImg').checked=!!ST.img;$('#tvGModel').value=ST.gmodel;$('#tvGRes').value=ST.gres;$('#tvGImg').checked=!!ST.gimg;$('#tvWRes').value=ST.wres;$('#tvWSec').value=String(ST.wsec);$('#tvWImg').checked=!!ST.wimg;$('#tvWFast').checked=!!ST.wfast;$('#tvWLong').checked=!!ST.wlong;if(ST.eng==='wan'&&!render.wc){render.wc=1;wanCheck(true)}if(ST.eng!=='wan')render.wc=0;
 $$('[data-tvfmt]').forEach(b=>b.classList.toggle('on',b.dataset.tvfmt===(ST.fmt||'text')));{const sc0=S.P.scenes||[],n=sc0.filter(s=>isJ()?s.t2vj:s.t2vp).length;const bd=$('#tvDirB');if(bd)bd.textContent=sc0.length?`${n}/${sc0.length} adegan`:'';const db=$('#tvDir');if(db)db.textContent=n?'Tulis ulang naskah sutradara':'Tulis naskah sutradara'}
 {const gh=$('#tvGHint');if(gh&&!gKey())gh.textContent='Isi API key Gemini dulu di Pengaturan clipper › AI. Video Google berbayar: aktifkan billing untuk key itu di Google AI Studio.'}$$('[data-tveng]').forEach(d=>d.hidden=d.dataset.tveng!==ST.eng);
 const ar=$('#tvAr');if(ar)ar.textContent=S.P.aspect==='16:9'?'16:9 mendatar':'9:16 tegak';
 const sc=S.P.scenes||[];if(!sc.length){box.innerHTML='<p class="hint">Belum ada adegan. Buat dulu di Adegan › Gambar: tekan Buat adegan dari naskah.</p>';return}
 const rows=[];for(let i=0;i<sc.length;i++){const s=sc[i],t=await thumb(s);if(t)URLS.set(s.id,t.u);const vid=s.stock&&s.stock.t==='video';
  rows.push(`<div class="tv-row${S.P.aspect==='16:9'?' w':''}"><div class="pv">${t?t.t==='v'?`<video src="${t.u}" muted loop playsinline autoplay></video>`:`<img src="${t.u}" alt="">`:'Belum ada gambar'}</div>
   <div><b>Adegan ${i+1}</b>${vid?` <span class="badge ok">klip: ${esc(s.stock.by||'video')}</span>`:''}<textarea rows="${isJ()?9:3}" class="${isJ()?'json':''}" data-tvp="${i}" spellcheck="false">${esc(promptOf(s))}</textarea>
   <div class="btns">${ST.eng==='puter'||ST.eng==='google'||ST.eng==='wan'?`<button class="btn sm primary" type="button" data-tvgo="${i}">Buat klip</button>`:''}<button class="btn sm" type="button" data-tvcopy="${i}">Salin prompt</button><label class="btn sm">Pasang video<input type="file" accept="video/*" data-tvfile="${i}" hidden></label>${vid?`<button class="btn sm ghost" type="button" data-tvdrop="${i}">Kembali ke gambar</button>`:''}</div></div></div>`)}
 box.innerHTML=rows.join('')}

/* ---------- events ---------- */
kl.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='tvAll'){const planned=(S.P.scenes||[]).some(x=>x.plan==='video'&&!x.card);const list=(S.P.scenes||[]).map((s,i)=>s.stock&&s.stock.t==='video'?-1:i).filter(i=>i>=0&&!(S.P.scenes[i].card)&&(!planned||S.P.scenes[i].plan==='video'));if(!list.length){toast('Semua adegan sudah punya klip.');return}run(list,false)}
 else if(b.id==='tvGAll'){const planned=(S.P.scenes||[]).some(x=>x.plan==='video'&&!x.card);const list=(S.P.scenes||[]).map((s,i)=>s.stock&&s.stock.t==='video'?-1:i).filter(i=>i>=0&&!(S.P.scenes[i].card)&&(!planned||S.P.scenes[i].plan==='video'));if(!list.length){toast('Semua adegan sudah punya klip.');return}gRun(list)}
 else if(b.id==='tvWAll'){const planned=(S.P.scenes||[]).some(x=>x.plan==='video'&&!x.card);const list=(S.P.scenes||[]).map((s,i)=>s.stock&&s.stock.t==='video'?-1:i).filter(i=>i>=0&&!(S.P.scenes[i].card)&&(!planned||S.P.scenes[i].plan==='video'));if(!list.length){toast('Semua adegan sudah punya klip.');return}wRun(list)}
 else if(b.id==='tvWCheck')wanCheck(true);
 else if(b.id==='tvWClear')wanClear();
 else if(b.id==='tvStop')haltV();
 else if(b.id==='tvTest')run([0],true);
 else if(b.id==='tvDir')direct();else if(b.id==='tvCopyAll')copyAll();
 else if(b.dataset.tvfmt){ST.fmt=b.dataset.tvfmt;save();render()}
 else if(b.dataset.tvgo!=null){if(ST.eng==='google')gRun([+b.dataset.tvgo]);else if(ST.eng==='wan')wRun([+b.dataset.tvgo]);else run([+b.dataset.tvgo],false)}
 else if(b.dataset.tvcopy!=null){const ta=document.querySelector(`[data-tvp="${b.dataset.tvcopy}"]`);S.copyText(ta?ta.value:'');toast('Prompt disalin.')}
 else if(b.dataset.tvdrop!=null){const s=S.P.scenes[+b.dataset.tvdrop];try{S.dropSceneVid(s)}catch(x){}try{await S.mDel(`vid:${s.id}`)}catch(x){}delete s.stock;S.changed(true);try{S.renderScenes()}catch(x){}render()}});
kl.addEventListener('change',async e=>{const el=e.target;
 if(el.id==='tvEng'){ST.eng=el.value;save();render()}else if(el.id==='tvModel'){ST.model=el.value;save()}else if(el.id==='tvSec'){ST.sec=+el.value;save()}else if(el.id==='tvImg'){ST.img=el.checked;save()}else if(el.id==='tvGModel'){ST.gmodel=el.value;save()}else if(el.id==='tvGRes'){ST.gres=el.value;save()}else if(el.id==='tvGImg'){ST.gimg=el.checked;save()}else if(el.id==='tvWMode'){ST.wmode=el.value;save()}else if(el.id==='tvWRes'){ST.wres=el.value;save()}else if(el.id==='tvWSec'){ST.wsec=+el.value;save()}else if(el.id==='tvWImg'){ST.wimg=el.checked;save()}else if(el.id==='tvWFast'){ST.wfast=el.checked;save()}else if(el.id==='tvWLong'){ST.wlong=el.checked;save()}
 else if(el.dataset.tvfile!=null&&el.files[0]){const s=S.P.scenes[+el.dataset.tvfile];try{await use(s,el.files[0],'video sendiri');info(`Video dipasang di adegan ${+el.dataset.tvfile+1}.`)}catch(x){toast('Video tidak bisa dibaca.')}render()}});
kl.addEventListener('input',e=>{const el=e.target;if(el.dataset.tvp!=null){const s=S.P.scenes[+el.dataset.tvp];if(s){if(isJ())s.t2vj=el.value;else s.t2vp=el.value;clearTimeout(render.t);render.t=setTimeout(()=>S.changed(false),500)}}});
{const prev=window.__goAlias;window.__goAlias=(sec,sub)=>{const r=prev?prev(sec,sub):null;const s2=r?r[0]:sec,u2=r?r[1]:sub;if(s2==='kadegan'&&u2==='klip')setTimeout(render,0);return r}}
/* per-scene actions for the shared scene cards in Adegan */
async function goScene(i){const s=S.P.scenes[i];if(!s)return;if(ST.eng==='google')return gRun([i]);if(ST.eng==='wan')return wRun([i]);if(ST.eng==='puter')return run([i],false);S.copyText(promptOf(s));toast('Prompt video disalin. Buat di Google Flow atau Gemini, lalu tekan Pasang video.')}
function setPrompt(i,v){const s=S.P.scenes[i];if(!s)return;if(isJ())s.t2vj=v;else s.t2vp=v;clearTimeout(setPrompt.t);setPrompt.t=setTimeout(()=>S.changed(false),500)}
async function dropScene(i){const s=S.P.scenes[i];if(!s)return;try{S.dropSceneVid(s)}catch(x){}try{await S.mDel(`vid:${s.id}`)}catch(x){}delete s.stock;S.changed(true);try{S.renderScenes()}catch(x){}try{window.__kk.renderScenes()}catch(x){}}
window.__t2v={render,run,promptOf,gOne,gRun,direct,copyAll,ST,goScene,setPrompt,dropScene,use,isJ,engName:()=>({puter:'Puter',google:'Google Veo',wan:'Wan 2.2 lokal',manual:'Manual'})[ST.eng]||ST.eng,wanScan,wan14Graph,wan5Graph,wanPickMode}}
