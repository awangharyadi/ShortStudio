/* Studio Shorts · Buat video › Gaya › Tampilan, reorganised around animation styles (Anime, Kartun, 3D, Komik…).
   One gallery picks the look; only the settings that belong to the chosen style are shown under it.
   Removed from view: quick recipes, mascot, the separate visual-mode switch, the style grid inside "Animasi AI",
   and the ComfyUI (FLUX/Wan) panel that needs an NVIDIA GPU. Their code stays, so old projects still play. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast}=S;
const HAS=k=>(S.MRECIPES||[]).some(r=>r[0]===k);
const M=(k,l,d)=>({id:'m:'+k,l,d,vis:'motion',mrecipe:k});
const GROUPS=[
 ['Animasi 2D',[M('anime','Anime','Cel shading, mata besar, langit cerah, garis kecepatan'),M('kartun','Kartun 2D','Bentuk bulat ramah, warna cerah'),M('komik','Komik','Tinta tebal dan panel komik'),M('kuas','Lukisan kuas','Seperti dilukis cat air'),M('flat','Vektor flat','Bersih ala motion graphic'),M('kolase','Kolase kertas','Potongan kertas berlapis'),M('garis','Garis minimal','Line art di latar terang'),M('stickman','Stickman','Sederhana dan lucu'),M('kapur','Papan kapur','Gaya guru menjelaskan'),M('sketsa','Sketsa neon','Garis menyala di latar gelap'),M('piksel','Pixel art','Gim retro 16-bit'),M('emas','Manuskrip emas','Ornamen emas klasik'),M('sinematik','Sinematik gelap','Dramatis dan berkabut'),M('isometrik','Isometrik','Diorama miring'),M('peta','Peta & infografik','Data, peta, dan diagram')]],
 ['Animasi 3D',[M('cgi','CGI 3D','Mengilap seperti film animasi'),M('x3d','Explainer 3D','Objek 3D lucu, bayangan lembut'),M('ps2','Retro 3D','Low-poly ala konsol lama'),M('bata','Bata mainan','Seperti dari balok mainan'),{id:'w3',l:'Dunia 3D',d:'Kamera melayang di dunia 3D',vis:'3d'}]],
 ['Lainnya',[{id:'w2',l:'Dunia kartun 2D',d:'Latar kota, alam, pantai yang bergerak',vis:'2d'},{id:'teks',l:'Teks + latar gerak',d:'Teks besar di atas latar animasi',vis:'grafis'},{id:'stok',l:'Video & foto asli',d:'Footage stok Pexels per scene',vis:'grafis'},{id:'cerita',l:'Ilustrasi stiker',d:'Gambar subjek dipilih dari narasi',vis:'cerita'}]]
].map(([g,it])=>[g,it.filter(x=>x.vis!=='motion'||HAS(x.mrecipe))]);
const ALL=GROUPS.flatMap(g=>g[1]);
function cur(){const P=S.P;if(P.vis==='motion')return'm:'+(P.mrecipe||'kartun');if(P.vis==='3d')return'w3';if(P.vis==='2d')return'w2';if(P.vis==='cerita')return'cerita';return P.gstyle==='stok'?'stok':'teks'}
const kindOf=id=>id.startsWith('m:')?'motion':id;
function apply(st){const P=S.P;const was=cur();P.vis=st.vis;if(st.mrecipe)P.mrecipe=st.mrecipe;P.gstyle=st.id;P.mascot='none';
 try{S.renderControls();S.changed(false);S.schedThumbs()}catch(e){}sync();
 const info=$('#gyInfo');if(!info)return;
 if(st.vis==='motion'){const has=P.scenes.some(s=>s.motion);info.textContent=has?(was.startsWith('m:')?'Warna dan efek gaya langsung berubah. Supaya AI menggambar ulang bentuknya dalam gaya ini, nyalakan "Ganti animasi yang sudah ada" lalu tekan Animasikan semua scene.':'Gaya dipakai. Tekan Animasikan semua scene supaya AI menggambar tiap scene dalam gaya ini.'):'Tekan Animasikan semua scene di bawah supaya AI menggambar tiap scene dalam gaya ini.'}
 else if(st.id==='stok')info.textContent=S.PXK()?'Tekan Cari footage untuk semua scene di bawah.':'Isi API key Pexels (gratis) di bawah, lalu cari footage untuk semua scene.';
 else if(st.id==='w3'||st.id==='w2')info.textContent='Pilih dunianya di bawah.';else if(st.id==='teks')info.textContent='Pilih latar animasinya di bawah.';else info.textContent='Gambar dipilih otomatis dari kata di narasi; bisa diganti per scene.'}
/* thumbnails */
let thSig='';
function thumbs(force){const box=$('#gyGrid');if(!box||!box.offsetParent)return;const P=S.P;const scm=P.scenes.find(s=>s.motion);const sig=[P.theme,P.aspect,P.bg,P.world2,P.world3,scm?scm.id:''].join('|');if(!force&&sig===thSig)return;thSig=sig;
 let demo=null;try{demo=scm?scm.motion:S.normMotion(S.MDEMO)}catch(e){}
 box.querySelectorAll('canvas[data-gy]').forEach(cv=>{const st=ALL.find(x=>x.id===cv.dataset.gy);if(!st)return;const seg=S.fakeSeg('','');seg.dur=4;
  try{if(st.vis==='motion'){seg.s.motion=demo;S.drawThumb(cv,seg,2.6,{vis:'motion',mrecipe:st.mrecipe,mascot:'none',cap:'none',textMode:'cap'})}
   else if(st.id==='w2'){seg.s.world=P.world2||'kota';S.drawThumb(cv,{...seg,i:1},1.2,{vis:'2d',mascot:'none',cap:'none',textMode:'cap'})}
   else if(st.id==='w3'){seg.s.world=P.world3||'pulau';S.drawThumb(cv,{...seg,i:1},1.2,{vis:'3d',mascot:'none',cap:'none',textMode:'cap'})}
   else if(st.id==='teks'){const s2=S.fakeSeg('Judul *besar*','',P.bg||'gradient');S.drawThumb(cv,s2,1.4,{vis:'grafis',mascot:'none',cap:'none',textMode:'head'})}
   else if(st.id==='cerita'){const s2=S.fakeSeg('','kucing tidur di bawah pohon');S.drawThumb(cv,s2,1.4,{vis:'cerita',mascot:'none',cap:'none',textMode:'cap'})}
   else if(st.id==='stok')stockIcon(cv)}catch(e){}
  if(st.id==='w3'&&blank(cv))fallbackIcon(cv,'3D')})}
