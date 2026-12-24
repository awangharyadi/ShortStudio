/* Studio Shorts · YouTube tools, ported from https://github.com/jakeschincariol/youtube-agent-skill
   hookscore.py, title.py, deadair.py, chapters.py, retention.py, swipe.py and hooks.json,
   with Indonesian word lists and patterns added next to the English ones. Pure functions.

MIT License

Copyright (c) 2026 Jake Schincariol

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(function(root){
const R=(s)=>new RegExp(s,'i');
/* 21 hook formulas: id, Indonesian name, shape, example, failure mode, English + Indonesian patterns */
const FORMULAS=[
['the-statistic','Statistik','Angka yang belum diketahui penonton, disebut datar, lalu akibatnya.','97% orang yang mulai channel berhenti sebelum video ke-30. Ini yang dilakukan 3% sisanya.','Gagal kalau angkanya samar atau tak bisa dicek. Sebut sumbernya.',['\\b\\d+(\\.\\d+)?\\s?%','\\b\\d+ (out of|in) \\d+\\b','\\b\\d{2,}(,\\d{3})+\\b','\\b\\d+ (dari|dalam) \\d+\\b','\\b\\d+(\\.\\d+)?\\s?persen\\b']],
['someone-elses-result','Hasil orang lain','Hasil orang yang disebut namanya, lalu caranya.','Channel ini naik dari 400 ke 200.000 subscriber dalam tujuh bulan dengan satu format. Aku petakan caranya.','Jangan mengarang angkanya. Kalau tak bisa menyebut channelnya, pakai formula lain.',['\\bthis (channel|guy|creator|account)\\b','\\bwent from .* to\\b','\\bin (a|one|two|three|\\d+) (week|month|year)s?\\b','\\b(channel|kreator|creator|akun|orang) ini\\b','\\bdari .* (jadi|menjadi)\\b','\\bdalam (satu|dua|tiga|\\d+) (minggu|bulan|tahun)\\b']],
['the-mistake','Kesalahan','Sebut kesalahan yang mungkin sedang dilakukan penonton sekarang.','Kamu mungkin masih menulis judul setelah videonya jadi. Itu terbalik.','Gagal kalau kesalahannya bukan milik penonton ini.',["\\byou('re| are) (probably |still )?(doing|making)\\b",'\\bthe (mistake|reason) (everyone|most people|nobody)\\b','\\bstop (doing )?\\b','\\b(kamu|anda|lo|kalian) (mungkin |masih )?(salah|melakukan|bikin)\\b','\\bkesalahan\\b','\\bberhenti\\b']],
['contrarian-flip','Membalik anggapan','Sebut saran yang umum dipercaya, lalu bantah.','Semua orang bilang upload tiap hari. Itu cara tercepat membunuh channel kecil.','Gagal kalau bantahannya tidak dibuktikan di video.',['\\beveryone (says|thinks|tells you)\\b','\\bis (actually )?wrong\\b','\\bnobody (tells|talks about)\\b','\\bsemua orang (bilang|mengira|ngira|nyuruh)\\b','\\b(itu |ternyata )salah\\b','\\b(nggak|tidak|gak) ada yang (bilang|bahas|membahas|ngasih tahu)\\b']],
['the-reveal','Pengungkapan','Janjikan hal spesifik akan ditunjukkan, lalu tunjukkan.','Aku tunjukkan prompt persis yang menulis semua judulku bulan ini.','Gagal kalau yang dijanjikan muncul terlalu lama.',["\\bI('m| am) going to show you\\b","\\bhere('s| is) (the|exactly)\\b",'\\bon screen\\b','\\b(aku|saya|gue|gw) (akan |mau )?(tunjukkan|tunjukin|kasih lihat|perlihatkan)\\b','\\b(ini|inilah) (dia|caranya|persisnya)\\b','\\bdi layar\\b']],
['the-superlative','Paling','Satu yang paling baik, buruk, atau cepat di kategorinya.','Ini satu-satunya pengaturan kamera yang tidak pernah aku ubah.','Gagal kalau "paling" tidak dibuktikan.',['\\bthe (best|worst|fastest|easiest|only)\\b','\\bnumber one\\b','\\bpaling \\w+\\b','\\bsatu-satunya\\b','\\bnomor satu\\b','\\bter(baik|buruk|cepat|mudah|murah|mahal)\\b']],
['the-clock','Jam berjalan','Batasi hasilnya dalam waktu.','Dalam 60 detik kamu bisa tahu kenapa video terakhirmu sepi.','Gagal kalau waktunya tidak ditepati.',['\\bin (the next )?\\d+ (seconds|minutes|hours)\\b','\\bby the end of this video\\b','\\bunder \\d+\\b','\\bdalam \\d+ (detik|menit|jam)\\b','\\bdi akhir video( ini)?\\b','\\b(kurang dari|di bawah) \\d+\\b']],
['i-tried-it','Aku sudah coba','Eksperimen pribadi dengan biaya yang disebut.','Aku upload tiap hari selama 30 hari supaya kamu tidak perlu.','Gagal kalau hasilnya tidak dibuka jujur.',['\\bI (tried|spent|tested|let|gave)\\b','\\bfor \\d+ (days|weeks|months)\\b',"\\bso you don'?t have to\\b",'\\b(aku|saya|gue|gw) (coba|nyoba|mencoba|habiskan|ngabisin|tes|uji|kasih)\\b','\\bselama \\d+ (hari|minggu|bulan)\\b','\\b(biar|supaya) (kamu|kalian|lo|anda) (nggak|tidak|gak) perlu\\b']],
['the-question','Pertanyaan','Tanyakan persis pertanyaan yang diketik penonton di pencarian.','Kenapa video kedua selalu lebih sepi dari video pertama?','Gagal kalau jawabannya sudah ketebak dari pertanyaannya.',['^(why|how|what|when|should|can|do|does|is)\\b','\\?\\s*$','^(kenapa|mengapa|bagaimana|gimana|apa|kapan|haruskah|bisakah|apakah)\\b']],
['the-before-after','Sebelum dan sesudah','Dua keadaan, satu potongan di antaranya.','Dulu thumbnail-ku begini. Sekarang begini. Bedanya satu aturan.','Gagal kalau perbedaannya tidak terlihat di layar.',['\\bbefore\\b.*\\bafter\\b','\\bthis was\\b.*\\bthis is\\b','\\bused to\\b','\\bsebelum\\b.*\\b(sesudah|setelah)\\b','\\bdulu\\b.*\\bsekarang\\b','\\bdulunya\\b']],
['the-teardown','Bedah','Bongkar hal nyata di depan publik.','Aku bedah video 2 juta view ini detik per detik.','Gagal kalau yang dibedah tidak disebut namanya.',['\\b(broke|break|breaking) (it )?down\\b','\\bteardown\\b','\\banalys(ed|is|e)\\b','\\bI pulled\\b','\\b(bedah|membedah|bongkar|membongkar|kupas|mengupas|analisis)\\b']],
['the-stack','Gabungan','Dua alat bernama digabung jadi satu hasil.','Notion ditambah satu prompt Gemini, dan rencana kontenku jadi 10 menit.','Gagal kalau salah satu alatnya tidak benar-benar dipakai.',['\\b\\w+ (plus|\\+) \\w+\\b','\\bcombine\\b','\\btogether\\b','\\b\\w+ ditambah \\w+\\b','\\bgabung(kan|in)?\\b','\\bdipadukan\\b']],
['the-warning','Peringatan','Biaya yang akan dibayar penonton kalau tidak mendengar.','Jangan upload video berikutnya sebelum mengecek satu angka ini.','Gagal kalau ancamannya dibesar-besarkan.',['\\bdo not\\b',"\\bdon'?t (upload|post|publish|start)\\b",'\\bbefore you\\b','\\bstop\\b','\\bjangan\\b','\\bsebelum (kamu|anda|lo|kalian)\\b']],
['the-list','Daftar','Kumpulan terhitung, jumlahnya di kalimat pertama.','3 pengaturan yang langsung menaikkan retensi Shorts-mu.','Gagal kalau jumlahnya besar dan isinya tipis.',['^\\d+ \\w+','\\b(here are|these are) \\d+\\b','\\b(ini|inilah|berikut) \\d+\\b']],
['the-receipt','Bukti','Tunjukkan buktinya dulu, jelaskan kemudian.','Ini tangkapan layar analitik video yang aku hapus minggu lalu.','Gagal kalau buktinya tidak benar-benar ditampilkan.',['\\bthis is (the|my)\\b','\\bscreenshot\\b','\\bproof\\b','\\breceipts?\\b','\\bini (dia |adalah )?(bukti|hasil|tangkapan layar|screenshot)\\b','\\bbukti(nya)?\\b']],
['the-insider','Orang dalam','Informasi dari dalam sebuah sistem.','Hampir tidak ada yang membuka tab ini di YouTube Studio.','Gagal kalau infonya sebenarnya umum.',['\\b(nobody|almost nobody|most people) (knows?|opens?|uses?)\\b','\\bhidden\\b','\\bburied\\b','\\b(hampir )?(nggak|tidak|gak) ada yang (tahu|buka|pakai|membuka|memakai)\\b','\\bjarang (orang|yang) tahu\\b','\\btersembunyi\\b']],
['the-impossible','Klaim mustahil','Sebut hal yang terdengar tidak benar, lalu buktikan.','Video ini dibuat tanpa kamera dan tanpa suaraku.','Gagal kalau buktinya tidak sekuat klaimnya.',['\\bwithout\\b','\\bnever\\b','\\bin one\\b','\\bzero\\b','\\btanpa\\b','\\b(tidak|nggak|gak) pernah\\b','\\bnol\\b','\\bdalam satu\\b']],
['the-comparison','Perbandingan','Dua pilihan bernama, satu pemenang.','CapCut lawan Premiere untuk Shorts: satu jelas lebih cepat.','Gagal kalau pemenangnya tidak disebut.',['\\bvs\\.?\\b','\\bversus\\b','\\bwhich (one )?(is|wins)\\b','\\bsame .* (three|two) ways\\b','\\blawan\\b','\\b(mana|siapa) yang (lebih|menang)\\b']],
['the-origin','Asal-usul','Dari mana sebuah hasil sebenarnya datang.','Semua video viral-ku berawal dari satu komentar.','Gagal kalau asalnya terlalu umum.',['\\bevery (video|post) .* starts\\b','\\bit all (starts|started)\\b','\\bthe (real )?reason\\b','\\bsemua(nya)? (berawal|dimulai)\\b','\\balasan (sebenarnya|sesungguhnya|utamanya)\\b']],
['the-deadline','Tenggat','Sesuatu berubah pada tanggal tertentu.','Mulai bulan depan, Shorts di atas 60 detik dihitung beda.','Gagal kalau tanggalnya tidak benar.',['\\b(this|next) (week|month|year)\\b','\\bis changing\\b','\\bno longer\\b','\\bas of\\b','\\b(minggu|bulan|tahun) (ini|depan)\\b','\\b(akan )?berubah\\b','\\bmulai (tanggal|besok|hari ini)\\b']],
['the-direct-address','Sapaan langsung','Sebut penonton yang tepat di enam kata pertama.','Kalau kamu punya channel di bawah seribu subscriber, ini untukmu.','Gagal kalau sapaannya terlalu luas.',['^if you\\b','\\bfor (anyone|everyone|people) who\\b','\\byou specifically\\b','^(kalau|jika|buat|untuk) (kamu|anda|lo|kalian)\\b','\\b(buat|untuk) (siapa pun|kamu yang|kalian yang|orang yang)\\b']]
].map(([id,name,shape,example,fails,match])=>({id,name,shape,example,fails,match:match.map(R)}));
const RULES=['Konfirmasi janji judul di kalimat pertama.','Satu ide. Hook yang membawa dua janji tidak menepati keduanya.','Spesifik mengalahkan besar: "400 ke 200.000 dalam tujuh bulan" lebih kuat dari "naik drastis".','Tunjukkan benda yang dijanjikan dalam 20 detik pertama.','Jangan buka dengan perkenalan diri; ajakan subscribe belum pantas di awal.'];

