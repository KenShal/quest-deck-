/* ================= sheets & flows ================= */
let delArmed=null;
const sheet=html=>{document.getElementById('sheet-root').innerHTML=`<div class="scrim" data-act="close-sheet">${html}</div>`};
const closeSheet=()=>{document.getElementById('sheet-root').innerHTML='';S.flow=null};
function segHtml(id,val,opts){return `<div class="seg" id="${id}" data-v="${esc(val||'')}" role="group">${opts.map(([v,l,dot])=>`<button type="button" data-act="seg" data-id="${esc(v)}" aria-pressed="${(val||'')===v}">${dot||''}${l}</button>`).join('')}</div>`}
const areaSeg=(id,val,none=true)=>`<div class="seg areas" id="${id}" data-v="${esc(val||'')}" role="group">${none?`<button type="button" data-act="seg" data-id="" style="--ac:var(--muted)" aria-pressed="${!val}">None</button>`:''}${areas().map(a=>`<button type="button" data-act="seg" data-id="${esc(a.n)}" style="--ac:var(${a.c})" aria-pressed="${val===a.n}"><i style="background:var(${a.c})"></i>${esc(a.n)}</button>`).join('')}</div>`;
const projOptions=(sel,area)=>`<option value="">No project</option>${projects().filter(p=>!area||areaOfProject(p)===area||p.id===sel).map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${esc(p.name)}${!area&&areaOfProject(p)?' · '+esc(areaOfProject(p)):''}</option>`).join('')}`;
const segVal=id=>document.getElementById(id)?.dataset.v||'';

/* ---------- capture: tasks or notes, one per line ---------- */
function openCapture(pre={}){S.cap={mode:pre.mode||'task',area:pre.area||'',project:pre.project||''};
  sheet(`<form class="sheet" data-form="capture" role="dialog" aria-label="Capture" autocomplete="off">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2>Capture</h2><div class="segtabs" style="width:170px"><button type="button" data-act="cap-mode" data-id="task" aria-pressed="${S.cap.mode==='task'}">Task</button><button type="button" data-act="cap-mode" data-id="note" aria-pressed="${S.cap.mode==='note'}">Note</button></div></div>
    <div class="field"><textarea id="cap-text" rows="4" placeholder="${S.cap.mode==='task'?'One task per line. Get it all out of your head.\ne.g. Call Raj about the mixer fri 3pm +work':'Anything worth keeping: an idea, a thought, a link, a quote…'}" aria-label="What's on your mind">${esc(pre.text||'')}</textarea></div>
    <div id="cap-prev" class="preview"></div>
    <div class="field" id="cap-area-wrap"><span class="lbl">Channel${S.cap.mode==='task'?' · required':''}</span>${areaSeg('cap-area',S.cap.area,S.cap.mode!=='task')}</div>
    ${S.cap.project?`<input type="hidden" id="cap-proj" value="${S.cap.project}"><div class="hint">Adding to <b>${esc(S.projects[S.cap.project]?.name||'')}</b></div>`:''}
    <div class="foot"><span class="hint">${S.cap.mode==='task'?'Every task needs a channel. Pick one, or type <code>+work</code> on a line.':'No channel? It waits in your brain inbox.'}</span><button class="btn primary" type="submit">Save</button></div></form>`);
  const ta=document.getElementById('cap-text');ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);capPreview()}
function capPreview(){const el=document.getElementById('cap-prev');if(!el)return;const v=document.getElementById('cap-text').value;const area=segVal('cap-area');
  if(S.cap.mode!=='task'){el.innerHTML=v.trim()?`<div>→ Note${area?` in <b>${esc(area)}</b>`:' in your brain inbox'}</div>`:'';return}
  const lines=v.split('\n').map(x=>x.trim()).filter(Boolean);
  el.innerHTML=lines.slice(0,8).map(l=>{const o=parseQuick(l,{cat:area,projectId:document.getElementById('cap-proj')?.value||''});const p=o.projectId?S.projects[o.projectId]?.name:o.newProject?`new project "${o.newProject}"`:null;
    const bits=[o.cat||(p?null:'Inbox'),p,o.status==='waiting'?'waiting':o.status==='someday'?'someday':null,o.due&&(o.recur?recurLabel(o):dueLabel(o.due).t),o.at&&fmtTime(o.at),o.priority===1&&'high'].filter(Boolean);
    return `<div><span class="t">${esc(o.title||'…')}</span>${bits.map(b=>`<span class="tag">${esc(b)}</span>`).join('')}</div>`}).join('')+(lines.length>8?`<div>and ${lines.length-8} more</div>`:'')}
function saveCapture(){const v=document.getElementById('cap-text').value.trim();if(!v){closeSheet();return}const area=segVal('cap-area');const pid=document.getElementById('cap-proj')?.value||'';
  if(S.cap.mode==='note'){const lines=v.split('\n');const title=lines[0].length<=90&&lines.length>1?lines.shift().trim():'';
    const url=(v.match(/https?:\/\/\S+/)||[])[0]||'';
    const n=saveNote(newNoteObj({title,body:lines.join('\n').trim(),cat:area||null,projectId:pid||null,kind:url&&v.trim()===url?'link':'note',url}));closeSheet();
    toast(`Saved to ${area?esc(area):'your brain inbox'}`,()=>deleteNote(n.id));return}
  const lines=v.split('\n').map(x=>x.trim()).filter(Boolean);
  const missing=lines.filter(l=>!hasChannel(parseQuick(l,{cat:area,projectId:pid})));
  if(missing.length){const w=document.getElementById('cap-area-wrap');if(w){w.classList.remove('need');void w.offsetWidth;w.classList.add('need')}buzz([30,40,30]);
    toast(missing.length===lines.length?'Pick a channel first. Every task belongs to one.':`Pick a channel for: <b>${esc(missing[0])}</b>${missing.length>1?` and ${missing.length-1} more`:''}`);return}
  const made=lines.map(l=>addFromText(l,{cat:area,projectId:pid})).filter(Boolean);closeSheet();
  const ib=0;
  toast(made.length===1?`Added to <b>${esc(areaOf(made[0])||'')}</b>: ${esc(made[0].title)}${made[0].due?' · '+dueLabel(made[0].due).t:''}`:`<b>${made.length} tasks</b> filed`,()=>made.forEach(t=>deleteTask(t.id)))}

/* ---------- task editor ---------- */
function openTaskSheet(id,preset={}){const isNew=!id;const t=isNew?{title:'',status:'next',priority:3,size:'M',...preset}:S.tasks[id];if(!t)return;delArmed=null;
  const a=areaOf(t)||t.cat||'';const p=projOf(t);const td=today();const kids=isNew?[]:tasks().filter(x=>x.parentId===t.id);
  const phases=p?.phases||[];
  const q=(act,ic,l,on)=>`<button type="button" class="${on?'on':''}" data-act="${act}" data-id="${t.id||''}">${ic}${l}</button>`;
  sheet(`<form class="sheet" data-form="task" data-id="${id||''}" role="dialog" aria-label="${isNew?'New task':'Edit task'}" autocomplete="off">
    <div class="field ttl"><textarea id="e-title" rows="${Math.min(3,Math.ceil((t.title||'').length/30)||1)}" placeholder="What needs doing?" required aria-label="Title" style="font:650 20px var(--f-display);background:none;padding:4px 2px;min-height:0;resize:none;letter-spacing:-.015em">${esc(t.title)}</textarea></div>
    ${isNew?'':`<div class="quick">${q('qs-today',ICON.today,'Today',t.due===td||t.todayOn===td)}${q('qs-tomorrow',ICON.arrow,'Tomorrow',t.due===addDays(td,1))}${q('qs-nextweek',ICON.cal,'Next week')}${q('win',ICON.star,t.mustWinOn===td?'In top 3':'Top 3',t.mustWinOn===td)}${q('start',ICON.bolt,'Start 2 min')}${q('qs-someday',ICON.moon,'Someday',t.status==='someday')}</div>`}
    <div class="field"><label for="e-notes">Notes and next step</label><textarea id="e-notes" rows="3" placeholder="What does done look like? What is the first physical step?">${esc(t.notes||'')}</textarea></div>
    <div class="field" id="e-area-wrap"><span class="lbl">Channel · required</span>${areaSeg('e-area',canonArea(a)||'',false)}</div>
    <div class="grid2"><div class="field"><label for="e-project">Project</label><select id="e-project">${projOptions(t.projectId,'')}</select></div>
      <div class="field"><label for="e-status">Status</label><select id="e-status">${[['inbox','Inbox'],['next','Next action'],['waiting','Waiting for'],['someday','Someday / idea'],['done','Done']].map(([v,l])=>`<option value="${v}" ${t.status===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="grid2"><div class="field"><label for="e-due">Due</label><input id="e-due" type="date" value="${t.due||''}"></div><div class="field"><label for="e-time">Time slot</label><input id="e-time" type="time" value="${t.at||''}"></div></div>
    <div class="field" id="e-wait-wrap" ${t.status==='waiting'?'':'hidden'}><label for="e-wait">Waiting on</label><input id="e-wait" value="${esc(t.waitingOn||'')}" placeholder="Who has the ball?"></div>
    <div class="field"><span class="lbl">Priority</span>${segHtml('e-pri',String(t.priority||3),[['1','High'],['2','Medium'],['3','Low']])}</div>
    <details class="more-f" ${t.start||t.recur||t.reviewOn||t.phaseId?'open':''}><summary>More: repeat, plan dates, size, review date</summary><div class="in">
      <div class="grid2"><div class="field"><label for="e-recur">Repeat</label><select id="e-recur">${RECURS.map(([v,l])=>`<option value="${v}" ${(t.recur||'')===v?'selected':''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label for="e-dur">Duration</label><select id="e-dur"><option value="">Auto</option>${DURS.map(d=>`<option value="${d}" ${+t.dur===d?'selected':''}>${fmtDur(d)}</option>`).join('')}</select></div></div>
      <div class="field" id="e-days-wrap" ${t.recur==='custom'?'':'hidden'}><span class="lbl">On these days</span><div class="seg" id="e-days">${DOWL.map((d,i)=>`<button type="button" data-act="dow" data-id="${i}" aria-pressed="${(t.recurDays||[]).includes(i)}">${d}</button>`).join('')}</div></div>
      <div class="grid2"><div class="field"><label for="e-start">Start (timeline)</label><input id="e-start" type="date" value="${t.start||''}"></div><div class="field"><label for="e-review">Review on</label><input id="e-review" type="date" value="${t.reviewOn||''}"></div></div>
      ${phases.length?`<div class="field"><label for="e-phase">Phase</label><select id="e-phase"><option value="">Not in a phase</option>${phases.map(ph=>`<option value="${ph.id}" ${t.phaseId===ph.id?'selected':''}>${esc(ph.name)}</option>`).join('')}</select></div>`:''}
      <div class="grid2"><div class="field"><span class="lbl">Size</span>${segHtml('e-size',t.size||'M',[['S','S'],['M','M'],['L','L']])}</div><div class="field"><span class="lbl">Type</span><select id="e-kind"><option value="">Any</option>${KINDS.map(([v,l])=>`<option value="${v}" ${t.kind===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
      <label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="e-ms" ${t.milestone?'checked':''} style="width:20px;height:20px;accent-color:var(--accent)"> Milestone</label>
    </div></details>
    ${isNew?'':`<div class="field"><span class="lbl">Sub-steps</span>${kids.length?`<div class="list">${kids.map(k=>taskRow(k,{noArea:true,noProj:true,compact:true})).join('')}</div>`:''}
      <div class="addline" style="box-shadow:none;background:var(--sunk)">${ICON.plus}<input id="e-sub" placeholder="Break it down: add a sub-step and press Enter" data-parent="${t.id}"></div></div>`}
    <div class="foot">${isNew?'<span></span>':`<span style="display:flex;gap:6px"><button type="button" class="btn danger" data-act="del-armed" data-id="${t.id}">Delete</button><button type="button" class="btn ghost" data-act="task-note" data-id="${t.id}">${ICON.note}To note</button></span>`}
      <span style="display:flex;gap:8px"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Save</button></span></div></form>`);
  if(isNew)document.getElementById('e-title').focus()}
function readTaskForm(f){const id=f.dataset.id;const t=id?S.tasks[id]:newTask({});const g=k=>document.getElementById(k)?.value??'';
  const status=g('e-status');const recur=g('e-recur')||null;
  const recurDays=[...document.querySelectorAll('#e-days button')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>+b.dataset.id);
  const area=segVal('e-area');const pid=g('e-project')||null;
  const n={...t,title:g('e-title').replace(/\s+/g,' ').trim()||t.title||'Untitled',notes:g('e-notes'),projectId:pid,cat:area||null,status,due:g('e-due')||null,at:g('e-time')||null,
    waitingOn:g('e-wait').trim(),priority:+segVal('e-pri')||3,size:segVal('e-size')||'M',recur,recurDays:recur==='custom'?recurDays:null,dur:+g('e-dur')||null,
    start:g('e-start')||null,reviewOn:g('e-review')||null,kind:g('e-kind')||null,milestone:!!document.getElementById('e-ms')?.checked};
  if(document.getElementById('e-phase'))n.phaseId=g('e-phase')||null;
  if(pid&&S.projects[pid]&&area&&areaOfProject(S.projects[pid])!==area&&!t.projectId)n.cat=area;
  if(n.start&&n.due&&n.start>n.due)n.start=n.due;
  if(t.mustWinOn===today()&&n.status!=='done'&&n.due&&n.due>today())n.mustWinOn=null;
  return{t,n,recurDays}}
function submitTask(f){const {t,n,recurDays}=readTaskForm(f);const id=f.dataset.id;
  if(n.recur==='custom'&&!recurDays.length){toast('Pick at least one day for this repeating task.');return}
  if(!hasChannel(n)){const w=document.getElementById('e-area-wrap');if(w){w.classList.remove('need');void w.offsetWidth;w.classList.add('need');w.scrollIntoView({block:'center',behavior:'smooth'})}buzz([30,40,30]);toast('Pick a channel. Every task belongs to one.');return}
  if((n.at||n.kind==='event')&&!n.due)n.due=today();
  stampStart(n);if(n.recur&&!n.due)n.due=firstDue(n);
  if(n.status==='waiting'&&t.status!=='waiting')n.waitingSince=new Date().toISOString();
  if(isIdeas(n.cat)&&!id&&n.status==='next'&&!n.due)n.status='someday';
  if(id&&n.status==='done'&&t.status!=='done'){closeSheet();saveTask({...n,status:t.status});completeTask(t.id);return}
  if(n.status!=='done'&&t.status==='done')n.doneAt=null;
  if(n.status==='inbox'&&(n.projectId||n.due||n.cat))n.status=isIdeas(n.cat)?'someday':'next';
  if(t.due&&n.due&&n.due>t.due&&t.due<today())n.resched=(t.resched||0)+1;
  saveTask(n);closeSheet();if(!id)toast(`Added <b>${esc(n.title)}</b>`)}

/* ---------- actions on tasks ---------- */
function completeTask(id,ev){const t=S.tasks[id];if(!t)return;const td=today();
  if(t.status==='done'){saveTask({...t,status:t.prevStatus||'next',doneAt:null});return}
  saveTask({...t,prevStatus:t.status,status:'done',doneAt:new Date().toISOString(),carried:0});
  if(t.recur){const sp={...t,id:'t_'+uid(),due:nextDue(t),status:'next',createdAt:new Date().toISOString(),todayOn:null,mustWinOn:null,doneAt:null,resched:0};delete sp.prevStatus;if(sp.at)stampStart(sp);else{sp.startAt=null;sp.auto=false}saveTask(sp)}
  const rates=S.meta.playRates||PLAY;const earn=(rates[t.size||'M']||10)+(t.mustWinOn===td?5:0);
  tone([660,990],.06,.05);buzz(12);
  const p=projOf(t);const i=p?projectInfo(p):null;
  const wins=tasks().filter(x=>x.mustWinOn===td);
  if(t.mustWinOn===td&&wins.length>=3&&wins.every(x=>x.status==='done')){setTimeout(()=>{burst(null,true);toast('<b>All 3 priorities delivered.</b> That was the job.')},500);return}
  if(p&&i&&i.open.length&&!i.nextAction&&!t.recur){toast(`+${earn} min · What's the next step for <b>${esc(p.name)}</b>?`,()=>openCapture({project:p.id,area:areaOfProject(p)}),'Add');return}
  toast(`<b>Delivered.</b> +${earn}m break earned`,()=>saveTask(t))}
function toggleWin(id){const t=S.tasks[id];const td=today();if(!t)return null;
  if(t.mustWinOn===td){saveTask({...t,mustWinOn:null});toast(`Removed from today's priorities`);return 'off'}
  const n=tasks().filter(x=>x.mustWinOn===td&&x.status!=='done').length;if(n>=3){toast('Three priorities already. Deliver or drop one first.');buzz([30,40,30]);return 'full'}
  saveTask({...t,mustWinOn:td,todayOn:td,priority:1,due:t.due&&t.due<=td?t.due:td,status:['inbox','someday','waiting'].includes(t.status)?'next':t.status});
  toast(`<b>Locked in as P${n+1}</b> for today · High priority`);buzz(10);return 'on'}
function moveTo(id,due){const t=S.tasks[id];if(!t)return;const td=today();const n={...t,due,todayOn:due===td?td:null,status:['inbox','someday'].includes(t.status)?'next':t.status};
  if(t.due&&t.due<=td&&due>td)n.resched=(t.resched||0)+1;if(t.mustWinOn&&due!==td)n.mustWinOn=null;if(n.at)stampStart(n);else if(n.auto){n.auto=false;n.startAt=null}
  saveTask(n)}
function toSomeday(id){const t=S.tasks[id];if(!t)return;saveTask({...t,status:'someday',todayOn:null,mustWinOn:null,due:null,at:null,startAt:null,auto:false})}

/* ---------- decide-each-one list, used by triage, plan and shutdown ---------- */
function triRow(t){const td=today();return `<div class="tri" data-tri="${t.id}"><b>${esc(t.title)}</b><div class="meta">${areaOf(t)?`<span><i class="pdot" style="background:${areaVar(areaOf(t))}"></i>${esc(areaOf(t))}</span>`:''}${t.due?`<span class="${dueLabel(t.due).c}">${dueLabel(t.due).t}</span>`:''}${(t.resched||0)>=2?`<span class="late">moved ${t.resched}×</span>`:''}</div>
  <div class="seg"><button type="button" data-act="tri" data-id="${t.id}" data-d="today">Today</button><button type="button" data-act="tri" data-id="${t.id}" data-d="tomorrow">Tomorrow</button><button type="button" data-act="tri" data-id="${t.id}" data-d="week">Next week</button><button type="button" data-act="tri" data-id="${t.id}" data-d="pick">Pick…</button><button type="button" data-act="tri" data-id="${t.id}" data-d="someday">Someday</button><button type="button" data-act="tri" data-id="${t.id}" data-d="done">Done</button></div></div>`}
function triApply(id,d,el){const td=today();const t=S.tasks[id];if(!t)return;
  if(d==='pick'){const wrap=el.closest('.tri');if(wrap.querySelector('input'))return;wrap.insertAdjacentHTML('beforeend',`<input type="date" class="tri-date" data-id="${id}" min="${td}" style="border:0;background:var(--sunk);border-radius:10px;padding:9px 12px">`);wrap.querySelector('input').showPicker?.();return}
  if(d==='done')completeTask(id);else if(d==='someday')toSomeday(id);else moveTo(id,d==='today'?td:d==='tomorrow'?addDays(td,1):addDays(weekStart(),7));
  const w=el.closest('.tri');if(w){w.style.opacity='.35';w.style.pointerEvents='none';w.querySelector('b').insertAdjacentHTML('afterend',`<span class="hint">→ ${d==='week'?'next week':d}</span>`)}}
function openTriage(list,title='Decide each one',lead='Do it today, give it a real date, or let it go. Deciding is the work.'){
  if(!list.length){toast('Nothing to decide. All clear.');return}
  sheet(`<div class="sheet" role="dialog" aria-label="${esc(title)}"><h2>${esc(title)}</h2><p class="lead">${esc(lead)}</p><div>${sortTasks(list).map(triRow).join('')}</div>
    <div class="foot"><span></span><button class="btn primary" data-act="close-sheet-btn">Done</button></div></div>`)}

/* ---------- plan my day: 3 steps ---------- */
function openPlan(step=0){const td=today();S.flow={k:'plan',step};const m=todayModel();
  const dots=`<div class="steps">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`;
  if(step===0&&!m.overdue.length)step=S.flow.step=1;
  let body='';
  if(step===0)body=`<h2>Missed commitments</h2><p class="lead">${plural(m.overdue.length,'item')} slipped. Each gets a real date or gets killed. No carrying debt into today.</p><div>${sortTasks(m.overdue).map(triRow).join('')}</div>`;
  else if(step===1){const wins=tasks().filter(t=>t.mustWinOn===td);
    const cands=sortTasks(activeTasks().filter(t=>t.status==='next'&&!isBlocked(t))).slice(0,30);
    body=`<h2>Commit to 3 priorities</h2><p class="lead">If only these get done today, was it a good day? Three. Not four.</p>
      <div class="list">${cands.map(t=>taskRow(t,{star:true,compact:true})).join('')||'<div class="row">Nothing ready. Capture something first.</div>'}</div>
      <div class="hint">${wins.length}/3 picked</div>`}
  else{const wins=tasks().filter(t=>t.mustWinOn===td);
    body=`<h2>Book the time</h2><p class="lead">A priority without a time slot is a wish. Book each one, or let ${APP} schedule them.</p>
      <div class="list">${wins.map(t=>`<div class="row"><div class="body"><b style="font-weight:550">${esc(t.title)}</b><div class="meta">${slotHm(t)?`<span>${ICON.clock}${fmtTime(slotHm(t))}${t.auto?' (suggested)':''}</span>`:'<span>No time yet</span>'}</div></div><input type="time" data-slot="${t.id}" value="${t.at||''}" style="border:0;background:var(--sunk);border-radius:10px;padding:8px 10px" aria-label="Time for ${esc(t.title)}"></div>`).join('')||'<div class="row">No top 3 picked.</div>'}</div>
      <button type="button" class="btn sm" data-act="layout" style="justify-self:start">Fit everything else into free slots</button>`}
  sheet(`<div class="sheet" role="dialog" aria-label="Plan my day">${dots}${body}<div class="foot">${step?`<button class="btn ghost" data-act="plan-step" data-id="${step-1}">Back</button>`:'<span></span>'}<button class="btn primary" data-act="plan-step" data-id="${step+1}">${step===2?'Lock the plan':'Next'}</button></div></div>`)}
function finishPlan(){const td=today();saveMeta({plans:{...Object.fromEntries(Object.entries(S.meta.plans||{}).filter(([k])=>k>=addDays(td,-30))),[td]:true}});closeSheet();autoLayout();
  const w=tasks().filter(t=>t.mustWinOn===td);toast(w.length?`<b>Plan locked.</b> Start: ${esc(w[0].title)}.`:'<b>Plan locked.</b>');tone([523,784],.08,.06)}

/* ---------- shutdown: close the day ---------- */
function openShutdown(step=0){const td=today();S.flow={k:'shut',step};const tm=addDays(td,1);
  const left=activeTasks().filter(t=>(t.mustWinOn===td||t.todayOn===td||t.due&&t.due<=td)&&t.status!=='waiting');
  const dots=`<div class="steps">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`;
  if(step===0&&!left.length)step=S.flow.step=1;
  let body='';
  if(step===0)body=`<h2>Unfinished today</h2><p class="lead">Every item gets a decision. Nothing stays open by accident.</p><div>${sortTasks(left).map(triRow).join('')}</div>`;
  else if(step===1)body=`<h2>Clear your head</h2><p class="lead">Every open loop, one per line. It goes to the Inbox. Stop carrying it.</p><div class="field"><textarea id="dump" rows="5" placeholder="Loose ends, worries, ideas, promises… (+work on a line files it there)"></textarea></div><div class="field" id="dump-area-wrap"><span class="lbl">Channel for lines without one</span>${areaSeg('dump-area','',false)}</div>`;
  else{const cands=sortTasks(activeTasks().filter(t=>t.status==='next'&&!isBlocked(t))).slice(0,20);const picked=tasks().filter(t=>t.mustWinOn===tm);
    body=`<h2>Tomorrow's 3 priorities</h2><p class="lead">Decide tonight. Tomorrow you execute. ${picked.length}/3 set.</p><div class="list">${cands.map(t=>`<div class="row"><div class="body"><span style="font-weight:450">${esc(t.title)}</span><div class="meta">${areaOf(t)?`<span><i class="pdot" style="background:${areaVar(areaOf(t))}"></i>${esc(areaOf(t))}</span>`:''}${t.due?`<span class="${dueLabel(t.due).c}">${dueLabel(t.due).t}</span>`:''}</div></div><button class="mini star ${t.mustWinOn===tm?'on':''}" data-act="win-tm" data-id="${t.id}" aria-label="Top 3 tomorrow" style="color:${t.mustWinOn===tm?'var(--orange)':'var(--faint)'}">${ICON.star}</button></div>`).join('')}</div>`}
  sheet(`<div class="sheet" role="dialog" aria-label="Shut down">${dots}${body}<div class="foot">${step?`<button class="btn ghost" data-act="shut-step" data-id="${step-1}">Back</button>`:'<span></span>'}<button class="btn primary" data-act="shut-step" data-id="${step+1}">${step===2?'Close the day':'Next'}</button></div></div>`)}
function finishShutdown(){const td=today();const m=todayModel();saveMeta({reports:{...(S.meta.reports||{}),[td]:{planned:m.plannedN,done:m.doneToday.length,closed:true}}});closeSheet();
  toast('<b>Day closed.</b> Off the clock.');tone([784,659,523],.12,.08)}

/* ---------- inbox processing, one at a time (GTD) ---------- */
function openProcess(){const t=openTasks().filter(x=>x.status==='inbox').sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''))[0];
  const n=notes().filter(x=>noteBucket(x)==='inbox').sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''))[0];
  const left=inboxCount();
  if(!t&&!n){closeSheet();toast('<b>Inbox zero.</b> Everything has an owner and a date.');return}
  S.flow={k:'process'};
  if(t)sheet(`<div class="sheet" role="dialog" aria-label="Sort inbox"><div class="kind">${left} left</div><h2>${esc(t.title)}</h2>
    <div class="field" id="pr-area-wrap"><span class="lbl">Which channel? · required</span>${areaSeg('pr-area',canonArea(t.cat)||'',false)}</div>
    <div class="field"><span class="lbl">Is it actionable?</span><div class="quick">
      <button type="button" data-act="pr" data-id="${t.id}" data-d="done">${ICON.check}Did it (2 min)</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="today">${ICON.today}Today</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="next">${ICON.arrow}Next action</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="date">${ICON.cal}Give a date</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="waiting">${ICON.wait}Delegate</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="project">${ICON.folder}It's a project</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="someday">${ICON.moon}Idea / someday</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="note">${ICON.note}Just reference</button>
      <button type="button" data-act="pr" data-id="${t.id}" data-d="trash">${ICON.trash}Delete</button></div></div>
    <div class="foot"><button class="btn ghost" data-act="close-sheet-btn">Stop for now</button><button class="btn" data-act="pr" data-id="${t.id}" data-d="edit">Edit details</button></div></div>`);
  else sheet(`<div class="sheet" role="dialog" aria-label="Sort notes"><div class="kind">${left} left · note</div><h2>${esc(n.title||firstLine(n.body)||'Untitled note')}</h2>${n.body?`<div class="md" style="max-height:30vh;overflow:auto;color:var(--muted);font-size:15px">${md(n.body)}</div>`:''}
    <div class="field"><span class="lbl">File it in an area</span>${areaSeg('pn-area','',false)}</div>
    <div class="grid2"><div class="field"><label for="pn-proj">or a project</label><select id="pn-proj">${projOptions('','')}</select></div><div class="field"><label for="pn-topic">or a resource topic</label><input id="pn-topic" list="topics" placeholder="e.g. Apologetics"><datalist id="topics">${topics().map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div></div>
    <div class="foot"><span style="display:flex;gap:6px"><button class="btn ghost" data-act="close-sheet-btn">Stop</button><button class="btn danger" data-act="pn" data-id="${n.id}" data-d="trash">Delete</button><button class="btn" data-act="pn" data-id="${n.id}" data-d="task">Make task</button></span><button class="btn primary" data-act="pn" data-id="${n.id}" data-d="file">File it</button></div></div>`)}
