/* Studio Shorts · Explainer 3D module. Runs the doorlessai/explainer-video engine (MIT) from this folder. */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');const {IN_ART,$,$$,esc,clamp,fmtT,sleep,toast,go,aiOK,aiJSON,lFetch,b64ToBytes,decode,spkSynth,ac,yieldNow,canFast,pickVideoCodec,pickMime,LIB,LIB_MUX,loadScript,saveFile,slugify,optsHTML,EDGE_VOICES,idbPut,idbGet}=S;
/* ---------- Explainer 3D: the doorlessai/explainer-video engine (MIT) running inside the app ---------- */
const XVB=()=>new URL('ev/',location.href).href;
const XV_LAUNCH=[['macbook-3d-showcase','Laptop 3D'],['github-3d-skyline','Skyline GitHub 3D'],['cli-terminal-launch','Terminal CLI']];
const XV_BGM=[['editorial_pulse','Editorial pulse'],['minimal_pad','Minimal pad'],['cyber_grid','Cyber grid'],['docu_drone','Docu drone'],['bento_warm','Bento warm'],['finance_drive','Finance drive'],['none','Tanpa musik']];
const XV_SFX=['whoosh','pop','click','keystroke','marker','riser','sub_drop','chime','radar_ping','paper_flip','data_tick','glitch','shutter','stamp'];
const XV_LANGS=['Indonesia','Inggris','Jawa','Sunda','Melayu'];
const XVDEF=()=>({style:'',aspect:'9:16',ed:{},topic:'',lang:'Indonesia',voiceSrc:IN_ART?'speko':'edge',voice:'id-ID-ArdiNeural',rate:0,bgm:'',bgmVol:.28,sfx:true,sfxVol:1,res:'1080',fmt:'cur',repo:null,stn:'',q:'',custom:false,nTopic:'',nDur:30,nLang:'Indonesia'});
let XS=XVDEF();try{const o=JSON.parse(localStorage.getItem('studioShorts.xv')||'null');if(o)XS={...XS,...o,ed:o.ed||{}}}catch(e){}
const xsave=()=>{try{localStorage.setItem('studioShorts.xv',JSON.stringify(XS))}catch(e){}};
const XV={cat:null,byId:new Map(),guide:null,base:'',src:'',lits:[],texts:[],det:{},host:null,meta:null,clips:new Map(),plan:null,mix:null,mixSig:'',play:null,t:0,gen:0,cancel:false,busy:false,api:''};
try{XV.det=JSON.parse(localStorage.getItem('studioShorts.xvdet')||'{}')||{}}catch(e){XV.det={}}
const XV_MISS=IN_ART?'File mesin Explainer belum termuat. Muat ulang halaman ini.':'Folder "ev" tidak ditemukan. Ekstrak explainer-mesin.zip ke folder yang sama dengan studio-shorts-lokal.html, jalankan studio-bridge.py, lalu buka http://127.0.0.1:8765/.';
const XV_FILE='Halaman ini dibuka langsung sebagai file (alamatnya diawali file://). Mesin 3D hanya bisa jalan lewat server lokal: di Terminal, masuk ke folder ShortV1, jalankan python3 studio-bridge.py, lalu buka http://127.0.0.1:8765/ di Chrome.';
async function xvFetch(p,type='json'){if(location.protocol==='file:')throw new Error(XV_FILE);let r;try{r=await fetch(XVB()+p)}catch(e){throw new Error(XV_MISS)}if(!r.ok)throw new Error(r.status===404?XV_MISS+' (Server tidak menemukan '+p+'.)':'Gagal memuat file mesin ('+r.status+').');return type==='json'?r.json():r.text()}
async function xvCat(){if(XV.cat)return XV.cat;XV.cat=await xvFetch('catalog.json');XV.cat.styles.forEach(s=>XV.byId.set(s.id,s));return XV.cat}
async function xvGuide(){return XV.guide||(XV.guide=await xvFetch('guide.json'))}
const xvStyle=()=>XV.byId.get(XS.style)||null;
const xvEd=()=>XS.ed[XS.style]||(XS.ed[XS.style]={});

