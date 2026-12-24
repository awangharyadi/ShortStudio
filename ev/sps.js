/* Studio Shorts · Prompt mode: "Studio Prompt Shorts" as a tab. Topic → automatic choices → a ready prompt
   for ChatGPT/Gemini, or a full script written by the app's own AI, a 9:16 phone preview, a hand-off
   to Buat video, and optional Veo clips per scene. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,IN_ART}=S;
const ST=()=>{try{return JSON.parse(localStorage.getItem('studioShorts.sps')||'{}')}catch(e){return{}}};
const save=o=>{try{localStorage.setItem('studioShorts.sps',JSON.stringify(o))}catch(e){}};
const set=(k,v)=>{const o=ST();o[k]=v;save(o)};

const OPTS=[
 {id:'format',l:'Format cerita',o:['Bebas','Evolusi alat (sederhana → canggih)'],noAuto:1},
 {id:'platform',l:'Platform',o:['Reels + Shorts','Instagram Reels','YouTube Shorts'],noAuto:1},
 {id:'bahasa',l:'Bahasa narasi',o:['Indonesia santai','Indonesia formal','Inggris','Campur Indonesia-Inggris'],noAuto:1},
 {id:'anim',l:'Gaya animasi',o:['Motion graphics 2D flat','Kinetic typography','Whiteboard / doodle','Explainer 3D','Ilustrasi AI sinematik + parallax','Karakter kartun / maskot','Infografis & chart animasi','Stock footage + B-roll','Split screen / before-after','Screen recording + zoom']},
 {id:'suara',l:'Suara narasi',o:['Pria hangat, bercerita','Wanita energik','Narator dokumenter, berat','Santai gaul Jakarta','Formal profesional','Bisikan misterius','Tanpa narasi (teks + musik)']},
 {id:'teks',l:'Gaya teks di layar',o:['Caption kata per kata (highlight karaoke)','Judul besar + subtitle bawah','Kata kunci saja','Teks penuh tanpa narasi','Bubble chat / notifikasi HP','Angka & statistik besar']},
 {id:'hook',l:'Tipe hook',o:['Fakta mengejutkan','Kesalahan umum','Pertanyaan','Mitos vs fakta','Daftar','POV / cerita','Kontroversi ringan']},
 {id:'tone',l:'Tone',o:['Edukatif','Lucu','Dramatis','Misterius','Inspiratif','Kontroversial ringan']},
 {id:'cta',l:'Ajakan (CTA)',o:['Komentar','Follow','Simpan','Share','Link di bio']}];
const RULES=[
 {n:'sains & teknologi',k:/sains|fisika|kimia|biologi|teknologi|\bai\b|robot|cara kerja|mesin|luar angkasa|planet|bintang|otak|tubuh|listrik|internet/,v:{anim:'Explainer 3D',suara:'Narator dokumenter, berat',teks:'Caption kata per kata (highlight karaoke)',hook:'Fakta mengejutkan',tone:'Edukatif'}},
 {n:'sejarah & cerita',k:/sejarah|kerajaan|perang|legenda|kisah|cerita|tokoh|zaman|kuno|majapahit|sriwijaya/,v:{anim:'Ilustrasi AI sinematik + parallax',suara:'Pria hangat, bercerita',teks:'Kata kunci saja',hook:'Pertanyaan',tone:'Dramatis'}},
 {n:'misteri & horor',k:/misteri|horor|hantu|seram|angker|mistis|gaib|aneh/,v:{anim:'Ilustrasi AI sinematik + parallax',suara:'Bisikan misterius',teks:'Kata kunci saja',hook:'Pertanyaan',tone:'Misterius'}},
 {n:'keuangan & bisnis',k:/uang|keuangan|investasi|saham|bisnis|umkm|kredit|kur\b|pajak|gaji|harga|data|statistik|ekonomi|asuransi|bank|tabung/,v:{anim:'Infografis & chart animasi',suara:'Formal profesional',teks:'Angka & statistik besar',hook:'Kesalahan umum',tone:'Edukatif'}},
 {n:'tips & tutorial',k:/tips|cara |tutorial|langkah|\btrik|hack|panduan|belajar/,v:{anim:'Motion graphics 2D flat',suara:'Wanita energik',teks:'Judul besar + subtitle bawah',hook:'Daftar',tone:'Edukatif'}},
 {n:'aplikasi & gadget',k:/aplikasi|excel|hp |android|iphone|website|chatgpt|gemini|fitur/,v:{anim:'Screen recording + zoom',suara:'Wanita energik',teks:'Judul besar + subtitle bawah',hook:'Daftar',tone:'Edukatif'}},
 {n:'humor',k:/lucu|komedi|meme|kocak|ngakak|pov|kantor|kerja|bos|mertua|anak kos/,v:{anim:'Karakter kartun / maskot',suara:'Santai gaul Jakarta',teks:'Bubble chat / notifikasi HP',hook:'POV / cerita',tone:'Lucu'}},
 {n:'motivasi',k:/motivasi|quote|kata bijak|sukses|hidup|cinta|renungan|semangat|mindset/,v:{anim:'Kinetic typography',suara:'Pria hangat, bercerita',teks:'Caption kata per kata (highlight karaoke)',hook:'Kontroversi ringan',tone:'Inspiratif'}},
 {n:'kuliner & wisata',k:/makan|kuliner|resep|tempe|kopi|wisata|travel|kota|pantai|gunung|pulau|budaya/,v:{anim:'Stock footage + B-roll',suara:'Wanita energik',teks:'Caption kata per kata (highlight karaoke)',hook:'Fakta mengejutkan',tone:'Inspiratif'}},
 {n:'perbandingan',k:/\bvs\b|versus|beda|perbandingan|mitos|lebih baik/,v:{anim:'Split screen / before-after',hook:'Mitos vs fakta',teks:'Judul besar + subtitle bawah',tone:'Edukatif'}}];
const DUR={'Fakta mengejutkan':30,'Kesalahan umum':35,'Pertanyaan':45,'Mitos vs fakta':40,'Daftar':40,'POV / cerita':35,'Kontroversi ringan':30};
const FIELDS=['topik','durasi','target','pesan','batasan','fakta'];

/* ---------- sections ---------- */
const SEC={spsatur:{t:'1 · Sumber & topik',d:'Pilih buku (opsional) dan topik. Animasi, suara, gaya teks, hook, dan durasi terisi otomatis.',subs:[['topik','Sumber & topik']],rl:'1 Topik'},
 spsnaskah:{t:'2 · Naskah',d:'Pilih penulis AI sekali (dipakai juga untuk kode), lalu buat naskah. Hasilnya tampil di layar ponsel.',subs:[['naskah','Naskah'],['prompt','Prompt manual']],rl:'2 Naskah'},
 spsvisual:{t:'3 · Visual',d:'Gambar tiap scene: kode animasi gratis (AI offline), atau klip AI berbayar. Lewati kalau cukup dengan ilustrasi otomatis.',subs:[['kode','Kode animasi'],['veo','Klip AI']],rl:'3 Visual'},
 spsrender:{t:'4 · Suara & render',d:'Suara narasi, caption, dan render MP4 dalam satu tombol.',subs:[['render','Render']],rl:'4 Render'}};
const IC={spsatur:'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/>',spsnaskah:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>',spsvisual:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>',spsrender:'<path d="M5 4l14 8-14 8z"/><path d="M5 12h7"/>'};
Object.assign(S.SECS,SEC);S.MODES.sps=Object.keys(SEC);Object.assign(S.ICON,IC);

/* ---------- form ---------- */
const v=id=>{const e=$('#sp_'+id);return e?e.value:''};
const val=id=>{const x=String(v(id)).trim();return x||'AUTO'};
function autoFill(){const t=' '+v('topik').toLowerCase()+' ';if(!t.trim()){why('Ketik topik dulu.');$('#sp_topik').focus();return}
 const hits=RULES.map(r=>({r,s:(t.match(new RegExp(r.k.source,'g'))||[]).length})).filter(x=>x.s).sort((a,b)=>b.s-a.s);
 const o=Object.assign({anim:'Motion graphics 2D flat',suara:'Wanita energik',teks:'Caption kata per kata (highlight karaoke)',hook:'Fakta mengejutkan',tone:'Edukatif'},...hits.slice(0,2).reverse().map(h=>h.r.v));
 if(/\b\d+\s*(hal|cara|tips|fakta|alasan|kesalahan|tanda)/.test(t))o.hook='Daftar';
 const evo=/membuat|bikin|evolusi|dari nol|penemuan|ditemukan|asal.?usul|perkembangan|kipas|lampu|mobil|sepeda|telepon|kulkas|komputer|pesawat|jam |kamera|mesin|alat/.test(t);
 if(evo)Object.assign(o,{anim:'Explainer 3D',teks:'Judul besar + subtitle bawah',hook:'POV / cerita',tone:'Edukatif'});
 $('#sp_format').value=evo?OPTS[0].o[1]:OPTS[0].o[0];for(const k in o)$('#sp_'+k).value=o[k];
 let d=evo?55:DUR[o.hook]||40;if(!evo&&(o.tone==='Dramatis'||o.tone==='Misterius'))d=55;$('#sp_durasi').value=d;
 $('#sp_cta').value=evo||o.hook==='Pertanyaan'||o.tone==='Kontroversial ringan'||o.hook==='Kontroversi ringan'?'Komentar':o.hook==='Daftar'?'Simpan':'Follow';
 why((evo?'Format evolusi alat dipilih. ':'')+(hits.length?`Terdeteksi: ${hits.slice(0,2).map(h=>h.r.n).join(' + ')}. Semua pilihan bisa diubah.`:'Semua pilihan bisa diubah.'));persist();build()}
const why=t=>{const e=$('#sp_why');if(e)e.textContent=t};
function persist(){const o=ST();FIELDS.concat(OPTS.map(f=>f.id)).forEach(k=>{const e=$('#sp_'+k);if(e)o[k]=e.value});o.json=$('#sp_json')?$('#sp_json').checked:o.json;save(o)}
function isi(){const evo=v('format').startsWith('Evolusi'),bk=bookOn(),top=v('topik').trim()||(bk?`Insight paling menarik dari buku "${bk.title}"`:'[TOPIK]');
 return{evo,top,text:[[evo?'Alat akhir yang dibangun':'Topik',top],['Format cerita',evo?'Evolusi alat, dari versi paling sederhana sampai versi akhir':'Bebas'],['Pesan utama / sudut pandang',val('pesan')],['Target penonton',val('target')],['Platform',v('platform')],['Bahasa narasi',v('bahasa')],['Gaya animasi',val('anim')],['Suara narasi',val('suara')],['Gaya teks di layar',val('teks')],['Tipe hook',val('hook')],['Tone',val('tone')],['Durasi',String(v('durasi')).trim()?String(v('durasi')).trim()+' detik':'AUTO'],['Ajakan (CTA)',val('cta')],['Batasan',val('batasan')],['Fakta atau referensi wajib',String(v('fakta')).trim()||'tidak ada'],...(bookOn()?[['Sumber buku',`"${bookOn().title}"${bookOn().author?' — '+bookOn().author:''} (isi terlampir di bagian SUMBER BUKU)`]]:[])].map(([a,b])=>`- ${a}: ${b}`).join('\n')}}
const PERAN=`# PERAN
Kamu adalah kreator konten short-form (YouTube Shorts & Instagram Reels) sekaligus penulis naskah, sutradara visual, dan ahli retensi penonton. Kamu paham pola konten viral: hook di 3 detik pertama, tempo cepat, pattern interrupt, payoff yang jelas, dan ending yang memancing replay atau komentar.`;
function aturan(evo){return `# ATURAN OTOMATIS
1. ${evo?'Sudut cerita sudah ditentukan: evolusi alat (lihat FORMAT CERITA di bawah).':'Analisis topik dulu, lalu pilih SATU sudut paling menarik: fakta mengejutkan, mitos vs fakta, kesalahan umum, cerita, daftar, atau perbandingan.'}
2. Jika durasi AUTO, tentukan sendiri: satu fakta/quote 15–25 detik; tips/daftar 3 poin 30–45 detik; penjelasan/cerita 45–75 detik; topik kompleks maksimal 90 detik. Hitung panjang narasi ±2,5 kata per detik (Indonesia) atau ±2,7 kata per detik (Inggris).
3. Hook maksimal 3 detik. Tanpa salam, perkenalan, atau "di video ini". Langsung ke hal paling menarik.
4. Ganti visual setiap 2–4 detik. Sisipkan pattern interrupt (zoom, SFX, teks besar, ganti sudut) minimal setiap 5 detik.
5. Satu ide per kalimat, kalimat pendek, gaya bahasa lisan. Jangan mengulang informasi.
6. Buka rasa penasaran di awal dan tahan jawabannya sampai mendekati akhir, tanpa bertele-tele.
7. Rancang ending yang bisa loop mulus ke awal, atau tutup dengan pertanyaan spesifik yang memancing komentar.
8. Untuk setiap isian AUTO, pilih yang paling cocok dan jelaskan alasannya dalam satu kalimat.
9. Jaga akurasi. Tandai [CEK FAKTA] pada angka, nama, atau klaim yang perlu diverifikasi. Jangan mengarang sumber.
10. Letakkan teks layar di zona aman: hindari 20% bagian bawah dan sisi kanan (area tombol aplikasi).`}
function evoBlock(top){return `
# FORMAT CERITA: EVOLUSI ALAT (WAJIB)
Ceritakan "${top}" sebagai perjalanan membangun alat itu dari nol, seolah penonton sendiri yang membuatnya tahap demi tahap.
1. Buka dengan versi paling primitif yang bisa dibuat siapa saja, memakai pola: "Kalau kamu [tindakan sederhana], selamat, kamu baru saja membuat [versi pertama]." Contoh untuk kipas angin listrik: "Kalau kamu menganyam bambu tipis lalu memberinya pegangan, selamat, kamu baru saja membuat kipas sederhana."
2. Setiap tahap berikutnya wajib berpola: MASALAH BARU yang muncul dari versi sebelumnya → SOLUSI (prinsip, bahan, atau penemuan yang memecahkannya) → "Selamat, sekarang kamu punya [versi baru]."
3. Masalah harus terasa nyata dan sehari-hari (capek, lambat, boros, berbahaya, tidak praktis, hanya untuk satu orang), dan solusinya harus menjadi penyebab langsung lahirnya versi berikutnya.
4. Tentukan jumlah tahap otomatis: 4–7 tahap, sekitar 6–10 detik per tahap. Tahap terakhir adalah ${top} itu sendiri.
5. Urutan tahap mengikuti logika teknis dan sejarah yang benar. Sebut nama penemu atau tahun hanya jika yakin; selain itu tandai [CEK FAKTA].
6. Visual: objek yang sama berevolusi dari sudut kamera yang konsisten, transisi morph atau "upgrade", penanda level di layar (mis. "LEVEL 3/6"), masalah ditandai merah, solusi hijau, dan SFX "level up" setiap kali versi baru jadi.
7. Penutup: rayakan alat akhir dengan satu kalimat yang memuaskan, lalu tanya penonton alat apa yang harus dibangun dari nol berikutnya.
`}
function build(){if(!$('#sp_prompt'))return;const {evo,top,text}=isi();const json=$('#sp_json')&&$('#sp_json').checked;
 const p=`${PERAN}

# ISIAN (AUTO = kamu yang menentukan)
${text}

${aturan(evo)}
${evo?evoBlock(top):''}
# FORMAT OUTPUT
A. RINGKASAN KONSEP (tabel): judul kerja, sudut, target penonton, durasi final, gaya animasi, suara narasi, gaya teks, tone, mood musik, alasan singkat tiap pilihan.
B. 3 OPSI HOOK: tipe hook + kalimat + visual pembuka. Tandai yang dipakai di naskah.
${evo?'C. NASKAH PER TAHAP (tabel): Tahap | Waktu (mm:ss–mm:ss) | Masalah | Solusi | Hasil ("Selamat, kamu membuat…") | Narasi (VO) | Teks di layar | Visual, transisi & SFX':'C. NASKAH PER ADEGAN (tabel): No | Waktu (mm:ss–mm:ss) | Narasi (VO) | Teks di layar | Visual & animasi | Transisi & SFX'}
D. NARASI BERSIH: seluruh VO dalam satu blok siap text-to-speech. Tandai jeda dengan [jeda] dan penekanan dengan HURUF KAPITAL.
E. AUDIO: mood dan tempo musik (BPM), momen beat drop, daftar SFX per adegan.
F. PROMPT VISUAL: satu prompt gambar/video dalam bahasa Inggris per adegan, dengan gaya dan karakter yang konsisten.
G. PUBLIKASI: 3 opsi judul, caption pendek (maks. 150 karakter) + versi panjang, 5–8 hashtag (campuran umum dan niche), teks cover maks. 5 kata.
H. SKOR POTENSI VIRAL (1–10) untuk hook, retensi, dan shareability, plus 2 perbaikan paling berdampak.${json?`
I. MODE JSON: di bagian paling akhir, tulis seluruh adegan dalam satu blok \`\`\`json dengan format:
{"title":"","hook":"","duration":0,"voice":"","music":"","scenes":[{"start":0,"end":0,${evo?'"stage":"","problem":"","solution":"","result":"",':''}"voiceover":"","onscreen_text":"","visual_prompt_en":"","animation":"","transition":"","sfx":""}]}`:''}${bookBlock(12000)}

