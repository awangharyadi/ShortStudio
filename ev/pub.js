/* Studio Shorts · Publikasi for Clipper and Explainer 3D (same flow as Buat video › Publikasi). */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,go,aiOK,aiJSON,saveFile,slugify,optsHTML,fmtT,copyText,chkHTML,modal,closeModal,ic,IC_OK,IC_WARN,PLATS,calAdd,clamp}=S;
/* sections, rail entries and icons are added from here, so the app page needs no markup for them */
const SUBS=[['ringkas','Ringkasan'],['ig','Instagram Reels'],['yt','YouTube Shorts']];
{const panel=document.getElementById('panel');['cpub','xpub'].forEach(id=>{if(!document.getElementById('sec-'+id))panel.insertAdjacentHTML('beforeend',`<div class="sec" id="sec-${id}">${SUBS.map(([k],i)=>`<div class="sub${i?'':' on'}" data-sub="${k}"><div class="p2" data-k="${k}"></div></div>`).join('')}</div>`)});
 S.SECS.cpub={t:'Publikasi klip',d:'Unggah otomatis sebagai Instagram Reels dan YouTube Shorts.',subs:SUBS,rl:'Publikasi'};S.SECS.xpub={t:'Publikasi explainer',d:'Unggah otomatis sebagai Instagram Reels dan YouTube Shorts.',subs:SUBS,rl:'Publikasi'};
 if(!S.MODES.clip.includes('cpub'))S.MODES.clip.push('cpub');if(!S.MODES.xv.includes('xpub'))S.MODES.xv.push('xpub');S.ICON.cpub=S.ICON.xpub=S.ICON.publikasi}
const VARS=[['{caption}','caption'],['{judul}','judul'],['{tagar}','tagar'],['{akun}','akun']];
const PRIV_YT=[['public','Publik'],['unlisted','Tidak publik'],['private','Pribadi']],CATS=[['27','Pendidikan'],['24','Hiburan'],['22','Orang & Blog'],['26','Gaya & Tutorial'],['25','Berita & Politik'],['28','Sains & Teknologi'],['20','Game']];
const MODE={cpub:'clip',xpub:'xv'};
let PS={};try{PS=JSON.parse(localStorage.getItem('studioShorts.pub2')||'{}')||{}}catch(e){PS={}}
const psave=()=>{try{localStorage.setItem('studioShorts.pub2',JSON.stringify(PS))}catch(e){}};
function platDef(k){const src=(S.P&&S.P.pub&&S.P.pub[k])||{};const d={on:true,handle:'',tags:'',tpl:'{caption}\n\n{tagar}',cover:0,privacy:k==='tiktok'||k==='yt'?'public':'',comment:true,duet:true,stitch:true,ai:true,brand:false,feed:true,collab:'',title:'{judul}',kids:false,cat:'27',synth:true};
 const o={...d};['on','handle','tags','privacy','comment','duet','stitch','ai','brand','feed','collab','kids','cat','synth'].forEach(f=>{if(src[f]!=null)o[f]=src[f]});return o}
function st(m){const s=PS[m]||(PS[m]={when:'',caps:{},sel:'',tiktok:platDef('tiktok'),ig:platDef('ig'),yt:platDef('yt')});['tiktok','ig','yt'].forEach(k=>{if(!s[k])s[k]=platDef(k)});if(!s.caps)s.caps={};return s}