/* --- string literals in the scene's module script: where they sit, so text can be swapped without touching code --- */
function xvLits(src){const out=[];const re=/<script\b[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/gi;let m;
 while((m=re.exec(src))){const off=m.index+m[0].indexOf('>')+1,code=m[1],n=code.length;let i=0;
  while(i<n){const c=code[i];
   if(c==='/'&&code[i+1]==='/'){const j=code.indexOf('\n',i);i=j<0?n:j;continue}
   if(c==='/'&&code[i+1]==='*'){const j=code.indexOf('*/',i+2);i=j<0?n:j+2;continue}
   if(c==='"'||c==="'"||c==='`'){let j=i+1,ok=true;
    while(j<n&&code[j]!==c){if(code[j]==='\\'){j+=2;continue}if(c==='`'&&code[j]==='$'&&code[j+1]==='{'){ok=false;let d=1;j+=2;while(j<n&&d>0){const ch=code[j];if(ch==='{')d++;else if(ch==='}')d--;else if(ch==='"'||ch==="'"||ch==='`'){const q=ch;j++;while(j<n&&code[j]!==q){if(code[j]==='\\')j++;j++}}j++}continue}if(c!=='`'&&code[j]==='\n'){ok=false;break}j++}
    if(ok&&j<n){const raw=code.slice(i,j+1);let v=null;try{v=c==='"'?JSON.parse(raw):c==="'"?JSON.parse('"'+raw.slice(1,-1).replace(/\\'/g,"'").replace(/(^|[^\\])"/g,'$1\\"')+'"'):raw.slice(1,-1)}catch(e){v=null}if(v!=null&&!(c==='`'&&/\\/.test(v)))out.push({s:off+i,e:off+j+1,q:c,v})}
    i=j+1;continue}
   i++}}
 return out}
function xvQuote(v,q){if(q==='`')return '`'+v.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${')+'`';const j=JSON.stringify(v);return q==='"'?j:"'"+j.slice(1,-1).replace(/\\"/g,'"').replace(/'/g,"\\'")+"'"}
function xvApply(src,lits,ed){const keys=Object.keys(ed).filter(k=>ed[k]!=null&&ed[k]!==k);if(!keys.length)return src;let out='',p=0;for(const L of lits){const nv=ed[L.v];if(nv==null||nv===L.v)continue;out+=src.slice(p,L.s)+xvQuote(String(nv),L.q);p=L.e}return out+src.slice(p)}
const xvBadLit=v=>/^#[0-9a-f]{3,8}$/i.test(v)||/^(rgba?|hsla?)\(/i.test(v)||/\d+px\b/.test(v)||/^\/|\.m?js$|\.html$/.test(v)||/^[a-z]+(-[a-z0-9]+)+$/.test(v)||/^[a-z_]+$/.test(v)&&v.length<=14&&!/\s/.test(v);

/* --- the iframe that runs a scene exactly as the engine's own renderer would (capture mode, 1:1 pixels) --- */
function xvDoc(src,aspect,extra){const b=XVB();
 let c=src.replace(/<script type="importmap">[\s\S]*?<\/script>/gi,'')
  .replace(/(["'`])\/core\/runtime\//g,`$1${b}rt/`)
  .replace(/(["'`])\/node_modules\/three\/build\/three\.module(\.min)?\.js/g,`$1${b}three/three.module.js`)
  .replace(/(["'`])\/node_modules\/three\/examples\/jsm\//g,`$1${b}three/jsm/`)
  .replace(/window\.location\.search/g,'(window.__EV_QS||window.location.search)')
  .replace(/(^|[^\w.$])location\.search/g,'$1(window.__EV_QS||window.location.search)');
 const qs='?'+new URLSearchParams({aspect,capture:'1',hud:'0',...(extra||{})}).toString();
 const pre=`<script>window.__EV_QS=${JSON.stringify(qs)};window.__EV_ERR=[];addEventListener('error',e=>__EV_ERR.push(e.target&&e.target.tagName==='SCRIPT'?'Modul scene gagal dimuat ('+(e.target.src||'skrip scene')+')':String(e.message||e.error||'error')),true);addEventListener('unhandledrejection',e=>__EV_ERR.push(String(e.reason&&e.reason.message||e.reason)));<\/script><script type="importmap">${JSON.stringify({imports:{three:b+'three/three.module.js'}})}<\/script>`;
 return /<head[^>]*>/i.test(c)?c.replace(/<head[^>]*>/i,m=>m+pre):pre+c}
async function xvHost(src,aspect,extra,timeout=120000){const [W,H]=aspect==='9:16'?[1080,1920]:[1920,1080];const fr=document.createElement('iframe');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;fr.title='Explainer';
 fr.style.cssText=`position:fixed;left:${-W-600}px;top:0;width:${W}px;height:${H}px;border:0;pointer-events:none`;fr.srcdoc=xvDoc(src,aspect,extra);document.body.appendChild(fr);const t0=performance.now();
 try{for(;;){await sleep(60);const w=fr.contentWindow;const er=w&&w.__EV_ERR;if(w&&w.READY===true&&w.STAGE&&w.STAGE.canvas)break;
   if(er&&er.length&&performance.now()-t0>1500)throw new Error('Scene gagal dimuat: '+er[0]);if(performance.now()-t0>timeout)throw new Error(er&&er[0]?'Scene gagal dimuat: '+er[0]:'Scene tidak siap dalam '+Math.round(timeout/1000)+' detik.')}}
 catch(e){fr.remove();throw e}
 const w=fr.contentWindow,st=w.STAGE;return{fr,w,st,W:st.W,H:st.H,aspect,meta:st.meta,dur:Math.max(1,+st.meta.duration||12),errs:w.__EV_ERR,kill(){try{fr.remove()}catch(e){}}}}
function xvComp(h,ctx,w,hh){ctx.globalAlpha=1;ctx.fillStyle=h.meta.bg||'#000';ctx.fillRect(0,0,w,hh);const gl=h.st.glContainer;if(gl)gl.querySelectorAll('canvas').forEach(c=>{try{ctx.drawImage(c,0,0,w,hh)}catch(e){}});ctx.drawImage(h.st.canvas,0,0,w,hh)}

/* --- narration timing: each caption is voiced on its own and its act is stretched to fit (time warp) --- */
const xvClean=t=>String(t||'').replace(/\*\*?/g,'').replace(/\s+/g,' ').trim();
function xvCues(meta){const caps=(meta.captions||[]).filter(c=>c&&xvClean(c.text));if(caps.length)return caps.map(c=>({text:xvClean(c.text),start:+c.start||0}));const n=xvClean(meta.narration);return n?[{text:n,start:0,whole:true}]:[]}
function xvPlanFor(meta,clips){const D=Math.max(1,+meta.duration||12),cues=xvCues(meta),segs=[],vo=[];
 if(!clips||!clips.length||clips.some(c=>!c)){segs.push({d0:0,d1:D,o0:0,o1:D});return{segs,total:D,vo,D}}
 if(cues.length===1&&cues[0].whole){const L=Math.max(D,clips[0].buf.duration+.9);segs.push({d0:0,d1:D,o0:0,o1:L});vo.push({t:.25,buf:clips[0].buf});return{segs,total:L,vo,D}}
 let o=0,d=0;const s0=clamp(cues[0].start,0,D);if(s0>0){segs.push({d0:0,d1:s0,o0:0,o1:s0});o=d=s0}
 cues.forEach((c,i)=>{const ds=Math.max(d,clamp(c.start,0,D));const de=i+1<cues.length?Math.max(ds+.05,clamp(cues[i+1].start,0,D)):D;const L=Math.max((de-ds)*.9,clips[i].buf.duration+.55);segs.push({d0:ds,d1:de,o0:o,o1:o+L});vo.push({t:o+.18,buf:clips[i].buf});o+=L;d=de});
 if(d<D){segs.push({d0:d,d1:D,o0:o,o1:o+(D-d)});o+=D-d}return{segs,total:o,vo,D}}
function xvD(pl,t){if(!pl)return t;for(const s of pl.segs)if(t<s.o1)return s.d0+(Math.max(0,t-s.o0))/(s.o1-s.o0||1)*(s.d1-s.d0);return pl.D}
function xvO(pl,d){if(!pl)return d;for(const s of pl.segs)if(d<s.d1)return s.o0+(Math.max(0,d-s.d0))/(s.d1-s.d0||1)*(s.o1-s.o0);return pl.total}
const xvKey=t=>[XS.voiceSrc,XS.voiceSrc==='edge'?XS.voice+'|'+XS.rate:(S.P.speko&&S.P.speko.voice)||'',t].join('|');
const xvClipsFor=meta=>XS.voiceSrc==='none'?[]:xvCues(meta).map(c=>XV.clips.get(xvKey(c.text))||null);
const xvHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+s.length};
async function xvTTS(text){const k=xvKey(text);if(XV.clips.has(k))return XV.clips.get(k);let buf;const dk='xvclip:'+xvHash(k);
 try{const sv=await idbGet('media',dk);if(sv&&sv.b){const ab=await sv.b.arrayBuffer();const c={buf:await decode(ab)};XV.clips.set(k,c);return c}}catch(e){}
 if(XS.voiceSrc==='edge'){const r=await lFetch('edge','/edge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:XS.voice,rate:`${XS.rate>=0?'+':''}${Math.round(XS.rate)}%`})},180000).catch(e=>{if(e.status===404||e.status===405)throw new Error('studio-bridge.py kamu versi lama. Unduh versi terbaru, lalu jalankan ulang.');throw e});
  const j=await r.json();const by=b64ToBytes(j.audio);buf=await decode(by.buffer.slice(by.byteOffset,by.byteOffset+by.byteLength));idbPut('media',dk,{b:new Blob([by],{type:j.mime||'audio/mpeg'}),t:Date.now()}).catch(()=>{})}
 else if(XS.voiceSrc==='speko'){const sp=await spkSynth(text);buf=sp.buf;if(sp.blob)idbPut('media',dk,{b:sp.blob,t:Date.now()}).catch(()=>{})}else return null;const c={buf};XV.clips.set(k,c);return c}
async function xvPool(items,n,fn){let i=0;const run=async()=>{while(i<items.length){const k=i++;await fn(items[k],k)}};await Promise.all(Array.from({length:Math.min(n,items.length)},run))}

/* --- procedural Foley SFX and ambient BGM, ported line for line from core/audio/synth_audio.py --- */
const XSR=48000;
function xvRng(seed){let a=(seed>>>0)||1,sp=null;const u=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return()=>{if(sp!=null){const v=sp;sp=null;return v}let x=0;while(!x)x=u();const y=u(),r=Math.sqrt(-2*Math.log(x));sp=r*Math.sin(2*Math.PI*y);return r*Math.cos(2*Math.PI*y)}}
function xvBQ(x,type,f,q=Math.SQRT1_2){const w=2*Math.PI*f/XSR,cs=Math.cos(w),al=Math.sin(w)/(2*q);let b0,b1,b2;if(type==='lp'){b0=(1-cs)/2;b1=1-cs;b2=b0}else{b0=(1+cs)/2;b1=-(1+cs);b2=b0}const a0=1+al,a1=-2*cs,a2=1-al;const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
const xvBand=(x,lo,hi)=>xvBQ(xvBQ(x,'hp',lo),'lp',hi);
function xvPan(m,p=0){const a=(clamp(p,-1,1)+1)*Math.PI/4,c=Math.cos(a),s=Math.sin(a);const L=new Float32Array(m.length),R=new Float32Array(m.length);for(let i=0;i<m.length;i++){L[i]=m[i]*c;R[i]=m[i]*s}return[L,R]}
function xvSfx(kind,seed=42,pan=0){const g=xvRng(seed),k=String(kind||'').toLowerCase().trim(),N=d=>Math.floor(d*XSR);
 const noise=n=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=g();return a};
 const gen=(n,f)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i/XSR,i,n);return a};
 const chirp=(n,ff)=>{let ph=0;const a=new Float32Array(n);for(let i=0;i<n;i++){ph+=2*Math.PI*ff(i/XSR,i,n)/XSR;a[i]=Math.sin(ph)}return a};
 const lin=(i,n)=>n>1?i/(n-1):0;
 if(k==='whoosh'){const n=N(.36),sw=xvBand(noise(n),220,2600),L=new Float32Array(n),R=new Float32Array(n);for(let i=0;i<n;i++){const t=lin(i,n),e=Math.pow(Math.sin(Math.PI*t),1.8);L[i]=sw[i]*e*(1-.55*t)*.34;R[i]=sw[i]*e*(.45+.55*t)*.34}return[L,R]}
 if(k==='pop'){const n=N(.11),ph=chirp(n,t=>160+460*Math.exp(-t*42));return xvPan(gen(n,(t,i)=>ph[i]*Math.exp(-t*32)*.42),pan)}
 if(k==='click'||k==='ui_click'){const n=N(.045);return xvPan(gen(n,t=>(Math.sin(2*Math.PI*1850*t)*.65+Math.sin(2*Math.PI*3400*t)*.35)*Math.exp(-t*130)*.35),pan)}
 if(k==='keystroke'||k==='typewriter'){const n=N(.055),bu=gen(n,t=>g()*Math.exp(-t*170)),f=xvBand(bu,900,5500);return xvPan(gen(n,(t,i)=>(f[i]+Math.sin(2*Math.PI*920*t)*Math.exp(-t*140)*.3)*.32),pan)}
 if(k==='marker'||k==='highlighter'){const n=N(.28),f=xvBand(noise(n),1600,6200);return xvPan(gen(n,(t,i)=>f[i]*Math.pow(Math.sin(Math.PI*lin(i,n)),.7)*.18),pan)}
 if(k==='riser'){const n=N(.85),ph=chirp(n,(t,i)=>140*Math.pow(4.2,Math.pow(lin(i,n),1.7))),sh=xvBand(noise(n),400,4500);return xvPan(gen(n,(t,i)=>{const u=lin(i,n);return(ph[i]*.55+sh[i]*Math.pow(u,2.2)*.35)*Math.pow(u,1.6)*Math.pow(1-u,.12)*.32}),pan)}
 if(k==='sub_drop'||k==='impact'||k==='stomp'){const n=N(.58),ph=chirp(n,t=>44+125*Math.exp(-t*19));return xvPan(gen(n,(t,i)=>Math.tanh((ph[i]*Math.exp(-t*6.2)+g()*Math.exp(-t*85)*.25)*1.35)*.48),pan)}
 if(k==='chime'){const n=N(.65);return xvPan(gen(n,t=>(Math.sin(2*Math.PI*880*t)*.55+Math.sin(2*Math.PI*1318.5*t)*.3+Math.sin(2*Math.PI*1760*t)*.15)*Math.exp(-t*5.8)*.3),pan)}
 if(k==='radar_ping'){const n=N(.52);return xvPan(gen(n,t=>Math.sin(2*Math.PI*1480*t)*Math.exp(-t*7.5)*(1-Math.exp(-t*250))*.28),pan)}
 if(k==='paper_flip'||k==='paper'){const n=N(.19),f=xvBand(noise(n),1200,7500);return xvPan(gen(n,(t,i)=>f[i]*Math.exp(-((lin(i,n)-.22)**2)/.035)*.26),pan)}
 if(k==='data_tick'){const n=N(.032);return xvPan(gen(n,t=>Math.sin(2*Math.PI*2450*t)*Math.exp(-t*210)*.22),pan)}
 if(k==='glitch'){const n=N(.14);return xvPan(gen(n,t=>Math.sign(Math.sin(2*Math.PI*(320+900*((t*37)%1))*t))*Math.exp(-t*18)*.2),pan)}
 if(k==='shutter'){const n=N(.12),c1=gen(n,t=>g()*Math.exp(-t*160)),c2=gen(n,t=>g()*Math.exp(-t*180)),sh=N(.042),m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=(c1[i]+(i>=sh?c2[i-sh]:0))*.25;return xvPan(m,pan)}
 const n=N(.26);return xvPan(gen(n,t=>Math.tanh((Math.sin(2*Math.PI*(65+180*Math.exp(-t*38))*t)*Math.exp(-t*16)+g()*Math.exp(-t*95)*.45)*1.4)*.42),pan)}
const XV_CHORDS={editorial_pulse:[[220,261.63,329.63,392],[174.61,220,261.63,349.23],[196,246.94,293.66,392],[164.81,196,246.94,329.63]],minimal_pad:[[130.81,196,246.94,293.66],[110,164.81,220,261.63]],cyber_grid:[[110,164.81,220,246.94],[87.31,130.81,174.61,220],[98,146.83,196,246.94]],docu_drone:[[73.42,110,146.83,220],[65.41,98,146.83,196]],bento_warm:[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,392]],finance_drive:[[146.83,220,293.66,349.23],[130.81,196,261.63,329.63],[116.54,174.61,233.08,293.66],[130.81,196,261.63,329.63]]};
function xvAdsr(n,a,d,s,r){a=Math.max(1,Math.floor(a*XSR));d=Math.max(1,Math.floor(d*XSR));r=Math.max(1,Math.floor(r*XSR));let sl=Math.max(0,n-a-d-r);if(a+d+r>n){const k=n/(a+d+r);a=Math.max(1,Math.floor(a*k));d=Math.max(1,Math.floor(d*k));r=Math.max(1,n-a-d);sl=0}
 const e=new Float32Array(n);let i=0;for(let j=0;j<a&&i<n;j++)e[i++]=j/a;for(let j=0;j<d&&i<n;j++)e[i++]=1+(s-1)*j/d;for(let j=0;j<sl&&i<n;j++)e[i++]=s;for(let j=0;j<r&&i<n;j++)e[i++]=s*(1-j/Math.max(1,r-1));return e}
function xvBgm(style,dur){const tn=Math.max(1,Math.floor(dur*XSR)),ch=XV_CHORDS[style]||XV_CHORDS.editorial_pulse,bd=(style==='minimal_pad'||style==='docu_drone')?4.8:3.2,bn=Math.floor(bd*XSR),nb=Math.ceil(tn/bn)+1;
 let L=new Float32Array(nb*bn),R=new Float32Array(nb*bn);const env=xvAdsr(bn,.45,.4,.78,.55),pulse=['editorial_pulse','cyber_grid','finance_drive','bento_warm'].includes(style);
 for(let b=0;b<nb;b++){const c=ch[b%ch.length],st=b*bn,pl=new Float32Array(bn),pr=new Float32Array(bn);
  c.forEach((f,i)=>{const dt=i%2===0?1.0025:.9975,w=.28/c.length;for(let j=0;j<bn;j++){const t=j/XSR;pl[j]+=Math.sin(2*Math.PI*f*t)*w;pr[j]+=Math.sin(2*Math.PI*f*dt*t+.35)*w}});
  if(pulse){const sd=bd/8;for(let s=0;s<8;s++){const s0=Math.floor(s*sd*XSR),len=Math.min(Math.floor(sd*.85*XSR),bn-s0);if(len<=0)continue;const af=c[s%c.length]*2;for(let j=0;j<len;j++){const t=j/XSR,p=Math.sin(2*Math.PI*af*t)*Math.exp(-t*9.5)*.085;if(s%2===0){pl[s0+j]+=p;pr[s0+j]+=p*.6}else{pl[s0+j]+=p*.6;pr[s0+j]+=p}}}}
  for(let j=0;j<bn;j++){L[st+j]+=pl[j]*env[j];R[st+j]+=pr[j]*env[j]}}
 L=xvBQ(L.subarray(0,tn),'lp',2200);R=xvBQ(R.subarray(0,tn),'lp',2200);const fi=Math.min(Math.floor(.6*XSR),tn>>2),fo=Math.min(Math.floor(1.1*XSR),Math.floor(tn/3));
 for(let i=0;i<fi;i++){const k=i/fi;L[i]*=k;R[i]*=k}for(let i=0;i<fo;i++){const k=1-i/Math.max(1,fo-1);L[tn-fo+i]*=k;R[tn-fo+i]*=k}for(let i=0;i<tn;i++){L[i]*=.45;R[i]*=.45}return[L,R]}
async function xv48(buf){if(buf.sampleRate===XSR&&buf.numberOfChannels===2)return[buf.getChannelData(0),buf.getChannelData(1)];const oc=new OfflineAudioContext(2,Math.ceil(buf.duration*XSR),XSR);const s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start();const r=await oc.startRendering();return[r.getChannelData(0),r.getChannelData(1)]}
function xvMovAvg(x,w){const n=x.length,c=new Float64Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+x[i];const y=new Float32Array(n),h=w>>1;for(let i=0;i<n;i++){const a=Math.max(0,i-h),b=Math.min(n,i-h+w);y[i]=(c[b]-c[a])/w}return y}
function xvLufs(L,R){const K=x=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=1.53512485958697*x[i]-2.69169618940638*x1+1.19839281085285*x2+1.69065929318241*y1-.73248077421585*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}
  const z=new Float32Array(x.length);x1=x2=y1=y2=0;for(let i=0;i<y.length;i++){const v=y[i]-2*x1+x2+1.99004745483398*y1-.99007225036621*y2;x2=x1;x1=y[i];y2=y1;y1=v;z[i]=v}return z};
 const a=K(L),b=K(R),bl=Math.floor(.4*XSR),hop=Math.floor(.1*XSR),ms=[];for(let s=0;s+bl<=a.length;s+=hop){let q=0;for(let i=s;i<s+bl;i++)q+=a[i]*a[i]+b[i]*b[i];ms.push(q/bl)}
 const lk=m=>-.691+10*Math.log10(m||1e-12);let g=ms.filter(m=>lk(m)>-70);if(!g.length)return -70;const rel=lk(g.reduce((s,v)=>s+v,0)/g.length)-10;g=g.filter(m=>lk(m)>rel);return g.length?lk(g.reduce((s,v)=>s+v,0)/g.length):-70}
async function xvMix(pl,events,bgmStyle){const T=pl.total+.5,n=Math.ceil(T*XSR),L=new Float32Array(n),R=new Float32Array(n);
 let voice=null;if(pl.vo.length){voice=[new Float32Array(n),new Float32Array(n)];for(const v of pl.vo){const [a,b]=await xv48(v.buf),s=Math.floor(v.t*XSR);for(let i=0;i<a.length&&s+i<n;i++){voice[0][s+i]+=a[i];voice[1][s+i]+=b[i]}}}
 if(bgmStyle&&bgmStyle!=='none'){const [bl,br]=xvBgm(bgmStyle,T),gn=XS.bgmVol;let duck=null;
  if(voice){const m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=Math.max(Math.abs(voice[0][i]),Math.abs(voice[1][i]));const lv=xvMovAvg(m,Math.floor(.12*XSR));const act=new Float32Array(n);for(let i=0;i<n;i++)act[i]=lv[i]>.015?1:0;const sm=xvMovAvg(act,Math.floor(.22*XSR)),dg=Math.pow(10,-9/20);duck=new Float32Array(n);for(let i=0;i<n;i++)duck[i]=1-clamp(sm[i]*1.25,0,1)*(1-dg)}
  for(let i=0;i<n;i++){const d=duck?duck[i]:1;L[i]+=bl[i]*gn*d;R[i]+=br[i]*gn*d}}
 if(voice)for(let i=0;i<n;i++){L[i]+=voice[0][i]*.95;R[i]+=voice[1][i]*.95}
 let placed=0;if(XS.sfx)(events||[]).forEach((ev,idx)=>{const nm=ev.sfx||ev.type;if(!nm)return;const gn=(ev.gain!=null?+ev.gain:.72)*XS.sfxVol;const [a,b]=xvSfx(nm,100+idx*17,+ev.pan||0),s=Math.max(0,Math.floor(xvO(pl,+ev.t||0)*XSR));for(let i=0;i<a.length&&s+i<n;i++){L[i+s]+=a[i]*gn;R[i+s]+=b[i]*gn}placed++});
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));if(pk>.96){const k=.92/pk;for(let i=0;i<n;i++){L[i]*=k;R[i]*=k}}
 const lu=xvLufs(L,R);if(lu>-69){const gain=Math.pow(10,(-14-lu)/20),tp=Math.pow(10,-1.5/20);for(let i=0;i<n;i++){let a=L[i]*gain,b=R[i]*gain;if(Math.abs(a)>tp*.8)a=Math.sign(a)*(tp*.8+(tp*.2)*Math.tanh((Math.abs(a)-tp*.8)/(tp*.2)));if(Math.abs(b)>tp*.8)b=Math.sign(b)*(tp*.8+(tp*.2)*Math.tanh((Math.abs(b)-tp*.8)/(tp*.2)));L[i]=a;R[i]=b}}
 const buf=ac().createBuffer(2,n,XSR);buf.copyToChannel(L,0);buf.copyToChannel(R,1);return{buf,lufs:lu,sfx:placed,voice:!!voice}}
