/* Studio Shorts · Clipper narration: an AI-written voice-over read over each clip, like Buat video. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,clamp,optsHTML,IN_ART}=S;
const SRC=[['edge','Edge (gratis)'],['upload','Unggah audio']];
const STY=[['komentar','Komentator (menjelaskan apa yang terjadi)'],['ringkas','Ringkasan inti'],['hook','Hook + ajakan follow'],['cerita','Bercerita / recap']];
const BUF=new Map();let NODE=null,ENDT=0;
const V=()=>{const c=S.CS;if(!c.vo)c.vo={src:IN_ART?'upload':'edge',voice:'id-ID-ArdiNeural',rate:0,duck:.2,caps:true,style:'komentar'};if(c.vo.src==='speko'||(IN_ART&&c.vo.src==='edge'))c.vo.src=IN_ART?'upload':'edge';return c.vo};
const save=()=>{try{S.csave()}catch(e){}};
const vo=c=>c&&(c.vo||(c.vo={on:false,text:'',words:null,dur:0}));
const has=c=>!!(c&&c.vo&&c.vo.on&&c.vo.dur>0);
const key=c=>'cvo:'+c.id;

async function buf(c){if(BUF.has(c.id))return BUF.get(c.id);if(!has(c))return null;BUF.set(c.id,null);
 try{const b=await S.idbGet('media',key(c));if(!b){BUF.delete(c.id);return null}const ab=await S.decode(await b.arrayBuffer());BUF.set(c.id,ab);return ab}catch(e){BUF.delete(c.id);return null}}

/* playback: called by the Clipper at each played or recorded segment */
function stopVo(){if(NODE){try{NODE.src.stop()}catch(e){}try{NODE.src.disconnect()}catch(e){}NODE=null}const A=S.CAUD;if(A&&A.og){const a=S.ac();A.og.gain.cancelScheduledValues(a.currentTime);A.og.gain.setValueAtTime(1,a.currentTime)}}
function start(outT,clip){stopVo();const c=clip||S.curClip();if(!has(c))return;const b=BUF.get(c.id);if(!b){buf(c);return}if(outT>=b.duration-.02)return;
 const A=S.CAUD||S.cAudio();const a=S.ac();const src=a.createBufferSource();src.buffer=b;const g=a.createGain();g.gain.value=1;src.connect(g);g.connect(A.mon);g.connect(A.dest);
 const now=a.currentTime;src.start(now,outT);const left=b.duration-outT;if(A.og){const d=clamp(+V().duck,0,1);A.og.gain.cancelScheduledValues(now);A.og.gain.setValueAtTime(d,now);A.og.gain.setValueAtTime(d,now+left);A.og.gain.linearRampToValueAtTime(1,now+left+.25)}
 NODE={src,g};ENDT=now+left}

/* captions that follow the narration */
function groups(c){if(!has(c)||!V().caps||!c.vo.words||!c.vo.words.length)return null;const st=S.styOf(c);const k=[c.vo.dur,c.vo.words.length,st.wpl].join('|');if(c._vg&&c._vgk===k)return c._vg;
 const ws=c.vo.words.map(w=>({t:String(w.w||'').trim(),s:+w.st,e:+w.en,i:-1})).filter(w=>w.t);const g=[];let cur=[];
 ws.forEach((w,j)=>{cur.push(w);const nx=ws[j+1];if(cur.length>=Math.max(1,+st.wpl||3)||/[.,?!…;:]$/.test(w.t)||!nx||nx.s-w.e>.5){g.push(cur);cur=[]}});
 c._vg=g.map((x,j)=>({ws:x,s:x[0].s,e:Math.min(g[j+1]?g[j+1][0].s:1e9,x[x.length-1].e+.4)}));c._vgk=k;return c._vg}

