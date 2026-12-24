/* Studio Shorts · Buat video › Skrip › Dokumen: take an ebook from a public Google Drive link (folder or file).
   The local bridge lists the folder and downloads the file (Drive blocks both from the browser); the file then
   goes through the same reader as an uploaded document. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,esc,toast,IN_ART}=S;
const LS=k=>{try{return JSON.parse(localStorage.getItem('studioShorts.gdrive')||'{}')[k]}catch(e){return undefined}};
const setLS=(k,v)=>{try{const o=JSON.parse(localStorage.getItem('studioShorts.gdrive')||'{}');o[k]=v;localStorage.setItem('studioShorts.gdrive',JSON.stringify(o))}catch(e){}};
const DEF_LINK='https://drive.google.com/drive/folders/1LPkvNX59N9KLmgBz8DdS53qvP_xVQnvh';
const OK_EXT=/\.(pdf|docx|epub|txt|md|markdown)$/i;
const base=()=>{if(/^https?:$/.test(location.protocol)&&/^(127\.0\.0\.1|localhost)$/.test(location.hostname))return location.origin;const e=(S.CS.local&&S.CS.local.edge)||'';try{return new URL(e).origin}catch(x){return'http://127.0.0.1:8765'}};
function parseLink(t){t=String(t||'').trim();let m=t.match(/\/folders\/([A-Za-z0-9_-]{10,})/);if(m)return{kind:'folder',id:m[1]};
 m=t.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/)||t.match(/\/document\/d\/([A-Za-z0-9_-]{10,})/);if(m)return{kind:'file',id:m[1]};
 m=t.match(/[?&]id=([A-Za-z0-9_-]{10,})/);if(m)return{kind:/folderview|folders/.test(t)?'folder':'file',id:m[1]};if(/^[A-Za-z0-9_-]{20,}$/.test(t))return{kind:'folder',id:t};return null}
let LIST=LS('list')||null,STACK=[];
const info=t=>{const e=$('#gdInfo');if(e)e.textContent=t||''};
const sizeTxt=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
async function j(url){let r;try{r=await fetch(url,{cache:'no-store'})}catch(e){throw new Error('Bridge lokal tidak jalan. Klik dua kali "Buka Studio Shorts.command", lalu muat ulang halaman ini.')}
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.detail||('Gagal ('+r.status+').'));return d}
async function load(id,title,push){info('Membaca daftar file…');$('#gdLoad').disabled=true;
 try{const d=await j(`${base()}/gdrive/list?id=${encodeURIComponent(id)}`);if(push&&LIST)STACK.push(LIST);LIST={id,title:d.title||title||'Folder',files:d.files||[]};setLS('list',LIST);draw();
  const n=LIST.files.filter(f=>!f.folder).length;info(`${n} file${LIST.files.some(f=>f.folder)?` dan ${LIST.files.filter(f=>f.folder).length} subfolder`:''}. Cari judul, lalu tekan Buka.`)}
 catch(e){info(e.message);toast(e.message)}finally{$('#gdLoad').disabled=false}}
function draw(){const box=$('#gdList');if(!box)return;if(!LIST){box.innerHTML='';$('#gdFind').hidden=true;return}$('#gdFind').hidden=false;
 const q=($('#gdQ').value||'').toLowerCase().trim(),fs=LIST.files.filter(f=>!q||f.name.toLowerCase().includes(q)).sort((a,b)=>(b.folder-a.folder)||a.name.localeCompare(b.name,'id'));
 box.innerHTML=`<div class="gd-head">${STACK.length?'<button class="btn sm" id="gdUp">← Kembali</button>':''}<b>${esc(LIST.title)}</b><span class="hint">${fs.length} dari ${LIST.files.length}</span></div>`+
  (fs.length?fs.slice(0,300).map(f=>{const ok=f.folder||OK_EXT.test(f.name);return `<div class="gd-row"><span class="gd-ic">${f.folder?'📁':(f.name.split('.').pop()||'').slice(0,4).toUpperCase()}</span><span class="gd-name">${esc(f.name)}</span>${f.folder?`<button class="btn sm" data-gdir="${esc(f.id)}" data-gname="${esc(f.name)}">Masuk</button>`:ok?`<button class="btn sm primary" data-gopen="${esc(f.id)}" data-gname="${esc(f.name)}">Buka</button>`:'<span class="hint">format lain</span>'}</div>`}).join('')+(fs.length>300?`<p class="hint">Menampilkan 300 pertama. Persempit dengan kata kunci.</p>`:''):'<p class="hint">Tidak ada yang cocok.</p>')}
/* "1554. -ENG- All About Love - Bell Hooks.pdf" → {title:'All About Love',author:'Bell Hooks'} */
function niceName(f){let t=String(f).replace(/\.[a-z0-9]{2,5}$/i,'').replace(/\(\s*PDFDrive\s*\)/ig,'').replace(/_/g,' ').replace(/\s+/g,' ').trim();
 t=t.replace(/^-?\d+-?\.?\s*/,'').replace(/^-?(ID|ENG|EN|indo)-?\s+/i,'').replace(/^salinan\s*-?\s*(\d+\s*-\s*-?\s*)?/i,'').replace(/-\d+$/,'').trim();let author='';
 let m=t.match(/^(.*\S)\s+-\s+([^-]{3,40})$/);if(m&&!/\d/.test(m[2])&&m[2].split(/\s+/).length<=5){t=m[1];author=m[2].trim()}
 else{m=t.match(/^(.*\S)\s*\(([^()]{3,40})\)$/);if(m&&!/\d|guide|book|edition/i.test(m[2])&&m[2].split(/\s+/).length<=4){t=m[1];author=m[2].trim()}}
 if(/^tidak diketahui$/i.test(author))author='';return{title:t.trim(),author}}
