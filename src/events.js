/* ================= render, events, boot ================= */
const VIEWS={today:viewToday,upcoming:viewUpcoming,inbox:viewInbox,areas:viewAreas,area:()=>viewArea(S.arg),project:()=>viewProject(S.arg),timeline:viewTimeline,brain:viewBrain,review:viewReview,settings:viewSettings,money:viewMoneyPage};
let raf=0;function render(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;draw()})}
let lastView='';
function draw(){const el=document.getElementById('view');if(!el)return;tlBefore();dcBefore();
  const key=S.view+'/'+(S.arg||'');
  document.documentElement.dataset.theme=S.meta.theme&&S.meta.theme!=='auto'?S.meta.theme:'';
  const sh=shellHtml();document.getElementById('side').innerHTML=sh.side;document.getElementById('tabbar').innerHTML=sh.tabs;
  const fn=VIEWS[S.view]||viewToday;let html;try{html=fn()}catch(err){console.error(err);html=`<div class="empty-note">Something went wrong drawing this page. <button class="btn sm" data-go="today">Back to Today</button></div>`}
  el.innerHTML=html;el.className=['project','timeline'].includes(S.view)||S.view==='project'?'wide':'';
  document.getElementById('main').className=['project','timeline','areas'].includes(S.view)?'wide':'';
  if(key!==lastView){el.classList.add('enter');setTimeout(()=>el.classList.remove('enter'),500);lastView=key}
  const fab=document.getElementById('fab');if(fab)fab.hidden=!(typeof MC!=='undefined'&&MC.url&&['today','money'].includes(S.view));
  tlAfter();dcAfter();drawTimer();
  if(S.view==='brain'&&S.focusSearch){const q=document.getElementById('bq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}S.focusSearch=false}
  document.title=(S.view==='today'?'':({inbox:'Inbox',areas:'Areas',area:S.arg,project:S.projects[S.arg]?.name,timeline:'Timeline',brain:'Second brain',review:'Weekly review',settings:'Settings',money:'Money',upcoming:'Upcoming'}[S.view]||'')+' · ')+APP}
function go(view,arg=null){if(view==='plus'){openCapture();return}S.view=view;S.arg=arg;if(view!=='project')S.sub.pmode=S.sub.pmode;
  try{history.replaceState(null,'','#'+view+(arg?'/'+encodeURIComponent(arg):''))}catch{}render();window.scrollTo({top:0});if(view==='money'&&typeof moneyLoad==='function')moneyLoad()}
function readHash(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return false;if(h.split('=')[0]==='log'){S.view='money';S.pendingLog=h.split('=')[1]||'';return true}
  const [v,...rest]=h.split('/');if(VIEWS[v]){S.view=v;S.arg=rest.join('/')||null;return true}return false}

/* ---------- toast, sound, confetti ---------- */
function toast(html,undo,label){const box=document.getElementById('toasts');const d=document.createElement('div');d.className='toast';
  d.innerHTML=`<span>${html}</span>${undo?`<button type="button">${label||'Undo'}</button>`:''}`;
  if(undo)d.querySelector('button').onclick=()=>{undo();d.remove()};
  box.appendChild(d);while(box.children.length>1)box.firstChild.remove();setTimeout(()=>d.remove(),undo?6500:3800)}
let actx=null;
function tone(freqs,dur=.09,gap=.07){if(!soundOn)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t0=actx.currentTime;
  freqs.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0+i*gap);g.gain.linearRampToValueAtTime(.08,t0+i*gap+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+i*gap+dur);o.connect(g).connect(actx.destination);o.start(t0+i*gap);o.stop(t0+i*gap+dur+.02)})}catch{}}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch{}}
