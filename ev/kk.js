/* Studio Shorts · Buat video dengan alur Ide → Naskah → Narasi (Google AI Studio) → Adegan → Ekspor (Flow Music) → Publikasi.
   Bagian lama (Skrip, Gaya, Audio) tetap ada di belakang; kartunya dipindah ke langkah yang memakainya. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$}=S,esc=S.esc,toast=m=>S.toast(m);const IN_ART=S.IN_ART;
const AIS='https://aistudio.google.com/generate-speech',FLOWM='https://www.flowmusic.app/',GEMW='https://gemini.google.com/app';
const IMG_M=['gemini-3.1-flash-image','gemini-2.5-flash-image'],TTS_M=['gemini-3.8-flash-tts','gemini-2.5-flash-preview-tts'];

/* ---------- data ---------- */
const KAT=['Pendidikan','Sejarah','Budaya','Sains','Kesehatan','Bisnis dan keuangan','Motivasi','Komedi','Horor dan misteri','Kuliner','Wisata','Teknologi','Religi','Anak-anak','Berita dan opini'];
const BHS=['Indonesia','Inggris','Jawa','Sunda','Betawi','Minang','Bali','Bugis','Banjar','Madura','Batak','Aceh','Melayu'];
const LOGAT={Jawa:'logat Jawa yang luwes',Sunda:'logat Sunda yang halus',Betawi:'logat Betawi yang ceplas-ceplos',Minang:'logat Minang',Bali:'logat Bali',Bugis:'logat Bugis',Banjar:'logat Banjar',Madura:'logat Madura',Batak:'logat Batak yang tegas',Aceh:'logat Aceh',Melayu:'logat Melayu'};
const FMT=['Otomatis','Penjelasan','Daftar (top N)','Cerita','Fakta unik','Mitos vs fakta','Tutorial','Perbandingan','POV','Dongeng'];
const GAYA={'Santai ngobrol':'teman yang bercerita sambil ngopi','Bersemangat':'kreator yang antusias','Tenang dan hangat':'pendongeng yang menenangkan','Dramatis':'narator film dokumenter','Lucu':'komika yang jenaka','Misterius':'narator kisah misteri','Formal berita':'pembaca berita','Mendongeng':'pendongeng anak-anak'};
const DURS=[[30,'30 detik'],[45,'45 detik'],[60,'1 menit'],[90,'1,5 menit'],[120,'2 menit'],[180,'3 menit'],[300,'5 menit'],[480,'8 menit'],[600,'10 menit'],[900,'15 menit']];
const MOODS=['Otomatis','Ceria','Tenang','Haru','Epik','Misterius','Lucu','Tradisional','Romantis','Tegang'];
const ALAT={Sunda:'kecapi suling dan gamelan degung',Jawa:'gamelan Jawa yang lembut',Bali:'gamelan Bali',Minang:'talempong dan saluang',Betawi:'gambang kromong',Batak:'gondang dan sulim',Melayu:'gambus dan akordeon Melayu',Bugis:'kecapi Bugis',Banjar:'panting Banjar',Aceh:'rapai dan serune kalee',Madura:'saronen Madura'};
const VOICES=[['Sulafat','hangat'],['Sadaltager','berwawasan'],['Gacrux','dewasa'],['Achird','ramah'],['Callirrhoe','santai'],['Zubenelgenubi','kasual'],['Puck','ceria'],['Fenrir','bersemangat'],['Laomedeia','ceria'],['Sadachbia','lincah'],['Leda','muda'],['Charon','informatif'],['Rasalgethi','informatif'],['Kore','tegas'],['Orus','tegas'],['Alnilam','mantap'],['Algenib','serak'],['Enceladus','berbisik'],['Vindemiatrix','lembut'],['Achernar','lembut'],['Despina','halus'],['Algieba','halus'],['Iapetus','jernih'],['Erinome','jernih'],['Zephyr','cerah'],['Autonoe','cerah'],['Aoede','ringan'],['Umbriel','santai'],['Pulcherrima','lugas'],['Schedar','datar']];
const REC={'Santai ngobrol':['Achird','Callirrhoe','Zubenelgenubi'],'Bersemangat':['Puck','Fenrir','Laomedeia'],'Tenang dan hangat':['Sulafat','Vindemiatrix','Achernar'],'Dramatis':['Algenib','Gacrux','Alnilam'],'Lucu':['Puck','Sadachbia','Leda'],'Misterius':['Enceladus','Charon','Algenib'],'Formal berita':['Charon','Rasalgethi','Kore'],'Mendongeng':['Sulafat','Sadaltager','Gacrux']};
const JT=['Otomatis','Manusia','Tokoh nyata','Legenda atau mitos','Hewan','Maskot'],JB=['Benda','Lokasi','Suasana'];
const VIS=[['Ilustrasi 2D',[['kartun','Kartun flat','kartun 2D flat, garis bersih, warna cerah'],['anime','Anime','anime Jepang, cel shading, mata ekspresif'],['animelembut','Anime lukis lembut','latar anime dilukis tangan, langit cerah, cahaya hangat'],['webtoon','Webtoon','komik web berwarna, garis tipis, bayangan lembut'],['komik','Komik','komik dengan tinta tebal dan arsiran'],['manga','Manga hitam putih','manga hitam putih dengan screentone'],['kartun90','Kartun retro 90-an','kartun TV 90-an, garis tebal, warna jenuh'],['vektor','Vektor minimalis','ilustrasi vektor minimalis, bentuk geometris'],['garis','Line art','gambar garis hitam tipis di latar putih'],['doodle','Doodle papan tulis','gambar tangan spidol di papan tulis putih'],['stickman','Stickman','figur stickman hitam sederhana di latar putih'],['pixel','Pixel art','pixel art retro 16-bit'],['stiker','Stiker lucu','stiker die-cut dengan pinggiran putih tebal']]],
 ['Lukisan & gambar',[['catair','Cat air','lukisan cat air lembut'],['minyak','Lukisan minyak','lukisan cat minyak dengan sapuan kuas tebal'],['gouache','Buku cerita anak','ilustrasi buku anak dengan cat gouache'],['impresionis','Impresionis','sapuan kuas pendek, cahaya berkilau'],['pointilis','Pointilis','lukisan titik-titik warna'],['lukdigital','Lukisan digital','lukisan digital semi-realis yang halus'],['sketsa','Sketsa pensil','sketsa pensil grafit dengan arsiran'],['arang','Arang','gambar arang kontras dengan noda lembut'],['pastel','Pastel kapur','pastel kapur lembut di kertas bertekstur'],['krayon','Krayon anak','gambar krayon ala anak-anak'],['kapur','Papan kapur','gambar kapur putih di papan tulis hijau'],['tinta','Lukisan tinta','lukisan tinta Asia hitam putih dengan sapuan kuas']]],
 ['Cetak & kertas',[['kolase','Kolase kertas','kolase potongan kertas bertekstur'],['papercut','Kertas berlapis','potongan kertas berlapis dengan bayangan'],['origami','Origami','dunia dari kertas lipat origami'],['ukiyoe','Cetak kayu Jepang','cetak kayu ukiyo-e, warna kalem, garis tegas'],['linocut','Cukil lino','cetak cukil hitam putih dengan goresan pahat'],['popart','Pop art','pop art warna mencolok dan titik halftone'],['riso','Risograf','cetak risograf dua warna bertekstur'],['posterretro','Poster retro','poster pertengahan abad 20, warna terbatas'],['artdeco','Art deco','art deco geometris dengan garis emas'],['emas','Mewah emas hitam','elegan emas dan hitam, kesan mewah']]],
 ['Nusantara',[['batik','Nusantara modern','ilustrasi modern bermotif batik dan wayang'],['wayang','Wayang kulit','siluet wayang kulit di kelir yang bercahaya'],['relief','Relief candi','pahatan relief batu seperti dinding candi'],['bali','Lukisan Bali klasik','lukisan Bali klasik warna tanah, padat ornamen'],['posterjadul','Poster bioskop jadul','poster film lukisan tangan era 70-an']]],
 ['3D & kerajinan',[['clay','Claymation 3D','claymation 3D dari plastisin, tekstur sidik jari, pencahayaan studio lembut'],['3dlembut','Animasi 3D lembut','animasi 3D bergaya film keluarga, karakter imut, pencahayaan hangat'],['render3d','Render 3D realistis','render 3D detail dengan cahaya global'],['vinyl','Figur mainan vinyl','figur mainan vinyl mengilap'],['lowpoly','Low poly','3D low poly dengan warna pastel'],['voxel','Voxel','dunia kubus voxel'],['bata','Mainan bata plastik','dunia dari mainan bata plastik'],['flanel','Boneka flanel','kerajinan kain flanel dengan jahitan'],['rajut','Rajutan','dunia dari benang rajut wol'],['kaca','Kaca dan kristal','patung kaca bening yang berkilau'],['miniatur','Miniatur diorama','diorama miniatur tilt-shift seperti mainan'],['isometrik','Isometrik 3D','ilustrasi isometrik 3D yang rapi']]],
 ['Realistis',[['foto','Foto realistis','foto realistis, lensa 35mm, cahaya alami'],['sinema','Sinematik','still film sinematik, color grading teal-oranye, kedalaman bidang dangkal'],['potret','Potret bokeh','potret lensa 85mm, latar blur lembut'],['goldenhour','Golden hour','cahaya matahari sore keemasan'],['malamhujan','Malam hujan','malam berhujan, pantulan lampu kota'],['vintage','Dokumenter vintage','foto dokumenter lawas, grain film, warna pudar'],['polaroid','Polaroid','foto instan polaroid, warna hangat pudar'],['vhs','Rekaman VHS','rekaman kaset VHS 90-an, garis scan'],['sepia','Sepia kuno','foto sepia awal 1900-an, goresan film'],['noir','Hitam putih','foto hitam putih kontras tinggi'],['siluet','Siluet senja','siluet gelap di langit senja']]],
 ['Retro & futuristik',[['neon','Neon futuristik','dunia futuristik dengan cahaya neon'],['synthwave','Synthwave 80-an','matahari retro, grid neon, ungu dan magenta'],['vaporwave','Vaporwave','pastel merah muda dan biru muda, estetika internet 90-an'],['cyberpunk','Cyberpunk','kota masa depan gelap dengan neon kuning dan magenta'],['glitch','Glitch digital','efek rusak digital, warna bergeser'],['steampunk','Steampunk','mesin uap, roda gigi kuningan, nuansa abad 19']]],
 ['Suasana & lainnya',[['fantasi','Fantasi epik','lukisan digital fantasi epik'],['dongeng','Dongeng ajaib','dunia dongeng yang bercahaya dan berkilau'],['horor','Horor gelap','suasana horor gelap, kabut, warna pucat'],['mural','Mural grafiti','mural cat semprot di dinding bata'],['cetakbiru','Cetak biru','gambar teknik garis putih di kertas biru'],['petakuno','Peta kuno','gambar tinta di perkamen tua'],['infografis','Infografis','infografis datar dengan ikon dan diagram']]],
 ['Gaya sendiri',[['sendiri','Tulis gaya sendiri','gambarkan gaya visual dengan kata-katamu sendiri']]]];
const VISALL=VIS.flatMap(g=>g[1]);
const VIS_EN={kartun:'flat 2D cartoon, clean lines, bright colors',anime:'Japanese anime, cel shading, expressive eyes',animelembut:'soft hand-painted anime background art, lush skies, warm light',webtoon:'full-color webtoon comic art, thin clean lines, soft gradient shading',komik:'comic book art, bold ink lines, hatching',manga:'black and white manga, screentone shading, ink lines',kartun90:'1990s TV cartoon, thick outlines, saturated colors',vektor:'minimalist vector illustration, geometric shapes',garis:'clean black line art on white, no shading',doodle:'hand-drawn marker doodle on a white board',stickman:'simple black stick figure on white background',pixel:'retro 16-bit pixel art',stiker:'cute die-cut sticker illustration with thick white border',
 catair:'soft watercolor painting',minyak:'oil painting with thick brush strokes',gouache:'gouache children\'s picture book illustration, matte texture',impresionis:'impressionist painting, short visible brush strokes, shimmering light',pointilis:'pointillism painting made of small dots of color',lukdigital:'semi-realistic digital painting, smooth brushwork',sketsa:'graphite pencil sketch with cross-hatching on paper',arang:'charcoal drawing, strong contrast, smudged shading',pastel:'soft chalk pastel drawing on textured paper',krayon:'child\'s wax crayon drawing on white paper',kapur:'white chalk drawing on a green chalkboard',tinta:'East Asian ink wash painting, black ink brush strokes on rice paper',
 kolase:'textured paper cut-out collage',papercut:'layered paper cut art with soft drop shadows',origami:'origami folded paper world',ukiyoe:'Japanese ukiyo-e woodblock print, muted colors, bold outlines',linocut:'black and white linocut print with carved lines',popart:'pop art, bold flat colors, halftone dots',riso:'two-color risograph print, grainy texture, slight misregistration',posterretro:'mid-century retro poster, limited color palette',artdeco:'art deco style, geometric patterns, gold lines on black',emas:'elegant gold and black luxury style',
 batik:'modern Indonesian illustration with batik and wayang motifs',wayang:'Javanese wayang kulit shadow puppet silhouettes on a glowing screen',relief:'carved stone bas-relief like an ancient Javanese temple wall',bali:'classical Balinese painting, earthy colors, dense ornament',posterjadul:'hand-painted 1970s Indonesian cinema poster',
 clay:'3D claymation, plasticine texture, soft studio lighting',['3dlembut']:'stylized 3D family animation film look, cute characters, warm lighting',render3d:'detailed photoreal 3D render, global illumination',vinyl:'glossy vinyl designer toy figures',lowpoly:'pastel low poly 3D',voxel:'voxel art, world made of small cubes',bata:'world built from plastic toy building bricks',flanel:'felt craft with visible stitching',rajut:'knitted wool yarn world, cozy texture',kaca:'clear glass and crystal sculpture, refractions',miniatur:'tilt-shift miniature diorama like toys',isometrik:'clean isometric 3D illustration',
 foto:'photorealistic photo, 35mm lens, natural light',sinema:'cinematic film still, teal and orange grading, shallow depth of field',potret:'portrait photo, 85mm lens, creamy bokeh background',goldenhour:'golden hour photo, warm low sun, long shadows',malamhujan:'rainy night photo, wet streets, neon reflections',vintage:'vintage documentary photo, film grain, faded colors',polaroid:'instant polaroid photo, warm faded colors',vhs:'1990s VHS camcorder footage, scan lines, color bleed',sepia:'early 1900s sepia photograph, film scratches',noir:'high-contrast black and white photo',siluet:'dark silhouettes against a sunset sky',
 neon:'futuristic neon-lit world',synthwave:'1980s synthwave, retro sun, neon grid, purple and magenta',vaporwave:'vaporwave aesthetic, pastel pink and cyan, 90s internet',cyberpunk:'cyberpunk city at night, yellow and magenta neon, rain',glitch:'digital glitch art, RGB shift, corrupted pixels',steampunk:'steampunk, brass gears, steam machines, Victorian era',
 fantasi:'epic fantasy digital painting',dongeng:'magical fairy tale world, soft glow, sparkles',horor:'dark horror atmosphere, fog, desaturated colors',mural:'spray-paint graffiti mural on a brick wall',cetakbiru:'technical blueprint drawing, white lines on blue grid',petakuno:'antique ink drawing on old parchment map',infografis:'flat infographic with icons and diagrams'};
const DEF={visual:'kartun',visCustom:'',topik:'',judul:'',judulOpts:[],ideOpts:[],arahan:'',kategori:'Pendidikan',bahasa:'Indonesia',arti:false,tokoh:[],benda:[],mode:'narasi',format:'Otomatis',gaya:'Santai ngobrol',durasi:0,seri:{on:false,n:3,cur:1},naskah:'',bahan:'',voice:'Sulafat',voice2:'Puck',trim:{mode:'asli',max:.45},sceneDur:3.5,kartu:true,mood:'Otomatis',mprompt:'',thumb:{mode:'auto',utama:'',pendukung:'',arahan:'',prompt:'',src:'ai',sc:-1},yt:{judul:'',deskripsi:'',tags:''}};
const K=()=>{const P=S.P;if(!P.kk||typeof P.kk!=='object')P.kk={};const k=P.kk;for(const x in DEF)if(k[x]===undefined)k[x]=JSON.parse(JSON.stringify(DEF[x]));return k};
/* the project name follows the video title until the user types a name of their own */
function syncTitle(){try{const P=S.P,k=P.kk||{};const t=String(k.judul||k.topik||'').replace(/\*/g,'').replace(/\s+/g,' ').trim().slice(0,80);
 if(!t||(P.title&&!P.titleAuto&&P.title.trim()))return false;if(P.title===t)return false;P.title=t;P.titleAuto=true;const el=document.getElementById('projTitle');if(el&&document.activeElement!==el)el.value=t;return true}catch(e){return false}}
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{syncTitle();try{S.changed(false)}catch(e){}},400)};
{const pt=document.getElementById('projTitle');if(pt)pt.addEventListener('input',()=>{S.P.titleAuto=!pt.value.trim()})}
const uid=()=>Math.random().toString(36).slice(2,9);
const opts=(list,cur)=>list.map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return `<option value="${esc(String(v))}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`}).join('');
const tgtDur=()=>K().durasi||(S.P.aspect==='16:9'?300:60);
const fmtS=s=>s>=60?`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`:`${s.toFixed(1)} dtk`;
const info=(id,t)=>{const e=$('#'+id);if(e)e.textContent=t};
const styleName=()=>{const k=K();if(k.visual==='sendiri')return String(k.visCustom||'').trim()||'illustration';const v=VISALL.find(x=>x[0]===k.visual)||VISALL[0];return VIS_EN[v[0]]||v[1]};
const job=(l,o)=>window.__job?window.__job.start(l,o||{}):{end(){}};

/* ---------- AI ---------- */
const aiOn=()=>{try{return S.aiOK()}catch(e){return false}};
async function ai(prompt){if(!aiOn()&&!(S.aiEnsure&&await S.aiEnsure()))throw new Error(IN_ART?'AI belum tersedia di halaman ini.':'Aktifkan AI dulu di Clipper › Setelan › AI (mis. Gemini).');return S.aiJSON(prompt)}
const gKey=()=>!IN_ART&&S.CS&&S.CS.keys&&String(S.CS.keys.gemini||'').trim();
async function gem(models,body){const k=gKey();if(!k)throw Object.assign(new Error('Butuh API key Gemini di versi lokal.'),{manual:1});let last='';
 for(const m of models){let r,j={};try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(body)});j=await r.json().catch(()=>({}))}catch(e){throw new Error('Tidak bisa menghubungi Gemini. Periksa internet.')}
  if(r.ok)return j;last=(j.error&&j.error.message)||('HTTP '+r.status);if(r.status!==404&&!/not found|not supported/i.test(last))break}
 throw new Error('Gemini: '+last.slice(0,200))}