let BUSY=false;
/* download one Drive file through the bridge and return it as a File (shared with the Prompt tab) */
async function fetchFile(id,name,say){say=say||(()=>{});let r;try{r=await fetch(`${base()}/gdrive/file?id=${encodeURIComponent(id)}`,{cache:'no-store'})}catch(e){throw new Error('Bridge lokal tidak jalan. Klik dua kali "Buka Studio Shorts.command", lalu muat ulang halaman ini.')}
 if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.detail||('Unduhan gagal ('+r.status+').'))}
 const total=+r.headers.get('Content-Length')||0;const rd=r.body.getReader();const parts=[];let got=0;
 for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;say(`Mengunduh ${name}: ${sizeTxt(got)}${total?' dari '+sizeTxt(total):''}…`)}
 let fname=decodeURIComponent(r.headers.get('X-File-Name')||'')||name;if(!OK_EXT.test(fname)&&OK_EXT.test(name))fname=name;
 if(!OK_EXT.test(fname)){const ct=r.headers.get('Content-Type')||'';fname+=ct.includes('pdf')?'.pdf':ct.includes('epub')?'.epub':ct.includes('word')?'.docx':'.txt'}
 return new File(parts,fname,{type:r.headers.get('Content-Type')||''})}
async function listFolder(id){return j(`${base()}/gdrive/list?id=${encodeURIComponent(id)}`)}
async function openDrive(id,name,btn){if(BUSY)return;BUSY=true;if(btn)btn.disabled=true;
 try{info(`Mengunduh ${name}…`);const file=await fetchFile(id,name,info);const fname=file.name;setLS('last',{id,name:fname});
  info(`${fname} (${sizeTxt(file.size)}) diunduh. Membaca isinya…`);await S.openDoc(file);
  const nm=niceName(fname),ti=$('#docTitle'),au=$('#docAuthor');if(ti&&(!ti.value.trim()||/\.[a-z0-9]{2,5}$/i.test(ti.value.trim())||/^(untitled|microsoft word|document)/i.test(ti.value.trim()))){ti.value=nm.title;ti.dispatchEvent(new Event('input',{bubbles:true}))}
  if(au&&!au.value.trim()&&nm.author){au.value=nm.author;au.dispatchEvent(new Event('input',{bubbles:true}))}
  const di=$('#docInfo');info(di&&di.textContent?`Sumber: ${fname}. ${di.textContent}`:`Sumber: ${fname}.`);const w=$('#docWork');if(w&&!w.hidden)w.scrollIntoView({behavior:'smooth',block:'start'})}
 catch(e){info(e.message);toast(e.message)}finally{BUSY=false;if(btn)btn.disabled=false}}