/* script */
function clipText(c){const I=S.cInfo(c);const out=[];I.segs.forEach(([s,e])=>S.C.words.forEach((w,i)=>{if(w.e>s&&w.s<e)out.push(String((c.ov&&c.ov[i])??w.t))}));return out.join(' ').replace(/\s+/g,' ').trim()}
async function write(c){const I=S.cInfo(c);const target=Math.max(6,Math.round(I.total*2.3));const tx=clipText(c);const sty=V().style;
 const how={komentar:'seperti komentator yang menjelaskan apa yang sedang terjadi dan kenapa menarik',ringkas:'meringkas poin paling penting dengan jelas',hook:'membuka dengan hook kuat di kalimat pertama lalu menutup dengan ajakan follow untuk bagian berikutnya',cerita:'bercerita seperti recap yang mengalir, membuat penonton penasaran'}[sty]||'';
 const r=await S.aiJSON(`Tulis naskah narasi suara (voice-over) bahasa Indonesia untuk klip video pendek media sosial berdurasi ${I.total.toFixed(0)} detik. Gaya: ${how}.
Panjang sekitar ${target} kata (maksimal ${Math.round(target*1.1)} kata) supaya selesai dibacakan sebelum klip habis. Kalimat pendek, santai, mudah diucapkan. Jangan menulis tanda panggung, emoji, atau tagar.
Judul klip: ${c.title||'-'}
Isi ucapan di klip (transkrip): ${tx?tx.slice(0,4000):'(tidak ada transkrip; tulis narasi umum yang mengundang penasaran)'}
Balas JSON {"text":"..."}`);
 const t=String((r&&(r.text||r.narasi))||'').replace(/\s+/g,' ').trim();if(!t)throw new Error('AI tidak mengembalikan naskah.');return t}