Mulai sekarang berdasarkan isian di atas.`;
 $('#sp_prompt').value=p;const q=encodeURIComponent(p);const a=$('#sp_gpt');if(a)a.href=q.length<7000?'https://chatgpt.com/?q='+q:'https://chatgpt.com/'}
function apiPrompt(){const {evo,top,text}=isi();return `${PERAN}

# ISIAN (AUTO = kamu yang menentukan)
${text}

${aturan(evo)}
${evo?evoBlock(top):''}
# FORMAT OUTPUT
Balas HANYA satu objek JSON valid (tanpa markdown) dengan bentuk:
{"title":"judul kerja","angle":"sudut","target":"target penonton","duration":0,"music":{"mood":"","bpm":0,"drop":"momen beat drop"},
"choices":{"anim":"","suara":"","teks":"","hook":"","tone":"","cta":"","alasan":"satu kalimat per pilihan AUTO"},
"hooks":[{"type":"","text":"","visual":"","used":true}],
"scenes":[{"start":0,"end":0,${evo?'"stage":"","problem":"","solution":"","result":"",':''}"voiceover":"","onscreen_text":"","visual_prompt_en":"","animation":"","transition":"","sfx":""}],
"narration":"seluruh VO siap TTS, jeda ditandai [jeda]",
"publish":{"titles":["","",""],"caption_short":"","caption_long":"","hashtags":[""],"cover":""},
"scores":{"hook":0,"retensi":0,"share":0,"perbaikan":["",""]}}
Tepat 3 hook dengan satu "used":true. Tandai [CEK FAKTA] di dalam teks bila perlu.${bookBlock(20000)}`}

/* ---------- Sumber buku: upload a book or take one from the Google Drive ebook folder ---------- */
let DOCB=null;
const bookOn=()=>{const b=ST().book;return b&&b.on!==false&&String(b.excerpt||'').trim().length>200?b:null};
function bookBlock(max){const b=bookOn();if(!b)return'';const ex=String(b.excerpt).slice(0,max);return `

# SUMBER BUKU
Buku: "${b.title}"${b.author?' karya '+b.author:''}${b.sec?` · bagian: ${b.sec}`:''}
Aturan sumber: gunakan isi di bawah sebagai dasar fakta dan sudut cerita; tulis ulang dengan kata-katamu sendiri (kutipan langsung paling banyak satu kalimat, di bawah 15 kata, dalam tanda petik); jangan menambah klaim yang tidak ada di sumber; sebut judul dan penulis buku di caption; topik intim dibahas secara edukatif dan sopan, aman untuk Instagram Reels dan YouTube Shorts.
<<<
${ex}${b.excerpt.length>max?'\n[…dipotong]':''}
>>>`}
const bkInfo=t=>{const e=$('#spBookInfo');if(e)e.textContent=t||''};
function bookSave(o){const b=Object.assign({},ST().book||{},o);set('book',b);return b}
function bookShow(){const b=ST().book,w=$('#spBookWork');if(!w)return;w.hidden=!b;const badge=$('#spBookBadge');if(badge)badge.textContent=b?(b.on===false?'tidak dipakai':'dipakai'):'opsional';if(!b)return;
 if($('#spBookTitle').value!==b.title)$('#spBookTitle').value=b.title||'';if($('#spBookAuthor').value!==(b.author||''))$('#spBookAuthor').value=b.author||'';$('#spBookOn').checked=b.on!==false;
 const ex=$('#spBookEx');if(ex.value!==(b.excerpt||''))ex.value=b.excerpt||'';$('#spBookCnt').textContent=`${(String(b.excerpt||'').match(/\S+/g)||[]).length.toLocaleString('id-ID')} kata`;
 const sel=$('#spBookSec');if(DOCB){if(sel.dataset.doc!==DOCB.name){sel.dataset.doc=DOCB.name;sel.innerHTML=`<option value="all">Seluruh buku · ${DOCB.secs.reduce((a,x)=>a+x.words,0).toLocaleString('id-ID')} kata</option>`+DOCB.secs.map((x,i)=>`<option value="${i}">${esc(x.title)} · ${x.words.toLocaleString('id-ID')} kata</option>`).join('')}sel.value=b.secIdx??'all';sel.disabled=false}
 else{sel.innerHTML=`<option>${esc(b.sec||'Bagian terpilih')}</option>`;sel.disabled=true;sel.dataset.doc=''}}
const nice=n=>window.__gdrive&&window.__gdrive.niceName?window.__gdrive.niceName(n):{title:n.replace(/\.[^.]+$/,''),author:''};
function pickSec(i){if(!DOCB)return;let a,b2,name;if(i==='all'){a=0;b2=DOCB.text.length;name='seluruh buku'}else{const x=DOCB.secs[+i];if(!x)return;a=x.a;b2=x.b;name=x.title}
 bookSave({excerpt:DOCB.text.slice(a,b2).slice(0,30000),sec:name,secIdx:i});bookShow();build()}
async function loadBook(file){bkInfo(`Membaca ${file.name}…`);
 try{const d=await S.readDocFile(file,t=>bkInfo(t));DOCB=d;const nm=nice(file.name);const looksFile=t=>!t||/\.[a-z0-9]{2,5}$/i.test(t)||/^(untitled|microsoft word|document)/i.test(t);
  const title=looksFile(d.title)?nm.title:d.title,author=d.author||nm.author||'';let idx=d.secs.findIndex(x=>x.words>=300);if(idx<0)idx=0;
  bookSave({name:file.name,title,author,on:true,secIdx:String(idx),sec:d.secs[idx]?d.secs[idx].title:'',excerpt:''});pickSec(String(idx));
  bkInfo(`${title}: ${d.secs.length} bagian${d.pages?`, ${d.pages} halaman`:''}. Pilih bab, lalu tekan Isi topik dari buku.`);$('#spBookDrv').hidden=true}
 catch(e){bkInfo(e.message);toast(e.message)}}
let DRV=null;
async function driveList(){if(IN_ART){bkInfo('Mengambil dari Google Drive butuh versi lokal. Di sini: unduh dulu bukunya, lalu pakai Unggah buku.');return}const G=window.__gdrive;if(!G){bkInfo('Modul Google Drive belum termuat. Muat ulang halaman.');return}
 const box=$('#spBookDrv');box.hidden=false;DRV=G.cached();if(!DRV||!DRV.files||!DRV.files.length){const L=G.parseLink(G.link());if(!L){bkInfo('Link folder Drive belum diisi di Buat video › Skrip › Dokumen.');return}
  const b=$('#spBookDrive');b.disabled=true;bkInfo('Membaca daftar ebook di Google Drive…');try{const d=await G.listFolder(L.id);DRV={id:L.id,title:d.title||'Folder',files:d.files||[]};G.setList(DRV)}catch(e){bkInfo(e.message);return}finally{b.disabled=false}}
 bkInfo(`${DRV.files.filter(f=>!f.folder).length} file di "${DRV.title}". Cari judul, lalu tekan Pakai.`);driveDraw()}
function driveDraw(){const box=$('#spBookList');if(!box||!DRV)return;const G=window.__gdrive,q=($('#spBookQ').value||'').toLowerCase().trim();
 const fs=DRV.files.filter(f=>!f.folder&&G.OK_EXT.test(f.name)&&(!q||f.name.toLowerCase().includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'id'));
 box.innerHTML=fs.length?fs.slice(0,200).map(f=>`<div class="gd-row"><span class="gd-ic">${esc((f.name.split('.').pop()||'').slice(0,4).toUpperCase())}</span><span class="gd-name">${esc(f.name)}</span><button class="btn sm primary" data-bkget="${esc(f.id)}" data-bkname="${esc(f.name)}">Pakai</button></div>`).join(''):'<p class="hint">Tidak ada yang cocok.</p>'}
async function driveGet(id,name,btn){btn.disabled=true;try{const f=await window.__gdrive.fetchFile(id,name,bkInfo);await loadBook(f)}catch(e){bkInfo(e.message);toast(e.message)}finally{btn.disabled=false}}
function bookFind(){const q=($('#spBookFind').value||'').trim(),box=$('#spBookHits');if(!box)return;if(!DOCB||q.length<3){box.innerHTML=DOCB||!q?'':'<p class="hint">Pencarian butuh file bukunya: unggah atau ambil lagi.</p>';return}
 const t=DOCB.text,lo=t.toLowerCase(),k=q.toLowerCase();const hits=[];let i=lo.indexOf(k);while(i>=0&&hits.length<12){hits.push(i);i=lo.indexOf(k,i+k.length+400)}
 box.innerHTML=hits.length?hits.map(p=>{const sec=DOCB.secs.find(x=>p>=x.a&&p<x.b);return `<button class="hit" data-bkhit="${p}"><b>${esc(sec?sec.title:'')}</b>${esc(t.slice(Math.max(0,p-80),p+120).replace(/\s+/g,' '))}</button>`}).join(''):'<p class="hint">Kata tidak ditemukan.</p>'}
function bookHit(p){const t=DOCB.text,a=Math.max(0,p-2500),b=Math.min(t.length,p+5500);bookSave({excerpt:t.slice(a,b),sec:`sekitar "${$('#spBookFind').value.trim()}"`,secIdx:null});bookShow();build();bkInfo('Isi diganti dengan bagian sekitar kata yang dicari.')}
async function bookAuto(){const b=bookOn();if(!b){bkInfo('Pilih buku dan bagiannya dulu.');return}const btn=$('#spBookAuto');btn.disabled=true;bkInfo('AI membaca bagian buku…');
 try{const ask=`Ini potongan buku "${b.title}"${b.author?' karya '+b.author:''}. Cari SATU sudut paling menarik untuk video pendek (Reels/Shorts) yang tetap setia pada isi buku dan aman untuk platform (topik intim dibahas edukatif). Jawab HANYA JSON:
{"topik":"judul topik video, maks 12 kata, bahasa Indonesia","pesan":"sudut pandang atau insight utama, 1 kalimat","target":"target penonton singkat","fakta":["3-5 poin kunci dari buku, kata-kata sendiri, masing-masing 1 kalimat"]}