function mount(){const sub=document.querySelector('.sub[data-sub="dokumen"]');if(!sub||$('#gdCard'))return;const first=sub.querySelector('.card');
 document.head.insertAdjacentHTML('beforeend',`<style>
 #gdList{display:flex;flex-direction:column;gap:2px;max-height:420px;overflow:auto;margin-top:6px}
 .gd-head{display:flex;gap:8px;align-items:center;padding:4px 0 8px;position:sticky;top:0;background:var(--panel,#fff);z-index:1}.gd-head b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .gd-row{display:flex;gap:10px;align-items:center;padding:7px 4px;border-top:1px solid var(--line)}.gd-ic{flex:none;width:38px;font:700 10px/1 ui-monospace,Menlo,monospace;color:var(--mute);text-align:center}
 .gd-name{flex:1;min-width:0;font-size:13.5px;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
 </style>`);
 const last=LS('link2')||DEF_LINK;
 first.insertAdjacentHTML('afterend',`<div class="card" id="gdCard"><h3>Dari Google Drive</h3>
  ${IN_ART?`<p class="hint">Mengambil file dari link Google Drive butuh versi lokal (studio-bridge.py), karena Drive tidak mengizinkan halaman web mengunduh langsung. Di sini: unduh dulu ebook-nya dari Drive, lalu pilih filenya di atas.</p>`:
  `<p class="hint">Tempel link folder atau file Google Drive yang dibagikan publik ("Siapa saja yang memiliki link"). File diunduh lewat bridge lokal dan dibaca di perangkatmu, lalu bisa dipilih bab dan halamannya seperti file biasa.</p>
  <label>Link folder atau file<input id="gdLink" type="url" placeholder="https://drive.google.com/drive/folders/..." value="${esc(last)}"></label>
  <div class="btns"><button class="btn primary" id="gdLoad">Buka link</button></div>
  <label id="gdFind" hidden>Cari judul<input id="gdQ" type="search" placeholder="mis. love languages, psikologi, komunikasi"></label>
  <div id="gdList"></div>`}
  <p class="hint" id="gdInfo"></p>
  <p class="hint">Banyak ebook dilindungi hak cipta: skrip dibuat sebagai ringkasan dengan kata-kata sendiri dan menyebut judul serta penulisnya. Instagram dan YouTube membatasi konten seksual, jadi topik intim dibahas secara edukatif.</p></div>`);
 if(IN_ART)return;
 $('#gdLoad').onclick=()=>{const v=$('#gdLink').value;const L=parseLink(v);if(!L){info('Link Google Drive tidak dikenali. Salin link folder (…/drive/folders/…) atau file (…/file/d/…).');return}setLS('link2',v.trim());
  if(L.kind==='folder'){STACK=[];load(L.id,'',false)}else openDrive(L.id,'file Drive',$('#gdLoad'))};
 $('#gdLink').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#gdLoad').click()}});
 $('#gdQ').addEventListener('input',draw);
 $('#gdList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='gdUp'){LIST=STACK.pop()||LIST;setLS('list',LIST);draw();return}
  if(b.dataset.gdir)load(b.dataset.gdir,b.dataset.gname,true);if(b.dataset.gopen)openDrive(b.dataset.gopen,b.dataset.gname,b)});
 draw()}
mount();
window.__gdrive={parseLink,open:openDrive,load,niceName,fetchFile,listFolder,OK_EXT,DEF_LINK,link:()=>LS('link2')||DEF_LINK,cached:()=>LIST,sizeTxt,setList:l=>{LIST=l;setLS('list',l);draw()}};
}