function burst(ev,big){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=document.createElement('canvas');c.className='fx';document.body.appendChild(c);const dpr=devicePixelRatio||1;c.width=innerWidth*dpr;c.height=innerHeight*dpr;
  const x=ev&&ev.clientX?ev.clientX:innerWidth/2,y=ev&&ev.clientY?ev.clientY:innerHeight/3;const ctx=c.getContext('2d');ctx.scale(dpr,dpr);
  const cs=getComputedStyle(document.documentElement);const cols=['--accent','--green','--orange','--pink','--teal','--yellow'].map(k=>cs.getPropertyValue(k).trim());
  const ps=Array.from({length:big?90:22},()=>({x,y,vx:(Math.random()-.5)*(big?14:7),vy:-Math.random()*(big?12:6)-2,s:Math.random()*5+3,c:cols[Math.random()*cols.length|0],r:Math.random()*6}));
  let f=0;(function tick(){ctx.clearRect(0,0,innerWidth,innerHeight);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.98;p.r+=.2;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.globalAlpha=Math.max(0,1-f/60);ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);ctx.restore()});
    if(++f<60)requestAnimationFrame(tick);else c.remove()})()}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-go],[data-view]');if(nav&&!e.target.closest('.sheet')){go(nav.dataset.go||nav.dataset.view,nav.dataset.arg||null);return}
  const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,id=el.dataset.id;const td=today();
  if(a==='close-sheet'){if(e.target===el)closeSheet();return}
  if(a==='close-sheet-btn'){closeSheet();render();return}
  if(a==='seg'){const w=el.closest('.seg');if(!w)return;w.dataset.v=id;w.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    if(w.id==='n-where'){['p','a','r'].forEach(k=>{const x=document.getElementById('n-where-'+k);if(x)x.hidden=({p:'projects',a:'areas',r:'resources'})[k]!==id})}
    if(w.id==='cap-area')capPreview();
    if(w.id==='e-area'){const sel=document.getElementById('e-project');if(sel){const cur=sel.value;sel.innerHTML=projOptions(cur,id||'');}}
    return}
  if(a==='dow'){el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');return}
  /*@@MONEY_CLICK@@*/
  switch(a){
    case 'capture':openCapture({area:el.dataset.area||(S.view==='area'?S.arg:''),project:el.dataset.project||(S.view==='project'?S.arg:'')});return;
    case 'cap-mode':S.cap.mode=id;{const txt=document.getElementById('cap-text').value;const area=segVal('cap-area');openCapture({mode:id,text:txt,area,project:S.cap.project})}return;
    case 'done':completeTask(id,e);if(S.flow&&document.querySelector('.sheet')){S.flow.k==='plan'?openPlan(S.flow.step):null}return;
    case 'edit':openTaskSheet(id);return;
    case 'win':{const r=toggleWin(id);if(S.flow?.k==='plan'){setTimeout(()=>openPlan(1),30);return}
      if(el.closest('.quick')&&r!=='full'){const on=r==='on';el.classList.toggle('on',on);el.lastChild.textContent=on?'In top 3':'Top 3';
        const d=el.parentElement.querySelector('[data-act="qs-today"]');if(on&&d){el.parentElement.querySelectorAll('.on').forEach(x=>{if(x!==el)x.classList.remove('on')});d.classList.add('on')}
        if(on){const due=document.getElementById('e-due');const t2=S.tasks[id];if(due&&t2)due.value=t2.due||today();
          const seg=document.getElementById('e-pri');if(seg){seg.dataset.v='1';seg.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.id==='1')))}}}return}
    case 'win-tm':{const t=S.tasks[id];const tm=addDays(td,1);if(!t)return;if(t.mustWinOn===tm)saveTask({...t,mustWinOn:null,todayOn:null});else{if(tasks().filter(x=>x.mustWinOn===tm).length>=3){toast('Three is enough for tomorrow.');return}saveTask({...t,mustWinOn:tm,todayOn:tm,status:'next'})}setTimeout(()=>openShutdown(2),30);return}
    case 'start':startTimer(id,2);return;
    case 'timer-done':{const t=S.tasks[id];setTimer(null);if(t&&t.status!=='done')completeTask(id);return}
    case 'timer-more':setTimer({...T,until:Date.now()+15*60000,mins:15,rang:false});return;
    case 'timer-stop':setTimer(null);toast('Stopped.');return;
    case 'del':{const t=S.tasks[id];deleteTask(id);toast(`Deleted "${esc(t.title)}"`,()=>saveTask(t));return}
    case 'qs-today':moveTo(id,td);closeSheet();toast('Moved to today');return;
    case 'qs-tomorrow':moveTo(id,addDays(td,1));closeSheet();toast('Moved to tomorrow');return;
    case 'qs-nextweek':moveTo(id,addDays(weekStart(),7));closeSheet();toast('Moved to next Monday');return;
    case 'qs-someday':toSomeday(id);closeSheet();toast('Parked in Someday');return;
    case 'task-note':{const t=S.tasks[id];if(!t)return;const n=saveNote(newNoteObj({title:t.title,body:t.notes||'',cat:areaOf(t),projectId:t.projectId||null}));deleteTask(id);closeSheet();toast('Moved to your second brain',()=>{deleteNote(n.id);saveTask(t)});return}
    case 'del-armed':{if(delArmed!==id){delArmed=id;el.textContent='Tap again to delete';return}delArmed=null;const form=el.closest('form');const k=form.dataset.form;
      if(k==='task'){const t=S.tasks[id];const kids=tasks().filter(x=>x.parentId===id);kids.forEach(x=>deleteTask(x.id));deleteTask(id);toast(`Deleted "${esc(t.title)}"`,()=>{saveTask(t);kids.forEach(x=>saveTask(x))})}
      else if(k==='note'){const n=S.notes[id];deleteNote(id);toast('Note deleted',()=>saveNote(n))}
      else{const p=S.projects[id];const ts=projTasks(id);ts.forEach(t=>deleteTask(t.id));deleteProject(id);go('areas');toast(`Deleted ${esc(p.name)} and ${ts.length} steps`,()=>{saveProject(p);ts.forEach(t=>saveTask(t))})}
      closeSheet();return}
    case 'triage':openTriage(activeTasks().filter(t=>t.due&&t.due<td),'Decide each overdue task');return;
    case 'triage-missed':openTriage(openTasks().filter(t=>isMissed(t)&&t.due===td),'Missed time slots','Their time passed. Move each one to a new slot or day.');return;
    case 'tri':triApply(id,el.dataset.d,el);return;
    case 'open-plan':openPlan(0);return;
    case 'plan-step':{const n=+id;if(n>2){finishPlan();return}openPlan(n);return}
    case 'open-shutdown':openShutdown(0);return;
    case 'shut-step':{const n=+id;if(S.flow?.step===1&&n===2){const v=document.getElementById('dump')?.value||'';const da=segVal('dump-area');const lines=v.split('\n').map(x=>x.trim()).filter(Boolean);
      if(lines.some(l=>!hasChannel(parseQuick(l,{cat:da})))){const w=document.getElementById('dump-area-wrap');if(w){w.classList.remove('need');void w.offsetWidth;w.classList.add('need')}toast('Pick a channel for these, or add +channel to each line.');return}
      const made=lines.map(l=>addFromText(l,{cat:da}));if(made.length)toast(`${plural(made.length,'item')} filed`)}
      if(n>2){finishShutdown();return}openShutdown(n);return}
    case 'layout':{const n=autoLayout();toast(n?`Fitted ${plural(n,'task')} into free time slots. They show in your calendar.`:'Your day already fits.');if(S.flow?.k==='plan')setTimeout(()=>openPlan(2),50);return}
    case 'process':openProcess();return;
    case 'pr':processApply(id,el.dataset.d);return;
    case 'pn':{const n=S.notes[id];if(!n)return;const d=el.dataset.d;
      if(d==='trash'){deleteNote(id);toast('Note deleted',()=>saveNote(n))}
      else if(d==='task'){noteToTask(id);return}
      else{const area=segVal('pn-area');const pid=document.getElementById('pn-proj').value;const topic=document.getElementById('pn-topic').value.trim();
        if(!area&&!pid&&!topic){toast('Pick an area, a project or a topic.');return}saveNote({...n,cat:pid?null:area||null,projectId:pid||null,topic:!area&&!pid?topic:null})}
      setTimeout(openProcess,120);return}
    case 'file':{const area=el.dataset.area;if(el.dataset.kind==='t'){const t=S.tasks[id];saveTask({...t,cat:area,projectId:t.projectId&&areaOfProject(S.projects[t.projectId])===area?t.projectId:null,status:isIdeas(area)?'someday':'next'});toast(`Filed to <b>${esc(area)}</b>`,()=>saveTask(t))}
      else{const n=S.notes[id];saveNote({...n,cat:area});toast(`Note filed to <b>${esc(area)}</b>`,()=>saveNote(n))}return}
    case 'to-note':{const t=S.tasks[id];const n=saveNote(newNoteObj({title:t.title,body:t.notes||''}));deleteTask(id);toast('Kept as a note',()=>{deleteNote(n.id);saveTask(t)});return}
    case 'note-task':noteToTask(id);return;
    case 'open-note':S.sub.noteEdit=null;openNote(id);return;
    case 'note-edit':S.sub.noteEdit=id;{const f=el.closest('form');const keep={t:document.getElementById('n-title').value,s:document.getElementById('n-sum').value};openNote(id);document.getElementById('n-title').value=keep.t;document.getElementById('n-sum').value=keep.s;document.getElementById('n-body')?.focus()}return;
    case 'note-pin':{const n=S.notes[id];saveNote({...n,pinned:!n.pinned});el.style.color=!n.pinned?'var(--orange)':'';return}
    case 'note-archive':{const n=S.notes[id];saveNote({...n,archived:!n.archived});closeSheet();toast(n.archived?'Back in your notes':'Archived. Still searchable.',()=>saveNote(n));return}
    case 'new-note':openNote(null,{cat:el.dataset.area||null,projectId:el.dataset.project||null});return;
    case 'distil':S.sub.noteEdit=null;openNote(id);setTimeout(()=>document.getElementById('n-sum')?.focus(),80);return;
    case 'bf':S.sub.bf=id;S.sub.barea='';S.sub.btopic='';render();return;
    case 'barea':S.sub.barea=S.sub.barea===id?'':id;render();return;
    case 'btopic':S.sub.btopic=S.sub.btopic===id?'':id;render();return;
    case 'brain-area':S.sub.bf='all';S.sub.barea=id;go('brain');return;
    case 'open-project':S.sub.pmode=S.sub.pmode||'list';go('project',id);return;
    case 'edit-project':openProjectSheet(id);return;
    case 'new-project':openProjectSheet(null,{area:el.dataset.area||(S.view==='area'?S.arg:'Work')});return;
    case 'archive-project':{const p=S.projects[id];saveProject({...p,archived:!p.archived});closeSheet();go('areas');toast(p.archived?`Restored ${esc(p.name)}`:`Archived ${esc(p.name)}. Its notes move to the Archive.`,()=>saveProject(p));return}
    case 'ph-add':document.getElementById('p-phases').insertAdjacentHTML('beforeend',`<div style="display:flex;gap:6px"><input data-ph="ph_${uid()}" value="" placeholder="Phase name" style="flex:1;border:0;background:var(--sunk);border-radius:10px;padding:9px 12px"></div>`);document.querySelector('#p-phases div:last-child input').focus();return;
    case 'ph-del':el.parentElement.remove();return;
    case 'pmode':S.sub.pmode=id;render();return;
    case 'show-done':S.sub.showDone=!S.sub.showDone;render();return;
    case 'bmove':{const t=S.tasks[id];const to=el.dataset.to;if(to==='done'){completeTask(id);return}saveTask({...t,status:to==='waiting'?'waiting':t.status==='done'||t.status==='waiting'?'next':t.status,stage:to==='doing'?'doing':null,doneAt:to==='done'?t.doneAt:null});return}
    case 'tl-toggle':S.tlOpen[id]=!S.tlOpen[id];render();return;
    case 'tl-all':projects().forEach(p=>S.tlOpen[p.id]=id==='1');render();return;
    case 'tl-zoom':{const g=document.getElementById('gantt');S.sub.zoom=id;if(g)delete tlScroll[g.dataset.key];render();return}
    case 'tl-today':tlToday();return;
    case 'tl-area':S.sub.tlArea=id;render();return;
    case 'give-dates':openGiveDates(id||null);return;
    case 'add-next':{const p=S.projects[id];openCapture({project:id,area:areaOfProject(p)||''});return}
    case 'unstick':openUnstick(id);return;
    case 'unstick-do':{const t=S.tasks[id];const d=el.dataset.d;
      if(d==='small'){closeSheet();openCapture({text:'',project:t.projectId||'',area:areaOf(t)||''});toast(`Write the first tiny step for "${esc(t.title)}"`);saveTask({...t,resched:0})}
      else if(d==='start'){saveTask({...t,resched:0});startTimer(id,2)}
      else if(d==='wait'){const who=prompt('Who will do it?')||'';saveTask({...t,status:'waiting',waitingOn:who,waitingSince:new Date().toISOString(),reviewOn:addDays(td,3),resched:0});closeSheet()}
      else{toSomeday(id);closeSheet();toast('Parked in Someday. It is not forgotten, just not now.')}return}
    case 'dc-day':S.sub.day=id;render();return;
    case 'dc-week':S.sub.day=addDays(S.sub.day||today(),+id);render();return;
    case 'new-at':openTaskSheet(null,{due:id,status:'next'});return;
    case 'radar-all':S.sub.radarAll=true;render();return;
    case 'go-inbox':go('inbox');return;case 'go-review':go('review');return;case 'go-areas':closeSheet();go('areas');return;case 'go-upcoming':go('upcoming');return;case 'go-brain':go('brain');return;
    case 'go-ideas':{const n=areaNames().find(isIdeas);go(n?'area':'areas',n||null);return}
    case 'play':openPlay();return;
    case 'play-spend':{const mn=+el.dataset.m;const pl=playToday();if(mn>pl.left)return;const all={...(S.meta.play||{})};all[td]=[...(all[td]||[]),{what:id,mins:mn,at:new Date().toISOString()}];
      Object.keys(all).sort().slice(0,-30).forEach(k=>delete all[k]);saveMeta({play:all});closeSheet();toast(`Enjoy ${mn} minutes of ${esc(id.toLowerCase())}. You earned it.`);return}
    case 'finish-review':{const ws=weekStart();if((S.meta.reviews||[]).some(d=>d>=ws))return;saveMeta({reviews:[...(S.meta.reviews||[]).slice(-50),td]});toast('<b>Weekly review done.</b> Next week is under control.');tone([523,659,784,1047],.14,.09);return}
    case 'area-color':{const list=areas().map(x=>({...x}));const x=list.find(c=>c.n===id);if(!x)return;x.c=PALETTE[(PALETTE.indexOf(x.c)+1)%PALETTE.length];saveAreas(list);return}
    case 'area-up':{const i=+id;if(!i)return;const list=areas().map(x=>({...x}));[list[i-1],list[i]]=[list[i],list[i-1]];saveAreas(list);return}
    case 'area-rename':{const n=prompt('Rename area',id);if(!n||!n.trim()||n.trim()===id)return;const nn=n.trim();if(areaNames().some(x=>x.toLowerCase()===nn.toLowerCase())){toast('That name is already used.');return}
      tasks().filter(t=>t.cat===id).forEach(t=>saveTask({...t,cat:nn},true));Object.values(S.projects).filter(p=>p.area===id).forEach(p=>saveProject({...p,area:nn}));notes().filter(n=>n.cat===id).forEach(n=>saveNote({...n,cat:nn}));
      saveAreas(areas().map(x=>x.n===id?{...x,n:nn}:x));toast(`Renamed to <b>${esc(nn)}</b>`);return}
    case 'area-del':{if(delArmed!=='area:'+id){delArmed='area:'+id;el.innerHTML='<b style="font-size:11px;color:var(--danger)">Sure?</b>';return}delArmed=null;const before=areas();saveAreas(before.filter(x=>x.n!==id));toast(`Removed <b>${esc(id)}</b>. Its tasks are kept.`,()=>saveAreas(before));return}
    case 'theme':saveMeta({theme:id});return;
    case 'sound':soundOn=!soundOn;try{localStorage.setItem('st-sound',soundOn?'on':'off')}catch{}if(soundOn)tone([660,880]);render();return;
    case 'account':document.getElementById('cloud-btn')?.click();return;
  }
});
document.addEventListener('change',e=>{const x=e.target;
  if(x.id==='e-recur'){const w=document.getElementById('e-days-wrap');if(w)w.hidden=x.value!=='custom'}
  if(x.id==='e-status'){const w=document.getElementById('e-wait-wrap');if(w)w.hidden=x.value!=='waiting'}
  if(x.classList.contains('tri-date')&&x.value){const t=S.tasks[x.dataset.id];moveTo(x.dataset.id,x.value);const w=x.closest('.tri');if(w){w.style.opacity='.35';w.style.pointerEvents='none'}}
  if(x.dataset.slot){const t=S.tasks[x.dataset.slot];if(t){const n={...t,at:x.value||null,due:t.due&&t.due>today()?t.due:today()};stampStart(n);saveTask(n,true)}}
  if(x.dataset.rate){const r={...(S.meta.playRates||PLAY)};r[x.dataset.rate]=Math.max(0,Math.min(120,+x.value||0));saveMeta({playRates:r})}
  if(x.dataset.rc){const ws=weekStart();const cur=S.meta.rcheck?.week===ws?{...(S.meta.rcheck.done||{})}:{};cur[x.dataset.rc]=x.checked;saveMeta({rcheck:{week:ws,done:cur}})}
  const e2=e;/*@@MONEY_CHANGE@@*/
});
let outTimer=null;
document.addEventListener('input',e=>{const x=e.target;
  if(x.id==='cap-text')capPreview();
  if(x.id==='bq'){S.q=x.value;S.focusSearch=true;render()}
  if(x.dataset.out!=null){clearTimeout(outTimer);outTimer=setTimeout(()=>{saveMeta({outcomes:{week:weekStart(),items:[0,1,2].map(i=>document.getElementById('out-'+i)?.value||'')}})},700)}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(document.querySelector('.sheet'))closeSheet();return}
  if(e.target.id==='cap-text'&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();saveCapture();return}
  if(e.target.id==='e-sub'&&e.key==='Enter'){e.preventDefault();const v=e.target.value.trim();if(!v)return;const par=S.tasks[e.target.dataset.parent];if(!par)return;
    const o=parseQuick(v,{});saveTask(newTask({...o,title:o.title,parentId:par.id,projectId:par.projectId||null,cat:par.projectId?null:par.cat||null,phaseId:par.phaseId||null,status:'next'}));openTaskSheet(par.id);setTimeout(()=>document.getElementById('e-sub')?.focus(),30);return}
  if(e.target.closest('input,textarea,select')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='n'||e.key==='c'){e.preventDefault();openCapture({area:S.view==='area'?S.arg:'',project:S.view==='project'?S.arg:''})}
  else if(e.key==='/'&&S.view==='brain'){e.preventDefault();document.getElementById('bq')?.focus()}
  else if(e.key==='1')go('today');else if(e.key==='2')go('inbox');else if(e.key==='3')go('areas');else if(e.key==='4')go('brain');else if(e.key==='5')go('money')});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;const k=f.dataset.form;
  if(k==='capture'){saveCapture();return}
  if(k==='task'){submitTask(f);return}
  if(k==='project'){submitProject(f);return}
  if(k==='note'){const n=readNote(f);if(!n.title&&!n.body.trim()&&!n.summary){closeSheet();return}saveNote(n);S.sub.noteEdit=null;closeSheet();toast(f.dataset.id?'Note saved':'Note saved to your second brain');return}
  if(k==='quick-add'||k==='inbox-add'){const inp=f.querySelector('input');const v=inp.value.trim();if(!v)return;
    if(!hasChannel(parseQuick(v,{cat:f.dataset.area||'',projectId:f.dataset.project||''}))){toast('Add a channel: end the line with +work, +ministry, +logia…');buzz([30,40,30]);return}
    const t=addFromText(v,{cat:f.dataset.area||'',projectId:f.dataset.project||''});if(t&&f.dataset.phase)saveTask({...t,phaseId:f.dataset.phase});
    inp.value='';const sel=f.dataset.project?`[data-form="quick-add"][data-project="${f.dataset.project}"][data-phase="${f.dataset.phase||''}"] input`:k==='inbox-add'?'#ib-in':`[data-form="quick-add"][data-area="${CSS.escape(f.dataset.area||'')}"] input`;
    setTimeout(()=>document.querySelector(sel)?.focus(),40);if(t)toast(`Added <b>${esc(t.title)}</b>${t.due?' · '+dueLabel(t.due).t:''}`,()=>deleteTask(t.id));return}
  if(k==='give-dates'){let n=0;f.querySelectorAll('[data-gd]').forEach(inp=>{const id=inp.dataset.gd;const due=inp.value;const st=f.querySelector(`[data-gs="${id}"]`).value;if(!due&&!st)return;const t=S.tasks[id];
      const o={...t,due:due||st,start:st&&due&&st>due?due:st||null};saveTask(o,true);n++});closeSheet();render();toast(n?`Dated ${plural(n,'step')}`:'No dates entered');return}
  if(k==='area-add'){const inp=document.getElementById('aa-name');const n=inp.value.trim().replace(/\s+/g,' ');if(!n)return;if(areaNames().some(x=>x.toLowerCase()===n.toLowerCase())){toast('That area is already there.');return}
    const used=areas().map(x=>x.c);saveAreas([...areas(),{n,c:PALETTE.find(c=>!used.includes(c))||'--gray'}]);toast(`Added <b>${esc(n)}</b>`);return}
  /*@@MONEY_SUBMIT@@*/
});