/* ---------- hookscore ---------- */
const set=s=>new Set(s.split(' '));
const H_FILLER=set('basically actually literally just really very so kind sort like guys hey welcome today video subscribe channel jadi sebenarnya cuma banget sangat gitu kayak halo selamat datang hari nah oke pokoknya');
const H_VAGUE=set('amazing incredible insane crazy huge massive game changer secret powerful ultimate best revolutionary mind blowing unbelievable gila keren rahasia terbaik dahsyat mantap ampuh ajaib sempurna epik luar biasa');
const CONCRETE=/\b(\d[\d,.]*\s?(%|k|m|x|s|h|rb|jt)?|\$\d|rp\s?\d|\d+\s?(second|minute|hour|day|week|month|year|detik|menit|jam|hari|minggu|bulan|tahun|ribu|juta)s?)\b/gi;
const YOU=/\b(you|your|you're|youre|yourself|kamu|anda|lo|lu|elo|kalian|kau|dirimu|kamulah)\b/gi;
const STAKE=/\b(lose|lost|wasting|waste|quit|fail|broke|cost|risk|before|stop|never|die|dying|dead|rugi|hilang|buang|gagal|bangkrut|biaya|risiko|sebelum|berhenti|jangan|mati|nyesel|menyesal|bahaya|salah|sia-sia)\b/gi;
const CURIOUS=/\b(why|how|what|which|until|before|but|nobody|almost|except|reason|actually|kenapa|mengapa|bagaimana|gimana|apa|mana|sampai|sebelum|tapi|tetapi|hampir|kecuali|alasan|ternyata|padahal)\b/gi;
const CLOSED=/\b(because|so that|which means|karena|sehingga|artinya|makanya)\b/i;
const words=t=>(String(t).toLowerCase().match(/[a-z0-9'%$.\-]+/g)||[]);
const cnt=(re,t)=>(String(t).match(re)||[]).length;
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
function specificity(t){const w=words(t);if(!w.length)return 0;let s=34+cnt(CONCRETE,t)*22-w.filter(x=>H_VAGUE.has(x)).length*16-w.filter(x=>H_FILLER.has(x)).length*5;s+=Math.min(18,6*String(t).split(/\s+/).slice(1).filter(x=>/^[A-Z]/.test(x)).length);return clamp(s)}
const MU_NOT=set('ilmu temu bertemu ketemu jamu menemu ramu meramu tamu');const muN=t=>words(t).filter(w=>/^[a-z]{2,}mu$/.test(w)&&!MU_NOT.has(w)&&w!=='kamu').length;
function address(t){const head=String(t).split(/\s+/).slice(0,6).join(' ');const first=(new RegExp(YOU.source,'i').test(head)||muN(head))?30:0;return clamp(26+(cnt(YOU,t)+muN(t))*20+first)}
function stakes(t){return clamp(22+cnt(STAKE,t)*26+(new RegExp(CONCRETE.source,'i').test(t)?14:0))}
function curiosity(t){return clamp(24+cnt(CURIOUS,t)*17+(String(t).trim().endsWith('?')?18:0)+(CLOSED.test(t)?-18:0))}
function brevity(t){const n=words(t).length;if(!n)return 0;if(n>=9&&n<=24)return 100;if(n<9)return Math.max(30,100-(9-n)*11);return Math.max(10,100-(n-24)*7)}
const PROPS=[['SPESIFIK',specificity],['SAPAAN',address],['TARUHAN',stakes],['PENASARAN',curiosity],['RINGKAS',brevity]];
const FIX={SPESIFIK:'ganti satu kata sifat dengan angka, nama, atau tanggal',SAPAAN:'sebut "kamu" di enam kata pertama',TARUHAN:'sebut apa ruginya kalau terus melakukan cara lama',PENASARAN:'buang separuh kalimat yang menjawab dirinya sendiri',RINGKAS:'9 sampai 24 kata. Baca keras-keras dan berhenti saat napas habis'};
function classify(t){let best=null,hits=0;FORMULAS.forEach(f=>{const n=f.match.filter(re=>re.test(t)).length;if(n>hits){best=f;hits=n}});return{formula:best?best.name:'Tak terklasifikasi',id:best?best.id:'',hits}}
const band=v=>v>=72?'KUAT':v>=55?'CUKUP':'LEMAH';
function hookScore(t){const parts={};PROPS.forEach(([k,fn])=>parts[k]=fn(t));const vals=Object.values(parts);const verdict=Math.round(.6*(vals.reduce((a,b)=>a+b,0)/vals.length)+.4*Math.min(...vals));const c=classify(t);const weakest=Object.keys(parts).reduce((a,b)=>parts[b]<parts[a]?b:a);return{hook:String(t).trim(),parts,verdict,band:band(verdict),...c,weakest,fix:FIX[weakest]}}

/* ---------- title.py ---------- */
const DESKTOP=60,MOBILE=40,HARD=100;
const T_VAGUE=set('amazing incredible insane crazy huge massive ultimate best powerful secret revolutionary mindblowing epic perfect complete everything gila keren rahasia terbaik dahsyat mantap ampuh ajaib sempurna epik lengkap segalanya');
const T_STOP=set('the a an of for to in on and or is are with your you my i this that it how what why yang dan di ke dari ini itu untuk dengan adalah cara kamu aku saya kenapa apa bagaimana gimana jadi akan bisa atau pada para si sang');
const tw=t=>(String(t).toLowerCase().match(/[a-z0-9']+/g)||[]);
function titleCheck(title,thumb){const t=String(title||'').trim(),n=[...t].length,issues=[],good=[];
 if(n>HARD)issues.push(['panjang',`${n} karakter; batas keras YouTube ${HARD}`]);else if(n>DESKTOP)issues.push(['panjang',`${n} karakter; pencarian desktop memotong di sekitar ${DESKTOP}`]);else good.push(`${n} karakter, masih di dalam batas desktop ${DESKTOP}`);
 if(n>MOBILE){const head=t.slice(0,MOBILE).replace(/\s+\S*$/,'');issues.push(['ponsel',`beranda ponsel hanya menampilkan sekitar "${head}…"; pastikan subjeknya masih terlihat`])}
 const caps=t.split(/\s+/).filter(w=>w.length>2&&w===w.toUpperCase()&&/[A-Z]/.test(w));if(caps.length>2)issues.push(['teriak',`${caps.length} kata huruf besar; dua adalah batas sebelum terbaca seperti spam`]);else if(caps.length)good.push(`${caps.length} kata huruf besar untuk penekanan`);
 const v=[...new Set(tw(t).filter(w=>T_VAGUE.has(w)))];if(/luar biasa/i.test(t))v.push('luar biasa');if(v.length)issues.push(['samar',`${v.join(', ')}; ganti dengan angka, nama, atau tanggal`]);
 const nums=t.match(/\d[\d,.]*%?/g)||[];if(nums.length)good.push(`memuat angka konkret (${nums.slice(0,3).join(', ')})`);else issues.push(['tanpa-angka','tidak ada angka, tanggal, atau nama; ini perbaikan tunggal yang paling andal']);
 if(t.endsWith('?'))good.push('ada pertanyaan terbuka di judul');
 if(!tw(t).slice(0,3).filter(w=>!T_STOP.has(w)).length)issues.push(['depan','tiga kata pertama semuanya pengisi; majukan subjeknya']);
 if(thumb){const a=new Set(tw(t).filter(w=>!T_STOP.has(w))),b=new Set(tw(thumb).filter(w=>!T_STOP.has(w)));const sh=[...a].filter(x=>b.has(x));if(sh.length)issues.push(['dobel',`teks sampul mengulang judul pada ${sh.sort().join(', ')}; sampul harus mengatakan yang tidak dikatakan judul`]);else good.push('judul dan teks sampul memakai kata berbeda');const nw=tw(thumb).length;if(nw>4)issues.push(['sampul-panjang',`${nw} kata di sampul; tiga adalah batas di ukuran beranda`])}
 return{title:t,thumb:thumb||'',chars:n,score:clamp(100-14*issues.length+4*good.length),issues,good}}

/* ---------- transcripts (srt, vtt, whisper json, Clipper words) ---------- */
function parseTs(s){s=String(s).trim().replace(',','.');const p=s.split(':');return p.length===3?(+p[0])*3600+(+p[1])*60+parseFloat(p[2]):(+p[0])*60+parseFloat(p[1])}
function loadCues(raw,name){raw=String(raw||'');if(/\.json$/i.test(name||'')||/^\s*[\[{]/.test(raw)){try{const d=JSON.parse(raw);const segs=Array.isArray(d)?d:(d.segments||[]);return segs.map(s=>[+s.start,+s.end,String(s.text||'').trim()]).filter(c=>c[2]&&isFinite(c[0]))}catch(e){}}
 const cues=[];let cur=null;raw.split(/\r?\n/).forEach(line=>{const m=line.match(/^\s*(\d[\d:.,]+)\s*-->\s*(\d[\d:.,]+)/);if(m){cur=[parseTs(m[1]),parseTs(m[2]),[]];cues.push(cur)}else if(cur&&line.trim()&&!/^\d+$/.test(line.trim())&&!/^WEBVTT/.test(line))cur[2].push(line.trim().replace(/<[^>]+>/g,''))});
 return cues.filter(c=>c[2].length).map(c=>[c[0],c[1],c[2].join(' ')])}
function wordsToCues(ws){const out=[];let cur=null;(ws||[]).forEach((w,i)=>{const t=String(w.t||w.w||'').trim();if(!t)return;const prev=ws[i-1];if(!cur||(prev&&w.s-prev.e>.6)||cur.n>=12||/[.?!]$/.test(cur.last||'')){cur={s:w.s,e:w.e,t:[],n:0};out.push(cur)}cur.t.push(t);cur.e=w.e;cur.n++;cur.last=t});return out.map(c=>[c.s,c.e,c.t.join(' ')])}

/* ---------- deadair.py ---------- */
const FILLER_ONLY=/^[\s,.\-]*((um+|uh+|er+|ah+|so|okay|ok|right|yeah|like|anyway|basically|actually|you know|i mean|let me see|hold on|e+h*|e+m+|h+m+|ehm|anu|jadi|oke|ya|nah|gitu|kayak|apa namanya|bentar|sebentar|terus|pokoknya|sebenarnya|intinya|gimana ya)[\s,.\-]*)+$/i;
const normW=t=>String(t).toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean);
function deadair(cues,floor=.45){if(!cues.length)return{cuts:[],dur:0,removed:0,out:0};const dur=cues[cues.length-1][1],cuts=[];
 cues.forEach(([s,e,t],i)=>{if(FILLER_ONLY.test(t))cuts.push({kind:'FILLER',start:s,end:e,why:t.trim().slice(0,48)});
  if(i){const gap=s-cues[i-1][1];if(gap>floor){const keep=floor/2;cuts.push({kind:'DEAD',start:+(cues[i-1][1]+keep).toFixed(3),end:+(s-keep).toFixed(3),why:`jeda ${gap.toFixed(2)} dtk`})}}
  if(t.trim()&&!FILLER_ONLY.test(t)){let j=i-1;while(j>=0&&(FILLER_ONLY.test(cues[j][2])||!cues[j][2].trim()))j--;if(j>=0){const a=normW(cues[j][2]).slice(0,5),b=normW(t).slice(0,5);if(a.length>=3&&a.join(' ')===b.join(' '))cuts.push({kind:'ULANG',start:cues[j][0],end:cues[j][1],why:`mengulang "${a.join(' ')}"`})}}});
 const c=cuts.filter(x=>x.end>x.start).sort((a,b)=>a.start-b.start);const removed=c.reduce((a,x)=>a+x.end-x.start,0);return{cuts:c,dur,removed,out:dur-removed}}

/* ---------- chapters.py ---------- */
const C_STOP=set('the a an of for to in on and or is are was were be been with this that it as at by from you your i my we our they them he she but so if then than there here what which who how when where why not no yes do does did just really very like about into over out up down can could will would should have has had get got make made go going went one two yang dan di ke dari ini itu untuk dengan adalah kamu aku saya kita kami mereka dia jadi akan bisa sudah belum juga lagi kalau karena tapi atau ada tidak nggak gak sama buat sih deh dong kan nya aja saja yaitu seperti kayak gitu begitu banget sangat lebih paling mau harus');
const kw=text=>new Set((String(text).toLowerCase().match(/[a-z']{4,}/g)||[]).filter(w=>!C_STOP.has(w)));
const mmss=t=>{t=Math.floor(t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`};
function chapters(cues,target=7){if(cues.length<6)return{valid:false,chapters:[],error:'Transkrip terlalu pendek untuk dibagi bab.'};const dur=cues[cues.length-1][1],cand=[];
 for(let i=1;i<cues.length;i++){const gap=cues[i][0]-cues[i-1][1];const kb=kw(cues.slice(Math.max(0,i-12),i).map(c=>c[2]).join(' ')),ka=kw(cues.slice(i,i+12).map(c=>c[2]).join(' '));const uni=new Set([...kb,...ka]);const inter=[...kb].filter(x=>ka.has(x)).length;const shift=uni.size?1-inter/uni.size:0;cand.push([gap*1.6+shift*3.2,cues[i][0],i])}
 cand.sort((a,b)=>b[0]-a[0]||b[1]-a[1]||b[2]-a[2]);const picked=[0],MIN=10;for(const [,t] of cand){if(picked.length>=target)break;if(picked.every(p=>Math.abs(t-p)>=MIN)&&dur-t>=MIN)picked.push(t)}picked.sort((a,b)=>a-b);
 const ch=picked.map((t,n)=>{const end=n+1<picked.length?picked[n+1]:dur;const text=cues.filter(c=>c[0]>=t&&c[1]<=end).map(c=>c[2]).join(' ');const k=[...kw(text)];const low=text.toLowerCase();k.sort((a,b)=>low.split(b).length-low.split(a).length);return{start:+t.toFixed(2),label:mmss(t),title:k.slice(0,3).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')||'Bagian',seconds:+(end-t).toFixed(2),text}});
 const valid=ch.length>=3&&ch[0].start===0&&ch.every(c=>c.seconds>=MIN);return{valid,chapters:ch,dur}}
function chapterCheck(list){const errs=[];if(list.length<3)errs.push('minimal 3 bab');if(!list.length||list[0].start!==0)errs.push('bab pertama harus 0:00');list.forEach((c,i)=>{const end=i+1<list.length?list[i+1].start:(list.dur||Infinity);if(end-c.start<10)errs.push(`bab ${c.label} kurang dari 10 detik`)});return errs}

/* ---------- retention.py ---------- */
function parseRetention(raw){const rows=[];String(raw||'').split(/\r?\n/).forEach(line=>{if(!line.trim())return;const semi=line.includes(';')||line.includes('\t');const cells=line.split(semi?/[;\t]/:/,/).map(c=>{c=c.trim().replace(/%/g,'').replace(/"/g,'');if(semi)c=c.replace(/\./g,'').replace(',','.');const v=parseFloat(c);return /^-?[\d.]+$/.test(c)&&isFinite(v)?v:null});const vals=cells.filter(v=>v!==null);if(vals.length>=2)rows.push([vals[0],vals[1]])});return rows}
function retention(rows,dur,cues){if(rows.length<8)return{error:'Butuh minimal 8 titik data dari CSV.'};const xs=rows.map(r=>r[0]),ys=rows.map(r=>r[1]);const pct=Math.max(...xs)<=100.5;const at=x=>pct&&dur?x/100*dur:x;
 const start=ys[0]||100;const cutoff=!pct?30:(dur?30/dur*100:10);const inHook=rows.filter(([x])=>x<=cutoff).map(r=>r[1]);const hookEnd=inHook.length?Math.min(...inHook):start;const hookLeak=start-hookEnd;
 const drops=[];for(let i=1;i<rows.length;i++){const d=ys[i-1]-ys[i],span=(xs[i]-xs[i-1])||1;drops.push([d/span,xs[i-1],xs[i],d])}drops.sort((a,b)=>b[0]-a[0]||b[1]-a[1]||b[2]-a[2]||b[3]-a[3]);
 const cliffs=drops.slice(0,5).filter(d=>d[3]>.8).map(([,a,b,d])=>({from:+a.toFixed(2),to:+b.toFixed(2),lost:+d.toFixed(2),sec:(!pct||dur)?+at(a).toFixed(1):null}));
 const mid=drops.filter(d=>d[1]>cutoff).map(d=>d[0]);const slide=mid.length?mid.reduce((a,b)=>a+b,0)/mid.length:0;
 if(cues&&cues.length)cliffs.forEach(c=>{if(c.sec==null)return;c.said=cues.filter(q=>q[0]<=c.sec+4&&q[1]>=c.sec-4).map(q=>q[2]).join(' ').slice(0,140)});
 return{points:rows.length,start,end:ys[ys.length-1],hookLeak:+hookLeak.toFixed(2),verdict:hookLeak<25?'sehat':hookLeak<40?'bocor':'parah',cliffs,slide:+slide.toFixed(3),pct}}

/* ---------- swipe.py ---------- */
function parseVideos(raw){raw=String(raw||'').trim();if(!raw)return[];if(/^[\[{]/.test(raw)){try{let d=JSON.parse(raw);if(!Array.isArray(d))d=d.videos||[];return d}catch(e){}}
 return raw.split(/\r?\n/).map(l=>{const p=l.split(l.includes('\t')?'\t':l.includes(';')?';':',').map(x=>x.trim());if(p.length<3)return null;let vi=-1;for(let i=p.length-1;i>0;i--){const n=p[i].replace(/[.,\s]/g,'');if(/^\d+$/.test(n)){vi=i;break}}if(vi<2)return null;return{channel:p[0],title:p.slice(1,vi).join(', '),views:+p[vi].replace(/[.,\s]/g,''),url:p[vi+1]||''}}).filter(Boolean)}
const median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):0};
function swipe(rows,lo=1.5){const by={};rows.forEach(r=>(by[r.channel||'?']=by[r.channel||'?']||[]).push(r));const out=[],thin=[];
 Object.entries(by).forEach(([ch,v])=>{const med=median(v.map(x=>+x.views||0));if(v.length<4){thin.push([ch,v.length]);return}v.forEach(x=>{const m=med?(+x.views||0)/med:0;out.push({channel:ch,title:x.title||'',views:+x.views||0,median:Math.round(med),multiple:+m.toFixed(2),formula:classify(x.title||'').formula,url:x.url||''})})});
 const res=out.filter(r=>r.multiple>=lo).sort((a,b)=>b.multiple-a.multiple);const counts={};res.forEach(r=>counts[r.formula]=(counts[r.formula]||0)+1);return{outliers:res,thin,counts,total:rows.length,channels:Object.keys(by).length}}

const api={FORMULAS,RULES,hookScore,titleCheck,classify,loadCues,wordsToCues,deadair,chapters,chapterCheck,parseRetention,retention,parseVideos,swipe,mmss,words};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.__ytlib=api;
})(typeof window!=='undefined'?window:globalThis);
