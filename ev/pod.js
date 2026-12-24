/* Studio Shorts · Podcast → video YouTube (16:9). Unggah MP3, tulis judul, subjudul, dan sumber buku,
   pilih template dan gelombang suara (atau minta AI membuat template), buat thumbnail, render MP4,
   lalu unggah ke YouTube lewat bridge lokal. */
(()=>{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,$$,esc,toast,IN_ART}=S;
const IC={pdsrt:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 13h4M13 13h4M7 16h7"/>',pdaudio:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',pdtampil:'<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',pdthumb:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/>',pdrender:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>'};
const SEC={
 pdaudio:{t:'Audio podcast',d:'Unggah MP3 podcast. Video YouTube 16:9 memakai seluruh episode, atau pilih sebagian.',subs:[['file','Audio']],rl:'Audio'},
 pdtampil:{t:'Tampilan',d:'Template, judul dan sumber buku, gelombang suara, serta cover.',subs:[['tpl','Template'],['teks','Judul & sumber'],['gel','Gelombang'],['latar','Cover & latar']],rl:'Tampilan'},
 pdsrt:{t:'Subtitle',d:'Subtitle dari file SRT atau transkrip AI, tampil di video, diterjemahkan, dan ikut ke YouTube.',subs:[['srt','Subtitle'],['bahasa','Terjemahan']],rl:'Subtitle'},
 pdthumb:{t:'Thumbnail',d:'Thumbnail YouTube 1280×720 dari judul, cover, dan sumber buku.',subs:[['thumb','Thumbnail']],rl:'Thumbnail'},
 pdrender:{t:'Render & YouTube',d:'Render jadi MP4 16:9, lalu unggah ke channel YouTube kamu sebagai video biasa.',subs:[['render','Render'],['tulis','Skill YouTube'],['yt','Unggah YouTube']],rl:'Render'}};
Object.assign(S.SECS,SEC);S.MODES.pod=Object.keys(SEC);Object.assign(S.ICON,IC);

/* ---------- templates ---------- */
const LAYOUTS=[['kiri','Cover kiri'],['tengah','Tengah'],['bawah','Bar bawah'],['kartu','Kartu'],['radio','Radio'],['buku','Ulasan buku'],['bebas','Bebas (AI)']];
const STYLES=[['bars','Batang'],['mirror','Cermin'],['eq','Equalizer LED'],['wave','Gelombang halus'],['ribbon','Pita berlapis'],['line','Osiloskop'],['circle','Lingkaran'],['blob','Gumpalan'],['dots','Titik']];
const FONTS=['Poppins','Montserrat','Plus Jakarta Sans','Anton','Bebas Neue','Playfair Display','Archivo Black','Space Grotesk'];
const DECOS=[['glow','Cahaya'],['grid','Kisi'],['dots','Bintik'],['rings','Cincin'],['stripes','Garis miring'],['none','Polos']];
const TPLS=[
 {id:'studio',n:'Studio Malam',layout:'kiri',bg:['#0f172a','#312e81'],tcol:'#ffffff',acc:'#FFD23F',wcol:'#FFD23F',font:'Poppins',style:'bars',shape:'kotak',deco:'glow'},
 {id:'senja',n:'Senja Hangat',layout:'kartu',bg:['#7c2d12','#db2777'],tcol:'#fff7ed',acc:'#fde68a',wcol:'#fde68a',font:'Montserrat',style:'wave',shape:'kotak',deco:'rings'},
 {id:'krem',n:'Minimal Krem',layout:'tengah',bg:['#f5efe6','#e7d8c0'],tcol:'#1f2937',acc:'#b45309',wcol:'#b45309',font:'Playfair Display',style:'line',shape:'bulat',deco:'none'},
 {id:'neon',n:'Neon Radio',layout:'radio',bg:['#050816','#1e1b4b'],tcol:'#e0f2fe',acc:'#22d3ee',wcol:'#22d3ee',font:'Space Grotesk',style:'eq',shape:'kotak',deco:'grid'},
 {id:'kajian',n:'Kajian Buku',layout:'buku',bg:['#14532d','#1e3a2f'],tcol:'#f0fdf4',acc:'#facc15',wcol:'#a3e635',font:'Playfair Display',style:'dots',shape:'buku',deco:'dots'},
 {id:'berita',n:'Berita Pagi',layout:'bawah',bg:['#0c4a6e','#0d9488'],tcol:'#ffffff',acc:'#38bdf8',wcol:'#ffffff',font:'Archivo Black',style:'mirror',shape:'kotak',deco:'stripes'},
 {id:'lingkar',n:'Lingkar Cerita',layout:'kiri',bg:['#1e1b4b','#831843'],tcol:'#ffffff',acc:'#f472b6',wcol:'#f9a8d4',font:'Plus Jakarta Sans',style:'circle',shape:'bulat',deco:'glow'},
 {id:'kaset',n:'Retro Kaset',layout:'radio',bg:['#7c2d12','#ea580c'],tcol:'#fff7ed',acc:'#fef08a',wcol:'#fef08a',font:'Bebas Neue',style:'ribbon',shape:'kotak',deco:'stripes'},
 {id:'elegan',n:'Elegan Emas',layout:'tengah',bg:['#111111','#3f3f46'],tcol:'#fafaf9',acc:'#d4af37',wcol:'#d4af37',font:'Playfair Display',style:'blob',shape:'bulat',deco:'rings'},
 {id:'ceria',n:'Pop Ceria',layout:'kartu',bg:['#db2777','#7c3aed'],tcol:'#ffffff',acc:'#fde047',wcol:'#fde047',font:'Anton',style:'bars',shape:'kotak',deco:'dots'}];
const TKEYS=['layout','bg','tcol','acc','wcol','font','style','shape','deco'];

/* ---------- settings ---------- */
const DEF={tpl:'studio',...Object.fromEntries(TKEYS.map(k=>[k,TPLS[0][k]])),free:null,titleAuto:true,norm:true,endOn:true,endDur:20,musicVol:.12,duck:true,chapters:'',chapOn:true,pinned:'',subOn:true,subShow:'id',subPos:'bawah',subSize:1,langs:['en'],title:'',sub:'',label:'',src:'',author:'',srcShow:true,wsize:1,sens:1,bgImg:false,blur:true,cover:true,prog:true,time:true,res:'1080',start:0,len:0,
 yt:{title:'',desc:'',tags:'',privacy:'private',cat:'27',handle:'',profile:'',loc:{},when:'',playlist:''},th:{style:'tebal',hook:'',hooks:[]}};
const LSK='studioShorts.pod2';let PS=DEF;try{const o=JSON.parse(localStorage.getItem(LSK)||'null')||{};PS={...DEF,...o,yt:{...DEF.yt,...(o.yt||{}),handle:(o.yt&&o.yt.handle)||DEF.yt.handle,profile:DEF.yt.profile},th:{...DEF.th,...(o.th||{})}}}catch(e){}
/* ---------- projects: each podcast episode keeps its own settings, audio, cover, music and subtitles ---------- */
const PJ={cur:'',list:[]};
const pk=k=>`pod:${PJ.cur}:${k}`;
const idbG=k=>S.idbGet('media',k).catch(()=>null),idbP=(k,v)=>S.idbPut('media',k,v).catch(()=>{});
let PJT=0;
const save=()=>{try{localStorage.setItem(LSK,JSON.stringify(PS))}catch(e){}STATIC=null;if(!PJ.cur)return;clearTimeout(PJT);PJT=setTimeout(()=>{idbP(pk('ps'),JSON.parse(JSON.stringify(PS)));const it=PJ.list.find(x=>x.id===PJ.cur);if(it){it.title=PS.title||PS.src||'Podcast tanpa judul';it.at=Date.now();it.dur=A.buf?Math.round(rng().len):it.dur||0;idbP('pod:list',PJ.list)}hdr()},400)};
const W0=1920,H0=1080;

/* ---------- audio and analysis ---------- */
const FPS_PREV=30,NB=48;
const A={buf:null,name:'',bands:null,env:null,n:0,img:null};
function fftMag(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,b=a+len/2,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
async function analyze(buf,prog){const sr=buf.sampleRate,N=2048,ch=buf.numberOfChannels,L=buf.getChannelData(0),R=ch>1?buf.getChannelData(1):null;const n=Math.ceil(buf.duration*FPS_PREV);
 const bands=new Float32Array(n*NB),env=new Float32Array(n);const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));
 const edges=[];for(let b=0;b<=NB;b++)edges.push(Math.max(1,Math.round(60*Math.pow(8000/60,b/NB)*N/sr)));
 const re=new Float32Array(N),im=new Float32Array(N);const prev=new Float32Array(NB);
 for(let f=0;f<n;f++){const c=Math.round(f/FPS_PREV*sr);let rms=0;for(let i=0;i<N;i++){const k=c-N/2+i;const v=k>=0&&k<L.length?(R?(L[k]+R[k])*.5:L[k]):0;rms+=v*v;re[i]=v*win[i];im[i]=0}
  env[f]=Math.sqrt(rms/N);fftMag(re,im);
  for(let b=0;b<NB;b++){let s=0;const a=edges[b],e=Math.max(a+1,edges[b+1]);for(let k=a;k<e&&k<N/2;k++)s+=Math.hypot(re[k],im[k]);const v=Math.log10(1+s/(e-a));const sm=Math.max(v,prev[b]*.86);bands[f*NB+b]=sm;prev[b]=sm}
  if(f%300===0){prog&&prog(f/n);await S.yieldNow()}}
 const norm=(get,set)=>{const vals=[];for(let f=0;f<n;f+=Math.max(1,Math.floor(n/4000)))vals.push(get(f));vals.sort((x,y)=>x-y);const ref=vals[Math.floor(vals.length*.97)]||1;for(let f=0;f<n;f++)set(f,Math.min(1.3,get(f)/ref))};
 for(let b=0;b<NB;b++)norm(f=>bands[f*NB+b],(f,v)=>{bands[f*NB+b]=v});norm(f=>env[f],(f,v)=>{env[f]=v});
 return {bands,env,n}}
async function useAudio(blob,quiet){const J=window.__job?window.__job.start('Menganalisis audio podcast'):{end(){}};
 try{info('pdAInfo','Membaca audio…');const buf=await S.decode(await blob.arrayBuffer());A.buf=buf;A.name=blob.name||A.name||'podcast';
  const r=await analyze(buf,p=>info('pdAInfo',`Menganalisis gelombang suara… ${Math.round(p*100)}%`));Object.assign(A,r);
  if(!quiet){await idbP(pk('audio'),blob);PS.fname=A.name;PS.start=0;PS.len=0;if(!PS.title&&!PS.src.trim()){PS.title=A.name.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim();PS.titleAuto=true}titleFromSrc();save()}
  info('pdAInfo',`${A.name} · ${S.fmtT(buf.duration)} siap.`);fill();seekTo(rng().s)}
 catch(e){info('pdAInfo','Audio tidak bisa dibaca. Pakai MP3, M4A, atau WAV.')}finally{J.end()}}
async function useImg(blob,quiet){try{A.img=await createImageBitmap(blob);if(!quiet){await idbP(pk('img'),blob);save()}STATIC=null;fill();draw();thumbPrev()}catch(e){toast('Gambar tidak bisa dibaca.')}}
/* the episode title follows the book title until the user types one */
function titleFromSrc(){if(PS.src.trim()&&(PS.titleAuto||!PS.title.trim())){PS.title=PS.src.trim();PS.titleAuto=true;if(!PS.yt.title||PS.yt.titleAuto){PS.yt.title=PS.title;PS.yt.titleAuto=true}}}
const rng=()=>{const D=A.buf?A.buf.duration:0;const s=Math.min(Math.max(0,+PS.start||0),Math.max(0,D-1));const len=+PS.len>0?Math.min(+PS.len,D-s):D-s;return {s,e:s+len,len,D}};

/* ---------- drawing helpers ---------- */
function hexA(h,a){const m=String(h||'#fff').replace('#','');const v=m.length===3?m.split('').map(x=>x+x).join(''):m;const n=parseInt(v,16)||0;return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
const lum=h=>{const m=String(h||'').replace('#','');const n=parseInt(m.length===3?m.split('').map(x=>x+x).join(''):m,16)||0;return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
function wrapT(c,t,maxW){const out=[];let line='';for(const w of String(t).split(/\s+/).filter(Boolean)){const tt=line?line+' '+w:w;if(c.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt}if(line)out.push(line);return out}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const cond=()=>/Anton|Bebas|Archivo/.test(PS.font);
function drawImgCover(c,im,x,y,w,h){const sc=Math.max(w/im.width,h/im.height);c.drawImage(im,x+(w-im.width*sc)/2,y+(h-im.height*sc)/2,im.width*sc,im.height*sc)}

/* title block: label, title, subtitle; with dry it only measures */
function textBlock(c,box,dry){const big=box.size||H0*.085;const w8=cond()?'':'800 ';c.textAlign=box.align;c.textBaseline='top';const x=box.align==='left'?box.x:box.align==='right'?box.x+box.w:box.x+box.w/2;let y=box.y;
 if(PS.label){const ls=big*.32;c.font=`700 ${ls}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=PS.acc;if('letterSpacing' in c)c.letterSpacing=`${Math.round(ls*.14)}px`;if(!dry)c.fillText(PS.label.toUpperCase(),x,y);if('letterSpacing' in c)c.letterSpacing='0px';y+=ls*1.75}
 if(PS.title){let fs=big,L;for(let i=0;i<9;i++){c.font=`${w8}${fs}px "${PS.font}", Poppins, sans-serif`;L=wrapT(c,cond()?PS.title.toUpperCase():PS.title,box.w);if(L.length<=(box.lines||3))break;fs*=.9}
  if(!dry){c.fillStyle=PS.tcol;c.shadowColor=lum(PS.tcol)>.5?'rgba(0,0,0,.35)':'rgba(255,255,255,.2)';c.shadowBlur=fs*.2;L.forEach((ln,i)=>c.fillText(ln,x,y+i*fs*1.1));c.shadowBlur=0}y+=L.length*fs*1.1}
 if(PS.sub){const ss=big*.42;y+=ss*.45;c.font=`500 ${ss}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=hexA(PS.tcol,.8);const SL=wrapT(c,PS.sub,box.w).slice(0,2);if(!dry)SL.forEach((ln,i)=>c.fillText(ln,x,y+i*ss*1.35));y+=SL.length*ss*1.35}
 return y-box.y}
function bookIcon(c,x,y,s,col){c.save();c.strokeStyle=col;c.lineWidth=Math.max(1.5,s*.09);c.lineJoin='round';c.beginPath();c.moveTo(x,y+s*.15);c.quadraticCurveTo(x+s*.25,y,x+s*.5,y+s*.15);c.quadraticCurveTo(x+s*.75,y,x+s,y+s*.15);c.lineTo(x+s,y+s*.9);c.quadraticCurveTo(x+s*.75,y+s*.75,x+s*.5,y+s*.9);c.quadraticCurveTo(x+s*.25,y+s*.75,x,y+s*.9);c.closePath();c.moveTo(x+s*.5,y+s*.15);c.lineTo(x+s*.5,y+s*.9);c.stroke();c.restore()}
/* the book source stays on screen for the whole video */
function drawSource(c,x,y,maxW,align,chip){if(!PS.srcShow||!PS.src.trim())return 0;const fs=H0*.03;c.font=`600 ${fs}px "Plus Jakarta Sans", Poppins, sans-serif`;
 let t=`Sumber: ${PS.src.trim()}${PS.author.trim()?' · '+PS.author.trim():''}`;while(c.measureText(t).width>maxW-fs*2.2&&t.length>12)t=t.slice(0,-2).trimEnd()+'…';t=t.replace(/……$/,'…');
 const tw=c.measureText(t).width,iw=fs*1.15,gap=fs*.5,W=iw+gap+tw;let x0=align==='center'?x+(maxW-W)/2:align==='right'?x+maxW-W:x;
 if(chip){const ph=fs*.55;c.fillStyle=lum(PS.bg[0])>.6?'rgba(0,0,0,.08)':'rgba(0,0,0,.35)';rr(c,x0-ph,y-ph*.7,W+ph*2,fs+ph*1.4,(fs+ph*1.4)/2);c.fill()}
 bookIcon(c,x0,y+fs*.05,iw,PS.acc);c.textAlign='left';c.textBaseline='top';c.fillStyle=hexA(PS.tcol,.92);c.fillText(t,x0+iw+gap,y);return fs*1.6}
function drawCoverShape(c,box,shape){if(!box||!A.img)return;const {x,y,w,h}=box;
 if(shape==='buku'){const bw=w,bh=h;c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=bw*.12;c.shadowOffsetX=bw*.06;c.shadowOffsetY=bw*.06;c.fillStyle='#000';rr(c,x,y,bw,bh,bw*.03);c.fill();c.restore();
  c.save();rr(c,x,y,bw,bh,bw*.03);c.clip();drawImgCover(c,A.img,x,y,bw,bh);const g=c.createLinearGradient(x,0,x+bw*.12,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.6,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,y,bw*.12,bh);
  c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x+bw*.7,y,bw*.3,bh);c.restore();return}
 const round=shape==='bulat';const path=()=>{if(round){c.beginPath();c.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2)}else rr(c,x,y,w,h,Math.min(w,h)*.06)};
 c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=w*.08;c.shadowOffsetY=w*.03;path();c.fillStyle='#000';c.fill();c.restore();c.save();path();c.clip();drawImgCover(c,A.img,x,y,w,h);c.restore()}
function drawBack(c){if(PS.layout==='bebas'&&PS.free){drawFree(c);return}const W=W0,H=H0,g=PS.bg;
 if(PS.bgImg&&A.img){c.save();if(PS.blur)c.filter=`blur(${Math.round(W*.02)}px)`;drawImgCover(c,A.img,-W*.04,-H*.04,W*1.08,H*1.08);c.restore();c.fillStyle=`rgba(0,0,0,${PS.blur?.5:.35})`;c.fillRect(0,0,W,H)}
 else{const lg=c.createLinearGradient(0,0,W,H);lg.addColorStop(0,g[0]);lg.addColorStop(1,g[1]);c.fillStyle=lg;c.fillRect(0,0,W,H)}
 const ink=lum(g[0])>.6&&!(PS.bgImg&&A.img)?'0,0,0':'255,255,255';c.save();
 if(PS.deco==='glow'){const r=c.createRadialGradient(W*.7,H*.3,10,W*.7,H*.3,W*.6);r.addColorStop(0,hexA(PS.acc,.22));r.addColorStop(1,hexA(PS.acc,0));c.fillStyle=r;c.fillRect(0,0,W,H)}
 else if(PS.deco==='grid'){c.strokeStyle=`rgba(${ink},.06)`;c.lineWidth=1.5;for(let x=0;x<W;x+=80){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=80){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}const r=c.createRadialGradient(W/2,H/2,10,W/2,H/2,W*.7);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=r;c.fillRect(0,0,W,H)}
 else if(PS.deco==='dots'){c.fillStyle=`rgba(${ink},.07)`;for(let y=30;y<H;y+=48)for(let x=30+(y/48%2)*24;x<W;x+=48){c.beginPath();c.arc(x,y,3,0,7);c.fill()}}
 else if(PS.deco==='rings'){c.strokeStyle=hexA(PS.acc,.12);c.lineWidth=3;for(let i=1;i<7;i++){c.beginPath();c.arc(W*.88,H*.12,i*110,0,7);c.stroke()}}
 else if(PS.deco==='stripes'){c.fillStyle=`rgba(${ink},.05)`;for(let x=-H;x<W;x+=120){c.beginPath();c.moveTo(x,H);c.lineTo(x+60,H);c.lineTo(x+60+H,0);c.lineTo(x+H,0);c.closePath();c.fill()}}
 c.restore()}

/* ---------- free theme from AI: background, shapes and element boxes on a 0–1 grid ---------- */
const SHP=['circle','ring','rect','roundrect','line','triangle','blob','stripe','dots','arc'];
const cl=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const colr=(v,d)=>HEX.test(String(v||''))?String(v):d;
function normFree(j){j=j||{};const bg=j.bg||{};const box=(o,d)=>{o=o||{};return {x:cl(o.x,0,.95,d.x),y:cl(o.y,0,.95,d.y),w:cl(o.w,.05,1,d.w),h:cl(o.h,.03,1,d.h)}};
 const f={nama:String(j.nama||'Tema bebas').slice(0,40),bg:{type:['linear','radial','solid'].includes(bg.type)?bg.type:'linear',colors:(Array.isArray(bg.colors)?bg.colors:[]).map(c=>colr(c,null)).filter(Boolean).slice(0,4),angle:cl(bg.angle,0,360,135)},
  shapes:(Array.isArray(j.shapes)?j.shapes:[]).slice(0,16).filter(x=>x&&SHP.includes(x.type)).map(x=>({type:x.type,x:cl(x.x,-.2,1.2,.5),y:cl(x.y,-.2,1.2,.5),w:cl(x.w,.005,1.5,.2),h:cl(x.h,.005,1.5,.2),color:colr(x.color,'#ffffff'),alpha:cl(x.alpha,.02,1,.2),rotate:cl(x.rotate,-180,180,0),stroke:cl(x.stroke,0,.05,0)}))};
 if(f.bg.colors.length<1)f.bg.colors=['#0f172a','#312e81'];if(f.bg.colors.length<2&&f.bg.type!=='solid')f.bg.colors.push(f.bg.colors[0]);
 const t=j.title||{};f.title={...box(t,{x:.08,y:.12,w:.55,h:.3}),align:['left','center','right'].includes(t.align)?t.align:'left',size:cl(t.size,.035,.11,.075)};
 const cv=j.cover||{};f.cover={...box(cv,{x:.66,y:.16,w:.26,h:.46}),shape:['kotak','bulat','buku'].includes(cv.shape)?cv.shape:'kotak',show:cv.show!==false};
 const w=j.wave||{};f.wave=box(w,{x:.08,y:.6,w:.55,h:.16});const sr=j.source||{};f.source={...box(sr,{x:.08,y:.82,w:.6,h:.05}),align:['left','center','right'].includes(sr.align)?sr.align:'left'};
 const pg=j.progress||{};f.progress={...box(pg,{x:.08,y:.92,w:.84,h:.01}),show:pg.show!==false};return f}
function drawFree(c){const F=PS.free,W=W0,H=H0,g=F.bg;
 if(g.type==='solid'){c.fillStyle=g.colors[0];c.fillRect(0,0,W,H)}
 else{let gr;if(g.type==='radial')gr=c.createRadialGradient(W*.5,H*.45,10,W*.5,H*.45,Math.max(W,H)*.75);else{const a=g.angle*Math.PI/180,dx=Math.cos(a)*W/2,dy=Math.sin(a)*H/2;gr=c.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy)}
  g.colors.forEach((cc,i)=>gr.addColorStop(i/(g.colors.length-1||1),cc));c.fillStyle=gr;c.fillRect(0,0,W,H)}
 if(PS.bgImg&&A.img){c.save();c.globalAlpha=.35;if(PS.blur)c.filter=`blur(${Math.round(W*.02)}px)`;drawImgCover(c,A.img,0,0,W,H);c.restore()}
 for(const sh of F.shapes){const x=sh.x*W,y=sh.y*H,w=sh.w*W,h=sh.h*H;c.save();c.globalAlpha=sh.alpha;c.translate(x+w/2,y+h/2);c.rotate(sh.rotate*Math.PI/180);c.fillStyle=sh.color;c.strokeStyle=sh.color;c.lineWidth=Math.max(2,sh.stroke*W||4);
  switch(sh.type){case 'circle':c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,7);c.fill();break;case 'ring':c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,7);c.stroke();break;
   case 'rect':c.fillRect(-w/2,-h/2,w,h);break;case 'roundrect':rr(c,-w/2,-h/2,w,h,Math.min(w,h)*.2);c.fill();break;case 'line':c.beginPath();c.moveTo(-w/2,0);c.lineTo(w/2,0);c.stroke();break;
   case 'triangle':c.beginPath();c.moveTo(0,-h/2);c.lineTo(w/2,h/2);c.lineTo(-w/2,h/2);c.closePath();c.fill();break;
   case 'arc':c.beginPath();c.ellipse(0,0,w/2,h/2,0,Math.PI,2*Math.PI);c.stroke();break;
   case 'stripe':for(let k=-4;k<=4;k++){c.fillRect(-w/2+k*w*.14,-h/2,w*.05,h)}break;
   case 'dots':for(let yy=-h/2;yy<h/2;yy+=24)for(let xx=-w/2;xx<w/2;xx+=24){c.beginPath();c.arc(xx,yy,3,0,7);c.fill()}break;
   default:{c.beginPath();const n=40;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=1+.12*Math.sin(a*3)+.08*Math.cos(a*5);const px=Math.cos(a)*w/2*r,py=Math.sin(a)*h/2*r;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fill()}}c.restore()}}