/* ---------- boot ---------- */
async function boot(){readHash();render();
  if(typeof moneyLoad==='function'){moneyLoad();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')moneyLoad()});setInterval(()=>{if(document.visibilityState==='visible')moneyLoad()},180000)}
  const openLog=()=>{if(S.pendingLog!=null&&typeof openQuickLog==='function'){const amt=S.pendingLog;S.pendingLog=null;openQuickLog({amount:+amt||''})}};
  window.addEventListener('hashchange',()=>{const before=S.view+S.arg;if(readHash()&&S.view+S.arg!==before){render();window.scrollTo({top:0})}setTimeout(openLog,200)});
  setTimeout(openLog,700);
  let db=null;try{db=window.claude&&window.claude.use?await window.claude.use('db'):null}catch{db=null}
  if(!db){const d=local.load()||{};S.projects=d.projects||{};S.tasks=d.tasks||{};S.notes=d.notes||{};S.meta=d.meta||{};S.mode='local';rollRecurring();render();return}
  S.db=db;const got={p:false,t:false};
  const timer=setTimeout(()=>{if(S.mode==='connecting'){S.mode='slow';render()}},10000);
  const ok=snap=>{if(!snap.metadata.fromCache&&got.p&&got.t){clearTimeout(timer);S.mode='sync';setTimeout(rollRecurring,300)}else if(S.mode==='connecting'&&got.p&&got.t)S.mode='slow'};
  const fail=()=>{clearTimeout(timer);S.mode='slow';render();toast('Lost connection to your saved lists. Reload the page to reconnect.')};
  db.collection('projects').onSnapshot(s=>{const m={};s.docs.forEach(d=>m[d.id]={id:d.id,...d.data()});S.projects=m;got.p=true;ok(s);render()},fail);
  db.collection('tasks').onSnapshot(s=>{const m={};s.docs.forEach(d=>m[d.id]={id:d.id,...d.data()});S.tasks=m;got.t=true;ok(s);render()},fail);
  db.collection('notes').onSnapshot(s=>{const m={};s.docs.forEach(d=>m[d.id]={id:d.id,...d.data()});S.notes=m;render()},()=>{});
  db.doc('meta/state').onSnapshot(s=>{S.meta=s.exists?{...s.data()}:{};render()},()=>{});
}
let lastKey='';setInterval(()=>{const k=today()+hourNow();if(k!==lastKey){lastKey=k;rollRecurring();render()}},60000);lastKey=today()+hourNow();
boot();