const xvBgmOf=()=>XS.bgm||(xvStyle()&&xvStyle().bgm)||(XV.meta&&XV.meta.bgm)||'editorial_pulse';
async function xvMixNow(){const pl=XV.plan;if(!pl)return null;const sig=JSON.stringify([pl.total,pl.vo.map(v=>v.t+':'+v.buf.duration),xvBgmOf(),XS.bgmVol,XS.sfx,XS.sfxVol,XV.meta&&XV.meta.events&&XV.meta.events.length]);if(XV.mix&&XV.mixSig===sig)return XV.mix;XV.mix=await xvMix(pl,XV.meta.events,xvBgmOf());XV.mixSig=sig;return XV.mix}

/* --- readcheck: same gate as core/render/readcheck.mjs, run in the page --- */
function xvOverlap(a,b){const iw=Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)),ih=Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)),I=iw*ih;if(I<=0)return 0;return I/Math.min(Math.max(1,(a.x1-a.x0)*(a.y1-a.y0)),Math.max(1,(b.x1-b.x0)*(b.y1-b.y0)))}
async function xvCheck(src,aspects,prog){const rep={passed:true,aspects:{}};let k=0;
 for(const a of aspects){const iss=[];let h=null,ms=0,md=0;
  try{h=await xvHost(src,a,xvExtra());const D=h.dur,cw=192,chh=Math.round(cw*h.H/h.W),cv=document.createElement('canvas');cv.width=cw;cv.height=chh;const cx=cv.getContext('2d',{willReadFrequently:true}),shots=[];
   for(let i=0;i<8;i++){const t=+(((i+.45)/8)*D).toFixed(2);const sn=h.w.__EXPLAINER_READCHECK__(t),bx=sn.texts||[],pad=14;
    for(const b of bx){if(b.alpha<.45)continue;if(b.x0<pad||b.x1>sn.width-pad||b.y0<pad||b.y1>sn.height-pad)iss.push({k:'edge',t,text:b.text})}
    for(let x=0;x<bx.length;x++)for(let y=x+1;y<bx.length;y++){const p=bx[x],q=bx[y];if(p.alpha<.55||q.alpha<.55||p.role==='stamp'||q.role==='stamp')continue;const r=xvOverlap(p,q);if(r>.32)iss.push({k:'overlap',t,text:p.text,other:q.text,r})}
    if(i===1||i===4||i===7){xvComp(h,cx,cw,chh);const d=cx.getImageData(0,0,cw,chh).data,gg=new Float32Array(d.length>>2);for(let p=0,q=0;p<d.length;p+=4,q++)gg[q]=.299*d[p]+.587*d[p+1]+.114*d[p+2];shots.push(gg)}
    prog&&prog((k*8+i+1)/(aspects.length*8));await yieldNow()}
   const std=g=>{let m=0;for(const v of g)m+=v;m/=g.length;let s=0;for(const v of g)s+=(v-m)**2;return Math.sqrt(s/g.length)};ms=Math.min(...shots.map(std));for(let i=0;i+1<shots.length;i++){let s=0;for(let j=0;j<shots[i].length;j++)s+=Math.abs(shots[i+1][j]-shots[i][j]);md=Math.max(md,s/shots[i].length)}
   if(ms<4.5)iss.push({k:'blank',v:ms});if(md<1.2)iss.push({k:'frozen',v:md});(h.errs||[]).forEach(m=>iss.push({k:'js',text:m}))}
  catch(e){iss.push({k:'js',text:e.message})}finally{h&&h.kill()}
  const seen=new Set(),u=iss.filter(x=>{const s=x.k+'|'+(x.text||'')+'|'+(x.other||'');if(seen.has(s))return false;seen.add(s);return true});
  rep.aspects[a]={passed:!u.length,issues:u,minStd:+ms.toFixed(2),maxDiff:+md.toFixed(2)};if(u.length)rep.passed=false;k++}
 return rep}
const xvIssueTxt=(x,a)=>x.k==='edge'?`[${a}, ${x.t} dtk] Teks keluar batas layar: "${String(x.text).slice(0,40)}"`:x.k==='overlap'?`[${a}, ${x.t} dtk] Teks bertabrakan ${Math.round(x.r*100)}%: "${String(x.text).slice(0,28)}" dengan "${String(x.other).slice(0,28)}"`:x.k==='blank'?`[${a}] Frame kosong atau polos (std piksel ${x.v.toFixed(2)})`:x.k==='frozen'?`[${a}] Gambar diam sepanjang video (beda gerak ${x.v.toFixed(2)})`:`[${a}] Error JavaScript: ${x.text}`;

