/* Studio Shorts · one process at a time. While a long task runs (render, voices, AI writing, downloads…), every other
   action button is locked and a status bar shows what is running, for how long, and a cancel button when the task has one.
   Jobs are found three ways: the app's own busy overlay (#busy), an action button that disables itself or turns into
   "…"/"Batal" right after a click, and explicit calls from modules (window.__job.start(label).end()). */
{const S=window.__SSI;if(!S)throw new Error('Studio Shorts belum siap.');
const {$,toast}=S;
const JOBS=[];let t0=0,tick=null,watch=null,busyJob=null;
const FREE_TXT=/^\s*(salin|copy|lihat|tutup|batal|hentikan|stop|urungkan|mengerti|kembali|←)/i;
const CANCEL_TXT=/^\s*(batal|hentikan|stop)\b/i;
const isAction=b=>b&&b.matches&&(b.matches('button.btn, label.drop')||b.matches('button.start:not([data-go])'));
const isFree=b=>!b||b.closest('#jobBar')||b.matches('[data-go],[data-spgo],[data-mode],#cancelBtn,#aiStop,.job-own')||FREE_TXT.test(b.textContent||'');
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const top=()=>JOBS[JOBS.length-1];
function cancelOf(j){if(!j)return null;if(j.cancel)return j.cancel;
 if(j.own&&j.own.isConnected&&CANCEL_TXT.test(j.own.textContent))return()=>j.own.click();
 for(const id of['#cancelBtn','#aiStop']){const b=$(id);if(b&&!b.hidden&&b.offsetParent)return()=>b.click()}return null}
const setTxt=(el,t)=>{if(el&&el.textContent!==t)el.textContent=t};const setHid=(el,h)=>{if(el&&el.hidden!==h)el.hidden=h};
function paint(){const bar=$('#jobBar');if(!bar)return;const j=top();if(document.body.hasAttribute('data-joblock')!==!!j)document.body.toggleAttribute('data-joblock',!!j);setHid(bar,!j);if(!j)return;
 setTxt($('#jobT'),j.label);setTxt($('#jobS'),fmt((performance.now()-t0)/1000));const c=cancelOf(j);setHid($('#jobX'),!c);
 document.querySelectorAll('button.job-own').forEach(b=>{if(!JOBS.some(x=>x.own===b))b.classList.remove('job-own')});JOBS.forEach(x=>{if(x.own&&x.own.isConnected)x.own.classList.add('job-own')})}
function start(label,o={}){if(!JOBS.length)document.querySelectorAll('button.btn').forEach(b=>b.classList.toggle('job-free',FREE_TXT.test(b.textContent||'')));const h={label:String(label||'Memproses…'),cancel:o.cancel||null,own:o.own||null,src:o.src||'api',text0:o.text0,end(){end(h)},set(t){h.label=String(t);paint()}};
 if(!JOBS.length)t0=performance.now();JOBS.push(h);if(!tick)tick=setInterval(()=>{sweep();paint()},500);paint();return h}
function end(h){const i=JOBS.indexOf(h);if(i>=0)JOBS.splice(i,1);if(!JOBS.length&&tick){clearInterval(tick);tick=null}paint()}
/* a generic job ends when its button is back to how it was, or is gone from the page */
function sweep(){for(const j of JOBS.slice()){if(j.src!=='btn')continue;const b=j.own;if(!b.isConnected||b.hidden||(!b.disabled&&b.textContent===j.text0))end(j)}}
/* block other actions while something runs */
function guard(e){const b=e.target.closest&&e.target.closest('button, label.drop');if(!b)return;
 if(JOBS.length){if(isAction(b)&&!isFree(b)){e.preventDefault();e.stopImmediatePropagation();const bar=$('#jobBar');if(bar){bar.classList.remove('nudge');void bar.offsetWidth;bar.classList.add('nudge')}
   toast(`Tunggu dulu: "${top().label}" belum selesai.`)}return}
 if(isAction(b)&&!isFree(b)&&b.tagName==='BUTTON'&&!b.closest('[data-ownjob]'))watch={b,text0:b.textContent,dis0:b.disabled,t:performance.now()}}
['click','pointerdown'].forEach(ev=>document.addEventListener(ev,e=>{if(ev==='pointerdown'){if(JOBS.length){const b=e.target.closest&&e.target.closest('button, label.drop');if(b&&isAction(b)&&!isFree(b)){e.preventDefault();e.stopImmediatePropagation()}}return}guard(e)},true));
document.addEventListener('change',e=>{if(JOBS.length&&e.target.matches('input[type=file]')){e.stopImmediatePropagation();e.target.value='';toast(`Tunggu dulu: "${top().label}" belum selesai.`)}},true);
function look(){if(watch&&!JOBS.some(j=>j.own===watch.b)){const w=watch,b=w.b;if(performance.now()-w.t>2500){watch=null}
  else if((b.disabled&&!w.dis0)||(b.textContent!==w.text0&&/…|\.\.\.|batal|hentikan/i.test(b.textContent))){watch=null;
   const lab=/…|\.\.\./.test(b.textContent)?b.textContent.trim():w.text0.trim();start(lab,{own:b,src:'btn',text0:w.text0})}}
 const bz=$('#busy');if(bz){const on=!bz.hidden;const t=($('#busyT')&&$('#busyT').textContent.trim())||'Memproses…';
  if(on&&!busyJob)busyJob=start(t,{src:'busy'});else if(on&&busyJob&&busyJob.label!==t)busyJob.set(t);else if(!on&&busyJob){const j=busyJob;busyJob=null;end(j)}}
 sweep();paint()}
new MutationObserver(recs=>{if(recs.every(r=>{const n=r.target.nodeType===1?r.target:r.target.parentElement;return n&&n.closest&&n.closest('#jobBar')}))return;look()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','hidden']});
addEventListener('beforeunload',e=>{if(JOBS.length){e.preventDefault();e.returnValue=''}});
/* UI */
document.head.insertAdjacentHTML('beforeend',`<style>
#jobBar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;max-width:min(560px,calc(100vw - 24px));padding:10px 12px 10px 14px;border-radius:999px;background:#15171a;color:#fff;box-shadow:0 10px 30px rgb(0 0 0/.3);font-size:13.5px}
#jobBar[hidden]{display:none}#jobBar .sp{width:16px;height:16px;flex:none;border-radius:50%;border:2.5px solid rgb(255 255 255/.25);border-top-color:#ffd23f;animation:jobspin .8s linear infinite}
#jobBar b{font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#jobBar small{opacity:.7;white-space:nowrap}
#jobBar button{flex:none;border:0;border-radius:999px;padding:6px 12px;background:#e8452c;color:#fff;font:600 12.5px/1 inherit;cursor:pointer}
#jobBar.nudge{animation:jobnudge .35s}
@keyframes jobspin{to{transform:rotate(360deg)}}@keyframes jobnudge{0%,100%{transform:translateX(-50%)}25%{transform:translateX(calc(-50% - 8px))}75%{transform:translateX(calc(-50% + 8px))}}
body[data-joblock] button.btn:not(.job-own):not(.job-free):not(#cancelBtn):not(#aiStop):not([data-spgo]),body[data-joblock] label.drop{opacity:.42;cursor:not-allowed;filter:saturate(.4)}
body[data-joblock] button.job-own{box-shadow:0 0 0 3px rgb(255 210 63/.6)}
@media(max-width:700px){#jobBar{bottom:calc(70px + env(safe-area-inset-bottom))}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="jobBar" role="status" aria-live="polite" hidden><span class="sp"></span><b id="jobT"></b><small>· <span id="jobS">0:00</span> · tunggu sampai selesai</small><button id="jobX" type="button" hidden>Batal</button></div>`);
$('#jobX').addEventListener('click',()=>{const c=cancelOf(top());if(c)c()});
/* free-text buttons (Salin, Batal…) stay usable: mark them so the dim style skips them */
setInterval(()=>{if(!JOBS.length)return;document.querySelectorAll('button.btn').forEach(b=>b.classList.toggle('job-free',FREE_TXT.test(b.textContent||'')))},700);
window.__job={start,active:()=>!!JOBS.length,label:()=>top()&&top().label};
}