const b64=blob=>new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]);fr.onerror=no;fr.readAsDataURL(blob)});
const fromB64=(d,type)=>{const bin=atob(d);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'application/octet-stream'})};
/* image engines: Gratis (Pollinations, tanpa key), Gemini (butuh billing), Manual (salin prompt, unggah) */
const ENGS=[['free','Gratis (Pollinations)'],['gemini','Gemini (berbayar)'],['manual','Manual']];
const imgEng=()=>{let e='';try{e=localStorage.getItem('studioShorts.imgEng')||''}catch(x){}if(IN_ART)return 'manual';if(e==='gemini'&&!gKey())e='';return e||'free'};
const setEng=e=>{try{localStorage.setItem('studioShorts.imgEng',e)}catch(x){}};
const DIMS={'9:16':[576,1024],'16:9':[1024,576],'1:1':[1024,1024],'4:5':[816,1020]};
async function cropMark(b,w,h){const im=await createImageBitmap(b);const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');const sh=im.height*.92,sc=Math.max(w/im.width,h/sh);c.drawImage(im,(w-im.width*sc)/2,(h-sh*sc)/2,im.width*sc,im.height*sc);return await new Promise(r=>cv.toBlob(r,'image/jpeg',.92))}
/* Pollinations free tier: 1 image per 45 s per network. Without a key we queue and wait our turn; a key lifts the limit */
const pollKey=()=>{try{return localStorage.getItem('studioShorts.pollKey')||''}catch(e){return ''}};
let freeLast=0,freeWait=null;const sleepS=(n,cb)=>new Promise(res=>{let t=Math.ceil(n);const tick=()=>{if(cb)cb(t);if(t--<=0)return res();setTimeout(tick,1000)};tick()});
async function freeImage(prompt,aspect,seed,onWait){const [w,h]=DIMS[aspect]||DIMS['9:16'];const H2=Math.min(1024,Math.round(h/.92)),W2=Math.round(w*H2*.92/h),key=pollKey();
 const url=`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.replace(/\s+/g,' ').slice(0,1400))}?width=${W2}&height=${H2}&nologo=true&model=flux&seed=${seed||1}${key?`&token=${encodeURIComponent(key)}`:''}`;
 while(freeWait)await freeWait;let done;freeWait=new Promise(r=>done=r);
 try{let last='';for(let a=0;a<8;a++){if(!key){const gap=46-(Date.now()-freeLast)/1000;if(gap>0)await sleepS(gap,onWait)}
   let r;try{r=await fetch(url)}catch(e){last='tidak bisa terhubung';await sleepS(3);continue}
   if(r.ok){const b=await r.blob();freeLast=Date.now();if(/^image\//.test(b.type)&&b.size>4000)return await cropMark(b,w,h);last='gambar kosong';continue}
   const tx=await r.text().catch(()=>'');if(r.status===402||r.status===429){const n=+((tx.match(/Retry after\s*(\d+)/i)||[])[1]||45);freeLast=Date.now()-(45-n)*1000;continue}
   last='HTTP '+r.status;await sleepS(3)}
  throw new Error('Gambar gratis gagal ('+last+'). Coba lagi sebentar.')}finally{freeWait=null;done()}}
async function makeImage(prompt,refs,aspect,seed,onWait){const e=imgEng();if(e==='manual')throw Object.assign(new Error('manual'),{manual:1});
 if(e==='gemini'){try{return await gemImage(prompt,refs,aspect)}catch(x){if(/quota|kuota|billing|limit|429/i.test(x.message)){setEng('free');toast('Gambar Gemini butuh billing aktif. Pindah ke mesin gratis.');syncEng()}else throw x}}
 return freeImage(prompt,aspect,seed,onWait)}
function syncEng(){const e=imgEng();$$('[data-keng]').forEach(b=>b.classList.toggle('on',b.dataset.keng===e));info('kkAHint',{free:`Gratis tanpa API key, ${pollKey()?'tanpa antre karena memakai API key Pollinations':'tapi antre 1 gambar tiap 45 detik (video 1 menit sekitar 10–15 menit)'}. Wajah tokoh dijaga lewat deskripsi yang sama di tiap prompt, jadi bisa sedikit berbeda antar adegan.`,gemini:'Gemini memakai gambar acuan tokoh, jadi wajahnya paling konsisten. Butuh billing aktif di Google AI Studio.',manual:'Salin prompt tiap adegan ke Gemini atau Google Flow, unduh gambarnya, lalu tekan Unggah di adegan itu.'}[e]);
 const a=$('#kkAAll');if(a)a.hidden=e==='manual';const pw=$('#kkPKW');if(pw){pw.hidden=e!=='free';const pk=$('#kkPK');if(pk&&document.activeElement!==pk)pk.value=pollKey()}}
const seedOf=()=>{const k=K();if(!k.seed){k.seed=1+Math.floor(Math.random()*99999);save()}return k.seed};
async function gemImage(prompt,refs,aspect){const parts=[];for(const r of refs.slice(0,6))parts.push({inlineData:{mimeType:r.type||'image/png',data:await b64(r)}});parts.push({text:prompt});
 const j=await gem(IMG_M,{contents:[{role:'user',parts}],generationConfig:{responseModalities:['IMAGE'],imageConfig:{aspectRatio:aspect}}});
 const c=(j.candidates||[])[0]||{};const im=((c.content||{}).parts||[]).find(x=>x.inlineData&&/image/.test(x.inlineData.mimeType||''));
 if(!im)throw new Error('Gemini tidak memberi gambar ('+(c.finishReason||(j.promptFeedback&&j.promptFeedback.blockReason)||'kosong')+').');return fromB64(im.inlineData.data,im.inlineData.mimeType)}
function wavOf(chunks,sr){const n=chunks.reduce((a,c)=>a+c.length,0);const h=new DataView(new ArrayBuffer(44));const w=(o,s)=>{for(let i=0;i<4;i++)h.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');h.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,sr,true);h.setUint32(28,sr*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,n,true);return new Blob([h.buffer,...chunks],{type:'audio/wav'})}
async function gemTTS(text,style,cfg){const temperature=EXP[cfg.exp]||1;const speechConfig=cfg.multi?{multiSpeakerVoiceConfig:{speakerVoiceConfigs:cfg.multi.map(([sp,v])=>({speaker:sp,voiceConfig:{prebuiltVoiceConfig:{voiceName:v}}}))}}:{voiceConfig:{prebuiltVoiceConfig:{voiceName:cfg.voice}}};
 const j=await gem(TTS_M,{contents:[{role:'user',parts:[{text}]}],generationConfig:{responseModalities:['AUDIO'],temperature,speechConfig}});
 const a=((((j.candidates||[])[0]||{}).content||{}).parts||[]).find(x=>x.inlineData);if(!a)throw new Error('Gemini tidak memberi audio.');
 const sr=+(((a.inlineData.mimeType||'').match(/rate=(\d+)/)||[])[1]||24000);return {u8:new Uint8Array(await fromB64(a.inlineData.data).arrayBuffer()),sr}}

/* ---------- reference images (tokoh, benda) ---------- */
const REF=new Map();
async function refBlob(id){if(REF.has(id))return REF.get(id);let b=null;try{b=await S.mGet('kkref:'+id)}catch(e){}if(b){REF.set(id,b);return b}return null}
const refURL=new Map();async function refSrc(id){const b=await refBlob(id);if(!b)return '';if(!refURL.has(id))refURL.set(id,URL.createObjectURL(b));return refURL.get(id)}
async function setRef(id,blob){REF.set(id,blob);if(refURL.has(id)){URL.revokeObjectURL(refURL.get(id));refURL.delete(id)}await S.mPut('kkref:'+id,blob)}
const refPrompt=(it,kind)=>kind==='tokoh'?`${styleName()}. Character reference sheet of ${it.nama||'the main character'}${it.jenis&&it.jenis!=='Otomatis'?` (${it.jenis})`:''}: ${it.desc||'main character of the video'}. One character, full body, facing the camera, neutral pose, plain light background, no text. Visual style: ${styleName()}.`
 :`${styleName()}. Reference image of a ${String(it.jenis||'benda')==='Lokasi'?'location':String(it.jenis)==='Suasana'?'mood and atmosphere':'object'}: ${it.nama||''}. ${it.desc||''}. No people, no text. Visual style: ${styleName()}.`;

/* ---------- audio analysis: pauses, trimming, timing ---------- */
let ORIG=null;
async function origBuf(){if(ORIG)return ORIG;try{const b=await S.mGet('kkorig');if(b){ORIG=await S.decode(await b.arrayBuffer());return ORIG}}catch(e){}return S.FULL||null}
function analyze(buf){const sr=buf.sampleRate,ch=buf.numberOfChannels,n=buf.length,hop=Math.max(1,Math.round(sr*.02)),F=Math.ceil(n/hop);const rms=new Float32Array(F);let peak=0;const d=[];for(let c=0;c<ch;c++)d.push(buf.getChannelData(c));
 for(let f=0;f<F;f++){let s=0,cnt=0;const e=Math.min(n,(f+1)*hop);for(let i=f*hop;i<e;i+=2){let v=0;for(let c=0;c<ch;c++)v+=d[c][i];v/=ch;s+=v*v;cnt++}const r=Math.sqrt(s/Math.max(1,cnt));rms[f]=r;if(r>peak)peak=r}
 const th=Math.max(peak*.03,.002),runs=[];let a=-1;for(let f=0;f<=F;f++){const sil=f<F&&rms[f]<th;if(sil&&a<0)a=f;if(!sil&&a>=0){const t0=a*hop/sr,t1=Math.min(n,f*hop)/sr;if(t1-t0>=.14||a===0||f===F)runs.push([t0,t1]);a=-1}}
 return {runs,dur:buf.duration}}
function cutsFor(an,max){const out=[];for(const [a,b] of an.runs){if(a<=.001){if(b-a>.15)out.push([a,b-.15]);continue}if(b>=an.dur-.001){if(b-a>.3)out.push([a+.3,b]);continue}if(b-a>max)out.push([a+max/2,b-max/2])}return out}
const trimLen=(an,max)=>an.dur-cutsFor(an,max).reduce((s,[a,b])=>s+(b-a),0);
function trimBuf(buf,an,max){const sr=buf.sampleRate,ch=buf.numberOfChannels,cuts=cutsFor(an,max).map(([a,b])=>[Math.round(a*sr),Math.round(b*sr)]);const keep=[];let p=0;for(const [a,b] of cuts){if(a>p)keep.push([p,a]);p=b}if(p<buf.length)keep.push([p,buf.length]);
 const len=keep.reduce((s,[a,b])=>s+b-a,0),out=new AudioBuffer({length:Math.max(1,len),numberOfChannels:ch,sampleRate:sr}),fd=Math.round(sr*.008);
 for(let c=0;c<ch;c++){const src=buf.getChannelData(c),dst=out.getChannelData(c);let o=0;keep.forEach(([a,b],k)=>{dst.set(src.subarray(a,b),o);const L=b-a;for(let i=0;i<Math.min(fd,L);i++){if(k>0)dst[o+i]*=i/fd;if(k<keep.length-1)dst[o+L-1-i]*=i/fd}o+=L})}return out}
function autoMax(an,T){if(trimLen(an,1.2)<=T)return 1.2;let lo=.08,hi=1.2;if(trimLen(an,lo)>T)return lo;for(let i=0;i<20;i++){const m=(lo+hi)/2;if(trimLen(an,m)<=T)lo=m;else hi=m}return lo}

/* ---------- naskah → adegan ---------- */
const clean=(t,dialog)=>S.stripDir?S.stripDir(t,{dialog}):String(t||'').replace(/\[[^\]]*\]/g,' ');
const cleanLine=t=>clean(t,true).replace(/\s+/g,' ').trim();
function lines(){const k=K(),txt=String(k.naskah||'');if(k.mode!=='dialog')return [{who:'',t:clean(txt,false).replace(/\s+/g,' ').trim()}];
 return clean(txt,true).split(/\n+/).map(l=>{const m=l.match(/^\s*([^:\n]{1,30}):\s*(.+)$/);return m?{who:m[1].trim(),t:cleanLine(m[2])}:{who:'',t:cleanLine(l)}}).filter(x=>x.t)}
function phrases(maxW){const out=[];for(const L of lines()){for(const sent of L.t.split(/(?<=[.!?…])\s+(?=\S)/)){const w=sent.split(' ').filter(Boolean);if(!w.length)continue;if(w.length<=maxW){out.push({who:L.who,t:sent});continue}
  let cur='';for(const part of sent.split(/(?<=[,;:])\s+/)){if(cur&&(cur+' '+part).split(' ').length>maxW){out.push({who:L.who,t:cur});cur=part}else cur=cur?cur+' '+part:part}
  const ww=cur.split(' ');for(let i=0;i<ww.length;i+=maxW)out.push({who:L.who,t:ww.slice(i,i+maxW).join(' ')})}}return out.filter(x=>x.t.trim())}
const spoken=()=>K().mode==='dialog'?lines().map(l=>l.who?`${l.who}: ${l.t}`:l.t).join('\n'):lines()[0].t;
function speakers(){const k=K();if(k.mode!=='dialog')return [];const seen=[];lines().forEach(l=>{if(l.who&&!seen.includes(l.who))seen.push(l.who)});if(seen.length<2){const t=k.tokoh.map(x=>x.nama).filter(Boolean);return [t[0]||'Tokoh 1',t[1]||'Tokoh 2']}return seen.slice(0,2)}

/* ---------- sections ---------- */
const SEC={kide:{t:'Ide',d:'Topik dan judul, kategori, bahasa, gaya visual, rasio, serta tokoh dan benda acuan.',subs:[['ide','Ide']],rl:'Ide'},
 knaskah:{t:'Naskah',d:'Pilih bentuk naskah, lalu AI menulis dari judul. Naskah bisa disunting langsung.',subs:[['naskah','Naskah']],rl:'Naskah'},
 knarasi:{t:'Narasi',d:'Buat suara dengan Gemini TTS, Qwen3 TTS di komputer ini, atau Google AI Studio. Waktu tiap adegan dan caption otomatis mengikuti suaranya.',subs:[['narasi','Narasi']],rl:'Narasi'},
 kadegan:{t:'Adegan',d:'Bagi naskah jadi adegan, lalu buat gambar atau video tiap adegan dengan tokoh yang konsisten.',subs:[['adegan','Gambar'],['kode','Kode animasi'],['klip','Klip AI'],['edit','Edit detail']],rl:'Adegan'}};
const IC={kide:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',knaskah:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>',knarasi:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',kadegan:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/>'};
Object.assign(S.SECS,SEC);Object.assign(S.ICON,IC);
const STEPS=['kide','knaskah','kadegan','knarasi','ekspor','publikasi'];
S.MODES.create.splice(0,S.MODES.create.length,...STEPS);
STEPS.forEach((k,i)=>{const s=S.SECS[k];if(!s)return;s.n=i+1;s.t=`${i+1} · ${String(s.t).replace(/^\d+\s*·\s*/,'')}`;s.rl=String(s.rl||s.t).replace(/^\d+\s*/,'')});
Object.assign(S.SECS.ekspor,{subs:[['suara','Suara & musik'],['tampil','Tampilan'],['thumb','Thumbnail'],['render','Render']],d:'Efek suara, musik dari Flow Music, transisi dan subtitle, thumbnail, lalu render MP4.'});

document.head.insertAdjacentHTML('beforeend',`<style>
.kk-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.kk-chips:empty{display:none}
.kk-chip{border:1.5px solid var(--line);background:var(--soft);border-radius:99px;padding:5px 11px;font:600 13px/1.25 inherit;color:inherit;cursor:pointer;text-align:left;display:inline-flex;gap:6px;align-items:center}
.kk-chip.on{border-color:var(--acc);background:var(--accSoft);color:var(--acc)}
.kk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.kk-ref{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.kk-refimg,.kk-scimg{aspect-ratio:1;border-radius:12px;background:var(--soft2);display:grid;place-items:center;overflow:hidden;font-size:11px;color:var(--mute);text-align:center;position:relative}
.kk-refimg img,.kk-scimg img{width:100%;height:100%;object-fit:cover}
.kk-row2{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:8px}
.kk-reff{display:flex;flex-direction:column;gap:8px}
.kk-steps{margin:6px 0 0;padding-left:22px;display:flex;flex-direction:column;gap:10px}.kk-steps li{line-height:1.6}
.kk-drop{margin-top:6px;border:2px dashed var(--line);border-radius:12px;padding:16px;text-align:center;font-size:14px;color:var(--mute)}.kk-drop.ov{border-color:var(--acc);background:var(--accSoft)}
.kk-drop .lnk,.kk-lnk{color:var(--acc);font-weight:700;cursor:pointer;text-decoration:underline}
.kk-scenes{display:flex;flex-direction:column;gap:10px}
.kk-sc{display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;background:var(--card,var(--panel,#fff));border:1px solid var(--line);border-radius:var(--r);padding:12px}
.kk-scimg{aspect-ratio:var(--ar,9/16)}.kk-scimg b{position:absolute;left:6px;top:6px;background:#000a;color:#fff;border-radius:7px;padding:1px 7px;font-size:12px}
.kk-scb{display:flex;flex-direction:column;gap:6px;min-width:0}.kk-narr{margin:0;font-size:14px;line-height:1.45}
.kk-sch{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.kk-sch .badge{flex:none;white-space:nowrap}
.kk-ftab{display:flex;gap:4px;flex-wrap:wrap;background:var(--soft2);border-radius:10px;padding:3px}.kk-ftab button{flex:1 1 auto;border:0;background:none;border-radius:8px;padding:5px 8px;font:600 12px/1.2 inherit;color:var(--mute);cursor:pointer}.kk-ftab button.on{background:var(--panel,#fff);color:var(--ink,inherit);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.kk-fbody{display:flex;flex-direction:column;gap:6px}.kk-fbody textarea.json{font-family:ui-monospace,Menlo,monospace;font-size:12px}
.kk-cprev{width:96px;aspect-ratio:var(--ar,9/16);border-radius:8px;overflow:hidden;background:#000}.kk-cprev iframe{width:100%;height:100%;border:0;display:block}
.kk-scimg video{width:100%;height:100%;object-fit:cover;display:block}
#kkScW{display:flex;flex-direction:column;gap:10px;margin-top:6px}
.kk-plan{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.kk-plan label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mute);margin:0}.kk-plan select{padding:4px 8px;font-size:13px;width:auto}.kk-pdone{font-size:12px;color:var(--mute)}.kk-pdone.ok{color:#16a34a;font-weight:600}
.kk-psum{display:flex;gap:6px;flex-wrap:wrap}.kk-filter{display:flex;gap:6px;flex-wrap:wrap}.kk-pall{display:flex;align-items:center;gap:6px;font-size:13px;margin:0}.kk-pall select{width:auto;padding:5px 8px}.kk-schead{display:flex;flex-direction:column;gap:2px;padding:0 2px}.kk-schead h3{margin:0;font-size:16px}
#sec-kadegan #tvList,#sec-kadegan #spCodes{display:none!important}
.kk-tsc{display:flex;gap:8px;overflow-x:auto;padding:2px 0 6px}.kk-tsc button{flex:0 0 auto;width:62px;aspect-ratio:9/16;border-radius:8px;overflow:hidden;border:2px solid transparent;padding:0;background:var(--soft2);cursor:pointer}.kk-tsc.w button{width:110px;aspect-ratio:16/9}.kk-tsc button.on{border-color:var(--acc,#E8452C)}.kk-tsc img{width:100%;height:100%;object-fit:cover;display:block}
.kk-sc.kk-busy .kk-scimg::after{content:'Membuat…';position:absolute;inset:0;display:grid;place-items:center;background:#0008;color:#fff;font-weight:700}
.kk-thumb img{max-width:100%;border-radius:12px;display:block;margin-top:8px}
.kk-vis h4{margin:10px 0 6px;font-size:12px;color:var(--mute);font-weight:700}.kk-h{margin:18px 2px 2px;font-size:13px;font-weight:800;color:var(--mute);letter-spacing:.02em;text-transform:uppercase}
#mBadge{display:none!important}
.kk-out{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:4px}
.kk-out button{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:14px;border:1.5px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);font:inherit;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.kk-out button:hover{border-color:var(--mute)}.kk-out button.on{border-color:var(--acc);box-shadow:0 0 0 3px var(--accSoft)}
.kk-out b{font-size:16px}.kk-out span{font-size:12.5px;color:var(--mute);line-height:1.4}
.kk-shape{display:block;border:2.5px solid currentColor;border-radius:6px;opacity:.75}.kk-shape.v{width:22px;height:38px}.kk-shape.h{width:46px;height:26px;margin:6px 0}
.kk-out button.on .kk-shape{color:var(--acc);opacity:1}
[data-kout].on{font-weight:700}
@media (max-width:420px){.kk-out{grid-template-columns:1fr}}
.kk-bides{display:grid;gap:8px}.kk-bide{display:flex;flex-direction:column;gap:3px;text-align:left;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:inherit;cursor:pointer}
.kk-bide b{font-size:14px}.kk-bide span{font-size:12.5px;color:var(--mute);line-height:1.4}.kk-bide.on{border-color:var(--acc);box-shadow:0 0 0 3px var(--accSoft)}
@keyframes kkflash{0%{box-shadow:0 0 0 3px var(--acc)}100%{box-shadow:0 0 0 0 transparent}}.kk-flash{animation:kkflash 1.5s ease-out}
.kk-src{display:flex;flex-direction:column;gap:12px}.kk-src>h3{margin-bottom:0}.kk-srcbox{display:flex;flex-direction:column;gap:12px}.kk-srcbox[hidden]{display:none}
.kk-visg{margin:2px 0 14px;flex-wrap:wrap}.kk-vself{display:grid;place-items:center;width:100%;height:100%;font-size:34px;font-weight:800;color:var(--mute);background:var(--soft2)}
.kk-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:12px}
.kk-vt{display:flex;flex-direction:column;align-items:stretch;gap:6px;padding:6px 6px 10px;border:1.5px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);text-align:left;cursor:pointer;font:inherit;transition:border-color .15s,box-shadow .15s}
.kk-vt:hover{border-color:var(--mute)}
.kk-vt.on{border-color:var(--acc);box-shadow:0 0 0 3px var(--accSoft)}
.kk-vimg{position:relative;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:linear-gradient(135deg,var(--soft2),var(--soft))}
.kk-vimg img{width:100%;height:100%;object-fit:cover;display:block}
.kk-vt.on .kk-vimg::after{content:'✓';position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;background:var(--acc);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center}
.kk-vt b{font-size:14px;line-height:1.25;padding:0 4px}
.kk-vt small{font-size:12px;color:var(--mute);line-height:1.35;padding:0 4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media (max-width:640px){.kk-vgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
[data-mode=sps],[data-mode=yt],[data-mode=xv]{display:none!important}
.kk-check{display:flex!important;flex-direction:row!important;gap:8px;align-items:flex-start;font-size:14px}.kk-check input{margin-top:3px}
@media (max-width:640px){.kk-sc{grid-template-columns:88px minmax(0,1fr)}.kk-ref{grid-template-columns:72px minmax(0,1fr)}.kk-row2{grid-template-columns:1fr}}
</style>`);

const H={
 ide:`<div class="card"><h3>Mau buat video apa?</h3>
  <div class="kk-out"><button type="button" data-kout="9:16"><i class="kk-shape v"></i><b>Short</b><span>9:16 tegak · TikTok, Reels, YouTube Shorts · maks 3 menit</span></button>
  <button type="button" data-kout="16:9"><i class="kk-shape h"></i><b>Video YouTube</b><span>16:9 mendatar · video biasa di YouTube · 3–10 menit</span></button></div>
  <details class="fl-adv"><summary><b>Rasio lain</b><span class="hint">1:1 atau 4:5 untuk feed Instagram dan Facebook.</span></summary><div class="seg"><button type="button" data-kout="1:1">1:1 persegi</button><button type="button" data-kout="4:5">4:5 feed</button></div></details>
  <p class="hint" id="kkOutHint"></p></div>
  <div class="card kk-src"><h3>Ide video</h3>
  <label style="order:0">Mulai dari<select id="kkSumber"><option value="ide">1 · Ide video</option><option value="bahan">2 · Bahan referensi</option><option value="lain">3 · Tulis di AI lain</option></select></label>
  <p class="hint" id="kkSumberHint" style="order:0"></p>
  <label style="order:0">AI yang dipakai<select id="kkAI"><option>Memeriksa model AI…</option></select></label>
  <p class="hint" id="kkAIHint" style="order:0"></p>
  <div class="kk-srcbox" data-ksrc="ide" style="order:1"><label>Topik atau ide kasar<input id="kkTopik" placeholder="mis. kenapa orang Sunda dikenal ramah"></label>
  <div class="btns"><button class="btn primary" id="kkJudulGo">Kembangkan judul</button><button class="btn" id="kkIdeGo">Cari ide lain</button></div>
  <div class="kk-chips" id="kkIdeOpts"></div><div class="kk-chips" id="kkJudulOpts"></div></div>
  <label style="order:2"><span id="kkJudulL">Judul video</span><input id="kkJudul" placeholder="Pilih rekomendasi di atas atau tulis sendiri"></label>
  <label style="order:3">Arahan naskah (opsional)<textarea id="kkArahan" rows="2" placeholder="mis. bahas karakter orang Sunda yang halus dan ramah"></textarea></label>
  <div class="kk-srcbox" data-ksrc="bahan" style="order:4" hidden><label class="file">Unggah dokumen (PDF, DOCX, EPUB, TXT)<input type="file" id="kkBahanF" accept=".pdf,.docx,.epub,.txt,.md"></label><div class="btns" id="kkDrvW"><button class="btn sm" type="button" id="kkDrv">Ambil dari Google Drive</button></div><div class="kk-chips" id="kkDrvList"></div>
  <label>Bahan<textarea id="kkBahan" rows="6" placeholder="Tempel artikel, catatan, atau isi buku di sini"></textarea></label>
  <div class="btns"><button class="btn" type="button" id="kkBIde">Cari ide dari bahan</button><button class="btn primary" type="button" id="kkBGo">Buat naskah dari bahan</button></div>
  <div class="kk-bides" id="kkBIdeOpts"></div></div>
  <div class="kk-srcbox" data-ksrc="lain" style="order:4" hidden><div class="btns"><button class="btn primary" type="button" id="kkMPr">Salin prompt naskah</button><a class="btn" href="https://chat.deepseek.com/" target="_blank" rel="noopener">Buka DeepSeek</a><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">Buka ChatGPT</a><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Buka Gemini</a></div>
  <label>Tempel jawaban AI<textarea id="kkMPaste" rows="6" placeholder="Tempel seluruh jawaban: teks naskah biasa atau JSON berisi &quot;naskah&quot;"></textarea></label><div class="btns"><button class="btn" type="button" id="kkMUse">Pakai naskah ini</button></div></div>
  <p class="hint" id="kkIdeInfo" style="order:5"></p></div>
  <div class="card"><h3>Kategori dan bahasa</h3><div class="kk-grid"><label>Kategori video<select id="kkKat"></select></label><label>Bahasa video<select id="kkBahasa"></select></label></div>
  <label class="kk-check" id="kkArtiW"><input type="checkbox" id="kkArti"><span>Tampilkan arti bahasa Indonesia di layar (untuk bahasa daerah atau Inggris)</span></label></div>
  <div class="card"><div class="ch"><h3>Gaya visual</h3><span class="badge mute" id="kkVisName"></span></div><p class="hint">Dipakai untuk semua gambar adegan, tokoh, dan thumbnail.</p><div id="kkVis"></div></div>
  <div id="kkGaya" style="display:flex;flex-direction:column;gap:14px"></div>
  <div class="card"><h3>Tokoh dan referensi</h3><p class="hint">Gambar acuan menjaga wajah dan pakaian tokoh sama di semua adegan. Lewati kalau videonya tanpa tokoh.</p><div id="kkTokoh"></div><div class="btns"><button class="btn" id="kkAddTokoh">+ Tambah tokoh</button></div></div>
  <div class="card"><h3>Benda, lokasi, suasana</h3><p class="hint">Opsional: benda atau tempat yang sering muncul, mis. sepeda ontel, sawah Parahyangan.</p><div id="kkBenda"></div><div class="btns"><button class="btn" id="kkAddBenda">+ Tambah benda atau lokasi</button></div></div>`,
 naskah:`<div class="card"><h3>Bentuk naskah</h3>
  <div class="seg" id="kkMode"><button type="button" data-kmode="narasi">Narasi</button><button type="button" data-kmode="dialog">Dialog dua tokoh</button></div><p class="hint" id="kkModeHint"></p>
  <div class="kk-grid"><label>Format konten<select id="kkFormat"></select></label><label>Gaya penyampaian<select id="kkGayaN"></select></label><label>Target durasi<select id="kkDur"></select></label><label>Bahasa naskah<input id="kkBhsN" disabled></label></div>
  <div class="seg" id="kkSeri"><button type="button" data-kseri="0">Satu video</button><button type="button" data-kseri="1">Video bersambung</button></div>
  <div class="kk-grid" id="kkSeriBox" hidden><label>Jumlah bagian<select id="kkSeriN"></select></label><label>Tulis bagian ke<select id="kkSeriCur"></select></label></div></div>
  <div class="card"><div class="ch"><h3>Naskah</h3><span class="badge mute" id="kkNInfo"></span></div>
  <div class="btns"><button class="btn primary" id="kkNGo">Buat naskah dari judul</button></div>
  <textarea id="kkNaskah" rows="13" placeholder="Naskah muncul di sini. Boleh juga tempel naskah sendiri."></textarea><p class="hint" id="kkNHint"></p>
  </div>`,
 narasi:`<div class="card"><h3>Suara narasi</h3>
  <label>Sumber suara<select id="kkVSrc"><option value="gemini">Gemini TTS (langsung di app)</option><option value="qwen">Qwen3 TTS (komputer ini)</option><option value="studio">Google AI Studio / rekaman sendiri</option></select></label>
  <div class="row2" id="kkGVoices"><label><span id="kkV1L">Penutur</span><select id="kkVoice"></select></label><label id="kkV2W" hidden><span id="kkV2L">Penutur 2</span><select id="kkVoice2"></select></label></div>
  <p class="hint" id="kkVRec"></p>
  <div data-kvs="gemini"><label>Ekspresi bacaan<div class="seg" id="kkExp"><button type="button" data-kexp="tenang">Tenang</button><button type="button" data-kexp="normal">Normal</button><button type="button" data-kexp="hidup">Ekspresif</button></div></label>
  <div class="btns" id="kkTTSW"><button class="btn" id="kkVTry">Dengar contoh suara</button><button class="btn primary" id="kkTTS">Buat narasi dengan Gemini TTS</button></div>
  <p class="hint" id="kkTTSOff" hidden>Gemini TTS langsung butuh versi lokal dengan API key Gemini. Pilih sumber suara Google AI Studio.</p>
  <p class="hint">Gaya dan tempo diatur lewat pilihan suara dan ekspresi, bukan teks arahan, jadi yang dibacakan hanya isi naskah.</p></div>
  <div data-kvs="qwen" hidden><div id="kkQwHost"></div><div class="btns"><button class="btn primary" type="button" id="kkQwGo">Buat narasi dengan Qwen3 TTS</button><button class="btn ghost" type="button" id="kkQwStop" hidden>Hentikan</button></div><p class="hint">Naskah dibacakan per bagian di Mac ini, lalu digabung jadi satu narasi. Waktu adegan dan caption otomatis mengikuti suaranya.</p></div>
  <div data-kvs="studio" hidden><ol class="kk-steps"><li><button class="btn" id="kkAis">Buka Google AI Studio</button> <span class="hint">halaman Generate speech</span></li>
  <li><button class="btn" id="kkCopyN">Salin naskah</button> lalu tempel di kotak teks. Kotak <i>Style instructions</i> biarkan kosong. <span class="hint" id="kkSpkHint"></span></li>
  <li>Pilih suara <b id="kkVName"></b>, lalu tekan <b>Run</b>.</li>
  <li>Unduh hasilnya (atau rekaman suara sendiri), lalu tarik ke sini:<div class="kk-drop" id="kkDrop">Tarik file WAV atau MP3 ke sini, atau <label class="lnk">pilih file<input type="file" accept="audio/*" id="kkAudF" hidden></label></div></li></ol></div>
  <p class="hint" id="kkAudInfo"></p></div>
  <div class="card"><h3>Sesuaikan durasi</h3><p class="hint" id="kkDurInfo">Unggah rekaman dulu.</p>
  <div class="seg" id="kkTrim"><button type="button" data-ktrim="asli">Pakai audio asli</button><button type="button" data-ktrim="auto">Potong jeda otomatis</button><button type="button" data-ktrim="manual">Atur jeda manual</button></div>
  <label id="kkTrimMan" hidden>Jeda terpanjang yang dipertahankan<div class="rng"><input type="range" min="0.1" max="1.2" step="0.05" id="kkTrimMax"><output id="kkTrimOut"></output></div></label>
  <p class="hint" id="kkTrimRes"></p><div class="btns"><button class="btn" id="kkTrimGo">Terapkan</button><button class="btn ghost" id="kkPlay">Dengar</button></div></div>
  <div class="card"><h3>Waktu adegan</h3><p class="hint" id="kkSyncInfo">Setelah suara terpasang, waktu tiap adegan otomatis disesuaikan dengan bacaannya.</p>
  <div class="btns"><button class="btn" id="kkSync">Sesuaikan ulang waktu adegan</button><button class="btn primary" data-go="ekspor">Lanjut ke Ekspor</button></div></div>`,
 adegan:`<div class="card" id="kkSplitC"><div class="ch"><h3>Bagi naskah jadi adegan</h3><span class="badge mute" id="kkSplitB"></span></div>
  <div id="kkSplitOpt"><label>Durasi tiap adegan<div class="seg" id="kkSD"><button type="button" data-ksd="2.5">2,5 detik</button><button type="button" data-ksd="3.5">3,5 detik</button><button type="button" data-ksd="5">5 detik</button></div></label>
  <label class="kk-check"><input type="checkbox" id="kkKartu"><span>Sisipkan kartu teks (adegan berisi tulisan saja) untuk hook, pertanyaan, dan angka penting</span></label></div>
  <div class="btns"><button class="btn primary" id="kkBuild">Buat adegan dari naskah</button></div><p class="hint" id="kkBuildInfo"></p></div>
  <div class="card"><div class="ch"><h3>Gambar adegan</h3><span class="badge mute" id="kkACount"></span></div>
  <label>Mesin gambar<div class="seg" id="kkEng">${ENGS.filter(([k])=>!IN_ART||k==='manual').map(([k,l])=>`<button type="button" data-keng="${k}">${l}</button>`).join('')}</div></label><p class="hint" id="kkAHint"></p><label id="kkPKW" hidden>API key Pollinations (opsional, agar tanpa antre)<input type="password" id="kkPK" autocomplete="off" placeholder="Kosongkan untuk mode gratis"></label>
  <div class="btns"><button class="btn primary" id="kkAAll">Buat semua gambar</button><button class="btn ghost" id="kkAStop" hidden>Hentikan</button><button class="btn" id="kkAPr">Tulis ulang prompt</button><button class="btn" id="kkACopy">Salin semua prompt</button><button class="btn ghost" id="kkAGem">Buka Gemini</button></div>
  <div class="prog"><i id="kkAProg"></i></div><p class="hint" id="kkAStat"></p></div>
  <div id="kkScenes" class="kk-scenes"></div>`,
 kode:`<p class="hint" style="margin:0 2px">Opsional, gratis: AI menulis animasi tiap adegan sebagai kode. Setelah kodenya jadi, tekan <b>Pasang ke video</b> agar menggantikan gambar adegan itu.</p>`,
 klip:`<p class="hint" style="margin:0 2px">Opsional, berbayar: klip video AI per adegan (Veo, atau Wan 2.2 dari foto + suara).</p>`,
 edit:`<p class="hint" style="margin:0 2px">Ubah teks layar, narasi, atau video tiap adegan. Teks yang diapit *bintang* tampil dengan warna aksen.</p>`};
const panel=document.getElementById('panel');
const before=$('#sec-ekspor');
Object.entries(SEC).forEach(([k,s])=>{const html=`<div class="sec" id="sec-${k}" data-ownjob>${s.subs.map(([sub])=>`<div class="sub" data-sub="${sub}">${H[sub]}</div>`).join('')}</div>`;if(before)before.insertAdjacentHTML('beforebegin',html);else panel.insertAdjacentHTML('beforeend',html)});

/* ---------- move existing cards into the steps that use them ---------- */
const subOf=(sec,k)=>document.querySelector(`#sec-${sec} > .sub[data-sub="${k}"]`);
const cardOf=el=>el&&el.closest('.card');
const moveKids=(from,to)=>{if(!from||!to)return;[...from.children].forEach(c=>{if(!c.classList.contains('uitip'))to.appendChild(c)})};
{const g=$('#kkGaya'),fmt=cardOf($('#aspects')),tr=cardOf($('[data-group="trans"]'));
 if(fmt){fmt.dataset.kkHoldLater='1'}
 const sec=$('#sec-ekspor'),rs=subOf('ekspor','render');const ex={};['suara','tampil','thumb'].forEach(k=>{let d=subOf('ekspor',k);if(!d&&sec){d=document.createElement('div');d.className='sub';d.dataset.sub=k;rs?rs.before(d):sec.appendChild(d)}ex[k]=d});
 const byTitle=(root,t)=>root&&[...root.querySelectorAll(':scope > .card')].find(c=>{const h=c.querySelector(':scope > h3, :scope > .ch > h3');return h&&h.textContent.trim()===t});
 const efek=subOf('audio','efek');['Efek suara','Mixing'].forEach(t=>{const c=byTitle(efek,t);if(c)ex.suara.appendChild(c)});
 ex.suara.insertAdjacentHTML('beforeend',`<div class="card" data-ownjob><h3>Musik latar dari Flow Music</h3><p class="hint">Musik orisinal sesuai suasana video, dibuat gratis di Google Flow Music.</p>
  <div class="kk-grid"><label>Nuansa<select id="kkMood"></select></label></div><div class="btns"><button class="btn primary" id="kkMPGo">Buat prompt musik</button></div>
  <textarea id="kkMP" rows="4" placeholder="Prompt musik muncul di sini"></textarea>
  <ol class="kk-steps"><li><button class="btn" id="kkMPCopy">Salin prompt</button></li><li><button class="btn" id="kkFlow">Buka Flow Music</button> lalu tempel prompt dan tekan Enter.</li>
  <li>Unduh lagunya sebagai MP3, lalu tarik ke sini:<div class="kk-drop" id="kkMDrop">Tarik file MP3 ke sini, atau <label class="lnk">pilih file<input type="file" accept="audio/*" id="kkMF" hidden></label></div></li></ol>
  <p class="hint" id="kkMInfo"></p><div class="btns"><button class="btn sm ghost" id="kkMNone" hidden>Hapus musik</button></div></div>`);
 if(tr)ex.tampil.appendChild(tr);
 const teks=subOf('gaya','teks'),lap=subOf('gaya','lapisan');
 ex.tampil.insertAdjacentHTML('beforeend','<h4 class="kk-h">Subtitle dan teks layar</h4>');['Tata letak','Gaya caption','Animasi teks layar','Font judul','Font caption','Ukuran dan posisi'].forEach(t=>{const c=byTitle(teks,t);if(c)ex.tampil.appendChild(c)});
 ex.tampil.insertAdjacentHTML('beforeend','<h4 class="kk-h">Watermark</h4>');['Identitas','Kit merek','Elemen layar'].forEach(t=>{const c=byTitle(lap,t);if(c)ex.tampil.appendChild(c)});
 ex.thumb.setAttribute('data-ownjob','');ex.thumb.insertAdjacentHTML('beforeend',`<div class="card"><h3>Thumbnail</h3><p class="hint">Opsional. Untuk YouTube, TikTok, dan Instagram. Judul, deskripsi, dan tag YouTube ada di langkah Publikasi.</p><div class="seg" id="kkTM"><button type="button" data-ktm="auto">Otomatis</button><button type="button" data-ktm="manual">Atur sendiri</button></div>
  <div id="kkTMan" hidden><label>Tulisan utama<input id="kkTU"></label><label>Tulisan pendukung<input id="kkTP"></label><label>Arahan visual<textarea id="kkTA" rows="2"></textarea></label></div>
  <label>Gambar latar<div class="seg" id="kkTSrc"><button type="button" data-ktsrc="ai">Gambar AI baru</button><button type="button" data-ktsrc="adegan">Dari adegan</button><button type="button" data-ktsrc="unggah">Unggah sendiri</button></div></label>
  <div id="kkTScW" hidden><div class="kk-tsc" id="kkTSc"></div></div>
  <div id="kkTUpW" hidden><label class="file">Pilih gambar latar<input type="file" accept="image/*" id="kkTUp"></label></div>
  <p class="hint" id="kkTSrcHint"></p>
  <div class="btns"><button class="btn primary" id="kkTGo">Buat thumbnail</button><label class="btn">Pakai thumbnail jadi<input type="file" accept="image/*" id="kkTFin" hidden></label><button class="btn" id="kkTDl" hidden>Unduh thumbnail</button><button class="btn" id="kkTCopy">Salin prompt</button></div><div class="kk-thumb" id="kkTPrev"></div><p class="hint" id="kkTInfo"></p><p class="hint">Thumbnail di sini otomatis dipakai di Publikasi saat mengunggah ke YouTube. Tidak perlu diunduh lalu diunggah lagi.</p></div>`);
 const hold=document.createElement('div');hold.id='kkHold';hold.hidden=true;document.body.appendChild(hold);$$('[data-kk-hold-later]').forEach(c=>hold.appendChild(c));$$('#sec-ekspor .fl-adv').forEach(d=>hold.appendChild(d));
 {const kd=subOf('kadegan','kode'),kl=subOf('kadegan','klip');const pen=$('#spEng')&&$('#spEng').closest('.card');if(pen&&kd){const bd=pen.querySelector('.badge');if(bd)bd.textContent='untuk kode animasi';kd.appendChild(pen)}
  moveKids(subOf('spsvisual','kode'),kd);kd.insertAdjacentHTML('beforeend','<div class="card"><h3>Pasang ke video</h3><p class="hint">Merender kode tiap adegan jadi klip lalu memasangnya di adegan. Adegan tanpa kode tetap memakai gambarnya.</p><div class="btns"><button class="btn primary" type="button" id="kkCodeUse">Pasang ke video</button><button class="btn ghost" type="button" id="kkCodeStop" hidden>Hentikan</button></div><div class="prog"><i id="kkCodeProg"></i></div><p class="hint" id="kkCodeInfo"></p></div>');const hf=$('#spHF')&&$('#spHF').closest('.card');if(hf&&kd)kd.appendChild(hf);moveKids(subOf('spsvisual','veo'),kl)}
 const sc=subOf('skrip','scene'),ed=subOf('kadegan','edit');if(sc&&ed){[...sc.children].forEach(c=>{if(c.id==='starts'||c.classList.contains('uitip'))hold.appendChild(c);else ed.appendChild(c)})}
 /* the old engine pieces this flow replaces: Edge/Speko voices, the browser music generator, beat sync */
 let ch=false;if(S.P.musicSrc==='gen'){S.P.musicSrc='none';ch=true}if(S.FULL&&S.P.voiceSrc!=='upload'){S.P.voiceSrc='upload';ch=true}try{S.renderControls()}catch(e){}if(ch)setTimeout(()=>{try{S.changed(true)}catch(e){}},0)}

/* ---------- Ide ---------- */
async function itemsHTML(list,kind){const k=K(),J=kind==='tokoh'?JT:JB;const rows=await Promise.all(k[list].map(async it=>{const src=await refSrc(it.id);return `<div class="kk-ref" data-kl="${list}" data-kid="${it.id}"><div class="kk-refimg">${src?`<img src="${src}" alt="">`:'<span>Belum ada gambar</span>'}</div>
  <div class="kk-reff"><div class="kk-row2"><input data-kf="nama" value="${esc(it.nama||'')}" placeholder="${kind==='tokoh'?'Nama tokoh':'Nama benda atau tempat'}"><select data-kf="jenis">${opts(J,it.jenis||J[0])}</select></div>
  <textarea data-kf="desc" rows="2" placeholder="${kind==='tokoh'?'Ciri dan pakaian, mis. pria 30-an berkumis tipis, kemeja santai, peci hitam':'Ciri, mis. sepeda ontel hijau tua yang sudah lawas'}">${esc(it.desc||'')}</textarea>
  <div class="btns"><button class="btn sm primary" data-kgen type="button">Buat gambar</button><label class="btn sm">Unggah<input type="file" accept="image/*" data-kup hidden></label><button class="btn sm" data-kcopy type="button">Salin prompt</button><button class="btn sm ghost" data-kdel type="button">Hapus</button></div></div></div>`}));return rows.join('')}
async function renderRefs(){const t=$('#kkTokoh'),b=$('#kkBenda');if(t)t.innerHTML=await itemsHTML('tokoh','tokoh');if(b)b.innerHTML=await itemsHTML('benda','benda')}
function chips(id,list,attr){const el=$('#'+id);if(el)el.innerHTML=list.map((x,i)=>`<button type="button" class="kk-chip" ${attr}="${i}">${esc(x)}</button>`).join('')}
const SRCH={"ide": "Mulai dari topik: AI mengembangkan judul, lalu menulis naskah.", "bahan": "AI menulis naskah dari dokumen atau artikel yang kamu berikan. Judul boleh dikosongkan.", "lain": "Isi judul, salin prompt ke ChatGPT, DeepSeek, atau Gemini, lalu tempel jawabannya. Bentuk dan durasi naskah diatur di langkah Naskah."};
function srcShow(){const k=K(),m=k.sumber||'ide';$('#kkSumber').value=m;$$('[data-ksrc]').forEach(b=>b.hidden=b.dataset.ksrc!==m);$('#kkSumberHint').textContent=SRCH[m];$('#kkJudulL').textContent=m==='bahan'?'Judul video (opsional)':m==='lain'?'Judul atau topik':'Judul video';$('#kkBahan').value=k.bahan||'';bideShow();const dw=$('#kkDrvW');if(dw)dw.hidden=IN_ART||!window.__gdrive}
const OUTH={'9:16':'Short tegak untuk TikTok, Reels, dan YouTube Shorts. Durasi otomatis 1 menit.','16:9':'Video mendatar untuk YouTube. Durasi otomatis 5 menit; naskah, gambar, dan thumbnail dibuat mendatar.','1:1':'Video persegi untuk feed Instagram dan Facebook.','4:5':'Video feed 4:5 untuk Instagram dan Facebook.'};
function outShow(){const a=S.P.aspect||'9:16';$$('[data-kout]').forEach(b=>b.classList.toggle('on',b.dataset.kout===a));info('kkOutHint',OUTH[a]||'')}
function setOut(a){const btn=document.querySelector(`#aspects [data-v="${a}"]`);if(btn)btn.click();else{S.P.aspect=a;S.changed(true)}
 const k=K(),d=+k.durasi||0;if(d&&(a==='16:9'?d<120:d>180)){k.durasi=0;save()}outShow();setTimeout(outShow,50)}
/* every AI this app can talk to right now: models already downloaded in Ollama, cloud models with a saved key, Pollinations */
const AIONL=['deepseek','gemini','groq','openrouter'];
async function fillAI(force){const sel=$('#kkAI'),hint=$('#kkAIHint');if(!sel)return;const C=S.CS,PV=S.CPROV||{};C.model=C.model||{};let ol=[];if(!S.IN_ART){try{ol=await S.olModels(force)}catch(e){ol=[]}}
 const cur=`${C.ai}|${C.ai==='ollama'?(String(C.model.ollama||'').trim()||ol[0]||''):(C.model[C.ai]||((PV[C.ai]||{}).models||[])[0]||'')}`;const g=[];
 if(!S.IN_ART)g.push(`<optgroup label="Di komputer ini · Ollama (offline, gratis)">${ol.length?ol.map(m=>`<option value="ollama|${esc(m)}">${esc(m)}</option>`).join(''):'<option value="" disabled>Ollama belum terbuka atau belum ada model</option>'}</optgroup>`);
 const on=AIONL.filter(n=>(C.keys[n]||'').trim());if(on.length)g.push(`<optgroup label="Online · pakai API key">${on.map(n=>((PV[n]||{}).models||[]).map(m=>`<option value="${n}|${esc(m)}">${esc((PV[n]||{}).label||n)} · ${esc(m)}</option>`).join('')).join('')}</optgroup>`);
 if(!S.IN_ART)g.push('<optgroup label="Online gratis"><option value="pollinations|">Pollinations (tanpa key)</option></optgroup>');
 sel.innerHTML=g.join('')||'<option value="">Belum ada AI. Isi API key di Clipper › Setelan › AI.</option>';
 const vals=[...sel.options].filter(o=>o.value&&!o.disabled).map(o=>o.value);sel.value=vals.includes(cur)?cur:(vals.find(v=>v.startsWith(C.ai+'|'))||'');
 if(hint){const [a,m]=String(sel.value||'').split('|');hint.textContent=!sel.value?'Pilih AI untuk menulis ide, judul, naskah, dan adegan.':a==='ollama'?`Memakai ${m} di komputer ini: gratis dan tanpa internet, kecepatannya tergantung ukuran model. Berlaku untuk semua langkah Buat video.`:a==='pollinations'?'Pollinations gratis tanpa key, tapi kadang lambat atau sibuk. Berlaku untuk semua langkah Buat video.':`Memakai ${(PV[a]||{}).label||a} (${m}) lewat API key. Berlaku untuk semua langkah Buat video.`}}
function setAI(v){const [a,m]=String(v||'').split('|');if(!a)return;const C=S.CS;C.model=C.model||{};C.ai=a;if(m)C.model[a]=m;try{S.csave()}catch(e){}fillAI();toast(`AI sekarang: ${a==='ollama'?'Ollama · '+m:a==='pollinations'?'Pollinations':((S.CPROV[a]||{}).label||a)+' · '+m}`)}
function fillIde(){const k=K();fillAI();srcShow();outShow();$('#kkTopik').value=k.topik;$('#kkJudul').value=k.judul;$('#kkArahan').value=k.arahan;$('#kkKat').innerHTML=opts(KAT,k.kategori);$('#kkBahasa').innerHTML=opts(BHS,k.bahasa);$('#kkArti').checked=!!k.arti;$('#kkArtiW').hidden=k.bahasa==='Indonesia';
 chips('kkJudulOpts',k.judulOpts,'data-kj');chips('kkIdeOpts',k.ideOpts,'data-kidea');visRender();renderRefs()}
let VISG=null;try{localStorage.removeItem('studioShorts.gayaEx')}catch(e){}
async function visAI(){const k=K(),t=String(k.visCustom||'').trim();if(!t){toast('Tulis gaya visualnya dulu.');return}const b=$('#kkVisAI');b.disabled=true;const J=job('AI merapikan gaya visual');
 try{const j=await ai(`Ubah deskripsi gaya visual berikut menjadi prompt gaya untuk model gambar/video AI: satu frasa bahasa Inggris, 10-30 kata, berisi medium, teknik, palet warna, pencahayaan, dan tekstur. Jangan menyebut nama seniman, studio, atau merek.\nDeskripsi: "${t}"\nJSON: {"gaya":"..."}`);
  const g=String(j.gaya||'').trim();if(g){k.visCustom=g;save();visRender();info('kkVisName','Gaya sendiri dirapikan')}}catch(e){toast(e.message)}finally{J.end();if(b)b.disabled=false}}
function visRender(){const k=K(),box=$('#kkVis');if(!box)return;box.className='kk-vis';
 if(VISG==null){const gi=VIS.findIndex(([,it])=>it.some(x=>x[0]===k.visual));VISG=gi<0?0:gi}
 const [,it]=VIS[VISG];
 box.innerHTML=`<div class="seg kk-visg">${VIS.map(([g],i)=>`<button type="button" class="${i===VISG?'on':''}" data-kvisg="${i}">${esc(g)}</button>`).join('')}</div>
 <div class="kk-vgrid">${it.map(([id,l,d])=>`<button type="button" class="kk-vt${id===k.visual?' on':''}" data-kvis="${id}" aria-pressed="${id===k.visual}"><span class="kk-vimg">${id==='sendiri'?'<span class="kk-vself">Aa</span>':`<img src="ev/gaya/${id}.jpg" alt="" loading="lazy" onerror="this.remove()">`}</span><b>${esc(l)}</b><small>${esc(d)}</small></button>`).join('')}</div>
 ${k.visual==='sendiri'||VIS[VISG][0]==='Gaya sendiri'?`<label>Gaya visual sendiri<textarea id="kkVisCustom" rows="3" placeholder="mis. lukisan cat air bernuansa senja, garis tinta tipis, warna jingga dan ungu, gaya buku dongeng">${esc(k.visCustom||'')}</textarea></label><div class="btns"><button class="btn sm" type="button" id="kkVisAI">Rapikan jadi prompt gaya (AI)</button></div><p class="hint">Tulis dalam bahasa apa pun. Prompt bahasa Inggris biasanya paling akurat untuk model gambar dan video.</p>`:''}`;const v=VISALL.find(x=>x[0]===k.visual);info('kkVisName',v?v[1]:'')}
async function judulGo(){const k=K();const t=k.topik.trim()||k.judul.trim();if(!t){toast('Tulis topik dulu.');$('#kkTopik').focus();return}const J=job('AI mengembangkan judul');info('kkIdeInfo','AI mencari judul yang pas…');
 try{const j=await ai(`Buat 8 judul video ${S.P.aspect==='16:9'?'YouTube':'pendek (TikTok, Reels, Shorts)'} yang memancing rasa penasaran untuk ide: "${t}". Kategori: ${k.kategori}. Bahasa konten: ${k.bahasa}. Tulis judul dalam bahasa ${k.bahasa==='Inggris'?'Inggris':'Indonesia'}, maksimal 70 karakter, tanpa emoji, tanpa clickbait palsu.\nJSON: {"judul":["..."]}`);
  k.judulOpts=(j.judul||[]).map(String).filter(Boolean).slice(0,8);chips('kkJudulOpts',k.judulOpts,'data-kj');info('kkIdeInfo',k.judulOpts.length?'Ketuk judul untuk memakainya.':'AI tidak memberi judul. Coba lagi.');save()}catch(e){info('kkIdeInfo',e.message)}finally{J.end()}}
async function ideGo(){const k=K();const J=job('AI mencari ide');info('kkIdeInfo','AI mencari ide…');
 try{const j=await ai(`Beri 10 ide topik video kategori ${k.kategori} yang sedang menarik untuk penonton Indonesia${k.bahasa!=='Indonesia'?` dan cocok dibawakan dalam bahasa ${k.bahasa}`:''}${k.topik?`, sekitar tema "${k.topik}"`:''}. Tiap ide maksimal 10 kata.\nJSON: {"ide":["..."]}`);
  k.ideOpts=(j.ide||[]).map(String).filter(Boolean).slice(0,10);chips('kkIdeOpts',k.ideOpts,'data-kidea');info('kkIdeInfo','Ketuk ide untuk menjadikannya topik, lalu kembangkan judulnya.');save()}catch(e){info('kkIdeInfo',e.message)}finally{J.end()}}
async function refGen(row){const k=K(),list=row.dataset.kl,it=k[list].find(x=>x.id===row.dataset.kid);if(!it)return;const btn=row.querySelector('[data-kgen]');btn.disabled=true;btn.textContent='Membuat…';const J=job('Membuat gambar acuan');
 try{const b=await makeImage(refPrompt(it,list==='tokoh'?'tokoh':'benda'),[],'1:1',seedOf(),t=>{btn.textContent=`Antre ${t} dtk…`});await setRef(it.id,b);await renderRefs()}catch(e){if(e.manual){S.copyText(refPrompt(it,list==='tokoh'?'tokoh':'benda'));toast('Prompt disalin. Buat gambarnya di Gemini, lalu tekan Unggah.')}else toast(e.message)}finally{J.end();btn.disabled=false;btn.textContent='Buat gambar'}}

/* ---------- Naskah ---------- */
function fillNaskah(){const k=K();$$('[data-kmode]').forEach(b=>b.classList.toggle('on',b.dataset.kmode===k.mode));$('#kkModeHint').textContent=k.mode==='dialog'?`Dua tokoh bercakap: ${speakers().join(' dan ')}. Tulis tiap baris sebagai "Nama: kalimat".`:'Satu narator menceritakan isi video.';
 $('#kkFormat').innerHTML=opts(FMT,k.format);$('#kkGayaN').innerHTML=opts(Object.keys(GAYA),k.gaya);$('#kkDur').innerHTML=opts([[0,`Otomatis (${fmtS(S.P.aspect==='16:9'?300:60)})`],...DURS.filter(([d])=>S.P.aspect==='16:9'?d>=120:d<=180)],k.durasi);$('#kkBhsN').value=k.bahasa;
 $$('[data-kseri]').forEach(b=>b.classList.toggle('on',(b.dataset.kseri==='1')===!!k.seri.on));$('#kkSeriBox').hidden=!k.seri.on;$('#kkSeriN').innerHTML=opts([2,3,4,5,6,8,10,12].map(n=>[n,`${n} bagian`]),k.seri.n);$('#kkSeriCur').innerHTML=opts([...Array(k.seri.n)].map((_,i)=>[i+1,`Bagian ${i+1}`]),k.seri.cur);
 const dw=$('#kkDrvW');if(dw)dw.hidden=IN_ART||!window.__gdrive;const ta=$('#kkNaskah');if(document.activeElement!==ta)ta.value=k.naskah;$('#kkBahan').value=k.bahan;nInfo();$('#kkNGo').textContent=k.naskah.trim()?'Tulis ulang naskah':(useBahan()?'Buat naskah dari bahan':'Buat naskah dari judul')}
function nInfo(){const k=K(),w=String(k.naskah).trim().split(/\s+/).filter(Boolean).length;info('kkNInfo',w?`${w} kata · ±${fmtS(w/2.3)}`:'');info('kkNHint',w?`Target ${fmtS(tgtDur())}. Lanjut ke Adegan kalau naskah sudah pas.`:(K().judul?'':'Isi judul di langkah Ide dulu, atau tempel naskah sendiri.'))}
/* ---------- bahan: long documents ---------- */
const BAHAN_MAX=250000;
const STOP=new Set('yang dan dari untuk dengan dalam pada adalah atau juga akan tidak bisa kita kamu mereka saya ini itu karena sebagai oleh lebih para sudah telah agar sehingga tentang ketika the and for with that this from what when your have are was were video judul kenapa mengapa bagaimana'.split(' '));
const FRONT=/(hak cipta|copyright|all rights reserved|isbn|diterjemahkan dari|penerbit|cetakan (pertama|ke)|dicetak oleh|katalog dalam terbitan|perpustakaan nasional|desain sampul|penata letak|penyunting|editor:|pemeriksa aksara|undang-undang|sanksi pelanggaran|pasal \d|daftar isi|ucapan terima kasih)/i;
function cleanBahan(t){t=String(t||'').replace(/\r/g,'').replace(/[ \t]+/g,' ');const lines=t.split(/\n+/);const n=lines.length,front=Math.max(40,Math.round(n*.08));
 return lines.filter((l,i)=>!(i<front&&(FRONT.test(l)||/^\s*[\divxlc.\s]+$/i.test(l)||/\.{4,}\s*\d+\s*$/.test(l)))).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
const kwOf=q=>[...new Set(String(q||'').toLowerCase().match(/[\p{L}\p{N}]{4,}/gu)||[])].filter(w=>!STOP.has(w));
function windowsOf(t,size=1400){const paras=t.split(/\n/).map(x=>x.trim()).filter(Boolean),out=[];let cur='';for(const p of paras){if(cur&&(cur.length+p.length)>size){out.push(cur);cur=''}cur+=(cur?'\n':'')+p}if(cur)out.push(cur);
 return out.flatMap(w=>{if(w.length<=size*2)return[w];const parts=[];for(let i=0;i<w.length;i+=size)parts.push(w.slice(i,i+size));return parts})}
const ctxMax=()=>{const a=(S.CS&&S.CS.ai)||'';return /deepseek|gemini|groq|openrouter|claude/.test(a)?28000:9000};
/* the parts of the document that matter for this video: passages matching the title, or an even sample across the whole book */
function pickBahan(query,max){const t=cleanBahan(K().bahan);if(t.length<=max)return t;const W=windowsOf(t);const kw=kwOf(query);
 let idx=[];if(kw.length){idx=W.map((w,i)=>{const lw=w.toLowerCase();let n=0;for(const k of kw){let p=lw.indexOf(k);while(p>=0){n++;p=lw.indexOf(k,p+k.length)}}return[i,n]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
 if(!idx.length){const cnt=Math.max(1,Math.floor(max/1450)),step=W.length/cnt;for(let x=0;x<W.length&&idx.length<cnt;x+=step)idx.push(Math.floor(x))}
 const take=[];let len=0;for(const i of idx){if(len+W[i].length>max)continue;take.push(i);len+=W[i].length+5;if(len>max*.95)break}
 return take.sort((a,b)=>a-b).map(i=>W[i]).join('\n[…]\n')}
async function bahanIdeas(){const k=K();if(!String(k.bahan||'').trim()){toast('Isi atau unggah bahan dulu.');return}const b=$('#kkBIde');b.disabled=true;const J=job('AI mencari ide dari bahan');const t0=Date.now();const iv=setInterval(()=>info('kkIdeInfo',`AI membaca bahan… ${Math.round((Date.now()-t0)/1000)} dtk`),1000);
 try{const doc=pickBahan('',ctxMax());const j=await ai(`Berikut cuplikan sebuah dokumen atau buku, diambil merata dari seluruh isinya. Usulkan 6 ide video ${S.P.aspect==='16:9'?'YouTube':'pendek (TikTok, Reels, Shorts)'} yang paling menarik dari isinya untuk penonton Indonesia. Tiap ide berisi judul yang memancing rasa penasaran (maks 70 karakter, bahasa ${k.bahasa==='Inggris'?'Inggris':'Indonesia'}) dan satu kalimat sudut pandang yang akan dibahas, berdasarkan fakta di dokumen.\nDOKUMEN:\n<<<\n${doc}\n>>>\nJSON: {"ide":[{"judul":"...","sudut":"..."}]}`);
  k.bahanIde=(j.ide||[]).filter(x=>x&&x.judul).slice(0,6).map(x=>({judul:String(x.judul),sudut:String(x.sudut||'')}));save();bideShow();info('kkIdeInfo',k.bahanIde.length?'Pilih satu ide, lalu tekan Buat naskah dari bahan.':'AI tidak memberi ide. Coba lagi.')}
 catch(e){info('kkIdeInfo',e.message)}finally{clearInterval(iv);J.end();b.disabled=false}}
function bideShow(){const box=$('#kkBIdeOpts');if(!box)return;const k=K();box.innerHTML=(k.bahanIde||[]).map((x,i)=>`<button type="button" class="kk-bide${k.judul===x.judul?' on':''}" data-kbide="${i}"><b>${esc(x.judul)}</b><span>${esc(x.sudut)}</span></button>`).join('')}
const useBahan=()=>{const k=K();return (k.sumber||'ide')==='bahan'&&!!String(k.bahan||'').trim()};
function naskahPrompt(){const k=K();const UB=useBahan();const judul=UB?k.judul.trim():(k.judul.trim()||k.topik.trim());const T=tgtDur(),words=Math.round(T*2.3),sp=speakers();return `Kamu penulis naskah video ${S.P.aspect==='16:9'?'YouTube mendatar':'pendek vertikal (TikTok, Reels, Shorts)'} yang andal.
${UB?(judul?`Judul usulan: "${judul}". Pakai hanya jika cocok dengan isi bahan; kalau tidak cocok, buat judul baru dari bahan. Selalu isi kolom "judul" di JSON.`:'Judul: tentukan sendiri dari bahan di bawah (isi kolom "judul" di JSON).')+'\nSumber utama naskah adalah bahan di bawah. Jangan menulis tentang topik lain.':`Judul: "${judul}"`+(k.topik&&k.topik!==judul?` (ide awal: ${k.topik})`:'')}
Kategori: ${k.kategori}. Format konten: ${k.format==='Otomatis'?'pilih yang paling cocok':k.format}. Gaya penyampaian: ${k.gaya}, seperti ${GAYA[k.gaya]}.
Bahasa naskah: ${k.bahasa}${k.bahasa!=='Indonesia'?' (tulis seluruh naskah dalam bahasa ini, natural seperti penutur asli)':''}.
Target durasi dibacakan: ${fmtS(T)}, sekitar ${words} kata.
${k.arahan?'Arahan: '+k.arahan+'\n':''}${k.seri.on?`Ini bagian ${k.seri.cur} dari ${k.seri.n} video bersambung. ${k.seri.cur<k.seri.n?'Akhiri dengan rasa penasaran untuk bagian berikutnya.':'Tutup dengan kesimpulan.'}\n`:''}${k.mode==='dialog'?`Bentuk: dialog antara ${sp[0]} dan ${sp[1]}. Tulis tiap baris sebagai "${sp[0]}: kalimat" atau "${sp[1]}: kalimat".`:'Bentuk: narasi satu narator, tanpa nama pembicara.'}
${k.tokoh.length?'Tokoh yang boleh muncul: '+k.tokoh.map(t=>`${t.nama} (${t.desc||t.jenis})`).join('; ')+'\n':''}${UB?'Gunakan bahan berikut sebagai sumber fakta (cuplikan bagian yang relevan dari dokumen):\n"""'+pickBahan(`${judul} ${k.arahan||''} ${k.topik||''}`,ctxMax())+'"""\n':''}Aturan: kalimat pertama adalah hook kuat (maks 15 kata). Kalimat pendek dan enak diucapkan. Tanpa emoji, tagar, judul bagian, petunjuk adegan, atau arahan baca (nada, jeda, efek suara); jangan pakai tanda kurung atau kurung siku. Tulis hanya kata-kata yang diucapkan. Hanya fakta yang kamu yakin benar. ${k.seri.on&&k.seri.cur<k.seri.n?'':'Akhiri dengan ajakan singkat (ikuti, simpan, atau komentar).'}
JSON: {"judul":"...","naskah":"teks lengkap; paragraf dipisah baris kosong"}`}
let NBUSY=false;
async function naskahGo(){const k=K();const judul=k.judul.trim()||k.topik.trim();if(!judul&&!useBahan()){toast('Isi judul, topik, atau bahan di langkah Ide dulu.');S.go('kide');return}
 if(NBUSY)return;NBUSY=true;const J=job('AI menulis naskah');const ta=$('#kkNaskah'),ph=ta.placeholder,t0=Date.now(),src=useBahan()?'dari bahan':'dari judul';
 const tick=()=>{const d=Math.round((Date.now()-t0)/1000);info('kkNHint',`AI sedang menulis naskah ${src}… ${d} dtk`);ta.placeholder=`AI sedang menulis naskah ${src}… ${d} dtk`};
 ta.readOnly=true;tick();const iv=setInterval(tick,1000);$('#kkNGo').disabled=true;
 try{const j=await ai(naskahPrompt());
  const t=clean(String(j.naskah||''),k.mode==='dialog');if(!t)throw new Error('AI tidak memberi naskah. Coba lagi.');k.naskah=t;if(j.judul&&(!k.judul||useBahan()))k.judul=String(j.judul).slice(0,120);save();fillNaskah();try{$('#kkJudul').value=k.judul}catch(x){}info('kkNHint',`Naskah jadi dalam ${Math.round((Date.now()-t0)/1000)} dtk. Baca sekali, sunting kalau perlu, lalu lanjut ke Narasi.`);ta.classList.add('kk-flash');setTimeout(()=>ta.classList.remove('kk-flash'),1600)}
 catch(e){info('kkNHint','Gagal menulis naskah: '+e.message)}finally{clearInterval(iv);ta.readOnly=false;ta.placeholder=ph;NBUSY=false;J.end();$('#kkNGo').disabled=false}}

async function drvList(){const G=window.__gdrive,box=$('#kkDrvList');if(!G||IN_ART){toast('Google Drive hanya dari versi lokal.');return}box.innerHTML='<span class="hint">Membuka folder Drive…</span>';
 try{const L=G.parseLink(G.link());const d=await G.listFolder(L.id);const fs=(Array.isArray(d)?d:(d.files||d.items||[])).filter(f=>G.OK_EXT.test(f.name||''));box.innerHTML=fs.length?fs.slice(0,40).map(f=>`<button type="button" class="kk-chip" data-kdrv="${esc(f.id)}">${esc(f.name)}</button>`).join(''):'<span class="hint">Tidak ada dokumen di folder Drive.</span>'}catch(e){box.innerHTML=`<span class="hint">${esc(e.message)}</span>`}}
async function drvGet(id,name){const G=window.__gdrive,k=K();const J=job('Mengambil dokumen dari Drive');try{info('kkIdeInfo',`Mengunduh ${name}…`);const f=await G.fetchFile(id,name,m=>info('kkIdeInfo',m));const r=await S.readDocFile(f);k.bahan=String(r.text||'').slice(0,BAHAN_MAX);k.bahanIde=[];$('#kkBahan').value=k.bahan;save();info('kkIdeInfo',`Bahan dari ${name} terbaca. Tekan Buat naskah dari judul.`)}catch(e){info('kkIdeInfo',e.message)}finally{J.end()}}
/* ---------- Narasi ---------- */
function styleText(){const k=K(),lg=LOGAT[k.bahasa],sp=speakers();
 return k.mode==='dialog'?`Bacakan percakapan antara ${sp[0]} dan ${sp[1]} dalam bahasa ${k.bahasa}${lg?` dengan ${lg}`:''}. Suasana ${k.gaya.toLowerCase()}, seperti ${GAYA[k.gaya]}. Saling menanggapi secara alami, tempo sedang, beri jeda singkat di akhir kalimat, dan jangan membacakan nama pembicara.`
 :`Bacakan naskah ini dalam bahasa ${k.bahasa}${lg?` dengan ${lg}`:''}. Gaya ${k.gaya.toLowerCase()}, seperti ${GAYA[k.gaya]}. Tempo sedang dan jelas untuk video ${k.kategori.toLowerCase()}. Tekankan kata kunci, beri jeda singkat di akhir kalimat, dan jangan membacakan tanda kurung.`}
const WANITA=new Set(['Zephyr','Kore','Leda','Aoede','Callirrhoe','Autonoe','Despina','Erinome','Laomedeia','Achernar','Gacrux','Pulcherrima','Vindemiatrix','Sulafat']);
const vOpts=cur=>[['Wanita',1],['Pria',0]].map(([g,w])=>`<optgroup label="Suara ${g.toLowerCase()}">${VOICES.filter(([n])=>WANITA.has(n)===!!w).map(([n,d])=>`<option value="${n}"${n===cur?' selected':''}>${n} · ${d}</option>`).join('')}</optgroup>`).join('');
const EXP={tenang:.6,normal:1,hidup:1.5};
async function fillNarasi(){const k=K(),dlg=k.mode==='dialog',sp=speakers();$('#kkVoice').innerHTML=vOpts(k.voice);$('#kkVoice2').innerHTML=vOpts(k.voice2);$('#kkV2W').hidden=!dlg;$('#kkV1L').textContent=dlg?`Suara ${sp[0]}`:'Penutur';$('#kkV2L').textContent=`Suara ${sp[1]||'penutur 2'}`;$('#kkVName').textContent=dlg?`${k.voice} untuk ${sp[0]} dan ${k.voice2} untuk ${sp[1]}`:k.voice;$$('[data-kexp]').forEach(b=>b.classList.toggle('on',b.dataset.kexp===(k.exp||'normal')));$('#kkTTSOff').hidden=!!gKey();{const vs=k.vsrc||(gKey()?'gemini':'studio');$('#kkVSrc').value=vs;$$('[data-kvs]').forEach(b=>b.hidden=b.dataset.kvs!==vs);$('#kkTTSW').hidden=!gKey();$('#kkGVoices').hidden=vs==='qwen';$('#kkVRec').hidden=vs==='qwen';
  if(vs==='qwen'&&window.__qwen){const h=$('#kkQwHost');if(!h.firstElementChild)h.innerHTML=window.__qwen.panel('kk',{two:true});const p=h.querySelector('.qw');const w2=p.querySelector('[data-qv2w]');if(w2)w2.hidden=!dlg;const l1=p.querySelector('[data-qv1l]');if(l1)l1.textContent=dlg?`Suara ${sp[0]}`:'Suara (contoh yang ditiru)';const l2=p.querySelector('[data-qv2l]');if(l2)l2.textContent=`Suara ${sp[1]||'penutur 2'}`;window.__qwen.render()}}
 const rec=REC[k.gaya]||[];info('kkVRec',rec.length?`Cocok untuk gaya ${k.gaya.toLowerCase()}: ${rec.join(', ')}.`:'');
 info('kkSpkHint',dlg?`Di AI Studio pilih mode dua pembicara dan beri nama Speaker 1 "${sp[0]}", Speaker 2 "${sp[1]}".`:'');

 $$('[data-ktrim]').forEach(b=>b.classList.toggle('on',b.dataset.ktrim===k.trim.mode));$('#kkTrimMan').hidden=k.trim.mode!=='manual';$('#kkTrimMax').value=k.trim.max;
 syncInfo();await durInfo()}
let AN=null,ANbuf=null;
async function durInfo(){const k=K(),T=tgtDur(),b=await origBuf();const F=S.FULL;
 if(!b){info('kkDurInfo','Unggah rekaman dulu.');info('kkTrimRes','');return}
 if(ANbuf!==b){AN=analyze(b);ANbuf=b}
 info('kkDurInfo',`Rekaman ${fmtS(b.duration)}${F&&Math.abs(F.duration-b.duration)>.05?` (dipakai sekarang ${fmtS(F.duration)})`:''}, target ${fmtS(T)}.`);
 const m=k.trim.mode;if(m==='asli'){info('kkTrimRes',b.duration>T+1?`Lebih panjang ${fmtS(b.duration-T)} dari target. Potong jeda bisa memendekkannya.`:'Durasi sudah pas.');return}
 const max=m==='auto'?autoMax(AN,T):+k.trim.max;const L=trimLen(AN,max);$('#kkTrimOut').textContent=max.toFixed(2)+' dtk';
 info('kkTrimRes',`Hasil ${fmtS(L)} (jeda terpanjang ${max.toFixed(2)} dtk)${L>T+1?`. Masih ${fmtS(L-T)} lebih panjang: pendekkan naskah atau minta bacaan lebih cepat di AI Studio.`:'.'}`)}
async function useAudio(file,name){const J=job('Memasang rekaman narasi');try{const buf=await S.decode(await file.arrayBuffer());ORIG=buf;ANbuf=null;await S.mPut('kkorig',file);await S.setFullAudio(file,name||file.name||'narasi');S.P.voiceSrc='upload';try{S.renderControls()}catch(e){}S.changed(true);const synced=syncAudio(true);
  info('kkAudInfo',`${name||file.name||'Rekaman'} · ${fmtS(buf.duration)} terpasang sebagai narasi.${synced?` Waktu ${S.P.scenes.length} adegan sudah disesuaikan.`:''}`);K().trim.mode=buf.duration>tgtDur()+1?'auto':'asli';save();await fillNarasi()}catch(e){info('kkAudInfo','File audio tidak bisa dibaca.')}finally{J.end()}}
async function trimGo(){const k=K(),b=await origBuf();if(!b){toast('Unggah rekaman dulu.');return}const J=job('Menyesuaikan durasi narasi');
 try{if(k.trim.mode==='asli'){const blob=await S.mGet('kkorig');if(blob){await S.setFullAudio(blob,'narasi asli');syncAudio(true)}info('kkTrimRes',`Memakai audio asli, ${fmtS(b.duration)}.`);return}
  if(ANbuf!==b){AN=analyze(b);ANbuf=b}const max=k.trim.mode==='auto'?autoMax(AN,tgtDur()):+k.trim.max;const out=trimBuf(b,AN,max);await S.setFullAudio(new Blob([S.bufWav(out)],{type:'audio/wav'}),'narasi (jeda dipotong)');
  syncAudio(true);info('kkTrimRes',`Diterapkan: ${fmtS(b.duration)} → ${fmtS(out.duration)}.`);await durInfo()}catch(e){info('kkTrimRes',e.message)}finally{J.end()}}
let prevSrc=null;function playFull(){const F=S.FULL;if(prevSrc){try{prevSrc.stop()}catch(e){}prevSrc=null;$('#kkPlay').textContent='Dengar';return}if(!F){toast('Belum ada narasi.');return}const ctx=S.ac();const s=ctx.createBufferSource();s.buffer=F;s.connect(ctx.destination);s.onended=()=>{prevSrc=null;$('#kkPlay').textContent='Dengar'};s.start();prevSrc=s;$('#kkPlay').textContent='Berhenti'}
function splitChunks(text,max){const out=[];let cur='';for(const p of text.split(/\n+/)){const parts=p.length>max?p.split(/(?<=[.!?…])\s+/):[p];for(const x of parts){if(cur&&(cur+'\n'+x).length>max){out.push(cur);cur=x}else cur=cur?cur+'\n'+x:x}}if(cur)out.push(cur);return out}
let tryCtx=null;async function tryVoice(){const k=K(),b=$('#kkVTry');if(tryCtx){try{tryCtx.stop()}catch(e){}tryCtx=null}b.disabled=true;const J=job('Membuat contoh suara');
 try{const sent=(lines()[0]||{t:''}).t.split(/(?<=[.!?…])\s+/)[0]||'';const text=(sent.length>12?sent:'Halo, ini contoh suara untuk narasi videomu.').slice(0,220);info('kkAudInfo',`Membuat contoh suara ${k.voice}…`);
  const r=await gemTTS(text,'',{voice:k.voice,exp:k.exp});const buf=await S.decode(await wavOf([r.u8],r.sr).arrayBuffer());const ctx=S.ac(),src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);src.start();tryCtx=src;info('kkAudInfo',`Contoh suara ${k.voice} (${{tenang:'tenang',normal:'normal',hidup:'ekspresif'}[k.exp||'normal']}).`)}
 catch(e){info('kkAudInfo',e.message)}finally{J.end();b.disabled=false}}
async function ttsGo(){const k=K();if(!k.naskah.trim()){toast('Buat naskah dulu.');S.go('knaskah');return}const btn=$('#kkTTS');btn.disabled=true;const J=job('Gemini TTS membuat narasi');
 try{const style='',sp=speakers(),cfg=k.mode==='dialog'?{multi:[[sp[0],k.voice],[sp[1],k.voice2]],exp:k.exp}:{voice:k.voice,exp:k.exp};const chunks=splitChunks(spoken(),1400);const pcm=[];let sr=24000;
  for(let i=0;i<chunks.length;i++){info('kkAudInfo',`Gemini TTS membuat suara bagian ${i+1} dari ${chunks.length}…`);const r=await gemTTS(chunks[i],style,cfg);pcm.push(r.u8);sr=r.sr}
  await useAudio(wavOf(pcm,sr),`Gemini TTS (${k.voice})`)}catch(e){info('kkAudInfo',e.message+' Pakai jalur AI Studio di atas.')}finally{J.end();btn.disabled=false}}
/* Qwen3 TTS on this Mac: read the script in parts (each speaker with their own voice), join into one narration */
let QSTOP=false;window.addEventListener('qwen-change',()=>{if(S.APPMODE==='create'&&K().vsrc==='qwen')fillNarasi()});
function wavPCM(u8){const d=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);let o=12,sr=24000,ch=1;while(o+8<=u8.length){const id=String.fromCharCode(u8[o],u8[o+1],u8[o+2],u8[o+3]),n=d.getUint32(o+4,true);if(id==='fmt '){ch=d.getUint16(o+10,true);sr=d.getUint32(o+12,true)}if(id==='data')return{pcm:u8.subarray(o+8,o+8+n),sr,ch};o+=8+n+(n&1)}throw new Error('WAV dari Qwen3 TTS tidak terbaca.')}
async function qwGo(){const k=K(),Qw=window.__qwen;if(!Qw){toast('Modul Qwen3 TTS belum termuat. Muat ulang halaman.');return}if(!k.naskah.trim()){toast('Buat naskah dulu.');S.go('knaskah');return}
 const btn=$('#kkQwGo'),stp=$('#kkQwStop');btn.disabled=true;stp.hidden=false;QSTOP=false;const J=job('Qwen3 TTS membuat narasi',{cancel:()=>{QSTOP=true}});
 try{const q=Qw.Q(),dlg=k.mode==='dialog',sp=speakers();if(!q.voice){const st=await Qw.status();const m=(st.models||[]).find(x=>x.ready&&x.id===q.model)||(st.models||[]).find(x=>x.ready);if(m&&m.kind==='clone')throw new Error('Tambahkan contoh suara dulu (rekaman 5–15 detik) lalu tulis transkripnya.')}
  const parts=[];if(dlg){let cur=null;for(const l of lines()){const v=l.who&&sp[1]&&l.who===sp[1]?(q.voice2||q.voice):q.voice;if(cur&&cur.v===v&&(cur.t+'\n'+l.t).length<600)cur.t+='\n'+l.t;else{cur={v,t:l.t};parts.push(cur)}}}
  else splitChunks(S.stripDir?S.stripDir(spoken()):spoken(),600).forEach(t=>parts.push({v:q.voice,t}));
  const pcm=[];let sr=0,secs=0;const t0=Date.now();
  for(let i=0;i<parts.length;i++){if(QSTOP)throw new Error('Dihentikan.');const left=i?Math.round((Date.now()-t0)/i*(parts.length-i)/1000):0;info('kkAudInfo',`Qwen3 TTS membaca bagian ${i+1} dari ${parts.length}${i===0?' (memuat model dulu, bisa setengah menit)':left?`, sisa sekitar ${left} detik`:''}…`);
   const r=await Qw.tts(parts[i].t,{voice:parts[i].v});const w=wavPCM(r.u8);if(sr&&w.sr!==sr)throw new Error('Laju sampel berubah di tengah narasi.');sr=w.sr;if(pcm.length)pcm.push(new Uint8Array(Math.round(sr*.35)*2));pcm.push(w.pcm);secs+=r.secs||0}
  const vn=((Qw.ST&&Qw.ST.voices)||[]).find(v=>v.id===q.voice);await useAudio(wavOf(pcm,sr),`Qwen3 TTS${vn?` (${vn.name})`:''}`)}
 catch(e){info('kkAudInfo',e.message)}finally{J.end();btn.disabled=false;stp.hidden=true}}
/* screen text for a card: a short complete phrase (the title for the hook, the number or the question), never a sentence cut mid-way */
const shortT=(x,n)=>{const w=String(x||'').replace(/\s+/g,' ').trim().replace(/[,;:]$/,'').split(' ').filter(Boolean);return w.length<=n?w.join(' '):w.slice(0,n).join(' ').replace(/[,;:]$/,'')+'…'};
const accent=t=>{const w=t.split(' ');let bi=-1,bl=0;w.forEach((x,i)=>{const l=x.replace(/[^\p{L}\p{N}]/gu,'').length;if(l>bl){bl=l;bi=i}});if(bi<0||w.length<2)return t;w[bi]=`*${w[bi]}*`;return w.join(' ')};
function headOf(t,i){const k=K();t=String(t||'');let h='';
 if(i===0&&(k.judul||'').trim())h=shortT(k.judul,8);
 else{const num=t.match(/[^.,;!?]*\d[^.,;!?]*/);const q=(t.match(/[^.!?]*\?/)||[])[0];
  h=num?shortT(num[0],6):q?shortT(q,7):shortT(t.split(/[,.;:!?]/)[0],6)}
 return accent(h)}
/* older projects: replace headlines that were the first seven words of the narration */
function fixHeads(){let ch=false;(S.P.scenes||[]).forEach((s,i)=>{if(!s.card||!s.head||/\*/.test(s.head))return;const h=s.head.replace(/[,.;:]$/,'').trim(),n=String(s.narr||'').replace(/\s+/g,' ').trim();
 if(h.split(' ').length>=6&&n.toLowerCase().startsWith(h.toLowerCase())&&n.length>h.length+2){s.head=headOf(n,i);ch=true}});if(ch){try{S.renderScenes()}catch(e){}S.changed(false)}}
/* map the share of the script read so far to a time in the recording: pauses are skipped, cuts snap to the nearest pause */
function audioMap(F){const an=analyze(F),D=F.duration;const voiced=[];let p=0;for(const [a,b] of an.runs){if(a>p)voiced.push([p,a]);p=Math.max(p,b)}if(p<D)voiced.push([p,D]);const Tv=voiced.reduce((s,[a,b])=>s+b-a,0)||D;
 const tAt=fr=>{let v=fr*Tv;for(const [a,b] of voiced){if(v<=b-a)return a+v;v-=b-a}return D};
 const gaps=an.runs.filter(([a,b])=>a>.01&&b<D-.01).map(([a,b])=>(a+b)/2);const snap=t=>{let best=t,bd=.7;for(const g of gaps){const d=Math.abs(g-t);if(d<bd){bd=d;best=g}}return best};return {D,tAt,snap}}
const wps=()=>+(S.P.wps)||2.3;
const naskahKey=()=>phrases(999).map(x=>x.t).join(' ').replace(/\s+/g,' ').trim();
const scenesKey=()=>(S.P.scenes||[]).map(s=>s.narr).join(' ').replace(/\s+/g,' ').trim();
/* split the script into scenes; with a recording the cuts follow the voice, without one they use reading speed */
async function buildGo(){const k=K(),F=S.FULL;if(!k.naskah.trim()){toast('Buat naskah dulu.');S.go('knaskah');return}
 const old=(S.P.scenes||[]).filter(s=>s.kp);if(old.length&&!confirm(`Bagi ulang ${old.length} adegan dari naskah? Gambar dan video adegan yang kalimatnya sama tetap dipakai.`))return;
 const J=job('Membagi naskah jadi adegan');try{const sd=+k.sceneDur||3.5;
  const ph=phrases(Math.max(5,Math.round(sd*2.3*1.4)));if(!ph.length)throw new Error('Naskah kosong.');
  const C=ph.reduce((s,x)=>s+x.t.length+1,0);const M=F?audioMap(F):null;const D=M?M.D:Math.max(1,ph.reduce((s,x)=>s+x.t.split(' ').filter(Boolean).length,0)/wps());
  const tAt=M?M.tAt:fr=>fr*D,snap=M?M.snap:t=>t;
  const norm=t=>String(t).replace(/\s+/g,' ').trim();const oldT=old.map(o=>norm(o.narr));const used=new Set();
  /* an old scene whose sentences are still in the script keeps its exact cut, so its picture stays */
  const blockAt=i=>{for(let o=0;o<oldT.length;o++){if(used.has(o)||!oldT[o].startsWith(norm(ph[i].t)))continue;let t='';for(let j=i;j<ph.length;j++){t=norm(t+' '+ph[j].t);if(t===oldT[o]){used.add(o);return j-i+1}if(t.length>=oldT[o].length)break}}return 0};
  let acc=0,st=0,buf=[];const sc=[];const cutAt=(last,te)=>{let cut=last?D:snap(te);if(!last&&cut<st+.6)cut=te;return cut};
  for(let i=0;i<ph.length;i++){const n=old.length?blockAt(i):0;
   if(n){if(buf.length){const te=tAt(acc/C),cut=cutAt(false,te);sc.push({ph:buf,t0:st,t1:cut});st=cut;buf=[]}const blk=ph.slice(i,i+n);blk.forEach(x=>acc+=x.t.length+1);const last=i+n>=ph.length,cut=cutAt(last,tAt(acc/C));sc.push({ph:blk,t0:st,t1:cut,fixed:1});st=cut;i+=n-1;continue}
   const x=ph[i];acc+=x.t.length+1;buf.push(x);const te=tAt(acc/C),last=i===ph.length-1;if(last||te-st>=sd*.85){const cut=cutAt(last,te);sc.push({ph:buf,t0:st,t1:cut});st=cut;buf=[]}}
  if(sc.length>1&&!sc[sc.length-1].fixed&&!sc[sc.length-2].fixed&&sc[sc.length-1].t1-sc[sc.length-1].t0<sd*.45){const l=sc.pop();sc[sc.length-1].ph.push(...l.ph);sc[sc.length-1].t1=l.t1}
  const narr=sc.map(s=>s.ph.map(x=>x.t).join(' '));
  let arti=[];if(k.arti&&k.bahasa!=='Indonesia'&&aiOn()){try{info('kkBuildInfo','AI menerjemahkan arti tiap adegan…');const j=await ai(`Terjemahkan tiap baris berikut dari bahasa ${k.bahasa} ke bahasa Indonesia, singkat (maks 10 kata), urutan sama.\n${narr.map((t,i)=>`${i+1}. ${t}`).join('\n')}\nJSON: {"arti":["..."]}`);arti=(j.arti||[]).map(String)}catch(e){}}
  const isCard=(t,i)=>k.kartu&&(i===0||/\?|\d/.test(t));let lastCard=-9;
  const scenes=narr.map((t,i)=>{let card=isCard(t,i)&&i-lastCard>=5;if(card)lastCard=i;const head=arti[i]?arti[i]:card?headOf(t,i):'';return {head,narr:t,card}});
  const keep={};old.forEach(o=>{const key=o.narr.replace(/\s+/g,' ').trim();(keep[key]=keep[key]||[]).push(o)});
  S.applyScript({scenes:scenes.map(s=>({head:s.head,narr:s.narr}))});
  let kept=0;
  for(let i=0;i<S.P.scenes.length;i++){const s=S.P.scenes[i],x=sc[i];s.ft=Math.max(.3,x.t1-x.t0);s.card=!!scenes[i].card;s.kp={who:(x.ph.find(y=>y.who)||{}).who||'',prompt:'',tokoh:[],benda:[]};
   const o=(keep[s.narr.replace(/\s+/g,' ').trim()]||[]).shift();if(!o)continue;
   s.id=o.id;s.kp=Object.assign(s.kp,o.kp||{});s.card=!!o.card;if(o.head)s.head=o.head;['stock','t2vp','t2vj','aimedia','motion'].forEach(f=>{if(o[f]!=null)s[f]=o[f]});
   try{const vb=await S.mGet(`vid:${s.id}`);const ib=vb?null:await S.mGet(`img:${s.id}`);if(vb)await S.setSceneVid(s,vb);else if(ib)await S.setSceneImg(s,ib);if(vb||ib)kept++}catch(e){}}
  if(F)S.P.voiceSrc='upload';try{S.renderControls()}catch(e){}S.changed(true);k.splitKey=naskahKey();save();
  info('kkBuildInfo',`${S.P.scenes.length} adegan dibuat${F?`, mengikuti suara (${fmtS(D)})`:`, perkiraan ${fmtS(D)}; waktunya menyesuaikan setelah narasi dibuat`}${kept?`. ${kept} gambar atau video lama tetap dipakai`:''}.`);
  renderScenes();S.go('kadegan','adegan');setTimeout(()=>{if(!S.P.scenes.some(s=>s.kp&&s.kp.prompt))promptsGo(true)},300)}catch(e){info('kkBuildInfo',e.message)}finally{J.end()}}
/* fit the existing scenes to the recording without touching their pictures */
function syncAudio(quiet){const F=S.FULL,P=S.P;const sc=(P.scenes||[]).filter(s=>s.kp);if(!F||!sc.length||sc.length!==P.scenes.length){if(!quiet&&!F)toast('Buat atau unggah narasi dulu.');syncInfo();return false}
 let FA=null;try{FA=S.fullAlign?S.fullAlign(F,P.scenes):null}catch(e){FA=null}
 if(FA&&FA.length===P.scenes.length)P.scenes.forEach((s,i)=>{s.ft=+FA[i].speech.toFixed(3)});else{const M=audioMap(F),C=P.scenes.reduce((a,s)=>a+s.narr.length+1,0);let acc=0,st=0;
 P.scenes.forEach((s,i)=>{acc+=s.narr.length+1;const last=i===P.scenes.length-1;let cut=last?M.D:M.snap(M.tAt(acc/C));if(cut<st+.3)cut=Math.min(M.D,st+.3);s.ft=Math.max(.3,cut-st);st=cut})}
 P.voiceSrc='upload';try{S.renderControls()}catch(e){}S.changed(true);syncInfo();if(!quiet)toast(`Waktu ${P.scenes.length} adegan disesuaikan dengan suara.`);return true}
function syncInfo(){if(!$('#kkSyncInfo'))return;const F=S.FULL,n=(S.P.scenes||[]).filter(s=>s.kp).length;
 info('kkSyncInfo',!n?'Belum ada adegan. Buat dulu di langkah Adegan; waktunya nanti mengikuti suara ini.':!F?`${n} adegan menunggu suara. Setelah narasi terpasang, waktunya otomatis disesuaikan.`:`${n} adegan mengikuti suara ${fmtS(F.duration)}.${naskahKey()!==scenesKey()?' Naskah berubah setelah adegan dibuat: bagi ulang di langkah Adegan agar kalimatnya cocok dengan suara.':''}`)}
function splitInfo(){const k=K();$$('[data-ksd]').forEach(b=>b.classList.toggle('on',+b.dataset.ksd===+k.sceneDur));const kc=$('#kkKartu');if(kc)kc.checked=!!k.kartu;
 const n=(S.P.scenes||[]).filter(s=>s.kp).length,b=$('#kkBuild'),stale=n&&naskahKey()!==scenesKey();if(b)b.textContent=n?'Bagi ulang dari naskah':'Buat adegan dari naskah';
 info('kkSplitB',n?`${n} adegan`:''); if(stale)info('kkBuildInfo','Naskah berubah setelah adegan dibuat. Tekan Bagi ulang dari naskah; gambar adegan yang kalimatnya sama tetap dipakai.');
 else if(n&&!$('#kkBuildInfo').textContent)info('kkBuildInfo',S.FULL?'Waktu adegan mengikuti suara narasi.':'Waktu adegan masih perkiraan; akan menyesuaikan setelah narasi dibuat di langkah berikutnya.')}

/* ---------- Adegan ---------- */
const sceneURL=s=>{try{return S.rt(s).imgURL||''}catch(e){return ''}};
/* ---------- shared scene cards: every Adegan tab shows the same scenes, and each scene can be filled by any feature ---------- */
const FEATS=[['gambar','Gambar'],['kode','Kode'],['video','Video'],['edit','Edit']];
const SUB2F={adegan:'gambar',kode:'kode',klip:'video',edit:'edit'};
const PLANS=[['gambar','Gambar'],['kode','Kode animasi'],['video','Video'],['kartu','Kartu teks']];
const planOf=s=>s.card?'kartu':(s.plan||'gambar');
const P2F={gambar:'gambar',kode:'kode',video:'video',kartu:'gambar'};
/* on the Gambar tab a card opens on its planned feature; the other tabs open every card on their own feature */
const FTAB={};const curF=s=>{if(FTAB[s.id])return FTAB[s.id];const sub=(S.NAV&&S.NAV.sub&&S.NAV.sub.kadegan)||'adegan';return sub==='adegan'?P2F[planOf(s)]:SUB2F[sub]};
function setPlan(s,p){if(!s)return;if(p==='kartu'){s.card=true;if(!s.head)s.head=headOf(s.narr,S.P.scenes.indexOf(s))}else{s.card=false;s.plan=p}delete FTAB[s.id]}
/* is the scene filled the way its plan says? */
function planDone(s){const R=(()=>{try{return S.rt(s)||{}}catch(e){return {}}})(),X=window.__sps,p=planOf(s);
 if(p==='kartu')return true;if(p==='gambar')return !!R.imgURL&&!R.vid;if(p==='kode')return !!(X&&X.clipped&&X.clipped(s.id)&&R.vid);if(p==='video')return !!(s.stock&&s.stock.t==='video'&&R.vid);return false}
let LFILTER='semua';
function fillOf(s){const R=(()=>{try{return S.rt(s)||{}}catch(e){return {}}})(),X=window.__sps;
 if(s.card)return ['Kartu teks','mute'];if(R.vid||(s.stock&&s.stock.t==='video')){if(X&&X.clipped&&X.clipped(s.id)&&!(s.stock&&s.stock.t==='video'))return ['Animasi kode','ok'];return [`Video${s.stock&&s.stock.by?' · '+s.stock.by:''}`,'ok']}
 if(R.imgURL)return ['Gambar','ok'];return ['Kosong','warn']}
function featBody(s,i,f){const k=K(),kp=s.kp||{},url=sceneURL(s);
 if(f==='kode'){const X=window.__sps;if(!X)return '<p class="hint">Modul kode animasi belum termuat.</p>';const x=X.same()&&X.res?X.res.scenes[i]:null;const has=!!(x&&x.code);
  return `<p class="hint">${has?(X.clipped(s.id)?'Kode terpasang sebagai video adegan ini.':'Kode sudah ada. Tekan Pasang ke video agar menggantikan gambar.'):'AI menulis animasi adegan ini sebagai kode (gratis, berjalan di browser).'}</p>
  ${has?`<div class="kk-cprev" data-kcprev="${i}"></div>`:''}${x&&x.codeErr?`<p class="hint" style="color:#dc2626">Error: ${esc(x.codeErr)}</p>`:''}
  <input data-kcreq placeholder="${has?'Ubah adegan ini, mis. jadikan malam':'Arahan tambahan (opsional)'}">
  <div class="btns"><button type="button" class="btn sm primary" data-kcgo>${has?'Ubah dengan AI':'Buat kode'}</button>${has?`<button type="button" class="btn sm" data-kcuse>Pasang ke video</button>${x.codeErr?'<button type="button" class="btn sm" data-kcfix>Perbaiki error</button>':''}<button type="button" class="btn sm ghost" data-kcdel>Hapus kode</button>`:''}</div>`}
 if(f==='video'){const T=window.__t2v;if(!T)return '<p class="hint">Modul teks ke video belum termuat.</p>';const vid=s.stock&&s.stock.t==='video';const eng=T.engName();
  return `<p class="hint">Mesin: <b>${esc(eng)}</b> (ubah di tab Teks ke video). ${T.isJ()?'Prompt JSON.':'Prompt teks.'}</p>
  <textarea data-kvp rows="${T.isJ()?6:3}" spellcheck="false"${T.isJ()?' class="json"':''}>${esc(T.promptOf(s))}</textarea>
  <div class="btns"><button type="button" class="btn sm primary" data-kvgo>${eng==='Manual'?'Salin untuk Flow/Gemini':'Buat klip'}</button><button type="button" class="btn sm" data-kvcopy>Salin prompt</button><label class="btn sm">Pasang video<input type="file" accept="video/*" data-kvfile hidden></label>${vid?'<button type="button" class="btn sm ghost" data-kvdrop>Kembali ke gambar</button>':''}</div>`}
 if(f==='edit')return `<label>Teks layar<input data-khead value="${esc(String(s.head||'').replace(/\*/g,''))}" placeholder="Tulisan di layar (opsional)"></label>
  <label>Narasi adegan<textarea data-knarr rows="2">${esc(s.narr)}</textarea></label>
  <label class="kk-check"><input type="checkbox" data-kcard${s.card?' checked':''}><span>Kartu teks (tulisan saja, tanpa gambar)</span></label>
  <div class="btns"><button type="button" class="btn sm" data-kdetail>Detail lengkap (durasi, transisi, latar)</button></div>`;
 const ch=(list,key)=>k[list].filter(x=>x.nama).map(x=>`<button type="button" class="kk-chip${(kp[key]||[]).includes(x.id)?' on':''}" data-kt="${key}:${x.id}">${esc(x.nama)}</button>`).join('');
 return `<div class="kk-chips">${ch('tokoh','tokoh')}${ch('benda','benda')}<button type="button" class="kk-chip${s.card?' on':''}" data-kcardb title="Adegan berisi tulisan saja, tanpa gambar">Kartu teks</button></div>
  <textarea data-kprompt rows="2" placeholder="Deskripsi gambar adegan">${esc(kp.prompt||'')}</textarea>
  <div class="btns"><button type="button" class="btn sm" data-kregen>${url?'Buat ulang':'Buat gambar'}</button><button type="button" class="btn sm" data-kpc>Salin prompt</button><label class="btn sm">Unggah<input type="file" accept="image/*" data-kimg hidden></label></div>`}
function sceneHTML(s,i){const url=sceneURL(s),f=curF(s),[st,cls]=fillOf(s);
 return `<div class="kk-sc" data-ks="${i}" data-kpl="${planOf(s)}" data-kdone="${planDone(s)?1:0}"><div class="kk-scimg" data-kthumb="${i}">${url?`<img src="${url}" alt="">`:`<span>${s.card?'Kartu teks':'Belum ada gambar'}</span>`}<b>${i+1}</b></div><div class="kk-scb">
  <div class="kk-sch"><p class="kk-narr">${esc(s.narr)}</p><span class="badge ${cls}">${esc(st)}</span></div>
  <div class="kk-plan"><label>Rencana isi<select data-kplan>${PLANS.map(([v,l])=>`<option value="${v}"${planOf(s)===v?' selected':''}>${l}</option>`).join('')}</select></label><span class="kk-pdone ${planDone(s)?'ok':''}">${planDone(s)?'✓ sesuai rencana':'belum sesuai rencana'}</span></div>
  <div class="kk-ftab" role="tablist">${FEATS.map(([v,l])=>`<button type="button" data-kfeat="${v}" class="${v===f?'on':''}">${l}</button>`).join('')}</div>
  <div class="kk-fbody">${featBody(s,i,f)}</div></div></div>`}
/* scenes filled by video show a moving thumbnail, code scenes show their live preview */
async function cardMedia(){const P=S.P;for(let i=0;i<P.scenes.length;i++){const s=P.scenes[i];const box=document.querySelector(`[data-kthumb="${i}"]`);if(!box)continue;
  let R={};try{R=S.rt(s)||{}}catch(e){}if(R.vid||(s.stock&&s.stock.t==='video')){try{const b=await S.mGet(`vid:${s.id}`);if(b&&box.isConnected){const u=URL.createObjectURL(b);MURL.push(u);box.innerHTML=`<video src="${u}" muted loop playsinline autoplay></video><b>${i+1}</b>`}}catch(e){}}}
 const X=window.__sps;if(X&&X.preview)$$('[data-kcprev]').forEach(el=>{const d=X.preview(+el.dataset.kcprev);if(!d)return;const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.title='Pratinjau kode';f.srcdoc=d;el.appendChild(f)})}
const MURL=[];
/* the list itself moves to whichever Adegan tab is open */
function placeScenes(){const box=$('#kkScenes');if(!box)return;const sub=(S.NAV&&S.NAV.sub&&S.NAV.sub.kadegan)||'adegan';const host=document.querySelector(`#sec-kadegan>.sub[data-sub="${sub}"]`);if(!host)return;
 let wrap=$('#kkScW');if(!wrap){wrap=document.createElement('div');wrap.id='kkScW';wrap.innerHTML=`<div class="kk-schead"><h3>Semua adegan</h3><span class="hint">Tentukan rencana isi tiap adegan (gambar, kode animasi, video, atau kartu teks), lalu isi semuanya sekaligus. Tiap kartu tetap bisa dikerjakan dengan fitur mana pun.</span></div>
  <div class="card kk-planbar"><div class="kk-psum" id="kkPSum"></div>
  <div class="btns"><button class="btn" type="button" id="kkPlanAI">Rencana otomatis (AI)</button><label class="kk-pall">Ubah semua ke<select id="kkPlanAll"><option value="">pilih…</option>${PLANS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label></div>
  <div class="btns"><button class="btn primary" type="button" id="kkPlanRun">Isi semua sesuai rencana</button><button class="btn ghost" type="button" id="kkPlanStop" hidden>Hentikan</button></div>
  <div class="prog"><i id="kkPlanProg"></i></div><p class="hint" id="kkPlanInfo"></p>
  <div class="kk-filter" id="kkFilter"></div></div>`;box.before(wrap);wrap.appendChild(box)}
 if(wrap.parentElement!==host){if(sub==='edit')host.prepend(wrap);else host.appendChild(wrap)}}
function renderScenes(){const box=$('#kkScenes');if(!box)return;placeScenes();MURL.splice(0).forEach(u=>URL.revokeObjectURL(u));const P=S.P,has=P.scenes.length>0;
 box.innerHTML=has?P.scenes.map(sceneHTML).join(''):`<div class="card"><h3>Belum ada adegan</h3><p class="hint">Tekan <b>Buat adegan dari naskah</b> di atas.</p><div class="btns"><button class="btn primary" id="kkBuild2">Buat adegan dari naskah</button></div></div>`;
 const n=P.scenes.length,done=P.scenes.filter(s=>sceneURL(s)||s.card).length;info('kkACount',has?`${done}/${n} siap`:'');
 const gp=P.scenes.filter(s=>planOf(s)==='gambar'),gd=gp.filter(s=>sceneURL(s)).length;const a=$('#kkAAll');if(a)a.textContent=gd&&gd<gp.length?`Lengkapi gambar yang belum (${gp.length-gd})`:'Buat semua gambar';syncEng();splitInfo();planSum();if(has)cardMedia()}
function planSum(){const P=S.P,box=$('#kkPSum'),fl=$('#kkFilter');if(!box)return;const cnt={};PLANS.forEach(([v])=>cnt[v]=P.scenes.filter(s=>planOf(s)===v));const left=P.scenes.filter(s=>!planDone(s)).length;
 box.innerHTML=P.scenes.length?PLANS.filter(([v])=>cnt[v].length).map(([v,l])=>`<span class="badge ${cnt[v].every(planDone)?'ok':'mute'}">${l}: ${cnt[v].filter(planDone).length}/${cnt[v].length}</span>`).join('')+`<span class="badge ${left?'warn':'ok'}">${left?left+' adegan belum terisi':'Semua adegan terisi'}</span>`:'';
 if(fl)fl.innerHTML=P.scenes.length?[['semua','Semua'],['belum','Belum terisi'],...PLANS].map(([v,l])=>`<button type="button" class="chip${LFILTER===v?' on':''}" data-kfilter="${v}">${l}</button>`).join(''):'';applyFilter()}
function applyFilter(){$$('#kkScenes .kk-sc').forEach(c=>{c.hidden=LFILTER==='semua'?false:LFILTER==='belum'?c.dataset.kdone==='1':c.dataset.kpl!==LFILTER})}
/* AI (or a simple rule) decides which feature fits each scene */
async function planAI(){const P=S.P;if(!P.scenes.length)return;const b=$('#kkPlanAI');b.disabled=true;
 try{let out=null;if(aiOn()||(S.aiEnsure&&await S.aiEnsure())){info('kkPlanInfo','AI menyusun rencana isi tiap adegan…');try{const j=await ai(`Kamu sutradara video ${S.P.aspect==='16:9'?'YouTube':'pendek'}. Tentukan cara terbaik mengisi visual tiap adegan:
- "kode": angka, statistik, perbandingan, urutan langkah, daftar, diagram, peta, atau teks penting yang cocok dianimasikan sebagai grafik (gratis).
- "video": aksi atau gerakan yang benar-benar butuh video bergerak (paling banyak 25% adegan, karena mahal atau terbatas).
- "kartu": hook singkat, pertanyaan retoris, atau kalimat penekanan yang cukup tampil sebagai tulisan besar.
- "gambar": selain itu (tokoh, suasana, tempat, benda).
${P.scenes.map((s,i)=>`${i+1}. ${s.narr}`).join('\n')}
JSON: {"rencana":[{"no":1,"isi":"gambar"}]}`);out=(j.rencana||[])}catch(e){info('kkPlanInfo',e.message+' Memakai aturan sederhana.')}}
  P.scenes.forEach((s,i)=>{const x=out&&out.find(y=>+y.no===i+1);let p=x&&['gambar','kode','video','kartu'].includes(x.isi)?x.isi:null;
   if(!p)p=/\d/.test(s.narr)&&/(persen|%|juta|ribu|miliar|tahun|kali|langkah|data|angka)/i.test(s.narr)?'kode':(i===0&&/\?$/.test(s.narr.trim())?'kartu':'gambar');setPlan(s,p)});
  S.changed(false);renderScenes();const c={};P.scenes.forEach(s=>{const p=planOf(s);c[p]=(c[p]||0)+1});info('kkPlanInfo',`Rencana: ${PLANS.filter(([v])=>c[v]).map(([v,l])=>`${c[v]} ${l.toLowerCase()}`).join(', ')}. Ubah di kartu kalau kurang pas, lalu tekan Isi semua sesuai rencana.`)}
 finally{b.disabled=false}}
/* fill every scene with its planned feature: pictures first, then code animation, then video clips */
let PRUN=null;
async function planRun(){if(PRUN||ABUSY)return;const P=S.P;if(!P.scenes.length){toast('Buat adegan dulu.');return}const todo=P.scenes.map((s,i)=>i).filter(i=>!planDone(P.scenes[i]));if(!todo.length){info('kkPlanInfo','Semua adegan sudah terisi sesuai rencana.');return}
 const st={stop:false,ac:new AbortController()};PRUN=st;const halt=()=>{st.stop=true;st.ac.abort();info('kkPlanInfo','Menghentikan setelah langkah yang sedang berjalan…')};const J=job('Mengisi adegan sesuai rencana',{cancel:halt});
 const sb=$('#kkPlanStop'),rb=$('#kkPlanRun'),bar=$('#kkPlanProg');sb.hidden=false;rb.disabled=true;const by=p=>todo.filter(i=>planOf(P.scenes[i])===p);const notes=[];let done=0;const tick=()=>{done++;if(bar)bar.style.width=Math.round(done/todo.length*100)+'%'};
 try{const G=by('gambar'),Kd=by('kode'),V=by('video');
  const busyVid=G.filter(i=>{try{return !!S.rt(P.scenes[i]).vid}catch(e){return false}});if(busyVid.length)notes.push(`adegan ${busyVid.map(i=>i+1).join(', ')} masih memakai video; tekan Kembali ke gambar di kartunya kalau ingin gambar`);
  const gList=G.filter(i=>!busyVid.includes(i)&&!sceneURL(P.scenes[i]));
  if(gList.length){if(imgEng()==='manual')notes.push(`${gList.length} gambar perlu dibuat manual (mesin gambar Manual)`);
   else{if(gList.some(i=>!(P.scenes[i].kp&&P.scenes[i].kp.prompt)))await promptsGo(true);for(const i of gList){if(st.stop)break;info('kkPlanInfo',`Gambar adegan ${i+1}…`);const c=document.querySelector(`[data-ks="${i}"]`);if(c)c.classList.add('kk-busy');
    try{await sceneImg(i,t=>info('kkPlanInfo',`Gambar adegan ${i+1}: antre gratis, ${t} dtk lagi…`));S.changed(false)}catch(e){notes.push(`gambar adegan ${i+1} gagal (${e.message})`)}tick();renderScenes()}}}
  if(Kd.length&&!st.stop){const X=window.__sps;if(!X)notes.push('modul kode animasi belum termuat');else{if(!X.same())X.fromCreate();
    for(const i of Kd){if(st.stop)break;const x=X.res&&X.res.scenes[i];if(x&&x.code)continue;info('kkPlanInfo',`AI menulis kode adegan ${i+1}…`);try{await X.codeGen(i,null,false)}catch(e){notes.push(`kode adegan ${i+1} gagal`)}}
    if(!st.stop){info('kkPlanInfo','Merender kode animasi…');try{const r=await X.codeClips(st.ac.signal,m=>info('kkPlanInfo',m),()=>{},Kd);if(r.bad)notes.push(`${r.bad} kode animasi gagal dirender`)}catch(e){if(!st.stop)notes.push('render kode: '+e.message)}}
    Kd.forEach(tick);S.changed(false);renderScenes()}}
  if(V.length&&!st.stop){const T=window.__t2v;if(!T)notes.push('modul video belum termuat');else if(T.ST.eng==='manual')notes.push(`${V.length} klip video perlu dibuat manual di Google Flow atau Gemini (salin prompt di kartunya)`);
   else{info('kkPlanInfo',`Membuat ${V.length} klip video (${T.engName()})…`);if(T.ST.eng==='google')await T.gRun(V);else await T.run(V,false);V.forEach(tick);renderScenes()}}
  const left=P.scenes.filter(s=>!planDone(s)).length;info('kkPlanInfo',`${st.stop?'Dihentikan. ':''}${left?`${left} adegan belum terisi`:'Semua adegan terisi sesuai rencana'}.${notes.length?' Catatan: '+notes.join('; ')+'.':''}`)}
 finally{PRUN=null;J.end();sb.hidden=true;rb.disabled=false;setTimeout(()=>{if(bar)bar.style.width='0'},1500);renderScenes()}}
const fullPrompt=s=>{const k=K(),kp=s.kp||{};const who=[...(kp.tokoh||[]).map(id=>k.tokoh.find(x=>x.id===id)),...(kp.benda||[]).map(id=>k.benda.find(x=>x.id===id))].filter(Boolean);
 return `${styleName()}. ${kp.prompt||s.narr}\n${who.length?`Characters and objects: ${who.map(x=>`${x.nama}${x.desc?` (${x.desc})`:''}`).join('; ')}. Keep face, hair and clothing identical to the reference.\n`:''}Visual style: ${styleName()||'ilustrasi'}. Aspect ratio ${S.P.aspect}. No text, letters, subtitles or watermark.`};
async function promptsGo(quiet){const k=K(),P=S.P;if(!P.scenes.length)return;if(!aiOn()){P.scenes.forEach(s=>{s.kp=s.kp||{tokoh:[],benda:[]};if(!s.kp.prompt)s.kp.prompt=s.narr});save();renderScenes();if(!quiet)toast('AI belum aktif; prompt memakai teks narasi.');return}
 const J=job('AI menulis prompt adegan');try{const tk=k.tokoh.filter(x=>x.nama),bd=k.benda.filter(x=>x.nama);
  for(let a=0;a<P.scenes.length;a+=20){info('kkAStat',`AI menulis prompt adegan ${a+1}–${Math.min(P.scenes.length,a+20)} dari ${P.scenes.length}…`);const part=P.scenes.slice(a,a+20);
   const j=await ai(`Kamu sutradara visual video "${k.judul||k.topik}". Gaya visual: ${styleName()||'ilustrasi'}. Rasio ${P.aspect}.
Tokoh: ${tk.length?tk.map(x=>`${x.nama} (${x.desc||x.jenis})`).join('; '):'tidak ada tokoh tetap'}.
Benda/lokasi: ${bd.length?bd.map(x=>`${x.nama} (${x.desc||x.jenis})`).join('; '):'-'}.
Untuk tiap adegan, tulis deskripsi satu gambar dalam bahasa Inggris (model gambar lebih paham) yang menggambarkan narasinya: subjek, aksi, latar, sudut kamera, pencahayaan, 1–2 kalimat, tanpa teks di gambar. Setiap kali tokoh tampil, tulis lagi ciri fisik dan pakaiannya secara lengkap agar wajahnya sama di semua adegan. Isi "tokoh" dan "benda" dengan nama persis seperti daftar di atas.
${part.map((s,i)=>`${a+i+1}. ${s.narr}`).join('\n')}
JSON: {"adegan":[{"no":1,"prompt":"...","tokoh":["nama"],"benda":["nama"]}]}`);
   (j.adegan||[]).forEach((x,i)=>{const s=P.scenes[(+x.no||a+i+1)-1];if(!s)return;const ids=(names,list)=>(names||[]).map(n=>list.find(t=>t.nama.toLowerCase()===String(n).toLowerCase())).filter(Boolean).map(t=>t.id);s.kp=Object.assign(s.kp||{},{prompt:String(x.prompt||s.narr),tokoh:ids(x.tokoh,tk),benda:ids(x.benda,bd)})})}
  P.scenes.forEach(s=>{s.kp=s.kp||{tokoh:[],benda:[]};if(!s.kp.prompt)s.kp.prompt=s.narr});save();renderScenes();info('kkAStat','Prompt siap. Periksa, lalu buat gambarnya.')}catch(e){info('kkAStat',e.message)}finally{J.end()}}
async function sceneImg(i,onWait){const P=S.P,s=P.scenes[i];if(!s)return;const k=K(),kp=s.kp||{};const refs=[];for(const id of [...(kp.tokoh||[]),...(kp.benda||[])]){const b=await refBlob(id);if(b)refs.push(b)}
 const blob=await makeImage(fullPrompt(s),refs,P.aspect,seedOf()+i,onWait);await S.setSceneImg(s,blob);await S.mPut(`img:${s.id}`,blob)}
let ABUSY=false;
async function allGo(){if(ABUSY)return;const P=S.P;if(!P.scenes.some(s=>s.kp)){toast('Buat adegan dulu: tekan Buat adegan dari naskah.');return}if(imgEng()==='manual'){toast('Mesin gambar Manual: salin prompt tiap adegan, buat di Gemini, lalu Unggah.');return}
 if(!P.scenes.some(s=>s.kp&&s.kp.prompt))await promptsGo(true);const gi=P.scenes.map((s,i)=>i).filter(i=>planOf(P.scenes[i])==='gambar');if(!gi.length){toast('Tidak ada adegan dengan rencana Gambar. Ubah rencana di kartu adegan.');return}const todo=gi.filter(i=>!sceneURL(P.scenes[i]));const list=todo.length?todo:gi;
 ABUSY=true;let done=0,bad=0,stop='';const halt=()=>{if(!stop){stop='Dihentikan. Gambar yang sudah jadi tetap dipakai.';info('kkAStat','Menghentikan setelah gambar yang sedang dibuat…')}};AHALT=halt;const J=job('Membuat gambar adegan',{cancel:halt});const bar=$('#kkAProg');const sb=$('#kkAStop');if(sb)sb.hidden=false;
 const one=async i=>{const el=document.querySelector(`[data-ks="${i}"]`);if(el)el.classList.add('kk-busy');for(let a=0;a<2;a++){try{await sceneImg(i,t=>info('kkAStat',`${done}/${list.length} gambar · antre gratis, gambar berikutnya ${t} dtk lagi…`));break}catch(e){if(/key|billing|permission|403/i.test(e.message)){stop=e.message;break}if(a===1)bad++}}done++;if(bar)bar.style.width=`${done/list.length*100}%`;info('kkAStat',`${done}/${list.length} gambar adegan…`);
  const card=document.querySelector(`[data-ks="${i}"]`);if(card)card.outerHTML=sceneHTML(P.scenes[i],i)};
 try{const q=[...list],par=imgEng()==='free'&&!pollKey()?[0]:[0,1];if(par.length===1)info('kkAStat',`Mode gratis: ${list.length} gambar, sekitar ${Math.ceil(list.length*46/60)} menit. Halaman boleh ditinggal, jangan ditutup.`);await Promise.all(par.map(async()=>{while(q.length&&!stop)await one(q.shift())}));S.changed(false);renderScenes();
  info('kkAStat',stop?`Berhenti: ${stop}`:`${list.length-bad} gambar jadi${bad?`, ${bad} gagal (tekan lagi untuk mencoba)`:''}. Periksa tiap adegan, buat ulang yang belum cocok.`)}finally{ABUSY=false;AHALT=null;J.end();if(sb)sb.hidden=true;if(bar)setTimeout(()=>bar.style.width='0',800)}}
let AHALT=null,CABORT=null;

/* ---------- Ekspor: Flow Music, thumbnail, YouTube ---------- */
function fillEkspor(){const k=K();const m=$('#kkMood');if(m){m.innerHTML=opts(MOODS,k.mood);const t=$('#kkMP');if(document.activeElement!==t)t.value=k.mprompt}
 $$('[data-ktm]').forEach(b=>b.classList.toggle('on',b.dataset.ktm===k.thumb.mode));const tm=$('#kkTMan');if(tm){tm.hidden=k.thumb.mode!=='manual';$('#kkTU').value=k.thumb.utama;$('#kkTP').value=k.thumb.pendukung;$('#kkTA').value=k.thumb.arahan}
 const mi=$('#kkMInfo'),mn=$('#kkMNone');if(mi&&!mi.dataset.set){const on=S.P.musicSrc==='upload';mi.textContent=on?'Musik unggahan sedang dipakai. Atur volumenya di Mixing.':'Belum ada musik latar.';if(mn)mn.hidden=!on}thumbSrcUI();thumbShow()}
async function musicPrompt(){const k=K(),T=Math.round(S.FULL?S.FULL.duration:tgtDur()),alat=ALAT[k.bahasa];const J=job('AI menulis prompt musik');
 try{let p='';if(aiOn()){const j=await ai(`Tulis satu prompt dalam bahasa Inggris untuk Google Flow Music agar membuat musik latar instrumental video berjudul "${k.judul||k.topik}". Kategori ${k.kategori}, gaya ${k.gaya}, nuansa ${k.mood==='Otomatis'?'sesuai isi':k.mood}${alat?`, sentuhan ${alat}`:''}. Durasi sekitar ${T} detik. Wajib: instrumental tanpa vokal, tidak menutupi suara narator, tempo dan instrumen spesifik, struktur awal-tengah-akhir. Maksimal 60 kata.\nJSON: {"prompt":"..."}`);p=String(j.prompt||'')}
  if(!p)p=`Instrumental background music for a ${k.kategori.toLowerCase()} video, ${k.mood==='Otomatis'?'warm and curious':k.mood.toLowerCase()} mood${alat?`, with ${alat}`:''}, steady mid tempo, soft and unobtrusive under a voice-over, no vocals, gentle intro and clean ending, about ${T} seconds.`;
  k.mprompt=p;$('#kkMP').value=p;save()}catch(e){toast(e.message)}finally{J.end()}}
function useMusic(file){const mf=$('#musicFile');if(!mf){toast('Kolom musik tidak ditemukan.');return}S.P.musicSrc='upload';try{S.renderControls()}catch(e){}const dt=new DataTransfer();dt.items.add(file);mf.files=dt.files;mf.dispatchEvent(new Event('change',{bubbles:true}));info('kkMInfo',`${file.name} dipakai sebagai musik latar. Atur volumenya di Mixing.`);const mn=$('#kkMNone');if(mn)mn.hidden=false}
let THUMB=null,thumbURL='';
/* one thumbnail per project, shared with Publikasi and Podcast: stamped so the newest one wins wherever it was made */
const stampT=b=>new File([b],'thumbnail.'+(((b.type||'image/jpeg').split('/')[1])||'jpg'),{type:b.type||'image/jpeg',lastModified:Date.now()});
async function setKKThumb(blob,quiet){const f=stampT(blob);THUMB=f;if(thumbURL){URL.revokeObjectURL(thumbURL);thumbURL=''}await S.mPut('kkthumb',f);await thumbShow();if(!quiet)window.dispatchEvent(new CustomEvent('ss-thumb',{detail:{from:'kk'}}))}
async function thumbFit(file){const [w,h]=S.P.aspect==='16:9'?[1280,720]:[1080,1920];const im=await createImageBitmap(file);const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');const sc=Math.max(w/im.width,h/im.height);c.fillStyle='#000';c.fillRect(0,0,w,h);c.drawImage(im,(w-im.width*sc)/2,(h-im.height*sc)/2,im.width*sc,im.height*sc);return await new Promise(r=>cv.toBlob(r,'image/jpeg',.92))}
window.addEventListener('ss-thumb',e=>{if(e.detail&&e.detail.from==='kk')return;THUMB=null;if(thumbURL){URL.revokeObjectURL(thumbURL);thumbURL=''}thumbShow()});
async function thumbShow(){if(!THUMB){try{THUMB=await S.mGet('kkthumb')}catch(e){}}const box=$('#kkTPrev');if(!box)return;if(THUMB){if(!thumbURL)thumbURL=URL.createObjectURL(THUMB);box.innerHTML=`<img src="${thumbURL}" alt="Thumbnail">`;$('#kkTDl').hidden=false}else{box.innerHTML='';$('#kkTDl').hidden=true}}
async function thumbText(){const k=K();if(k.thumb.mode==='auto'&&aiOn()){const j=await ai(`Buat teks thumbnail untuk video "${k.judul||k.topik}" (${k.kategori}, bahasa ${k.bahasa}). Tulisan utama maks 4 kata yang memancing rasa penasaran, tulisan pendukung maks 5 kata, dan arahan visual satu kalimat dalam bahasa Inggris.\nJSON: {"utama":"...","pendukung":"...","arahan":"..."}`);Object.assign(k.thumb,{utama:String(j.utama||''),pendukung:String(j.pendukung||''),arahan:String(j.arahan||'')});save()}
 if(!k.thumb.utama)k.thumb.utama=String(k.judul||k.topik||'').split(' ').slice(0,4).join(' ')}
function thumbPrompt(){const k=K(),tk=k.tokoh.filter(x=>x.nama);return `${styleName()}. Eye-catching ${S.P.aspect==='16:9'?'YouTube 16:9':'vertical 9:16'} thumbnail background about "${k.judul||k.topik}". ${k.thumb.arahan||'Strong expressive subject, simple background, high contrast.'} ${tk.length?`Show ${tk.map(x=>`${x.nama} (${x.desc||x.jenis})`).join(' and ')}.`:''} Leave empty space for big text. Visual style: ${styleName()}. No text or letters in the image.`}
/* text is drawn by the app, not by the image model, so it is always sharp and spelled right */
async function thumbCompose(bg){const [w,h]=S.P.aspect==='16:9'?[1280,720]:[1080,1920];const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
 let im;try{im=await createImageBitmap(bg)}catch(e){im=await new Promise((res,rej)=>{const x=new Image();x.onload=()=>res(x);x.onerror=()=>rej(new Error('Gambar latar tidak bisa dibaca.'));x.src=URL.createObjectURL(bg)})}const iw=im.width||im.naturalWidth,ih=im.height||im.naturalHeight;const sc=Math.max(w/iw,h/ih);c.drawImage(im,(w-iw*sc)/2,(h-ih*sc)/2,iw*sc,ih*sc);
 const g=c.createLinearGradient(0,h*.45,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.78)');c.fillStyle=g;c.fillRect(0,0,w,h);
 const k=K(),U=String(k.thumb.utama||'').toUpperCase(),Pd=String(k.thumb.pendukung||'');try{await document.fonts.load(`${Math.round(w*.1)}px Anton`)}catch(e){}
 const wrap=(t,fs,maxW)=>{c.font=`${fs}px Anton, Impact, sans-serif`;const out=[];let line='';for(const wd of t.split(' ')){const tt=line?line+' '+wd:wd;if(c.measureText(tt).width>maxW&&line){out.push(line);line=wd}else line=tt}if(line)out.push(line);return out};
 let fs=Math.round(w*(S.P.aspect==='16:9'?.11:.14)),L=wrap(U,fs,w*.88);while(L.length>3&&fs>40){fs-=6;L=wrap(U,fs,w*.88)}
 const y0=h*(S.P.aspect==='16:9'?.88:.86)-L.length*fs*1.05-(Pd?fs*.55:0);c.textAlign='center';c.textBaseline='top';c.lineJoin='round';
 L.forEach((ln,i)=>{const y=y0+i*fs*1.05;c.font=`${fs}px Anton, Impact, sans-serif`;c.lineWidth=fs*.14;c.strokeStyle='#000';c.strokeText(ln,w/2,y);c.fillStyle=i===0?'#FFD23F':'#fff';c.fillText(ln,w/2,y)});
 if(Pd){const ps=Math.round(fs*.42),y=y0+L.length*fs*1.05+fs*.1;c.font=`700 ${ps}px Poppins, Arial, sans-serif`;const tw=c.measureText(Pd).width;c.fillStyle='#E8452C';c.fillRect(w/2-tw/2-ps*.5,y-ps*.15,tw+ps,ps*1.35);c.fillStyle='#fff';c.fillText(Pd,w/2,y)}
 return await new Promise(r=>cv.toBlob(r,'image/jpeg',.92))}
/* ---------- thumbnail background: AI picture, a scene picture, an upload, or a plain backdrop so a thumbnail always comes out ---------- */
const TSRCH={ai:'Mesin gambar sama dengan langkah Adegan. Kalau gagal atau antre terlalu lama, thumbnail otomatis memakai gambar adegan terbaik.',adegan:'Pilih gambar adegan yang paling menarik untuk latar.',unggah:'Pakai foto atau gambar sendiri sebagai latar.'};
async function frameOf(vb){const u=URL.createObjectURL(vb);try{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=u;
  await new Promise((res,rej)=>{v.onloadeddata=res;v.onerror=()=>rej(new Error('video'));setTimeout(()=>rej(new Error('video')),8000)});
  v.currentTime=Math.min(1,(v.duration||2)/2);await new Promise(r=>{v.onseeked=r;setTimeout(r,3000)});const c=document.createElement('canvas');c.width=v.videoWidth||720;c.height=v.videoHeight||1280;c.getContext('2d').drawImage(v,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,'image/jpeg',.92))}finally{URL.revokeObjectURL(u)}}
async function sceneBg(i){const s=S.P.scenes[i];if(!s)return null;try{const ib=await S.mGet(`img:${s.id}`);if(ib)return ib}catch(e){}try{const vb=await S.mGet(`vid:${s.id}`);if(vb)return await frameOf(vb)}catch(e){}return null}
/* the scene picture most likely to sell the video: one that shows a character, else the first picture */
async function bestSceneBg(){const P=S.P,order=[...P.scenes.keys()].sort((a,b)=>{const t=s=>((s.kp&&s.kp.tokoh)||[]).length?0:1;return t(P.scenes[a])-t(P.scenes[b])||a-b});
 for(const i of order){if(P.scenes[i].card)continue;const b=await sceneBg(i);if(b)return {b,i}}return null}
function plainBg(){const [w,h]=S.P.aspect==='16:9'?[1280,720]:[1080,1920];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1d2b64');g.addColorStop(1,'#E8452C');x.fillStyle=g;x.fillRect(0,0,w,h);
 const r=x.createRadialGradient(w*.5,h*.35,10,w*.5,h*.35,Math.max(w,h)*.6);r.addColorStop(0,'rgba(255,210,63,.45)');r.addColorStop(1,'rgba(255,210,63,0)');x.fillStyle=r;x.fillRect(0,0,w,h);
 return new Promise(res=>c.toBlob(res,'image/jpeg',.92))}
const withTimeout=(p,ms,msg)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error(msg)),ms))]);
async function thumbScenes(){const box=$('#kkTSc');if(!box)return;const k=K(),P=S.P;box.classList.toggle('w',P.aspect==='16:9');const out=[];
 for(let i=0;i<P.scenes.length;i++){const s=P.scenes[i];let u='';try{u=(S.rt(s)||{}).imgURL||''}catch(e){}if(!u)continue;out.push(`<button type="button" data-ktsc="${i}" class="${k.thumb.sc===i?'on':''}" title="Adegan ${i+1}"><img src="${u}" alt=""></button>`)}
 box.innerHTML=out.join('')||'<p class="hint">Belum ada adegan bergambar. Buat gambar adegan dulu, atau pilih sumber lain.</p>'}
function thumbSrcUI(){const k=K(),m=k.thumb.src||'ai';$$('[data-ktsrc]').forEach(b=>b.classList.toggle('on',b.dataset.ktsrc===m));const sw=$('#kkTScW'),uw=$('#kkTUpW');if(sw)sw.hidden=m!=='adegan';if(uw)uw.hidden=m!=='unggah';info('kkTSrcHint',TSRCH[m]);if(m==='adegan')thumbScenes()}
async function thumbGo(){const btn=$('#kkTGo');btn.disabled=true;const J=job('Membuat thumbnail');const k=K();let note='';
 try{info('kkTInfo','Menyiapkan teks thumbnail…');try{await thumbText()}catch(e){if(!k.thumb.utama)k.thumb.utama=String(k.judul||k.topik||'').split(' ').slice(0,4).join(' ');note='Teks dari judul (AI tidak menjawab). '}
  fillEkspor();const pr=thumbPrompt();k.thumb.prompt=pr;const m=k.thumb.src||'ai';let bg=null;
  let why='',from='';
  if(m==='unggah'){try{bg=await S.mGet('kkthumbbg')}catch(e){}if(!bg){info('kkTInfo','Pilih gambar latar dulu.');return}from='gambar unggahan'}
  else if(m==='adegan'){const i=k.thumb.sc>=0?k.thumb.sc:-1;bg=i>=0?await sceneBg(i):null;if(bg)from=`gambar adegan ${i+1}`}
  else if(imgEng()==='manual'){S.copyText(pr);why='Mesin gambar Manual, jadi prompt latar disalin untuk Gemini.'}
  else if(ABUSY){why='Gambar adegan sedang dibuat.'}
  else{info('kkTInfo','Membuat gambar latar thumbnail…');const refs=[];for(const t of k.tokoh)if(t.nama){const b=await refBlob(t.id);if(b)refs.push(b)}
   try{bg=await withTimeout(makeImage(pr,refs,S.P.aspect==='16:9'?'16:9':'9:16',seedOf()+7,t=>info('kkTInfo',`Antre gambar gratis, ${t} dtk lagi…`)),150e3,'Gambar AI terlalu lama (lebih dari 2,5 menit)');from='gambar AI baru'}
   catch(e){why=String(e.message||'Gambar AI gagal').replace(/\s*Coba lagi sebentar\.?/,'').replace(/\.$/,'')+'.'}}
  if(!bg){const b=await bestSceneBg();if(b){bg=b.b;from=`gambar adegan ${b.i+1}`;if(m==='adegan')k.thumb.sc=b.i}}
  if(!bg){bg=await plainBg();from='latar polos (belum ada gambar adegan)'}
  note+=why?`${why} `:'';
  const blob=await thumbCompose(bg);await setKKThumb(blob);save();
  info('kkTInfo',`Thumbnail jadi dengan ${from}. ${note}${note?'':'Ubah tulisannya lewat Atur sendiri lalu buat lagi.'}`.trim())}
 catch(e){info('kkTInfo','Thumbnail gagal: '+e.message)}finally{J.end();btn.disabled=false}}
async function ytGo(){const k=K();const J=job('AI menulis deskripsi YouTube');info('kkYInfo','AI menulis…');
 try{const j=await ai(`Buat metadata YouTube untuk video berjudul "${k.judul||k.topik}" (${k.kategori}, bahasa ${k.bahasa}). Ringkasan isi: ${String(k.naskah).slice(0,1500)}
Tulis: judul (maks 90 karakter), deskripsi 3 paragraf pendek bahasa Indonesia dengan ajakan berlangganan dan 3 tagar di akhir, serta 15 tag pencarian.
JSON: {"judul":"...","deskripsi":"...","tags":["..."]}`);k.yt={judul:String(j.judul||k.judul),deskripsi:String(j.deskripsi||''),tags:(j.tags||[]).join(', ')};save();fillEkspor();info('kkYInfo','Siap disalin.')}catch(e){info('kkYInfo',e.message)}finally{J.end()}}

/* ---------- events ---------- */
const root=['#sec-kide','#sec-knaskah','#sec-knarasi','#sec-kadegan','#sec-ekspor'];
document.addEventListener('input',e=>{const el=e.target;if(!el.closest||!el.closest(root.join(',')))return;const k=K();
 const map={kkVisCustom:'visCustom',kkTopik:'topik',kkJudul:'judul',kkArahan:'arahan',kkNaskah:'naskah',kkBahan:'bahan',kkMP:'mprompt'};if(map[el.id]){k[map[el.id]]=el.value;save();if(el.id==='kkNaskah')nInfo();return}
 if(el.id==='kkPK'){try{localStorage.setItem('studioShorts.pollKey',el.value.trim())}catch(x){}syncEng();return}
 if(el.id==='kkTrimMax'){k.trim.max=+el.value;save();durInfo();return}
 if(['kkTU','kkTP','kkTA'].includes(el.id)){k.thumb[{kkTU:'utama',kkTP:'pendukung',kkTA:'arahan'}[el.id]]=el.value;save();return}
 if(['kkYJ','kkYD','kkYT'].includes(el.id)){k.yt[{kkYJ:'judul',kkYD:'deskripsi',kkYT:'tags'}[el.id]]=el.value;save();return}
 const row=el.closest('.kk-ref');if(row&&el.dataset.kf){const it=k[row.dataset.kl].find(x=>x.id===row.dataset.kid);if(it){it[el.dataset.kf]=el.value;save()}return}
 const sc=el.closest('[data-ks]');if(sc&&el.matches('[data-kprompt]')){const s=S.P.scenes[+sc.dataset.ks];if(s){s.kp=s.kp||{tokoh:[],benda:[]};s.kp.prompt=el.value;save()}}
 if(sc&&el.matches('[data-kvp]')){const T=window.__t2v;if(T)T.setPrompt(+sc.dataset.ks,el.value)}
 if(sc&&el.matches('[data-khead]')){const s=S.P.scenes[+sc.dataset.ks];if(s){s.head=el.value;save()}}
 if(sc&&el.matches('[data-knarr]')){const s=S.P.scenes[+sc.dataset.ks];if(s){s.narr=el.value;const p=sc.querySelector('.kk-narr');if(p)p.textContent=el.value;save()}}});
document.addEventListener('change',async e=>{const el=e.target;if(!el.closest||!el.closest(root.join(',')))return;const k=K();
 const sel={kkKat:'kategori',kkBahasa:'bahasa',kkFormat:'format',kkGayaN:'gaya',kkMood:'mood'};if(sel[el.id]){k[sel[el.id]]=el.value;save();if(el.id==='kkBahasa')fillIde();return}
 if(el.id==='kkTFin'&&el.files[0]){const f=el.files[0];el.value='';if(!/^image\//.test(f.type)){toast('Pilih file gambar.');return}try{await setKKThumb(await thumbFit(f));info('kkTInfo',`${f.name} dipasang sebagai thumbnail. Dipakai otomatis di Publikasi.`)}catch(x){toast('Gambar tidak bisa dibaca.')}return}if(el.id==='kkTUp'&&el.files[0]){const f=el.files[0];if(!/^image\//.test(f.type)){toast('Pilih file gambar.');return}await S.mPut('kkthumbbg',f);k.thumb.src='unggah';save();thumbSrcUI();info('kkTSrcHint',`${f.name} dipakai sebagai latar. Tekan Buat thumbnail.`);return}if(el.id==='kkArti'){k.arti=el.checked;save();return}if(el.id==='kkKartu'){k.kartu=el.checked;save();return}
 if(el.id==='kkDur'){k.durasi=+el.value;save();nInfo();return}if(el.id==='kkSeriN'){k.seri.n=+el.value;k.seri.cur=Math.min(k.seri.cur,k.seri.n);save();fillNaskah();return}if(el.id==='kkSeriCur'){k.seri.cur=+el.value;save();return}
 if(el.id==='kkVSrc'){k.vsrc=el.value;save();fillNarasi();return}if(el.id==='kkSumber'){k.sumber=el.value;save();srcShow();return}if(el.id==='kkVoice'){k.voice=el.value;save();fillNarasi();return}if(el.id==='kkVoice2'){k.voice2=el.value;save();fillNarasi();return}
 if(el.id==='kkAudF'&&el.files[0]){await useAudio(el.files[0]);el.value='';return}
 if(el.id==='kkMF'&&el.files[0]){useMusic(el.files[0]);el.value='';return}
 if(el.id==='kkAI'){setAI(el.value);return}
 if(el.id==='kkBahanF'&&el.files[0]){const f=el.files[0];el.value='';try{toast('Membaca dokumen…');const r=await S.readDocFile(f);k.bahan=String(r.text||'').slice(0,BAHAN_MAX);$('#kkBahan').value=k.bahan;k.bahanIde=[];save();bideShow();info('kkIdeInfo',`Bahan terbaca: ${Math.round(k.bahan.length/1000)} ribu karakter${String(r.text||'').length>BAHAN_MAX?' (dipotong)':''}. Tekan Cari ide dari bahan, atau langsung Buat naskah dari bahan.`)}catch(err){toast(err.message)}return}
 const row=el.closest('.kk-ref');if(row&&el.matches('[data-kup]')&&el.files[0]){await setRef(row.dataset.kid,el.files[0]);renderRefs();return}
 if(row&&el.dataset.kf==='jenis'){const it=k[row.dataset.kl].find(x=>x.id===row.dataset.kid);if(it){it.jenis=el.value;save()}return}
 if(el.id==='kkPlanAll'&&el.value){const v=el.value;S.P.scenes.forEach(x=>setPlan(x,v));el.value='';S.changed(false);renderScenes();info('kkPlanInfo',`Semua adegan direncanakan: ${PLANS.find(p=>p[0]===v)[1]}.`);return}
 const sc=el.closest('[data-ks]');if(sc){const i=+sc.dataset.ks,s=S.P.scenes[i];if(!s)return;
  if(el.matches('[data-kcard]')){s.card=el.checked;if(s.card&&!s.head)s.head=s.narr.split(' ').slice(0,7).join(' ');save();renderScenes();return}
  if(el.matches('[data-kplan]')){setPlan(s,el.value);S.changed(false);sc.outerHTML=sceneHTML(s,i);planSum();cardMedia();return}
  if(el.matches('[data-kvfile]')&&el.files[0]){s.plan='video';s.card=false;const T=window.__t2v;if(T){try{await T.use(s,el.files[0],'video sendiri');toast(`Video dipasang di adegan ${i+1}.`)}catch(err){toast('Video tidak bisa dibaca.')}}renderScenes();return}
  if(el.matches('[data-kimg]')&&el.files[0]){const f=el.files[0];if(planOf(s)!=='kartu')s.plan='gambar';try{await S.setSceneImg(s,f);await S.mPut(`img:${s.id}`,f);S.changed(false)}catch(err){toast('Gambar tidak bisa dibaca.')}sc.outerHTML=sceneHTML(s,i);renderScenes()}}});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.closest(root.join(',')))return;const k=K();const id=b.id;
 const acts={kkJudulGo:judulGo,kkIdeGo:ideGo,kkNGo:naskahGo,kkTrimGo:trimGo,kkPlay:playFull,kkTTS:ttsGo,kkQwGo:qwGo,kkQwStop:()=>{QSTOP=true},kkBuild:buildGo,kkBuild2:buildGo,kkSync:()=>syncAudio(false),kkAAll:allGo,kkAPr:()=>promptsGo(false),kkMPGo:musicPrompt,kkTGo:thumbGo};
 if(acts[id]){acts[id]();return}
 if(id==='kkPlanAI'){planAI();return}if(id==='kkPlanRun'){planRun();return}if(id==='kkPlanStop'){if(PRUN){PRUN.stop=true;PRUN.ac.abort();info('kkPlanInfo','Menghentikan…')}return}if(b.dataset.kfilter){LFILTER=b.dataset.kfilter;planSum();return}
 if(id==='kkAStop'){if(AHALT)AHALT();return}if(id==='kkCodeStop'){if(CABORT)CABORT.abort();return}
 if(id==='kkBIde'){bahanIdeas();return}
 if(b.dataset.kbide!=null){const x=(k.bahanIde||[])[+b.dataset.kbide];if(x){k.judul=x.judul;k.arahan=x.sudut;$('#kkJudul').value=k.judul;$('#kkArahan').value=k.arahan;save();bideShow();info('kkIdeInfo','Ide dipilih. Tekan Buat naskah dari bahan.')}return}
 if(id==='kkBGo'){if(!String(k.bahan||'').trim()){toast('Isi atau unggah bahan dulu.');return}S.go('knaskah');setTimeout(naskahGo,50);return}
 if(id==='kkMPr'){if(!(k.judul||k.topik).trim()){toast('Isi judul atau topik dulu.');$('#kkJudul').focus();return}S.copyText(naskahPrompt());info('kkIdeInfo','Prompt disalin. Tempel di AI pilihanmu, lalu tempel jawabannya di bawah.');return}
 if(id==='kkMUse'){const t=$('#kkMPaste').value.trim();if(!t){toast('Tempel jawaban AI dulu.');return}let nk='';try{const j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));nk=String(j.naskah||'');if(j.judul&&!k.judul)k.judul=String(j.judul)}catch(e){}if(!nk)nk=t.replace(/```[a-z]*\n?/gi,'').replace(/^\s*(berikut|ini)[^\n]*:\s*\n/i,'').trim();k.naskah=clean(nk,k.mode==='dialog');$('#kkMPaste').value='';save();$('#kkJudul').value=k.judul;S.go('knaskah');toast('Naskah dari AI lain dipakai. Sunting kalau perlu, lalu lanjut ke Narasi.');return}
 if(id==='kkDrv'){drvList();return}
 if(id==='kkCodeUse'){const X=window.__sps;if(!X||!X.fromCreate()||!X.hasCode()){toast('Buat kode adegan dulu di atas.');return}const ac=new AbortController();CABORT=ac;const J=job('Memasang kode animasi ke adegan',{cancel:()=>ac.abort()});b.disabled=true;const cs=$('#kkCodeStop');if(cs)cs.hidden=false;try{const kOnly=S.P.scenes.map((x,j)=>j).filter(j=>planOf(S.P.scenes[j])==='kode');const r=await X.codeClips(ac.signal,m=>info('kkCodeInfo',m),p=>{const e=$('#kkCodeProg');if(e)e.style.width=(p*100)+'%'},kOnly.length?kOnly:null);info('kkCodeInfo',`${r.n} adegan memakai animasi kode${r.bad?`, ${r.bad} gagal`:''}. Cek di pratinjau, lalu render di Ekspor.`);S.changed(false)}catch(e){info('kkCodeInfo',ac.signal.aborted?'Dihentikan. Adegan yang sudah dirender tetap dipakai.':e.message)}finally{J.end();CABORT=null;if(cs)cs.hidden=true;b.disabled=false;const e=$('#kkCodeProg');if(e)e.style.width='0'}return}if(b.dataset.kdrv){drvGet(b.dataset.kdrv,b.textContent);return}
 if(id==='kkAis'){window.open(AIS,'_blank','noopener');return}if(id==='kkFlow'){window.open(FLOWM,'_blank','noopener');return}if(id==='kkAGem'){window.open(GEMW,'_blank','noopener');return}
 if(id==='kkVTry'){tryVoice();return}
 if(id==='kkCopyN'){if(!k.naskah.trim()){toast('Naskah masih kosong.');return}S.copyText(spoken());return}
 if(id==='kkMPCopy'){const t=$('#kkMP').value.trim();if(!t){await musicPrompt()}S.copyText($('#kkMP').value.trim());return}
 if(id==='kkACopy'){S.copyText(S.P.scenes.map((s,i)=>s.card?'':`Adegan ${i+1}:\n${fullPrompt(s)}`).filter(Boolean).join('\n\n'));return}
 if(id==='kkTCopy'){S.copyText(thumbPrompt());return}
 if(id==='kkTDl'&&THUMB){S.saveFile(`thumbnail-${S.slugify(k.judul||'video')}.${(THUMB.type||'image/png').split('/')[1]||'png'}`,THUMB);return}
 if(id==='kkAddTokoh'||id==='kkAddBenda'){const list=id==='kkAddTokoh'?'tokoh':'benda';k[list].push({id:uid(),nama:'',jenis:list==='tokoh'?'Otomatis':'Benda',desc:''});save();await renderRefs();const rows=$$(`[data-kl="${list}"] [data-kf="nama"]`);if(rows.length)rows[rows.length-1].focus();return}
 if(b.dataset.kj!=null){k.judul=k.judulOpts[+b.dataset.kj]||'';$('#kkJudul').value=k.judul;save();info('kkIdeInfo','Judul dipakai. Lanjut atur kategori, gaya, dan tokoh.');return}
 if(b.dataset.kidea!=null){k.topik=k.ideOpts[+b.dataset.kidea]||'';$('#kkTopik').value=k.topik;save();judulGo();return}
 if(b.dataset.kmode){k.mode=b.dataset.kmode;save();fillNaskah();return}if(b.dataset.kseri!=null){k.seri.on=b.dataset.kseri==='1';save();fillNaskah();return}
 if(b.dataset.kexp){k.exp=b.dataset.kexp;save();fillNarasi();return}
 if(b.dataset.ktrim){k.trim.mode=b.dataset.ktrim;save();fillNarasi();return}if(b.dataset.ksd){k.sceneDur=+b.dataset.ksd;save();splitInfo();return}
 if(b.dataset.keng){setEng(b.dataset.keng);syncEng();return}
 if(b.dataset.kout){setOut(b.dataset.kout);return}
 if(b.dataset.kvisg!=null){VISG=+b.dataset.kvisg;visRender();return}
 if(b.dataset.kvis){k.visual=b.dataset.kvis;save();visRender();if(k.visual==='sendiri'){const t=$('#kkVisCustom');if(t)t.focus()}return}
 if(id==='kkVisAI'){visAI();return}
 if(id==='kkMNone'){S.P.musicSrc='none';try{S.renderControls()}catch(e){}S.changed(true);info('kkMInfo','Tanpa musik latar.');b.hidden=true;return}
 if(b.dataset.ktm){k.thumb.mode=b.dataset.ktm;save();fillEkspor();return}if(b.dataset.ktsrc){k.thumb.src=b.dataset.ktsrc;save();thumbSrcUI();return}if(b.dataset.ktsc!=null){k.thumb.sc=+b.dataset.ktsc;save();thumbScenes();return}if(b.dataset.kcp){S.copyText(($('#'+b.dataset.kcp)||{}).value||'');return}
 const row=b.closest('.kk-ref');if(row){const list=row.dataset.kl,it=k[list].find(x=>x.id===row.dataset.kid);if(!it)return;
  if(b.matches('[data-kdel]')){k[list]=k[list].filter(x=>x!==it);save();renderRefs();return}if(b.matches('[data-kcopy]')){S.copyText(refPrompt(it,list==='tokoh'?'tokoh':'benda'));return}if(b.matches('[data-kgen]')){refGen(row);return}}
 const sc=b.closest('[data-ks]');if(sc){const i=+sc.dataset.ks,s=S.P.scenes[i];if(!s)return;
  if(b.dataset.kt){const [key,tid]=b.dataset.kt.split(':');s.kp=s.kp||{tokoh:[],benda:[]};const arr=s.kp[key]=s.kp[key]||[];const at=arr.indexOf(tid);if(at>=0)arr.splice(at,1);else arr.push(tid);b.classList.toggle('on',at<0);save();return}
  if(b.dataset.kfeat){FTAB[s.id]=b.dataset.kfeat;sc.outerHTML=sceneHTML(s,i);cardMedia();return}
  if(b.matches('[data-kcgo],[data-kcfix]')){const X=window.__sps;if(!X)return;s.plan='kode';s.card=false;if(!X.same())X.fromCreate();const rq=(sc.querySelector('[data-kcreq]')||{}).value||'';await X.codeGen(i,rq.trim()||null,b.matches('[data-kcfix]'));renderScenes();return}
  if(b.matches('[data-kcuse]')){const X=window.__sps;if(!X)return;if(!X.same())X.fromCreate();s.plan='kode';s.card=false;const ac=new AbortController();CABORT=ac;const J=job('Memasang kode animasi ke adegan',{cancel:()=>ac.abort()});b.disabled=true;try{const r=await X.codeClips(ac.signal,m=>toast(m),()=>{},[i]);toast(r.n?`${r.n} adegan memakai animasi kode.`:'Kode sudah terpasang.');S.changed(false)}catch(err){toast(ac.signal.aborted?'Render kode dihentikan.':err.message)}finally{CABORT=null;J.end();renderScenes()}return}
  if(b.matches('[data-kcdel]')){const X=window.__sps;if(planOf(s)==='kode')s.plan='gambar';if(X&&X.dropCode){await X.dropCode(i);renderScenes()}return}
  if(b.matches('[data-kvgo]')){const T=window.__t2v;s.plan='video';s.card=false;if(T){await T.goScene(i);renderScenes()}return}
  if(b.matches('[data-kvcopy]')){const T=window.__t2v;if(T){S.copyText(T.promptOf(s));toast('Prompt video disalin.')}return}
  if(b.matches('[data-kvdrop]')){const T=window.__t2v;if(planOf(s)==='video')s.plan='gambar';if(T)await T.dropScene(i);renderScenes();return}
  if(b.matches('[data-kdetail]')){S.go('kadegan','edit');setTimeout(()=>{const c=[...document.querySelectorAll('#sec-kadegan [data-id]')].find(x=>x.dataset.id===s.id&&!x.closest('#kkScW'));if(c){c.scrollIntoView({behavior:'smooth',block:'start'});c.classList.add('kk-flash');setTimeout(()=>c.classList.remove('kk-flash'),1600)}else toast('Detail lengkap ada di bawah daftar adegan.')},250);return}
  if(b.matches('[data-kpc]')){S.copyText(fullPrompt(s));return}
  if(b.matches('[data-kcardb]')){s.card=!s.card;if(s.card&&!s.head)s.head=s.narr.split(' ').slice(0,7).join(' ').replace(/[,.;:]$/,'');S.changed(false);renderScenes();return}
  if(b.matches('[data-kregen]')){if(planOf(s)!=='kartu')s.plan='gambar';if(imgEng()==='manual'){S.copyText(fullPrompt(s));toast('Prompt disalin. Buat di Gemini, lalu tekan Unggah.');return}sc.classList.add('kk-busy');b.disabled=true;const J=job(`Membuat gambar adegan ${i+1}`);try{await sceneImg(i);S.changed(false)}catch(err){toast(err.message)}finally{J.end()}renderScenes()}}});
const drop=(id,fn)=>{const z=$('#'+id);if(!z)return;['dragenter','dragover'].forEach(ev=>z.addEventListener(ev,e=>{e.preventDefault();z.classList.add('ov')}));['dragleave','drop'].forEach(ev=>z.addEventListener(ev,()=>z.classList.remove('ov')));
 z.addEventListener('drop',e=>{e.preventDefault();const f=[...(e.dataTransfer.files||[])].find(x=>/^audio\//.test(x.type)||/\.(wav|mp3|m4a|ogg|aac|flac)$/i.test(x.name));if(f)fn(f);else toast('Tarik file audio (WAV atau MP3).')})};
drop('kkDrop',f=>useAudio(f));drop('kkMDrop',f=>useMusic(f));

/* ---------- projects: recent list and an empty new project ---------- */
let LASTPID=S.P.pid;
function pidCheck(){if(S.P.pid===LASTPID)return;LASTPID=S.P.pid;REF.clear();refURL.forEach(u=>URL.revokeObjectURL(u));refURL.clear();ORIG=null;ANbuf=null;AN=null;THUMB=null;if(thumbURL){URL.revokeObjectURL(thumbURL);thumbURL=''}}
const fmtD=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
async function projMenu(){try{await S.projSave()}catch(e){}const L=await S.projList(),cur=S.P.pid;
 const rows=L.slice(0,30).map(p=>`<div class="kk-pj${p.pid===cur?' on':''}"><div class="kk-pjt"><b>${esc(p.name||'Proyek tanpa judul')}</b><small>${p.n||0} adegan${p.dur?' · '+S.fmtT(p.dur):''} · ${esc(fmtD(p.updated))}</small></div><div class="btns">${p.pid===cur?'<span class="badge ok">Sedang dibuka</span>':`<button type="button" class="btn sm primary" data-pjo="${esc(p.pid)}">Buka</button><button type="button" class="btn sm ghost" data-pjd="${esc(p.pid)}">Hapus</button>`}</div></div>`).join('');
 S.modal('Proyek',`<div class="btns"><button type="button" class="btn primary" data-pjn>+ Proyek baru (kosong)</button></div><p class="hint">Proyek tersimpan otomatis. Proyek baru mulai dari langkah Ide tanpa isi; proyek ini tetap ada di daftar.</p><h4 style="margin:14px 0 6px">Proyek terbaru</h4><div class="kk-pjs">${rows||'<p class="hint">Belum ada proyek tersimpan.</p>'}</div>`,[{label:'Tutup',ghost:true}]);
 $('#mBody').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-pjn')){S.closeModal();const k0=S.P.kk||{};if(!String(S.P.title||'').trim()&&!(k0.judul||k0.topik||k0.naskah)&&S.P.scenes.every(x=>!String(x.narr||'').trim()&&!String(x.head||'').trim())){S.go('kide');toast('Proyek ini masih kosong, langsung pakai saja.');return}S.newProject();pidCheck();setTimeout(()=>{try{fillIde()}catch(x){}},50);return}
  if(b.dataset.pjo){b.disabled=true;b.textContent='Membuka…';const ok=await S.projOpen(b.dataset.pjo);S.closeModal();if(ok){pidCheck();S.go(S.P.scenes.some(x=>x.kp)?'kadegan':'kide')}return}
  if(b.dataset.pjd){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Yakin hapus?';return}await S.projDelete(b.dataset.pjd);b.closest('.kk-pj').remove();toast('Proyek dihapus.')}}}
{const bar=document.querySelector('header.bar'),undo=$('#undoBtn');if(bar&&!$('#kkProj')){const btn=document.createElement('button');btn.className='ibtn create-only';btn.id='kkProj';btn.type='button';btn.title='Proyek: terbaru dan baru';btn.setAttribute('aria-label','Proyek');btn.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';btn.addEventListener('click',projMenu);(undo||bar.lastChild).before(btn)}
 const res=$('#result .btns');if(res&&!$('#kkNewAfter'))res.insertAdjacentHTML('beforeend','<button class="btn" type="button" id="kkNewAfter">Selesai, buat proyek baru</button>');
 document.addEventListener('click',e=>{if(e.target.closest('#kkNewAfter'))projMenu()})}
document.head.insertAdjacentHTML('beforeend','<style>.kk-pjs{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto}.kk-pj{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.kk-pj.on{border-color:var(--acc);background:var(--accSoft)}.kk-pjt{display:flex;flex-direction:column;gap:2px;min-width:0}.kk-pjt b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kk-pjt small{color:var(--mute)}.kk-pj .btns{flex:none;margin:0}</style>');
/* ---------- refresh on entering a step ---------- */
const FILL={kide:fillIde,knaskah:fillNaskah,knarasi:fillNarasi,kadegan:renderScenes,ekspor:fillEkspor};
const OLD={skrip:1,gaya:1,audio:1};
const prev=window.__goAlias;
const mapOld=(sec,sub)=>sec==='spsvisual'?['kadegan',sub==='veo'?'klip':'kode']:sec==='spsatur'?['kide','ide']:sec==='spsnaskah'?['knaskah','naskah']:sec==='spsrender'?['ekspor','render']:sec==='skrip'?(!sub||sub==='scene'?['kadegan','edit']:['kide','ide']):sec==='gaya'?['ekspor','tampil']:sec==='audio'?(sub==='musik'||sub==='efek'?['ekspor','suara']:['knarasi','narasi']):null;
window.__goAlias=(sec,sub)=>{let r=prev?prev(sec,sub):null;{const m=mapOld(r?r[0]:sec,r?r[1]:sub);if(m)r=m}pidCheck();if(syncTitle())try{S.changed(false)}catch(e){};try{fixHeads()}catch(e){}const s2=r?r[0]:sec,u2=r?r[1]:sub;if(s2==='kadegan'&&(u2==='kode'||u2==='klip'||(!u2&&/kode|klip/.test((S.NAV.sub||{}).kadegan||''))))setTimeout(()=>{try{window.__sps&&window.__sps.fromCreate()}catch(e){}},0);if(FILL[s2])setTimeout(()=>{try{FILL[s2]()}catch(e){console.warn(e)}},0);return r};
S.renderRail();
if(['sps','yt','xv'].includes(S.APPMODE))S.go('kide');
const cur=S.NAV&&S.NAV.sec;if(S.APPMODE==='create'){if(!cur||OLD[cur]||!STEPS.includes(cur))S.go('kide');else S.go(cur)}
window.__kk={renderScenes,fullPrompt,styleName,K,analyze,trimLen,autoMax,phrases,buildGo,styleText,ttsGo,useAudio,gemTTS,freeImage,makeImage,imgEng}}