/* --- loading a style or a custom scene --- */
function xvExtra(){if(XS.repo&&XV_LAUNCH.some(x=>x[0]===XS.style)&&!XS.custom){const b=btoa(unescape(encodeURIComponent(JSON.stringify(XS.repo)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return{payload:b}}return null}
const xvFinal=()=>XS.custom?XV.src:xvApply(XV.src,XV.lits,xvEd());
function xvBusy(on,t){$('#xbusy').hidden=!on;if(t)$('#xbusyT').textContent=t}
async function xvDetect(){const id=XS.custom?'':XS.style;if(id&&XV.det[id]){xvBuildTexts(XV.det[id]);return}
 const h=XV.host&&!Object.keys(xvEd()).length&&!xvExtra()?XV.host:await xvHost(XV.src,XS.aspect,null);const seen=new Set();
 try{const D=h.dur;for(let t=0;t<=D+1e-6;t+=.4){const sn=h.w.__EXPLAINER_READCHECK__(Math.min(t,D));(sn.texts||[]).forEach(b=>b.text&&seen.add(String(b.text).trim()));await yieldNow()}
  const m=h.meta;(m.captions||[]).forEach(c=>c&&c.text&&seen.add(String(c.text).trim()));(m.chapters||[]).forEach(c=>c&&c.title&&seen.add(String(c.title).trim()));if(m.title)seen.add(String(m.title).trim());
  const capSet=new Set((m.captions||[]).map(c=>c&&String(c.text||'').trim())),ttlSet=new Set([...(m.chapters||[]).map(c=>c&&String(c.title||'').trim()),String(m.title||'').trim()]),drawn=[...seen].filter(Boolean),out=[];
  for(const L of XV.lits){const v=L.v.trim();if(!v||xvBadLit(v)&&!capSet.has(v)&&!ttlSet.has(v))continue;if(out.some(o=>o.v===L.v))continue;
   const hit=drawn.some(d=>d===v||d===v.toUpperCase()||d===v.toLowerCase()||(d.length>=4&&/\s/.test(v)&&(v.includes(d)||v.toUpperCase().includes(d))));if(hit||capSet.has(v)||ttlSet.has(v))out.push({v:L.v,role:capSet.has(v)?'caption':ttlSet.has(v)?'judul':'label'})}
  if(id){XV.det[id]=out;try{localStorage.setItem('studioShorts.xvdet',JSON.stringify(XV.det))}catch(e){}}xvBuildTexts(out)}
 finally{if(h!==XV.host)h.kill()}}
function xvBuildTexts(list){const have=new Set(XV.lits.map(l=>l.v));XV.texts=list.filter(x=>have.has(x.v))}
async function xvLoad(id,opts={}){await xvCat();const s=XV.byId.get(id);if(!s)throw new Error('Gaya tidak ditemukan.');XS.recent=[id,...(XS.recent||[]).filter(x=>x!==id)].slice(0,8);xvPause();const prev={style:XS.style,custom:XS.custom,aspect:XS.aspect,src:XV.src,lits:XV.lits,texts:XV.texts};XS.style=id;XS.custom=false;if(!s.supports||!s.supports.includes(XS.aspect))XS.aspect=(s.supports&&s.supports[0])||'16:9';
 xvBusy(true,'Memuat gaya '+s.titleEn+'… (adegan 3D bisa butuh beberapa detik)');try{XV.src=await xvFetch('s/'+id+'.html','text');XV.lits=xvLits(XV.src);XV.texts=[];await xvRebuild(true);xsave();xvBusy(true,'Membaca teks di video…');await xvDetect();xvRenderTexts()}
 catch(e){Object.assign(XS,{style:prev.style,custom:prev.custom,aspect:prev.aspect});XV.src=prev.src;XV.lits=prev.lits;XV.texts=prev.texts;xsave();xvFit();throw e}finally{xvBusy(false)}xvStatus()}
async function xvUseCustom(code,label){xvPause();XV.src=code;XV.lits=xvLits(code);XS.custom=true;XV.texts=[];xsave();idbPut('media','xv:custom',{code,base:XS.style,label:label||''}).catch(()=>{});xvBusy(true,'Memuat scene…');try{await xvRebuild(true)}finally{xvBusy(false)}xvRenderTexts();xvStatus()}
async function xvRebuild(keepT){const my=++XV.gen;const src=xvFinal();const h=await xvHost(src,XS.aspect,xvExtra());if(my!==XV.gen){h.kill();return}
 const old=XV.host;XV.host=h;XV.meta=h.meta;if(old)old.kill();XV.mix=null;xvReplan();if(!keepT)XV.t=0;XV.t=Math.min(XV.t,XV.plan.total);$('#xvEmpty').hidden=true;xvFit();xvDraw(XV.t);xvStatus()}
function xvReplan(){if(!XV.meta)return;const cl=xvClipsFor(XV.meta);XV.plan=xvPlanFor(XV.meta,cl.length&&cl.every(Boolean)?cl:null)}
let xvRT=0;function xvSoon(){clearTimeout(xvRT);xvRT=setTimeout(()=>{xvRebuild(true).catch(e=>toast(e.message))},800)}

/* --- preview player --- */
function xvFit(){const [W,H]=XS.aspect==='9:16'?[9,16]:[16,9];const b=$('#xscreenbox').getBoundingClientRect();if(!b.width||!b.height)return;const ar=W/H;let h=b.height,w=h*ar;if(w>b.width){w=b.width;h=w/ar}const sc=$('#xscreen');sc.style.width=Math.floor(w)+'px';sc.style.height=Math.floor(h)+'px';
 const cv=$('#xcv'),dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.min(XS.aspect==='9:16'?1080:1920,Math.round(w*dpr)),ch=Math.round(cw*H/W);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}if(XV.host)xvDraw(XV.t)}
function xvDraw(t){const h=XV.host;if(!h)return;XV.t=t;try{h.w.seekTo(xvD(XV.plan,t))}catch(e){}const cv=$('#xcv');xvComp(h,cv.getContext('2d'),cv.width,cv.height);const T=XV.plan?XV.plan.total:h.dur;$('#xTime').textContent=fmtT(t)+' / '+fmtT(T);if(!XV.scrubbing)$('#xScrub').value=Math.round(clamp(t/(T||1))*1000)}
const XICO_PLAY='<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',XICO_PAUSE='<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>';
async function xvPlay(){if(!XV.host||XV.play)return;const T=XV.plan.total;if(XV.t>=T-.05)XV.t=0;const a=ac();try{await a.resume()}catch(e){}let src=null;
 try{const m=await xvMixNow();if(m){src=a.createBufferSource();src.buffer=m.buf;src.connect(a.destination)}}catch(e){console.warn('mix',e)}
 const t0=a.currentTime+.05-XV.t;if(src)src.start(a.currentTime+.05,XV.t);const pl={src,raf:0};XV.play=pl;$('#xPlayIco').innerHTML=XICO_PAUSE;
 const step=()=>{if(XV.play!==pl)return;const t=a.currentTime-t0;if(t>=T){xvPause();xvDraw(T);return}xvDraw(Math.max(0,t));pl.raf=requestAnimationFrame(step)};pl.raf=requestAnimationFrame(step)}
function xvPause(){const p=XV.play;if(!p)return;XV.play=null;cancelAnimationFrame(p.raf);try{p.src&&p.src.stop()}catch(e){}const i=$('#xPlayIco');if(i)i.innerHTML=XICO_PLAY}
async function xvPlayBuf(buf){const a=ac();try{await a.resume()}catch(e){}const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);s.start();return s}

/* --- text panel --- */
function xvRenderTexts(){const el=$('#xvTexts');if(!el)return;const s=xvStyle();$('#xvCustomNote').hidden=!XS.custom;$('#xvTxCard').hidden=XS.custom;
 if(!XS.style){el.innerHTML='<p class="hint">Pilih gaya dulu di Gaya › Galeri.</p>';$('#xvTxN').textContent='';return}
 const ed=xvEd();$('#xvTxN').textContent=XV.texts.length+' teks';
 el.innerHTML=XV.texts.length?XV.texts.map((x,i)=>{const cur=ed[x.v]!=null?ed[x.v]:x.v,long=x.role==='caption'||x.v.length>60;return`<div class="xvt"><div class="xvth"><span class="badge${x.role==='caption'?'':' mute'}">${x.role==='caption'?'Narasi':x.role==='judul'?'Judul':'Label'}</span><small>${esc(x.v.slice(0,90))}</small><em class="xvcnt${cur.length>x.v.length*1.3+3?' warn':''}" data-xc="${i}">${cur.length}/${x.v.length}</em></div>${long?`<textarea data-xt="${i}" rows="2">${esc(cur)}</textarea>`:`<input data-xt="${i}" value="${esc(cur)}">`}</div>`}).join(''):'<p class="hint">Gaya ini tidak punya teks yang bisa diganti langsung. Pakai Scene baru (AI) untuk membuat versi dengan isi sendiri.</p>';
 $('#xvFillInfo').textContent=s?`Gaya: ${s.titleEn}.`:''}
async function xvFill(mode){if(!XV.texts.length){toast('Belum ada teks untuk diisi.');return}if(!aiOK()){toast('AI belum tersedia. Buka di Claude, atau isi API key Gemini di Clipper › Setelan › AI.');return}
 const topic=$('#xvTopic').value.trim();if(mode==='fill'&&!topic){toast('Tulis topiknya dulu.');$('#xvTopic').focus();return}
 const s=xvStyle(),lang=XS.lang,b=$(mode==='fill'?'#xvFill':'#xvTr');b.disabled=true;$('#xvFillInfo').textContent='AI sedang menulis…';
 try{const items=XV.texts.map((x,i)=>({i,peran:x.role==='caption'?'narasi (dibacakan)':x.role,karakter:x.v.length,teks:x.v}));
  const pr=mode==='fill'?`Kamu menulis ulang semua teks pada template video explainer bergaya "${s?s.titleEn:''}" (${s?s.taglineEn:''}).\nTopik baru: ${topic}\nBahasa: ${lang}.\n\nGanti setiap teks di daftar dengan teks baru tentang topik itu.\n- Pertahankan peran dan panjangnya: paling banyak 30% lebih panjang dari aslinya, judul dan label tetap pendek.\n- Jika aslinya angka atau simbol singkat (mis. "$150", "1,071×", "42%"), tulis angka atau simbol singkat juga.\n- Teks berperan narasi dibacakan berurutan dan membentuk satu cerita: yang pertama langsung jadi hook (fakta mengejutkan, kontras, atau angka tajam), bukan salam pembuka.\n- Jangan mengarang angka yang meragukan; jika tidak yakin, pakai perbandingan kualitatif.\n- Teks yang sama dengan nama tombol atau UI boleh disesuaikan agar tetap masuk akal.`:`Terjemahkan setiap teks pada daftar ke Bahasa ${lang} yang alami untuk video pendek. Pertahankan makna, angka, dan panjangnya (paling banyak 30% lebih panjang). Nama merek dan istilah teknis boleh tetap.`;
  const r=await aiJSON(pr+`\n\nDaftar (JSON):\n${JSON.stringify(items)}\n\nBalas JSON {"texts":[{"i":0,"text":"..."}]} berisi semua i.`);
  const arr=Array.isArray(r)?r:(r&&r.texts)||[];const ed=xvEd();let n=0;arr.forEach(o=>{const x=XV.texts[+o.i];if(x&&typeof o.text==='string'&&o.text.trim()){ed[x.v]=o.text.trim();n++}});xsave();xvRenderTexts();$('#xvFillInfo').textContent=`${n} teks diganti. Buat ulang suara di Audio › Narasi agar narasi ikut berubah.`;xvBusy(true,'Menerapkan teks…');await xvRebuild(true);return n>0}
 catch(e){$('#xvFillInfo').textContent=e.message;toast(e.message);return false}finally{b.disabled=false;xvBusy(false)}}

/* --- voice --- */
async function xvVoiceAll(){if(!XV.meta){toast('Pilih gaya dulu.');return}if(XS.voiceSrc==='none'){toast('Pilih sumber suara dulu.');return}if(XS.voiceSrc==='edge'&&IN_ART){toast('Edge TTS hanya bisa dari versi lokal dengan studio-bridge.py. Pilih Speko di sini.');return}
 const cues=xvCues(XV.meta);if(!cues.length){toast('Scene ini tidak punya caption atau narasi.');return}const b=$('#xvVGo');b.disabled=true;let done=0;
 try{$('#xvVInfo').textContent=`Membuat suara 0/${cues.length}…`;await xvPool(cues,XS.voiceSrc==='edge'?3:2,async c=>{await xvTTS(c.text);done++;$('#xvVProg').style.width=(done/cues.length*100)+'%';$('#xvVInfo').textContent=`Membuat suara ${done}/${cues.length}…`})
  xvReplan();XV.mix=null;xvDraw(Math.min(XV.t,XV.plan.total));const tot=XV.plan.vo.reduce((s,v)=>s+v.buf.duration,0);$('#xvVInfo').textContent=`Suara siap: ${cues.length} bagian, ${tot.toFixed(1)} detik. Video jadi ${XV.plan.total.toFixed(1)} detik mengikuti narasi.`;return true}
 catch(e){$('#xvVInfo').textContent=e.message;toast(e.message);return false}finally{b.disabled=false;xvStatus()}}

/* --- repo launch (npx explainer-video owner/repo) --- */
const xvSlug=s=>{s=String(s||'').trim().replace(/\.git$/i,'').replace(/\/+$/,'');const m=s.match(/github\.com\/([\w.-]+)\/([\w.-]+)/i)||s.match(/^([\w.-]+)\/([\w.-]+)$/);return m?{owner:m[1],name:m[2]}:null};
function xvRepoForm(r){r=r||{};$('#xvRO').value=r.owner||'';$('#xvRN').value=r.name||'';$('#xvRT').value=r.tagline||'';$('#xvRS').value=r.stars!=null?r.stars:'';$('#xvRL').value=r.language||'';$('#xvRLi').value=r.license||'';$('#xvRV').value=r.version||'';$('#xvRI').value=r.installCmd||'';$('#xvRC').value=(r.captions||[]).join('\n')}
function xvRepoRead(){const caps=$('#xvRC').value.split('\n').map(s=>s.trim()).filter(Boolean);const o={owner:$('#xvRO').value.trim(),name:$('#xvRN').value.trim(),tagline:$('#xvRT').value.trim(),stars:+$('#xvRS').value||0,language:$('#xvRL').value.trim(),license:$('#xvRLi').value.trim(),version:$('#xvRV').value.trim(),installCmd:$('#xvRI').value.trim()};if(caps.length===4)o.captions=caps;Object.keys(o).forEach(k=>{if(o[k]===''||o[k]==null)delete o[k]});return o}
async function xvRepoGet(){const sl=xvSlug($('#xvRepo').value);if(!sl){toast('Tulis owner/repo atau link GitHub.');return}if(IN_ART){xvRepoForm({owner:sl.owner,name:sl.name});$('#xvRInfo').textContent='Halaman Claude tidak bisa mengambil data dari GitHub. Lengkapi kolom di bawah secara manual.';return}
 const b=$('#xvRepoGet');b.disabled=true;$('#xvRInfo').textContent='Mengambil data repo…';
 try{const r=await fetch(`https://api.github.com/repos/${sl.owner}/${sl.name}`);if(r.status===404)throw new Error('Repo tidak ditemukan atau privat.');if(!r.ok)throw new Error('GitHub '+r.status+(r.status===403?' (batas permintaan tercapai, coba lagi nanti)':''));const j=await r.json();
  let ver='',inst='';try{const rl=await fetch(`https://api.github.com/repos/${sl.owner}/${sl.name}/releases/latest`);if(rl.ok)ver=(await rl.json()).tag_name||''}catch(e){}
  try{const pk=await fetch(`https://raw.githubusercontent.com/${j.full_name}/${j.default_branch}/package.json`);if(pk.ok){const p=await pk.json();inst=p.bin&&p.name?`npx ${p.name}`:p.name&&!p.private?`npm i ${p.name}`:''}}catch(e){}
  const lang=j.language||'',lg=lang.toLowerCase();if(!inst)inst=lg==='rust'?`cargo install ${j.name}`:lg==='python'?`pip install ${j.name}`:lg==='go'?`go install github.com/${j.full_name}@latest`:`git clone https://github.com/${j.full_name}`;
  xvRepoForm({owner:j.owner&&j.owner.login||sl.owner,name:j.name,tagline:(j.description||'').slice(0,64),stars:j.stargazers_count||0,language:lang,license:j.license&&j.license.spdx_id&&j.license.spdx_id!=='NOASSERTION'?j.license.spdx_id:'',version:ver,installCmd:inst});$('#xvRInfo').textContent=`Data ${j.full_name} terisi: ${(j.stargazers_count||0).toLocaleString('id-ID')} bintang.`}
 catch(e){$('#xvRInfo').textContent=e.message+' Kolom bisa diisi manual.';xvRepoForm({owner:sl.owner,name:sl.name})}finally{b.disabled=false}}
async function xvRepoCaps(){if(!aiOK()){toast('AI belum tersedia.');return}const o=xvRepoRead();if(!o.name){toast('Isi nama repo dulu.');return}const b=$('#xvRCai');b.disabled=true;
 try{const r=await aiJSON(`Tulis 4 caption narasi untuk video peluncuran 3D proyek open source berikut, dalam Bahasa ${XS.lang}. Masing-masing satu kalimat, paling banyak 90 karakter. Urutan: (1) perkenalan dan manfaat utama, (2) teknologi atau cara kerjanya, (3) bukti sosial atau keunggulan, (4) ajakan memakai dengan perintah pasangnya.\nData: ${JSON.stringify(o)}\nBalas JSON {"captions":["","","",""]}.`);const c=(r&&r.captions)||[];if(c.length===4){$('#xvRC').value=c.map(s=>String(s).slice(0,92)).join('\n')}else throw new Error('AI tidak mengembalikan 4 caption.')}
 catch(e){toast(e.message)}finally{b.disabled=false}}
async function xvRepoGo(){const o=xvRepoRead();if(!o.name){toast('Isi minimal nama repo.');return}if(!o.captions&&XS.lang==='Indonesia'){const fn=`${o.owner||'open-source'}/${o.name}`,ic=o.installCmd||`git clone https://github.com/${fn}`;o.captions=[`Kenalan dengan ${o.name}: ${o.tagline||'alat open source yang siap dipakai'}`.slice(0,92),`Dibuat dengan ${o.language||'kode terbuka'}, langsung masuk ke alur kerjamu.`,(o.stars||0)>=100?`Dipercaya ${o.stars.toLocaleString('id-ID')} bintang GitHub dari komunitas open source.`:`Open source${o.license?' berlisensi '+o.license:''}, cepat dan tanpa ribet.`,`Jalankan ${ic} dan mulai pakai ${fn} hari ini.`.slice(0,92)]}XS.repo=o;XS.ed[$('#xvRStyle').value]={};xsave();try{await xvLoad($('#xvRStyle').value);$('#xvRInfo').textContent='Video peluncuran siap di pratinjau. Buat suaranya di Audio › Narasi.'}catch(e){toast(e.message)}}

/* --- AI director: a brand-new scene written with the chosen style as the quality bar, then QA-gated --- */
async function xvApi(){if(XV.api)return XV.api;const out=[];for(const f of['stage.js','motion.js','physical-world.js','cinema.js','cinema-fx.js','primitives.js','sketch-fx.js']){try{const s=await xvFetch('rt/'+f,'text');const ex=s.split('\n').filter(l=>/^export /.test(l)).map(l=>l.replace(/\{\s*$/,'').trim());const st=f==='stage.js'?s.split('\n').filter(l=>/^ {2}[a-zA-Z_]\w*\(.*\)\s*\{$/.test(l)).map(l=>'  STAGE.'+l.trim().replace(/\s*\{$/,'')):[];out.push(`// /core/runtime/${f}\n`+ex.concat(st).join('\n'))}catch(e){}}return XV.api=out.join('\n\n')}
async function xvLLM(prompt,signal){if(S.CS.ai!=='gemini'&&!(S.SAMPLE||(typeof SAMPLE!=='undefined'&&SAMPLE))){const t=await S.aiRaw(prompt,signal);if(t!==null)return t}if(S.SAMPLE){const r=await S.SAMPLE([{role:'user',content:prompt}],{modelTier:'default',signal});return r&&r.text||''}
 if(IN_ART)throw new Error('AI belum tersedia di halaman ini.');const key=(S.CS.keys.gemini||'').trim();if(!key)throw new Error('Scene baru butuh Claude (buka di Claude) atau API key Gemini di Clipper › Setelan › AI.');const model=(S.CS.model.gemini||'gemini-flash-latest').replace(/^models\//,'');
 for(let at=0;at<4;at++){let r;try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:65536,temperature:.6}})})}catch(e){if(signal&&signal.aborted)throw new Error('Dibatalkan.');throw new Error('Tidak bisa terhubung ke Gemini. Periksa internet.')}
  if(r.status===429&&at<3){await sleep(20000);continue}if(r.status>=500&&at<2){await sleep(4000);continue}if(!r.ok)throw new Error(`Gemini ${r.status}: ${(await r.text()).slice(0,180)}`);const j=await r.json();const t=(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');if(t)return t;throw new Error('Gemini tidak mengembalikan kode.')}throw new Error('Gemini sedang sibuk. Coba lagi sebentar lagi.')}
function xvExtract(t){t=String(t||'');const m=t.match(/```(?:html)?\s*\n([\s\S]*?)```/i);let c=m?m[1]:t;const i=c.search(/<!doctype html|<html/i),j=c.lastIndexOf('</html>');if(i>=0)c=c.slice(i,j>i?j+7:undefined);if(!/ExplainerStage/.test(c)||!/<script/i.test(c))throw new Error('AI tidak mengembalikan scene yang valid.');return c}
async function xvDirectorPrompt(topic,dur,lang,base){const g=await xvGuide(),s=XV.byId.get(base),api=await xvApi();let demo='';try{demo=await xvFetch('s/'+base+'.html','text')}catch(e){}const cut=(x,n)=>x.length>n?x.slice(0,n)+'\n…(dipotong)':x;
 return `You are the director-coder of the open-source explainer-video engine (deterministic Three.js + Canvas). Write ONE complete, self-contained scene file (index.html) for a NEW explainer video.

TOPIC / SCRIPT FROM THE USER:
${topic}

REQUIREMENTS
- All on-screen text, captions and narration in ${lang}. Narration = the captions, read aloud in order; write them as natural spoken sentences.
- Total duration about ${dur} seconds, 30 fps, 4-6 camera acts. Hook in the first 3.5 s (a visual paradox, stark number or contrast), never a "welcome" slide. Change the focal point or framing every 3.5-5 s.
- Must work in BOTH 16:9 (1920x1080) and 9:16 (1080x1920): read st.isPortrait, st.W, st.H and st.safe for every layout; recompute on st.onResize.
- Deterministic pure function of t: never Math.random() or Date.now(); use createRng(seed) / noise2D from motion.js.
- Draw every headline, number, label and caption with st.drawText / st.drawParagraph / st.drawChip (or the caption helpers) so the readcheck QA can see them. Keep text inside st.safe, never overlapping other text. Type budget per beat: one main phrase or number plus one short line.
- Physical world over dashboards: turn ideas into lit 3D/spatial events (physical-world.js presets: gallery-daylight, noir-maquette, sunlit-concrete, stratosphere-noon, desert-monument, sunset-ocean), not dark UI panels.
- new ExplainerStage({ id, title, duration, fps: 30, bg, chapters, captions:[{start,end,text}], events:[{t,sfx,gain}] }); set st.meta.narration = captions joined; st.meta.bgm = one of editorial_pulse, minimal_pad, cyber_grid, docu_drone, bento_warm, finance_drive; call st.start((t, st) => {...}).
- SFX names: whoosh, pop, click, keystroke, marker, riser, sub_drop, chime, radar_ping, paper_flip, data_tick, glitch, shutter, stamp.
- Same file structure as the reference: <script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}<\/script> then <script type="module"> importing ONLY from "/core/runtime/*.js", "three" and "/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js". No other network resources, no external fonts or images.
- Match the visual language of the chosen style below (palette, materials, typography, camera feel) but build new imagery for this topic.

CHOSEN STYLE: ${s?s.titleEn+' — '+s.taglineEn:base}
${cut(g.styles[base]||'',9000)}

DIRECTOR PLAYBOOK (excerpt)
${cut(g.refs['director-playbook.md']||'',5000)}

RETENTION HOOKS (excerpt)
${cut(g.refs['retention-hooks.md']||'',3500)}

RUNTIME API (exports)
${cut(api,14000)}

REFERENCE SCENE FOR THIS STYLE (the quality bar; reuse its techniques)
${cut(demo,42000)}

Reply with only the complete HTML file in one \`\`\`html code block.`}
async function xvDirect(){const topic=$('#xvNTopic').value.trim();if(!topic){toast('Tulis topik atau naskahnya dulu.');$('#xvNTopic').focus();return}if(!XS.style){toast('Pilih gaya acuan dulu di Gaya › Galeri.');return}
 if(!S.SAMPLE&&(IN_ART||!(S.CS.keys.gemini||'').trim())){toast('Scene baru butuh Claude (buka di Claude) atau API key Gemini di Clipper › Setelan › AI.');return}
 XS.nTopic=topic;XS.nDur=+$('#xvNDur').value;XS.nLang=$('#xvNLang').value;xsave();const base=XS.custom?((await idbGet('media','xv:custom').catch(()=>null))||{}).base||XS.style:XS.style;
 const ac2=new AbortController();XV.dir=ac2;$('#xvNGo').disabled=true;$('#xvNStop').hidden=false;const log=m=>{$('#xvNLog').insertAdjacentHTML('beforeend',`<div>${esc(m)}</div>`);$('#xvNInfo').textContent=m};$('#xvNLog').innerHTML='';const pg=v=>$('#xvNProg').style.width=(v*100)+'%';
 try{log('Menyusun arahan dari gaya, playbook sutradara, dan API mesin…');pg(.05);const pr=await xvDirectorPrompt(topic,XS.nDur,XS.nLang,base);log('AI menulis scene (bisa 1–3 menit)…');pg(.15);let code=xvExtract(await xvLLM(pr,ac2.signal));
  for(let pass=1;pass<=4;pass++){if(ac2.signal.aborted)throw new Error('Dibatalkan.');log(`Cek kualitas ${pass>1?'ulang ':''}di 16:9 dan 9:16…`);pg(.15+pass*.17);const rep=await xvCheck(code,['16:9','9:16']);
   const iss=Object.entries(rep.aspects).flatMap(([a,v])=>v.issues.map(x=>xvIssueTxt(x,a)));if(rep.passed){log('Lolos cek kualitas.');break}
   log(`${iss.length} masalah: ${iss.slice(0,3).join(' · ')}${iss.length>3?' …':''}`);if(pass===4){log('Masih ada masalah setelah 3 perbaikan. Scene tetap dimuat; cek di Render › Cek kualitas.');break}
   log(`Perbaikan ${pass}/3…`);code=xvExtract(await xvLLM(`The explainer-video scene below failed the readcheck QA gate. Fix ALL issues without changing the story: keep text inside st.safe in both 16:9 and 9:16, no text-on-text overlap over 32%, no blank or frozen frames, no JavaScript errors. Keep the same file structure and imports.\n\nISSUES:\n${iss.slice(0,30).join('\n')}\n\nSCENE:\n\`\`\`html\n${code}\n\`\`\`\n\nReply with only the complete fixed HTML file in one \`\`\`html code block.`,ac2.signal))}
  pg(.95);await xvUseCustom(code,topic.slice(0,60));pg(1);log('Scene baru dimuat di pratinjau. Buat suaranya di Audio › Narasi, lalu render.');$('#xvNEdit').hidden=false}
 catch(e){log(e.message);toast(e.message)}finally{$('#xvNGo').disabled=false;$('#xvNStop').hidden=true;XV.dir=null}}
async function xvChange(){const ch=$('#xvNChange').value.trim();if(!ch||!XS.custom){toast(XS.custom?'Tulis perubahannya dulu.':'Perubahan bebas hanya untuk scene buatan AI.');return}const b=$('#xvNApply');b.disabled=true;$('#xvNInfo').textContent='AI menerapkan perubahan…';
 try{let code=xvExtract(await xvLLM(`Apply this change to the explainer-video scene below, keeping it deterministic, dual-aspect safe (16:9 and 9:16), with all text drawn via st.drawText/drawParagraph/drawChip inside st.safe.\n\nCHANGE: ${ch}\n\nSCENE:\n\`\`\`html\n${XV.src}\n\`\`\`\n\nReply with only the complete HTML file in one \`\`\`html code block.`));const rep=await xvCheck(code,['16:9','9:16']);await xvUseCustom(code);$('#xvNInfo').textContent=rep.passed?'Perubahan diterapkan dan lolos cek kualitas.':'Perubahan diterapkan, tapi ada catatan di Render › Cek kualitas.';XV.qa=rep;xvRenderQA()}
 catch(e){$('#xvNInfo').textContent=e.message;toast(e.message)}finally{b.disabled=false}}

/* --- MP4 render: deterministic frame stepping, WebCodecs H.264 + AAC, real-time fallback --- */
function xvSrt(meta,pl){const cues=xvCues(meta);if(!cues.length)return'';const ts=t=>{t=Math.max(0,t);const ms=Math.round(t*1000),h=Math.floor(ms/36e5),m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1000)%60;return`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`};
 return cues.map((c,i)=>{const v=pl.vo[i];const st=v?v.t:xvO(pl,c.start),en=v?v.t+v.buf.duration:(i+1<cues.length?xvO(pl,cues[i+1].start):pl.total);return`${i+1}\n${ts(st)} --> ${ts(Math.max(st+.5,en))}\n${c.text}\n`}).join('\n')}
async function xvRenderOne(aspect,prog){const src=xvFinal();const h=await xvHost(src,aspect,xvExtra());
 try{const cl=xvClipsFor(h.meta),pl=xvPlanFor(h.meta,cl.length&&cl.every(Boolean)?cl:null),mx=await xvMix(pl,h.meta.events,xvBgmOf());
  const sc=XS.res==='720'?720/1080:1,W=Math.round(h.W*sc/2)*2,H=Math.round(h.H*sc/2)*2,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),fps=30,T=pl.total,nF=Math.max(1,Math.ceil(T*fps));
  const frame=i=>{h.w.seekTo(xvD(pl,i/fps));xvComp(h,cx,W,H)};
  if(canFast()){try{await loadScript(LIB_MUX);const MX=window.Mp4Muxer;const vc=await pickVideoCodec(W,H,fps,Math.round(W*H*fps*.17));if(!MX||!vc)throw new Error('codec');
    let acfg={codec:'mp4a.40.2',sampleRate:XSR,numberOfChannels:2,bitrate:192000},am='aac';if(!(await AudioEncoder.isConfigSupported(acfg).catch(()=>({}))).supported){acfg={codec:'opus',sampleRate:XSR,numberOfChannels:2,bitrate:160000};am='opus';if(!(await AudioEncoder.isConfigSupported(acfg).catch(()=>({}))).supported)throw new Error('audio codec')}
    const tg=new MX.ArrayBufferTarget(),mux=new MX.Muxer({target:tg,video:{codec:'avc',width:W,height:H,frameRate:fps},audio:{codec:am,numberOfChannels:2,sampleRate:XSR},fastStart:'in-memory',firstTimestampBehavior:'offset'});let err=null;
    const ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>{err=e}});ve.configure(vc);
    for(let i=0;i<nF;i++){if(XV.cancel){try{ve.close()}catch(e){}return null}if(err)throw err;frame(i);const vf=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(vf,{keyFrame:i%(fps*2)===0});vf.close();while(ve.encodeQueueSize>6){await yieldNow();if(err)throw err}if(i%3===0){prog(.92*i/nF);await yieldNow()}}
    await ve.flush();if(err)throw err;ve.close();const ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>{err=e}});ae.configure(acfg);const L=mx.buf.getChannelData(0),R=mx.buf.getChannelData(1),n=Math.min(mx.buf.length,Math.ceil(T*XSR)),fr=1024;
    for(let o=0;o<n;o+=fr){const m=Math.min(fr,n-o),d=new Float32Array(m*2);d.set(L.subarray(o,o+m),0);d.set(R.subarray(o,o+m),m);const ad=new AudioData({format:'f32-planar',sampleRate:XSR,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(o*1e6/XSR),data:d});ae.encode(ad);ad.close();if(o%(fr*64)===0){prog(.92+.07*o/n);await yieldNow()}}
    await ae.flush();if(err)throw err;ae.close();mux.finalize();prog(1);return{blob:new Blob([tg.buffer],{type:'video/mp4'}),ext:'mp4',W,H,T,lufs:mx.lufs,srt:xvSrt(h.meta,pl)}}
   catch(e){if(XV.cancel)return null;console.warn('Render cepat gagal, pindah ke real-time:',e)}}
  const mime=pickMime();if(!mime||!cv.captureStream)throw new Error('Browser ini belum mendukung perekaman video. Coba Chrome terbaru.');const a=ac();try{await a.resume()}catch(e){}const dest=a.createMediaStreamDestination(),s=a.createBufferSource();s.buffer=mx.buf;s.connect(dest);
  frame(0);const vs=cv.captureStream(fps),st=new MediaStream([...vs.getVideoTracks(),...dest.stream.getAudioTracks()]);let rec;try{rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:Math.round(W*H*fps*.17),audioBitsPerSecond:192000})}catch(e){rec=new MediaRecorder(st)}
  const ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};const stp=new Promise(r=>rec.onstop=r);rec.start(250);const t0=a.currentTime+.12;s.start(t0);
  await new Promise(res=>{const step=()=>{const t=a.currentTime-t0;if(XV.cancel||t>=T+.15){res();return}h.w.seekTo(xvD(pl,Math.max(0,t)));xvComp(h,cx,W,H);prog(clamp(t/T));requestAnimationFrame(step)};step()});
  try{s.stop()}catch(e){}rec.stop();await stp;vs.getTracks().forEach(t=>t.stop());if(XV.cancel)return null;const type=mime.split(';')[0];return{blob:new Blob(ch,{type}),ext:type.includes('mp4')?'mp4':'webm',W,H,T,lufs:mx.lufs,srt:xvSrt(h.meta,pl)}}
 finally{h.kill()}}