function processApply(id,d){const t=S.tasks[id];if(!t)return;const area=segVal('pr-area')||t.cat||null;const td=today();const base={...t,cat:area};
  if(d==='edit'){openTaskSheet(id);return}
  if(!['trash','note'].includes(d)&&!canonArea(area)&&!t.projectId){const w=document.getElementById('pr-area-wrap');if(w){w.classList.remove('need');void w.offsetWidth;w.classList.add('need')}toast('Pick a channel first.');return}
  if(d==='trash'){deleteTask(id);toast('Deleted',()=>saveTask(t))}
  else if(d==='done'){saveTask({...base,status:'next'});completeTask(id)}
  else if(d==='today')saveTask({...base,status:'next',due:td,todayOn:td});
  else if(d==='next')saveTask({...base,status:'next'});
  else if(d==='someday')saveTask({...base,status:'someday'});
  else if(d==='waiting'){const who=prompt('Who are you waiting on?')||'';saveTask({...base,status:'waiting',waitingOn:who,waitingSince:new Date().toISOString(),reviewOn:addDays(td,3)})}
  else if(d==='date'){saveTask({...base,status:'next'});openTaskSheet(id);setTimeout(()=>document.getElementById('e-due')?.showPicker?.(),100);return}
  else if(d==='note'){const n=saveNote(newNoteObj({title:t.title,body:t.notes||'',cat:area}));deleteTask(id);toast('Kept as a note in your second brain',()=>{deleteNote(n.id);saveTask(t)})}
  else if(d==='project'){deleteTask(id);openProjectSheet(null,{name:t.title,area:area||'Work'});return}
  setTimeout(openProcess,120)}