function blank(cv){try{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(let i=3;i<d.length;i+=64)if(d[i]>0)return false;return true}catch(e){return false}}
function stockIcon(cv){const c=cv.getContext('2d'),w=cv.width,h=cv.height;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d7a8c');g.addColorStop(.55,'#c8a27a');g.addColorStop(1,'#2e3b2f');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,236,190,.9)';c.beginPath();c.arc(w*.7,h*.3,w*.12,0,7);c.fill();c.fillStyle='#24301f';c.beginPath();c.moveTo(0,h*.72);c.lineTo(w*.35,h*.5);c.lineTo(w*.6,h*.66);c.lineTo(w*.85,h*.52);c.lineTo(w,h*.62);c.lineTo(w,h);c.lineTo(0,h);c.fill();
 c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(w/2,h*.86,w*.11,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(w*.47,h*.83);c.lineTo(w*.56,h*.86);c.lineTo(w*.47,h*.89);c.fill()}
function fallbackIcon(cv,t){const c=cv.getContext('2d'),w=cv.width,h=cv.height;const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1d2b64');g.addColorStop(1,'#6a3093');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.translate(w/2,h*.48);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;const s=w*.22;c.beginPath();c.moveTo(0,-s);c.lineTo(s,-s/2);c.lineTo(s,s/2);c.lineTo(0,s);c.lineTo(-s,s/2);c.lineTo(-s,-s/2);c.closePath();c.moveTo(0,-s);c.lineTo(0,0);c.lineTo(s,-s/2);c.moveTo(0,0);c.lineTo(-s,-s/2);c.moveTo(0,0);c.lineTo(0,s);c.stroke();c.restore();
 c.fillStyle='#fff';c.font=`800 ${w*.16}px "Plus Jakarta Sans",sans-serif`;c.textAlign='center';c.fillText(t,w/2,h*.85)}
/* show only what belongs to the chosen style */
function sync(){const sec=$('#sec-gaya');if(!sec)return;const id=cur();const k=kindOf(id);if(sec.dataset.gy!==k)sec.dataset.gy=k;if(document.documentElement.dataset.gy!==k)document.documentElement.dataset.gy=k;
 $$('#gyGrid [data-gys]').forEach(b=>{const on=b.dataset.gys===id;if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}});
 const st=ALL.find(x=>x.id===id);const nm=$('#gyName');if(nm&&st&&nm.textContent!==st.l)nm.textContent=st.l;thumbs()}