<<<
${String(b.excerpt).slice(0,15000)}
>>>`;
  const j=await aiAny(ask);if(!j||!j.topik)throw new Error('AI tidak memberi topik. Coba lagi.');
  $('#sp_topik').value=j.topik;if(j.pesan)$('#sp_pesan').value=j.pesan;if(j.target)$('#sp_target').value=j.target;if(Array.isArray(j.fakta))$('#sp_fakta').value=j.fakta.map(x=>'- '+x).join('\n');
  persist();autoFill();bkInfo('Topik, pesan, target, dan fakta diisi dari buku. Lanjutkan ke Naskah.')}
 catch(e){bkInfo(e.message);toast(e.message)}finally{btn.disabled=false}}

/* ---------- AI, phone, result ---------- */
let RES=ST().res||null;
const mmss=t=>{t=Math.max(0,Math.round(+t||0));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
function phone(){const j=RES;const box=$('#spScreen');if(!box)return;if(!j){box.innerHTML=`<div class="sp-empty">Pratinjau 9:16 terisi setelah naskah dibuat.</div>`;return}
 const used=(j.hooks||[]).find(h=>h.used)||(j.hooks||[])[0]||{};const chips=[j.choices&&j.choices.anim,j.choices&&j.choices.suara,j.duration?j.duration+' dtk':''].filter(Boolean);
 box.innerHTML=`<div>${chips.map(c=>`<span class="sp-chip">${esc(c)}</span>`).join('')}</div><div class="sp-hook">${esc(used.text||j.title||'')}</div>`+(j.scenes||[]).map(s=>`<div class="sp-sc"><b>${s.stage?esc(s.stage)+' · ':''}${esc(s.start)}–${esc(s.end)} dtk</b> · ${esc(s.onscreen_text||'')}<br>${esc(s.voiceover||'')}${s.result?'<br><b>'+esc(s.result)+'</b>':''}</div>`).join('')}
function result(){const box=$('#spRes');if(!box)return;const j=RES;if(!j){box.innerHTML=`<div class="sp-empty">Langkah 2: tekan <b>Buat naskah</b> di panel kanan. Penulis AI yang Anda pilih menulis naskah lengkap: adegan, narasi, prompt visual, dan teks publikasi.</div>`;return}
 const c=j.choices||{},p=j.publish||{},sc=j.scores||{},evo=(j.scenes||[]).some(s=>s.stage);
 box.innerHTML=`<div class="card"><div class="ch"><h3>${esc(j.title||'Naskah')}</h3><span class="badge mute">${esc(j.duration||'')} dtk · ${(j.scenes||[]).length} adegan</span></div>
  <p class="hint">${esc(j.angle||'')}${j.target?' · '+esc(j.target):''}</p>
  <table class="yttab"><tr><td>Animasi</td><td>${esc(c.anim||'')}</td></tr><tr><td>Suara</td><td>${esc(c.suara||'')}</td></tr><tr><td>Teks</td><td>${esc(c.teks||'')}</td></tr><tr><td>Hook</td><td>${esc(c.hook||'')}</td></tr><tr><td>Tone</td><td>${esc(c.tone||'')}</td></tr><tr><td>Musik</td><td>${esc((j.music&&j.music.mood)||'')}${j.music&&j.music.bpm?` · ${esc(j.music.bpm)} BPM`:''}</td></tr></table>
  ${c.alasan?`<p class="hint">${esc(c.alasan)}</p>`:''}
  <div class="btns"><button class="btn" data-spcopy="json">Salin JSON</button></div></div>
  <div class="card"><h3>3 opsi hook</h3><ul class="ytlist">${(j.hooks||[]).map(h=>`<li class="${h.used?'ok':''}"><b>${esc(h.type||'')}</b> ${esc(h.text||'')}<br><small class="hint">${esc(h.visual||'')}</small></li>`).join('')}</ul></div>
  <div class="card"><h3>${evo?'Naskah per tahap':'Naskah per adegan'}</h3><table class="yttab"><tr><th>Waktu</th>${evo?'<th>Tahap</th>':''}<th>Narasi</th><th>Teks layar</th><th>Visual</th></tr>${(j.scenes||[]).map(s=>`<tr><td>${mmss(s.start)}–${mmss(s.end)}</td>${evo?`<td><b>${esc(s.stage||'')}</b><br><small class="hint">${esc(s.problem||'')} → ${esc(s.solution||'')}</small></td>`:''}<td>${esc(s.voiceover||'')}</td><td>${esc(s.onscreen_text||'')}</td><td><small>${esc(s.animation||'')}${s.transition?' · '+esc(s.transition):''}${s.sfx?' · SFX '+esc(s.sfx):''}</small></td></tr>`).join('')}</table></div>
  <div class="card"><div class="ch"><h3>Narasi bersih</h3><button class="btn sm" data-spcopy="narr">Salin</button></div><p>${esc(j.narration||'')}</p></div>
  <div class="card"><h3>Publikasi</h3><ul class="ytlist">${(p.titles||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p>${esc(p.caption_short||'')}</p><p class="hint">${esc(p.caption_long||'')}</p><p>${esc((p.hashtags||[]).join(' '))}</p>${p.cover?`<p class="hint">Teks cover: <b>${esc(p.cover)}</b></p>`:''}<div class="btns"><button class="btn sm" data-spcopy="pub">Salin teks publikasi</button></div></div>
  <div class="card"><h3>Skor potensi viral</h3><p>Hook <b>${esc(sc.hook||'-')}</b>/10 · Retensi <b>${esc(sc.retensi||'-')}</b>/10 · Share <b>${esc(sc.share||'-')}</b>/10</p><ul class="ytlist">${(sc.perbaikan||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}
/* engines: app AI (Gemini locally / Claude in the artifact), ChatGPT via OpenAI API, ChatGPT manual (copy and paste, no key) */
const appAI=()=>{try{const p={gemini:'Gemini',deepseek:'DeepSeek',groq:'Groq',openrouter:'OpenRouter',ollama:'Ollama',claude:'Claude'}[S.CS.ai];return p||'AI'}catch(e){return 'AI'}};
const ENG=()=>{const st=ST();if(!IN_ART&&!st.dsInit&&S.CS&&S.CS.ai==='deepseek'){st.eng='app';st.dsInit=1;try{set('eng','app');set('dsInit',1)}catch(e){}}const e=st.eng;if(!e||e==='openai')return IN_ART?'app':(S.aiOK&&S.aiOK()?'app':'ollama');return e};
/* Pasted ChatGPT replies often arrive as markdown text, not code: lines end in "\" (hard breaks), indentation becomes
   &#x20;, and characters such as [ ] _ * are backslash-escaped. Undo that in stages, trying the gentlest first. */
function unMd(t){return String(t).replace(/\r\n?/g,'\n').replace(/[\u00a0\u2007\u202f\u200b\ufeff]/g,' ')
 .replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d))
 .replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')
 .replace(/\\[ \t]*\n/g,'\n').replace(/\\[ \t]*$/,'').replace(/\\([\[\]_*#{}()+\-.!`>|~<=])/g,'$1')}
function cut(t){const f=t.match(/```(?:json|JSON)?[ \t]*\n?([\s\S]*?)```/);if(f&&f[1].includes('{'))t=f[1];const a=t.indexOf('{'),b=t.lastIndexOf('}');return a<0||b<a?'':t.slice(a,b+1)}
function parseJ(t){t=String(t||'').trim();const raw=cut(t);if(!raw&&!cut(unMd(t)))throw new Error('Tidak ada JSON di jawaban. Pastikan menyalin seluruh balasan ChatGPT.');
 const tries=[x=>x,unMd,x=>unMd(x).replace(/\s*\n\s*/g,' ').replace(/,\s*([}\]])/g,'$1'),x=>unMd(x).replace(/\s*\n\s*/g,' ').replace(/,\s*([}\]])/g,'$1').replace(/[\u201c\u201d\u201e\u201f]/g,'"').replace(/[\u2018\u2019]/g,"'")];
 let first;for(const f of tries){const c=cut(f(t));if(!c)continue;try{return JSON.parse(c)}catch(e){first=first||e}}
 throw new Error('JSON dari ChatGPT tidak bisa dibaca ('+(first&&first.message||'format rusak')+'). Di ChatGPT, salin dengan tombol "Copy" di pojok blok kode JSON, bukan tombol salin di bawah balasan.')}
function useResult(j,src){if(!j||!Array.isArray(j.scenes)||!j.scenes.length)throw new Error('Jawaban tidak berisi adegan (scenes). Coba lagi.');RES=j;set('res',j);phone();result();renderVeo();renderCodes();steps();
 $('#spInfo').textContent=`Naskah jadi${src?' dari '+src:''}: ${j.scenes.length} adegan${j.duration?', '+j.duration+' detik':''}.`;S.go('spsnaskah')}
function engUI(){const e=ENG();setTimeout(steps,0);$$('[data-speng]').forEach(x=>x.hidden=x.dataset.speng!==e);if(e==='ollama'&&!engUI._ol){engUI._ol=1;olCheck().then(()=>{if(IN_ART)return;fetch(OLBASE().replace(/\/ollama$/,'')+'/pull/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.running)olWatch($('#spOlProg')).catch(x=>olInfo(x.message))}).catch(()=>{})})}if(e!=='ollama')engUI._ol=0;const b=$('#spGen');if(b)b.hidden=e==='manual';
 const sel=$('#spEng');if(sel)sel.value=e;}
async function gen(){const b=$('#spGen');if(!String(v('topik')).trim()&&!bookOn()){toast('Ketik topik atau pilih buku dulu di Topik & pilihan.');S.go('spsatur');return}const eng=ENG();
 if(eng==='app'&&!S.aiOK())throw new Error(IN_ART?'AI belum tersedia di halaman ini.':'Aktifkan AI dulu di Clipper › Setelan › AI.');
 b.disabled=true;const t=b.textContent;b.textContent='Menulis naskah…';$('#spInfo').textContent=eng==='ollama'?'AI offline sedang menulis di Mac ini, biasanya 1–4 menit.':'Biasanya 20–60 detik.';
 try{if(eng==='ollama')useResult(await olJSON(apiPrompt()),'AI offline ('+OLM()+')');else useResult(await S.aiJSON(apiPrompt()))}
 catch(e){toast(e.message);$('#spInfo').textContent=e.message}finally{b.disabled=false;b.textContent=t}}
async function manualOpen(){if(!String(v('topik')).trim()&&!bookOn()){toast('Ketik topik atau pilih buku dulu di Topik & pilihan.');S.go('spsatur');return}const p=apiPrompt().replace('Balas HANYA satu objek JSON valid (tanpa markdown) dengan bentuk:','Balas HANYA dengan satu blok kode ```json berisi satu objek JSON valid, tanpa teks lain di luar blok kode, dengan bentuk:');$('#spInfo').textContent=await gptSend(p,$('#spGptBox'))+' Setelah dijawab, salin balasannya lalu tempel di bawah.'}
function manualUse(){try{useResult(parseJ($('#spPaste').value),'ChatGPT');$('#spPaste').value=''}catch(e){toast(e.message);$('#spInfo').textContent=e.message}}
async function aiFill(){const b=$('#spAiFill');if(!String(v('topik')).trim()){why('Ketik topik dulu.');return}b.disabled=true;why('Meminta AI memilih pengaturan terbaik…');
 try{const choices=OPTS.filter(f=>!f.noAuto).map(f=>`"${f.id}": salah satu dari ${JSON.stringify(f.o)}`).join(',\n');
  const j=await aiAny(`Topik video pendek (Shorts/Reels): "${String(v('topik')).trim()}". Pilih pengaturan yang paling berpotensi viral. Jawab HANYA JSON:\n{${choices},\n"durasi": angka detik 15-90,\n"target": "target penonton singkat",\n"pesan": "sudut pandang paling menarik dalam 1 kalimat",\n"alasan": "1 kalimat"}`);
  OPTS.forEach(f=>{if(j[f.id]&&f.o.includes(j[f.id]))$('#sp_'+f.id).value=j[f.id]});['durasi','target','pesan'].forEach(k=>{if(j[k]!=null)$('#sp_'+k).value=j[k]});why(j.alasan?'AI: '+j.alasan:'Pengaturan terisi oleh AI.');persist();build()}
 catch(e){why(e.message)}finally{b.disabled=false}}
function toCreate(){const j=RES;if(!j)return;S.applyScript({scenes:j.scenes.map(s=>({head:String(s.onscreen_text||'').slice(0,80),narr:String(s.voiceover||'').replace(/\[jeda\]/gi,'').replace(/\[CEK FAKTA\]/gi,'').trim()})),caption:[(j.publish||{}).caption_short,((j.publish||{}).hashtags||[]).join(' ')].filter(Boolean).join('\n\n')});
 if(j.title){S.P.title=j.title;try{S.changed(false)}catch(e){}}S.go('skrip');toast('Naskah jadi scene di Buat video. Buat suara di Audio, lalu render.')}
function copyWhat(k){const j=RES;if(!j)return;const p=j.publish||{};S.copyText(k==='json'?JSON.stringify(j,null,1):k==='narr'?(j.narration||''):[(p.titles||[])[0],p.caption_short,p.caption_long,(p.hashtags||[]).join(' ')].filter(Boolean).join('\n\n'))}

/* ---------- Veo ---------- */
const VEO=()=>ST().veoModel||'veo-3.1-generate-preview';
function renderVeo(){const box=$('#spScenes');if(!box)return;const j=RES;clipEngUI();if(!j){box.innerHTML='<p class="hint">Klip muncul setelah naskah dibuat.</p>';return}if(CLIPENG()==='s2v'){renderS2V();return}const st=j.choices&&j.choices.anim||'';
 box.innerHTML=(j.scenes||[]).map((s,i)=>`<div class="sp-veo"><b>Adegan ${i+1} · ${esc(s.start)}–${esc(s.end)} dtk</b><textarea rows="3" id="spVp${i}">${esc((s.visual_prompt_en||'')+(st?`. Style: ${st}.`:'')+' Vertical 9:16 short-form video, no on-screen text.')}</textarea><div class="btns"><button class="btn sm primary" data-veo="${i}">Buat klip 8 detik</button></div><p class="hint" id="spVs${i}"></p><div id="spVv${i}"></div></div>`).join('')}
const BLOBS={};
async function veo(i,b){const say=m=>{const e=$('#spVs'+i);if(e)e.textContent=m};if(IN_ART){say('Veo hanya bisa dari versi lokal (halaman di Claude tidak bisa menghubungi Google).');return}
 const key=(S.CS.keys.gemini||'').trim(),model=VEO();if(!key){say('Isi API key Gemini di Clipper › Setelan › AI.');return}
 b.disabled=true;say('Mengirim ke Veo…');const base='https://generativelanguage.googleapis.com/v1beta';
 try{const r=await fetch(`${base}/models/${encodeURIComponent(model)}:predictLongRunning`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({instances:[{prompt:$('#spVp'+i).value}],parameters:{aspectRatio:'9:16'}})});
  let op=await r.json();if(r.status===429)throw new Error('Kuota Veo habis atau tidak tersedia di paket gratis Gemini. Veo butuh billing aktif di Google AI Studio.');if(!r.ok)throw new Error('Veo: '+((op.error&&op.error.message)||r.status));
  const t0=Date.now();while(!op.done){say(`Merender… ${Math.round((Date.now()-t0)/1000)} detik (biasanya 1–4 menit)`);await new Promise(res=>setTimeout(res,10000));const p=await fetch(`${base}/${op.name}`,{headers:{'x-goog-api-key':key}});op=await p.json();if(!p.ok)throw new Error('Veo: '+((op.error&&op.error.message)||p.status))}
  if(op.error)throw new Error('Veo: '+op.error.message);const uri=op.response&&op.response.generateVideoResponse&&op.response.generateVideoResponse.generatedSamples&&op.response.generateVideoResponse.generatedSamples[0]&&op.response.generateVideoResponse.generatedSamples[0].video&&op.response.generateVideoResponse.generatedSamples[0].video.uri;
  if(!uri)throw new Error('Veo tidak mengembalikan video (mungkin diblokir filter konten).');say('Mengunduh klip…');
  const vr=await fetch(uri,{headers:{'x-goog-api-key':key}});if(!vr.ok)throw new Error('Klip tidak bisa diunduh ('+vr.status+').');const blob=await vr.blob();BLOBS[i]=blob;const url=URL.createObjectURL(blob);
  $('#spVv'+i).innerHTML=`<video controls playsinline src="${url}"></video><div class="btns"><button class="btn sm" data-veosave="${i}">Simpan MP4</button><button class="btn sm primary" data-veouse="${i}">Pasang ke scene ${+i+1} di Buat video</button></div>`;say('Selesai.')}
 catch(e){say(e.message)}finally{b.disabled=false}}
async function veoUse(i){const blob=BLOBS[i];const s=S.P.scenes[i];if(!blob)return;if(!s){toast(`Scene ${+i+1} belum ada di Buat video. Kirim naskahnya dulu.`);return}await S.setSceneVid(s,blob);await S.mPut(`vid:${s.id}`,blob);try{S.changed(false)}catch(e){}S.req();toast(`Klip dipasang di scene ${+i+1}.`)}

/* ---------- offline AI: Ollama on this Mac, reached through studio-bridge.py (/ollama → http://127.0.0.1:11434) ---------- */
const OLBASE=()=>{if(/^https?:$/.test(location.protocol)&&/^(127\.0\.0\.1|localhost)$/.test(location.hostname))return location.origin+'/ollama';const e=(S.CS.local&&S.CS.local.edge)||'';try{return new URL(e).origin+'/ollama'}catch(x){return'http://127.0.0.1:8765/ollama'}};
let OLINST=null;const OLM=()=>{const set=(ST().olModel||'').trim();if(set)return set;if(OLINST&&OLINST.length&&!OLINST.includes('qwen2.5-coder:7b')){const rk=n=>/^gemma4:12b/i.test(n)?0:/^gemma4/i.test(n)?1:/coder/i.test(n)?2:/cloud|remote/i.test(n)?9:5;return [...OLINST].sort((a,b)=>rk(a)-rk(b))[0]}return 'qwen2.5-coder:7b'};
const olInfo=t=>{const e=$('#spOlInfo');if(e)e.textContent=t||''};
async function olFetch(path,opt){let r;try{r=await fetch(OLBASE()+path,opt)}catch(e){throw new Error('Bridge lokal tidak jalan. Klik dua kali "Buka Studio Shorts.command".')}
 if(r.status===502)throw new Error('Ollama belum jalan. Buka aplikasi Ollama (pasang dulu dari ollama.com kalau belum ada), lalu coba lagi.');if(r.status===404&&/^\/(ollama\/)?$/.test(path))throw new Error('Bridge versi lama: tutup jendela Terminal Studio Shorts lalu buka lagi Buka Studio Shorts.command.');return r}
async function olCheck(){if(IN_ART){olInfo('Hanya bisa dari versi lokal.');return null}try{const r=await olFetch('/api/tags',{cache:'no-store'});if(r.status===404)throw new Error('Bridge versi lama: tutup jendela Terminal Studio Shorts lalu buka lagi Buka Studio Shorts.command.');const d=await r.json();const all=d.models||[];const ms=all.filter(m=>!m.remote_host).map(m=>m.name).concat(all.filter(m=>m.remote_host).map(m=>m.name));OLINST=ms;
  const sel=$('#spOlSel');if(sel){const cur=OLM();sel.innerHTML=(ms.length?ms:[]).map(m=>`<option${m===cur?' selected':''}>${esc(m)}</option>`).join('')+(ms.includes(cur)?'':`<option value="${esc(cur)}" selected>${esc(cur)} (belum diunduh)</option>`)}
  olInfo(ms.length?`Ollama jalan. ${ms.length} model terpasang${ms.includes(OLM())?'; model terpilih siap dipakai.':'; model terpilih belum diunduh, tekan Unduh model.'}`:'Ollama jalan, tapi belum ada model. Tekan Unduh model.');return ms}
 catch(e){olInfo(e.message);return null}}
/* the bridge downloads in the background (keeps going if this page is closed); older bridges fall back to streaming here */
async function olPull(b){const m=OLM();const pr=$('#spOlProg');const root=OLBASE().replace(/\/ollama$/,'');b.disabled=true;
 try{let r;try{r=await fetch(root+'/pull/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:m})})}catch(e){throw new Error('Bridge lokal tidak jalan. Klik dua kali "Buka Studio Shorts.command".')}
  if(r.status===404)return await olPullStream(m,pr);await olWatch(pr)}
 catch(e){olInfo(e.message);toast(e.message)}finally{b.disabled=false}}
async function olWatch(pr){const root=OLBASE().replace(/\/ollama$/,'');for(;;){let d;try{d=await fetch(root+'/pull/status',{cache:'no-store'}).then(r=>r.json())}catch(e){olInfo('Bridge terputus; unduhan lanjut saat bridge jalan lagi.');return}
  if(!d||!d.model)return;const p=d.total?d.completed/d.total:0;if(pr)pr.style.width=(p*100).toFixed(1)+'%';
  if(d.error)throw new Error(/not found|manifest/i.test(d.error)?`Model "${d.model}" tidak ada di Ollama. Periksa namanya di ollama.com/library.`:'Ollama: '+d.error);
  if(d.done){if(pr)pr.style.width='0';olInfo(`${d.model} siap dipakai.`);await olCheck();return}
  olInfo(d.total?`Mengunduh ${d.model}: ${(p*100).toFixed(1)}% dari ${(d.total/1e9).toFixed(1)} GB. Unduhan tetap jalan walau halaman ini ditutup.`:`${d.model}: ${d.status}`);await new Promise(z=>setTimeout(z,1500))}}
async function olPullStream(m,pr){olInfo(`Mengunduh ${m}… (sekali saja, beberapa GB)`);
 try{const r=await olFetch('/api/pull',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:m,name:m,stream:true})});if(!r.ok)throw new Error('Unduh gagal ('+r.status+').');
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',last='';for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let k;while((k=buf.indexOf('\n'))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(!line)continue;let j;try{j=JSON.parse(line)}catch(e){continue}
    if(j.error)throw new Error(/not found|manifest/i.test(j.error)?`Model "${m}" tidak ada di Ollama. Periksa namanya di ollama.com/library.`:'Ollama: '+j.error);if(j.total&&j.completed!=null){const p=j.completed/j.total;if(pr)pr.style.width=(p*100).toFixed(1)+'%';olInfo(`Mengunduh ${m}: ${Math.round(p*100)}% dari ${(j.total/1e9).toFixed(1)} GB`)}else if(j.status&&j.status!==last){last=j.status;olInfo(`${m}: ${j.status}`)}}}
  olInfo(`${m} siap dipakai.`);await olCheck()}finally{if(pr)pr.style.width='0'}}
async function olJSON(prompt){if(IN_ART)throw new Error('AI offline hanya bisa dari versi lokal.');const m=OLM();let think=true;
 for(let att=0;att<2;att++){const body={model:m,stream:false,format:'json',options:{temperature:.5,num_ctx:8192},messages:[{role:'system',content:'Kamu asisten yang selalu membalas dengan SATU objek JSON valid saja, tanpa teks lain.'},{role:'user',content:prompt}]};if(think)body.think=false;
 const r=await olFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok){if(think&&/think/i.test(d.error||'')){think=false;continue}if(/not found/i.test(d.error||''))throw new Error(`Model "${m}" belum diunduh. Buka Naskah › AI offline, lalu tekan Unduh model.`);if(/unauthorized|sign ?in/i.test(d.error||''))throw new Error('Model cloud Ollama butuh login: jalankan "ollama signin" di Terminal.');throw new Error('Ollama: '+(d.error||r.status))}
 const t=d.message&&d.message.content;if(!t)throw new Error('Ollama tidak memberi jawaban.');return parseJ(t)}throw new Error('Ollama tidak memberi jawaban.')}

/* ---------- send a prompt to ChatGPT: copy it first (the page must still have focus), then open ChatGPT; the prompt is also
   shown in a box with its own copy button, because the clipboard or the ?q= prefill can fail ---------- */