async function aiFree(){const b=$('#pdAiFree');if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info('pdTplInfo','Aktifkan AI dulu di Clipper › Setelan › AI.');return}b.disabled=true;info('pdTplInfo','AI merancang tema bebas…');
 try{const mood=($('#pdMood')||{}).value||'';const j=await S.aiJSON(`Kamu art director video podcast YouTube 16:9 (1920×1080). Rancang SATU tampilan yang orisinal dan berani, bebas menentukan latar, bentuk dekorasi, dan posisi elemen.
Podcast: "${PS.title||'-'}". Subjudul: ${PS.sub||'-'}. Buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}.${mood?` Suasana yang diminta: ${mood}.`:''}
Koordinat memakai skala 0–1 (x,y = pojok kiri atas; w,h = lebar, tinggi). Aturan: elemen title, cover, wave, source, dan progress TIDAK boleh saling tumpang tindih dan berada di dalam 0.04–0.96. Teks harus kontras dengan latar. Dekorasi (shapes) boleh di belakang semua elemen, maksimal 12, buat komposisi yang indah dan seimbang.
Pilihan: shapes.type: ${SHP.join(', ')}; wave.style: ${STYLES.map(x=>x[0]).join(', ')}; font: ${FONTS.join(', ')}; cover.shape: kotak, bulat, buku.
JSON: {"nama":"","bg":{"type":"linear|radial|solid","colors":["#hex","#hex"],"angle":135},"shapes":[{"type":"circle","x":0.7,"y":-0.1,"w":0.5,"h":0.8,"color":"#hex","alpha":0.15,"rotate":0,"stroke":0}],"font":"","text_color":"#hex","accent":"#hex","title":{"x":0.06,"y":0.12,"w":0.5,"h":0.3,"align":"left","size":0.075},"cover":{"x":0.64,"y":0.14,"w":0.28,"h":0.5,"shape":"buku","show":true},"wave":{"x":0.06,"y":0.6,"w":0.5,"h":0.16,"style":"","color":"#hex"},"source":{"x":0.06,"y":0.82,"w":0.6,"h":0.05,"align":"left"},"progress":{"x":0.06,"y":0.92,"w":0.88,"h":0.01,"show":true}}`);
  const F=normFree(j);PS.free=F;PS.layout='bebas';PS.tpl='bebas';PS.font=FONTS.includes(j.font)?j.font:PS.font;PS.tcol=colr(j.text_color,PS.tcol);PS.acc=colr(j.accent,PS.acc);
  PS.wcol=colr((j.wave||{}).color,PS.acc);PS.style=STYLES.some(x=>x[0]===(j.wave||{}).style)?j.wave.style:PS.style;PS.shape=F.cover.shape;PS.bg=[F.bg.colors[0],F.bg.colors[F.bg.colors.length-1]];
  if(Math.abs(lum(PS.tcol)-lum(PS.bg[0]))<.35)PS.tcol=lum(PS.bg[0])>.5?'#111111':'#ffffff';
  save();fill();draw();thumbPrev();info('pdTplInfo',`Tema bebas "${F.nama}" dipakai: ${F.shapes.length} dekorasi, gelombang ${STYLES.find(x=>x[0]===PS.style)[1]}, huruf ${PS.font}. Tekan lagi untuk rancangan lain.`)}
 catch(e){info('pdTplInfo',e.message)}finally{b.disabled=false}}

/* ---------- layouts (all 1920×1080) ---------- */
function layout(c){const W=W0,H=H0,cov=PS.cover&&A.img,shape=PS.shape,ring=(PS.style==='circle'||PS.style==='blob')&&shape!=='buku'?.32:0,L={wave:null,cover:null,text:null,src:null,prog:{x:W*.08,y:H*.92,w:W*.84},panel:null};
 const ratio=shape==='buku'?1.5:1;
 switch(PS.layout){
  case 'tengah':{const cs=cov&&shape==='bulat'?H*(ring?.16:.2):0,rm=cs*ring;const text={x:W*.14,y:0,w:W*.72,align:'center',size:H*.08,lines:2};const th=textBlock(c,text,true);const wh=ring&&cs?0:H*.17,gap=H*.045;
   const total=(cs?cs+rm*2+gap:0)+th+(wh?gap+wh:0);const y0=Math.max(H*.06,(H*.86-total)/2);if(cs)L.cover={x:(W-cs)/2,y:y0+rm,w:cs,h:cs};text.y=y0+(cs?cs+rm*2+gap:0);L.text=text;L.wave={x:W*.12,y:text.y+th+gap,w:W*.76,h:wh};L.src={x:W*.1,y:H*.82,w:W*.8,align:'center'};break}
  case 'bawah':{const bh=H*.33,by=H-bh;L.panel={x:0,y:by,w:W,h:bh};const text={x:W*.05,y:by+H*.05,w:W*.56,align:'left',size:H*.066,lines:2};L.text=text;L.wave={x:W*.64,y:by+H*.07,w:W*.32,h:bh*.5};L.src={x:W*.05,y:H*.05,w:W*.6,align:'left',chip:true};L.prog={x:0,y:by-4,w:W,edge:true};
   if(cov&&!PS.bgImg)L.cover={x:W*.62,y:H*.08,w:H*.48*(1/ratio),h:H*.48};break}
  case 'kartu':{const cw=W*.82,chh=H*.7,cx=(W-cw)/2,cy=H*.1;L.panel={x:cx,y:cy,w:cw,h:chh,card:true};const cs=cov?chh*.62:0;const ih=cs*ratio>chh*.8?chh*.8:cs*ratio;const iw=shape==='buku'?ih/1.5:cs;
   if(cov)L.cover={x:cx+cw*.05,y:cy+chh*.1,w:iw,h:shape==='buku'?ih:cs};const tx=cov?cx+cw*.05+iw+cw*.05:cx+cw*.07;const tw=cx+cw-cw*.06-tx;
   L.text={x:tx,y:cy+chh*.12,w:tw,align:'left',size:H*.07,lines:3};L.wave={x:tx,y:cy+chh*.66,w:tw,h:chh*.2};L.src={x:cx,y:cy+chh+H*.045,w:cw,align:'center'};L.prog={x:cx+cw*.05,y:cy+chh-H*.045,w:cw*.9};break}
  case 'radio':{L.wave={x:W*.04,y:H*.42,w:W*.92,h:H*.34,big:true};L.text={x:W*.07,y:H*.08,w:W*(cov?.6:.86),align:'left',size:H*.08,lines:2};if(cov)L.cover={x:W*.78,y:H*.08,w:W*.15,h:W*.15*(shape==='buku'?1.5:1)};L.src={x:W*.07,y:H*.83,w:W*.86,align:'left'};break}
  case 'buku':{const bh=H*.62,bw=bh/1.5;if(cov)L.cover={x:W*.1,y:(H*.86-bh)/2,w:bw,h:bh,shape:'buku'};const tx=cov?W*.1+bw+W*.06:W*.1,tw=W*.9-tx;
   const text={x:tx,y:0,w:tw,align:'left',size:H*.074,lines:3};const th=textBlock(c,text,true);const gap=H*.04,sh=PS.src.trim()?H*.06:0;const total=th+gap+sh+gap+H*.15;const y0=Math.max(H*.08,(H*.84-total)/2);text.y=y0;L.text=text;
   L.src={x:tx,y:y0+th+gap,w:tw,align:'left',chip:true};L.wave={x:tx,y:y0+th+gap+sh+gap,w:tw,h:H*.15};break}
  case 'bebas':if(PS.free){const F=PS.free,bx=o=>({x:o.x*W,y:o.y*H,w:o.w*W,h:o.h*H});
   L.text={...bx(F.title),align:F.title.align,size:F.title.size*H,lines:3};if(cov&&F.cover.show){const b=bx(F.cover);if(F.cover.shape==='buku'){const h=Math.min(b.h,b.w*1.5);b.w=h/1.5;b.h=h}else if(F.cover.shape==='bulat'){const m=Math.min(b.w,b.h);b.w=b.h=m}L.cover={...b,shape:F.cover.shape}}
   L.wave=bx(F.wave);L.src={...bx(F.source),align:F.source.align};L.prog=F.progress.show?bx(F.progress):null;break}
  /* falls through to the default layout when no free theme exists yet */
  default:{const cs=H*(ring?.44:.56);const hasC=!!cov;const ch=cs,cw=shape==='buku'?cs/1.5:cs,rm=cs*ring;if(hasC)L.cover={x:W*.07+rm,y:(H*.86-ch)/2,w:cw,h:ch};
   const colX=hasC?W*.07+rm*2+cw+W*.045:W*.1,colW=W*.92-colX;const text={x:colX,y:0,w:colW,align:hasC?'left':'center',size:H*.08,lines:3};const th=textBlock(c,text,true);
   const gap=H*.05,wh=H*.18,total=th+gap+wh;const y0=Math.max(H*.07,(H*.84-total)/2);text.y=y0;L.text=text;L.wave={x:colX,y:y0+th+gap,w:colW,h:wh};L.src={x:colX,y:H*.83,w:colW,align:hasC?'left':'center'};L.prog={x:colX,y:H*.92,w:colW}}}
 return L}