function mount(){const tamp=document.querySelector('#sec-gaya .sub[data-sub="tampilan"]');if(!tamp||$('#gyCard'))return;
 document.head.insertAdjacentHTML('beforeend',`<style>
 .gy-hide{display:none!important}
 #gyGrid h4{margin:14px 0 8px;font-size:13px;color:var(--mute);font-weight:700;letter-spacing:.02em}#gyGrid h4:first-child{margin-top:2px}
 .gy-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
 .gy-row button{display:flex;flex-direction:column;gap:5px;align-items:stretch;padding:5px;border:1.5px solid var(--line);border-radius:14px;background:var(--panel,#fff);cursor:pointer;font:600 12px/1.2 inherit;color:inherit;text-align:center}
 .gy-row button canvas{width:100%;height:auto;border-radius:10px;display:block;background:#111}
 .gy-row button.on{border-color:var(--accent,#e8452c);box-shadow:0 0 0 2px var(--accent,#e8452c) inset}
 .gy-row button small{display:none}
 html:not([data-gy="cerita"]) #storyCard{display:none!important}
 html:not([data-gy="2d"]):not([data-gy="w2"]):not([data-gy="w3"]) #gyWorld{display:none!important}
 html:not([data-gy="stok"]) #gyStock{display:none!important}
 html:not([data-gy="teks"]):not([data-gy="stok"]) #bgCard{display:none!important}
 html:not([data-gy="motion"]) #motionCard{display:none!important}
 </style>`);
 const th=S.thumbH(92);
 tamp.insertAdjacentHTML('afterbegin',`<div class="card" id="gyCard"><div class="ch"><h3>Gaya animasi</h3><span class="badge mute" id="gyName"></span></div>
  <p class="hint">Pilih satu gaya. Pengaturan yang dibutuhkan gaya itu muncul di bawahnya.</p>
  <div id="gyGrid">${GROUPS.map(([g,it])=>`<h4>${esc(g)}</h4><div class="gy-row">${it.map(x=>`<button type="button" data-gys="${x.id}" title="${esc(x.d)}" aria-pressed="false"><canvas data-gy="${x.id}" width="92" height="${th}"></canvas>${esc(x.l)}<small>${esc(x.d)}</small></button>`).join('')}</div>`).join('')}</div>
  <p class="hint" id="gyInfo"></p></div>
  <div class="card" id="gyWorld"><h3>Dunia</h3><p class="hint">Latar tempat cerita berlangsung.</p></div>
  <div class="card" id="gyStock"><h3>Video & foto asli</h3></div>`);
 /* move the pieces that belong to a style into its card; hide what is no longer needed */
 const card=el=>el&&el.closest('.card');
 const visCard=card($('[data-seg="vis"]')),world=$('#worldTiles'),pan=$('#camPanBox');if(world)$('#gyWorld').appendChild(world);if(pan)$('#gyWorld').appendChild(pan);if(visCard)visCard.classList.add('gy-hide');
 const rec=card($('#recipes'));if(rec)rec.classList.add('gy-hide');const mas=card($('[data-group="mascot"]'));if(mas)mas.classList.add('gy-hide');
 const ai=$('#aiBox');if(ai)ai.classList.add('gy-hide');
 const mr=$('#mRecipes');if(mr){mr.classList.add('gy-hide');const h4=mr.previousElementSibling;if(h4&&h4.tagName==='H4')h4.classList.add('gy-hide');const hn=mr.nextElementSibling;if(hn&&hn.matches('p.hint'))hn.classList.add('gy-hide')}
 const mc=$('#motionCard');if(mc){const h=mc.querySelector('h3');if(h)h.textContent='Animasikan dengan AI'}
 const px=$('#pxBox');if(px){$('#gyStock').appendChild(px);const h=px.querySelector('h4');if(h)h.classList.add('gy-hide')}
 const sh=$('#shBox');if(sh)$('#gyStock').appendChild(sh);
 /* order: gallery, style settings, colours, format, transitions */
 const order=['#gyCard','#motionCard','#gyWorld','#bgCard','#storyCard','#gyStock'];let after=null;order.forEach(q=>{const el=$(q);if(!el)return;if(after)after.after(el);else tamp.prepend(el);after=el});
 const themes=card($('#themes')),asp=card($('#aspects')),tr=card($('[data-group="trans"]'));[themes,asp,tr].forEach(el=>{if(el&&after){after.after(el);after=el}});
 $('#gyGrid').addEventListener('click',e=>{const b=e.target.closest('[data-gys]');if(!b)return;const st=ALL.find(x=>x.id===b.dataset.gys);if(st)apply(st)});
 document.addEventListener('click',()=>setTimeout(sync,60),true);
 /* the gallery can live in another step (Buat video › Ide), so follow the card, not the section */
 let wasV=false;setInterval(()=>{const c=$('#gyCard'),v=!!(c&&c.offsetParent);if(v){sync();if(!wasV)thumbs(true)}wasV=v},700);
 sync()}
mount();
window.__gaya={apply:id=>{const st=ALL.find(x=>x.id===id);if(st)apply(st)},cur,styles:ALL};
}