async function xvRenderGo(){if(!XV.host){toast('Pilih gaya dulu.');return}const f=$('#xvFmt').value,as=f==='both'?['16:9','9:16']:[f==='cur'?XS.aspect:f];const sup=XS.custom?['16:9','9:16']:(xvStyle()&&xvStyle().supports)||['16:9','9:16'];const list=as.filter(a=>sup.includes(a));if(!list.length){toast('Gaya ini tidak mendukung format itu.');return}
 const cues=XV.meta?xvCues(XV.meta):[];if(XS.voiceSrc!=='none'&&cues.length&&xvClipsFor(XV.meta).some(c=>!c)){toast('Suara belum dibuat untuk semua bagian. Video dirender tanpa narasi.',{label:'Buat suara',fn:()=>go('xaudio','suara')})}
 xvPause();XV.cancel=false;const b=$('#xvGo');b.disabled=true;$('#xvStop').hidden=false;
 const done=[];try{for(const [k,a] of list.entries()){const t0=performance.now();let lastU=0;$('#xvInfo2').textContent=`Merender ${a} (${k+1}/${list.length})… biarkan tab ini terbuka.`;const r=await xvRenderOne(a,v=>{$('#xvProg').style.width=((k+v)/list.length*100)+'%';const now=performance.now();if(v>.03&&now-lastU>700){lastU=now;const el=(now-t0)/1000,left=el/v*(1-v);$('#xvInfo2').textContent=`Merender ${a} (${k+1}/${list.length}): ${Math.round(v*100)}% · sisa ±${fmtT(left)}. Biarkan tab ini terbuka.`}});if(!r){$('#xvInfo2').textContent='Render dibatalkan.';return null}r.took=(performance.now()-t0)/1000;
   const base=`${slugify(XS.custom?(XS.nTopic||'scene-ai'):(XS.topic||XS.style)||'explainer')}-${a.replace(':','x')}`,nm=`${base}.${r.ext}`,sn=`${base}.srt`;const url=URL.createObjectURL(r.blob);XV.out=XV.out||new Map();XV.out.set(nm,r.blob);XV.outMeta=XV.outMeta||new Map();XV.outMeta.set(nm,{aspect:a,T:r.T,W:r.W,H:r.H,ext:r.ext});if(r.srt)XV.out.set(sn,new Blob([r.srt],{type:'application/x-subrip'}));
   $('#xvOut').insertAdjacentHTML('afterbegin',`<div class="card"><div class="ch"><h3>${esc(nm)}</h3><span class="badge ok">${r.W}×${r.H} · ${fmtT(r.T)} · ${(r.blob.size/1e6).toFixed(1)} MB</span></div><video src="${url}" controls playsinline></video><p class="hint">Audio ${r.lufs>-69?'dinormalkan ke -14 LUFS':'tanpa suara'} · dirender dalam ${fmtT(r.took)}.</p><div class="btns"><button class="btn primary" data-xsave="${esc(nm)}">Simpan video</button>${r.srt?`<button class="btn" data-xsave="${esc(sn)}">Simpan subtitle (.srt)</button>`:''}</div></div>`);done.push(nm)}
  $('#xvInfo2').textContent='Selesai.';return done}
 catch(e){$('#xvInfo2').textContent=e.message;toast(e.message);return null}finally{b.disabled=false;$('#xvStop').hidden=true;$('#xvProg').style.width='0%'}}