/* ---------- project editor ---------- */
function openProjectSheet(id,pre={}){const isNew=!id;const p=isNew?{name:'',area:pre.area||S.arg&&S.view==='area'&&S.arg||'Work',color:COLORS[projects().length%6],phases:[],...pre}:S.projects[id];if(!p)return;delArmed=null;const td=today();
  sheet(`<form class="sheet" data-form="project" data-id="${id||''}" role="dialog" aria-label="${isNew?'New project':'Edit project'}" autocomplete="off">
    <h2>${isNew?'New project':'Edit project'}</h2>
    <div class="field"><label for="p-name">Name</label><input id="p-name" value="${esc(p.name)}" required placeholder="e.g. Youth camp 2027"></div>
    <div class="field"><label for="p-goal">Done when…</label><input id="p-goal" value="${esc(p.goal||'')}" placeholder="What does finished look like?"></div>
    <div class="field"><span class="lbl">Channel</span>${areaSeg('p-area',canonArea(p.area)||p.area,false)}</div>
    <div class="grid2"><div class="field"><label for="p-start">Start</label><input id="p-start" type="date" value="${p.start||(isNew?td:'')}"></div><div class="field"><label for="p-deadline">Deadline</label><input id="p-deadline" type="date" value="${p.deadline||''}"></div></div>
    <div class="field"><span class="lbl">Colour</span>${segHtml('p-color',p.color||'c1',COLORS.map(c=>[c,'',`<i style="background:var(--${c});width:16px;height:16px"></i>`]))}</div>
    ${isNew?`<div class="field"><label for="p-tpl">Start from a plan</label><select id="p-tpl"><option value="">Empty, I'll add steps</option>${TPLS.filter(t=>t.id!=='blank').map(t=>`<option value="${t.id}">${esc(t.name)}: ${esc(t.blurb)}</option>`).join('')}</select><span class="hint">Templates spread phases, steps and milestones between start and deadline. You can drag them on the timeline after.</span></div>`
      :`<div class="field"><span class="lbl">Phases</span><div id="p-phases" style="display:grid;gap:6px">${(p.phases||[]).map(ph=>`<div style="display:flex;gap:6px"><input data-ph="${ph.id}" value="${esc(ph.name)}" style="flex:1;border:0;background:var(--sunk);border-radius:10px;padding:9px 12px"><button type="button" class="mini" data-act="ph-del" data-id="${ph.id}" aria-label="Remove phase">${ICON.x}</button></div>`).join('')}</div><button type="button" class="btn sm" data-act="ph-add" style="justify-self:start">${ICON.plus}Phase</button></div>`}
    <div class="foot">${isNew?'<span></span>':`<span style="display:flex;gap:6px"><button type="button" class="btn danger" data-act="del-armed" data-id="${id}">Delete</button><button type="button" class="btn" data-act="archive-project" data-id="${id}">${p.archived?'Restore':'Archive'}</button></span>`}
      <span style="display:flex;gap:8px"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">${isNew?'Create':'Save'}</button></span></div></form>`);
  if(isNew)document.getElementById('p-name').focus()}