/* voice */
async function synth(c){const v=vo(c),cfg=V(),text=String(v.text||'').trim();if(cfg.src!=='upload'&&!text)throw new Error('Naskah narasi masih kosong.');let blob,ab,words;
 if(cfg.src==='edge'){if(IN_ART)throw new Error('Suara Edge hanya dari versi lokal. Di Claude, pilih Unggah audio.');
  const r=await S.lFetch('edge','/edge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:cfg.voice||'id-ID-ArdiNeural',rate:`${cfg.rate>=0?'+':''}${Math.round(cfg.rate||0)}%`})},180000);
  const j=await r.json();const bytes=S.b64ToBytes(j.audio);blob=new Blob([bytes],{type:j.mime||'audio/mpeg'});ab=await S.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  words=(j.words&&j.words.length)?S.spkAlign(text,j.words,ab.duration):S.propWords(text,ab.duration)}
 else if(cfg.src==='speko'){if(!S.spkOK())throw new Error('Speko hanya tersedia saat aplikasi dibuka di Claude. Di versi lokal, pilih Edge.');const r=await S.spkSynth(text);ab=r.buf;blob=r.blob||null;words=S.propWords(text,ab.duration)}
 else throw new Error('Pilih file audio dulu.');
 await store(c,blob,ab,words)}
async function store(c,blob,ab,words){const v=vo(c);if(blob)await S.idbPut('media',key(c),blob);BUF.set(c.id,ab);v.dur=ab.duration;v.words=words||null;v.on=true;c._vg=null;if(c.out){try{URL.revokeObjectURL(c.out.url)}catch(e){}c.out=null}S.cSessSoon();S.cDraw()}

/* panel */
const info=t=>{const e=$('#cvInfo');if(e)e.textContent=t};
function render(){const box=$('#cvBox');if(!box)return;const c=S.curClip(),cfg=V();box.style.opacity=c?'':'.45';
 $('#cvSrc').innerHTML=SRC.filter(x=>!(IN_ART&&x[0]==='edge')).map(([k,l])=>`<button class="${cfg.src===k?'on':''}" data-cvsrc="${k}">${l}</button>`).join('');
 $('#cvEdge').hidden=cfg.src!=='edge';$('#cvSpk').hidden=cfg.src!=='speko';$('#cvUp').hidden=cfg.src!=='upload';
 $('#cvVoiceSel').innerHTML=optsHTML(S.EDGE_VOICES,cfg.voice||'id-ID-ArdiNeural');$('#cvRate').value=cfg.rate||0;$('#cvRate').nextElementSibling.textContent=(cfg.rate>0?'+':'')+(cfg.rate||0)+'%';
 $('#cvStyle').innerHTML=optsHTML(STY,cfg.style||'komentar');$('#cvDuck').value=cfg.duck;$('#cvDuck').nextElementSibling.textContent=Math.round(cfg.duck*100)+'%';$('#cvCaps').checked=cfg.caps!==false;
 if(!c){$('#cvOn').checked=false;$('#cvText').value='';$('#cvEst').textContent='Pilih klip dulu.';return}
 const v=vo(c),I=S.cInfo(c);$('#cvOn').checked=!!v.on;if(document.activeElement!==$('#cvText'))$('#cvText').value=v.text||'';est();
 $('#cvState').textContent=v.dur?`Suara siap: ${v.dur.toFixed(1)} dtk${v.dur>I.total+.3?` · lebih panjang dari klip (${I.total.toFixed(1)} dtk), sisanya terpotong`:''}`:'Belum ada suara';$('#cvState').className='badge'+(v.dur?(v.dur>I.total+.3?' warn':' ok'):' mute')}
function est(){const c=S.curClip();if(!c)return;const n=String($('#cvText').value||'').trim().split(/\s+/).filter(Boolean).length,I=S.cInfo(c);const sec=n/2.4;$('#cvEst').textContent=`${n} kata · sekitar ${sec.toFixed(0)} dtk dibacakan · klip ${I.total.toFixed(0)} dtk`;$('#cvEst').style.color=sec>I.total+1?'var(--warn, #c2410c)':''}
async function busyBtn(b,fn){if(b.disabled)return;b.disabled=true;const t=b.textContent;try{await fn()}catch(e){toast(e.message);info(e.message)}finally{b.disabled=false;b.textContent=t}}
async function all(){const b=$('#cvAll');await busyBtn(b,async()=>{const list=S.C.clips;if(!list.length)throw new Error('Belum ada klip.');let ok=0,fail=0;
 for(let i=0;i<list.length;i++){const c=list[i],v=vo(c);b.textContent=`Klip ${i+1}/${list.length}…`;$('#cvProg').style.width=((i+1)/list.length*100)+'%';
  try{if(!String(v.text||'').trim())v.text=await write(c);if(V().src!=='upload')await synth(c);v.on=true;ok++}catch(e){fail++;if(/Edge|Speko|bridge|terhubung|API key|AI belum/.test(e.message)){info(e.message);toast(e.message);break}}}
 $('#cvProg').style.width='0';S.renderCGal();render();info(`${ok} klip diberi narasi${fail?`, ${fail} gagal`:''}. Render ulang klipnya supaya narasi ikut tersimpan.`)})}
function mount(){const sec=document.getElementById('sec-cedit');if(!sec||$('#cvBox'))return;
 const subs=S.SECS.cedit.subs;if(!subs.some(x=>x[0]==='narasi'))subs.splice(subs.length,0,['narasi','Narasi']);
 sec.insertAdjacentHTML('beforeend',`<div class="sub" data-sub="narasi"><div id="cvBox" style="display:flex;flex-direction:column;gap:14px">
  <div class="card"><div class="ch"><h3>Narasi suara</h3><span class="badge mute" id="cvState"></span></div>
   <p class="hint">Seperti di Buat video: AI menulis naskah dari isi klip, lalu suaranya dibacakan di atas klip. Suara asli dikecilkan selama narasi.</p>
   <label class="tog"><span>Pakai narasi di klip ini</span><input type="checkbox" class="sw-t" id="cvOn"></label>
   <div class="seg" id="cvSrc"></div>
   <div id="cvEdge"><div class="row2"><label>Suara<select id="cvVoiceSel"></select></label><label>Kecepatan<div class="rng"><input type="range" min="-30" max="30" step="5" id="cvRate"><output></output></div></label></div><p class="hint">Gratis lewat studio-bridge.py di laptopmu.</p></div>
   <p class="hint" id="cvSpk" hidden>Memakai suara Speko yang dipilih di Buat video › Audio › Narasi. Biayanya memakai kredit Speko.</p>
   <div id="cvUp" hidden><label class="file">Pilih file audio narasi<input type="file" accept="audio/*" id="cvFile"></label></div></div>
  <div class="card"><h3>Naskah</h3>
   <label>Gaya<select id="cvStyle"></select></label>
   <textarea id="cvText" rows="5" placeholder="Tulis naskah narasi, atau tekan Tulis dengan AI."></textarea><p class="hint" id="cvEst"></p>
   <div class="btns"><button class="btn" id="cvWrite">Tulis dengan AI</button><button class="btn primary" id="cvMake">Buat suara</button><button class="btn" id="cvPlay">Putar klip</button></div></div>
  <div class="card"><h3>Campuran</h3>
   <label>Volume suara asli saat narasi<div class="rng"><input type="range" min="0" max="1" step="0.05" id="cvDuck"><output></output></div></label>
   <label class="tog"><span>Caption mengikuti narasi<small>Matikan untuk tetap menampilkan caption dari ucapan asli</small></span><input type="checkbox" class="sw-t" id="cvCaps"></label></div>
  <div class="card"><h3>Semua klip</h3><p class="hint">Tulis naskah dan buat suara untuk setiap klip sekaligus (naskah yang sudah ada dipakai).</p><div class="btns"><button class="btn" id="cvAll">Narasi untuk semua klip</button></div><div class="prog"><i id="cvProg"></i></div></div>
  <p class="hint" id="cvInfo"></p></div></div>`);
 const C=()=>S.curClip();
 $('#cvOn').addEventListener('change',e=>{const c=C();if(!c){e.target.checked=false;return}vo(c).on=e.target.checked;c._vg=null;if(c.out){c.out=null;S.renderCGal()}S.cSessSoon();S.cDraw();render()});
 $('#cvSrc').addEventListener('click',e=>{const b=e.target.closest('[data-cvsrc]');if(!b)return;V().src=b.dataset.cvsrc;save();render()});
 $('#cvVoiceSel').addEventListener('change',e=>{V().voice=e.target.value;save()});
 $('#cvRate').addEventListener('input',e=>{V().rate=+e.target.value;e.target.nextElementSibling.textContent=(+e.target.value>0?'+':'')+e.target.value+'%';save()});
 $('#cvStyle').addEventListener('change',e=>{V().style=e.target.value;save()});
 $('#cvDuck').addEventListener('input',e=>{V().duck=+e.target.value;e.target.nextElementSibling.textContent=Math.round(e.target.value*100)+'%';save()});
 $('#cvCaps').addEventListener('change',e=>{V().caps=e.target.checked;save();const c=C();if(c){c._vg=null;c._capK=null}S.cDraw()});
 $('#cvText').addEventListener('input',e=>{const c=C();if(!c)return;vo(c).text=e.target.value;est();clearTimeout(mount.t);mount.t=setTimeout(()=>S.cSessSoon(),600)});
 $('#cvWrite').addEventListener('click',()=>busyBtn($('#cvWrite'),async()=>{const c=C();if(!c)throw new Error('Pilih klip dulu.');$('#cvWrite').textContent='Menulis…';vo(c).text=await write(c);$('#cvText').value=vo(c).text;est();S.cSessSoon();info('Naskah siap. Ubah kalau perlu, lalu tekan Buat suara.')}));
 $('#cvMake').addEventListener('click',()=>busyBtn($('#cvMake'),async()=>{const c=C();if(!c)throw new Error('Pilih klip dulu.');if(V().src==='upload'){$('#cvFile').click();return}$('#cvMake').textContent='Membuat suara…';await synth(c);S.renderCGal();render();info('Suara narasi siap. Tekan Putar klip untuk mendengar.')}));
 $('#cvFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';const c=C();if(!f||!c)return;try{const ab=await S.decode(await f.arrayBuffer());await store(c,f,ab,String(vo(c).text||'').trim()?S.propWords(vo(c).text,ab.duration):null);S.renderCGal();render();info('Audio narasi dipasang.')}catch(err){toast('Audio tidak bisa dibaca.')}});
 $('#cvPlay').addEventListener('click',async()=>{const c=C();if(!c)return;await buf(c);S.cPause();await S.cSeekOut(0);S.cPlay()});
 $('#cvAll').addEventListener('click',all);
 new MutationObserver(()=>{render();(S.C.clips||[]).forEach(c=>{if(has(c))buf(c)})}).observe(document.getElementById('cEbar'),{childList:true,subtree:true,characterData:true});
 render()}
mount();
window.__cvo={start,stop:stopVo,groups,render};
}