/* --- one click: topic → text → voice → quality check → MP4 --- */
async function xvAuto(){if(!XV.host){toast('Pilih gaya dulu di Gaya › Galeri.');return}const b=$('#xvAuto');b.disabled=true;const log=m=>{$('#xvAutoLog').insertAdjacentHTML('beforeend',`<div>${esc(m)}</div>`)};$('#xvAutoLog').innerHTML='';
 try{const topic=($('#xvTopic').value||'').trim();
  if(!XS.custom&&topic&&aiOK()&&$('#xvAutoFill').checked){log('1/4 AI menulis teks tentang topik…');if(!(await xvFill('fill')))throw new Error('Teks gagal diisi. Cek Isi › Teks & topik.')}else log('1/4 Teks: memakai teks yang ada sekarang.');
  if(XS.voiceSrc!=='none'&&!(XS.voiceSrc==='edge'&&IN_ART)){log('2/4 Membuat suara narasi…');if(!(await xvVoiceAll()))throw new Error('Suara gagal dibuat. Cek Audio › Narasi.')}else log('2/4 Narasi: tanpa suara.');
  log('3/4 Cek kualitas…');const sup=XS.custom?['16:9','9:16']:(xvStyle()&&xvStyle().supports)||['16:9','9:16'];XV.qa=await xvCheck(xvFinal(),sup.includes(XS.aspect)?[XS.aspect]:sup.slice(0,1));
  if(!XV.qa.passed){const n=Object.values(XV.qa.aspects).reduce((s,v)=>s+v.issues.length,0);const fixable=XS.custom||Object.values(XV.qa.aspects).some(v=>v.issues.some(x=>x.k==='edge'||x.k==='overlap'));
   if(fixable){log(`   ${n} catatan, diperbaiki otomatis…`);try{await xvFix()}catch(e){}if(XS.voiceSrc!=='none'&&XV.meta&&xvClipsFor(XV.meta).some(c=>!c))await xvVoiceAll()}else log(`   ${n} catatan dari gaya aslinya, render tetap jalan.`)}else log('   Lolos.');
  log('4/4 Merender video…');const r=await xvRenderGo();if(r&&r.length){log('Selesai: '+r.join(', ')+'. Simpan di bawah.');go('xrender','render')}else log('Render tidak selesai.')}
 catch(e){log(e.message);toast(e.message)}finally{b.disabled=false}}