/* the parts that do not move are drawn once and reused for every frame */
let STATIC=null,STATICK='';
function staticLayer(){const key=JSON.stringify([PS,!!A.img]);if(STATIC&&STATICK===key)return STATIC;const cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const c=cv.getContext('2d');
 drawBack(c);const L=layout(c);
 if(L.panel){c.save();if(L.panel.card){c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=60;c.fillStyle=lum(PS.bg[0])>.6?'rgba(255,255,255,.75)':'rgba(255,255,255,.08)';rr(c,L.panel.x,L.panel.y,L.panel.w,L.panel.h,36);c.fill();c.shadowBlur=0;c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;c.stroke()}
  else{const g=c.createLinearGradient(0,L.panel.y,0,H0);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,.85)');c.fillStyle=g;c.fillRect(L.panel.x,L.panel.y,L.panel.w,L.panel.h);c.fillStyle=PS.acc;c.fillRect(0,L.panel.y,W0*.012,L.panel.h)}c.restore()}
 if(L.cover)drawCoverShape(c,L.cover,L.cover.shape||PS.shape);
 if(L.text)textBlock(c,L.text,false);if(L.src)drawSource(c,L.src.x,L.src.y,L.src.w,L.src.align,L.src.chip);
 STATIC={cv,L};STATICK=key;return STATIC}

/* ---------- sound waves ---------- */
function frameAt(t){if(!A.bands)return{b:null,e:0};const f=Math.max(0,Math.min(A.n-1,Math.round(t*FPS_PREV)));return {b:A.bands.subarray(f*NB,f*NB+NB),e:A.env[f]}}
function drawWave(c,box,fr,t,cov){if(!box)return;const col=PS.wcol,sens=+PS.sens||1,z=+PS.wsize||1;const b=fr.b||new Float32Array(NB);const e0=Math.min(1.2,fr.e||0);
 const lv=i=>{const j=Math.max(0,Math.min(NB-1,i));const v=((b[j-1]??b[j]??0)+(b[j]??0)*2+(b[j+1]??b[j]??0))/4;return Math.min(1,Math.max(.04,(v*.7+e0*.45*(1-j/NB*.6))*sens))};
 const sym=(i,n)=>lv(Math.floor(Math.abs(i-(n-1)/2)/((n-1)/2)*(NB*.7)));
 const cx=box.x+box.w/2,cy=box.y+box.h/2,h=box.h*z;c.save();c.fillStyle=col;c.strokeStyle=col;c.shadowColor=hexA(col,.55);c.shadowBlur=box.big||!/^(line|ribbon|wave|blob)$/.test(PS.style)?0:box.h*.1;if(box.big)c.globalAlpha=.55;
 const st=PS.style;
 if(st==='bars'){const n=Math.round(box.w/26),gap=box.w/n,bw=gap*.55;for(let i=0;i<n;i++){const bh=Math.max(bw,sym(i,n)*h);rr(c,box.x+i*gap+(gap-bw)/2,cy-bh/2,bw,bh,bw/2);c.fill()}}
 else if(st==='mirror'){const n=Math.round(box.w/22),gap=box.w/n,bw=gap*.62,base=box.y+box.h*.66;for(let i=0;i<n;i++){const v=lv(Math.floor(i/n*NB*.8));const bh=Math.max(4,v*h*.66);c.globalAlpha=box.big?.55:1;c.fillRect(box.x+i*gap,base-bh,bw,bh);c.globalAlpha=(box.big?.55:1)*.28;c.fillRect(box.x+i*gap,base+4,bw,bh*.45)}}
 else if(st==='eq'){const n=Math.round(box.w/40),gap=box.w/n,bw=gap*.7,seg=10,sh=box.h/seg;for(let i=0;i<n;i++){const v=lv(Math.floor(i/n*NB*.8));const on=Math.round(v*seg*z);for(let k=0;k<seg;k++){const lit=k<on;c.globalAlpha=(box.big?.6:1)*(lit?1:.12);c.fillStyle=lit&&k>=seg-2?PS.acc:col;c.fillRect(box.x+i*gap,box.y+box.h-(k+1)*sh+sh*.18,bw,sh*.64)}}}
 else if(st==='dots'){const n=Math.round(box.w/48),gap=box.w/n,r=gap*.2;for(let i=0;i<n;i++){const m=Math.max(1,Math.round(sym(i,n)*6*z));for(let j=0;j<m;j++){c.globalAlpha=(box.big?.6:1)*(1-j/(m+1)*.6);const yy=r*2.6*j;c.beginPath();c.arc(box.x+i*gap+gap/2,cy-yy,r,0,7);c.fill();if(j){c.beginPath();c.arc(box.x+i*gap+gap/2,cy+yy,r,0,7);c.fill()}}}}
 else if(st==='wave'||st==='ribbon'){const pts=80,layers=st==='ribbon'?[[1,.9,0],[.7,.55,1.3],[.45,.35,2.6]]:[[1,.35,0],[.6,.85,0]];
  for(const [amp,al,ph] of layers){c.globalAlpha=(box.big?.6:1)*al;c.beginPath();
   if(st==='wave'){for(let s=-1;s<=1;s+=2)for(let i=0;i<=pts;i++){const k=s<0?i:pts-i,u=k/pts;const v=sym(Math.round(u*39),40)*Math.sin(Math.PI*u);const x=box.x+u*box.w,y=cy+s*v*h*.5*amp;if(i===0&&s<0)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath();c.fill()}
   else{c.lineWidth=Math.max(3,box.h*.035);for(let i=0;i<=pts;i++){const u=i/pts;const v=sym(Math.round(u*39),40);const y=cy+Math.sin(u*Math.PI*4+t*3+ph)*v*h*.45*amp*Math.sin(Math.PI*u);i?c.lineTo(box.x+u*box.w,y):c.moveTo(box.x,y)}c.stroke()}}}
 else if(st==='line'){const D=A.buf;c.lineWidth=Math.max(3,box.h*.035);c.lineJoin='round';c.beginPath();const sr=D?D.sampleRate:44100,ch=D?D.getChannelData(0):null,c0=Math.round(t*sr),span=Math.round(sr*.04),pts=200;
  for(let i=0;i<=pts;i++){const k=c0+Math.round((i/pts-.5)*span);const v=ch&&k>=0&&k<ch.length?ch[k]:0;const amp=Math.max(-1,Math.min(1,v*2*sens/Math.max(.25,fr.e||.25)));const x=box.x+box.w*i/pts,y=cy+amp*h*.5*Math.sin(Math.PI*i/pts);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
 else if(st==='circle'||st==='blob'){const cc=cov&&cov.shape!=='buku'?cov:null;const ccx=cc?cc.x+cc.w/2:cx,ccy=cc?cc.y+cc.h/2:cy,R0=cc?Math.min(cc.w,cc.h)*.55:Math.min(box.w*.2,box.h*.42);
  if(st==='circle'){const n=90;c.lineCap='round';c.lineWidth=Math.max(3,R0*.03);for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2;const v=lv(Math.floor((1-Math.abs(((i/n)*2)%2-1))*(NB*.7)));const L2=R0+v*R0*.4*z;c.beginPath();c.moveTo(ccx+Math.cos(a)*R0,ccy+Math.sin(a)*R0);c.lineTo(ccx+Math.cos(a)*L2,ccy+Math.sin(a)*L2);c.stroke()}}
  else{for(const [al,k] of [[.25,1.25],[.5,1.1],[.9,1]]){c.globalAlpha=al;c.beginPath();const n=64;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const v=lv(Math.floor((1-Math.abs(((i/n)*2)%2-1))*(NB*.7)));const r=R0*k*(1+v*.28*z+.04*Math.sin(a*3+t*2));const x=ccx+Math.cos(a)*r,y=ccy+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();cc?(c.lineWidth=6,c.stroke()):c.fill()}}}
 c.restore()}
function drawProg(c,box,t){const r=rng();if(!box||!r.len||!PS.prog)return;const p=Math.max(0,Math.min(1,(t-r.s)/r.len)),hh=box.edge?8:7;
 c.fillStyle=lum(PS.bg[0])>.6&&!PS.bgImg&&PS.layout!=='bawah'?'rgba(0,0,0,.15)':'rgba(255,255,255,.22)';rr(c,box.x,box.y,box.w,hh,box.edge?0:hh/2);c.fill();c.fillStyle=PS.wcol;rr(c,box.x,box.y,Math.max(hh,box.w*p),hh,box.edge?0:hh/2);c.fill();
 if(PS.time&&!box.edge&&!box.low){const fs=26;c.font=`600 ${fs}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=hexA(PS.tcol,.8);c.textBaseline='top';c.textAlign='left';c.fillText(S.fmtT(t-r.s),box.x,box.y+hh*2.4);c.textAlign='right';c.fillText(S.fmtT(r.len),box.x+box.w,box.y+hh*2.4)}}
const subsOn=()=>PS.subOn&&SUBS.id.length>0&&PS.subPos!=='tengah'&&PS.layout!=='bawah';
function paint(c,t){const st=staticLayer(),fr=frameAt(t);c.drawImage(st.cv,0,0);const L=st.L;
 const circ=PS.style==='circle'||PS.style==='blob';drawWave(c,L.wave,fr,t,circ?L.cover:null);drawProg(c,subsOn()&&L.prog&&!L.prog.edge?{...L.prog,y:H0*.965,low:1}:L.prog,t);drawSubs(c,t,L)}

/* ---------- subtitles: from an SRT file or a Gemini transcript, shown on the video and uploaded to YouTube ---------- */
const LANGS=[['en','Inggris'],['ms','Melayu'],['ar','Arab'],['zh','Mandarin'],['ja','Jepang'],['ko','Korea'],['es','Spanyol'],['fr','Prancis'],['de','Jerman'],['hi','Hindi']];
const LNAME=Object.fromEntries([['id','Indonesia'],...LANGS]);
let SUBS={id:[],tr:{}};
const saveSubs=()=>idbP(pk('subs'),SUBS);
function parseSrt(txt){const out=[];const tm=x=>{const m=String(x).trim().replace(',','.').match(/(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)/);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):NaN};
 for(const blk of String(txt).replace(/\r/g,'').split(/\n\s*\n/)){const ls=blk.split('\n').map(x=>x.trim()).filter(Boolean);const k=ls.findIndex(x=>x.includes('-->'));if(k<0)continue;const [a,b]=ls[k].split('-->');const st=tm(a),en=tm(b.split(/\s/).filter(Boolean)[0]||b);
  const t=ls.slice(k+1).join(' ').replace(/<[^>]+>/g,'').replace(/\{[^}]+\}/g,'').trim();if(t&&isFinite(st)&&isFinite(en)&&en>st)out.push({s:st,e:en,t})}return out.sort((x,y)=>x.s-y.s)}
const fmtSrtT=t=>{t=Math.max(0,t);const ms=Math.round(t*1000),h=Math.floor(ms/36e5),m=Math.floor(ms/6e4)%60,sec=Math.floor(ms/1000)%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`};
/* SRT for the rendered part: times shift to the start of the range and cues outside it are dropped */
function toSrt(list){const r=rng();return list.filter(c=>c.e>r.s&&c.s<r.e).map((c,i)=>`${i+1}\n${fmtSrtT(Math.max(0,c.s-r.s))} --> ${fmtSrtT(Math.min(r.len,c.e-r.s))}\n${c.t}\n`).join('\n')}
function cueAt(list,t){let lo=0,hi=list.length-1;while(lo<=hi){const m=(lo+hi)>>1,c=list[m];if(t<c.s)hi=m-1;else if(t>=c.e)lo=m+1;else return c}return null}
function drawSubs(c,t,L){if(!PS.subOn)return;const main=PS.subShow==='id'||PS.subShow==='both'?SUBS.id:(SUBS.tr[PS.subShow]||[]);const second=PS.subShow==='both'?(SUBS.tr[(PS.langs||[])[0]||'en']||[]):[];
 const a=cueAt(main,t),b=second.length?cueAt(second,t):null;if(!a&&!b)return;const W=W0,H=H0,fs=Math.round(H*.04*(+PS.subSize||1)),maxW=W*.76;c.save();c.textAlign='center';c.textBaseline='top';
 const rows=[];if(a){c.font=`600 ${fs}px "Plus Jakarta Sans", Poppins, sans-serif`;wrapT(c,a.t,maxW).slice(0,2).forEach(x=>rows.push([x,fs,600]))}if(b){const f2=Math.round(fs*.78);c.font=`italic 500 ${f2}px "Plus Jakarta Sans", Poppins, sans-serif`;wrapT(c,b.t,maxW).slice(0,2).forEach(x=>rows.push([x,f2,500,1]))}
 const lh=rows.reduce((h,r)=>h+r[1]*1.3,0),pad=fs*.45;let wmax=0;rows.forEach(([x,f,w,it])=>{c.font=`${it?'italic ':''}${w} ${f}px "Plus Jakarta Sans", Poppins, sans-serif`;wmax=Math.max(wmax,c.measureText(x).width)});
 const bottom=PS.subPos==='tengah'?H*.5+lh/2:(PS.layout==='bawah'?H*.63:H*.935);let y=bottom-lh-pad;c.fillStyle='rgba(0,0,0,.62)';rr(c,W/2-wmax/2-pad*1.3,y-pad*.6,wmax+pad*2.6,lh+pad*1.3,fs*.35);c.fill();
 rows.forEach(([x,f,w,it])=>{c.font=`${it?'italic ':''}${w} ${f}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=it?'#fde68a':'#ffffff';c.fillText(x,W/2,y+f*.12);y+=f*1.3});c.restore()}
function wavB64(f32,sr){const n=f32.length,buf=new ArrayBuffer(44+n*2),v=new DataView(buf);const w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,f32[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}let bin='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(bin)}
let TRSTOP=false;
async function transcribe(){if(!A.buf){toast('Unggah audio dulu.');return}const key=String((S.CS&&S.CS.keys&&S.CS.keys.gemini)||'').trim();
 if(IN_ART||!key){info('pdSrtInfo','Transkrip otomatis butuh versi lokal dengan API key Gemini. Di sini: unggah file SRT.');return}
 const r=rng(),b=$('#pdTr');b.disabled=true;TRSTOP=false;const J=window.__job?window.__job.start('Gemini membuat transkrip',{cancel:()=>{TRSTOP=true}}):{end(){}};
 try{info('pdSrtInfo','Menyiapkan audio…');const SR=16000,off=new OfflineAudioContext(1,Math.ceil(r.len*SR),SR),src=off.createBufferSource();src.buffer=A.buf;src.connect(off.destination);src.start(0,r.s,r.len);const mono=(await off.startRendering()).getChannelData(0);
  const CH=240,models=[...new Set([(S.CS.model&&S.CS.model.gemini)||'','gemini-flash-latest','gemini-flash-lite-latest','gemini-2.5-flash'].filter(Boolean))];let mi=0;const out=[];const n=Math.ceil(r.len/CH);
  for(let k=0;k<n&&!TRSTOP;k++){const a0=k*CH,data=wavB64(mono.subarray(a0*SR,Math.min(mono.length,(a0+CH)*SR)),SR);info('pdSrtInfo',`Gemini menulis transkrip bagian ${k+1} dari ${n}…`);
   let seg=null;for(let tries=0;tries<6&&!seg&&!TRSTOP;tries++){const m=models[mi];const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
     body:JSON.stringify({contents:[{role:'user',parts:[{inlineData:{mimeType:'audio/wav',data}},{text:'Transkripsikan ucapan dalam audio ini kata demi kata dalam bahasa aslinya, tanpa merangkum. Bagi menjadi segmen subtitle pendek (maksimal 12 kata, 1,5–6 detik). Waktu s dan e dalam detik sejak awal potongan audio ini. Abaikan bagian tanpa ucapan. JSON: {"seg":[{"s":0.0,"e":2.4,"t":"..."}]}'}]}],generationConfig:{responseMimeType:'application/json',temperature:0}})});
    const tx=await res.text();if(res.status===404||/not found|not supported/i.test(tx)&&!res.ok){mi=Math.min(models.length-1,mi+1);continue}
    if(res.status===429){const d=+((tx.match(/"retryDelay":\s*"(\d+)/)||[])[1]||20);if(/limit: 0|PerDay/.test(tx)&&mi<models.length-1){mi++;continue}info('pdSrtInfo',`Batas Gemini, menunggu ${d} detik…`);await S.sleep(Math.min(60,d)*1000);continue}
    if(res.status===401||res.status===403)throw new Error('API key Gemini ditolak.');if(!res.ok){await S.sleep(3000);continue}
    try{const j=JSON.parse(tx);const t=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');const o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));seg=(o.seg||[]).filter(x=>x&&x.t&&isFinite(+x.s)&&isFinite(+x.e)&&+x.e>+x.s)}catch(e){seg=null}}
   if(!seg)throw new Error(`Bagian ${k+1} gagal ditranskrip. Coba lagi, atau unggah SRT.`);seg.forEach(x=>out.push({s:r.s+a0+Math.min(CH,+x.s),e:r.s+a0+Math.min(CH,+x.e),t:String(x.t).trim()}))}
  if(!out.length)throw new Error(TRSTOP?'Dihentikan.':'Tidak ada ucapan yang terbaca.');SUBS={id:out.sort((a,b)=>a.s-b.s),tr:{}};await saveSubs();fill();draw();info('pdSrtInfo',`${TRSTOP?'Dihentikan; ':''}${out.length} baris subtitle dari Gemini. Periksa dan sunting di kotak SRT, lalu terjemahkan di tab Terjemahan.`)}
 catch(e){info('pdSrtInfo',e.message)}finally{J.end();b.disabled=false}}
async function translateSubs(){const langs=(PS.langs||[]).filter(l=>LNAME[l]);if(!SUBS.id.length){info('pdTransInfo','Buat atau unggah subtitle Indonesia dulu.');return}if(!langs.length){info('pdTransInfo','Pilih minimal satu bahasa.');return}
 if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info('pdTransInfo','Aktifkan AI dulu di Clipper › Setelan › AI.');return}const b=$('#pdTrans');b.disabled=true;let stop=false;const J=window.__job?window.__job.start('AI menerjemahkan subtitle',{cancel:()=>{stop=true}}):{end(){}};
 try{for(const lg of langs){const out=[];for(let a=0;a<SUBS.id.length&&!stop;a+=40){const part=SUBS.id.slice(a,a+40);info('pdTransInfo',`Menerjemahkan ke ${LNAME[lg]}: baris ${a+1}–${a+part.length} dari ${SUBS.id.length}…`);
    const j=await S.aiJSON(`Terjemahkan baris subtitle podcast berikut ke bahasa ${LNAME[lg]} (kode ${lg}). Terjemahan natural, ringkas, cocok untuk subtitle. Jumlah dan urutan baris HARUS sama (${part.length} baris). Nama orang, judul buku, dan istilah khusus tetap.
${part.map((c,i)=>`${i+1}. ${c.t}`).join('\n')}
JSON: {"t":["..."]}`);
    const tt=(j.t||[]).map(String);part.forEach((c,i)=>out.push({s:c.s,e:c.e,t:(tt[i]||'').trim()||c.t}))}if(stop)break;SUBS.tr[lg]=out}
  await saveSubs();fill();draw();info('pdTransInfo',stop?'Dihentikan.':`Subtitle siap dalam: ${langs.filter(l=>SUBS.tr[l]).map(l=>LNAME[l]).join(', ')}. Semuanya ikut diunggah ke YouTube.`)}
 catch(e){info('pdTransInfo',e.message)}finally{J.end();b.disabled=false}}

/* ---------- audio polish: even loudness, background music that ducks under the voice ---------- */
async function useMusic(blob,quiet){try{A.music=await S.decode(await blob.arrayBuffer());A.musicName=blob.name||PS.mname||'musik';if(!quiet){await idbP(pk('music'),blob);PS.mname=A.musicName;save()}fill()}catch(e){toast('Musik tidak bisa dibaca.')}}
function loudGain(){if(!A.buf||!PS.norm)return 1;const r=rng();const key=`${r.s}:${r.len}:${A.buf.length}`;if(A.gain&&A.gain.key===key)return A.gain.g;
 const L=A.buf.getChannelData(0),sr=A.buf.sampleRate,blk=Math.round(sr*.4),s0=Math.floor(r.s*sr),e0=Math.min(L.length,Math.floor(r.e*sr));let acc=0,n=0;
 for(let b=s0;b+blk<=e0;b+=blk){let sum=0,k=0;for(let i=b;i<b+blk;i+=4){sum+=L[i]*L[i];k++}const p=sum/k;if(10*Math.log10(p+1e-12)>-50){acc+=p;n++}}
 const g=n?Math.pow(10,Math.max(-6,Math.min(12,-17-10*Math.log10(acc/n+1e-12)))/20):1;A.gain={key,g};return g}
const soft=x=>x>.9?.9+.1*Math.tanh((x-.9)/.1):x<-.9?-.9+.1*Math.tanh((x+.9)/.1):x;
/* planar stereo for samples [ao, ao+m) of the video: voice (with fades and loudness), music bed, silence after the voice for the end screen */
function mixer(r,SR){const Lc=A.buf.getChannelData(0),Rc=A.buf.numberOfChannels>1?A.buf.getChannelData(1):Lc,s0=Math.floor(r.s*SR),nS=Math.min(Lc.length-s0,Math.ceil(r.len*SR)),endS=PS.endOn?Math.round((+PS.endDur||20)*SR):0,nT=nS+endS,fl=Math.round(SR*.02),g=loudGain();
 const M=A.music&&+PS.musicVol>0?A.music:null,mL=M?M.getChannelData(0):null,mR=M?(M.numberOfChannels>1?M.getChannelData(1):mL):null,mv=+PS.musicVol||0,mfo=Math.round(SR*3);let dk=1;
 return {nS,nT,mix(ao,m){const d=new Float32Array(m*2);let tgt=1;if(M&&PS.duck&&ao<nS){const f=Math.floor((r.s+ao/SR)*FPS_PREV);const e=A.env&&f<A.n?A.env[f]:0;tgt=e>.12?.28:1}dk+= (tgt-dk)*(tgt<dk?.25:.04);
  for(let q=0;q<m;q++){const i=ao+q;let l=0,rr2=0;if(i<nS){const fd=Math.min(1,i/fl,(nS-i)/fl);l=Lc[s0+i]*g*fd;rr2=Rc[s0+i]*g*fd}
   if(M){const mi=i%M.length,fo=Math.min(1,(nT-i)/mfo,i/Math.round(SR*1.5));l+=mL[mi]*mv*dk*fo;rr2+=mR[mi]*mv*dk*fo}d[q]=soft(l);d[m+q]=soft(rr2)}return d}}}
/* end screen: room for YouTube's end-screen video and subscribe elements */
function paintEnd(c,k){drawBack(c);const W=W0,H=H0;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,W,H);const a=Math.min(1,k*8);c.save();c.globalAlpha=a;
 c.textAlign='left';c.textBaseline='top';c.fillStyle=PS.acc;c.font=`700 ${H*.03}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillText('TERIMA KASIH SUDAH MENDENGARKAN',W*.07,H*.16);
 c.fillStyle=PS.tcol;c.font=`${cond()?'':'800 '}${H*.07}px "${PS.font}", Poppins, sans-serif`;wrapT(c,PS.title||'Podcast',W*.42).slice(0,3).forEach((ln,i)=>c.fillText(ln,W*.07,H*.22+i*H*.08));
 if(PS.src.trim()){bookIcon(c,W*.07,H*.56,H*.035,PS.acc);c.font=`600 ${H*.03}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=hexA(PS.tcol,.9);c.fillText(`${PS.src}${PS.author?' · '+PS.author:''}`.slice(0,60),W*.07+H*.05,H*.56)}
 const cx=W*.07+H*.09,cy=H*.78;c.strokeStyle=hexA(PS.tcol,.5);c.lineWidth=4;c.setLineDash([14,10]);c.beginPath();c.arc(cx,cy,H*.09,0,7);c.stroke();
 c.setLineDash([]);c.fillStyle=PS.tcol;c.font=`700 ${H*.034}px "Plus Jakarta Sans", Poppins, sans-serif`;c.textBaseline='middle';c.fillText(`Subscribe ${PS.yt.handle||''}`,cx+H*.12,cy);
 const bw=W*.34,bh=bw*9/16;c.setLineDash([14,10]);[[.58,.1],[.58,.55]].forEach(([x,y])=>{rr(c,W*x,H*y,bw,bh,18);c.stroke()});c.setLineDash([]);c.textAlign='center';c.font=`600 ${H*.028}px "Plus Jakarta Sans", Poppins, sans-serif`;c.fillStyle=hexA(PS.tcol,.65);
 c.fillText('Video berikutnya',W*.58+bw/2,H*.1+bh/2);c.fillText('Episode lainnya',W*.58+bw/2,H*.55+bh/2);c.restore()}

/* ---------- preview ---------- */
const PV={t:0,src:null,t0:0,ctx0:0,raf:0};
function fitStage(){const box=$('#pdBox'),scr=$('#pdScreen'),cv=$('#pdCv');if(!box||!scr||!cv)return;const bw=box.clientWidth||600,bh=box.clientHeight||400;const k=Math.min(bw/W0,bh/H0)*.97;
 scr.style.width=Math.round(W0*k)+'px';scr.style.height=Math.round(H0*k)+'px';const pw=Math.min(W0,Math.round(W0*k*devicePixelRatio));if(cv.width!==pw){cv.width=pw;cv.height=Math.round(pw*H0/W0)}draw()}
function draw(){const cv=$('#pdCv');if(!cv)return;const c=cv.getContext('2d');c.save();c.scale(cv.width/W0,cv.height/H0);paint(c,PV.t);c.restore();
 const r=rng();const sc=$('#pdScrub');if(sc&&r.len)sc.value=String(Math.round((PV.t-r.s)/r.len*1000));const tm=$('#pdTime');if(tm)tm.textContent=`${S.fmtT(PV.t-r.s)} / ${S.fmtT(r.len)}`;const em=$('#pdEmpty');if(em)em.hidden=!!A.buf}
function seekTo(t){const r=rng();PV.t=Math.max(r.s,Math.min(r.e,t));if(PV.src){stop();play()}else draw()}
function play(){if(!A.buf){toast('Unggah audio podcast dulu.');S.go('pdaudio');return}const a=S.ac();try{a.resume()}catch(e){}const r=rng();if(PV.t>=r.e-.05)PV.t=r.s;
 const s=a.createBufferSource();s.buffer=A.buf;const gn=a.createGain();gn.gain.value=loudGain();s.connect(gn);gn.connect(a.destination);s.start(0,PV.t,r.e-PV.t);PV.src=s;
 if(A.music&&+PS.musicVol>0){const m=a.createBufferSource();m.buffer=A.music;m.loop=true;const mg=a.createGain();mg.gain.value=(+PS.musicVol)*(PS.duck?.4:1);m.connect(mg);mg.connect(a.destination);m.start(0,PV.t%A.music.duration);PV.mus=m}PV.t0=PV.t;PV.ctx0=a.currentTime;s.onended=()=>{if(PV.src===s){PV.src=null;if(PV.mus){try{PV.mus.stop()}catch(e){}PV.mus=null}icon()}};icon();
 const loop=()=>{if(PV.src!==s)return;PV.t=PV.t0+(a.currentTime-PV.ctx0);draw();PV.raf=requestAnimationFrame(loop)};loop()}
function stop(){if(PV.mus){try{PV.mus.stop()}catch(e){}PV.mus=null}if(PV.src){const s=PV.src;PV.src=null;try{s.stop()}catch(e){}}cancelAnimationFrame(PV.raf);icon()}
function icon(){const p=$('#pdPlayIco');if(p)p.innerHTML=PV.src?'<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>':'<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'}

/* ---------- templates: pick, vary, or ask AI ---------- */
function applyTpl(t){TKEYS.forEach(k=>{if(t[k]!=null)PS[k]=Array.isArray(t[k])?[...t[k]]:t[k]});PS.tpl=t.id||'ai';if(t.shape==='buku'&&PS.layout!=='buku'&&PS.layout!=='kiri')PS.shape='kotak';save();fill();draw();thumbPrev()}
function tplThumbs(){const box=$('#pdTpls');if(!box)return;box.innerHTML=TPLS.map(t=>`<button type="button" class="pd-tpl${PS.tpl===t.id?' on':''}" data-pdtpl="${t.id}"><canvas width="240" height="135" data-tplcv="${t.id}"></canvas><span>${esc(t.n)}</span></button>`).join('');
 const keep={...PS};TPLS.forEach(t=>{const cv=box.querySelector(`[data-tplcv="${t.id}"]`);if(!cv)return;TKEYS.forEach(k=>PS[k]=t[k]);STATIC=null;const c=cv.getContext('2d');c.save();c.scale(cv.width/W0,cv.height/H0);paint(c,PV.t||rng().s+3);c.restore()});
 PS=keep;STATIC=null}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function variant(){const base=pick(TPLS);const t={...base,id:'acak',layout:pick(LAYOUTS)[0],style:pick(STYLES)[0],deco:pick(DECOS)[0],font:pick(FONTS)};if(t.layout==='buku')t.shape='buku';else if(t.shape==='buku')t.shape=pick(['kotak','bulat']);applyTpl(t);info('pdTplInfo',`Variasi acak: ${LAYOUTS.find(x=>x[0]===t.layout)[1]}, ${STYLES.find(x=>x[0]===t.style)[1]}, ${t.font}.`)}
const HEX=/^#[0-9a-f]{6}$/i;
async function aiTpl(){const b=$('#pdAiTpl');if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info('pdTplInfo','Aktifkan AI dulu di Clipper › Setelan › AI.');return}b.disabled=true;info('pdTplInfo','AI merancang template…');
 try{const mood=($('#pdMood')||{}).value||'';const j=await S.aiJSON(`Kamu desainer visual video podcast YouTube 16:9. Rancang satu template yang cocok untuk podcast ini.
Judul: ${PS.title||'-'}. Subjudul: ${PS.sub||'-'}. Sumber buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}.${mood?` Suasana yang diminta: ${mood}.`:''}
Pilih dari daftar ini saja:
layout: ${LAYOUTS.map(x=>x[0]).join(', ')}
style (gelombang suara): ${STYLES.map(x=>x[0]).join(', ')}
font: ${FONTS.join(', ')}
deco: ${DECOS.map(x=>x[0]).join(', ')}
shape (bentuk cover): kotak, bulat, buku
Warna dalam hex 6 digit. Pastikan teks (tcol) kontras dengan latar (bg). Beri nama template singkat dalam bahasa Indonesia.
JSON: {"nama":"","layout":"","style":"","font":"","deco":"","shape":"","bg":["#000000","#000000"],"tcol":"#ffffff","acc":"#ffffff","wcol":"#ffffff","label":"teks label kecil, maks 4 kata"}`);
  const ok=(v,list)=>list.includes(v)?v:null;const t={id:'ai',layout:ok(j.layout,LAYOUTS.map(x=>x[0]))||PS.layout,style:ok(j.style,STYLES.map(x=>x[0]))||PS.style,font:ok(j.font,FONTS)||PS.font,deco:ok(j.deco,DECOS.map(x=>x[0]))||PS.deco,shape:ok(j.shape,['kotak','bulat','buku'])||PS.shape,
   bg:Array.isArray(j.bg)&&j.bg.length>1&&HEX.test(j.bg[0])&&HEX.test(j.bg[1])?[j.bg[0],j.bg[1]]:PS.bg,tcol:HEX.test(j.tcol)?j.tcol:PS.tcol,acc:HEX.test(j.acc)?j.acc:PS.acc,wcol:HEX.test(j.wcol)?j.wcol:PS.wcol};
  if(Math.abs(lum(t.tcol)-lum(t.bg[0]))<.35)t.tcol=lum(t.bg[0])>.5?'#111111':'#ffffff';if(j.label&&!PS.label)PS.label=String(j.label).slice(0,40);
  applyTpl(t);info('pdTplInfo',`Template AI "${String(j.nama||'Baru').slice(0,40)}" dipakai: ${LAYOUTS.find(x=>x[0]===t.layout)[1]}, ${STYLES.find(x=>x[0]===t.style)[1]}, ${t.font}.`)}
 catch(e){info('pdTplInfo',e.message)}finally{b.disabled=false}}

/* ---------- thumbnail 1280×720 ---------- */
const THS=[['tebal','Tebal'],['belah','Belah'],['tengah','Tengah']];
let THB=null;
function hookText(){return (PS.th.hook||PS.title||'Podcast').trim()}
/* a finished thumbnail the user brought (Canva, Photoshop, another tab) replaces the automatic design everywhere: preview, download, YouTube */
function thumbDraw(c){if(PS.thOwn&&A.thOwn){const im=A.thOwn,W=1280,H=720,sc=Math.max(W/im.width,H/im.height);c.fillStyle='#000';c.fillRect(0,0,W,H);c.drawImage(im,(W-im.width*sc)/2,(H-im.height*sc)/2,im.width*sc,im.height*sc);return}thumbDrawAuto(c)}
function thumbDrawAuto(c){const W=1280,H=720,k=W/W0,hook=hookText(),cov=A.img,shape=PS.shape;c.save();c.scale(k,k);drawBack(c);c.restore();
 const accW=(t)=>{const w=t.split(/\s+/);let bi=0,bl=0;w.forEach((x,i)=>{if(x.length>bl){bl=x.length;bi=i}});return bi};
 const hookLines=(maxW,fs0,maxL)=>{let fs=fs0,L;for(let i=0;i<10;i++){c.font=`${fs}px "Anton", Impact, sans-serif`;L=wrapT(c,hook.toUpperCase(),maxW);if(L.length<=maxL)break;fs*=.9}return {L,fs}};
 const drawHook=(x,y,maxW,align,fs0,maxL,dark)=>{const {L,fs}=hookLines(maxW,fs0,maxL);c.textBaseline='top';c.lineJoin='round';const big=accW(hook);let wi=0;
  L.forEach((ln,li)=>{const words=ln.split(' ');c.font=`${fs}px "Anton", Impact, sans-serif`;const tw=c.measureText(ln).width;let cx=align==='center'?x+(maxW-tw)/2:x;const yy=y+li*fs*1.04;
   words.forEach(wd=>{const ww=c.measureText(wd).width,sp=c.measureText(' ').width;if(wi===big){c.fillStyle=PS.acc;rr(c,cx-fs*.08,yy-fs*.02,ww+fs*.16,fs*1.02,fs*.08);c.fill();c.fillStyle=lum(PS.acc)>.55?'#111':'#fff';c.fillText(wd,cx,yy+fs*.02)}
    else{c.lineWidth=fs*.12;c.strokeStyle=dark?'rgba(255,255,255,.0)':'#000';if(!dark)c.strokeText(wd,cx,yy+fs*.02);c.fillStyle=dark?'#111':'#fff';c.fillText(wd,cx,yy+fs*.02)}cx+=ww+sp;wi++})});return L.length*fs*1.04};
 const coverAt=(x,y,h)=>{if(!cov)return;const w=shape==='buku'?h/1.5:h;c.save();c.shadowColor=hexA(PS.acc,.55);c.shadowBlur=60;c.fillStyle='#000';if(shape==='bulat'){c.beginPath();c.arc(x+w/2,y+h/2,h/2,0,7)}else rr(c,x,y,w,h,18);c.fill();c.restore();drawCoverShape(c,{x,y,w,h},shape);return w};
 const waveDeco=(x,y,w,h)=>{const n=34,gap=w/n,bw=gap*.55;c.fillStyle=hexA(PS.wcol,.9);for(let i=0;i<n;i++){const v=.25+.75*Math.abs(Math.sin(i*1.7)*Math.cos(i*.45));const bh=v*h;rr(c,x+i*gap,y+(h-bh)/2,bw,bh,bw/2);c.fill()}};
 const srcChip=(x,y,align,maxW)=>{c.save();c.scale(k*1.25,k*1.25);drawSource(c,x/(k*1.25),y/(k*1.25),maxW/(k*1.25),align,true);c.restore()};
 const st=PS.th.style;
 if(st==='belah'){c.fillStyle=PS.acc;c.fillRect(0,0,W*.56,H);if(cov){c.save();c.beginPath();c.rect(W*.56,0,W*.44,H);c.clip();drawImgCover(c,cov,W*.56,0,W*.44,H);c.restore()}else{waveDeco(W*.6,H*.3,W*.36,H*.4)}
  const dark=lum(PS.acc)>.55;const keep=PS.acc;PS.acc=dark?'#111111':'#ffffff';drawHook(W*.05,H*.12,W*.47,'left',150,3,dark);PS.acc=keep;
  if(PS.src.trim()){c.save();c.fillStyle=dark?'rgba(0,0,0,.75)':'rgba(255,255,255,.9)';c.font='700 30px "Plus Jakarta Sans", Poppins, sans-serif';c.textBaseline='top';bookIcon(c,W*.05,H*.84,34,dark?'#111':'#fff');let t=PS.src.trim();while(c.measureText(t).width>W*.44&&t.length>8)t=t.slice(0,-2)+'…';c.fillText(t,W*.05+48,H*.84);c.restore()}}
 else if(st==='tengah'){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,W,H);if(cov&&!PS.bgImg){c.save();c.globalAlpha=.35;c.filter='blur(16px)';drawImgCover(c,cov,0,0,W,H);c.restore()}waveDeco(W*.08,H*.72,W*.84,H*.16);
  const th=hookLines(W*.84,170,2);const y=(H*.66-th.L.length*th.fs*1.04)/2+H*.04;drawHook(W*.08,y,W*.84,'center',170,2,false);if(PS.src.trim())srcChip(W*.1,H*.06,'center',W*.8)}
 else{const ch=H*.66,cw0=shape==='buku'?ch/1.5:ch,cx0=W*.955-cw0;if(cov)coverAt(cx0,H*.17,ch);const tx=W*.05,tw=cov?cx0-W*.08:W*.9;drawHook(tx,H*.1,tw,'left',160,3,false);waveDeco(tx,H*.78,Math.min(tw,W*.5),H*.12);if(PS.src.trim())srcChip(tx,H*.9,'left',tw);
  if(PS.label){c.font='800 28px "Plus Jakarta Sans", Poppins, sans-serif';const t=PS.label.toUpperCase(),w=c.measureText(t).width;c.fillStyle='#E8452C';rr(c,W-w-60,24,w+36,48,24);c.fill();c.fillStyle='#fff';c.textBaseline='middle';c.fillText(t,W-w-42,48)}}}
async function thumbPrev(){const cv=$('#pdThCv');if(!cv)return;const c=cv.getContext('2d');for(const f of['Anton','Plus Jakarta Sans',PS.font])try{await document.fonts.load(`40px "${f}"`)}catch(e){}thumbDraw(c);THB=null}
async function useOwnThumb(blob,from){try{const bm=await createImageBitmap(blob);A.thOwn=bm;PS.thOwn=true;THB=null;await idbP(pk('thumb'),blob);save();thumbPrev();thOwnUI(from);ytThumbNote();toast('Thumbnail dipasang. Dipakai otomatis saat unggah ke YouTube.')}catch(e){toast('Gambar tidak bisa dibaca.')}}
async function thumbFromKK(){let b=null;try{b=S.mGet?await S.mGet('kkthumb'):null}catch(e){}if(!b){toast('Belum ada thumbnail di Buat video › Ekspor › Thumbnail untuk proyek yang sedang dibuka.');return}await useOwnThumb(b,'Buat video')}
function thOwnUI(from){const a=$('#pdThAuto');if(a)a.hidden=!PS.thOwn;info('pdThOwnInfo',PS.thOwn?`Memakai thumbnail sendiri${from?' dari '+from:''}. Teks dan gaya di atas tidak dipakai selama gambar ini terpasang.`:'Memakai desain otomatis di atas.')}
function ytThumbNote(){const el=$('#pdYtThumb');if(el)el.textContent=PS.thOwn?'Thumbnail: gambar buatan sendiri (otomatis ikut diunggah).':'Thumbnail: desain otomatis dari menu Thumbnail (otomatis ikut diunggah).'}
async function thumbBlob(){if(THB)return THB;const cv=document.createElement('canvas');cv.width=1280;cv.height=720;thumbDraw(cv.getContext('2d'));THB=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));return THB}
async function aiHooks(){const b=$('#pdHookAI');if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info('pdThInfo','Aktifkan AI dulu di Clipper › Setelan › AI.');return}b.disabled=true;info('pdThInfo','AI menulis teks thumbnail…');
 try{const j=await S.aiJSON(`Buat 5 teks thumbnail YouTube untuk episode podcast ini. Judul: ${PS.title||'-'}. Subjudul: ${PS.sub||'-'}. Sumber buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}.
Tiap teks 2–5 kata, bahasa Indonesia, memancing rasa penasaran tapi jujur sesuai isi (tanpa clickbait palsu), tanpa emoji dan tanpa tanda kutip.
JSON: {"teks":["..."]}`);PS.th.hooks=(j.teks||[]).map(String).filter(Boolean).slice(0,5);if(PS.th.hooks[0]&&!PS.th.hook)PS.th.hook=PS.th.hooks[0];save();fill();thumbPrev();info('pdThInfo','Ketuk salah satu teks untuk memakainya.')}
 catch(e){info('pdThInfo',e.message)}finally{b.disabled=false}}

/* ---------- render (16:9, long episodes stream into chunks instead of one big buffer) ---------- */
let RB=null,RBext='mp4',RCANCEL=false,RBUSY=false,RBURL='';
async function render(){if(RBUSY)return;if(!A.buf){toast('Unggah audio podcast dulu.');S.go('pdaudio');return}const r=rng();if(r.len<1){toast('Bagian audio terlalu pendek.');return}
 RBUSY=true;RCANCEL=false;const btn=$('#pdGo'),stopB=$('#pdStop'),bar=$('#pdProg');btn.disabled=true;stopB.hidden=false;stop();
 const J=window.__job?window.__job.start('Merender video podcast',{cancel:()=>{RCANCEL=true}}):{end(){}};
 const sc=PS.res==='720'?2/3:1,W=Math.round(W0*sc/2)*2,H=Math.round(H0*sc/2)*2,long=r.len>600,fps=long?24:30;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');
 const endD=PS.endOn?(+PS.endDur||20):0,nF=Math.max(1,Math.ceil((r.len+endD)*fps)),t0=performance.now();const prog=p=>{bar.style.width=Math.round(p*100)+'%';const el=(performance.now()-t0)/1000;const left=p>.03?el/p-el:0;info('pdRInfo',`Merender… ${Math.round(p*100)}%${left>5?` · sisa sekitar ${S.fmtT(left)}`:''}`)};
 const frame=i=>{cx.save();cx.scale(W/W0,H/H0);const tt=i/fps;if(tt<r.len)paint(cx,r.s+tt);else paintEnd(cx,(tt-r.len)/(endD||1));cx.restore()};
 try{for(const f of [PS.font,'Plus Jakarta Sans','Poppins'])try{await document.fonts.load(`800 40px "${f}"`)}catch(e){}STATIC=null;
  let out=null;
  if(S.canFast()){try{await S.loadScript(S.LIB_MUX);const MX=window.Mp4Muxer;const br=PS.res==='720'?(long?1.2e6:2e6):(long?2e6:3.5e6);const vc=await S.pickVideoCodec(W,H,fps,br);if(!MX||!vc)throw new Error('codec');
    const SR=A.buf.sampleRate;let acfg={codec:'mp4a.40.2',sampleRate:SR,numberOfChannels:2,bitrate:160000},am='aac';if(!(await AudioEncoder.isConfigSupported(acfg).catch(()=>({}))).supported){acfg={codec:'opus',sampleRate:SR,numberOfChannels:2,bitrate:128000};am='opus';if(!(await AudioEncoder.isConfigSupported(acfg).catch(()=>({}))).supported)throw new Error('audio codec')}
    const segs=[];let size=0;const target=new MX.StreamTarget({chunked:true,chunkSize:8<<20,onData:(data,pos)=>{const d=new Uint8Array(data);if(pos===size){segs.push({pos,d});size+=d.length;return}
      /* a later write that patches earlier bytes (box sizes) */let at=pos,src=0;for(const s of segs){if(src>=d.length)break;const end=s.pos+s.d.length;if(at>=s.pos&&at<end){const n=Math.min(end-at,d.length-src);s.d.set(d.subarray(src,src+n),at-s.pos);at+=n;src+=n}}
      if(src<d.length){const rest=d.subarray(src);segs.push({pos:at,d:rest.slice()});size=Math.max(size,at+rest.length)}}});
    const mux=new MX.Muxer({target,video:{codec:'avc',width:W,height:H,frameRate:fps},audio:{codec:am,numberOfChannels:2,sampleRate:SR},fastStart:false,firstTimestampBehavior:'offset'});let err=null;
    const ve=new VideoEncoder({output:(ch,m)=>mux.addVideoChunk(ch,m),error:e=>{err=e}});ve.configure(vc);
    const ae=new AudioEncoder({output:(ch,m)=>mux.addAudioChunk(ch,m),error:e=>{err=e}});ae.configure(acfg);const MXR=mixer(r,SR),nT=MXR.nT;let ao=0;
    /* audio goes in alongside the frames so the file is interleaved */
    const pushAudio=upto=>{const fr=1024;while(ao<Math.min(nT,upto)){const m=Math.min(fr,nT-ao),d=MXR.mix(ao,m);const ad=new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(ao*1e6/SR),data:d});ae.encode(ad);ad.close();ao+=m}};
    for(let i=0;i<nF;i++){if(RCANCEL){try{ve.close();ae.close()}catch(e){}throw new Error('Dibatalkan.')}if(err)throw err;frame(i);const vf=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(vf,{keyFrame:i%(fps*2)===0});vf.close();
     pushAudio(Math.ceil((i+1)/fps*SR));while(ve.encodeQueueSize>6||ae.encodeQueueSize>20){await S.yieldNow();if(err)throw err}if(i%6===0){prog(.98*i/nF);await S.yieldNow()}}
    pushAudio(nT);await ve.flush();await ae.flush();if(err)throw err;ve.close();ae.close();mux.finalize();segs.sort((a,b)=>a.pos-b.pos);out={blob:new Blob(segs.map(s=>s.d),{type:'video/mp4'}),ext:'mp4'}}
   catch(e){if(RCANCEL||/Dibatalkan/.test(e.message))throw e;console.warn('Render cepat gagal, pindah ke real-time:',e)}}
  if(!out)out=await realtime(cv,frame,r,nF,fps,prog);
  RB=out.blob;RBext=out.ext;prog(1);showResult(W,H,r.len+endD);if(!PS.yt.title){PS.yt.title=PS.title;save();fill()}}
 catch(e){info('pdRInfo',/Dibatalkan/.test(e.message)?'Render dibatalkan.':'Render gagal: '+e.message)}
 finally{RBUSY=false;btn.disabled=false;stopB.hidden=true;J.end();setTimeout(()=>{bar.style.width='0'},1200)}}
async function realtime(cv,frame,r,nF,fps,prog){const mime=S.pickMime();if(!mime||!cv.captureStream)throw new Error('Browser ini belum mendukung perekaman video. Coba Chrome terbaru.');
 const a=S.ac();try{await a.resume()}catch(e){}const dest=a.createMediaStreamDestination(),s=a.createBufferSource();s.buffer=A.buf;s.connect(dest);
 frame(0);const vs=cv.captureStream(fps),st=new MediaStream([...vs.getVideoTracks(),...dest.stream.getAudioTracks()]);const rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:4e6});const parts=[];rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 const done=new Promise(res=>rec.onstop=res);rec.start(1000);const t0=a.currentTime;s.start(0,r.s,r.len);
 await new Promise(res=>{const loop=()=>{if(RCANCEL){res();return}const el=a.currentTime-t0;if(el>=r.len){res();return}frame(Math.min(nF-1,Math.floor(el*fps)));prog(el/r.len);requestAnimationFrame(loop)};loop()});
 try{s.stop()}catch(e){}rec.stop();await done;if(RCANCEL)throw new Error('Dibatalkan.');return {blob:new Blob(parts,{type:mime.split(';')[0]}),ext:/mp4/.test(mime)?'mp4':'webm'}}
function showResult(W,H,len){const box=$('#pdResult');if(!box||!RB)return;if(RBURL)URL.revokeObjectURL(RBURL);RBURL=URL.createObjectURL(RB);
 box.innerHTML=`<video src="${RBURL}" controls playsinline style="width:100%;border-radius:12px;background:#000"></video><div class="btns"><button class="btn" type="button" id="pdDl">Unduh ${RBext.toUpperCase()}</button><button class="btn primary" type="button" data-go="pdrender/yt">Lanjut unggah ke YouTube</button></div>`;
 info('pdRInfo',`Video jadi: ${W}×${H}, ${S.fmtT(len)}, ${(RB.size/1048576).toFixed(1)} MB.`);ytState()}

/* ---------- YouTube upload through the local bridge ---------- */
const BASE=/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(location.origin)?location.origin:'http://127.0.0.1:8765';
async function api(path,opt={}){const r=await fetch(BASE+path,{cache:'no-store',...opt});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.detail||`Bridge menjawab ${r.status}`);return j}
let YT=null;
function ytProf(){return PS.yt.profile||String(PS.yt.handle||'').replace(/^@/,'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30)}
async function ytState(deep){const el=$('#pdYtState');if(!el)return;if(IN_ART){el.textContent=`Unggah langsung ke ${PS.yt.handle||'channel YouTube kamu'} hanya dari versi lokal (lewat bridge). Di sini: unduh MP4, thumbnail, dan SRT, lalu unggah di YouTube Studio.`;return}
 try{const s=await api('/social/status');const base=s.youtube||{};const pf=ytProf();const pr=pf?((s.youtube_profiles||{})[pf]||null):(base.connected?base:null);YT=pr;const want=String(PS.yt.handle||'').replace(/^@/,'').toLowerCase(),got=String((pr&&pr.handle)||'').replace(/^@/,'').toLowerCase();
  if(!base.configured)el.textContent='Atur dulu Client ID dan Client Secret YouTube di Buat video › Publikasi › Unggah (sekali saja), lalu tekan Hubungkan channel.';
  else if(!pr||!pr.connected)el.textContent=`Channel ${PS.yt.handle||'channel YouTube kamu'} belum terhubung. Tekan Hubungkan channel, lalu pilih channel itu di layar Google.`;
  else if(want&&got!==want){el.textContent=`Yang terhubung: ${pr.name} (${pr.handle||'tanpa handle'}), bukan ${PS.yt.handle||'channel YouTube kamu'}. Tekan Hubungkan channel dan pilih channel yang benar.`;YT={...pr,connected:false}}
  else{el.textContent=`Terhubung ke ${pr.name}${pr.handle?` (${pr.handle})`:''}.${pr.captions?'':' Izin subtitle belum ada: hubungkan ulang sekali.'}`;
   if(deep){el.textContent='Memeriksa sambungan ke YouTube…';let c=null;try{c=await api('/social/youtube/check?profile='+encodeURIComponent(ytProf()))}catch(e){c=null}
    if(!c)el.textContent=`Terhubung ke ${pr.name}${pr.handle?` (${pr.handle})`:''}. (Bridge versi lama: tutup lalu buka lagi "Buka Studio Shorts.command" untuk pemeriksaan lengkap.)`;
    else if(!c.ok){YT={...pr,connected:false};el.textContent=`Sambungan ${PS.yt.handle||'channel YouTube kamu'} tersimpan tetapi ditolak Google: ${c.error} Tekan Hubungkan channel untuk menyambung ulang.`}
    else{const g2=String(c.handle||'').replace(/^@/,'').toLowerCase();if(want&&g2!==want){YT={...pr,connected:false};el.textContent=`Yang terhubung: ${c.name} (${c.handle||'tanpa handle'}), bukan ${PS.yt.handle||'channel YouTube kamu'}. Tekan Hubungkan channel dan pilih channel yang benar.`}
     else el.textContent=`Terhubung dan aktif: ${c.name} (${c.handle}).${c.captions?'':' Izin subtitle belum ada: hubungkan ulang sekali.'}`}}}}
 catch(e){YT=null;el.textContent='Bridge belum jalan atau versinya lama. Tutup lalu buka lagi "Buka Studio Shorts.command", lalu muat ulang halaman ini.'}
 const g=$('#pdYtGo');if(g)g.disabled=!(YT&&YT.connected)}
async function ytAI(){const b=$('#pdYtAI');if(!S.aiOK()&&!(S.aiEnsure&&await S.aiEnsure())){info('pdYtInfo','Aktifkan AI dulu di Clipper › Setelan › AI.');return}b.disabled=true;info('pdYtInfo','AI menulis judul, deskripsi, dan tag…');
 try{const r=rng();const j=await S.aiJSON(`Tulis metadata YouTube untuk video podcast (video biasa 16:9, bukan Shorts).
Judul episode: ${PS.title||'-'}. Subjudul: ${PS.sub||'-'}. Durasi: ${S.fmtT(r.len)}. Sumber buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}.\nIsi (cuplikan transkrip): ${subsText(3000)||'-'}${PS.chapters?'\nBab: '+PS.chapters.replace(/\n/g,'; '):''}
Aturan: judul maks 90 karakter, jujur dan memancing rasa ingin tahu. Deskripsi bahasa Indonesia: 2 paragraf ringkasan, lalu baris "Sumber: <judul buku> – <penulis>" bila ada, ajakan berlangganan ke channel ${PS.yt.handle||'channel YouTube kamu'}, dan 3 tagar di akhir. Jangan mengarang isi yang tidak ada di judul atau subjudul. 15 tag pencarian (campur Indonesia dan Inggris).
Terjemahkan juga judul dan deskripsi ke bahasa: ${(PS.langs||[]).map(l=>l+' ('+LNAME[l]+')').join(', ')||'en (Inggris)'}. Judul buku tetap seperti aslinya.
JSON: {"judul":"","deskripsi":"","tag":["..."],"terjemahan":{"en":{"judul":"","deskripsi":""}}}`);
  if(j.judul)PS.yt.title=String(j.judul).slice(0,100);if(j.deskripsi)PS.yt.desc=String(j.deskripsi).slice(0,5000);if(Array.isArray(j.tag))PS.yt.tags=j.tag.map(String).join(', ');PS.yt.titleAuto=false;
  for(const [lg,v] of Object.entries(j.terjemahan||{}))if(LNAME[lg]&&v&&v.judul)PS.yt.loc[lg]={title:String(v.judul).slice(0,100),desc:String(v.deskripsi||'').slice(0,5000)};
  if(PS.src.trim()&&!/sumber/i.test(PS.yt.desc))PS.yt.desc+=`\n\nSumber: ${PS.src.trim()}${PS.author.trim()?' – '+PS.author.trim():''}`;save();fill();info('pdYtInfo','Periksa dan sunting kalau perlu, lalu unggah.')}
 catch(e){info('pdYtInfo',e.message)}finally{b.disabled=false}}
const stageFile=async(blob,type)=>{const r=await fetch(BASE+'/social/stage',{method:'POST',headers:{'Content-Type':type},body:blob});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.detail||'Bridge menolak file.');return j.file};
async function stageCaps(stage=stageFile,only){const out=[];const caps=[['id',SUBS.id],...(PS.langs||[]).map(l=>[l,SUBS.tr[l]||[]])];
 for(const [lg,list] of caps){if(only&&!only.includes(lg))continue;const srt=list.length?toSrt(list):'';if(!srt.trim())continue;info('pdYtInfo',`Mengirim subtitle ${LNAME[lg]}…`);out.push({lang:lg,name:LNAME[lg]==='Inggris'?'English':LNAME[lg],file:await stage(new Blob([srt],{type:'application/x-subrip'}),'application/x-subrip')})}return out}
function doneBox(x){if(Array.isArray(x.caps_failed)){PS.yt.capFail=x.caps_failed.map(c=>c.lang).filter(Boolean);save()}const box=$('#pdYtDone');if(!box)return;const vid=x.video_id||PS.yt.lastVid||'';const fail=(x.caps_failed||PS.yt.capFail||[]).length;
 box.innerHTML=(x.url?`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">Buka di YouTube</a>`:'')+(vid&&(fail||SUBS.id.length)?`<button class="btn${fail?' primary':''}" type="button" id="pdCapRetry" data-vid="${esc(vid)}">Pasang subtitle lagi</button>`:'')}
async function capRetry(vid){vid=vid||PS.yt.lastVid;if(!vid||UBUSY)return;UBUSY=true;const b=$('#pdCapRetry'),bar=$('#pdYtProg');if(b)b.disabled=true;
 try{const only=(PS.yt.capFail||[]).length?PS.yt.capFail:null;const captions=await stageCaps(stageFile,only);if(!captions.length){info('pdYtInfo',only?`Subtitle ${only.map(l=>LNAME[l]||l).join(', ')} belum ada. Buat dulu di Subtitle › Bahasa, lalu tekan Pasang subtitle lagi.`:'Belum ada subtitle. Buat dulu di bagian Subtitle.');return}
  const r=await api('/social/youtube/captions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile:ytProf(),video_id:vid,captions})});
  for(;;){await new Promise(z=>setTimeout(z,1500));let x;try{x=await api('/social/job?id='+r.job)}catch(e){info('pdYtInfo','Menunggu bridge…');continue}if(bar)bar.style.width=(x.progress||0)+'%';
   if(x.state==='running'){info('pdYtInfo',x.msg||'Memasang subtitle…');continue}info('pdYtInfo',x.state==='done'?(x.msg||'Subtitle terpasang.'):'Gagal: '+(x.msg||x.error||'tidak diketahui'));doneBox(x);break}}
 catch(e){info('pdYtInfo',/404|Tidak dikenal/.test(e.message)?'Bridge versi lama: tutup lalu buka lagi "Buka Studio Shorts.command".':e.message)}finally{UBUSY=false;if(b)b.disabled=false;if(bar)setTimeout(()=>{bar.style.width='0'},2000)}}
let UBUSY=false;
async function ytUpload(){if(UBUSY)return;if(!RB){toast('Render videonya dulu.');S.go('pdrender','render');return}if(!/mp4/.test(RBext)){toast('YouTube butuh MP4. Render ulang di Chrome terbaru.');return}
 await ytState();if(!YT||!YT.connected){toast(`Channel ${PS.yt.handle||'channel YouTube kamu'} belum terhubung.`);return}const t=PS.yt.title.trim()||PS.title.trim();if(!t){toast('Isi judul YouTube dulu.');return}
 UBUSY=true;const b=$('#pdYtGo'),bar=$('#pdYtProg');b.disabled=true;
 try{info('pdYtInfo','Mengirim video ke bridge…');const stage=async(blob,type)=>{const r=await fetch(BASE+'/social/stage',{method:'POST',headers:{'Content-Type':type},body:blob});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.detail||'Bridge menolak file.');return j.file};
  const file=await stage(RB,'video/mp4');const thumb=await stage(await thumbBlob(),'image/jpeg');
  const captions=await stageCaps(stage);
  const localizations={};(PS.langs||[]).forEach(l=>{const v=PS.yt.loc[l];if(v&&v.title)localizations[l]={title:v.title,description:v.desc||''}});
  const meta={platform:'youtube',profile:ytProf(),expect_handle:PS.yt.handle,file,thumb,form:'video',title:t.slice(0,100),description:descWithChapters(PS.yt.desc),tags:PS.yt.tags.split(',').map(x=>x.trim()).filter(Boolean),privacy:PS.yt.when?'private':PS.yt.privacy,kids:false,category:PS.yt.cat,ai:false,lang:'id',audio_lang:'id',localizations,captions,publish_at:PS.yt.when?new Date(PS.yt.when).toISOString():'',playlist:(PS.yt.playlist||'').trim()};
  const r=await api('/social/publish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)});
  for(;;){await new Promise(z=>setTimeout(z,1500));let x;try{x=await api('/social/job?id='+r.job)}catch(e){info('pdYtInfo','Menunggu bridge…');continue}bar.style.width=(x.progress||0)+'%';
   if(x.state==='running'){info('pdYtInfo',x.msg||'Mengunggah…');continue}
   if(x.state==='done'){if(x.video_id){PS.yt.lastVid=x.video_id;save()}doneBox(x);info('pdYtInfo',(x.msg||'Terunggah.')+(PS.yt.privacy==='private'?' Video masih privat: ubah ke publik di YouTube Studio setelah dicek.':''))}else info('pdYtInfo','Gagal: '+(x.msg||x.error||'tidak diketahui'));break}}
 catch(e){info('pdYtInfo',e.message)}finally{UBUSY=false;b.disabled=false;setTimeout(()=>{bar.style.width='0'},2000)}}

/* ---------- book cover search ---------- */
let COVERS=[];
async function findCovers(q){q=String(q||'').trim();if(!q){info('pdFindInfo','Tulis judul buku dulu.');return}const b=$('#pdFind');if(b)b.disabled=true;info('pdFindInfo','Mencari cover…');const box=$('#pdCovers');if(box)box.innerHTML='';
 try{let items=[];
  if(!IN_ART){const r=await fetch(BASE+'/bookcover/search?q='+encodeURIComponent(q),{cache:'no-store'});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.detail||(r.status===404?'Bridge versi lama: tutup lalu buka lagi "Buka Studio Shorts.command".':'Pencarian gagal.'));items=j.items||[]}
  else{try{const r=await fetch('https://openlibrary.org/search.json?'+new URLSearchParams({q,fields:'title,author_name,cover_i,first_publish_year',limit:'12'}));const j=await r.json();
    (j.docs||[]).filter(x=>x.cover_i).forEach(x=>items.push({title:x.title||'',author:(x.author_name||[]).slice(0,2).join(', '),year:x.first_publish_year||'',thumb:`https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg`,img:`https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`,src:'Open Library'}))}catch(e){}
   try{const r=await fetch('https://www.googleapis.com/books/v1/volumes?'+new URLSearchParams({q,maxResults:'12',printType:'books'}));const j=await r.json();
    (j.items||[]).forEach(it=>{const v=it.volumeInfo||{},il=v.imageLinks||{};const t=(il.thumbnail||il.smallThumbnail||'').replace('http://','https://');if(t)items.push({title:v.title||'',author:(v.authors||[]).slice(0,2).join(', '),year:(v.publishedDate||'').slice(0,4),thumb:t,img:t.replace('&edge=curl','').replace(/zoom=\d/,'zoom=3'),alt:t,src:'Google Books'})})}catch(e){}
   if(!items.length)throw new Error('Pencarian tidak bisa dijangkau dari halaman ini. Pakai versi lokal, atau unggah gambar cover sendiri.')}
  COVERS=items;if(!items.length){info('pdFindInfo','Cover tidak ditemukan. Coba judul lain atau tambahkan nama penulis.');return}
  if(box)box.innerHTML=items.map((x,i)=>`<button type="button" class="pd-cov" data-pdcov="${i}"><img src="${esc(x.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer"><b>${esc(x.title)}</b><small>${esc([x.author,x.year].filter(Boolean).join(' · '))}</small><small>${esc(x.src)}</small></button>`).join('');
  info('pdFindInfo',`${items.length} cover ditemukan. Ketuk untuk memakainya.`)}
 catch(e){info('pdFindInfo',e.message)}finally{if(b)b.disabled=false}}
async function coverBlob(u){const via=!IN_ART?BASE+'/bookcover/img?u='+encodeURIComponent(u):u;const r=await fetch(via,{cache:'no-store'});if(!r.ok)throw new Error('img '+r.status);const b=await r.blob();if(!/^image\//.test(b.type)||b.size<1500)throw new Error('kecil');return b}
async function pickCover(i){const x=COVERS[i];if(!x)return;info('pdFindInfo','Mengambil cover…');
 try{let b=null;for(const u of [x.img,x.alt,x.thumb].filter(Boolean)){try{b=await coverBlob(u);break}catch(e){}}if(!b)throw new Error('Cover tidak bisa diambil. Coba cover lain.');
  await useImg(b);PS.cover=true;PS.bgImg=false;if(PS.shape!=='buku')PS.shape='buku';if(!PS.src.trim())PS.src=x.title;if(!PS.author.trim()&&x.author)PS.author=x.author;titleFromSrc();save();fill();draw();thumbPrev();
  $$('[data-pdcov]').forEach(el=>el.classList.toggle('on',+el.dataset.pdcov===i));info('pdFindInfo',`Cover "${x.title}" dipakai (${x.src}). Pastikan cover sesuai edisi yang dibahas.`)}
 catch(e){info('pdFindInfo',e.message)}}

/* ---------- YouTube skills (youtube-agent-skill rules via ytlib): titles, chapters, description, pinned comment, opening hook ---------- */
const YL=()=>window.__ytlib||null;
function subsText(max){const r=rng();return SUBS.id.filter(c=>c.e>r.s&&c.s<r.e).map(c=>c.t).join(' ').slice(0,max||4000)}
function relCues(){const r=rng();return SUBS.id.filter(c=>c.e>r.s&&c.s<r.e).map(c=>[Math.max(0,c.s-r.s),Math.min(r.len,c.e-r.s),c.t])}
const mmss=t=>{t=Math.floor(t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`};
async function needAI(id){if(S.aiOK()||(S.aiEnsure&&await S.aiEnsure()))return true;info(id,'Aktifkan AI dulu di Clipper › Setelan › AI.');return false}
function titleRow(t){const L=YL();const c=L?L.titleCheck(t,PS.th.hook):null;const f=L?L.classify(t).formula:'';return `<div class="pd-trow"><div><b>${esc(t)}</b><small>${c?esc([...c.issues.map(x=>x[1]),...c.good.slice(0,1)].slice(0,2).join(' · ')):''}${f?` · formula: ${esc(f)}`:''}</small></div>${c?`<span class="badge ${c.score>=80?'ok':c.score>=60?'mute':'warn'}">${c.score}</span>`:''}<button type="button" class="btn sm" data-pdtitle="${esc(t)}">Pakai</button></div>`}
function titleCheckUI(){const box=$('#pdTCheck');if(!box)return;const t=PS.yt.title||PS.title;const L=YL();if(!t||!L){box.innerHTML='';return}const c=L.titleCheck(t,PS.th.hook);
 box.innerHTML=`<p class="hint">Judul sekarang: <b>${esc(t)}</b> · nilai <b>${c.score}</b>${c.issues.length?' · perbaiki: '+esc(c.issues.map(x=>x[1]).join('; ')):''}</p>`}
async function titlesAI(){if(!await needAI('pdTInfo'))return;const b=$('#pdTitles');b.disabled=true;info('pdTInfo','AI menulis pilihan judul…');
 try{const j=await S.aiJSON(`Kamu penulis judul YouTube. Buat 6 judul untuk video podcast (video biasa 16:9) di channel ${PS.yt.handle||'channel YouTube kamu'}.
Episode: ${PS.title||'-'}. Subjudul: ${PS.sub||'-'}. Buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}.
Isi (cuplikan transkrip): ${subsText(2500)||'-'}
Aturan: tiap judul maks 70 karakter, subjek di 3 kata pertama, pakai angka/nama/tahun bila ada di isi, variasikan formula (pertanyaan, angka atau daftar, kontras, cerita, cara, pernyataan berani), jujur sesuai isi, tanpa emoji, maksimal 2 kata huruf besar. Jangan mengarang angka.
JSON: {"judul":["..."]}`);const list=(j.judul||[]).map(String).filter(Boolean).slice(0,8);PS.titles=list;save();renderTitles();info('pdTInfo','Nilai dihitung dengan aturan judul YouTube. Pilih satu, lalu sunting kalau perlu.')}
 catch(e){info('pdTInfo',e.message)}finally{b.disabled=false}}
function renderTitles(){const box=$('#pdTList');if(!box)return;const L=YL();const list=[...(PS.titles||[])];if(L)list.sort((a,b)=>L.titleCheck(b,PS.th.hook).score-L.titleCheck(a,PS.th.hook).score);box.innerHTML=list.map(titleRow).join('');titleCheckUI()}
async function chaptersAI(){const cues=relCues();if(cues.length<6){info('pdChapInfo','Butuh subtitle dulu (langkah Subtitle) untuk membuat bab.');return}const L=YL();if(!L){info('pdChapInfo','Pustaka skill YouTube belum termuat.');return}
 const r=rng(),target=Math.max(3,Math.min(12,Math.round(r.len/150)));const res=L.chapters(cues,target);if(!res.chapters.length){info('pdChapInfo',res.error||'Bab tidak bisa dibuat.');return}let ch=res.chapters;
 if(await needAI('pdChapInfo')){info('pdChapInfo','AI memberi nama tiap bab…');try{const j=await S.aiJSON(`Beri judul singkat (2–6 kata, bahasa Indonesia, jelas dan spesifik) untuk tiap bab podcast berikut. Bab pertama boleh "Pembuka" bila isinya pengantar.
${ch.map((c,i)=>`${i+1}. [${c.label}] ${c.text.slice(0,500)}`).join('\n')}
JSON: {"judul":["..."]}`);(j.judul||[]).forEach((t,i)=>{if(ch[i]&&t)ch[i].title=String(t).trim()})}catch(e){}}
 const txt=ch.map(c=>`${mmss(c.start)} ${c.title}`).join('\n');PS.chapters=txt;save();const ta=$('#pdChapTxt');if(ta)ta.value=txt;const errs=L.chapterCheck(Object.assign(ch.map(c=>({...c})),{dur:r.len}));info('pdChapInfo',errs.length?`Periksa: ${errs.join(', ')}.`:`${ch.length} bab siap. YouTube menampilkannya bila deskripsi memuat baris waktu ini.`)}
function descWithChapters(desc){const ch=String(PS.chapters||'').trim();if(!PS.chapOn||!ch||desc.includes(ch.split('\n')[0]))return desc;return `${desc.trim()}\n\nBab:\n${ch}`}
async function pinnedAI(){if(!await needAI('pdPinInfo'))return;const b=$('#pdPin');b.disabled=true;
 try{const j=await S.aiJSON(`Tulis satu komentar tersemat (pinned comment) untuk video podcast "${PS.yt.title||PS.title}" di channel ${PS.yt.handle||'channel YouTube kamu'}. Buku: ${PS.src||'-'}${PS.author?' karya '+PS.author:''}. Isi: ${subsText(1500)||PS.sub||'-'}
Aturan: 2–4 kalimat bahasa Indonesia, ajukan satu pertanyaan spesifik yang mengundang penonton bercerita, sebut satu poin menarik dari isi, tanpa tagar, maksimal 1 emoji. JSON: {"komentar":""}`);PS.pinned=String(j.komentar||'').trim();save();const ta=$('#pdPinTxt');if(ta)ta.value=PS.pinned}
 catch(e){info('pdPinInfo',e.message)}finally{b.disabled=false}}
function hookUI(){const box=$('#pdHook');if(!box)return;const L=YL();const cues=relCues().filter(c=>c[0]<30);if(!L||!cues.length){box.innerHTML='<p class="hint">Butuh subtitle untuk menilai kalimat pembuka.</p>';return}
 const t=cues.map(c=>c[2]).join(' ');const h=L.hookScore(t);box.innerHTML=`<p class="hint">"${esc(t.slice(0,220))}${t.length>220?'…':''}"</p><p><span class="badge ${h.verdict>=72?'ok':h.verdict>=55?'mute':'warn'}">${h.band} · ${h.verdict}</span> ${h.fix?`<span class="hint">Saran: ${esc(h.fix)}.</span>`:''}</p><p class="hint">Kalau pembukanya lemah, pertimbangkan mulai video dari bagian yang lebih kuat (atur titik Mulai di langkah Audio).</p>`}

/* ---------- project folder ---------- */
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const KEEP=['tpl',...TKEYS,'free','wsize','sens','blur','prog','time','res','subOn','subShow','subPos','subSize','langs','norm','endOn','endDur','musicVol','duck','label'];
async function pjInit(){PJ.list=(await idbG('pod:list'))||[];let cur='';try{cur=localStorage.getItem('studioShorts.podCur')||''}catch(e){}
 if(!PJ.list.length){const id=newId();PJ.cur=id;PJ.list=[{id,title:PS.title||PS.src||'Podcast tanpa judul',at:Date.now(),dur:0}];
  for(const k of ['audio','img','subs']){const v=await idbG('pod:'+k);if(v)await idbP(pk(k),v)}await idbP(pk('ps'),JSON.parse(JSON.stringify(PS)));await idbP('pod:list',PJ.list)}
 await loadProject(PJ.list.some(p=>p.id===cur)?cur:PJ.list[0].id)}
async function loadProject(id){stop();PJ.cur=id;try{localStorage.setItem('studioShorts.podCur',id)}catch(e){}
 const o=(await idbG(pk('ps')))||{};PS={...DEF,...o,yt:{...DEF.yt,...(o.yt||{}),profile:DEF.yt.profile},th:{...DEF.th,...(o.th||{})}};
 Object.assign(A,{buf:null,name:'',bands:null,env:null,n:0,img:null,music:null,gain:null,thOwn:null});THB=null;SUBS={id:[],tr:{}};RB=null;RBext='mp4';STATIC=null;PV.t=0;
 const rb=$('#pdResult');if(rb)rb.innerHTML='';info('pdRInfo','');info('pdYtInfo','');const dn=$('#pdYtDone');if(dn)dn.innerHTML='';
 try{const v=await idbG(pk('subs'));if(v&&Array.isArray(v.id))SUBS={id:v.id,tr:v.tr||{}}}catch(e){}
 try{const im=await idbG(pk('img'));if(im)await useImg(im,true)}catch(e){}
 try{const mb=await idbG(pk('music'));if(mb)await useMusic(mb,true)}catch(e){}
 try{const tb=await idbG(pk('thumb'));if(tb)A.thOwn=await createImageBitmap(tb)}catch(e){}if(!A.thOwn)PS.thOwn=false;
 const b=await idbG(pk('audio'));if(b){A.name=b.name||PS.fname||'podcast';await useAudio(b,true)}else info('pdAInfo','Belum ada audio.');
 try{localStorage.setItem(LSK,JSON.stringify(PS))}catch(e){}fill();draw();thumbPrev();hdr()}
async function newProject(){const keep={};KEEP.forEach(k=>keep[k]=JSON.parse(JSON.stringify(PS[k]??null)));const yt={...DEF.yt,handle:PS.yt.handle,cat:PS.yt.cat,privacy:PS.yt.privacy,playlist:PS.yt.playlist};
 const id=newId();PJ.list.unshift({id,title:'Podcast tanpa judul',at:Date.now(),dur:0});await idbP('pod:list',PJ.list);PJ.cur=id;
 await idbP(pk('ps'),{...JSON.parse(JSON.stringify(DEF)),...keep,yt,th:{...DEF.th}});await loadProject(id);S.go('pdaudio');toast('Proyek podcast baru. Tampilan dan pengaturan channel dibawa dari proyek sebelumnya.')}
async function delProject(id){for(const k of ['ps','audio','img','subs','music','thumb'])try{await S.idbDel?S.idbDel('media',`pod:${id}:${k}`):idbP(`pod:${id}:${k}`,null)}catch(e){}
 PJ.list=PJ.list.filter(x=>x.id!==id);await idbP('pod:list',PJ.list);if(id===PJ.cur){if(PJ.list.length)await loadProject(PJ.list[0].id);else await newProject()}}
const fmtD=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
function projMenu(){save();const rows=PJ.list.slice(0,40).map(p=>`<div class="kk-pj${p.id===PJ.cur?' on':''}"><div class="kk-pjt"><b>${esc(p.title||'Podcast tanpa judul')}</b><small>${p.dur?S.fmtT(p.dur)+' · ':''}${esc(fmtD(p.at))}</small></div><div class="btns">${p.id===PJ.cur?'<span class="badge ok">Sedang dibuka</span>':`<button type="button" class="btn sm primary" data-ppo="${p.id}">Buka</button><button type="button" class="btn sm ghost" data-ppd="${p.id}">Hapus</button>`}</div></div>`).join('');
 S.modal('Proyek podcast',`<div class="btns"><button type="button" class="btn primary" data-ppn>+ Proyek podcast baru</button></div><p class="hint">Tiap episode tersimpan otomatis bersama audio, cover, musik, subtitle, dan pengaturannya. Proyek baru memakai tampilan dan channel yang sama.</p><h4 style="margin:14px 0 6px">Proyek terbaru</h4><div class="kk-pjs">${rows}</div>`,[{label:'Tutup',ghost:true}]);
 $('#mBody').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-ppn')){S.closeModal();await newProject();return}
  if(b.dataset.ppo){b.disabled=true;b.textContent='Membuka…';await loadProject(b.dataset.ppo);S.closeModal();toast('Proyek dibuka.');return}
  if(b.dataset.ppd){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Yakin hapus?';return}await delProject(b.dataset.ppd);b.closest('.kk-pj').remove();toast('Proyek dihapus.')}}}
function hdr(){const t=$('#pdPTitle');if(t&&document.activeElement!==t)t.value=PS.title||'';}

/* ---------- panels ---------- */
const info=(id,t)=>{const e=$('#'+id);if(e)e.textContent=t||''};
const seg=(k,items)=>`<div class="seg pd-seg" data-pdseg="${k}">${items.map(([v,l])=>`<button type="button" data-pdv="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
const COLS=['#FFD23F','#ffffff','#22d3ee','#a3e635','#f472b6','#E8452C','#d4af37','#111111'];
const sw=(k,cols)=>`<div class="pd-sw" data-pdcol="${k}">${cols.map(c=>`<button type="button" data-pdc="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-pdpick="${k}" aria-label="Warna lain"></div>`;
const PANELS={
 file:`<div class="card"><h3>Audio podcast</h3><p class="hint">MP3, M4A, atau WAV. Audio diproses di perangkat ini dan tidak diunggah ke mana pun.</p>
  <div class="kk-drop" id="pdDrop">Tarik file audio ke sini, atau <label class="lnk">pilih file<input type="file" accept="audio/*,.mp3,.m4a,.wav" id="pdAudF" hidden></label></div><p class="hint" id="pdAInfo">Belum ada audio.</p></div>
  <div class="card" id="pdRangeC"><h3>Bagian yang dijadikan video</h3><p class="hint">Bawaan: seluruh episode untuk video YouTube. Pilih sebagian kalau hanya ingin cuplikan.</p>
  <div class="row2"><label>Mulai (menit:detik)<input id="pdStart" placeholder="0:00" inputmode="numeric"></label><label>Durasi<select id="pdLen"><option value="0">Seluruh episode</option><option value="60">1 menit</option><option value="180">3 menit</option><option value="600">10 menit</option><option value="1200">20 menit</option></select></label></div>
  <p class="hint" id="pdRInfo2"></p></div>
  <div class="card"><h3>Rapikan audio</h3><label class="kk-check"><input type="checkbox" id="pdNormC"><span>Ratakan volume (sekitar −16 LUFS, standar podcast) dan cegah suara pecah</span></label>
  <h4 class="kk-h">Musik latar (opsional)</h4><div class="btns"><label class="btn">Pilih musik<input type="file" accept="audio/*" id="pdMusF" hidden></label><button class="btn ghost" type="button" id="pdMusDel">Hapus musik</button></div><p class="hint" id="pdMusInfo"></p>
  <label>Volume musik<div class="rng"><input type="range" id="pdMusVol" min="0" max="0.4" step="0.01"></div></label>
  <label class="kk-check"><input type="checkbox" id="pdDuckC"><span>Kecilkan musik otomatis saat ada suara</span></label></div>`,
 tpl:`<div class="card"><div class="ch"><h3>Template</h3><span class="badge mute">16:9 YouTube</span></div><div class="pd-tpls" id="pdTpls"></div>
  <div class="btns"><button class="btn" type="button" id="pdVar">Acak variasi</button></div>
  <label>Minta AI membuat template (opsional: suasana)<input id="pdMood" placeholder="mis. hangat dan klasik, cocok untuk buku sejarah"></label>
  <div class="btns"><button class="btn primary" type="button" id="pdAiTpl">Buat template dengan AI</button><button class="btn primary" type="button" id="pdAiFree">Tema bebas dari AI</button></div>
  <p class="hint">Template AI memilih dari tata letak yang ada. Tema bebas membiarkan AI merancang latar, dekorasi, dan posisi semua elemen sendiri.</p><p class="hint" id="pdTplInfo"></p></div>
  <div class="card"><h3>Tata letak</h3>${seg('layout',LAYOUTS)}<label>Hiasan latar${seg('deco',DECOS)}</label></div>`,
 teks:`<div class="card"><h3>Judul dan subjudul</h3>
  <label>Label kecil (opsional)<input id="pdLabel" maxlength="40" placeholder="mis. EPISODE 12 · BEDAH BUKU"></label>
  <label>Judul<input id="pdTitle" maxlength="100" placeholder="Judul episode"></label>
  <label>Subjudul<textarea id="pdSub" rows="2" maxlength="160" placeholder="mis. bersama tamu, atau satu kalimat ringkasan"></textarea></label>
  <label>Huruf judul<select id="pdFont">${FONTS.map(f=>`<option value="${f}">${f}</option>`).join('')}</select></label>
  <label>Warna teks${sw('tcol',['#ffffff','#111111','#fff7ed','#1f2937'])}</label><label>Warna aksen${sw('acc',COLS)}</label></div>
  <div class="card"><h3>Sumber buku</h3><p class="hint">Ditampilkan terus sepanjang video, dan ikut di thumbnail serta deskripsi YouTube.</p>
  <label>Judul buku<input id="pdSrc" maxlength="120" placeholder="mis. Bumi Manusia"></label><label>Penulis (opsional)<input id="pdAuthor" maxlength="80" placeholder="mis. Pramoedya Ananta Toer"></label>
  <label class="kk-check"><input type="checkbox" id="pdSrcC"><span>Tampilkan sumber di video</span></label>
  <div class="btns"><button class="btn" type="button" id="pdFindGo">Cari cover buku ini</button></div></div>`,
 gel:`<div class="card"><h3>Gelombang suara</h3><p class="hint">Bergerak mengikuti suara podcast.</p>${seg('style',STYLES)}
  <label>Warna${sw('wcol',COLS)}</label>
  <div class="row2"><label>Ukuran<div class="rng"><input type="range" id="pdWSize" min="0.5" max="1.6" step="0.05"></div></label><label>Kepekaan<div class="rng"><input type="range" id="pdSens" min="0.5" max="2" step="0.05"></div></label></div>
  <label class="kk-check"><input type="checkbox" id="pdProgC"><span>Bilah progres</span></label><label class="kk-check"><input type="checkbox" id="pdTimeC"><span>Tampilkan waktu</span></label></div>`,
 latar:`<div class="card"><h3>Cari cover buku</h3><p class="hint">Cari dari Open Library dan Google Books, lalu ketuk cover untuk dipakai di video dan thumbnail.</p>
  <div class="pd-find"><input id="pdFindQ" placeholder="Judul buku, bisa ditambah penulis"><button class="btn primary" type="button" id="pdFind">Cari</button></div>
  <p class="hint" id="pdFindInfo"></p><div class="pd-covers" id="pdCovers"></div></div>
  <div class="card"><h3>Cover podcast atau buku</h3>
  <label class="file">Gambar cover (opsional)<input type="file" accept="image/*" id="pdImgF"></label><p class="hint" id="pdImgInfo"></p>
  <label>Bentuk cover${seg('shape',[['kotak','Kotak'],['bulat','Bulat'],['buku','Buku']])}</label>
  <label class="kk-check"><input type="checkbox" id="pdCoverC"><span>Tampilkan cover</span></label>
  <label class="kk-check"><input type="checkbox" id="pdBgImgC"><span>Pakai cover sebagai latar</span></label><label class="kk-check"><input type="checkbox" id="pdBlurC"><span>Latar diburamkan</span></label></div>
  <div class="card"><h3>Warna latar</h3><div class="row2"><label>Warna 1<input type="color" id="pdBg1"></label><label>Warna 2<input type="color" id="pdBg2"></label></div></div>`,
 srt:`<div class="card"><h3>Subtitle bahasa Indonesia</h3><p class="hint">Unggah file SRT atau VTT, atau biarkan Gemini membuat transkrip dari audio (versi lokal).</p>
  <div class="btns"><label class="btn">Unggah SRT<input type="file" accept=".srt,.vtt,.txt" id="pdSrtF" hidden></label><button class="btn primary" type="button" id="pdTr">Transkrip otomatis dengan Gemini</button></div>
  <p class="hint" id="pdSrtInfo"></p><label>Isi subtitle (bisa disunting)<textarea id="pdSrtTxt" rows="8" spellcheck="false" class="pd-mono" placeholder="1
00:00:01,000 --> 00:00:03,500
Halo, selamat datang…"></textarea></label>
  <div class="btns"><button class="btn" type="button" id="pdSrtApply">Terapkan perubahan</button><button class="btn" type="button" data-pdsrtdl="id">Unduh SRT</button><button class="btn ghost" type="button" id="pdSrtClear">Hapus subtitle</button></div></div>
  <div class="card"><h3>Tampil di video</h3><label class="kk-check"><input type="checkbox" id="pdSubC"><span>Tampilkan subtitle di video</span></label>
  <label>Bahasa yang tampil<div class="seg pd-seg" data-pdseg="subShow" id="pdSubShow"></div></label>
  <label>Posisi${seg('subPos',[['bawah','Bawah'],['tengah','Tengah']])}</label><label>Ukuran<div class="rng"><input type="range" id="pdSubSize" min="0.7" max="1.5" step="0.05"></div></label></div>`,
 bahasa:`<div class="card"><h3>Terjemahan untuk penonton luar negeri</h3><p class="hint">Subtitle diterjemahkan AI lalu diunggah ke YouTube sebagai subtitle terpisah. Inggris dipilih sebagai bawaan.</p>
  <div class="pd-langs">${LANGS.map(([k,l])=>`<label class="kk-check"><input type="checkbox" data-pdlang="${k}"><span>${l}</span></label>`).join('')}</div>
  <div class="btns"><button class="btn primary" type="button" id="pdTrans">Terjemahkan subtitle</button></div><p class="hint" id="pdTransInfo"></p><div class="btns" id="pdTrDl"></div></div>`,
 thumb:`<div class="card"><h3>Thumbnail YouTube</h3><p class="hint">Teks besar dibuat oleh app, jadi selalu tajam. Cover dan sumber buku ikut tampil.</p>
  <canvas id="pdThCv" width="1280" height="720" style="width:100%;border-radius:12px;display:block;background:#000"></canvas>
  <label>Gaya${seg('thstyle',THS)}</label>
  <label>Teks thumbnail<input id="pdHook" maxlength="60" placeholder="2–5 kata, mis. RAHASIA DI BALIK BUKU INI"></label><div class="chips" id="pdHooks"></div>
  <div class="btns"><button class="btn" type="button" id="pdHookAI">Tulis teks dengan AI</button><button class="btn primary" type="button" id="pdThDl">Unduh thumbnail</button></div><p class="hint" id="pdThInfo"></p></div>
 <div class="card"><h3>Thumbnail buatan sendiri</h3><p class="hint">Sudah punya thumbnail jadi (dari Canva, AI, atau tab lain)? Pasang sekali di sini. Gambar ini langsung dipakai untuk pratinjau, unduhan, dan unggahan YouTube, jadi tidak perlu diunggah ulang di YouTube Studio.</p>
  <div class="btns"><label class="btn">Pakai thumbnail sendiri<input type="file" accept="image/*" id="pdThF" hidden></label><button class="btn" type="button" id="pdThFromKK">Ambil dari Buat video</button><button class="btn ghost" type="button" id="pdThAuto" hidden>Kembali ke desain otomatis</button></div><p class="hint" id="pdThOwnInfo"></p></div>`,
 render:`<div class="card" data-ownjob><h3>Render video YouTube</h3><p class="hint">Rasio 16:9 untuk video YouTube biasa.</p>
  <label>Resolusi${seg('res',[['1080','1080p (1920×1080)'],['720','720p (lebih cepat, file kecil)']])}</label>
  <label class="kk-check"><input type="checkbox" id="pdEndC"><span>Layar akhir: tambahan detik di akhir untuk elemen layar akhir YouTube (video berikutnya, subscribe)</span></label>
  <label>Durasi layar akhir${seg('endDur',[['10','10 detik'],['15','15 detik'],['20','20 detik']])}</label><div class="btns"><button class="btn ghost" type="button" id="pdEndPrev">Lihat layar akhir</button></div>
  <p class="hint" id="pdRSum"></p>
  <div class="btns"><button class="btn primary" type="button" id="pdGo">Render MP4</button><button class="btn ghost" type="button" id="pdStop" hidden>Batal</button></div>
  <div class="prog"><i id="pdProg"></i></div><p class="hint" id="pdRInfo"></p><div id="pdResult"></div></div>`,
 tulis:`<div class="card"><h3>Judul</h3><p class="hint">AI menulis beberapa judul, lalu tiap judul dinilai dengan aturan judul YouTube: panjang, angka konkret, kata samar, huruf besar, dan tumpang tindih dengan teks thumbnail.</p>
  <div id="pdTCheck"></div><div class="btns"><button class="btn primary" type="button" id="pdTitles">Buat pilihan judul</button></div><p class="hint" id="pdTInfo"></p><div id="pdTList" class="pd-tlist"></div></div>
  <div class="card"><h3>Bab (chapters)</h3><p class="hint">Pergantian topik dicari dari subtitle, lalu AI memberi nama tiap bab. YouTube menampilkan bab dari baris waktu di deskripsi.</p>
  <div class="btns"><button class="btn primary" type="button" id="pdChap">Buat bab dari subtitle</button></div><textarea id="pdChapTxt" rows="6" class="pd-mono" placeholder="00:00 Pembuka"></textarea>
  <label class="kk-check"><input type="checkbox" id="pdChapC"><span>Masukkan bab ke deskripsi saat diunggah</span></label><p class="hint" id="pdChapInfo"></p></div>
  <div class="card"><h3>Deskripsi, tag, dan terjemahan</h3><p class="hint">Ditulis dari isi podcast (subtitle), sumber buku, dan bab, lengkap dengan terjemahan untuk bahasa yang dipilih. Hasilnya bisa disunting di Unggah YouTube.</p>
  <div class="btns"><button class="btn primary" type="button" id="pdYtAI2">Tulis deskripsi SEO</button><button class="btn" type="button" data-go="pdrender/yt">Lihat hasilnya</button></div><p class="hint" id="pdDescInfo"></p></div>
  <div class="card"><h3>Komentar tersemat</h3><p class="hint">Komentar pertama untuk disematkan di bawah video. YouTube tidak mengizinkan app menyematkan otomatis: salin, kirim sebagai komentar, lalu sematkan.</p>
  <textarea id="pdPinTxt" rows="4"></textarea><div class="btns"><button class="btn" type="button" id="pdPin">Tulis dengan AI</button><button class="btn" type="button" id="pdPinCopy">Salin</button></div><p class="hint" id="pdPinInfo"></p></div>
  <div class="card"><h3>Kalimat pembuka</h3><p class="hint">30 detik pertama menentukan penonton bertahan. Dinilai dari subtitle.</p><div id="pdHook"></div></div>`,
 yt:`<div class="card"><h3>Channel tujuan</h3><p class="hint">Semua video podcast diunggah ke channel ini, terpisah dari akun YouTube di Buat video.</p>
  <label>Handle channel<input id="pdYtHandle" placeholder="@namachannel"></label><p class="hint" id="pdYtState"></p>
  <div class="btns"><button class="btn primary" type="button" id="pdYtConn">Hubungkan channel</button><button class="btn" type="button" id="pdYtCheck">Periksa</button></div></div>
  <div class="card"><h3>Unggah ke YouTube</h3>
  <label>Judul<input id="pdYtTitle" maxlength="100"></label><label>Deskripsi<textarea id="pdYtDesc" rows="7" maxlength="5000"></textarea></label><label>Tag (pisahkan dengan koma)<input id="pdYtTags"></label>
  <div class="row2"><label>Visibilitas<select id="pdYtPriv"><option value="private">Privat (cek dulu)</option><option value="unlisted">Tidak publik</option><option value="public">Publik</option></select></label>
  <label>Kategori<select id="pdYtCat"><option value="22">Orang & Blog</option><option value="27">Pendidikan</option><option value="24">Hiburan</option><option value="25">Berita & Politik</option></select></label></div>
  <div class="row2"><label>Jadwal tayang (opsional)<input type="datetime-local" id="pdYtWhen"></label><label>ID playlist (opsional)<input id="pdYtPl" placeholder="PL…"></label></div>
  <p class="hint">Dengan jadwal, video diunggah privat lalu tayang otomatis pada waktu itu. ID playlist ada di alamat playlist (list=PL…).</p>
  <p class="hint" id="pdYtLangs"></p><div id="pdYtLoc"></div>
  <div class="btns"><button class="btn" type="button" id="pdYtAI">Tulis dengan AI (semua bahasa)</button><button class="btn primary" type="button" id="pdYtGo">Unggah ke YouTube</button></div>
  <p class="hint" id="pdYtThumb"></p><div class="prog"><i id="pdYtProg"></i></div><p class="hint" id="pdYtInfo"></p><div id="pdYtDone" class="btns"></div></div>`};

function fill(){const r=rng();
 const set=(id,v)=>{const e=$('#'+id);if(e&&document.activeElement!==e)e.value=v??''};
 set('pdLabel',PS.label);set('pdTitle',PS.title);set('pdSub',PS.sub);set('pdSrc',PS.src);set('pdAuthor',PS.author);set('pdFont',PS.font);set('pdWSize',PS.wsize);set('pdSens',PS.sens);set('pdLen',String(+PS.len||0));set('pdStart',S.fmtT(+PS.start||0));
 set('pdBg1',PS.bg[0]);{const f=$('#pdFindQ');if(f&&!f.value&&PS.src)f.value=[PS.src,PS.author].filter(Boolean).join(' ')}set('pdBg2',PS.bg[1]);set('pdHook',PS.th.hook);set('pdYtTitle',PS.yt.title||PS.title);set('pdYtDesc',PS.yt.desc);set('pdYtTags',PS.yt.tags);set('pdYtPriv',PS.yt.privacy);set('pdYtCat',PS.yt.cat);
 const ck=(id,v)=>{const e=$('#'+id);if(e)e.checked=!!v};ck('pdProgC',PS.prog);ck('pdTimeC',PS.time);ck('pdCoverC',PS.cover);ck('pdBgImgC',PS.bgImg);ck('pdBlurC',PS.blur);ck('pdSrcC',PS.srcShow);
 const val=k=>k==='thstyle'?PS.th.style:k==='endDur'?String(+PS.endDur||20):PS[k];
 $$('[data-pdseg]').forEach(g=>g.querySelectorAll('[data-pdv]').forEach(b=>b.classList.toggle('on',String(val(g.dataset.pdseg))===b.dataset.pdv)));
 $$('[data-pdcol]').forEach(g=>g.querySelectorAll('[data-pdc]').forEach(b=>b.classList.toggle('on',b.dataset.pdc.toLowerCase()===String(PS[g.dataset.pdcol]).toLowerCase())));
 $$('[data-pdtpl]').forEach(b=>b.classList.toggle('on',b.dataset.pdtpl===PS.tpl));
 set('pdYtHandle',PS.yt.handle);set('pdMusVol',PS.musicVol);set('pdChapTxt',PS.chapters);set('pdPinTxt',PS.pinned);set('pdYtWhen',PS.yt.when);set('pdYtPl',PS.yt.playlist);
 ck('pdNormC',PS.norm);ck('pdDuckC',PS.duck);ck('pdEndC',PS.endOn);ck('pdChapC',PS.chapOn);info('pdMusInfo',A.music?`${A.musicName||'Musik'} · ${S.fmtT(A.music.duration)}, diulang sepanjang video.`:'Tanpa musik latar.');{const md=$('#pdMusDel');if(md)md.hidden=!A.music}
 renderTitles();hookUI();hdr();ck('pdSubC',PS.subOn);set('pdSubSize',PS.subSize);
 {const ta=$('#pdSrtTxt');if(ta&&document.activeElement!==ta)ta.value=SUBS.id.length?SUBS.id.map((c,i)=>`${i+1}\n${fmtSrtT(c.s)} --> ${fmtSrtT(c.e)}\n${c.t}\n`).join('\n'):'';}
 $$('[data-pdlang]').forEach(x=>x.checked=(PS.langs||[]).includes(x.dataset.pdlang));
 {const ss=$('#pdSubShow');if(ss){const opts=[['id','Indonesia'],...(PS.langs||[]).filter(l=>SUBS.tr[l]).map(l=>[l,LNAME[l]]),...(SUBS.tr[(PS.langs||[])[0]]?[['both','Indonesia + '+LNAME[PS.langs[0]]]]:[])];ss.innerHTML=opts.map(([v,l])=>`<button type="button" data-pdv="${v}" class="${PS.subShow===v?'on':''}">${l}</button>`).join('')}}
 {const dl=$('#pdTrDl');if(dl)dl.innerHTML=(PS.langs||[]).filter(l=>SUBS.tr[l]).map(l=>`<button class="btn sm" type="button" data-pdsrtdl="${l}">Unduh SRT ${LNAME[l]}</button>`).join('')}
 info('pdSrtInfo',$('#pdSrtInfo')&&$('#pdSrtInfo').textContent||(SUBS.id.length?`${SUBS.id.length} baris subtitle.`:'Belum ada subtitle.'));
 fillLoc();
 const hk=$('#pdHooks');if(hk)hk.innerHTML=(PS.th.hooks||[]).map((h,i)=>`<button type="button" class="chip${h===PS.th.hook?' on':''}" data-pdhook="${i}">${esc(h)}</button>`).join('');
 info('pdImgInfo',A.img?'Cover terpasang.':'Tanpa cover: tampilan memakai teks dan gelombang saja.');
 const rc=$('#pdRangeC');if(rc)rc.hidden=!A.buf;info('pdRInfo2',A.buf?`Dipakai ${S.fmtT(r.s)}–${S.fmtT(r.e)} (${S.fmtT(r.len)}) dari ${S.fmtT(r.D)}.`:'');
 const k=PS.res==='720'?2/3:1,mb=Math.round(r.len*(PS.res==='720'?(r.len>600?1.36:2.16):(r.len>600?2.16:3.66))/8);
 info('pdRSum',A.buf?`${Math.round(W0*k)}×${Math.round(H0*k)}, ${S.fmtT(r.len)}${PS.endOn?` + layar akhir ${+PS.endDur||20} dtk`:''}, file sekitar ${mb} MB. Render cepat di Chrome sekitar ${Math.max(1,Math.round(r.len/(PS.res==='720'?4:2.5)/60))} menit; biarkan tab ini tetap terbuka.`:'Unggah audio dulu di langkah Audio.')}
function fillLoc(){const box=$('#pdYtLoc');if(!box)return;const langs=(PS.langs||[]).filter(l=>LNAME[l]);
 info('pdYtLangs',`Bahasa video: Indonesia. Terjemahan judul dan deskripsi: ${langs.map(l=>LNAME[l]).join(', ')||'-'}. Subtitle yang ikut diunggah: ${['Indonesia',...langs.filter(l=>SUBS.tr[l]).map(l=>LNAME[l])].filter((x,i)=>i||SUBS.id.length).join(', ')||'belum ada (buat di langkah Subtitle)'}.`);
 if(box.querySelector(':focus'))return;box.innerHTML=langs.map(l=>{const v=PS.yt.loc[l]||{};return `<details${v.title?'':' open'}><summary>Judul &amp; deskripsi ${LNAME[l]}</summary><label>Judul (${l})<input data-pdloc="${l}:title" value="${esc(v.title||'')}" maxlength="100"></label><label>Deskripsi (${l})<textarea data-pdloc="${l}:desc" rows="4">${esc(v.desc||'')}</textarea></label></details>`}).join('')}
function parseT(v){const p=String(v).trim().split(':').map(Number);if(p.some(isNaN))return 0;return p.reduce((a,x)=>a*60+x,0)}

/* ---------- mount ---------- */
function mount(){const panel=document.getElementById('panel');if(!panel||$('#sec-pdaudio'))return;
 document.head.insertAdjacentHTML('beforeend',`<style>
 .app.mode-pod .create-only{display:none!important}.app:not(.mode-pod) .pod-only{display:none!important}.app.mode-pod #undoBtn,.app.mode-pod #redoBtn{visibility:hidden}
 .pdstage{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;width:100%}
 #pdBox{flex:1;min-height:0;display:grid;place-items:center;width:100%}
 #pdScreen{position:relative;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 40px 80px -30px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.06),0 0 0 6px light-dark(#d6d5cf,#1d1e22)}
 #pdCv{position:absolute;inset:0;width:100%;height:100%;display:block}
 #pdEmpty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;text-align:center;padding:20px;background:rgba(0,0,0,.35)}
 .pd-seg{flex-wrap:wrap}.pd-seg button{flex:1 1 auto}
 .pd-tpls{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
 .pd-tpl{display:flex;flex-direction:column;gap:5px;padding:5px;border:2px solid var(--line);border-radius:12px;background:var(--panel);cursor:pointer;font-size:12px;font-weight:600;text-align:left}
 .pd-tpl.on{border-color:var(--acc,#E8452C)}.pd-tpl canvas{width:100%;aspect-ratio:16/9;border-radius:8px;display:block}
 .pd-mono{font-family:ui-monospace,Menlo,monospace;font-size:12px}.pd-tlist{display:flex;flex-direction:column;gap:6px}.pd-trow{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px}.pd-trow small{display:block;color:var(--mute);font-size:11.5px;margin-top:2px}
 #pdPTitle{max-width:260px}.pd-langs{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:2px 10px}
 .pd-find{display:flex;gap:8px}.pd-find input{flex:1}
 .pd-covers{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
 .pd-cov{display:flex;flex-direction:column;gap:4px;padding:4px;border:2px solid var(--line);border-radius:10px;background:var(--panel);cursor:pointer;text-align:left;font-size:11px;line-height:1.3}
 .pd-cov img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:6px;background:var(--soft2);display:block}.pd-cov b{font-size:11.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.pd-cov small{color:var(--mute)}.pd-cov.on{border-color:var(--acc,#E8452C)}
 .pd-sw{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px}.pd-sw button{width:30px;height:30px;border-radius:50%;border:2px solid var(--line);padding:0;cursor:pointer}.pd-sw button.on{outline:3px solid var(--acc,#E8452C);outline-offset:2px}.pd-sw input[type=color]{width:34px;height:30px;border:0;background:none;padding:0}
 </style>`);
 const stage=$('#xscreenbox');stage.insertAdjacentHTML('beforebegin',`<div class="pdstage pod-only" id="pdStage"><div id="pdBox"><div id="pdScreen"><canvas id="pdCv" width="960" height="540"></canvas><div id="pdEmpty"><b>Podcast jadi video YouTube</b><span>Unggah MP3 di langkah Audio, pilih template, tulis judul dan sumber buku, lalu render.</span></div></div></div>
  <div class="transport"><button class="play" id="pdPlay" aria-label="Putar pratinjau"><svg id="pdPlayIco" viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></button><div class="tl"><input type="range" id="pdScrub" min="0" max="1000" value="0" aria-label="Posisi pratinjau"></div><span class="time" id="pdTime">0:00 / 0:00</span></div></div>`);
 $('#modes').insertAdjacentHTML('beforeend','<button data-mode="pod" role="tab">Podcast</button>');
 {const bar=document.querySelector('header.bar'),xt=$('#xvTitle');if(bar){const html='<input class="ptitle pod-only" id="pdPTitle" type="text" placeholder="Podcast tanpa judul" aria-label="Judul podcast"><button class="ibtn pod-only" id="pdProj" type="button" title="Proyek podcast: terbaru dan baru" aria-label="Proyek podcast"><svg class="i" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></button>';if(xt)xt.insertAdjacentHTML('afterend',html);else bar.insertAdjacentHTML('beforeend',html)}
  $('#pdProj').addEventListener('click',projMenu);$('#pdPTitle').addEventListener('input',e=>{PS.title=e.target.value;PS.titleAuto=!e.target.value.trim();save();draw();const t=$('#pdTitle');if(t)t.value=PS.title})}
 Object.entries(SEC).forEach(([k,s])=>{panel.insertAdjacentHTML('beforeend',`<div class="sec" id="sec-${k}">${s.subs.map(([sub])=>`<div class="sub" data-sub="${sub}">${PANELS[sub]}</div>`).join('')}</div>`)});
 const secs=Object.keys(SEC).map(k=>'#sec-'+k).join(',');const inPod=el=>el.closest&&el.closest(secs);
 const changed=()=>{save();fill();draw();thumbPrev()};
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!inPod(b))return;
  const g=b.closest('[data-pdseg]');if(g&&b.dataset.pdv!=null){const k=g.dataset.pdseg;if(k==='layout'&&b.dataset.pdv==='bebas'&&!PS.free){toast('Buat dulu dengan tombol Tema bebas dari AI.');return}if(k==='thstyle')PS.th.style=b.dataset.pdv;else{PS[k]=b.dataset.pdv;if(k==='layout'||k==='style'||k==='deco')PS.tpl='custom';if(k==='layout'&&b.dataset.pdv==='buku')PS.shape='buku'}changed();return}
  const cg=b.closest('[data-pdcol]');if(cg&&b.dataset.pdc){PS[cg.dataset.pdcol]=b.dataset.pdc;changed();return}
  if(b.dataset.pdtpl){const t=TPLS.find(x=>x.id===b.dataset.pdtpl);if(t)applyTpl(t);return}
  if(b.dataset.pdhook!=null){PS.th.hook=PS.th.hooks[+b.dataset.pdhook]||'';changed();return}
  const id=b.id;if(id==='pdGo')render();else if(id==='pdStop')RCANCEL=true;else if(id==='pdDl'&&RB)S.saveFile(`podcast-${S.slugify(PS.title||'video')}.${RBext}`,RB);
  else if(id==='pdTitles')titlesAI();else if(b.dataset.pdtitle){PS.yt.title=b.dataset.pdtitle;PS.yt.titleAuto=false;save();fill();toast('Judul dipakai untuk YouTube.')}
  else if(id==='pdChap')chaptersAI();else if(id==='pdYtAI2'){ytAI().then(()=>info('pdDescInfo',($('#pdYtInfo')||{}).textContent||'Selesai.'))}else if(id==='pdPin')pinnedAI();else if(id==='pdPinCopy'){S.copyText(PS.pinned||'');toast('Komentar disalin.')}
  else if(id==='pdEndPrev'){const cv=$('#pdCv');if(cv){stop();const c=cv.getContext('2d');c.save();c.scale(cv.width/W0,cv.height/H0);paintEnd(c,1);c.restore();toast('Pratinjau layar akhir. Geser pratinjau untuk kembali.')}}
  else if(id==='pdMusDel'){A.music=null;idbP(pk('music'),null);PS.mname='';save();fill();toast('Musik latar dihapus.')}
  else if(id==='pdTr')transcribe();else if(id==='pdTrans')translateSubs();else if(id==='pdSrtApply'){SUBS.id=parseSrt(($('#pdSrtTxt')||{}).value||'');SUBS.tr={};saveSubs();fill();draw();info('pdSrtInfo',`${SUBS.id.length} baris subtitle diterapkan. Terjemahan lama dihapus; terjemahkan ulang di tab Terjemahan.`)}
  else if(id==='pdSrtClear'){SUBS={id:[],tr:{}};saveSubs();fill();draw();info('pdSrtInfo','Subtitle dihapus.')}
  else if(b.dataset.pdsrtdl){const lg=b.dataset.pdsrtdl,list=lg==='id'?SUBS.id:(SUBS.tr[lg]||[]);if(!list.length){toast('Belum ada subtitle.');return}S.saveFile(`subtitle-${S.slugify(PS.title||'podcast')}.${lg}.srt`,new Blob([toSrt(list)],{type:'application/x-subrip'}))}
  else if(id==='pdYtConn'){if(IN_ART){toast('Hubungkan channel dari versi lokal.');return}const w=window.open(BASE+'/social/youtube/auth?profile='+encodeURIComponent(ytProf()),'_blank');if(!w){toast('Jendela login diblokir. Izinkan pop-up untuk halaman ini.');return}info('pdYtState',`Di jendela Google: pilih akun, lalu pilih channel ${PS.yt.handle||'channel YouTube kamu'}. Menunggu…`);let n=0;const iv=setInterval(async()=>{n++;await ytState();if((YT&&YT.connected)||n>60)clearInterval(iv)},3000)}
  else if(id==='pdYtCheck')ytState(true);else if(id==='pdCapRetry')capRetry(b.dataset.vid);
  else if(id==='pdFind')findCovers(($('#pdFindQ')||{}).value);else if(id==='pdFindGo'){const q=[PS.src,PS.author].filter(x=>String(x||'').trim()).join(' ');S.go('pdtampil','latar');setTimeout(()=>{const f=$('#pdFindQ');if(f)f.value=q;findCovers(q)},50)}else if(b.dataset.pdcov!=null)pickCover(+b.dataset.pdcov);
  else if(id==='pdVar')variant();else if(id==='pdAiTpl')aiTpl();else if(id==='pdAiFree')aiFree();else if(id==='pdHookAI')aiHooks();else if(id==='pdYtAI')ytAI();else if(id==='pdYtGo')ytUpload();
  else if(id==='pdThAuto'){PS.thOwn=false;THB=null;save();thumbPrev();thOwnUI();ytThumbNote()}else if(id==='pdThFromKK')thumbFromKK();else if(id==='pdThDl')thumbBlob().then(bl=>S.saveFile(`thumbnail-${S.slugify(PS.title||'podcast')}.jpg`,bl))});
 panel.addEventListener('input',e=>{const el=e.target;if(!inPod(el))return;const map={pdLabel:'label',pdTitle:'title',pdSub:'sub',pdSrc:'src',pdAuthor:'author',pdWSize:'wsize',pdSens:'sens'};
  if(el.id==='pdSubSize'){PS.subSize=+el.value;save();draw();return}
  if(el.id==='pdMusVol'){PS.musicVol=+el.value;save();return}if(el.id==='pdChapTxt'){PS.chapters=el.value;save();return}if(el.id==='pdPinTxt'){PS.pinned=el.value;save();return}
  if(map[el.id]){PS[map[el.id]]=el.type==='range'?+el.value:el.value;if(el.id==='pdTitle')PS.titleAuto=!el.value.trim();if(el.id==='pdSrc'){titleFromSrc();const t=$('#pdTitle');if(t&&document.activeElement!==t)t.value=PS.title}save();draw();clearTimeout(mount.t);mount.t=setTimeout(thumbPrev,300);return}
  if(el.id==='pdHook'){PS.th.hook=el.value;save();clearTimeout(mount.t);mount.t=setTimeout(thumbPrev,200);return}
  const ym={pdYtTitle:'title',pdYtDesc:'desc',pdYtTags:'tags',pdYtHandle:'handle'};if(ym[el.id]){PS.yt[ym[el.id]]=el.value;if(el.id==='pdYtTitle')PS.yt.titleAuto=false;save();return}
  if(el.dataset.pdloc){const [lg,f]=el.dataset.pdloc.split(':');PS.yt.loc[lg]=PS.yt.loc[lg]||{};PS.yt.loc[lg][f]=el.value;save();return}
  if(el.id==='pdBg1'||el.id==='pdBg2'){PS.bg=[$('#pdBg1').value,$('#pdBg2').value];PS.bgImg=false;PS.tpl='custom';save();draw();return}
  if(el.dataset.pdpick){PS[el.dataset.pdpick]=el.value;save();fill();draw()}});
 panel.addEventListener('change',async e=>{const el=e.target;if(!inPod(el))return;
  if(el.id==='pdAudF'&&el.files[0]){stop();await useAudio(el.files[0]);return}if(el.id==='pdThF'&&el.files[0]){await useOwnThumb(el.files[0]);el.value='';return}if(el.id==='pdImgF'&&el.files[0]){await useImg(el.files[0]);return}
  if(el.id==='pdFont'){PS.font=el.value;PS.tpl='custom';try{await document.fonts.load(`800 40px "${PS.font}"`)}catch(x){}changed();return}
  if(el.id==='pdLen'){PS.len=+el.value;save();fill();seekTo(rng().s);return}if(el.id==='pdStart'){PS.start=parseT(el.value);save();fill();seekTo(rng().s);return}
  if(el.id==='pdYtPriv'){PS.yt.privacy=el.value;save();return}
  if(el.id==='pdMusF'&&el.files[0]){await useMusic(el.files[0]);return}if(el.id==='pdYtWhen'){PS.yt.when=el.value;save();return}if(el.id==='pdYtPl'){PS.yt.playlist=el.value.trim();save();return}
  {const c2={pdNormC:'norm',pdDuckC:'duck',pdEndC:'endOn',pdChapC:'chapOn'};if(c2[el.id]){PS[c2[el.id]]=el.checked;save();fill();return}}
  if(el.id==='pdSrtF'&&el.files[0]){const list=parseSrt(await el.files[0].text());if(!list.length){info('pdSrtInfo','File subtitle tidak terbaca. Pakai format SRT atau VTT.');return}SUBS={id:list,tr:{}};await saveSubs();fill();draw();info('pdSrtInfo',`${list.length} baris subtitle dari ${el.files[0].name}. Waktunya dihitung dari awal file audio.`);return}
  if(el.dataset.pdlang){const k=el.dataset.pdlang;PS.langs=[...new Set([...(PS.langs||[]).filter(x=>x!==k),...(el.checked?[k]:[])])];save();fill();return}
  if(el.id==='pdSubC'){PS.subOn=el.checked;save();draw();return}if(el.id==='pdYtCat'){PS.yt.cat=el.value;save();return}
  const cks={pdProgC:'prog',pdTimeC:'time',pdCoverC:'cover',pdBgImgC:'bgImg',pdBlurC:'blur',pdSrcC:'srcShow'};if(cks[el.id]){PS[cks[el.id]]=el.checked;changed()}});
 const drop=$('#pdDrop');['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('ov')}));['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,()=>drop.classList.remove('ov')));
 drop.addEventListener('drop',e=>{e.preventDefault();const f=[...(e.dataTransfer.files||[])].find(x=>/^audio\//.test(x.type)||/\.(mp3|m4a|wav|aac|ogg|flac)$/i.test(x.name));if(f){stop();useAudio(f)}else toast('Tarik file audio (MP3, M4A, atau WAV).')});
 panel.addEventListener('keydown',e=>{if(e.target.id==='pdFindQ'&&e.key==='Enter'){e.preventDefault();findCovers(e.target.value)}});
 $('#pdPlay').addEventListener('click',()=>PV.src?stop():play());
 $('#pdScrub').addEventListener('input',e=>{const r=rng();seekTo(r.s+(+e.target.value/1000)*r.len)});
 addEventListener('resize',()=>{if(S.APPMODE==='pod')fitStage()});
 fill();pjInit();
 /* refresh the visual pieces when their sub-tab opens */
 new MutationObserver(()=>{if(S.APPMODE!=='pod')return;try{localStorage.setItem('studioShorts.podSec',S.NAV.sec)}catch(e){}const sub=S.NAV.sub[S.NAV.sec];if(S.NAV.sec==='pdtampil'&&sub==='tpl')tplThumbs();if(S.NAV.sec==='pdthumb'){thumbPrev();thOwnUI()}if(S.NAV.sec==='pdsrt')fill();if(S.NAV.sec==='pdrender'&&sub==='tulis'){renderTitles();hookUI()}if(S.NAV.sec==='pdrender'&&sub==='yt'){ytState();ytThumbNote();const dn=$('#pdYtDone');if(dn&&!dn.innerHTML&&PS.yt.lastVid)doneBox({})}}).observe($('#subnav'),{childList:true});
 const back=(()=>{try{return localStorage.getItem('studioShorts.podSec')||''}catch(e){return ''}})();if(back&&SEC[back]&&S.APPMODE==='pod')S.go(back)}
function openPod(){fill();requestAnimationFrame(fitStage);if(S.NAV.sec==='pdtampil')tplThumbs()}
mount();
window.__pod={newProject,loadProject,get PJ(){return PJ},get SUBS(){return SUBS},set SUBS(v){SUBS=v},mixer,paintEnd,titlesAI,chaptersAI,open:openPod,pause:stop,draw,fill,paint,render,useAudio,useImg,get PS(){return PS},A,rng,applyTpl,TPLS,thumbBlob,thumbDraw,tplThumbs,variant,ytUpload,layout}})();
