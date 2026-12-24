/* Studio Shorts · navigation aids and polish shared by all three modes. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');const {$,esc,go}=S;
document.head.insertAdjacentHTML('beforeend',`<style>
.uinav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 18px 28px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--soft)}
.uinav .uist{display:flex;flex-direction:column;gap:6px;min-width:0}
.uinav .uist b{font-size:13px;color:var(--mute);font-weight:600}
.uidots{display:flex;gap:4px}.uidots i{width:18px;height:5px;border-radius:9px;background:var(--line)}.uidots i.on{background:var(--acc)}.uidots i.done{background:color-mix(in srgb,var(--acc) 45%,var(--line))}
.uinav .btns{margin:0}
.uitip{margin:16px 18px 0;padding:14px 16px;border-radius:14px;background:var(--accSoft);display:flex;flex-direction:column;gap:8px}
.uitip b{font-size:15px}.uitip ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:14px}
.uitip .btns{margin:0}
.cempty .btn{margin-top:6px}
.sec.on>.sub.on{animation:uiIn .18s ease-out}
@keyframes uiIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media(max-width:600px){.xvgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.xvc{padding:6px;border-radius:12px}.xvc span{display:none}.xvc b{font-size:13px}.xvc small{font-size:11px}
 .uinav{margin:0 12px 24px}.uitip{margin:12px 12px 0}}
@media(prefers-reduced-motion:reduce){.sec.on>.sub.on{animation:none}}
</style>`);

/* first-visit guide per mode */
const TIPS={create:['Cara pakai Buat video',['Ide: mulai dari topik, bahan referensi, atau AI lain; lalu pilih gaya visual dan tokoh.','Naskah ditulis AI; suaranya dibuat dengan Gemini TTS atau Google AI Studio di Narasi.','Adegan digambar otomatis; musik dari Flow Music dan render ada di Ekspor.']],
 clip:['Cara pakai Clipper',['Pilih video panjang di Sumber; klip terbaik dipilih otomatis. AI dan transkrip diatur di Setelan (paling bawah).','Cek klip di Klip, rapikan di Edit, lalu render.','Siapkan unggahan tiap klip di Publikasi.']],
 xv:['Cara pakai Explainer 3D',['Pilih salah satu dari 132 gaya di Gaya.','Di Isi, tulis topik. Di Render, tekan Buat video otomatis: teks, suara, cek kualitas, dan render berjalan sendiri.','Siapkan unggahan di Publikasi.']]};
let seenTips={};try{seenTips=JSON.parse(localStorage.getItem('studioShorts.tips')||'{}')||{}}catch(e){}
function tip(mode,sec){document.querySelectorAll('.uitip').forEach(x=>x.remove());const t=TIPS[mode];if(!t||seenTips[mode])return;const first=S.MODES[mode][0];if(sec!==first)return;
 const host=document.getElementById('sec-'+sec);if(!host)return;host.insertAdjacentHTML('afterbegin',`<div class="uitip" role="note"><b>${esc(t[0])}</b><ol>${t[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="btns"><button class="btn sm" data-uitip="${mode}">Mengerti</button></div></div>`)}

/* step bar at the end of every section: where you are, and one tap to the next step */
function bar(){document.querySelectorAll('.uinav').forEach(x=>x.remove());const mode=S.APPMODE,list=(S.MODES[mode]||[]).filter(k=>!(S.SECS[k]&&S.SECS[k].x)),sec=S.NAV.sec,i=list.indexOf(sec);tip(mode,sec);if(i<0)return;
 const host=document.getElementById('sec-'+sec);if(!host)return;const T=k=>String((S.SECS[k]&&(S.SECS[k].rl||S.SECS[k].t))||k).replace(/^\d+\s*(·\s*)?/,''),prev=list[i-1],next=list[i+1];
 host.insertAdjacentHTML('beforeend',`<nav class="uinav" aria-label="Langkah"><div class="uist"><b>Langkah ${i+1} dari ${list.length}: ${esc(T(sec))}</b><div class="uidots" aria-hidden="true">${list.map((k,j)=>`<i class="${j===i?'on':j<i?'done':''}"></i>`).join('')}</div></div>
  <div class="btns">${prev?`<button class="btn sm ghost" data-go="${prev}">‹ ${esc(T(prev))}</button>`:''}${next?`<button class="btn sm primary" data-go="${next}">${esc(T(next))} ›</button>`:''}</div></nav>`)}
let raf=0;const soon=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(bar)};
new MutationObserver(recs=>{if(recs.some(r=>r.target.classList&&r.target.classList.contains('sec')&&r.target.classList.contains('on')))soon()}).observe(document.getElementById('panel'),{attributes:true,attributeFilter:['class'],subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-uitip]');if(b){seenTips[b.dataset.uitip]=1;try{localStorage.setItem('studioShorts.tips',JSON.stringify(seenTips))}catch(er){}b.closest('.uitip').remove();return}
 const g=e.target.closest('.uinav [data-go]');if(g&&window.innerWidth<=900){const p=document.getElementById('panel');setTimeout(()=>p&&p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}),30)}
 const c=e.target.closest('#xvGrid [data-xs]');if(c&&window.innerWidth<=900)setTimeout(()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}),60)},true);

/* empty Explainer screen gets a direct way into the gallery */
{const em=$('#xvEmpty');if(em&&!em.querySelector('.btn'))em.insertAdjacentHTML('beforeend','<button class="btn primary sm" data-go="xgaya/galeri" data-uiscroll>Buka galeri gaya</button>')}
document.addEventListener('click',e=>{if(e.target.closest('[data-uiscroll]')&&window.innerWidth<=900){const p=document.getElementById('panel');setTimeout(()=>p&&p.scrollIntoView({behavior:'smooth',block:'start'}),40)}});
bar();
}