/* --- QA panel, zip, import --- */
function xvRenderQA(){const el=$('#xvQARep');if(!el)return;const r=XV.qa;if(!r){el.innerHTML='';return}
 el.innerHTML=Object.entries(r.aspects).map(([a,v])=>`<div class="card"><div class="ch"><h3>${a}</h3><span class="badge ${v.passed?'ok':'warn'}">${v.passed?'Lolos':v.issues.length+' masalah'}</span></div><p class="hint">Std piksel terendah ${v.minStd} · beda gerak tertinggi ${v.maxDiff}</p>${v.issues.length?`<ul class="xvlist">${v.issues.slice(0,40).map(x=>`<li>${esc(xvIssueTxt(x,a))}</li>`).join('')}</ul>`:''}</div>`).join('');
 const fixable=!r.passed&&(XS.custom||Object.values(r.aspects).some(v=>v.issues.some(x=>x.k==='edge'||x.k==='overlap')));$('#xvFix').hidden=!fixable}
async function xvQA(){if(!XV.src){toast('Pilih gaya dulu.');return}const sup=XS.custom?['16:9','9:16']:(xvStyle()&&xvStyle().supports)||['16:9','9:16'];const b=$('#xvQA');b.disabled=true;xvPause();
 try{XV.qa=await xvCheck(xvFinal(),sup,v=>$('#xvQAProg').style.width=(v*100)+'%');xvRenderQA();toast(XV.qa.passed?'Lolos cek kualitas.':'Ada catatan di hasil cek.')}catch(e){toast(e.message)}finally{b.disabled=false;$('#xvQAProg').style.width='0%'}}
async function xvFix(){const r=XV.qa;if(!r)return;const b=$('#xvFix');b.disabled=true;
 try{if(XS.custom){const iss=Object.entries(r.aspects).flatMap(([a,v])=>v.issues.map(x=>xvIssueTxt(x,a)));const code=xvExtract(await xvLLM(`The explainer-video scene below failed the readcheck QA gate. Fix ALL issues without changing the story: keep text inside st.safe in both 16:9 and 9:16, no text-on-text overlap over 32%, no blank or frozen frames, no JavaScript errors.\n\nISSUES:\n${iss.slice(0,30).join('\n')}\n\nSCENE:\n\`\`\`html\n${XV.src}\n\`\`\`\n\nReply with only the complete fixed HTML file in one \`\`\`html code block.`));await xvUseCustom(code)}
  else{const bad=new Set();Object.values(r.aspects).forEach(v=>v.issues.forEach(x=>{if(x.text)bad.add(String(x.text));if(x.other)bad.add(String(x.other))}));const ed=xvEd(),tg=XV.texts.filter(x=>{const cur=ed[x.v]!=null?ed[x.v]:x.v;return[...bad].some(t=>t&&(cur===t||cur.toUpperCase()===t||cur.includes(t)||t.includes(cur)))});
   if(!tg.length)throw new Error('Masalahnya ada di gaya aslinya, bukan di teks yang kamu ubah.');
   if(aiOK()){const items=tg.map((x,i)=>({i,teks:ed[x.v]!=null?ed[x.v]:x.v,maks:Math.max(4,Math.round(x.v.length*.95))}));const o=await aiJSON(`Persingkat setiap teks berikut agar muat di layar, tanpa mengubah maknanya dan tetap dalam bahasa yang sama. Panjang paling banyak sesuai "maks" karakter.\n${JSON.stringify(items)}\nBalas JSON {"texts":[{"i":0,"text":"..."}]}.`);((o&&o.texts)||[]).forEach(t=>{const x=tg[+t.i];if(x&&t.text)ed[x.v]=String(t.text).trim()})}
   else tg.forEach(x=>{const cur=ed[x.v]!=null?ed[x.v]:x.v,m=Math.max(4,Math.round(x.v.length*.95));if(cur.length>m)ed[x.v]=cur.slice(0,m-1).replace(/\s+\S*$/,'')+'…'});
   xsave();xvRenderTexts();await xvRebuild(true)}
  await xvQA()}catch(e){toast(e.message)}finally{b.disabled=false}}
