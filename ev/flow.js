/* Studio Shorts · alur langkah. Urutan menu bernomor, satu tempat untuk tiap pengaturan, dan setelan yang bukan langkah dipisah di bawah. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$}=S,SECS=S.SECS,MODES=S.MODES;
const sub=(sec,k)=>document.querySelector(`#sec-${sec} > .sub[data-sub="${k}"]`);
const card=(root,txt)=>root&&[...root.querySelectorAll('.card')].find(c=>{const h=c.querySelector(':scope > h3, :scope > .ch > h3');return h&&h.textContent.replace(/^\d+/,'').trim().startsWith(txt)});

document.head.insertAdjacentHTML('beforeend',`<style>
.fl-adv{border:1px dashed var(--line);border-radius:var(--r);padding:0 14px}
.fl-adv[open]{display:flex;flex-direction:column;gap:14px;padding-bottom:14px}
.fl-adv>summary{cursor:pointer;list-style:none;padding:14px 0;display:flex;flex-direction:column;gap:3px}
.fl-adv>summary::-webkit-details-marker{display:none}
.fl-adv>summary b::before{content:'▸ ';color:var(--mute)}.fl-adv[open]>summary b::before{content:'▾ '}
.rail .rn{position:absolute;top:7px;left:calc(50% - 26px);width:17px;height:17px;border-radius:50%;background:var(--soft);color:var(--mute);font:800 10px/17px system-ui,sans-serif;text-align:center;font-style:normal}
.rail button.on .rn{background:var(--acc);color:#fff}
#subnav:has(> button:only-child){display:none}
.fl-note{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
</style>`);

/* 1 · menu bernomor. Template sudah ada di tombol Template di atas, jadi keluar dari menu. Setelan clipper bukan langkah, jadi dipisah di bawah */
const NUM={sps:MODES.sps?[...MODES.sps]:[],create:['skrip','gaya','audio','ekspor','publikasi'],clip:['csumber','cklip','cedit','cpub'],xv:['xgaya','xisi','xaudio','xrender','xpub'],yt:['ytprofil','yttulis','ytpotong','ytanalisis','ytkelola']};
const RL={skrip:'Skrip',gaya:'Gaya',audio:'Audio',ekspor:'Ekspor',publikasi:'Publikasi',csumber:'Sumber',cklip:'Klip',cedit:'Edit',cpub:'Publikasi',xgaya:'Gaya',xisi:'Isi',xaudio:'Audio',xrender:'Render',xpub:'Publikasi',ytprofil:'Bahan',yttulis:'Tulis',ytpotong:'Potong',ytanalisis:'Analisis',ytkelola:'Kelola'};
{const i=MODES.create.indexOf('template');if(i>=0)MODES.create.splice(i,1)}
if(SECS.csetel)Object.assign(SECS.csetel,{x:1,rl:'Setelan',d:'Dipakai saat membuat klip: AI pemilih momen, transkrip, dan watermark.'});
Object.entries(NUM).forEach(([m,list])=>{list.forEach((k,i)=>{const s=SECS[k];if(!s||s.flN)return;s.flN=1;s.n=i+1;s.rl=RL[k]||String(s.rl||s.t).replace(/^\d+\s*/,'');if(!/^\d/.test(s.t))s.t=`${i+1} · ${s.t}`});
 const all=MODES[m];if(all){const steps=all.filter(k=>!(SECS[k]&&SECS[k].x)),extra=all.filter(k=>SECS[k]&&SECS[k].x);all.splice(0,all.length,...steps,...extra)}});