function submitProject(f){const id=f.dataset.id;const g=k=>document.getElementById(k)?.value||'';
  const base=id?S.projects[id]:{id:'p_'+uid(),createdAt:new Date().toISOString()};
  const p={...base,name:g('p-name').trim()||'Untitled',goal:g('p-goal').trim(),area:segVal('p-area')||base.area||'Work',start:g('p-start')||null,deadline:g('p-deadline')||null,color:segVal('p-color')||base.color||'c1'};
  if(id){const keep=[...document.querySelectorAll('#p-phases [data-ph]')].map(i=>({id:i.dataset.ph,name:i.value.trim()||'Phase'}));p.phases=keep}
  const tplId=g('p-tpl');
  if(!id&&tplId){const tpl=TPLS.find(x=>x.id===tplId);const st=p.start||today();const en=p.deadline||addDays(st,tplNominal(tpl));
    const built=buildPlan(tpl,p.name,p.area,st,en);const np={...built.p,id:p.id,goal:p.goal,color:p.color,createdAt:p.createdAt};
    built.tasks.forEach(t=>saveTask({...t,projectId:np.id},true));saveProject(np);closeSheet();go('project',np.id);toast(`<b>${esc(np.name)}</b> planned with ${built.tasks.length} steps`);return}
  if(!id)p.phases=[];
  saveProject(p);closeSheet();if(!id){go('project',p.id);setTimeout(()=>document.querySelector('[data-form="quick-add"] input')?.focus(),200)}}