/* --- what is being published: a clip, or an Explainer render --- */
function src(m){
 if(m==='clip'){const C=S.C,s=st(m);const clips=(C&&C.clips)||[];let i=clips.findIndex(c=>c.id===s.sel);if(i<0)i=C&&C.sel>=0?C.sel:clips.length?0:-1;const c=clips[i]||null;
  if(!c)return{m,empty:'Belum ada klip. Buat klip dulu di Buat klip.',goto:'csumber'};
  const inf=S.cInfo(c),dim=S.CSIZE[c.fmt]||[1080,1920];let text='';try{text=inf.segs.map(([a,b])=>(C.words||[]).filter(w=>w.s<b&&w.e>a).map(w=>w.t).join(' ')).join(' … ').slice(0,5000)}catch(e){}
  return{m,key:c.id,idx:i,title:(c.title||'Klip '+(i+1)).trim(),text,dur:inf.total,W:dim[0],H:dim[1],blob:c.out&&c.out.blob,ext:c.out&&c.out.ext,source:C.name||'',
   options:clips.map((x,j)=>[x.id,`${j+1}. ${(x.title||'Klip '+(j+1)).slice(0,48)}${x.out?' · siap':''}`])}}
 const X=window.__xv&&window.__xv.XV;if(!X)return{m,empty:'Explainer 3D belum termuat.',goto:'xgaya'};const XS=window.__xv.XS(),s=st(m);
 const outs=[...((X.outMeta&&X.outMeta.entries())||[])].filter(([n])=>X.out&&X.out.has(n));
 if(!outs.length)return{m,empty:'Belum ada video Explainer yang dirender di sesi ini. Render dulu di Render.',goto:'xrender'};
 let pick=outs.find(([n])=>n===s.sel)||outs[outs.length-1];const [nm,meta]=pick;const cues=(X.meta&&(X.meta.captions||[]).map(c=>c&&c.text).filter(Boolean))||[];
 const sty=X.byId&&X.byId.get(XS.style);
 return{m,key:nm,title:(XS.custom?XS.nTopic:XS.topic)||(sty&&sty.titleEn)||'Video explainer',text:cues.join(' '),dur:meta.T,W:meta.W,H:meta.H,blob:X.out.get(nm),ext:meta.ext,source:'',
  options:outs.map(([n,mm])=>[n,`${n} · ${mm.W}×${mm.H} · ${fmtT(mm.T)}`])}}