/* 2 · Buat video › Skrip: semua sumber naskah di satu tab, sebelum Scene */
const SRC=[['topik','Topik'],['dokumen','Dokumen'],['tempel','Tempel naskah'],['storyboard','Storyboard']];
let SRCK='topik';try{SRCK=localStorage.getItem('studioShorts.flsrc')||'topik'}catch(e){}
function pick(k){if(!SRC.some(x=>x[0]===k))k='topik';SRCK=k;try{localStorage.setItem('studioShorts.flsrc',k)}catch(e){}
 $$('[data-flsrc]').forEach(b=>{const on=b.dataset.flsrc===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
 $$('[data-flpane]').forEach(p=>p.hidden=p.dataset.flpane!==k);
 if(k==='storyboard'){try{S.sbDesignUI()}catch(e){}}}
{const sk=$('#sec-skrip');if(sk&&!sub('skrip','sumber')){const host=document.createElement('div');host.className='sub';host.dataset.sub='sumber';
 host.innerHTML=`<div class="card"><h3>Dari mana naskahnya?</h3><div class="seg" role="tablist" aria-label="Sumber naskah">${SRC.map(([k,l])=>`<button type="button" role="tab" data-flsrc="${k}">${l}</button>`).join('')}</div><p class="hint">Sudah punya scene? Langsung ke tab <b>Scene</b> untuk menyunting.</p></div>`;
 SRC.forEach(([k])=>{const o=sub('skrip',k);if(!o)return;const w=document.createElement('div');w.dataset.flpane=k;w.style.cssText='display:flex;flex-direction:column;gap:14px';while(o.firstChild)w.appendChild(o.firstChild);host.appendChild(w);o.remove()});
 sk.querySelector(':scope > .sub').before(host);SECS.skrip.subs=[['sumber','Sumber naskah'],['scene','Scene'],['proyek','Proyek']];pick(SRCK)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-flsrc]');if(b)pick(b.dataset.flsrc)});

/* 3 · Buat video › Ekspor: satu tab. Render utama di atas, ekspor lain dilipat. Proyek pindah ke Skrip, caption ke Publikasi */
{const er=sub('ekspor','render'),et=sub('ekspor','teks');if(er&&et){
 const cap=card(et,'Caption postingan'),srt=card(et,'Subtitle dan naskah'),proj=card(et,'Proyek'),tr=card(et,'Terjemahkan proyek'),rv=card(er,'Render video');
 if(srt&&rv)rv.after(srt);
 const adv=document.createElement('details');adv.className='fl-adv';adv.innerHTML='<summary><b>Ekspor lanjutan</b><span class="hint">Remotion, Explainer 3D, dan varian hook. Tidak wajib.</span></summary>';
 ['Remotion di browser','Ekspor ke Remotion','Ekspor ke Explainer 3D','Varian hook'].forEach(t=>{const c=card(er,t);if(c)adv.appendChild(c)});
 if(adv.children.length>1)er.appendChild(adv);
 const pr=sub('skrip','proyek');if(pr){if(tr)pr.prepend(tr);if(proj)pr.prepend(proj)}
 const pubR=sub('publikasi','ringkas');if(cap&&pubR){const h=cap.querySelector('h3');if(h)h.textContent='Caption utama';const tp=card(pubR,'Teks untuk tiap platform');if(tp)tp.before(cap);else pubR.appendChild(cap)}
 $$('[data-go="ekspor/teks"]').forEach(b=>b.hidden=true);
 if(!et.querySelector('.card'))et.remove();SECS.ekspor.subs=[['render','Render']];SECS.ekspor.d='Render video, subtitle, dan ekspor ke alat lain.'}}

/* 4 · Clipper: setelan AI dan transkrip terlihat di langkah 1, diubah di Setelan */
const segTxt=id=>{const b=document.querySelector(`#${id} button.on`);return b?b.textContent.trim():''};
function clipNote(){const el=$('#flCset');if(!el)return;const a=segTxt('cAiSeg'),t=segTxt('cTrSeg');el.textContent=a||t?`AI: ${a||'-'} · Transkrip: ${t||'-'}`:'AI dan transkrip memakai setelan terakhir.'}
{const c=card(sub('csumber','buat'),'Fokus momen AI');if(c&&!$('#flCset'))c.insertAdjacentHTML('beforeend','<div class="fl-note"><span class="hint" id="flCset"></span><button type="button" class="btn sm ghost" data-go="csetel/ai">Ubah di Setelan</button></div>');clipNote()}

/* 5 · Explainer 3D › Render: cek kualitas di tab yang sama, sebelum render */
{const xr=sub('xrender','render'),xc=sub('xrender','cek');if(xr&&xc){const q=card(xc,'Cek kualitas'),r=card(xr,'Render MP4');if(q){const rep=$('#xvQARep');if(rep&&rep.parentNode===xc)q.appendChild(rep);if(r)r.before(q);else xr.appendChild(q)}
 if(!xc.querySelector('.card'))xc.remove();SECS.xrender.subs=SECS.xrender.subs.filter(s=>s[0]!=='cek')}}

/* tautan lama ke tab yang sudah digabung */
const prev=window.__goAlias;
window.__goAlias=(sec,s)=>{let r=prev?prev(sec,s):null;if(r){sec=r[0];s=r[1]}
 if(sec==='skrip'&&SRC.some(x=>x[0]===s)){pick(s);r=['skrip','sumber']}
 else if(sec==='ekspor'&&s==='teks')r=['ekspor','render'];
 else if(sec==='xrender'&&s==='cek')r=['xrender','render'];
 if((r?r[0]:sec)==='csumber')setTimeout(clipNote,0);
 return r};
document.addEventListener('click',e=>{if(e.target.closest('#cAiSeg button,#cTrSeg button'))setTimeout(clipNote,0)});

S.renderRail();if(S.NAV&&S.NAV.sec&&SECS[S.NAV.sec]&&MODES[S.APPMODE]&&MODES[S.APPMODE].includes(S.NAV.sec))S.go(S.NAV.sec)}