function legacyCopy(t){try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
async function copyQuiet(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return legacyCopy(t)}}
const GPT_MAX=7000;
async function gptSend(prompt,box){const copied=await copyQuiet(prompt);const q=encodeURIComponent(prompt),fits=q.length<GPT_MAX,url=fits?'https://chatgpt.com/?q='+q:'https://chatgpt.com/';
 let w=null;try{w=window.open(url,'_blank');if(w)try{w.opener=null}catch(e){}}catch(e){}
 if(box){box.hidden=false;box.innerHTML=`<label>Prompt untuk ChatGPT <span class="hint">${(prompt.length/1000).toFixed(1)} ribu karakter</span><textarea rows="4" readonly class="sp-gptp">${esc(prompt)}</textarea></label><div class="btns"><button class="btn sm" type="button" data-gptcopy>Salin prompt</button><a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">Buka ChatGPT</a></div>`;box._p=prompt}
 const how=fits?(w?'ChatGPT dibuka dengan prompt terisi.':'Jendela ChatGPT diblokir browser: tekan Buka ChatGPT.'):(w?'ChatGPT dibuka. Prompt terlalu panjang untuk diisi otomatis: klik kotak chat lalu tempel (Cmd+V).':'Tekan Buka ChatGPT, lalu tempel prompt (Cmd+V).');
 return `${how} ${copied?'Prompt sudah disalin.':'Salin otomatis gagal: tekan Salin prompt atau blok teks di kotak prompt.'}`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-gptcopy]');if(!b)return;const box=b.closest('[data-gptbox]');const p=box&&box._p;if(!p)return;const ok=await copyQuiet(p);if(!ok){const ta=box.querySelector('textarea');ta.focus();ta.select()}toast(ok?'Prompt disalin. Tempel di ChatGPT.':'Teks sudah diblok: tekan Cmd+C.')});

/* ---------- Wan2.2-S2V-14B (Apache-2.0, huggingface.co/Wan-AI/Wan2.2-S2V-14B): one photo + the scene's narration → a talking,
   moving clip. The 14B model needs an 80 GB GPU, so it runs on fal.ai (queue API, paid per video second). ---------- */
const CLIPENG=()=>ST().clipEng||'veo';
const FALK=()=>{try{return(localStorage.getItem('studioShorts.fal')||'').trim()}catch(e){return''}};
const S2VM=()=>ST().s2vModel||'fal-ai/wan/v2.2-14b/speech-to-video';
const S2VRATE={'480p':.10,'580p':.15,'720p':.20};
const PHOTOS={};
const mainPhoto=()=>{try{return localStorage.getItem('studioShorts.sps.photo')||''}catch(e){return''}};
function clipEngUI(){const e=CLIPENG();$$('[data-clip]').forEach(x=>x.hidden=x.dataset.clip!==e);const sel=$('#spClipEng');if(sel&&sel.value!==e)sel.value=e;const k=$('#spFalKey');if(k&&!k.value)k.placeholder=FALK()?'Tersimpan (••••'+FALK().slice(-4)+')':'Tempel key dari fal.ai/dashboard/keys';
 const pv=$('#spS2vPhotoPrev');if(pv){const m=mainPhoto();pv.innerHTML=m?`<img src="${m}" alt="Foto utama" class="sp-ph"><button class="btn sm" id="spS2vPhotoDel" type="button">Hapus foto</button>`:''}s2vEst()}
function s2vEst(){const e=$('#spS2vEst');if(!e||!RES)return;const res=ST().s2vRes||'480p',sec=RES.scenes.reduce((a,x)=>a+Math.min(7.5,Math.max(2.5,(+x.end||0)-(+x.start||0))),0);
 e.textContent=`Perkiraan biaya fal.ai untuk ${RES.scenes.length} scene: sekitar US$${(sec*S2VRATE[res]).toFixed(2)} (${res}, US$${S2VRATE[res].toFixed(2)}/detik). Satu klip maksimal 7,5 detik.`}
function renderS2V(){const box=$('#spScenes'),j=RES;const sc=i=>sameAsRes()?S.P.scenes[i]:null;
 box.innerHTML=j.scenes.map((x,i)=>{const s=sc(i),R=s?S.rt(s):null,el=R&&R.el&&R.el.text===s.narr?R.el:null,img=PHOTOS[i]?'foto scene ini':R&&R.img?'gambar scene':mainPhoto()?'foto utama':'';
  return `<div class="sp-veo"><b>Adegan ${i+1} · ${esc(x.start)}–${esc(x.end)} dtk</b><small class="hint">${esc(clean(x.voiceover).slice(0,90))}</small>
  <p class="hint">Suara: ${el?`siap (${el.buf.duration.toFixed(1)} dtk${el.buf.duration>7.5?', klip memakai 7,5 detik pertama':''})`:'dibuat otomatis saat klip dibuat'} · Foto: ${img||'<b>belum ada</b> (pilih foto utama atau foto scene)'}</p>
  <textarea rows="2" id="spSp${i}">${esc(s2vPrompt(i))}</textarea>
  <div class="btns"><label class="btn sm">Foto scene ini<input type="file" accept="image/*" data-s2vph="${i}" hidden></label><button class="btn sm primary" data-s2v="${i}">Buat klip S2V</button></div><p class="hint" id="spVs${i}"></p><div id="spVv${i}"></div></div>`}).join('')}
function s2vPrompt(i){const x=RES.scenes[i]||{},c=RES.choices||{};return `${x.visual_prompt_en||'A person speaking to the camera'}. The person speaks naturally to the camera, expressive face and hands, lips synced to the voice. ${c.anim?'Style: '+c.anim+'. ':''}Vertical 9:16, no on-screen text.`}
async function toJpeg(src,max){const im=await new Promise((res,rej)=>{if(src instanceof HTMLImageElement||src instanceof HTMLCanvasElement||(window.ImageBitmap&&src instanceof ImageBitmap)){res(src);return}const u=typeof src==='string'?src:URL.createObjectURL(src);const x=new Image();x.onload=()=>res(x);x.onerror=()=>rej(new Error('Foto tidak bisa dibaca.'));x.src=u});
 const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height,tall=(S.H||1920)>=(S.W||1080);const ar=tall?9/16:16/9;let sw=w0,sh=h0;if(w0/h0>ar)sw=h0*ar;else sh=w0/ar;const sc=Math.min(1,max/Math.max(sw,sh));
 const cv=document.createElement('canvas');cv.width=Math.round(sw*sc);cv.height=Math.round(sh*sc);cv.getContext('2d').drawImage(im,(w0-sw)/2,(h0-sh)/2,sw,sh,0,0,cv.width,cv.height);return new Promise(r=>cv.toBlob(r,'image/jpeg',.9))}
const b64=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(blob)});
async function falUp(blob,name,key){try{const r=await fetch('https://rest.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Key '+key},body:JSON.stringify({content_type:blob.type||'application/octet-stream',file_name:name})});
  if(r.ok){const d=await r.json();if(d.upload_url&&d.file_url){const u=await fetch(d.upload_url,{method:'PUT',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});if(u.ok)return d.file_url}}}catch(e){}
 return b64(blob)}