/* ---------- notes: the second brain ---------- */
function md(src){let h=esc(src||'');
  h=h.replace(/==([^=\n]+)==/g,'<mark>$1</mark>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|\s)_([^_\n]+)_/g,'$1<i>$2</i>')
    .replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
  return h.split(/\n{2,}/).map(b=>{if(/^#{1,3} /.test(b))return `<h3>${b.replace(/^#+ /,'')}</h3>`;if(/^[-*] /m.test(b)&&b.split('\n').every(l=>/^[-*] /.test(l)||!l.trim()))return `<ul>${b.split('\n').filter(l=>l.trim()).map(l=>`<li>${l.replace(/^[-*] /,'')}</li>`).join('')}</ul>`;return `<p>${b.replace(/\n/g,'<br>')}</p>`}).join('')}
function openNote(id,pre={}){const isNew=!id;const n=isNew?newNoteObj(pre):S.notes[id];if(!n)return;delArmed=null;const b=isNew?(pre.projectId?'projects':pre.cat?'areas':'inbox'):noteBucket(n);
  const where=S.noteWhere=b==='archive'?(n.projectId?'projects':n.cat?'areas':n.topic?'resources':'inbox'):b;
  const view=!isNew&&S.sub.noteEdit!==id;
  sheet(`<form class="sheet wide" data-form="note" data-id="${id||''}" role="dialog" aria-label="Note" autocomplete="off">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span class="kind">${esc(kindLabel(n.kind))} · ${noteWhere(n)}</span><span style="display:flex;gap:4px">${isNew?'':`<button type="button" class="mini" data-act="note-pin" data-id="${n.id}" aria-label="${n.pinned?'Unpin':'Pin'}" style="color:${n.pinned?'var(--orange)':''}">${ICON.pin}</button>`}<button type="button" class="mini" data-act="close-sheet-btn" aria-label="Close">${ICON.x}</button></span></div>
    <div class="field ttl"><input id="n-title" value="${esc(n.title)}" placeholder="Title"></div>
    ${view?`<div class="md" data-act="note-edit" data-id="${n.id}" style="cursor:text;min-height:60px">${n.body?md(n.body):'<span class="hint">Tap to write…</span>'}</div><textarea id="n-body" hidden>${esc(n.body)}</textarea>`
      :`<div class="field"><textarea id="n-body" rows="9" placeholder="Write freely. Highlight the best parts with ==double equals==, bold with **stars**.">${esc(n.body)}</textarea></div>`}
    <div class="field"><label for="n-sum">✦ Distil: the point in your own words</label><textarea id="n-sum" rows="2" placeholder="If you read only this in a year, what should it say?" style="min-height:56px;background:color-mix(in srgb,var(--yellow) 12%,var(--sunk))">${esc(n.summary||'')}</textarea></div>
    <div class="field"><span class="lbl">Organise (PARA)</span>${segHtml('n-where',where,[['projects','Project'],['areas','Area'],['resources','Resource'],['inbox','Inbox']])}</div>
    <div id="n-where-p" ${where==='projects'?'':'hidden'} class="field"><select id="n-proj">${projOptions(n.projectId,'')}</select></div>
    <div id="n-where-a" ${where==='areas'?'':'hidden'} class="field">${areaSeg('n-area',n.cat||'',false)}</div>
    <div id="n-where-r" ${where==='resources'?'':'hidden'} class="field"><input id="n-topic" list="topics" value="${esc(n.topic||'')}" placeholder="Topic, e.g. Leadership, Apologetics, Power BI"><datalist id="topics">${topics().map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div>
    <details class="more-f"><summary>Type, tags, link</summary><div class="in">
      <div class="field"><label for="n-kind">Type</label><select id="n-kind">${NOTE_KINDS.map(([v,l])=>`<option value="${v}" ${n.kind===v?'selected':''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="n-tags">Tags</label><input id="n-tags" value="${esc((n.tags||[]).join(', '))}" placeholder="comma, separated"></div>
      <div class="field"><label for="n-url">Link</label><input id="n-url" type="url" value="${esc(n.url||'')}" placeholder="https://"></div></div></details>
    <div class="foot">${isNew?'<span></span>':`<span style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn danger" data-act="del-armed" data-id="${n.id}">Delete</button><button type="button" class="btn" data-act="note-archive" data-id="${n.id}">${n.archived?'Unarchive':'Archive'}</button><button type="button" class="btn" data-act="note-task" data-id="${n.id}">${ICON.check}Make task</button></span>`}
      <button class="btn primary" type="submit">Save</button></div></form>`);
  if(isNew)document.getElementById(pre.title?'n-body':'n-title').focus()}
function readNote(f){const id=f.dataset.id;const n=id?S.notes[id]:newNoteObj({});const g=k=>document.getElementById(k)?.value??'';const where=segVal('n-where');
  const o={...n,title:g('n-title').trim(),body:g('n-body'),summary:g('n-sum').trim(),kind:g('n-kind')||n.kind||'note',tags:g('n-tags').split(',').map(x=>x.trim()).filter(Boolean),url:g('n-url').trim(),projectId:null,cat:null,topic:null};
  if(where==='projects')o.projectId=g('n-proj')||null;else if(where==='areas')o.cat=segVal('n-area')||null;else if(where==='resources')o.topic=g('n-topic').trim()||null;
  if(where==='projects'&&!o.projectId||where==='areas'&&!o.cat)o.topic=null;
  return o}
function noteToTask(id){const n=S.notes[id];if(!n)return;
  if(!noteArea(n)&&!n.projectId){closeSheet();openTaskSheet(null,{title:n.title||firstLine(n.body)||'',notes:(n.summary||n.body||'').slice(0,600),noteId:n.id,status:'next'});toast('Pick a channel for this task.');return}
  const t=newTask({title:n.title||firstLine(n.body)||'Follow up on note',notes:(n.summary||n.body||'').slice(0,600),projectId:n.projectId||null,cat:noteArea(n)||n.cat||null,status:noteArea(n)||n.projectId?'next':'inbox',noteId:n.id});
  saveTask(t);closeSheet();toast(`Task created: <b>${esc(t.title)}</b>`,()=>deleteTask(t.id));setTimeout(()=>openTaskSheet(t.id),150)}

/* ---------- smaller sheets ---------- */
function openUnstick(id){const t=S.tasks[id];if(!t)return;
  sheet(`<div class="sheet" role="dialog" aria-label="Unstick"><h2>This is stuck. Decide.</h2><p class="lead"><b style="color:var(--ink)">${esc(t.title)}</b> has been moved ${t.resched||0} times. Usually it's one of these.</p>
    <div class="quick" style="grid-template-columns:1fr 1fr">
      <button data-act="unstick-do" data-id="${id}" data-d="small">${ICON.target}It's too big<small style="font-weight:400;color:var(--muted)">Write the first tiny step</small></button>
      <button data-act="unstick-do" data-id="${id}" data-d="start">${ICON.bolt}I'm avoiding it<small style="font-weight:400;color:var(--muted)">Start for 2 minutes now</small></button>
      <button data-act="unstick-do" data-id="${id}" data-d="wait">${ICON.people}Someone else should<small style="font-weight:400;color:var(--muted)">Delegate and wait</small></button>
      <button data-act="unstick-do" data-id="${id}" data-d="drop">${ICON.moon}It doesn't matter now<small style="font-weight:400;color:var(--muted)">Move to someday</small></button></div>
    <div class="foot"><span></span><button class="btn ghost" data-act="close-sheet-btn">Not now</button></div></div>`)}
function openPlay(){const pl=playToday();const td=today();const log=(S.meta.play||{})[td]||[];
  sheet(`<div class="sheet" role="dialog" aria-label="Play time"><h2>${pl.left} min to enjoy</h2><p class="lead">Earned today: ${pl.earned} min · spent: ${pl.spent} min. Finish tasks to earn more. Small tasks earn ${(S.meta.playRates||PLAY).S}, large ones ${(S.meta.playRates||PLAY).L}.</p>
    <div class="quick" style="grid-template-columns:1fr 1fr">${['Social media','Games'].map(w=>[10,15,30].map(mn=>`<button data-act="play-spend" data-id="${w}" data-m="${mn}" ${mn>pl.left?'disabled':''}>${w==='Games'?ICON.play:ICON.people}${w} · ${mn} min</button>`).join('')).join('')}</div>
    ${log.length?`<div class="hint">Today: ${log.map(x=>`${esc(x.what)} ${x.mins}m`).join(' · ')}</div>`:''}
    <div class="foot"><span></span><button class="btn ghost" data-act="close-sheet-btn">Close</button></div></div>`)}
function openGiveDates(pid){const list=openTasks().filter(t=>(!pid||t.projectId===pid)&&t.projectId&&!barDates(t)).slice(0,40);
  sheet(`<form class="sheet" data-form="give-dates" role="dialog" aria-label="Add dates"><h2>Add dates</h2><p class="lead">Give each step a start and a due date. Leave start empty for a one-day step.</p>
    <div class="list">${list.map(t=>`<div class="row" style="display:grid;gap:6px"><b style="font-weight:550">${esc(t.title)}</b><div class="meta"><span>${esc(projOf(t)?.name||'')}</span></div><div class="grid2"><input type="date" data-gs="${t.id}" aria-label="Start" style="border:0;background:var(--sunk);border-radius:10px;padding:8px 10px"><input type="date" data-gd="${t.id}" aria-label="Due" style="border:0;background:var(--sunk);border-radius:10px;padding:8px 10px"></div></div>`).join('')}</div>
    <div class="foot"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Save dates</button></div></form>`)}

/* ---------- 2-minute start ---------- */
let T=null;try{T=JSON.parse(localStorage.getItem('st-timer')||'null')}catch{}
function setTimer(t){T=t;try{t?localStorage.setItem('st-timer',JSON.stringify(t)):localStorage.removeItem('st-timer')}catch{}drawTimer()}
function startTimer(id,mins=2){const t=S.tasks[id];if(!t)return;closeSheet();setTimer({id,until:Date.now()+mins*60000,mins});saveTask({...t,starts:(t.starts||0)+1,todayOn:today(),status:['inbox','someday'].includes(t.status)?'next':t.status});tone([440,554,660],.08,.06);
  toast(mins===2?'Two minutes. Go.':`${mins} minutes of focus. Go.`)}
function drawTimer(){const root=document.getElementById('timer-root');if(!root)return;const t=T&&S.tasks[T.id];if(!t){root.innerHTML='';return}
  const ms=T.until-Date.now();const over=ms<=0;const s=Math.max(0,Math.ceil(ms/1000));
  if(over&&!T.rang){T.rang=true;try{localStorage.setItem('st-timer',JSON.stringify(T))}catch{}tone([880,1100,1320],.12,.08);buzz([60,40,60])}
  root.innerHTML=`<div class="timerbar" role="status"><b>${over?'✓':`${Math.floor(s/60)}:${pad(s%60)}`}</b><span>${over?'Keep going?':esc(t.title)}</span>${over?`<button data-act="timer-more">+15 min</button>`:''}<button class="ok" data-act="timer-done" data-id="${t.id}">Done</button><button data-act="timer-stop" aria-label="Stop">${ICON.x}</button></div>`}
setInterval(()=>{if(T)drawTimer()},1000);