const capOf=(m,v)=>{const s=st(m);return s.caps[v.key]!=null?s.caps[v.key]:v.title};
function tags(m,k){const raw=(st(m)[k].tags||'').split(/[\s,]+/).map(x=>x.trim()).filter(Boolean),seen=new Set();return raw.map(x=>'#'+x.replace(/^#+/,'').replace(/[^\p{L}\p{N}_]/gu,'')).filter(x=>x.length>1&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase()))}
function fill(m,v,tpl,k){const t=k==='yt'?tags(m,k).slice(0,3):tags(m,k);return String(tpl||'').replace(/\{caption\}/g,capOf(m,v).trim()).replace(/\{judul\}/g,v.title).replace(/\{sumber\}/g,v.source||'').replace(/\{tagar\}/g,t.join(' ')).replace(/\{akun\}/g,st(m)[k].handle||'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
const hashN=t=>(t.match(/#[\p{L}\p{N}_]+/gu)||[]).length;
function checks(m,v,k){const p=st(m)[k],L=PLATS[k],out=[],cap=fill(m,v,p.tpl,k);
 out.push(v.blob?['ok','Video',`${(v.ext||'mp4').toUpperCase()} · ${(v.blob.size/1048576).toFixed(1)} MB`]:['warn','Video','Belum dirender']);
 out.push(v.H>v.W?['ok','Format',`${v.W}×${v.H} vertikal`]:['warn','Format',`${v.W}×${v.H}; sebaiknya 9:16 vertikal`]);
 if(k==='yt')out.push(v.dur<=180?['ok','Durasi',`${fmtT(v.dur)}; masuk Shorts (maks. 3 menit)`]:['bad','Durasi','Lebih dari 3 menit; diunggah sebagai video biasa, bukan Shorts']);
 else if(k==='ig')out.push(v.dur<=180?['ok','Durasi',fmtT(v.dur)]:['warn','Durasi','Reels di atas 3 menit tidak direkomendasikan ke penonton baru']);else out.push(['ok','Durasi',fmtT(v.dur)]);
 if(k==='yt'){const t=fill(m,v,p.title,k);out.push(!t?['bad','Judul','Masih kosong']:t.length>L.title?['bad','Judul',`${t.length}/${L.title} karakter; terlalu panjang`]:['ok','Judul',`${t.length}/${L.title} karakter`])}
 out.push(!cap?['warn',k==='yt'?'Deskripsi':'Caption','Masih kosong']:cap.length>L.cap?['bad',k==='yt'?'Deskripsi':'Caption',`${cap.length}/${L.cap} karakter; terlalu panjang`]:['ok',k==='yt'?'Deskripsi':'Caption',`${cap.length.toLocaleString('id-ID')}/${L.cap.toLocaleString('id-ID')} karakter`]);
 if(L.tagMax){const h=hashN(cap);out.push(h>L.tagMax?['bad','Tagar',`${h} tagar; Instagram membatasi ${L.tagMax} per postingan`]:['ok','Tagar',`${h}/${L.tagMax}`])}
 out.push(p.handle?['ok','Akun',`${p.handle} · belum terhubung`]:['warn','Akun','Nama akun belum diisi']);return out}

/* --- rendering the section --- */
const tog=(m,k,f,l,h)=>`<label class="tog"><span>${l}${h?`<small>${h}</small>`:''}</span><input type="checkbox" class="sw-t" data-p2="${k}.${f}"${st(m)[k][f]?' checked':''}></label>`;
function summary(m,v,sec){const s=st(m);
 const pick=v.options&&v.options.length>1?`<label>${m==='clip'?'Klip':'Video'}<select data-p2sel>${optsHTML(v.options,v.key)}</select></label>`:'';
 const vid=v.blob?`<p class="hint">${esc(v.title)} · ${v.W}×${v.H} · ${fmtT(v.dur)} · siap diunggah.</p>`:`<p class="hint">${m==='clip'?'Klip ini belum dirender.':'Video belum dirender.'}</p><div class="btns"><button class="btn primary" data-p2act="render">${m==='clip'?'Render klip ini':'Buka Render'}</button></div>`;
 return `<div class="note info"><b>Akun belum terhubung</b><span>Studio Shorts menyiapkan video, sampul, dan teks unggahan untuk kamu unggah manual. Pengaturan ini dipakai otomatis setelah akun tersambung.</span></div>
 <div class="card"><h3>${m==='clip'?'Klip yang dipublikasikan':'Video yang dipublikasikan'}</h3>${pick}${vid}</div>
 <div class="card"><h3>Caption utama</h3><label>Caption<textarea rows="3" data-p2cap placeholder="Kalimat pembuka yang membuat orang berhenti menggulir">${esc(capOf(m,v))}</textarea></label>
  <div class="btns"><button class="btn primary" data-p2act="ai"${aiOK()?'':' hidden'}>Tulis caption tiap platform dengan AI</button></div>${aiOK()?'':'<p class="hint">Fitur AI aktif saat dibuka di Claude, atau isi API key Gemini di Clipper › Setelan › AI.</p>'}</div>
 <div class="plats">${Object.entries(PLATS).map(([k,L])=>{const p=s[k],c=checks(m,v,k),bad=c.filter(x=>x[0]==='bad').length,w=c.filter(x=>x[0]==='warn').length;
  return `<div class="plat"><div class="ph"><span class="mark ${L.mk}" aria-hidden="true">${L.ab}</span><div style="flex:1"><b>${L.name}</b><div class="hint">${esc(p.handle||'Akun belum diisi')}</div></div><span class="badge mute">Belum terhubung</span></div>
  ${tog(m,k,'on','Ikut dipublikasikan')}<div class="hint">${bad?`<b style="color:var(--acc)">${bad} masalah</b> · `:''}${w?`${w} catatan`:bad?'':'Siap diunggah'}</div>
  <div class="btns"><button class="btn sm" data-go="${sec}/${k}">Atur ${L.name}</button><button class="btn sm primary" data-p2prep="${k}"${p.on?'':' disabled'}>Siapkan unggahan</button></div></div>`}).join('')}</div>
 <div class="card"><h3>Rencana tayang</h3><label>Tanggal dan jam<input type="datetime-local" data-p2when value="${esc(s.when||'')}"></label><div class="btns"><button class="btn" data-p2act="cal">Tambah ke kalender konten</button><button class="btn ghost" data-go="publikasi/kalender">Lihat kalender</button></div><p class="hint">Kalendernya sama dengan Buat video › Publikasi, jadi semua jadwal terkumpul di satu tempat.</p></div>`}
function form(m,v,k){const p=st(m)[k],L=PLATS[k];let set='';
 if(k==='tiktok')set=`<label>Siapa yang bisa menonton<select data-p2="tiktok.privacy">${optsHTML([['public','Semua orang'],['friends','Teman'],['private','Hanya saya']],p.privacy)}</select></label>${tog(m,k,'comment','Izinkan komentar')}${tog(m,k,'duet','Izinkan Duet')}${tog(m,k,'stitch','Izinkan Stitch')}${tog(m,k,'ai','Label konten buatan AI','Disarankan bila narasi atau visual dibuat dengan AI')}${tog(m,k,'brand','Konten promosi / bermerek')}`;
 if(k==='ig')set=`${tog(m,k,'feed','Tampilkan juga di feed profil')}${tog(m,k,'ai','Label info AI','Disarankan bila narasi atau visual dibuat dengan AI')}<label>Kolaborator<input type="text" data-p2="ig.collab" value="${esc(p.collab)}" placeholder="@akunkolaborator"></label>`;
 if(k==='yt')set=`<label>Visibilitas<select data-p2="yt.privacy">${optsHTML(PRIV_YT,p.privacy)}</select></label><label>Penonton<select data-p2="yt.kids">${optsHTML([['false','Bukan konten untuk anak'],['true','Dibuat untuk anak']],String(p.kids))}</select></label><label>Kategori<select data-p2="yt.cat">${optsHTML(CATS,p.cat)}</select></label>${tog(m,k,'synth','Konten diubah atau sintetis','Centang bila ada suara atau visual realistis buatan AI')}`;
 const vars=`<div class="vars">${VARS.map(([x,l])=>`<button type="button" data-p2var="${x}" data-plat="${k}">${l}</button>`).join('')}</div>`;
 return `<div class="card"><div class="ph" style="display:flex;align-items:center;gap:10px"><span class="mark ${L.mk}" aria-hidden="true">${L.ab}</span><div style="flex:1"><h3>Akun ${L.name}</h3><span class="hint">Disimpan untuk ${m==='clip'?'Clipper':'Explainer 3D'}; dipakai otomatis setelah akun terhubung.</span></div><span class="badge mute">Belum terhubung</span></div>
  <label>Nama akun<input type="text" data-p2="${k}.handle" value="${esc(p.handle)}" placeholder="@akunkamu"></label>${tog(m,k,'on','Ikut dipublikasikan')}<button class="btn" disabled>Hubungkan akun ${L.name} · segera</button></div>
 <div class="card"><h3>${k==='yt'?'Judul dan deskripsi':'Caption'}</h3>${k==='yt'?`<label>Template judul<input type="text" data-p2="yt.title" value="${esc(p.title)}"></label>`:''}
  <label>${k==='yt'?'Template deskripsi':'Template caption'}<textarea rows="4" data-p2="${k}.tpl">${esc(p.tpl)}</textarea></label>${vars}
  <label>${k==='yt'?'Tag video (pisahkan dengan koma)':'Tagar'}<input type="text" data-p2="${k}.tags" value="${esc(p.tags)}" placeholder="${k==='yt'?'shorts, fakta, edukasi':'#fyp #edukasi'}"></label>
  <h4>Hasil akhir</h4>${k==='yt'?'<div class="preview" data-p2prev="yt-title"></div>':''}<div class="preview" data-p2prev="${k}"></div><div class="counter" data-p2cnt="${k}"></div>
  <div class="btns"><button class="btn sm" data-p2copy="${k}">Salin ${k==='yt'?'deskripsi':'caption'}</button>${k==='yt'?'<button class="btn sm" data-p2copy="yt-title">Salin judul</button><button class="btn sm" data-p2copy="yt-tags">Salin tag</button>':''}</div></div>
 <div class="card"><h3>Pengaturan postingan</h3>${set}</div>
 <div class="card"><h3>Sampul</h3>${v.blob?`<div class="cover"><canvas width="144" height="${Math.round(144*v.H/v.W)}" data-p2cov="${k}" style="--ar:${v.W}/${v.H}"></canvas><div style="display:flex;flex-direction:column;gap:8px"><label>Ambil dari detik<div class="rng"><input type="range" min="0" max="${Math.max(.1,v.dur-.1).toFixed(1)}" step="0.1" data-p2="${k}.cover" value="${Math.min(+p.cover||0,v.dur)}"><output>${(+p.cover||0).toFixed(1)}</output></div></label><button class="btn sm" data-p2cover="${k}">Simpan sampul (PNG)</button></div></div>`:'<p class="hint">Sampul diambil dari video setelah dirender.</p>'}</div>
 <div class="card"><h3>Pemeriksaan</h3><div class="checks" data-p2chk="${k}"></div><div class="btns"><button class="btn primary wide" data-p2prep="${k}">Siapkan unggahan</button><a class="btn" href="${L.url}" target="_blank" rel="noopener">${L.open}</a></div></div>`}
let CUR=null;
function render(sec,sub){const m=MODE[sec];if(!m)return;const host=$('#sec-'+sec);if(!host)return;const v=src(m);CUR={sec,m,v};
 const box=host.querySelector(`.sub[data-sub="${sub||'ringkas'}"] .p2`)||host.querySelector('.sub.on .p2');if(!box)return;
 if(v.empty){box.innerHTML=`<div class="note info"><b>Belum ada yang bisa dipublikasikan</b><span>${esc(v.empty)}</span><button class="btn sm" data-go="${v.goto}">Buka</button></div>`;return}
 box.innerHTML=box.dataset.k==='ringkas'?summary(m,v,sec):form(m,v,box.dataset.k);live();covers()}
function live(){if(!CUR||CUR.v.empty)return;const {m,v}=CUR;Object.keys(PLATS).forEach(k=>{const L=PLATS[k],p=st(m)[k],cap=fill(m,v,p.tpl,k);
 const pv=document.querySelector(`[data-p2prev="${k}"]`);if(pv)pv.textContent=cap||'(kosong)';const cn=document.querySelector(`[data-p2cnt="${k}"]`);if(cn){cn.textContent=`${cap.length.toLocaleString('id-ID')} / ${L.cap.toLocaleString('id-ID')} karakter · ${hashN(cap)} tagar${L.tagMax?` (maks. ${L.tagMax})`:''}`;cn.classList.toggle('over',!!(cap.length>L.cap||(L.tagMax&&hashN(cap)>L.tagMax)))}
 if(k==='yt'){const t=fill(m,v,p.title,k),tp=document.querySelector('[data-p2prev="yt-title"]');if(tp)tp.textContent=t||'(kosong)'}
 const ch=document.querySelector(`[data-p2chk="${k}"]`);if(ch)ch.innerHTML=chkHTML(checks(m,v,k))})}
async function frameAt(blob,t,w){const url=URL.createObjectURL(blob);const vd=document.createElement('video');vd.muted=true;vd.playsInline=true;vd.preload='auto';vd.src=url;
 try{await new Promise((r,j)=>{vd.onloadeddata=r;vd.onerror=()=>j(new Error('Video tidak bisa dibaca.'))});await new Promise(r=>{vd.onseeked=r;vd.currentTime=clamp(t,0,Math.max(0,(vd.duration||1)-.05))});
  const c=document.createElement('canvas'),W=w||vd.videoWidth;c.width=W;c.height=Math.round(W*vd.videoHeight/vd.videoWidth);c.getContext('2d').drawImage(vd,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
let covT=0;function covers(){clearTimeout(covT);covT=setTimeout(async()=>{if(!CUR||!CUR.v.blob)return;for(const cv of $$('[data-p2cov]')){try{const k=cv.dataset.p2cov,f=await frameAt(CUR.v.blob,+st(CUR.m)[k].cover||0,288);cv.width=f.width;cv.height=f.height;cv.getContext('2d').drawImage(f,0,0)}catch(e){}}},150)}
async function saveCover(k){const {m,v}=CUR;if(!v.blob){toast('Render videonya dulu.');return}try{const c=await frameAt(v.blob,+st(m)[k].cover||0);const b=await new Promise(r=>c.toBlob(r,'image/png'));if(b)saveFile(`${slugify(v.title)}-sampul-${k}.png`,b)}catch(e){toast(e.message)}}
function prep(k){const {m,v}=CUR,L=PLATS[k],p=st(m)[k],cap=fill(m,v,p.tpl,k);
 const remind={tiktok:[p.privacy==='public'?'Siapa yang bisa menonton: Semua orang':p.privacy==='friends'?'Siapa yang bisa menonton: Teman':'Siapa yang bisa menonton: Hanya saya',`Komentar ${p.comment?'aktif':'mati'}, Duet ${p.duet?'aktif':'mati'}, Stitch ${p.stitch?'aktif':'mati'}`,p.ai?'Aktifkan label konten buatan AI':'',p.brand?'Aktifkan pengungkapan konten promosi':''],
  ig:[p.feed?'Aktifkan "Bagikan juga ke feed"':'Matikan "Bagikan juga ke feed"',p.ai?'Aktifkan label AI info':'',p.collab?`Undang kolaborator ${p.collab}`:''],
  yt:[`Visibilitas: ${(PRIV_YT.find(x=>x[0]===p.privacy)||PRIV_YT[0])[1]}`,p.kids?'Penonton: Dibuat untuk anak':'Penonton: Bukan konten untuk anak',p.synth?'Konten diubah/sintetis: Ya':'',`Kategori: ${(CATS.find(x=>x[0]===p.cat)||CATS[0])[1]}`]}[k].filter(Boolean);
 modal(`Unggah ke ${L.name}`,`<p class="hint">Akun belum terhubung, jadi unggah manual dalam empat langkah.</p><div class="checks">
  <div class="chk ${v.blob?'ok':'warn'}"><span class="ic">${ic(v.blob?IC_OK:IC_WARN)}</span><span><b>1. Simpan video</b><small>${v.blob?`${(v.ext||'mp4').toUpperCase()} · ${(v.blob.size/1048576).toFixed(1)} MB`:'Video belum dirender'}</small></span><button class="btn sm" data-m="${v.blob?'vid':'render'}">${v.blob?'Simpan':'Render'}</button></div>
  <div class="chk ${v.blob?'ok':'warn'}"><span class="ic">${ic(v.blob?IC_OK:IC_WARN)}</span><span><b>2. Simpan sampul</b><small>Dari detik ${(+p.cover||0).toFixed(1)}</small></span><button class="btn sm" data-m="cover"${v.blob?'':' disabled'}>Simpan</button></div>
  <div class="chk ok"><span class="ic">${ic(IC_OK)}</span><span><b>3. Salin ${k==='yt'?'judul, deskripsi, dan tag':'caption'}</b><small>${esc(cap.slice(0,90))}${cap.length>90?'…':''}</small></span><span class="btns">${k==='yt'?'<button class="btn sm" data-m="yt-title">Judul</button><button class="btn sm" data-m="yt-tags">Tag</button>':''}<button class="btn sm" data-m="cap">${k==='yt'?'Deskripsi':'Salin'}</button></span></div>
  <div class="chk ok"><span class="ic">${ic(IC_OK)}</span><span><b>4. Buka ${L.name} dan unggah</b><small>${remind.map(esc).join(' · ')}</small></span><a class="btn sm" href="${L.url}" target="_blank" rel="noopener">Buka</a></div></div>`,[{label:'Selesai',primary:true}]);
 $('#mBody').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const x=b.dataset.m;if(x==='vid'&&v.blob)saveFile(`${slugify(v.title)}.${v.ext||'mp4'}`,v.blob);if(x==='render'){closeModal();doRender()}if(x==='cover')saveCover(k);if(x==='cap')copyText(cap);if(x==='yt-title')copyText(fill(m,v,p.title,'yt'));if(x==='yt-tags')copyText((p.tags||'').split(',').map(t=>t.trim()).filter(Boolean).join(', '))}}
async function doRender(){const {m,v,sec}=CUR;if(m==='clip'){if(v.idx==null)return;await S.cRenderOne(v.idx);render(sec,'ringkas')}else go('xrender','render')}
async function ai(btn){const {m,v,sec}=CUR,s=st(m);if(!aiOK())return;btn.disabled=true;const t0=btn.textContent;btn.textContent='Menulis…';
 try{const r=await aiJSON(`Kamu social media editor. Tulis teks unggahan untuk video pendek berikut.\nJudul: ${v.title}\nCaption utama saat ini: ${capOf(m,v)}\nIsi video${m==='clip'?' (transkrip klip)':' (narasi)'}:\n${(v.text||'').slice(0,4000)}\nAturan:\n- Bahasa sama dengan isi video. Jangan menambah fakta di luar isi video.\n- caption: satu kalimat pembuka yang kuat untuk semua platform.\n- Instagram Reels: caption 2-3 kalimat yang mengundang komentar atau simpan, maksimal 5 tagar.\n- YouTube Shorts: judul maksimal 70 karakter yang memancing rasa ingin tahu (tanpa clickbait menyesatkan), deskripsi 2-3 kalimat, 5-8 tag kata kunci tanpa tanda #.\nJawab HANYA JSON valid: {"caption":"...","ig":{"caption":"...","tags":["#..."]},"yt":{"title":"...","description":"...","tags":["..."]}}`);
  if(r.caption)s.caps[v.key]=String(r.caption).trim();
  if(r.tiktok){s.tiktok.tpl=String(r.tiktok.caption||'').trim()+'\n\n{tagar}';if(Array.isArray(r.tiktok.tags))s.tiktok.tags=r.tiktok.tags.join(' ')}
  if(r.ig){s.ig.tpl=String(r.ig.caption||'').trim()+'\n\n{tagar}';if(Array.isArray(r.ig.tags))s.ig.tags=r.ig.tags.slice(0,5).join(' ')}
  if(r.yt){if(r.yt.title)s.yt.title=String(r.yt.title).trim();s.yt.tpl=String(r.yt.description||'').trim()+'\n{tagar}';if(Array.isArray(r.yt.tags))s.yt.tags=r.yt.tags.map(x=>String(x).replace(/^#/,'')).join(', ')}
  psave();render(sec,'ringkas');toast('Teks Reels dan Shorts siap. Cek di tab Instagram Reels dan YouTube Shorts.')}
 catch(e){toast(e.message)}finally{btn.disabled=false;btn.textContent=t0}}

/* --- events (one listener for both sections) --- */
const sects=['sec-cpub','sec-xpub'].map(id=>document.getElementById(id)).filter(Boolean);
sects.forEach(el=>{
 el.addEventListener('input',e=>{if(!CUR)return;const {m,v}=CUR,s=st(m),t=e.target;
  if(t.matches('[data-p2cap]')){s.caps[v.key]=t.value;psave();live();return}
  if(t.matches('[data-p2when]')){s.when=t.value;psave();return}
  const f=t.dataset.p2;if(!f)return;const [k,key]=f.split('.');let val=t.type==='checkbox'?t.checked:t.value;if(key==='kids')val=val==='true';if(key==='cover'){val=+val;const o=t.parentElement.querySelector('output');if(o)o.textContent=val.toFixed(1);covers()}
  s[k][key]=val;psave();live()});
 el.addEventListener('change',e=>{if(!CUR)return;const t=e.target;if(t.matches('[data-p2sel]')){st(CUR.m).sel=t.value;psave();render(CUR.sec,'ringkas')}if(t.dataset.p2&&/\.on$/.test(t.dataset.p2))render(CUR.sec,CUR.sec&&document.querySelector(`#${'sec-'+CUR.sec} .sub.on`).dataset.sub)});
 el.addEventListener('click',e=>{if(!CUR)return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p2prep){prep(b.dataset.p2prep);return}if(b.dataset.p2cover){saveCover(b.dataset.p2cover);return}
  if(b.dataset.p2copy){const {m,v}=CUR,k=b.dataset.p2copy,p=st(m);copyText(k==='yt-title'?fill(m,v,p.yt.title,'yt'):k==='yt-tags'?(p.yt.tags||'').split(',').map(t=>t.trim()).filter(Boolean).join(', '):fill(m,v,p[k].tpl,k));return}
  if(b.dataset.p2var){const k=b.dataset.plat,ta=document.querySelector(`#sec-${CUR.sec} [data-p2="${k}.tpl"]`);if(ta){const a=ta.selectionStart??ta.value.length;ta.value=ta.value.slice(0,a)+b.dataset.p2var+ta.value.slice(ta.selectionEnd??a);ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()}return}
  const act=b.dataset.p2act;if(act==='render')doRender();if(act==='ai')ai(b);
  if(act==='cal'){const {m,v}=CUR,s=st(m);calAdd({title:v.title,when:s.when||'',plats:['ig','yt'].filter(k=>s[k].on)});toast('Ditambahkan ke kalender konten.',{label:'Lihat',fn:()=>go('publikasi','kalender')})}})});
/* render whenever a Publikasi section or one of its tabs comes into view */
const seen={};sects.forEach(sec=>{const chk=()=>{const id=sec.id.slice(4);if(!sec.classList.contains('on')){seen[id]='';return}const sub=sec.querySelector(':scope>.sub.on');const k=sub?sub.dataset.sub:'ringkas';if(seen[id]!==k){seen[id]=k;render(id,k)}};
 const mo=new MutationObserver(chk);mo.observe(sec,{attributes:true,attributeFilter:['class']});sec.querySelectorAll(':scope>.sub').forEach(x=>mo.observe(x,{attributes:true,attributeFilter:['class']}));});
window.__pub={render,state:()=>PS};
if(!window.__ui){window.__ui=1;for(const f of['job','ui','shots','cvo','ytlib','yt','remui','sps','gdrive','gaya','flow','qwen','kk','soc','ac','t2v','pod']){const sc=document.createElement('script');sc.async=false;sc.src='ev/'+f+'.js';document.body.appendChild(sc)}}
{const a=S.APPMODE;if(a==='clip'||a==='xv'){S.renderRail();const sec=S.NAV.sec;if(MODE[sec])S.go(sec);else{const b=document.querySelector(`#rail [data-sec="${sec}"]`);if(b){b.classList.add('on');b.setAttribute('aria-current','page')}}}}
}