async function xvZip(){if(!XV.src){toast('Pilih gaya dulu.');return}try{await loadScript(LIB.zip);const z=new JSZip(),nm=slugify(XS.custom?'scene-ai':XS.style)||'explainer';z.file('index.html',xvFinal());const cues=XV.meta?xvCues(XV.meta):[];z.file('narasi.txt',cues.map(c=>c.text).join('\n')+'\n');
 z.file('BACA-SAYA.md',`# ${nm}\n\nScene explainer-video dari Studio Shorts. Render dengan mesin aslinya (github.com/doorlessai/explainer-video, MIT).\n\n## Render\n\n1. Salin folder ini ke \`explainer-video/proyek/${nm}/\`.\n2. Dari folder explainer-video:\n\n\`\`\`bash\nnode core/render/readcheck.mjs proyek/${nm}/index.html --aspect both\npython3 core/audio/tts_align.py --script-file proyek/${nm}/narasi.txt --voice ${XS.voice} --out-wav out/${nm}-suara.wav --out-json out/${nm}.json --out-srt out/${nm}.srt\nnode core/build-film.mjs proyek/${nm}/index.html --aspect ${XS.aspect} --voice out/${nm}-suara.wav --bgm ${xvBgmOf()} --out out/${nm}.mp4\n\`\`\`\n${xvExtra()?`\nGaya peluncuran ini membaca data repo dari \`?payload=${xvExtra().payload}\`.\n`:''}`);
 const blob=await z.generateAsync({type:'blob'});await saveFile(nm+'-explainer.zip',blob)}catch(e){toast(e.message)}}
async function xvImport(f){if(!f)return;try{const t=await f.text();if(!/ExplainerStage/.test(t))throw new Error('File ini bukan scene explainer-video (tidak ada ExplainerStage).');await xvUseCustom(t,f.name);toast('Scene dimuat.');go('xisi','teks')}catch(e){toast(e.message)}}

/* --- gallery, status, wiring --- */
function xvThumb(s){const c=XV.cat,[C,R]=c.grid,[k,j]=s.th||[0,0],x=j%C,y=Math.floor(j/C),pal=(s.palette||['#222','#444']);return`background-image:url(${XVB()}thumbs/${k}.jpg),linear-gradient(135deg,${pal[0]},${pal[3]||pal[1]});background-size:${C*100}% ${R*100}%,cover;background-position:${C>1?x/(C-1)*100:0}% ${R>1?y/(R-1)*100:0}%,center`}
async function xvGallery(){const el=$('#xvGrid');try{await xvCat()}catch(e){el.innerHTML=`<div class="note"><span>${esc(e.message)}</span></div>`;return}const c=XV.cat,q=(XS.q||'').toLowerCase();
 const rec=(XS.recent||[]).filter(id=>XV.byId.has(id));if(XS.stn==='__recent'&&!rec.length)XS.stn='';$('#xvStn').innerHTML=[['','Semua',c.styles.length],...(rec.length?[['__recent','Terakhir dipakai',rec.length]]:[]),...c.stations.map(s=>[s.id,s.t,s.n])].map(([v,l,n])=>`<button class="chip${XS.stn===v?' on':''}" data-xstn="${esc(v)}">${esc(l)} <small>${n}</small></button>`).join('');
 const list=(XS.stn==='__recent'?rec.map(id=>XV.byId.get(id)):c.styles).filter(s=>(!XS.stn||XS.stn==='__recent'||s.station===XS.stn)&&(!q||[s.titleEn,s.taglineEn,s.id,s.ch||'',...(s.bestForEn||[])].join(' ').toLowerCase().includes(q)));$('#xvCount').textContent=list.length+' gaya';
 const N=XV.galN||24;el.innerHTML=list.slice(0,N).map(s=>`<button class="xvc${s.id===XS.style?' on':''}" data-xs="${esc(s.id)}"><i style="${xvThumb(s)}"></i><b>${esc(s.titleEn)}</b><span>${esc(s.taglineEn||'')}</span><small>${esc((c.stations.find(t=>t.id===s.station)||{}).t||'')} · ${s.duration||''} dtk${s.ch?' · gaya '+esc(s.ch):''}${(s.supports||[]).length===1?' · '+esc(s.supports[0]):''}</small></button>`).join('')+(list.length>N?`<button class="btn wide" style="grid-column:1/-1" data-xmore>Tampilkan ${Math.min(24,list.length-N)} gaya lagi · ${list.length-N} tersisa</button>`:'')||'<p class="hint">Tidak ada gaya yang cocok.</p>'}
function xvAbout(){const el=$('#xvAbout');const s=xvStyle();if(!s){el.innerHTML='<p class="hint">Pilih gaya dulu di Galeri.</p>';return}
 el.innerHTML=`<div class="card"><div class="xvhero" style="${xvThumb(s)}"></div><h3>${esc(s.titleEn)}</h3><p>${esc(s.taglineEn||'')}</p><div class="kv"><span>Kategori</span><span>${esc((XV.cat.stations.find(t=>t.id===s.station)||{}).t||'')}</span><span>Demo</span><span>${esc(s.demoTitleEn||'')}</span><span>Durasi asli</span><span>${s.duration||''} detik</span><span>Format</span><span>${esc((s.supports||[]).join(', '))}</span><span>Musik</span><span>${esc(s.bgm||'')}</span>${s.ch?`<span>Terinspirasi</span><span>${esc(s.ch)}${s.chs?' ('+esc(s.chs)+' pelanggan)':''}</span>`:''}</div>
 <div class="xvpal">${(s.palette||[]).map(p=>`<i style="background:${esc(p)}" title="${esc(p)}"></i>`).join('')}</div></div>
 ${(s.bestForEn||[]).length?`<div class="card"><h3>Cocok untuk</h3><ul class="xvlist">${s.bestForEn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${(s.tech||[]).length?`<div class="card"><h3>Teknik visual</h3><ul class="xvlist">${s.tech.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}`}
function xvStatus(){const el=$('#xvStatus');if(!el)return;const s=xvStyle(),cues=XV.meta?xvCues(XV.meta):[],cl=XV.meta?xvClipsFor(XV.meta):[],ready=cl.filter(Boolean).length,sup=XS.custom?['16:9','9:16']:(s&&s.supports)||['16:9','9:16'];
 el.innerHTML=`<button class="pill" data-go="xgaya/galeri">${esc(XS.custom?'Scene AI':s?s.titleEn:'Pilih gaya')}</button>${['16:9','9:16'].map(a=>`<button class="pill${XS.aspect===a?' ok':''}" data-xasp="${a}"${sup.includes(a)?'':' disabled'}>${a}</button>`).join('')}${cues.length?`<button class="pill ${XS.voiceSrc==='none'?'':ready===cues.length?'ok':'warn'}" data-go="xaudio/suara">${XS.voiceSrc==='none'?'Tanpa narasi':'Suara '+ready+'/'+cues.length}</button>`:''}<button class="pill" data-go="xaudio/musik">Musik: ${esc(xvBgmOf()==='none'?'tanpa':xvBgmOf())}</button>`;$('#xvTitle').textContent=XS.custom?'Scene AI':s?s.titleEn:'Explainer 3D'}
function xvControls(){const v=$('#xvVSrc');if(!v)return;v.innerHTML=[['edge','Edge (gratis)'],['none','Tanpa suara']].map(([k,l])=>`<button class="${XS.voiceSrc===k?'on':''}" data-xvs="${k}">${l}</button>`).join('');
 $('#xvEdgeBox').hidden=XS.voiceSrc!=='edge';$('#xvSpkHint').hidden=XS.voiceSrc!=='speko';$('#xvEdgeNote').hidden=!(XS.voiceSrc==='edge'&&IN_ART);$('#xvVoice').innerHTML=optsHTML(EDGE_VOICES,XS.voice);$('#xvRate').value=XS.rate;$('#xvRate').parentElement.querySelector('output').textContent=`${XS.rate>0?'+':''}${XS.rate}%`;
 const sb=xvStyle()&&xvStyle().bgm;$('#xvBgm').innerHTML=optsHTML([['',`Bawaan gaya${sb?' ('+sb+')':''}`],...XV_BGM],XS.bgm);$('#xvBgmVol').value=XS.bgmVol;$('#xvBgmVol').parentElement.querySelector('output').textContent=Math.round(XS.bgmVol*100)+'%';$('#xvSfx').checked=XS.sfx;$('#xvSfxVol').value=XS.sfxVol;$('#xvSfxVol').parentElement.querySelector('output').textContent=Math.round(XS.sfxVol*100)+'%';
 $('#xvSfxN').textContent=XV.meta?`${(XV.meta.events||[]).length} efek di adegan ini`:'';$('#xvLang').value=XS.lang;$('#xvTopic').value=XS.topic||'';$('#xvFmt').value=XS.fmt;$('#xvRes').value=XS.res;$('#xvNTopic').value=XS.nTopic||'';$('#xvNDur').value=String(XS.nDur||30);$('#xvNLang').value=XS.nLang||'Indonesia';
 $('#xvRStyle').innerHTML=optsHTML(XV_LAUNCH,XV_LAUNCH.some(x=>x[0]===XS.style)?XS.style:XV_LAUNCH[0][0]);if(XS.repo&&!$('#xvRN').value)xvRepoForm(XS.repo);$('#xvNEdit').hidden=!XS.custom}
async function xvOpen(){xvFit();if(XV.opened)return;XV.opened=true;xvControls();try{await xvCat()}catch(e){XV.opened=false;$('#xvEmpty').hidden=false;$('#xvEmpty').querySelector('b').textContent='Mesin belum siap';$('#xvEmpty').querySelector('span').textContent=e.message;return}
 if(XS.custom){const c=await idbGet('media','xv:custom').catch(()=>null);if(c&&c.code){if(c.base)XS.style=c.base;await xvUseCustom(c.code,c.label).catch(e=>toast(e.message));return}XS.custom=false}
 if(XS.style)await xvLoad(XS.style).catch(e=>toast(e.message));else{$('#xvEmpty').hidden=false}xvStatus()}
function xvOnSection(sec,sub){if(sec==='xgaya'){if(sub==='tentang')xvAbout();else xvGallery()}if(sec==='xisi')xvRenderTexts();if(sec==='xaudio'||sec==='xrender'||sec==='xisi')xvControls();if(sec==='xrender')xvRenderQA()}
{document.head.insertAdjacentHTML('beforeend','<style>.xvcnt{margin-left:auto;flex:none;font-style:normal;font-size:12px;color:var(--mute);font-variant-numeric:tabular-nums}.xvcnt.warn{color:var(--warn);font-weight:700}</style>');
 if(!$('#xvAuto'))$('#sec-xrender [data-sub="render"]').insertAdjacentHTML('afterbegin','<div class="card"><h3>Buat video otomatis</h3><p class="hint">Satu tombol untuk semua langkah: AI mengisi teks dari topik di Isi › Teks & topik, suara narasi dibuat, kualitas dicek dan diperbaiki bila perlu, lalu video dirender dengan format di bawah.</p><label class="tog"><span>Isi teks dengan AI dulu<small>Matikan kalau teksnya sudah kamu tulis sendiri</small></span><input type="checkbox" class="sw-t" id="xvAutoFill" checked></label><div class="btns"><button class="btn primary" id="xvAuto">Buat video otomatis</button></div><div class="xvlog" id="xvAutoLog"></div></div>');}
{const sb=$('#xscreenbox');new ResizeObserver(()=>{if(S.APPMODE==='xv')xvFit()}).observe(sb);
 $('#xPlayBtn').addEventListener('click',()=>XV.play?xvPause():xvPlay());
 $('#xScrub').addEventListener('input',e=>{if(!XV.host)return;xvPause();XV.scrubbing=true;xvDraw(+e.target.value/1000*(XV.plan?XV.plan.total:XV.host.dur));XV.scrubbing=false});
 $('#xvStatus').addEventListener('click',async e=>{const b=e.target.closest('[data-xasp]');if(!b||b.disabled||XS.aspect===b.dataset.xasp)return;xvPause();XS.aspect=b.dataset.xasp;xsave();xvBusy(true,'Mengganti format…');try{xvFit();await xvRebuild(true)}catch(er){toast(er.message)}finally{xvBusy(false)}});
 $('#xvGrid').addEventListener('click',async e=>{if(e.target.closest('[data-xmore]')){XV.galN=(XV.galN||24)+24;xvGallery();return}const b=e.target.closest('[data-xs]');if(!b)return;try{await xvLoad(b.dataset.xs);$$('#xvGrid .xvc').forEach(x=>x.classList.toggle('on',x===b));toast('Gaya dipilih. Ganti teksnya di Isi.',{label:'Buka Isi',fn:()=>go('xisi','teks')})}catch(er){toast(er.message)}});
 $('#xvStn').addEventListener('click',e=>{const b=e.target.closest('[data-xstn]');if(!b)return;XS.stn=b.dataset.xstn;XV.galN=24;xsave();xvGallery()});
 $('#xvQ').addEventListener('input',e=>{XS.q=e.target.value;XV.galN=24;clearTimeout(xvGallery.t);xvGallery.t=setTimeout(()=>{xsave();xvGallery()},180)});
 $('#xvTexts').addEventListener('input',e=>{const el=e.target.closest('[data-xt]');if(!el)return;const x=XV.texts[+el.dataset.xt];if(!x)return;const ed=xvEd();if(el.value===x.v)delete ed[x.v];else ed[x.v]=el.value;const c=$(`#xvTexts [data-xc="${el.dataset.xt}"]`);if(c){c.textContent=el.value.length+'/'+x.v.length;c.classList.toggle('warn',el.value.length>x.v.length*1.3+3)}xsave();xvSoon()});
 $('#xvTopic').addEventListener('input',e=>{XS.topic=e.target.value;xsave()});$('#xvLang').addEventListener('change',e=>{XS.lang=e.target.value;const pre={Indonesia:'id-ID',Inggris:'en-',Jawa:'jv-ID',Sunda:'su-ID',Melayu:'ms-MY'}[XS.lang],def={Indonesia:'id-ID-ArdiNeural',Inggris:'en-US-AndrewMultilingualNeural',Jawa:'jv-ID-DimasNeural',Sunda:'su-ID-JajangNeural',Melayu:'ms-MY-OsmanNeural'}[XS.lang];if(pre&&!XS.voice.startsWith(pre)){XS.voice=def;xvControls();xvReplan();XV.mix=null;xvStatus();toast('Suara narasi disesuaikan ke bahasa '+XS.lang+'.')}xsave()});
 $('#xvFill').addEventListener('click',()=>xvFill('fill'));$('#xvTr').addEventListener('click',()=>xvFill('tr'));
 $('#xvReset').addEventListener('click',async()=>{XS.ed[XS.style]={};xsave();xvRenderTexts();try{await xvRebuild(true)}catch(e){toast(e.message)}});
 $('#xvBackStyle').addEventListener('click',async()=>{if(!XS.style)return;try{await xvLoad(XS.style)}catch(e){toast(e.message)}});
 $('#xvVSrc').addEventListener('click',e=>{const b=e.target.closest('[data-xvs]');if(!b)return;XS.voiceSrc=b.dataset.xvs;xsave();xvControls();xvReplan();XV.mix=null;xvStatus()});
 $('#xvVoice').addEventListener('change',e=>{XS.voice=e.target.value;xsave();xvReplan();XV.mix=null;xvStatus()});
 $('#xvRate').addEventListener('input',e=>{XS.rate=+e.target.value;e.target.parentElement.querySelector('output').textContent=`${XS.rate>0?'+':''}${XS.rate}%`;xsave()});
 $('#xvRate').addEventListener('change',()=>{xvReplan();XV.mix=null;xvStatus()});
 $('#xvVGo').addEventListener('click',xvVoiceAll);
 $('#xvVPlay').addEventListener('click',()=>{go('xaudio','suara');xvPlay()});
 $('#xvBgm').addEventListener('change',e=>{XS.bgm=e.target.value;xsave();XV.mix=null;xvStatus()});
 $('#xvBgmVol').addEventListener('input',e=>{XS.bgmVol=+e.target.value;e.target.parentElement.querySelector('output').textContent=Math.round(XS.bgmVol*100)+'%';xsave();XV.mix=null});
 $('#xvBgmTest').addEventListener('click',async()=>{const st=xvBgmOf();if(st==='none'){toast('Musik dimatikan.');return}const [L,R]=xvBgm(st,8);const b=ac().createBuffer(2,L.length,XSR);b.copyToChannel(L,0);b.copyToChannel(R,1);xvPlayBuf(b)});
 $('#xvSfx').addEventListener('change',e=>{XS.sfx=e.target.checked;xsave();XV.mix=null});
 $('#xvSfxVol').addEventListener('input',e=>{XS.sfxVol=+e.target.value;e.target.parentElement.querySelector('output').textContent=Math.round(XS.sfxVol*100)+'%';xsave();XV.mix=null});
 $('#xvSfxTry').innerHTML=XV_SFX.map(s=>`<button class="chip" data-xsfx="${s}">${s.replace('_',' ')}</button>`).join('');
 $('#xvSfxTry').addEventListener('click',e=>{const b=e.target.closest('[data-xsfx]');if(!b)return;const [L,R]=xvSfx(b.dataset.xsfx,7);const bf=ac().createBuffer(2,L.length,XSR);bf.copyToChannel(L,0);bf.copyToChannel(R,1);xvPlayBuf(bf)});
 $('#xvRepoGet').addEventListener('click',xvRepoGet);$('#xvRCai').addEventListener('click',xvRepoCaps);$('#xvRGo').addEventListener('click',xvRepoGo);
 $('#xvNGo').addEventListener('click',xvDirect);$('#xvNStop').addEventListener('click',()=>{if(XV.dir)XV.dir.abort();XV.cancel=true});$('#xvNApply').addEventListener('click',xvChange);
 ['xvNTopic','xvNDur','xvNLang'].forEach(i=>$('#'+i).addEventListener('change',()=>{XS.nTopic=$('#xvNTopic').value;XS.nDur=+$('#xvNDur').value;XS.nLang=$('#xvNLang').value;xsave()}));
 $('#xvFmt').addEventListener('change',e=>{XS.fmt=e.target.value;xsave()});$('#xvRes').addEventListener('change',e=>{XS.res=e.target.value;xsave()});
 $('#xvGo').addEventListener('click',xvRenderGo);$('#xvAuto').addEventListener('click',xvAuto);$('#xvStop').addEventListener('click',()=>{XV.cancel=true});
 $('#xvOut').addEventListener('click',e=>{const b=e.target.closest('[data-xsave]');if(!b)return;const bl=XV.out&&XV.out.get(b.dataset.xsave);if(bl)saveFile(b.dataset.xsave,bl)});
 $('#xvQA').addEventListener('click',xvQA);$('#xvFix').addEventListener('click',xvFix);$('#xvZip').addEventListener('click',xvZip);$('#xvImp').addEventListener('change',e=>{xvImport(e.target.files[0]);e.target.value=''});
 window.__xv={open:xvOpen,pause:xvPause,onSection:xvOnSection,toggle:()=>XV.play?xvPause():xvPlay(),host:xvHost,doc:xvDoc,XV,XS:()=>XS,load:xvLoad,check:xvCheck,mix:xvMix,sfx:xvSfx,bgm:xvBgm,lufs:xvLufs,renderOne:xvRenderOne,voice:xvVoiceAll,lits:xvLits,apply:xvApply,useCustom:xvUseCustom,plan:()=>XV.plan}}
if(S.APPMODE==='xv'){xvOpen().then(()=>{const b=document.querySelector('#subnav .on');xvOnSection(S.NAV.sec,b&&b.dataset.sub)})}
}