async function falRun(input,key,say,sig){let r;try{r=await fetch(`https://queue.fal.run/${S2VM()}`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Key '+key},body:JSON.stringify(input)})}catch(e){throw new Error('Tidak bisa menghubungi fal.ai. Periksa internet.')}
 const d=await r.json().catch(()=>({}));const msg=d.detail?(typeof d.detail==='string'?d.detail:JSON.stringify(d.detail).slice(0,200)):(d.message||'');
 if(r.status===401||r.status===403)throw new Error(/balance|credit|locked|billing/i.test(msg)?'Saldo fal.ai habis. Isi kredit di fal.ai/dashboard/billing.':'Key fal.ai ditolak. Periksa key di fal.ai/dashboard/keys.');
 if(r.status===402)throw new Error('Saldo fal.ai habis. Isi kredit di fal.ai/dashboard/billing.');if(!r.ok)throw new Error('fal.ai: '+(msg||r.status));
 const st=d.status_url||`https://queue.fal.run/${S2VM()}/requests/${d.request_id}/status`,rs=d.response_url||`https://queue.fal.run/${S2VM()}/requests/${d.request_id}`;const t0=Date.now();
 for(;;){if(sig&&sig.aborted)throw new Error('Dibatalkan.');await new Promise(z=>setTimeout(z,4000));const q=await fetch(st,{headers:{Authorization:'Key '+key}});const qs=await q.json().catch(()=>({}));
  const sec=Math.round((Date.now()-t0)/1000);if(qs.status==='COMPLETED')break;if(qs.status==='IN_QUEUE')say(`Menunggu antrean fal.ai${qs.queue_position!=null?` (posisi ${qs.queue_position})`:''}… ${sec} dtk`);else if(qs.status==='IN_PROGRESS')say(`Wan 2.2 S2V merender… ${sec} dtk (biasanya 2–6 menit)`);else if(!q.ok)throw new Error('fal.ai: status '+q.status);
  if(Date.now()-t0>20*60*1000)throw new Error('Terlalu lama (lebih dari 20 menit). Cek di fal.ai/dashboard/requests.')}
 const out=await fetch(rs,{headers:{Authorization:'Key '+key}});const o=await out.json().catch(()=>({}));if(!out.ok)throw new Error('fal.ai: '+((o.detail&&(o.detail.msg||o.detail[0]&&o.detail[0].msg))||JSON.stringify(o.detail||o).slice(0,200)));
 const url=o.video&&o.video.url;if(!url)throw new Error('fal.ai tidak mengembalikan video.');return url}
async function s2v(i,b){const say=m=>{const e=$('#spVs'+i);if(e)e.textContent=m};if(IN_ART){say('Wan 2.2 S2V hanya bisa dari versi lokal.');return}const key=FALK();if(!key){say('Isi API key fal.ai dulu di atas.');return}
 b.disabled=true;try{await ensureScenes(RES);const sc=S.P.scenes[i];if(!sc)throw new Error('Scene belum ada di Buat video.');const R=S.rt(sc);
  let el=R.el&&R.el.text===sc.narr?R.el:null;if(!el){if(!S.canTTS())throw new Error('Suara narasi belum bisa dibuat: jalankan Buka Studio Shorts.command (Edge) dulu.');say('Membuat suara narasi…');el=await S.ttsAny(sc,i,true)}
  const src=PHOTOS[i]||R.img||mainPhoto();if(!src)throw new Error('Pilih foto utama (dipakai semua scene) atau foto untuk scene ini.');
  const dur=Math.min(7.5,el.buf.duration),nf=Math.max(40,Math.min(120,Math.round(dur*16/4)*4));say('Menyiapkan foto dan suara…');
  const jpg=await toJpeg(src,1280),wav=new Blob([S.bufWav(el.buf)],{type:'audio/wav'});say('Mengunggah ke fal.ai…');
  const [image_url,audio_url]=await Promise.all([falUp(jpg,`scene-${i+1}.jpg`,key),falUp(wav,`scene-${i+1}.wav`,key)]);
  const res=ST().s2vRes||'480p';say(`Mengirim ke Wan 2.2 S2V (${res}, ${(nf/16).toFixed(1)} dtk)…`);
  const url=await falRun({prompt:$('#spSp'+i).value.trim()||s2vPrompt(i),image_url,audio_url,resolution:res,num_frames:nf,frames_per_second:16},key,say);
  say('Mengunduh klip…');const vr=await fetch(url);if(!vr.ok)throw new Error('Klip tidak bisa diunduh ('+vr.status+').');const blob=await vr.blob();BLOBS[i]=blob;const u=URL.createObjectURL(blob);
  $('#spVv'+i).innerHTML=`<video controls playsinline src="${u}"></video><div class="btns"><button class="btn sm" data-veosave="${i}">Simpan MP4</button><button class="btn sm primary" data-veouse="${i}">Pasang ke scene ${+i+1} di Buat video</button></div>`;
  say(`Selesai (${(nf/16).toFixed(1)} detik, sekitar US$${(nf/16*S2VRATE[res]).toFixed(2)}).`)}
 catch(e){say(e.message)}finally{b.disabled=false}}
async function s2vAll(b){if(!RES)return;b.disabled=true;const JH=window.__job&&window.__job.start('Wan 2.2 S2V semua scene');try{for(let i=0;i<RES.scenes.length;i++){if(BLOBS[i])continue;const bt=document.querySelector(`[data-s2v="${i}"]`);if(!bt)continue;await s2v(i,bt);const t=($('#spVs'+i)||{}).textContent||'';if(/key|Saldo|ditolak|menghubungi|foto utama|Suara narasi belum/i.test(t))break;if(BLOBS[i])await veoUse(i)}}finally{b.disabled=false;if(JH)JH.end()}}

/* ---------- Scene kode: AI writes each scene's visual as Canvas 2D code; rendered to a clip, or exported to HyperFrames ---------- */
const KHELP=`var k=(function(){var clamp=function(x,a,b){return Math.max(a,Math.min(b,x))},lerp=function(a,b,x){return a+(b-a)*x},prog=function(t,a,b){return clamp((t-a)/((b-a)||1),0,1)};
var ease=function(x){x=clamp(x,0,1);return x*x*(3-2*x)},easeIn=function(x){x=clamp(x,0,1);return x*x*x},easeOut=function(x){x=clamp(x,0,1);return 1-Math.pow(1-x,3)},easeInOut=function(x){x=clamp(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
var rng=function(s){s=(Math.floor(s)>>>0)||1;return function(){s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
var hs=function(x,y){var s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
var noise=function(x,y){y=y||0;var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hs(xi,yi),hs(xi+1,yi),u),lerp(hs(xi,yi+1),hs(xi+1,yi+1),u),v)};
var text=function(ctx,s,x,y,size,color,o){o=o||{};ctx.save();ctx.font=(o.weight||800)+' '+size+'px '+(o.font||'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif');ctx.fillStyle=color||'#fff';ctx.textAlign=o.align||'center';ctx.textBaseline=o.baseline||'middle';
 if(o.maxW){var ws=String(s).split(/\\s+/),ln='',ls=[];for(var i=0;i<ws.length;i++){var tr=ln?ln+' '+ws[i]:ws[i];if(ctx.measureText(tr).width>o.maxW&&ln){ls.push(ln);ln=ws[i]}else ln=tr}if(ln)ls.push(ln);var lh=size*(o.lh||1.15),y0=y-(ls.length-1)*lh/2;for(var j=0;j<ls.length;j++)ctx.fillText(ls[j],x,y0+j*lh)}else ctx.fillText(String(s),x,y);ctx.restore()};
return {clamp:clamp,lerp:lerp,prog:prog,ease:ease,easeIn:easeIn,easeOut:easeOut,easeInOut:easeInOut,rng:rng,noise:noise,text:text,pal:{}}})();`;
const PALS={Edukatif:{bg:'#0d2b45',ink:'#ffffff',accent:'#ffd23f',hl:'#3ec5ff',soft:'#1d4e73'},Lucu:{bg:'#2b1055',ink:'#ffffff',accent:'#ff4fa3',hl:'#ffe156',soft:'#4b2a85'},Dramatis:{bg:'#120c0c',ink:'#f4ece6',accent:'#e5383b',hl:'#ffba08',soft:'#3a1f1f'},
 Misterius:{bg:'#070b16',ink:'#d8e2ff',accent:'#7b5cff',hl:'#39f3bb',soft:'#18213d'},Inspiratif:{bg:'#14213d',ink:'#ffffff',accent:'#fca311',hl:'#e5e5e5',soft:'#2a3b62'},'Kontroversial ringan':{bg:'#111111',ink:'#ffffff',accent:'#ff3d00',hl:'#ffd600',soft:'#2c2c2c'}};
const palOf=()=>PALS[(RES&&RES.choices&&RES.choices.tone)||v('tone')]||PALS.Edukatif;
const esH=s=>String(s).replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--');
function sandboxDoc(code,o){return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden;width:100%;height:100%}canvas{display:block;width:100%;height:100%}</style></head><body><canvas id="c"></canvas>
<script>window.onerror=function(m,s,l){parent.postMessage({kode:1,type:'err',msg:String(m),line:l},'*');return true};${esH(KHELP)}<\/script>
<script>${esH(code)}<\/script>
<script>(function(){var O=${JSON.stringify(o)};k.pal=O.pal;var cv=document.getElementById('c');cv.width=Math.round(O.W*O.scale);cv.height=Math.round(O.H*O.scale);var x=cv.getContext('2d'),R=Math.random;
if(typeof scene!=='function'){parent.postMessage({kode:1,type:'err',msg:'Fungsi scene(ctx, t, W, H, d, k) tidak ditemukan di kode.'},'*');return}
function draw(t){x.setTransform(O.scale,0,0,O.scale,0,0);x.globalAlpha=1;x.save();Math.random=k.rng(12345);try{scene(x,t,O.W,O.H,O.d,k)}catch(e){parent.postMessage({kode:1,type:'err',msg:String(e&&e.message||e),t:t},'*');throw e}finally{x.restore();Math.random=R}}
if(O.mode==='preview'){var t0=performance.now(),dead=false;var loop=function(){if(dead)return;try{draw(((performance.now()-t0)/1000)%O.d)}catch(e){dead=true;return}requestAnimationFrame(loop)};loop();parent.postMessage({kode:1,type:'ready'},'*')}
else{addEventListener('message',function(ev){var m=ev.data||{};if(m.cmd!=='frame')return;try{draw(m.t)}catch(e){return}createImageBitmap(cv).then(function(b){parent.postMessage({kode:1,type:'frame',id:m.id,bmp:b},'*',[b])})});parent.postMessage({kode:1,type:'ready'},'*')}})();<\/script></body></html>`}
const dims=()=>{const w=S.W||1080,h=S.H||1920;return{W:w-(w%2),H:h-(h%2)}};
async function codeClip(code,o){if(!S.canFast())throw new Error('Browser ini belum bisa merender klip (butuh WebCodecs). Pakai Chrome atau Edge terbaru.');await S.loadScript(S.LIB_MUX);const MX=window.Mp4Muxer;
 const {W,H}=dims(),fps=+S.P.fps||30,d=o.d;const vc=await S.pickVideoCodec(W,H,fps,8e6);if(!vc)throw new Error('Codec H.264 tidak tersedia di browser ini.');
 const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-scripts');fr.style.cssText='position:fixed;left:-10000px;top:0;width:8px;height:8px;opacity:0;pointer-events:none';
 const wait=new Map();let rd;const readyP=new Promise((r,j)=>rd={r,j});let err=null;
 const on=e=>{if(e.source!==fr.contentWindow)return;const m=e.data||{};if(!m.kode)return;if(m.type==='ready')rd.r();
  if(m.type==='err'){err=new Error(m.msg+(m.line?` (baris ${m.line})`:'')+(m.t!=null?` di detik ${(+m.t).toFixed(1)}`:''));rd.j(err);wait.forEach(w=>w.j(err));wait.clear()}
  if(m.type==='frame'){const w=wait.get(m.id);if(w){wait.delete(m.id);w.r(m.bmp)}}};
 const lim=(p,ms,msg)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error(msg)),ms))]);
 addEventListener('message',on);fr.srcdoc=sandboxDoc(code,{W,H,d,pal:o.pal||palOf(),scale:1,mode:'frames'});document.body.appendChild(fr);
 let ve=null;try{await lim(readyP,10000,'Kode scene tidak mau jalan.');
  const target=new MX.ArrayBufferTarget();const mux=new MX.Muxer({target,video:{codec:'avc',width:W,height:H,frameRate:fps},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let verr=null;ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>{verr=e}});ve.configure(vc);const n=Math.max(1,Math.ceil(d*fps));
  for(let i=0;i<n;i++){if(o.signal&&o.signal.aborted)throw new Error('Render dibatalkan.');if(verr)throw verr;if(err)throw err;
   const bmp=await lim(new Promise((r,j)=>{wait.set(i,{r,j});fr.contentWindow.postMessage({cmd:'frame',t:i/fps,id:i},'*')}),8000,`Kode scene macet di detik ${(i/fps).toFixed(1)}.`);
   const vf=new VideoFrame(bmp,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(vf,{keyFrame:i%(fps*2)===0});vf.close();bmp.close();
   while(ve.encodeQueueSize>6)await new Promise(r=>setTimeout(r,0));if(o.onP)o.onP((i+1)/n)}
  await ve.flush();ve.close();ve=null;mux.finalize();return new Blob([target.buffer],{type:'video/mp4'})}
 finally{removeEventListener('message',on);fr.remove();if(ve)try{ve.close()}catch(e){}}}
const hashStr=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
/* prompts */
const CODE_RULES=()=>{const {W,H}=dims();return `ATURAN KODE (wajib):
- Tulis SATU fungsi JavaScript: function scene(ctx, t, W, H, d, k) { ... } untuk Canvas 2D, ukuran W×H = ${W}×${H} (vertikal).
- t = detik sejak scene mulai (0 sampai d), d = durasi scene. Gambar SELURUH frame setiap dipanggil: isi latar penuh dulu.
- Murni fungsi waktu: hasil hanya bergantung pada t. Jangan pakai Math.random (pakai k.rng(seed)), Date, performance, setTimeout, requestAnimationFrame, fetch, DOM, gambar, atau font luar.
- Bantuan k: k.clamp, k.lerp, k.prog(t,a,b) (0..1 di antara detik a dan b), k.ease, k.easeIn, k.easeOut, k.easeInOut, k.rng(seed) (fungsi 0..1), k.noise(x,y), k.text(ctx,teks,x,y,ukuran,warna,{align,weight,maxW}), k.pal = {bg,ink,accent,hl,soft} — pakai palet ini supaya semua scene konsisten.
- Visual menceritakan isi narasi: objek, ikon, diagram, angka besar, perbandingan, perubahan bentuk. Selalu ada gerak (kamera pelan, partikel, morph) dan satu momen "aha" di tengah scene.
- Biarkan 30% bagian bawah cukup tenang untuk caption. Judul scene dan caption ditambahkan otomatis: jangan tulis narasi; teks di kode maksimal 1–3 kata atau angka.
- Maksimal sekitar 150 baris, tanpa loop tak terbatas.`};
const sceneBrief=(i,d)=>{const j=RES,s=j.scenes[i]||{};const dd=+d||Math.max(1,(+s.end||0)-(+s.start||0))||5;return `Scene ${i+1} dari ${j.scenes.length} (${dd.toFixed(1)} detik).${s.stage?` Tahap: ${s.stage}. Masalah: ${s.problem||''}. Solusi: ${s.solution||''}.`:''}
Narasi: "${clean(s.voiceover)}"
Teks layar: "${s.onscreen_text||''}"
Visual yang diinginkan: ${s.visual_prompt_en||''}${s.animation?`. Animasi: ${s.animation}`:''}`};
const videoBrief=()=>{const j=RES,c=j.choices||{};return `Video: "${j.title||v('topik')}". Gaya animasi: ${c.anim||v('anim')}. Tone: ${c.tone||v('tone')}. Palet k.pal: ${JSON.stringify(palOf())}.`};
const codePrompt=(i,d)=>`Kamu motion designer yang membuat animasi video pendek sebagai KODE Canvas 2D (tanpa gambar atau video AI).
${videoBrief()}
${sceneBrief(i,d)}

${CODE_RULES()}

Balas HANYA JSON: {"code":"function scene(ctx,t,W,H,d,k){...}","note":"1 kalimat: apa yang digambar"}`;
const editPrompt=(i,req,errMsg)=>`Kamu motion designer. Ini kode Canvas 2D untuk satu scene video pendek.
${videoBrief()}
${sceneBrief(i)}

KODE SEKARANG:
${RES.scenes[i].code||''}

${errMsg?`Kode ini ERROR: ${errMsg}. Perbaiki errornya${req?', lalu ':'.'}`:''}${req?`Ubah sesuai permintaan: "${req}". Pertahankan hal lain yang tidak diminta berubah.`:''}

${CODE_RULES()}

Balas HANYA JSON: {"code":"function scene(ctx,t,W,H,d,k){...}","note":"1 kalimat: apa yang berubah"}`;
/* manual ChatGPT: plain ```javascript blocks are far more reliable than code escaped inside JSON, and long replies are
   continued from the first missing scene */
const MAN_TAIL=(n,from)=>`Balas dengan TEPAT ${n} blok kode \`\`\`javascript, satu per scene, berurutan${from?` mulai scene ${from+1}`:''}. Baris pertama tiap blok: // SCENE nomor (mis. // SCENE ${from+1}). Isi blok hanya function scene(ctx, t, W, H, d, k) { ... } untuk scene itu. Tanpa JSON dan tanpa penjelasan panjang. Kalau balasan terlalu panjang, berhenti di akhir sebuah scene (jangan memotong di tengah fungsi).`;
const BATCH=3;const allPrompt=(from=0)=>{const to=Math.min(RES.scenes.length,from+BATCH);return `Kamu motion designer yang membuat animasi video pendek sebagai KODE Canvas 2D (tanpa gambar atau video AI).
${videoBrief()}

${RES.scenes.map((s,i)=>i>=from&&i<to?sceneBrief(i):'').filter(Boolean).join('\n\n')}

${CODE_RULES()}

${MAN_TAIL(to-from,from)}`};
/* pull every scene() function out of a reply: JSON in any shape, fenced code blocks, or bare text */
function grabFns(t){const out=[];const re=/function\s+scene\s*\(|(?:const|let|var)\s+scene\s*=/g;let m;
 while((m=re.exec(t))){const st=m.index;let i=t.indexOf('{',st);if(i<0)break;let d=0,q=null,end=-1;
  for(;i<t.length;i++){const ch=t[i],nx=t[i+1];if(q){if(ch==='\\'){i++;continue}if(ch===q)q=null;continue}
   if(ch==='/'&&nx==='/'){const e=t.indexOf('\n',i);i=e<0?t.length:e;continue}if(ch==='/'&&nx==='*'){const e=t.indexOf('*/',i+2);i=e<0?t.length:e+1;continue}
   if(ch==='"'||ch==="'"||ch==='`'){q=ch;continue}if(ch==='{')d++;else if(ch==='}'){d--;if(d===0){end=i+1;break}}}
  if(end<0)break;const back=t.slice(Math.max(0,st-240),st),lab=[...back.matchAll(/SCENE\s*#?\s*(\d+)/gi)].pop();
  out.push({idx:lab?+lab[1]-1:null,code:t.slice(st,end).replace(/;?\s*$/,'')});re.lastIndex=end}
 return out}
function extractCodes(text){text=String(text||'');let found=[];
 try{let j=null;const raw=(text.match(/```(?:json)?\s*\n([\s\S]*?)```/)||[])[1]||text;try{j=JSON.parse(raw.trim())}catch(e){j=parseJ(text)}const walk=(o,hint)=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach((x,i)=>typeof x==='string'&&/scene\s*\(|scene\s*=/.test(x)?found.push({idx:null,code:x}):walk(x));return}
   if(typeof o.code==='string'){const n=+(o.scene??o.index??o.no??o.nomor??hint);found.push({idx:Number.isFinite(n)&&n>0?n-1:null,code:o.code,note:o.note||''});return}
   Object.keys(o).forEach(k=>{const v=o[k];const n=(k.match(/(\d+)/)||[])[1];if(typeof v==='string'&&/function\s+scene/.test(v))found.push({idx:n?+n-1:null,code:v});else walk(v,n)})};walk(j)}catch(e){}
 if(!found.length){const fences=[...text.matchAll(/```[a-zA-Z]*\s*\n([\s\S]*?)```/g)].map(m=>m[1]);let src=fences.length?fences.join('\n\n'):text;if(!fences.length&&(/\\[ \t]*\n/.test(src)||/&#x?[0-9a-f]+;/i.test(src)))src=unMd(src);found=grabFns(src)}
 return found.filter(x=>/scene/.test(x.code||''))}
const normCode=c=>{c=String(c||'').trim().replace(/^```(?:js|javascript)?\s*/i,'').replace(/```$/,'').trim();if(!/scene/.test(c))throw new Error('Jawaban AI tidak berisi fungsi scene().');return c};
async function aiAny(prompt){const e=ENG();if(e==='ollama')return olJSON(prompt);if(e==='app'||S.aiOK())return S.aiJSON(prompt);return olJSON(prompt)}
const KENG=()=>ENG();
async function askJSON(prompt){const e=KENG();if(e==='ollama')return olJSON(prompt);if(e==='manual')throw new Error('manual');if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure()))throw new Error(IN_ART?'AI belum tersedia di halaman ini.':'Aktifkan AI dulu di Clipper › Setelan › AI.');return S.aiJSON(prompt)}
let KBUSY=false,MAN=null;
const kInfo=t=>{const e=$('#spKInfo');if(e)e.textContent=t||''};
const sceneDur=i=>{const s=RES.scenes[i]||{};let d=(+s.end||0)-(+s.start||0);try{if(sameAsRes()){S.buildTimeline();const g=S.segOf(i);if(g&&g.dur)d=g.dur}}catch(e){}return Math.max(1.5,d||5)};
async function manualAsk(prompt,target,label,from){if(target!=='all')prompt=prompt.replace(/Balas HANYA JSON:[\s\S]*$/,MAN_TAIL(1,target).replace(/TEPAT 1 blok kode/,'SATU blok kode'));MAN={target,from:from||0};
 const b=$('#spKMan');if(b)b.hidden=false;const l=$('#spKManFor');if(l)l.textContent=label;$('#spKMore').hidden=true;
 kInfo((await gptSend(prompt,$('#spKGpt')))+' Setelah ChatGPT selesai, salin balasannya (atau tiap blok kode), lalu tempel di kotak di bawah.')}
function manualCodeUse(){if(!MAN)return;try{const got=extractCodes($('#spKPaste').value);if(!got.length)throw new Error('Tidak ada fungsi scene() di balasan. Pastikan menyalin balasan ChatGPT sampai blok kodenya.');
  let filled=[];
  if(MAN.target==='all'){let next=MAN.from;got.forEach(x=>{let i=x.idx!=null&&x.idx>=0&&x.idx<RES.scenes.length?x.idx:next;if(i>=RES.scenes.length)return;try{RES.scenes[i].code=normCode(x.code);RES.scenes[i].note=x.note||'';delete RES.scenes[i].codeErr;filled.push(i);next=Math.max(next,i+1)}catch(e){}})}
  else{const i=MAN.target;RES.scenes[i].code=normCode(got[0].code);RES.scenes[i].note=got[0].note||'';delete RES.scenes[i].codeErr;filled.push(i)}
  set('res',RES);$('#spKPaste').value='';renderCodes();
  const miss=RES.scenes.map((x,i)=>i).filter(i=>!RES.scenes[i].code);
  if(MAN.target==='all'&&miss.length){const from=miss[0],to=Math.min(RES.scenes.length,from+BATCH);MAN={target:'all',from};$('#spKMan').hidden=false;$('#spKManFor').textContent=`scene ${from+1}–${to}`;const mb=$('#spKMore');mb.hidden=false;mb.textContent=`Prompt scene ${from+1}–${to}`;
   kInfo(`${filled.length} scene terisi (${filled.map(i=>i+1).join(', ')}). Tekan "Prompt scene ${from+1}–${to}" untuk lanjut ke scene berikutnya.`)}
  else{$('#spKMan').hidden=true;$('#spKMore').hidden=true;MAN=null;kInfo(`Kode dipasang untuk ${filled.length} scene; semua ${RES.scenes.length} scene sudah punya kode. Lihat pratinjaunya di tiap kartu.`)}}
 catch(e){toast(e.message);kInfo(e.message)}}
const HARD=/key|401|429|kuota|Aktifkan|tersedia|diunduh|Ollama belum|Bridge|hanya bisa/i;
const synErr=c=>{try{new Function(c+'\n;return typeof scene');return ''}catch(e){return e instanceof SyntaxError?e.message:''}};
/* one scene, up to three tries: a reply that is not JSON, has no scene(), or does not parse is asked again with the reason */
async function genOne(i,req,fix){const s=RES.scenes[i];let last='';
 for(let a=0;a<3;a++){try{let p=s.code&&(req||fix)?editPrompt(i,req,fix?s.codeErr:''):codePrompt(i,sceneDur(i));
   if(last)p+=`\n\nPERCOBAAN SEBELUMNYA GAGAL: ${last}\nUlangi dari awal. Balas HANYA satu objek JSON {"code":"...","note":"..."}; "code" berisi fungsi scene(...) yang lengkap dan valid.`;
   const j=await askJSON(p);const c=normCode(j&&j.code);const se=synErr(c);if(se)throw new Error('Kode tidak valid: '+se);
   s.code=c;s.note=(j&&j.note)||'';delete s.codeErr;set('res',RES);renderCodes();return}
  catch(e){last=e.message;if(HARD.test(last))throw e;if(a<2)kInfo(`Scene ${i+1}: ${last} Mencoba lagi (${a+2}/3)…`)}}
 throw new Error(last)}
const needCode=()=>RES?RES.scenes.map((_,i)=>i).filter(i=>!RES.scenes[i].code||RES.scenes[i].codeErr):[];
function kBtn(){const b=$('#spKAll'),r=$('#spKRedo');if(!b||!RES)return;const n=needCode().length,N=RES.scenes.length;b.textContent=n&&n<N?`Lengkapi kode yang belum ada (${n})`:'Buat kode semua scene';if(r)r.hidden=n===N}
async function codeGen(idx,req,fix,redo){if(!RES){toast('Buat naskah dulu.');S.go('spsnaskah');return}if(KBUSY)return;const all=idx==null;
 if(KENG()==='manual'){if(all){const n=RES.scenes.length;return manualAsk(allPrompt(0),'all',n>BATCH?`scene 1–${BATCH} (dari ${n})`:'semua scene',0)}const s=RES.scenes[idx];return manualAsk(s.code&&(req||fix)?editPrompt(idx,req,fix?s.codeErr:''):codePrompt(idx,sceneDur(idx)),idx,`scene ${idx+1}`)}
 const miss=needCode();const list=!all?[idx]:(redo||!miss.length?RES.scenes.map((_,i)=>i):miss);const who=KENG()==='ollama'?`AI offline (${OLM()})`:'AI';
 KBUSY=true;const JH=window.__job&&window.__job.start(all?'AI menulis kode semua scene':`AI menulis kode scene ${idx+1}`);let ok=0,stop='';const failed=[];
 try{for(const [n,i] of list.entries()){kInfo(`${who} menulis kode scene ${i+1}${all?` (${n+1} dari ${list.length})`:''}…${KENG()==='ollama'?' Biasanya 1–4 menit per scene.':''}`);
   try{await genOne(i,req,fix);ok++}catch(e){if(HARD.test(e.message)){stop=e.message;break}failed.push(i);kInfo(`Scene ${i+1} gagal: ${e.message}`)}}
  /* scenes whose preview throws get one repair round, so "all" ends with code that runs */
  if(all&&ok&&!stop){await S.sleep(2500);const errs=list.filter(i=>RES.scenes[i].code&&RES.scenes[i].codeErr);
   for(const [n,i] of errs.entries()){kInfo(`Memperbaiki error scene ${i+1} (${n+1} dari ${errs.length})…`);try{await genOne(i,null,true)}catch(e){if(HARD.test(e.message)){stop=e.message;break}}}}
  const left=needCode(),N=RES.scenes.length;
  if(stop)kInfo(`${stop}${ok?` (${ok} scene sudah dapat kode)`:''}`);
  else if(!all)kInfo(left.includes(idx)?`Scene ${idx+1} belum berhasil. Coba lagi atau tambahkan arahan.`:`Kode scene ${idx+1} dipasang. Pratinjau berjalan di kartunya.`);
  else kInfo(left.length?`${N-left.length} dari ${N} scene punya kode. Scene ${left.map(i=>i+1).join(', ')} belum berhasil; tekan "Lengkapi kode yang belum ada" untuk mencoba lagi.`:`Semua ${N} scene punya kode. Pratinjau berjalan di tiap kartu.`)}
 finally{KBUSY=false;if(JH)JH.end();kBtn()}}
function renderCodes(){const box=$('#spCodes');if(!box)return;setTimeout(kBtn);const j=RES;if(!j){box.innerHTML='<p class="hint">Buat naskah dulu.</p>';return}const {W,H}=dims();
 box.innerHTML=j.scenes.map((s,i)=>`<div class="sp-code" data-ci="${i}"><div class="sp-cprev">${s.code?'':'<span>Belum ada kode</span>'}</div><div class="sp-cbody"><b>Scene ${i+1}</b> <small class="hint">${esc(clean(s.voiceover).slice(0,70))}${clean(s.voiceover).length>70?'…':''}</small>
  ${s.note?`<p class="hint">${esc(s.note)}</p>`:''}<p class="sp-cerr"${s.codeErr?'':' hidden'}>${esc(s.codeErr||'')}</p>
  <input data-creq="${i}" placeholder="${s.code?'Ubah scene ini, mis. jadikan malam':'Arahan tambahan (opsional)'}"><div class="btns"><button class="btn sm primary" data-cgo="${i}">${s.code?'Ubah dengan AI':'Buat kode'}</button>${s.code?`<button class="btn sm" data-cfix="${i}"${s.codeErr?'':' hidden'}>Perbaiki error</button><button class="btn sm" data-cnew="${i}">Buat ulang</button><button class="btn sm" data-cdel="${i}">Hapus</button>`:''}</div>
  ${s.code?`<details><summary>Lihat / sunting kode</summary><textarea data-ccode="${i}" rows="8" spellcheck="false">${esc(s.code)}</textarea><div class="btns"><button class="btn sm" data-csave="${i}">Terapkan</button></div></details>`:''}</div></div>`).join('');
 j.scenes.forEach((s,i)=>{if(!s.code)return;const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.title='Pratinjau scene '+(i+1);f.dataset.ci=i;f.srcdoc=sandboxDoc(s.code,{W,H,d:sceneDur(i),pal:palOf(),scale:.25,mode:'preview'});box.querySelector(`.sp-code[data-ci="${i}"] .sp-cprev`).appendChild(f)})}
addEventListener('message',e=>{const m=e.data||{};if(!m.kode||m.type!=='err'||!RES)return;const f=[...document.querySelectorAll('#spCodes iframe')].find(x=>x.contentWindow===e.source);if(!f)return;const i=+f.dataset.ci,s=RES.scenes[i];if(!s)return;
 const msg=m.msg+(m.line?` (baris ${m.line})`:'');if(s.codeErr===msg)return;s.codeErr=msg;set('res',RES);const card=f.closest('.sp-code');const p=card.querySelector('.sp-cerr');p.hidden=false;p.textContent='Error: '+msg;const fb=card.querySelector('[data-cfix]');if(fb)fb.hidden=false;kBtn()});
async function dropCode(i){const s=RES.scenes[i];delete s.code;delete s.codeErr;delete s.note;set('res',RES);if(sameAsRes()){const sc=S.P.scenes[i],H2=ST().clipHash||{};if(sc&&H2[sc.id]){S.dropSceneVid(sc);await S.mDel(`vid:${sc.id}`);delete H2[sc.id];set('clipHash',H2);try{S.changed(false)}catch(e){}}}renderCodes()}
async function ensureScenes(j){if(!sameAsRes()){const back=S.NAV&&SEC[S.NAV.sec]?S.NAV.sec:'spsrender';S.applyScript({scenes:j.scenes.map(x=>({head:String(x.onscreen_text||'').slice(0,80),narr:clean(x.voiceover)})),caption:[(j.publish||{}).caption_short,((j.publish||{}).hashtags||[]).join(' ')].filter(Boolean).join('\n\n')});S.go(back)}
 if(j.title)S.P.title=j.title;j.scenes.forEach((x,i)=>{const sc=S.P.scenes[i];if(sc&&x.visual_prompt_en&&!sc.q)sc.q=String(x.visual_prompt_en).replace(/[,.;:].*$/,'').split(/\s+/).slice(0,5).join(' ')});try{S.changed(false)}catch(e){}}
async function codeClips(sig,onInfo,onP,only){const j=RES;if(!j.scenes.some(x=>x.code))return{n:0,bad:0};S.buildTimeline();const H2=ST().clipHash||{};const {W}=dims();let n=0,bad=0;const pick=Array.isArray(only)?new Set(only):null;
 for(let i=0;i<j.scenes.length;i++){const x=j.scenes[i],sc=S.P.scenes[i];if(!x.code||!sc||(pick&&!pick.has(i)))continue;if(sig&&sig.aborted)break;const g=S.segOf(i);const d=Math.max(1,(g&&g.dur)||((+x.end||0)-(+x.start||0))||5)+.25;
  const h=hashStr(x.code)+':'+d.toFixed(2)+':'+W+':'+(S.P.fps||30);if(H2[sc.id]===h&&await S.mGet(`vid:${sc.id}`))continue;
  onInfo(`Merender kode scene ${i+1}…`);try{const blob=await codeClip(x.code,{d,signal:sig,onP:p=>onP(p)});await S.setSceneVid(sc,blob);await S.mPut(`vid:${sc.id}`,blob);H2[sc.id]=h;set('clipHash',H2);delete x.codeErr;n++}
  catch(e){if(sig&&sig.aborted)throw e;x.codeErr=e.message;bad++;toast(`Kode scene ${i+1} gagal: ${e.message}`)}}
 set('res',j);return{n,bad}}

/* HyperFrames (github.com/heygen-com/hyperframes, Apache-2.0): export the project as an HTML composition rendered with `npx hyperframes render` */
async function exportHF(){const j=RES;if(!j){toast('Buat naskah dulu.');return}const b=$('#spHF');b.disabled=true;
 try{await ensureScenes(j);S.buildTimeline();await S.loadScript(S.LIB.zip);const z=new window.JSZip();const op=(window.__remweb&&window.__remweb.OPT())||{};
  const AD={};const r=await S.remProps((f,bl)=>{if(/\.wav$/.test(f)&&bl&&bl.byteLength>44){try{const dv=new DataView(bl.buffer||bl,bl.byteOffset||0);AD[f]=(bl.byteLength-44)/(dv.getUint32(24,true)*dv.getUint16(22,true)*2)}catch(e){}}const m=/^media\/scene-(\d+)[.-]/.exec(f);if(!(m&&j.scenes[+m[1]-1]&&j.scenes[+m[1]-1].code))z.file(f,bl);return f},t=>rInfo('HyperFrames: '+t),{trans:'potong',capPos:op.cap||'bawah',progress:false});const p=r.props;const [W,H]=p.aspect==='16:9'?[1920,1080]:p.aspect==='1:1'?[1080,1080]:[1080,1920];
  let font='';try{const fr=await fetch(new URL('ev/rem/Anton.woff2',location.href));if(fr.ok){z.file('assets/Anton.woff2',await fr.blob());font=`@font-face{font-family:Anton;src:url(assets/Anton.woff2) format('woff2')}`}}catch(e){}
  const T=p.theme,n=Math.max(1,p.captions.words||3),pal=palOf();let st=0,body='',js='',codeN=0;const f3=x=>(+x).toFixed(3);
  p.scenes.forEach((sc,i)=>{const d=sc.dur,code=(j.scenes[i]||{}).code;
   if(code){codeN++;body+=`\n<canvas id="cv${i}" class="clip" width="${W}" height="${H}" data-start="${f3(st)}" data-duration="${f3(d)}" data-track-index="0"></canvas>`;
    js+=`\n(function(){var cv=document.getElementById('cv${i}'),x=cv.getContext('2d'),P={t:0},R=Math.random;var scene=(function(){\n${esH(code)}\n;return scene})();
function draw(){x.setTransform(1,0,0,1,0,0);x.save();Math.random=k.rng(12345);try{scene(x,P.t,${W},${H},${f3(d)},k)}catch(e){}x.restore();Math.random=R}
tl.fromTo(P,{t:0},{t:${f3(d)},duration:${f3(d)},ease:'none',immediateRender:false,onUpdate:draw},${f3(st)});draw()})();`}
   else if(sc.media){const tag=sc.media.type==='video'?`<video id="md${i}" class="clip media" src="${sc.media.src}" muted playsinline`:`<img id="md${i}" class="clip media" src="${sc.media.src}" alt=""`;
    body+=`\n${tag} data-start="${f3(st)}" data-duration="${f3(d)}" data-track-index="0">${sc.media.type==='video'?'</video>':''}`;js+=`\ntl.fromTo('#md${i}',{scale:1},{scale:1.08,duration:${f3(d)},ease:'none'},${f3(st)});`}
   if(sc.head){const hd=esc(String(sc.head)).replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\*/g,'');body+=`\n<div id="hd${i}" class="clip head" data-start="${f3(st)}" data-duration="${f3(d)}" data-track-index="1"><span>${hd}</span></div>`;js+=`\ntl.from('#hd${i} span',{y:-60,opacity:0,duration:.45,ease:'back.out(1.8)'},${f3(st+.05)});`}
   if(sc.voice){body+=`\n<audio id="vo${i}" class="clip" src="${sc.voice}" data-start="${f3(st+sc.voiceAt)}" data-duration="${f3(Math.max(.1,Math.min(d-sc.voiceAt,AD[sc.voice]||1e9)))}" data-track-index="10"></audio>`;
    const w=sc.words||[];for(let g=0;g<w.length;g+=n){const ws=w.slice(g,g+n),gs=st+sc.voiceAt+ws[0].st,nx=w[g+n],ge=Math.min(st+d,nx?st+sc.voiceAt+nx.st:st+sc.voiceAt+ws[ws.length-1].en+.5);const id=`c${i}_${g}`;
     body+=`\n<div id="${id}" class="clip cap" data-start="${f3(gs)}" data-duration="${f3(Math.max(.05,ge-gs))}" data-track-index="2"><span>${ws.map((x,q)=>`<b id="${id}_${q}">${esc(x.w)}</b>`).join(' ')}</span></div>`;
     js+=`\ntl.from('#${id} span',{scale:.82,opacity:0,duration:.16,ease:'back.out(2)'},${f3(gs)});`+ws.map((x,q)=>`tl.set('#${id}_${q}',{color:'${T.hl}'},${f3(st+sc.voiceAt+x.st)});`).join('')}}
   st+=d});
  if(p.music)body+=`\n<audio id="musik" class="clip" src="${p.music.src}" data-start="0" data-duration="${f3(Math.min(st,AD[p.music.src]||1e9))}" data-volume="${(+p.music.volume).toFixed(2)}" data-track-index="11"></audio>`;
  const capTop=p.captions.position==='tengah'?'45%':'57%';
  const html=`<!doctype html>
<html lang="id" data-resolution="${H>W?'portrait':W>H?'landscape':'square'}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=${W}, height=${H}">
<title>${esc(p.title)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"><\/script>
<style>${font}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${T.bg}}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:${T.bg};font-family:Anton,"Arial Black",sans-serif}
.clip{position:absolute;inset:0;width:100%;height:100%}.media{object-fit:cover}canvas.clip{display:block}
.head{display:flex;justify-content:center;align-items:flex-start;padding:${Math.round(H*.165)}px ${Math.round(W*.19)}px 0 ${Math.round(W*.08)}px;pointer-events:none}
.head span{color:${T.ink};font-size:${Math.round(W*.085)}px;line-height:1.05;text-align:center;text-transform:uppercase;text-shadow:0 6px 24px rgba(0,0,0,.45);-webkit-text-stroke:${Math.round(W*.004)}px ${T.stroke}}
.head em{font-style:normal;color:${T.accent}}
.cap{display:flex;justify-content:center;align-items:center;pointer-events:none}.cap span{position:absolute;top:${capTop};left:8%;transform:translateY(-50%);width:72%;text-align:center;font-size:${Math.round(W*.078)}px;line-height:1.1;color:#fff;text-transform:uppercase;-webkit-text-stroke:${Math.round(W*.006)}px #000;paint-order:stroke fill;text-shadow:0 6px 18px rgba(0,0,0,.55)}
.cap b{font-weight:inherit}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${f3(st)}" data-width="${W}" data-height="${H}">${body}
</div>
<script>${esH(KHELP)}
k.pal=${JSON.stringify(pal)};
window.__timelines=window.__timelines||{};
var tl=gsap.timeline({paused:true});${js}
window.__timelines["main"]=tl;
tl.seek(0);
<\/script>
</body>
</html>
`;
  const slug=S.slugify(p.title||'video');z.file('index.html',html);
  z.file('hyperframes.json',JSON.stringify({$schema:'https://hyperframes.heygen.com/schema/hyperframes.json',registry:'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry',paths:{blocks:'compositions',components:'compositions/components',assets:'assets'},media:{autoProxy:true}},null,2));
  z.file('meta.json',JSON.stringify({id:slug,name:p.title||'Video'},null,2));
  z.file('package.json',JSON.stringify({name:slug,private:true,type:'module',scripts:{dev:'npx --yes hyperframes@0.10.46 preview',check:'npx --yes hyperframes@0.10.46 check',render:'npx --yes hyperframes@0.10.46 render'}},null,2));
  z.file('BACA-SAYA.txt',`Proyek HyperFrames dari Studio Shorts: "${p.title}"\n\nHyperFrames (Apache-2.0) mengubah HTML jadi MP4 di komputer sendiri: https://github.com/heygen-com/hyperframes\nButuh Node.js 22.19 atau lebih baru dan FFmpeg (Mac: brew install node ffmpeg).\n\n1. Ekstrak ZIP ini, buka Terminal di foldernya.\n2. Pratinjau di browser:  npm run dev\n3. Render ke MP4:        npm run render   (hasil di folder renders/)\n\nScene kode ada di index.html sebagai fungsi scene(ctx, t, W, H, d, k) per <canvas>.\nUbah scene: minta AI mengubah fungsinya (mis. "jadikan scene 3 malam"), lalu render ulang.\n${codeN?`${codeN} scene memakai kode; sisanya memakai foto/video.`:'Belum ada scene kode: scene memakai foto/video atau gambar latar.'}\n`);
  rInfo('HyperFrames: membuat ZIP…');const blob=await z.generateAsync({type:'blob',compression:'STORE'});await S.saveFile(`${slug}-hyperframes.zip`,blob);
  rInfo(`Proyek HyperFrames diekspor: ${p.scenes.length} scene (${codeN} dari kode), ${st.toFixed(1)} detik. Ekstrak, lalu jalankan npm run render di Terminal.`)}
 catch(e){toast('Ekspor HyperFrames gagal: '+e.message);rInfo(e.message)}finally{b.disabled=false}}

/* ---------- Render ke Remotion ---------- */
const clean=t=>String(t||'').replace(/\[jeda\]/gi,'').replace(/\[CEK FAKTA\]/gi,'').replace(/\s+/g,' ').trim();
const sameAsRes=()=>{const j=RES,P=S.P;return j&&P.scenes.length===j.scenes.length&&j.scenes.every((x,i)=>clean(x.voiceover)===String(P.scenes[i].narr||'').trim())};
function autoVoice(){const j=RES||{},c=j.choices||{},en=/Inggris/.test(v('bahasa'))&&!/Campur/.test(v('bahasa'));const fem=/Wanita/i.test(c.suara||v('suara'));
 return en?(fem?'en-US-AvaMultilingualNeural':'en-US-AndrewMultilingualNeural'):(fem?'id-ID-GadisNeural':'id-ID-ArdiNeural')}
let RAC=null,ROUT=null;
const rInfo=t=>{const e=$('#spRInfo');if(e)e.textContent=t||''};const rProg=x=>{const e=$('#spRProg');if(e)e.style.width=(Math.max(0,Math.min(1,x))*100).toFixed(1)+'%'};
function rStep(k,st){const e=document.querySelector(`#spSteps [data-st="${k}"]`);if(e)e.className=st||''}
async function renderAll(){const b=$('#spRender');if(RAC){RAC.abort();return}const j=RES;if(!j){toast('Buat naskah dulu.');S.go('spsnaskah');return}
 const RW=window.__remweb;if(!RW||!RW.renderBlob)throw new Error('Modul Remotion belum termuat. Muat ulang halaman.');
 const o=ST(),wantVoice=$('#spRVoice').checked,wantPx=$('#spRPx')&&$('#spRPx').checked,t0=performance.now();
 RAC=new AbortController();const sig=RAC.signal;const chk=()=>{if(sig.aborted)throw new Error('Render dibatalkan.')};
 b.textContent='Batal';$('#spROut').hidden=true;['scene','suara','visual','render'].forEach(k=>rStep(k,''));rProg(0);
 try{/* 1. scenes */rStep('scene','on');
  await ensureScenes(j);
  rStep('scene','ok');chk();
  /* 2. voice */
  if(wantVoice){rStep('suara','on');if(!S.canTTS())throw new Error(IN_ART?'Suara di versi Claude memakai Speko: sambungkan konektor Speko dulu, atau matikan "Buat suara narasi".':'Suara memakai Edge TTS lewat studio-bridge.py. Jalankan "Buka Studio Shorts.command" dulu, atau pilih suara lain di Buat video › Audio.');
   if(S.P.voiceSrc==='edge'){const vs=$('#spRVoiceSel').value;S.edG().voice=vs==='auto'?autoVoice():vs}
   const list=S.P.scenes.filter(sc=>String(sc.narr||'').trim()&&!(S.rt(sc).el&&S.rt(sc).el.text===sc.narr));let done=0,k=0,err=null;
   const one=async sc=>{try{await S.ttsAny(sc,S.P.scenes.indexOf(sc))}catch(e){err=err||e}done++;rInfo(`Membuat suara ${done} dari ${list.length}…`);rProg(done/Math.max(1,list.length))};
   await Promise.all(Array.from({length:Math.min(S.P.voiceSrc==='edge'?2:1,list.length)},async()=>{while(k<list.length&&!err&&!sig.aborted)await one(list[k++])}));
   if(err)throw new Error('Suara gagal: '+err.message);chk();rStep('suara','ok')}else rStep('suara','skip');
  /* 3. visuals */
  rStep('visual','on');let got=0,have=0,kc={n:0,bad:0};if($('#spRCode')&&$('#spRCode').checked)kc=await codeClips(sig,rInfo,rProg);chk();if(wantPx){const used=new Set();for(let i=0;i<S.P.scenes.length;i++){chk();const sc=S.P.scenes[i],R=S.rt(sc);if(R.vid||R.img||await S.mGet(`vid:${sc.id}`)||await S.mGet(`img:${sc.id}`)){have++;continue}
    rInfo(`Mencari footage Pexels scene ${i+1} dari ${S.P.scenes.length}…`);rProg(i/S.P.scenes.length);try{if(await S.stockScene(sc,i,used,{video:true}))got++}catch(e){if(e.fatal){toast(e.message);break}}}}
  rStep('visual','ok');try{S.renderScenes();S.changed(false)}catch(e){}chk();
  /* 4. Remotion */
  rStep('render','on');rProg(0);const t1=performance.now();
  const r=await RW.renderBlob({signal:sig,onStep:t=>rInfo('Menyiapkan: '+t),onProgress:p=>{rProg(p);const el=(performance.now()-t1)/1000,eta=p>.03?el*(1-p)/p:0;rInfo(`Merender Remotion ${Math.round(p*100)}%${eta?` · sisa sekitar ${Math.ceil(eta)} dtk`:''}`)}});
  if(ROUT)try{URL.revokeObjectURL(ROUT.url)}catch(e){}ROUT={blob:r.blob,url:URL.createObjectURL(r.blob)};rStep('render','ok');
  $('#spROut').hidden=false;$('#spRVid').src=ROUT.url;rInfo(`Selesai: MP4 ${(r.blob.size/1048576).toFixed(1)} MB · ${r.seconds.toFixed(1)} dtk video · total ${Math.round((performance.now()-t0)/1000)} dtk${kc.n?` · ${kc.n} klip dari kode`:''}${kc.bad?` (${kc.bad} kode gagal)`:''}${wantPx?` · footage baru ${got}, sudah ada ${have}`:''}.`);toast('Video Remotion siap.')}
 catch(e){const m=sig.aborted?'Render dibatalkan.':String(e&&e.message||e);rInfo(m);toast(m);document.querySelectorAll('#spSteps .on').forEach(x=>x.className='err')}
 finally{RAC=null;b.textContent='Render ke Remotion';rProg(0)}}

/* ---------- step guidance: later steps say what they need instead of failing ---------- */
function engName(){const e=ENG();return e==='ollama'?`AI offline (${OLM()})`:e==='manual'?'ChatGPT salin–tempel':(IN_ART?'Claude':'Gemini')}
function steps(){const has=!!RES;
 ['spsvisual','spsrender'].forEach(k=>{const sec=document.getElementById('sec-'+k);if(!sec)return;let g=sec.querySelector('.sp-gate');if(!g){sec.insertAdjacentHTML('afterbegin','<div class="card sp-gate"><b>Naskah belum ada.</b><p class="hint">Langkah ini butuh naskah dari langkah 2.</p><div class="btns"><button class="btn primary" data-spgo="spsnaskah/naskah">Ke 2 Naskah</button></div></div>');g=sec.querySelector('.sp-gate')}g.hidden=has;sec.classList.toggle('sp-locked',!has)});
 const w=$('#spKWho');if(w)w.innerHTML=`Penulis: <b>${esc(engName())}</b> · ubah di langkah 2 Naskah.`;const g=$('#spGenFor');if(g)g.innerHTML=ENG()==='manual'?'Pakai tombol <b>Buat naskah lewat ChatGPT</b> di atas.':`Ditulis oleh <b>${esc(engName())}</b>${bookOn()?` dari buku <b>${esc(bookOn().title)}</b>`:''}.`}

/* ---------- mount ---------- */
function mount(){const panel=document.getElementById('panel');if(!panel||$('#sec-spsatur'))return;const st=ST();
 document.head.insertAdjacentHTML('beforeend',`<style>
 .app.mode-sps .create-only{display:none!important}.app:not(.mode-sps) .sps-only{display:none!important}.app.mode-sps #undoBtn,.app.mode-sps #redoBtn{visibility:hidden}
 .spstage{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:18px;padding:4px 2px 24px;align-items:start}
 @media(max-width:900px){.spstage{grid-template-columns:minmax(0,1fr)}}
 .sp-phone{position:sticky;top:0;width:100%;aspect-ratio:9/16;border-radius:30px;background:#0b0c0e;padding:12px;box-shadow:0 18px 40px rgb(0 0 0/.25)}
 @media(max-width:900px){.sp-phone{position:static;max-width:300px;margin:0 auto}}
 .sp-screen{height:100%;border-radius:22px;background:linear-gradient(160deg,#0f5257,#0b2c2f);color:#fff;overflow:auto;padding:18px 14px;display:flex;flex-direction:column;gap:8px}
 .sp-hook{font:700 20px/1.15 Anton,"Space Grotesk",sans-serif;background:#ffd23f;color:#15171a;padding:10px 12px;border-radius:10px}
 .sp-sc{background:rgb(255 255 255/.12);border-radius:10px;padding:8px 10px;font-size:12.5px}.sp-sc b{color:#ffd23f}
 .sp-chip{display:inline-block;background:rgb(255 255 255/.18);border-radius:99px;padding:3px 10px;font-size:11px;margin:2px 4px 2px 0}
 .sp-empty{border:1px dashed var(--line);border-radius:16px;padding:24px;color:var(--mute);text-align:center;line-height:1.5}.sp-screen .sp-empty{border-color:rgb(255 255 255/.3);color:rgb(255 255 255/.8);margin:auto}
 #spRes{display:flex;flex-direction:column;gap:12px}#sp_prompt{min-height:340px;font:12.5px/1.5 ui-monospace,Menlo,monospace}
 .sp-veo{border-top:1px solid var(--line);padding:10px 0;display:flex;flex-direction:column;gap:6px}.sp-veo video{width:100%;max-width:240px;aspect-ratio:9/16;border-radius:10px;background:#000}
 #spSteps{display:flex;flex-direction:column;gap:6px;margin:4px 0 10px;padding:0;list-style:none}#spSteps li{display:flex;gap:8px;align-items:center;color:var(--mute)}#spSteps li::before{content:'';width:10px;height:10px;border-radius:50%;border:2px solid var(--line);flex:none}
 #spSteps li.on{color:var(--ink)}#spSteps li.on::before{border-color:var(--accent,#e8452c);border-top-color:transparent;animation:spspin .8s linear infinite}#spSteps li.ok{color:var(--ink)}#spSteps li.ok::before{background:#2e9d5b;border-color:#2e9d5b}#spSteps li.skip::before{border-style:dashed}#spSteps li.err{color:#c0392b}#spSteps li.err::before{background:#c0392b;border-color:#c0392b}
 @keyframes spspin{to{transform:rotate(360deg)}}#spRVid{width:100%;max-width:280px;aspect-ratio:9/16;border-radius:12px;background:#000;display:block;margin:0 auto}
 .sp-code{display:grid;grid-template-columns:108px minmax(0,1fr);gap:12px;padding:12px;margin-bottom:10px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
 .sp-cprev{width:108px;aspect-ratio:9/16;border-radius:10px;overflow:hidden;background:#111;display:flex;align-items:center;justify-content:center;color:#999;font-size:11px;text-align:center;padding:4px}.sp-cprev iframe{width:100%;height:100%;border:0;display:block}
 .sp-cbody{display:flex;flex-direction:column;gap:6px;min-width:0}.sp-cerr{color:#c0392b;font-size:12.5px}.sp-cbody textarea{font:11.5px/1.45 ui-monospace,Menlo,monospace;width:100%}.sp-cbody details summary{cursor:pointer;font-size:13px;color:var(--mute)}
 .sp-blist{display:flex;flex-direction:column;max-height:320px;overflow:auto;margin-top:6px}
 #spBookCard .hits{display:flex;flex-direction:column;gap:6px}#spBookCard .hit{text-align:left;border:1px solid var(--line);border-radius:10px;padding:8px;background:none;font:12.5px/1.4 inherit;color:inherit;cursor:pointer}#spBookCard .hit b{display:block;font-size:11.5px;color:var(--mute)}
 .sp-ph{width:72px;aspect-ratio:9/16;object-fit:cover;border-radius:8px}
 .sp-gptp{font:11.5px/1.45 ui-monospace,Menlo,monospace;width:100%}
 .sp-locked .sub > .card:not(.sp-gate),.sp-locked .sub > #spCodes{opacity:.45;pointer-events:none}
 .sp-gate{border-color:var(--accent,#e8452c)!important}
 .sp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
 </style>`);
 $('#xscreenbox').insertAdjacentHTML('beforebegin',`<div class="spstage sps-only" id="spStage"><div class="sp-phone"><div class="sp-screen" id="spScreen"></div></div><div id="spRes"></div></div>`);
 $('#modes').insertAdjacentHTML('beforeend','<button data-mode="sps" role="tab">Prompt</button>');
 const sel=f=>`<label>${f.l}<select id="sp_${f.id}">${f.noAuto?'':'<option>AUTO</option>'}${f.o.map(o=>`<option${st[f.id]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
 const H={
  topik:`<div class="card" id="spBookCard"><div class="ch"><h3>Sumber buku</h3><span class="badge mute" id="spBookBadge">opsional</span></div>
   <p class="hint">Buat video dari isi buku: unggah file (PDF, EPUB, DOCX, TXT), atau ambil dari folder ebook Google Drive yang sudah disambungkan.</p>
   <div class="btns"><label class="btn" id="spBookUp">Unggah buku<input type="file" id="spBookFile" accept=".pdf,.epub,.docx,.txt,.md,application/pdf,application/epub+zip" hidden></label><button class="btn" id="spBookDrive" type="button">Dari Google Drive</button></div>
   <div id="spBookDrv" hidden><label>Cari judul<input id="spBookQ" type="search" placeholder="mis. love languages, psikologi"></label><div id="spBookList" class="sp-blist"></div></div>
   <div id="spBookWork" hidden>
    <div class="row2"><label>Judul<input id="spBookTitle"></label><label>Penulis<input id="spBookAuthor"></label></div>
    <label>Bab / bagian<select id="spBookSec"></select></label>
    <label>Cari kata di buku<input id="spBookFind" type="search" placeholder="mis. kepercayaan, komunikasi"></label><div class="hits" id="spBookHits"></div>
    <label>Isi yang dipakai <span class="hint" id="spBookCnt"></span><textarea id="spBookEx" rows="6"></textarea></label>
    <label class="tog"><span>Pakai sumber buku<small>Naskah diambil dari isi ini, ditulis ulang dengan kata-kata sendiri, dan menyebut judul serta penulisnya</small></span><input type="checkbox" class="sw-t" id="spBookOn" checked></label>
    <div class="btns"><button class="btn primary" id="spBookAuto" type="button">Isi topik dari buku</button><button class="btn" id="spBookClear" type="button">Lepas buku</button></div>
   </div>
   <p class="hint" id="spBookInfo"></p></div>
  <div class="card"><h3>Topik</h3><input id="sp_topik" placeholder="Contoh: Kenapa tempe disebut superfood asli Indonesia" value="${esc(st.topik||'')}"><div class="btns"><button class="btn primary" id="spAuto">Isi otomatis</button><button class="btn" id="spAiFill">Isi otomatis pakai AI</button></div><p class="hint" id="sp_why"></p></div>
   <div class="card"><h3>Pilihan video</h3><div class="sp-grid">${OPTS.map(sel).join('')}</div></div>
   <div class="card"><h3>Detail</h3><div class="row2"><label>Durasi (detik)<input id="sp_durasi" placeholder="AUTO" inputmode="numeric" value="${esc(st.durasi||'')}"></label><label>Target penonton<input id="sp_target" placeholder="AUTO" value="${esc(st.target||'')}"></label></div>
   <label>Pesan utama / sudut pandang<input id="sp_pesan" placeholder="AUTO" value="${esc(st.pesan||'')}"></label><label>Batasan<input id="sp_batasan" placeholder="Mis. tanpa wajah, musik bebas royalti, sebut brand X" value="${esc(st.batasan||'')}"></label><label>Fakta atau referensi wajib<textarea id="sp_fakta" rows="2" placeholder="Opsional">${esc(st.fakta||'')}</textarea></label>
   <label class="tog"><span>Sertakan MODE JSON<small>Untuk diumpankan ke aplikasi video saat memakai ChatGPT/Gemini manual</small></span><input type="checkbox" class="sw-t" id="sp_json"${st.json?' checked':''}></label>
   </div>`,
  prompt:`<div class="card"><h3>Prompt manual</h3><p class="hint">1. Salin prompt ini ke AI lain. 2. Tunggu jawabannya. 3. Salin seluruh jawabannya lalu tempel di kotak di bawah: naskah langsung masuk ke aplikasi.</p><textarea id="sp_prompt" spellcheck="false"></textarea>
   <div class="btns"><button class="btn primary" id="spCopy">Salin prompt</button><a class="btn" id="sp_gpt" href="https://chatgpt.com/" target="_blank" rel="noopener">Buka ChatGPT</a><a class="btn" href="https://chat.deepseek.com/" target="_blank" rel="noopener">Buka DeepSeek</a><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Buka Gemini</a></div></div><div class="card"><h3>Tempel jawaban AI</h3><p class="hint">Tempel seluruh balasan AI (ChatGPT, Gemini, DeepSeek, Claude) yang berisi JSON naskah. Teks pembuka atau blok kode tidak masalah, akan dibersihkan otomatis.</p><textarea data-sppaste rows="6" placeholder='Tempel di sini, mis. {"title": "...", "scenes": [...]}'></textarea><div class="btns"><button class="btn primary" type="button" data-sppasteuse>Pakai naskah ini</button></div><p class="hint" data-sppasteinfo></p></div>`,
  naskah:`<div class="card"><div class="ch"><h3>Penulis AI</h3><span class="badge mute">untuk naskah dan kode</span></div><label>Penulis<select id="spEng">${S.optsHTML([['ollama','AI offline gratis di Mac ini (Ollama)'],['app',IN_ART?'AI aplikasi (Claude)':`AI aplikasi (${appAI()})`],['manual','ChatGPT gratis (salin–tempel)']],ENG())}</select></label>
   <p class="hint" data-speng="app">${IN_ART?'Claude di halaman ini.':`Memakai AI yang dipilih di Clipper › Setelan › AI (sekarang ${appAI()}). Butuh internet.`}</p>
   <div data-speng="ollama"><p class="hint">${IN_ART?'Hanya bisa dari versi lokal (studio-bridge.py).':'Gratis dan tanpa internet setelah model terunduh: AI berjalan di Mac ini lewat <b>Ollama</b>. Sekali saja: pasang aplikasi Ollama dari ollama.com dan buka, lalu pilih model dan tekan Unduh model.'}</p>
    <div class="row2"><label>Model<select id="spOlSel"></select></label><label>Atau ketik nama model<input id="spOlModel" placeholder="qwen2.5-coder:7b" value="${esc(st.olModel||'')}"></label></div>
    <div class="btns"><button class="btn" id="spOlCheck" type="button">Cek Ollama</button><button class="btn" id="spOlPull" type="button">Unduh model</button></div><div class="prog"><i id="spOlProg"></i></div><p class="hint" id="spOlInfo"></p>
    <p class="hint">Saran model: <b>qwen2.5-coder:7b</b> (sekitar 4,7 GB, RAM 16 GB) untuk kode scene; <b>qwen2.5-coder:14b</b> (9 GB, RAM 32 GB) lebih rapi; <b>qwen2.5:7b</b> untuk naskah. Mac dengan RAM 8 GB: <b>qwen2.5-coder:3b</b>.</p></div>
   <div data-speng="manual"><p class="hint">Gratis dengan akun ChatGPT biasa: prompt disalin dan ChatGPT dibuka, lalu balasannya ditempel di sini. Kode scene di langkah 3 juga lewat salin–tempel.</p>
    <div class="btns"><button class="btn primary" id="spManOpen">Buat naskah lewat ChatGPT</button></div><div id="spGptBox" data-gptbox hidden></div><label>Tempel balasan ChatGPT<textarea id="spPaste" rows="5" placeholder="Tempel seluruh balasan (berisi JSON) di sini"></textarea></label><div class="btns"><button class="btn primary" id="spManUse">Pakai jawaban ini</button></div></div></div>
   <div class="card"><h3>Buat naskah</h3><p class="hint" id="spGenFor"></p><div class="btns"><button class="btn primary" id="spGen">Buat naskah</button></div><p class="hint" id="spInfo"></p></div>
   <details class="fl-adv"><summary><b>Tempel naskah JSON dari AI lain</b><span class="hint">Sudah punya jawaban JSON dari ChatGPT, DeepSeek, atau Gemini? Tempel di sini.</span></summary><div class="card"><h3>Tempel naskah JSON</h3><p class="hint">Tempel seluruh balasan AI (ChatGPT, Gemini, DeepSeek, Claude) yang berisi JSON naskah. Teks pembuka atau blok kode tidak masalah, akan dibersihkan otomatis.</p><textarea data-sppaste rows="6" placeholder='Tempel di sini, mis. {"title": "...", "scenes": [...]}'></textarea><div class="btns"><button class="btn primary" type="button" data-sppasteuse>Pakai naskah ini</button></div><p class="hint" data-sppasteinfo></p></div></details>`,
  veo:`<div class="card"><h3>Klip AI per adegan</h3><p class="hint">Berbayar, opsional. Klip yang dipasang menggantikan kode animasi atau ilustrasi scene itu.</p><label>Mesin<select id="spClipEng"><option value="veo">Veo · teks → video (key Gemini berbayar)</option><option value="s2v">Wan 2.2 S2V · foto + suara narasi → video (fal.ai)</option></select></label>
   <div data-clip="s2v"><p class="hint">Wan2.2-S2V-14B (Apache-2.0) menghidupkan satu foto mengikuti suara narasi scene: bibir, ekspresi, dan gerak tubuh ikut suara. Model 14B ini butuh GPU 80 GB, jadi dijalankan di fal.ai (berbayar per detik video, key sendiri). Hanya dari versi lokal.</p>
    <label>API key fal.ai<input type="password" id="spFalKey" autocomplete="off"></label>
    <div class="row2"><label>Resolusi<select id="spS2vRes">${['480p','580p','720p'].map(r=>`<option${(st.s2vRes||'480p')===r?' selected':''}>${r}</option>`).join('')}</select></label><label>Model fal<input id="spS2vModel" value="${esc(st.s2vModel||'fal-ai/wan/v2.2-14b/speech-to-video')}"></label></div>
    <label class="file">Foto utama (wajah/tubuh jelas, dipakai semua scene tanpa foto sendiri)<input type="file" accept="image/*" id="spS2vPhoto"></label><div id="spS2vPhotoPrev" class="btns"></div>
    <p class="hint" id="spS2vEst"></p><div class="btns"><button class="btn primary" id="spS2vAll" type="button">Buat klip S2V semua scene</button></div>
    <p class="hint">Pakai foto orang yang Anda punya izinnya (misalnya foto Anda sendiri atau karakter buatan). Klip yang jadi langsung dipasang ke scene di Buat video.</p></div>
   <div data-clip="veo"><p class="hint">Tiap klip 8 detik, vertikal 9:16, dibuat dengan Veo memakai key Gemini di Pengaturan clipper. Veo tidak tersedia di paket gratis Gemini; butuh billing aktif. Hanya dari versi lokal.</p>
   <label>Model Veo<input id="spVeoModel" value="${esc(VEO())}"></label></div></div><div class="card" id="spScenes"></div>`,
  render:`<div class="card"><h3>Render langsung ke Remotion</h3><p class="hint">Satu tombol: naskah jadi scene di Buat video, suara narasi dibuat, footage dicari, lalu video dirender Remotion di browser.</p>
   <ol id="spSteps"><li data-st="scene">Naskah jadi scene</li><li data-st="suara">Suara narasi</li><li data-st="visual">Visual per scene (kode, lalu Pexels)</li><li data-st="render">Render MP4 dengan Remotion</li></ol>
   <label class="tog"><span>Buat suara narasi<small>${IN_ART?'Speko (konektor)':'Edge TTS lewat studio-bridge.py'}</small></span><input type="checkbox" class="sw-t" id="spRVoice"${st.rVoice===false?'':' checked'}></label>
   ${IN_ART?'':`<label>Suara<select id="spRVoiceSel"><option value="auto">Otomatis (ikut pilihan suara)</option>${S.EDGE_VOICES.map(([id,n])=>`<option value="${id}"${st.rVoiceSel===id?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`}
   <label class="tog"><span>Pakai kode animasi<small>Scene yang punya kode (langkah 3) dirender jadi klip dulu</small></span><input type="checkbox" class="sw-t" id="spRCode"${st.rCode===false?'':' checked'}></label>
   <label class="tog"><span>Cari footage Pexels<small>${S.PXK()?'Scene yang sudah punya klip Veo atau gambar tidak diganti':'Isi API key Pexels di Gaya › Visual untuk memakai ini; tanpa itu latar memakai ilustrasi'}</small></span><input type="checkbox" class="sw-t" id="spRPx"${S.PXK()?(st.rPx===false?'':' checked'):' disabled'}></label>
   <div class="row2"><label>Transisi<select id="spRTrans">${S.optsHTML([['campur','Campur'],['fade','Pudar'],['slide','Geser'],['wipe','Sapu'],['potong','Potong langsung']],((window.__remweb&&window.__remweb.OPT())||{}).trans||'campur')}</select></label><label>Posisi caption<select id="spRCap">${S.optsHTML([['bawah','Bawah'],['tengah','Tengah']],((window.__remweb&&window.__remweb.OPT())||{}).cap||'bawah')}</select></label></div>
   <div class="btns"><button class="btn primary" id="spRender">Render ke Remotion</button></div><div class="prog"><i id="spRProg"></i></div><p class="hint" id="spRInfo"></p>
   <div id="spROut" hidden><video id="spRVid" controls playsinline></video><div class="btns"><button class="btn primary" id="spRSave">Simpan MP4</button><button class="btn" data-spgo="skrip">Lihat di Buat video</button></div></div>
   <p class="hint">Render berjalan di browser ini, jadi biarkan tab tetap terbuka. Video 30 detik biasanya selesai dalam 1–3 menit.</p></div>
   <div class="card"><h3>Edit lanjutan</h3><p class="hint">Mau mengatur gaya, musik, atau caption lebih detail? Kirim naskah ke Buat video, lalu render dari sana.</p><div class="btns"><button class="btn" id="spToCreate">Buka di Buat video</button></div></div>
   <div class="card"><div class="ch"><h3>Render dengan HyperFrames</h3><span class="badge mute">Apache-2.0</span></div><p class="hint">Alternatif Remotion: proyek HTML yang dirender di komputer sendiri dengan <b>npx hyperframes render</b> (butuh Node.js 22 dan FFmpeg). Scene kode ikut sebagai kode yang bisa diedit, lengkap dengan suara, caption per kata, dan musik.</p>
   <div class="btns"><button class="btn" id="spHF">Ekspor proyek HyperFrames (ZIP)</button></div></div>`,
  kode:`<div class="card"><h3>Scene dari kode</h3><p class="hint">AI menulis visual tiap scene sebagai kode Canvas: 0 kredit video. Untuk mengubah, tulis saja (mis. "jadikan malam") lalu render ulang.</p>
   <p class="hint" id="spKWho"></p>
   <div class="btns"><button class="btn primary" id="spKAll">Buat kode semua scene</button><button class="btn" id="spKRedo" hidden>Tulis ulang semua</button></div><p class="hint" id="spKInfo"></p>
   <div id="spKGpt" data-gptbox hidden></div><div id="spKMan" hidden><label>Tempel balasan ChatGPT untuk <b id="spKManFor"></b><textarea id="spKPaste" rows="4" placeholder="Tempel balasan ChatGPT di sini (blok kode scene)"></textarea></label><div class="btns"><button class="btn primary" id="spKUse">Pakai kode ini</button><button class="btn" id="spKMore" type="button" hidden>Lanjutkan sisa scene</button></div></div></div>
   <div id="spCodes"></div>`};
 Object.entries(SEC).forEach(([k,s])=>panel.insertAdjacentHTML('beforeend',`<div class="sec" id="sec-${k}">${s.subs.map(([sub])=>`<div class="sub" data-sub="${sub}">${H[sub]}</div>`).join('')}</div>`));
 /* events */
 panel.addEventListener('input',e=>{if(e.target.id==='spBookQ'){driveDraw();return}if(e.target.id==='spBookFind'){clearTimeout(panel._bf);panel._bf=setTimeout(bookFind,250);return}if(/^spBook/.test(e.target.id))return;if(/^sp_/.test(e.target.id)&&e.target.id!=='sp_prompt'){persist();build()}if(e.target.id==='spVeoModel')set('veoModel',e.target.value.trim())});
 panel.addEventListener('change',e=>{const id=e.target.id;if(id==='spOlSel'||id==='spOlModel'){set('olModel',e.target.value.replace(/ \(belum diunduh\)$/,'').trim());if(id==='spOlSel')$('#spOlModel').value='';olCheck()}if(id==='spClipEng'){set('clipEng',e.target.value);renderVeo()}if(id==='spS2vRes'){set('s2vRes',e.target.value);s2vEst()}if(id==='spS2vModel')set('s2vModel',e.target.value.trim());
  if(id==='spFalKey'){const k=e.target.value.trim();try{localStorage.setItem('studioShorts.fal',k)}catch(x){}e.target.value='';clipEngUI();toast(k?'Key fal.ai disimpan di browser ini.':'Key fal.ai dihapus.')}
  if(id==='spS2vPhoto'){const f=e.target.files&&e.target.files[0];e.target.value='';if(f)toJpeg(f,900).then(b64).then(u=>{try{localStorage.setItem('studioShorts.sps.photo',u)}catch(x){toast('Foto terlalu besar untuk disimpan; tetap dipakai sampai halaman dimuat ulang.')}clipEngUI();renderVeo()}).catch(x=>toast(x.message))}
  if(e.target.dataset&&e.target.dataset.s2vph!=null){const i=+e.target.dataset.s2vph,f=e.target.files&&e.target.files[0];e.target.value='';if(f){PHOTOS[i]=f;renderVeo()}}if(id==='spBookFile'){const f=e.target.files&&e.target.files[0];e.target.value='';if(f)loadBook(f)}if(id==='spBookSec')pickSec(e.target.value);
  if(id==='spBookOn'){bookSave({on:e.target.checked});bookShow();build();steps()}if(id==='spBookTitle'||id==='spBookAuthor'){bookSave({title:$('#spBookTitle').value.trim(),author:$('#spBookAuthor').value.trim()});build()}if(id==='spBookEx'){bookSave({excerpt:e.target.value});bookShow();build()}if(id==='spEng'){set('eng',e.target.value);engUI()}
  if((id==='spRTrans'||id==='spRCap')&&window.__remweb){const x=window.__remweb.OPT();x[id==='spRTrans'?'trans':'cap']=e.target.value;window.__remweb.saveOpt(x)}if(/^sp_/.test(e.target.id)&&e.target.id!=='sp_prompt'){persist();build()}});
 panel.addEventListener('keydown',e=>{if(e.target.id==='sp_topik'&&e.key==='Enter'){e.preventDefault();autoFill()}});
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='spAuto')autoFill();if(b.id==='spBookDrive')driveList();if(b.dataset.bkget)driveGet(b.dataset.bkget,b.dataset.bkname,b);if(b.dataset.bkhit)bookHit(+b.dataset.bkhit);if(b.id==='spBookAuto')bookAuto();
  if(b.id==='spBookClear'){set('book',null);DOCB=null;bookShow();build();bkInfo('Buku dilepas.')}if(b.id==='spAiFill')aiFill();if(b.id==='spGen')gen().catch(x=>toast(x.message));if(b.id==='spManOpen')manualOpen();if(b.id==='spToCreate')toCreate();if(b.id==='spOlCheck')olCheck();if(b.id==='spOlPull')olPull(b);if(b.id==='spKAll')codeGen(null);if(b.id==='spKRedo')codeGen(null,null,null,true);if(b.id==='spKUse')manualCodeUse();if(b.id==='spKMore'&&MAN&&MAN.target==='all')manualAsk(allPrompt(MAN.from),'all',`scene ${MAN.from+1}–${Math.min(RES.scenes.length,MAN.from+BATCH)}`,MAN.from);if(b.id==='spHF')exportHF();
  if(b.dataset.cgo!=null){const i=+b.dataset.cgo,q=(panel.querySelector(`[data-creq="${i}"]`)||{}).value||'';const s=RES&&RES.scenes[i];if(s&&s.code&&!q.trim()){toast('Tulis dulu perubahan yang diinginkan.');return}codeGen(i,q.trim(),false)}
  if(b.dataset.cfix!=null)codeGen(+b.dataset.cfix,'',true);if(b.dataset.cnew!=null){const i=+b.dataset.cnew;delete RES.scenes[i].code;codeGen(i,(panel.querySelector(`[data-creq="${i}"]`)||{}).value||'',false)}
  if(b.dataset.cdel!=null)dropCode(+b.dataset.cdel);if(b.dataset.csave!=null){const i=+b.dataset.csave;RES.scenes[i].code=panel.querySelector(`[data-ccode="${i}"]`).value;delete RES.scenes[i].codeErr;set('res',RES);renderCodes();kInfo(`Kode scene ${i+1} diterapkan.`)}if(b.id==='spManUse')manualUse();if(b.matches('[data-sppasteuse]')){const box=b.closest('.card'),ta=box.querySelector('[data-sppaste]'),inf=box.querySelector('[data-sppasteinfo]');if(!ta.value.trim()){inf.textContent='Kotak masih kosong.';return}try{useResult(parseJ(ta.value),'tempelan');ta.value='';inf.textContent='Naskah dipakai. Lihat hasilnya di Naskah, lalu lanjut ke Visual.';if(S.NAV.sub.spsnaskah==='prompt')S.go('spsnaskah','naskah')}catch(e){inf.textContent=e.message}}if(b.dataset.spgo)S.go(...b.dataset.spgo.split('/'));
  if(b.id==='spRender')renderAll().catch(x=>{toast(x.message);rInfo(x.message)});if(b.id==='spRSave'&&ROUT)S.saveFile(`${S.slugify(S.P.title||'video')}-remotion.mp4`,ROUT.blob);
  if(b.id==='spCopy')S.copyText($('#sp_prompt').value);if(b.dataset.veo)veo(b.dataset.veo,b);if(b.dataset.s2v)s2v(+b.dataset.s2v,b);if(b.id==='spS2vAll')s2vAll(b);if(b.id==='spS2vPhotoDel'){try{localStorage.removeItem('studioShorts.sps.photo')}catch(x){}clipEngUI();renderVeo()}if(b.dataset.veosave){const bl=BLOBS[b.dataset.veosave];if(bl)S.saveFile(`adegan-${+b.dataset.veosave+1}.mp4`,bl)}if(b.dataset.veouse)veoUse(b.dataset.veouse)});
 $('#spStage').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.spgo)S.go(...b.dataset.spgo.split('/'));if(b.id==='spToCreate')toCreate();if(b.dataset.spcopy)copyWhat(b.dataset.spcopy)});
 build();phone();result();renderVeo();engUI();renderCodes();bookShow();steps();
 const back=st.mode;new MutationObserver(()=>{set('mode',S.APPMODE==='sps'?S.NAV.sec:'')}).observe($('#subnav'),{childList:true});
 if(back&&SEC[back])S.go(back)}
mount();
/* Buat video uses this module's code scenes and AI clips: its scenes become the script here, keeping code already written for unchanged lines */
function fromCreate(){const P=S.P;if(!P.scenes.length)return null;const old=(RES&&RES.scenes)||[],k=P.kk||{};let sty='';try{sty=window.__kk&&window.__kk.styleName?window.__kk.styleName():''}catch(e){}
 const tl=[];try{S.buildTimeline();P.scenes.forEach((x,i)=>{const g=S.segOf(i);tl.push(g?[g.start,g.start+g.dur]:[0,0])})}catch(e){}
 RES={title:k.judul||P.title||'',choices:Object.assign({},RES&&RES.choices,{anim:sty||(RES&&RES.choices&&RES.choices.anim)||'',tone:k.gaya||''}),publish:(RES&&RES.publish)||{},
  scenes:P.scenes.map((x,i)=>{const o=old.find(y=>clean(y.voiceover)===String(x.narr||'').trim())||{};return Object.assign({},o,{voiceover:x.narr,onscreen_text:x.head,visual_prompt_en:(x.kp&&x.kp.prompt)||o.visual_prompt_en||'',start:Math.round(((tl[i]||[])[0]||0)*100)/100,end:Math.round(((tl[i]||[])[1]||0)*100)/100})})};
 set('res',RES);try{renderCodes();renderVeo();kBtn()}catch(e){}return RES}
window.__sps={open(){phone();result()},fromCreate,codeClips,hasCode:()=>!!(RES&&RES.scenes.some(x=>x.code)),
 /* per-scene access for the shared scene cards in Buat video › Adegan */
 get res(){return RES},codeGen,dropCode,same:()=>{try{return !!RES&&sameAsRes()}catch(e){return false}},busy:()=>KBUSY,
 preview:i=>{const x=RES&&RES.scenes[i];if(!x||!x.code)return '';const {W,H}=dims();return sandboxDoc(x.code,{W,H,d:sceneDur(i),pal:palOf(),scale:.25,mode:'preview'})},
 clipped:id=>!!((ST().clipHash||{})[id])};
}
