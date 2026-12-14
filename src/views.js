/* ================= views ================= */
const TABS=[['today','Command',ICON.today],['inbox','Inbox',ICON.inbox],['plus','Capture',ICON.plus],['areas','Channels',ICON.areas],['brain','Brain',ICON.brain],['money','Money',ICON.rupee]];
const TABOF=v=>({upcoming:'today',review:'today',settings:'today',area:'areas',project:'areas',timeline:'areas'})[v]||v;
const inboxCount=()=>openTasks().filter(t=>t.status==='inbox').length+notes().filter(n=>noteBucket(n)==='inbox').length;

/* ---------- shared bits ---------- */
function taskRow(t,o={}){const td=today();const p=projOf(t);const done=t.status==='done';const a=areaOf(t);const m=[];
  if(!o.noArea&&a&&!(o.noProj&&p))m.push(`<span><i class="pdot" style="background:${areaVar(a)}"></i>${esc(a)}</span>`);
  if(p&&!o.noProj&&p.name!==a)m.push(`<span>${ICON.folder}${esc(p.name)}</span>`);
  const hm=slotHm(t);
  if(t.status==='waiting')m.push(`<span>${ICON.wait}Waiting on ${esc(t.waitingOn||'someone')}</span>`);
  if(t.due&&!done){const l=dueLabel(t.due);if(!(o.hideToday&&t.due===td))m.push(`<span class="${l.c}">${ICON.cal}${l.t}</span>`)}
  if(hm&&!done&&(t.due===td||t.todayOn===td||o.showTime))m.push(`<span class="${isMissed(t)?'late':''}">${ICON.clock}${fmtTime(hm)}${t.auto?' (suggested)':''}</span>`);
  if(t.recur)m.push(`<span>${ICON.repeat}${esc(recurLabel(t))}</span>`);
  const kids=tasks().filter(x=>x.parentId===t.id);if(kids.length)m.push(`<span>${kids.filter(k=>k.status==='done').length}/${kids.length} sub-steps</span>`);
  if(t.notes&&!o.compact)m.push(`<span>${ICON.note}</span>`);
  if(t.priority===1&&!done)m.push(`<span class="tag" style="color:var(--danger)">High</span>`);
  if(done&&t.doneAt)m.push(`<span>Done ${isoDay(t.doneAt)===td?'today':fmtD(isoDay(t.doneAt))}</span>`);
  return `<div class="row ${done?'done':''} ${t.priority===1?'p1':''} ${o.sub?'sub':''} ${isMissed(t)?'missed':''}" style="--ac:${a?areaVar(a):'var(--faint)'}">
    <button class="check" data-act="done" data-id="${t.id}" aria-label="${done?'Mark not done':'Complete'}: ${esc(t.title)}">${ICON.check}</button>
    <div class="body"><button class="title" data-act="edit" data-id="${t.id}">${esc(t.title)}</button>${m.length?`<div class="meta">${m.join('')}</div>`:''}</div>
    ${o.star&&!done?`<button class="mini star ${t.mustWinOn===td?'on':''}" data-act="win" data-id="${t.id}" aria-label="${t.mustWinOn===td?'Remove from':'Add to'} today's top 3" title="Top 3 today">${ICON.star}</button>`:''}
    ${o.go&&!done?`<button class="go" data-act="start" data-id="${t.id}">${ICON.bolt}Start</button>`:''}
  </div>`}
const listOf=(ts,o)=>ts.length?`<div class="list">${ts.map(t=>taskRow(t,o)).join('')}</div>`:'';
function alertHtml(a){return `<div class="alert"><span class="ai" style="--ac:${a.ac}">${a.ic}</span><span class="at"><b>${esc(a.t)}</b><small>${esc(a.s||'')}</small></span>${a.btn?`<button class="btn sm" data-act="${a.act}" data-id="${a.id||''}">${a.btn}</button>`:''}</div>`}
const head=(title,kick,acts='')=>`<header class="ph"><div>${kick?`<div class="kick">${kick}</div>`:''}<h1>${title}</h1></div><div class="acts">${acts}</div></header>`;
const syncChip=()=>`<span class="sync ${S.mode==='sync'?'ok':S.mode==='slow'?'slow':''}" title="${S.mode==='sync'?'Synced':S.mode==='local'?'Saved on this device':'Connecting'}"><i class="d"></i>${S.mode==='sync'?'':S.mode==='local'?'This device':S.mode==='slow'?'Offline':'Connecting'}</span>`;

/* ---------- shell ---------- */
function shellHtml(){const v=S.view,tab=TABOF(v);const ib=inboxCount();const late=activeTasks().filter(t=>t.due&&t.due<today()).length;
  const nav=(view,label,ic,n,hot,arg)=>`<button class="nav" data-go="${view}" ${arg?`data-arg="${esc(arg)}"`:''} aria-current="${(S.view===view&&(!arg||S.arg===arg))?'page':'false'}">${ic}${label}${n?`<span class="n ${hot?'hot':''}">${n}</span>`:''}</button>`;
  const side=`<div class="brand"><span class="mark">${ICON.logo}</span>${APP}</div>
    <button class="btn primary cap" data-act="capture">${ICON.plus}Capture <span class="kbd" style="color:rgba(255,255,255,.8);border-color:rgba(255,255,255,.35)">N</span></button>
    ${nav('today','Command',ICON.today,late,late>0)}${nav('upcoming','Upcoming',ICON.cal)}${nav('inbox','Inbox',ICON.inbox,ib,ib>0)}
    ${nav('timeline','Timeline',ICON.gantt)}${nav('brain','Second brain',ICON.brain,notes().filter(n=>!n.archived).length||'')}${nav('money','Money',ICON.rupee,moneyTodo().length||'',moneyTodo().length>0)}${nav('review','Weekly review',ICON.review,reviewDue()?'Due':'',reviewDue())}
    <div class="side-h">Channels <button data-go="areas" aria-label="All channels">${ICON.areas}</button></div>
    ${areas().map(a=>{const n=openTasks().filter(t=>areaOf(t)===a.n&&t.status!=='someday').length;return `<button class="nav" data-go="area" data-arg="${esc(a.n)}" aria-current="${S.view==='area'&&S.arg===a.n?'page':'false'}"><i class="dot" style="background:var(${a.c})"></i>${esc(a.n)}${n?`<span class="n">${n}</span>`:''}</button>`}).join('')}
    <div class="grow"></div>${nav('settings','Settings',ICON.gear)}<div style="padding:8px 10px">${syncChip()}</div>`;
  const tabs=TABS.map(([k,l,ic])=>k==='plus'?`<button class="tab plus" data-act="capture" aria-label="Capture"><span class="pl">${ic}</span>${l}</button>`
    :`<button class="tab" data-go="${k}" aria-current="${tab===k?'page':'false'}">${ic}${l}${k==='inbox'&&ib?`<span class="badge">${ib}</span>`:''}${k==='today'&&late?`<span class="badge">${late}</span>`:''}</button>`).join('');
  return{side,tabs}}

/* ---------- coach: one clear next move ---------- */
function reviewDue(){const ws=weekStart();const done=(S.meta.reviews||[]).some(d=>d>=ws);const dw=new Date().getDay();return !done&&(dw===0||dw>=5||dw===1)}
function coachCard(m){const h=hourNow(),td=today();const ib=inboxCount();const planned=(S.meta.plans||{})[td];const closed=S.meta.reports?.[td]?.closed;
  const winsLeft=m.wins.filter(t=>t.status!=='done');
  let c;
  if(closed)c={cls:'night',eye:'Day closed',h:'Shut down. Tomorrow is set.',p:'Off the clock. The list will be here at 7.',btns:[['open-shutdown','Tomorrow\'s plan']]};
  else if(h>=19&&(m.wins.length||m.doneToday.length||planned))c={cls:'night',eye:'Close-out',h:'Close the day. No open loops.',p:'Every unfinished item gets a date or gets killed. Set tomorrow\'s 3 priorities. Two minutes.',btns:[['open-shutdown','Close out']]};
  else if(!planned&&h<15&&!m.wins.length)c={eye:'Morning briefing',h:'There is no plan for today.',p:`${m.overdue.length?`${plural(m.overdue.length,'commitment')} already missed. `:''}Decide the backlog, then commit to 3 priorities. An unplanned day gets spent on other people's agendas.`,btns:[['open-plan','Plan now'],ib?['go-inbox',`Inbox ${ib}`]:null]};
  else if(m.overdue.length>=3&&!planned)c={cls:'warn',eye:'Exception',h:`${plural(m.overdue.length,'commitment')} missed`,p:'Each one is a promise you broke to yourself. Give it a real date or kill it. Now.',btns:[['triage','Decide now']]};
  else if(ib>=5)c={cls:'warn',eye:'Unprocessed',h:`${ib} items unsorted`,p:'Unsorted input is unmanaged risk. Process to zero.',btns:[['process','Process']]};
  else if(reviewDue()&&h>=9)c={eye:'Weekly review',h:'Your weekly review is due.',p:'Twenty minutes. Not optional. This is how nothing slips.',btns:[['go-review','Run it']]};
  else if(winsLeft.length)c={eye:`Priority ${m.wins.length-winsLeft.length+1} of ${m.wins.length}`,h:winsLeft[0].title,p:'Start now. Two minutes. Do not negotiate with yourself.',btns:[['start','Start',winsLeft[0].id],['edit','Open',winsLeft[0].id]]};
  else if(m.wins.length)c={cls:'calm',eye:'Delivered',h:'All priorities delivered.',p:'That was the job. Anything more is margin.',btns:[]};
  else{const nx=sortTasks(activeTasks().filter(t=>t.status==='next'&&!isBlocked(t)))[0];
    c=nx?{eye:'No priorities set',h:nx.title,p:'Commit to 3 priorities, or execute this one now.',btns:[['open-plan','Set priorities'],['start','Start',nx.id]]}
      :{cls:'calm',eye:'Clear',h:'Nothing is waiting on you.',p:'Capture what is on your mind. Then set direction.',btns:[['capture','Capture']]}}
  return `<div class="coach ${c.cls||''}"><span class="eye">${c.eye}</span><h2>${esc(c.h)}</h2><p>${esc(c.p)}</p>${c.btns.filter(Boolean).length?`<div class="cta">${c.btns.filter(Boolean).map((b,i)=>`<button class="btn ${i?'ghost':''}" data-act="${b[0]}" ${b[2]?`data-id="${b[2]}"`:''}>${b[1]}</button>`).join('')}</div>`:''}</div>`}

/* ---------- scorecard ---------- */
function scorecard(){const td=today(),ws=weekStart();const wk=tasks().filter(t=>t.mustWinOn&&t.mustWinOn>=ws&&t.mustWinOn<=td);
  const hit=wk.filter(t=>t.status==='done').length;
  const doneWk=tasks().filter(t=>t.status==='done'&&t.due&&isoDay(t.doneAt)>=ws);const onTime=doneWk.filter(t=>isoDay(t.doneAt)<=t.due).length;
  const late=activeTasks().filter(t=>t.due&&t.due<td).length;const stuck=openTasks().filter(t=>(t.resched||0)>=3).length;
  const tile=(v,l,bad,act,ok)=>`<button class="kpi ${bad?'bad':ok?'good':''}" ${act?`data-act="${act}"`:''}><b>${v}</b><span>${l}</span></button>`;
  const good=(c)=>c?'good':'';
  return `<div class="kpis">${tile(wk.length?`${hit}/${wk.length}`:'–','Priorities hit',wk.length&&hit/wk.length<.6)}${tile(doneWk.length?Math.round(onTime/doneWk.length*100)+'%':'–','On time',doneWk.length&&onTime/doneWk.length<.8)}${tile(late,'Overdue',late>0,'triage',late===0)}${tile(stuck,'Stuck',stuck>0,'',stuck===0)}</div>`}

/* ---------- Today ---------- */
function viewToday(){const m=todayModel();const td=m.td;const pl=playToday();const st=streak();
  const d=new Date();
  const top=`<header class="ph"><div><div class="kick">${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><h1>Command</h1></div>
    <div class="acts"><button class="pill play" data-act="play" title="Earned break">${ICON.play}${pl.left}m</button>${st>1?`<span class="pill streak">${ICON.flame}${st}d</span>`:''}<button class="icon-btn" data-go="settings" aria-label="Settings">${ICON.gear}</button></div></header>`;
  const winSlots=[0,1,2].map(i=>{const t=m.wins[i];if(!t)return `<button class="win empty" data-act="open-plan"><b>P${i+1}</b> Unassigned. Commit to it.</button>`;
    return `<div class="win ${t.status==='done'?'won':''}"><span class="pn">P${i+1}</span>${taskRow(t,{star:true,go:true,hideToday:true})}</div>`}).join('');
  const rad=radar();
  return `${top}${coachCard(m)}${scorecard()}${typeof moneyStrip==='function'?moneyStrip():''}
    <section><div class="sec-head"><h2>Priorities</h2><span class="sub">${m.wins.length?`${m.wins.filter(t=>t.status==='done').length} of ${m.wins.length} delivered`:'None committed'}</span></div><div class="wins">${winSlots}</div></section>
    ${dayCalHtml()}
    ${m.overdue.length?`<section><div class="sec-head"><h2 style="color:var(--danger)">Missed commitments</h2><button class="btn sm" data-act="triage">Decide all</button></div>${listOf(sortTasks(m.overdue).slice(0,6),{star:true})}${m.overdue.length>6?`<div class="hint" style="padding:0 6px">and ${m.overdue.length-6} more</div>`:''}</section>`:''}
    ${rad.length?`<section><div class="sec-head"><h2>Exceptions</h2><span class="sub">${rad.length}</span></div><div class="radar">${rad.slice(0,S.sub.radarAll?99:5).map(alertHtml).join('')}</div>${rad.length>5&&!S.sub.radarAll?`<button class="btn ghost" data-act="radar-all">Show ${rad.length-5} more</button>`:''}</section>`:''}
    ${m.doneToday.length?`<section><div class="sec-head"><h2>Delivered today</h2><span class="sub">${m.doneToday.length}</span></div>${listOf(m.doneToday,{compact:true})}</section>`:''}`}

/* ---------- Upcoming ---------- */
function viewUpcoming(){const td=today();const open=activeTasks();const days=[];
  for(let i=0;i<14;i++){const d=addDays(td,i);const ts=open.filter(t=>(t.due===d)||(i===0&&t.due&&t.due<td)||(t.todayOn===d&&!t.due));
    const deadlines=projects().filter(p=>p.deadline===d);
    if(ts.length||deadlines.length||i<2)days.push({d,ts:ts.sort((a,b)=>(slotHm(a)||'99').localeCompare(slotHm(b)||'99')),deadlines})}
  const later=sortTasks(open.filter(t=>t.due&&t.due>=addDays(td,14)));
  const waiting=open.filter(t=>t.status==='waiting');const undated=open.filter(t=>!t.due&&t.status==='next'&&!t.projectId);
  return `${head('Upcoming','Next two weeks',`<button class="btn sm" data-act="layout">Fit tasks into time slots</button>`)}
    ${days.map(x=>`<section><div class="dayh ${x.d===td?'today':''}"><span>${x.d===td?'Today':x.d===addDays(td,1)?'Tomorrow':parseYmd(x.d).toLocaleDateString(undefined,{weekday:'long'})}</span><small>${fmtD(x.d)}</small></div>
      ${x.deadlines.map(p=>alertHtml({ac:pcolor(p),ic:ICON.flag,t:`Deadline: ${p.name}`,s:`${projectInfo(p).open.length} steps open`,act:'open-project',id:p.id,btn:'Open'})).join('')}
      ${x.ts.length?listOf(x.ts,{showTime:true,hideToday:false}):`<div class="hint" style="padding:0 6px">Nothing due.</div>`}</section>`).join('')}
    ${later.length?`<section><div class="sec-head"><h2>Later</h2><span class="sub">${later.length}</span></div>${listOf(later.slice(0,15))}</section>`:''}
    ${waiting.length?`<section><div class="sec-head"><h2>Waiting for</h2><span class="sub">${waiting.length}</span></div>${listOf(waiting)}</section>`:''}
    ${undated.length?`<section><div class="sec-head"><h2>Anytime</h2><span class="sub">No date, no project</span></div>${listOf(sortTasks(undated),{star:true})}</section>`:''}`}

/* ---------- Inbox ---------- */
function fileChips(kind,id){return `<div class="chipbar" style="padding-top:2px">${areas().map(a=>`<button class="chip" data-act="file" data-kind="${kind}" data-id="${id}" data-area="${esc(a.n)}"><i class="pdot" style="background:var(${a.c})"></i>${esc(a.n)}</button>`).join('')}
  ${kind==='t'?`<button class="chip" data-act="to-note" data-id="${id}">${ICON.note}Keep as note</button>`:`<button class="chip" data-act="note-task" data-id="${id}">${ICON.check}Make it a task</button>`}</div>`}
function viewInbox(){const ts=openTasks().filter(t=>t.status==='inbox').sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''));
  const ns=notes().filter(n=>noteBucket(n)==='inbox').sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''));
  const n=ts.length+ns.length;
  return `${head('Inbox',n?`${plural(n,'item')} to sort`:'Everything has a home',n?`<button class="btn sm primary" data-act="process">Sort one by one</button>`:'')}
    <div class="addline">${ICON.plus}<form data-form="inbox-add" style="flex:1;display:flex"><input id="ib-in" placeholder="Task +channel, e.g. Call Raj fri +work" autocomplete="off" aria-label="Capture to inbox"></form></div>
    ${!n?`<div class="empty-note calm"><b>Inbox zero.</b><br>Capture anything the moment it shows up, with the + button. Sort it here later, in one sitting.</div>`:''}
    ${ts.length?`<section><div class="sec-head"><h2 style="color:var(--danger)">Tasks without a channel</h2><span class="sub">Tap one to file it</span></div><div class="list">${ts.map(t=>`<div class="row" style="display:grid;gap:6px;padding-left:14px"><div style="display:flex;gap:10px;align-items:flex-start">
      <button class="check" data-act="done" data-id="${t.id}" aria-label="Complete">${ICON.check}</button><div class="body"><button class="title" data-act="edit" data-id="${t.id}">${esc(t.title)}</button><div class="meta"><span>${ago(t.createdAt)}</span>${t.due?`<span>${ICON.cal}${dueLabel(t.due).t}</span>`:''}</div></div>
      <button class="mini" data-act="del" data-id="${t.id}" aria-label="Delete">${ICON.trash}</button></div>${fileChips('t',t.id)}</div>`).join('')}</div></section>`:''}
    ${ns.length?`<section><div class="sec-head"><h2>Notes</h2><span class="sub">Tap a channel to file it</span></div><div class="list">${ns.map(x=>`<div class="row" style="display:grid;gap:6px;padding-left:14px"><div style="display:flex;gap:10px;align-items:flex-start">
      <span style="color:var(--muted);padding-top:2px">${ICON.note}</span><div class="body"><button class="title" data-act="open-note" data-id="${x.id}">${esc(x.title||firstLine(x.body)||'Untitled note')}</button><div class="meta"><span>${ago(x.createdAt)}</span><span>${esc(kindLabel(x.kind))}</span></div></div></div>${fileChips('n',x.id)}</div>`).join('')}</div></section>`:''}
    <div class="hint" style="padding:0 6px">Tip: when you capture, type <code>+work</code> to file it straight away, <code>#project</code> for a project, a day like <code>fri</code> or <code>3pm</code> to schedule it, and <code>@waiting</code> if someone else has the ball.</div>`}

/* ---------- Areas (PARA) ---------- */
function areaStats(n){const td=today();const open=openTasks().filter(t=>areaOf(t)===n);const act=open.filter(t=>!['someday','inbox'].includes(t.status));
  const ps=projects().filter(p=>areaOfProject(p)===n);const late=act.filter(t=>t.due&&t.due<td).length;
  const next=sortTasks(act.filter(t=>t.status==='next'&&!isBlocked(t)))[0];const ideas=open.filter(t=>t.status==='someday').length;
  const nts=notes().filter(x=>!x.archived&&noteArea(x)===n).length;
  return{open,act,ps,late,next,ideas,nts}}
function viewAreas(){const seg=`<div class="segtabs"><button aria-pressed="true">Channels</button><button data-go="timeline" aria-pressed="false">Timeline</button></div>`;
  const loose=projects().filter(p=>!areaOfProject(p));
  return `${head('Channels','Every task lives in one',`<button class="btn sm" data-act="new-project">${ICON.plus}Project</button>`)}${seg}
    <div class="agrid">${areas().map(a=>{const s=areaStats(a.n);return `<button class="acard" data-go="area" data-arg="${esc(a.n)}" style="--ac:var(${a.c})">
      <span class="an"><i></i>${esc(a.n)}</span>
      <span class="nums"><span><b>${s.act.length}</b> open</span>${s.ps.length?`<span><b>${s.ps.length}</b> proj</span>`:''}${s.late?`<span class="late"><b>${s.late}</b> late</span>`:''}${isIdeas(a.n)?`<span><b>${s.ideas}</b> ideas</span>`:''}</span>
      ${isIdeas(a.n)?`<span class="nx"><small>Incubating</small>${s.ideas?plural(s.ideas,'idea'):'Nothing yet'}</span>`:s.next?`<span class="nx"><small>Next</small>${esc(s.next.title)}</span>`:`<span class="nx ${s.act.length?'none':''}" ${s.act.length?'':'style="color:var(--muted)"'}><small>Next</small>${s.act.length?'No next action. Fix it.':'Nothing open'}</span>`}
    </button>`}).join('')}</div>
    ${loose.length?`<section><div class="sec-head"><h2>Projects with no channel</h2></div>${loose.map(projCard).join('')}</section>`:''}
    <div class="hint" style="padding:0 6px">Channels match your Claude Duet channels. Every task belongs to one. Projects inside them have an end.</div>`}
function projCard(p){const i=projectInfo(p);const c=pcolor(p);
  return `<button class="pcard" data-act="open-project" data-id="${p.id}" style="--ac:${c}">
    <span class="pt"><b>${esc(p.name)}</b><span class="health ${i.health}">${HEALTH[i.health]}</span></span>
    <div class="pbar"><i style="width:${Math.round(i.progress*100)}%"></i></div>
    <span class="meta"><span>${Math.round(i.progress*100)}% · ${i.done}/${i.work.length} steps</span>${p.deadline?`<span class="${p.deadline<today()?'late':''}">${ICON.flag}${fmtD(p.deadline)}</span>`:''}${i.overdue.length?`<span class="late">${i.overdue.length} late</span>`:''}</span>
    <span class="nextline ${i.nextAction?'':'none'}">Next: <b>${i.nextAction?esc(i.nextAction.title):i.open.length?'none set. A project without one is a wish.':'add the first step'}</b></span></button>`}
function viewArea(n){if(!areaNames().includes(n))return viewAreas();const a=areas().find(x=>x.n===n);const s=areaStats(n);const td=today();
  const loose=s.open.filter(t=>!t.projectId);
  const next=sortTasks(loose.filter(t=>t.status==='next'));const waiting=s.open.filter(t=>t.status==='waiting');const someday=sortTasks(s.open.filter(t=>t.status==='someday'));
  const nts=notes().filter(x=>!x.archived&&noteArea(x)===n).sort(byUpdated).slice(0,6);
  const rad=radar(n).filter(r=>r.k!=='quiet');
  const doneWk=tasks().filter(t=>t.status==='done'&&areaOf(t)===n&&isoDay(t.doneAt)>=weekStart()).length;
  return `<div><button class="crumb" data-go="areas">${ICON.left}Channels</button></div>
    ${head(`<span style="display:inline-flex;gap:10px;align-items:center"><i style="width:14px;height:14px;border-radius:5px;background:var(${a.c})"></i>${esc(n)}</span>`,`${s.act.length} open · ${doneWk} done this week`,`<button class="btn sm" data-act="capture" data-area="${esc(n)}">${ICON.plus}Add</button>`)}
    ${rad.length?`<div class="radar">${rad.map(alertHtml).join('')}</div>`:''}
    ${isIdeas(n)?'':`<section><div class="sec-head"><h2>Projects</h2><button class="btn sm" data-act="new-project" data-area="${esc(n)}">${ICON.plus}New</button></div>
      ${s.ps.length?s.ps.map(projCard).join(''):`<div class="empty-note calm">No projects here. A project is anything with more than one step and an end.</div>`}</section>`}
    <section><div class="sec-head"><h2>${isIdeas(n)?'Ideas':'Next actions'}</h2><span class="sub">${isIdeas(n)?'Incubating until you decide':'Not part of a project'}</span></div>
      <div class="addline">${ICON.plus}<form data-form="quick-add" data-area="${esc(n)}" style="flex:1;display:flex"><input placeholder="${isIdeas(n)?'New idea…':'Add a task to '+esc(n)+'…'}" autocomplete="off" aria-label="Add to ${esc(n)}"></form></div>
      ${isIdeas(n)?(someday.length?`<div class="list">${someday.map(t=>`${taskRow(t,{noArea:true})}`).join('')}</div>`:''):listOf(next,{noArea:true,star:true})}</section>
    ${waiting.length?`<section><div class="sec-head"><h2>Waiting for</h2></div>${listOf(waiting,{noArea:true})}</section>`:''}
    ${!isIdeas(n)&&someday.length?`<section><div class="sec-head"><h2>Someday</h2><span class="sub">${someday.length}</span></div>${listOf(someday,{noArea:true})}</section>`:''}
    <section><div class="sec-head"><h2>Notes</h2><span style="display:flex;gap:6px"><button class="btn sm" data-act="new-note" data-area="${esc(n)}">${ICON.plus}Note</button>${nts.length?`<button class="btn sm" data-act="brain-area" data-id="${esc(n)}">All</button>`:''}</span></div>
      ${nts.length?`<div class="notes">${nts.map(noteCard).join('')}</div>`:`<div class="hint" style="padding:0 6px">Ideas, references and thoughts for ${esc(n)} collect here.</div>`}</section>`}

/* ---------- Project ---------- */
function viewProject(id){const p=S.projects[id];if(!p)return viewAreas();const i=projectInfo(p);const a=areaOfProject(p);const mode=S.sub.pmode||'list';const td=today();
  const seg=`<div class="segtabs">${[['list','List'],['board','Board'],['timeline','Timeline']].map(([k,l])=>`<button data-act="pmode" data-id="${k}" aria-pressed="${mode===k}">${l}</button>`).join('')}</div>`;
  const left=p.deadline?diffDays(p.deadline,td):null;
  const nts=notes().filter(n=>n.projectId===p.id&&!n.archived).sort(byUpdated);
  let body='';
  if(mode==='board')body=boardHtml(p,i);
  else if(mode==='timeline')body=timelineSection([p],true);
  else body=projectList(p,i);
  return `<div><button class="crumb" data-go="${a?'area':'areas'}" ${a?`data-arg="${esc(a)}"`:''}>${ICON.left}${esc(a||'Channels')}</button></div>
    <div class="phead" style="--ac:${pcolor(p)}">
      ${head(esc(p.name),`${a?esc(a)+' · ':''}<span class="health ${i.health}">${HEALTH[i.health]}</span>`,`<button class="icon-btn" data-act="edit-project" data-id="${p.id}" aria-label="Edit project">${ICON.edit}</button>`)}
      ${p.goal?`<div style="font-size:15px;color:var(--muted);padding:0 2px"><b style="color:var(--ink)">Done when:</b> ${esc(p.goal)}</div>`:''}
      <div class="pbar"><i style="width:${Math.round(i.progress*100)}%"></i></div>
      <div class="pstats"><span><b>${Math.round(i.progress*100)}%</b>done</span><span><b>${i.open.length}</b>open</span>${i.overdue.length?`<span><b style="color:var(--danger)">${i.overdue.length}</b>late</span>`:''}${left!=null?`<span><b ${left<0?'style="color:var(--danger)"':''}>${left<0?-left:left}</b>${left<0?'days over':'days left'}</span>`:''}</div>
      ${i.nextAction?alertHtml({ac:pcolor(p),ic:ICON.target,t:i.nextAction.title,s:'Next action',act:'start',id:i.nextAction.id,btn:'Start'}):i.open.length||!i.all.length?alertHtml({ac:'var(--orange)',ic:ICON.target,t:'No next action',s:'What is the very next physical step?',act:'add-next',id:p.id,btn:'Add'}):''}
    </div>${seg}${body}
    <section><div class="sec-head"><h2>Notes &amp; resources</h2><button class="btn sm" data-act="new-note" data-project="${p.id}">${ICON.plus}Note</button></div>
      ${nts.length?`<div class="notes">${nts.map(noteCard).join('')}</div>`:`<div class="hint" style="padding:0 6px">Keep meeting notes, research and links for this project here.</div>`}</section>`}
function projectList(p,i){const all=i.all.filter(t=>t.title);const kids={};all.forEach(t=>{if(t.parentId)(kids[t.parentId]=kids[t.parentId]||[]).push(t)});
  const top=all.filter(t=>!t.parentId||!S.tasks[t.parentId]);const phases=p.phases||[];const valid=new Set(phases.map(x=>x.id));
  const showDone=S.sub.showDone;
  const order=list=>[...list.filter(t=>t.status!=='done').sort((a,b)=>(a.start||a.due||'9999').localeCompare(b.start||b.due||'9999')||(a.createdAt||'').localeCompare(b.createdAt||'')),...(showDone?list.filter(t=>t.status==='done'):[])];
  const rowsOf=list=>order(list).map(t=>taskRow(t,{noArea:true,noProj:true,star:true})+(kids[t.id]||[]).filter(k=>showDone||k.status!=='done').map(k=>taskRow(k,{noArea:true,noProj:true,sub:true})).join('')).join('');
  const block=(ph,list)=>{const lv=list.flatMap(t=>(kids[t.id]||[]).length?kids[t.id]:[t]).filter(t=>!t.milestone);const dn=lv.filter(t=>t.status==='done').length;const r=rowsOf(list);
    return `<div class="phase-h"><span>${ph?esc(ph.name):phases.length?'Not in a phase':'Steps'}</span><span>${dn}/${lv.length}</span></div>${r?`<div class="list">${r}</div>`:''}
      <div class="addline">${ICON.plus}<form data-form="quick-add" data-project="${p.id}" data-phase="${ph?ph.id:''}" style="flex:1;display:flex"><input placeholder="Add a step${ph?' to '+esc(ph.name):''}…" autocomplete="off"></form></div>`};
  const doneN=all.filter(t=>t.status==='done').length;
  return `<section>${phases.map(ph=>block(ph,top.filter(t=>t.phaseId===ph.id))).join('')}${block(null,top.filter(t=>!valid.has(t.phaseId)))}
    ${doneN?`<button class="btn ghost" data-act="show-done">${showDone?'Hide':'Show'} ${doneN} done</button>`:''}</section>`}
function boardHtml(p,i){const col=t=>t.status==='done'?'done':t.status==='waiting'?'waiting':t.stage==='doing'?'doing':'todo';
  const cols=[['todo','To do'],['doing','Doing'],['waiting','Waiting'],['done','Done']];const leaves=i.leaves.filter(t=>t.title&&t.status!=='someday');
  return `<div class="board">${cols.map(([k,l])=>{const ts=leaves.filter(t=>col(t)===k).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
    return `<div class="bcol"><h3>${l}<span>${ts.length}</span></h3>${ts.slice(0,k==='done'?8:60).map(t=>`<div class="bcard"><button style="border:0;background:none;text-align:left;padding:0;font:inherit;color:inherit" data-act="edit" data-id="${t.id}">${esc(t.title)}</button>
      <div class="meta">${t.due?`<span class="${dueLabel(t.due).c}">${dueLabel(t.due).t}</span>`:''}${t.waitingOn?`<span>${esc(t.waitingOn)}</span>`:''}</div>
      <div class="bmove">${cols.filter(c=>c[0]!==k).map(c=>`<button data-act="bmove" data-id="${t.id}" data-to="${c[0]}">→ ${c[1]}</button>`).join('')}</div></div>`).join('')}</div>`}).join('')}</div>`}

/* ---------- Timeline (all projects) ---------- */
function viewTimeline(){const seg=`<div class="segtabs"><button data-go="areas" aria-pressed="false">Channels</button><button aria-pressed="true">Timeline</button></div>`;
  const fa=S.sub.tlArea||'';const list=projects().filter(p=>!fa||areaOfProject(p)===fa).sort((a,b)=>(projectInfo(a).start||'9999').localeCompare(projectInfo(b).start||'9999'));
  const used=[...new Set(projects().map(areaOfProject).filter(Boolean))];
  return `${head('Timeline','All projects',`<button class="btn sm" data-act="new-project">${ICON.plus}Project</button>`)}${seg}
    <div class="chipbar"><button class="chip" data-act="tl-area" data-id="" aria-pressed="${!fa}">All</button>${used.map(n=>`<button class="chip area" style="--ac:${areaVar(n)}" data-act="tl-area" data-id="${esc(n)}" aria-pressed="${fa===n}"><i class="pdot" style="background:${areaVar(n)}"></i>${esc(n)}</button>`).join('')}</div>
    ${list.length?timelineSection(list,false):`<div class="empty-note calm">No projects yet.</div>`}`}

/* ---------- Second brain ---------- */
const kindLabel=k=>(NOTE_KINDS.find(x=>x[0]===k)||['','Note'])[1];
const firstLine=s=>String(s||'').split('\n').find(l=>l.trim())?.replace(/^[#>*\-\s]+/,'').slice(0,80)||'';
const byUpdated=(a,b)=>(b.updatedAt||b.createdAt||'').localeCompare(a.updatedAt||a.createdAt||'');
function noteBucket(n){if(n.archived)return'archive';const p=n.projectId&&S.projects[n.projectId];if(p)return p.archived?'archive':'projects';if(n.cat&&areaNames().includes(n.cat))return'areas';if(n.topic)return'resources';return'inbox'}
const topics=()=>[...new Set(notes().filter(n=>n.topic&&!n.archived).map(n=>n.topic))].sort();
function noteWhere(n){const b=noteBucket(n);const p=n.projectId&&S.projects[n.projectId];
  return b==='projects'?`${ICON.folder}${esc(p.name)}`:b==='areas'?`<i class="pdot" style="background:${areaVar(n.cat)}"></i>${esc(n.cat)}`:b==='resources'?`${ICON.book}${esc(n.topic)}`:b==='archive'?`${ICON.archive}Archive`:`${ICON.inbox}Inbox`}
function noteCard(n){const t=n.title||firstLine(n.body)||'Untitled note';const snip=String(n.body||'').replace(/[#*=>_`]/g,'').replace(/\s+/g,' ').trim().slice(0,220);
  return `<button class="ncard" data-act="open-note" data-id="${n.id}">${n.pinned?`<span class="pin">${ICON.pin}</span>`:''}
    <span class="kind">${esc(kindLabel(n.kind))}${n.summary?' · ✦ distilled':''}</span><b>${esc(t)}</b>
    ${n.summary?`<p class="sum">${esc(n.summary)}</p>`:snip&&snip!==t?`<p>${esc(snip)}</p>`:''}
    <span class="meta"><span>${noteWhere(n)}</span>${(n.tags||[]).slice(0,3).map(x=>`<span class="tag">${esc(x)}</span>`).join('')}<span>${fmtD(isoDay(n.updatedAt||n.createdAt))}</span></span></button>`}
function viewBrain(){const f=S.sub.bf||'all';const q=(S.q||'').trim().toLowerCase();const fa=S.sub.barea||'';const ft=S.sub.btopic||'';
  const all=notes();const cnt=b=>all.filter(n=>noteBucket(n)===b).length;
  let list=all.filter(n=>f==='all'?noteBucket(n)!=='archive':noteBucket(n)===f);
  if(fa)list=list.filter(n=>noteArea(n)===fa);if(ft)list=list.filter(n=>n.topic===ft);
  if(q)list=all.filter(n=>[n.title,n.body,n.summary,n.topic,(n.tags||[]).join(' '),n.url].join(' ').toLowerCase().includes(q));
  list.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||byUpdated(a,b));
  const old=all.filter(n=>!n.archived&&diffDays(today(),isoDay(n.updatedAt||n.createdAt))>=14);
  const rs=old.length?old[(new Date().getDate()*7+old.length)%old.length]:null;
  const box=(k,l,s)=>`<button class="pbox" data-act="bf" data-id="${k}" aria-pressed="${f===k}"><b>${cnt(k)}</b><span>${l}</span><small>${s}</small></button>`;
  return `${head('Second brain','Capture · Organise · Distil · Express',`<button class="btn sm primary" data-act="new-note">${ICON.plus}Note</button>`)}
    <div class="search">${ICON.search}<input id="bq" type="search" placeholder="Search notes, ideas, links…" value="${esc(S.q||'')}" autocomplete="off" aria-label="Search notes"></div>
    ${q?'':`<div class="para">${box('projects','Projects','Active, with an end')}${box('areas','Areas','Ongoing responsibility')}${box('resources','Resources','Topics of interest')}${box('archive','Archive','Inactive, kept')}</div>
    <div class="chipbar"><button class="chip" data-act="bf" data-id="all" aria-pressed="${f==='all'}">All active</button><button class="chip" data-act="bf" data-id="inbox" aria-pressed="${f==='inbox'}">${ICON.inbox}Inbox <span class="n">${cnt('inbox')}</span></button>
      ${f==='resources'?topics().map(t=>`<button class="chip" data-act="btopic" data-id="${esc(t)}" aria-pressed="${ft===t}">${esc(t)}</button>`).join(''):areaNames().filter(a=>all.some(n=>noteArea(n)===a)).map(a=>`<button class="chip area" style="--ac:${areaVar(a)}" data-act="barea" data-id="${esc(a)}" aria-pressed="${fa===a}"><i class="pdot" style="background:${areaVar(a)}"></i>${esc(a)}</button>`).join('')}</div>`}
    ${!q&&rs&&f==='all'?`<section><div class="sec-head"><h2>Resurfaced</h2><span class="sub">From ${fmtD(isoDay(rs.updatedAt||rs.createdAt))}</span></div><div class="card resurf" style="gap:8px"><span class="kind">Worth a second look?</span><b style="font:650 17px var(--f-display)">${esc(rs.title||firstLine(rs.body))}</b>${rs.summary||rs.body?`<div style="font-size:14px;color:var(--muted);line-height:1.45">${esc((rs.summary||rs.body).slice(0,240))}</div>`:''}<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="open-note" data-id="${rs.id}">Open</button><button class="btn sm" data-act="distil" data-id="${rs.id}">Distil it</button><button class="btn sm" data-act="note-task" data-id="${rs.id}">Act on it</button></div></div></section>`:''}
    ${list.length?`<div class="notes">${list.map(noteCard).join('')}</div>`:`<div class="empty-note calm">${q?'No notes match.':f==='inbox'?'<b>Brain inbox is clear.</b>':'<b>Your second brain starts here.</b><br>Save anything worth keeping: ideas, sermon thoughts, meeting notes, quotes, links. File it by project, area or topic, and highlight what matters with <code>==like this==</code>.'}</div>`}`}

/* ---------- Weekly review ---------- */
function viewReview(){const ws=weekStart();const ck=S.meta.rcheck?.week===ws?S.meta.rcheck.done||{}:{};const td=today();
  const ib=inboxCount();const late=activeTasks().filter(t=>t.due&&t.due<td).length;const wait=openTasks().filter(t=>t.status==='waiting').length;
  const noNext=projects().filter(p=>{const i=projectInfo(p);return i.open.length&&!i.nextAction&&!i.open.some(t=>t.status==='waiting')}).length;
  const ideas=openTasks().filter(t=>t.status==='someday').length;const binbox=notes().filter(n=>noteBucket(n)==='inbox').length;
  const doneWk=tasks().filter(t=>t.status==='done'&&isoDay(t.doneAt)>=ws).length;
  const out=S.meta.outcomes?.week===ws?S.meta.outcomes.items:['','',''];
  const steps=[
    ['clear','Get clear','inbox','Empty your inbox',ib?`${plural(ib,'item')} to sort`:'Inbox is empty','process',ib?'Sort':''],
    ['head','Get clear','brain','Brain dump','Write down every open loop in your head: promises, worries, ideas.','capture','Capture'],
    ['late','Get current','late','Decide every overdue task',late?`${late} overdue`:'Nothing overdue','triage',late?'Decide':''],
    ['wait','Get current','wait','Chase what you are waiting for',wait?`${wait} waiting. Follow up on anything stale.`:'Nothing waiting','go-upcoming',wait?'See list':''],
    ['proj','Get current','proj','Every project has a next action',noNext?`${noNext} project${noNext>1?'s':''} without one`:'All projects have a next step','go-areas','Check'],
    ['cal','Get current','cal','Look at the next two weeks','Anything to prepare, book or buy?','go-upcoming','Open'],
    ['areas','Get current','areas','Walk through each area','Is any area being neglected? Add one step to it.','go-areas','Open'],
    ['ideas','Get creative','ideas','Review ideas and someday',`${ideas} ideas incubating. Promote one, drop what's dead.`,'go-ideas','Open'],
    ['notes','Get creative','notes','Distil your notes',binbox?`${binbox} notes to file. Highlight what matters in recent ones.`:'Highlight what matters in this week\'s notes.','go-brain','Open']];
  const n=steps.filter(s=>ck[s[0]]).length;const done=(S.meta.reviews||[]).some(d=>d>=ws);
  return `${head('Weekly review',done?'Done this week. Well kept.':`Week of ${fmtD(ws)} · ${n}/${steps.length}`)}
    <div class="card" style="gap:6px"><span class="kind">This week</span><div class="pstats"><span><b>${doneWk}</b>done</span><span><b>${late}</b>overdue</span><span><b>${wait}</b>waiting</span><span><b>${projects().length}</b>projects</span></div></div>
    ${['Get clear','Get current','Get creative'].map(g=>`<section><div class="sec-head"><h2>${g}</h2></div><div class="checkl" style="gap:8px">${steps.filter(s=>s[1]===g).map(s=>`<label class="ck"><input type="checkbox" data-rc="${s[0]}" ${ck[s[0]]?'checked':''}><span class="body"><b>${s[3]}</b><small>${esc(s[4])}</small></span>${s[6]?`<button type="button" class="btn sm" data-act="${s[5]}">${s[6]}</button>`:''}</label>`).join('')}</div></section>`).join('')}
    <section><div class="sec-head"><h2>Three outcomes for next week</h2></div><div class="card">${[0,1,2].map(i=>`<div class="field"><input data-out="${i}" id="out-${i}" value="${esc(out[i]||'')}" placeholder="${['The one thing that must happen','Something for an area you neglected','Something for you or your people'][i]}"></div>`).join('')}</div></section>
    <button class="btn primary block" data-act="finish-review" ${done?'disabled':''}>${done?'Review complete':'Finish review'}</button>`}

/* ---------- Settings ---------- */
function viewSettings(){const rates=S.meta.playRates||PLAY;const theme=S.meta.theme||'auto';
  return `${head('Settings','')}
    <section><div class="sec-head"><h2>Channels</h2><span class="sub">Same names as your Duet channels</span></div>
      <div class="list">${areas().map((a,i)=>`<div class="arow"><button class="adot" style="background:var(${a.c})" data-act="area-color" data-id="${esc(a.n)}" aria-label="Change colour"></button><span class="name">${esc(a.n)}<small>${openTasks().filter(t=>areaOf(t)===a.n).length} open · ${projects().filter(p=>p.area===a.n).length} projects</small></span>
        <button class="mini" data-act="area-up" data-id="${i}" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="mini" data-act="area-rename" data-id="${esc(a.n)}" aria-label="Rename ${esc(a.n)}">${ICON.edit}</button><button class="mini" data-act="area-del" data-id="${esc(a.n)}" aria-label="Remove ${esc(a.n)}">${ICON.trash}</button></div>`).join('')}</div>
      <form class="aadd" data-form="area-add" autocomplete="off"><input id="aa-name" maxlength="24" placeholder="New channel, e.g. Family" aria-label="New channel"><button class="btn primary" type="submit">Add</button></form>
      <div class="hint" style="padding:0 6px">Renaming a channel moves its tasks and projects with it. If you rename or add one, update Duet's channel list too.</div></section>
    <section><div class="sec-head"><h2>Play time</h2><span class="sub">Earned by finishing tasks</span></div>
      <div class="card"><div class="grid3">${['S','M','L'].map(z=>`<div class="field"><label for="pr-${z}">${SIZE[z]} task</label><input id="pr-${z}" type="number" min="0" max="120" value="${rates[z]}" data-rate="${z}"></div>`).join('')}</div><div class="hint">Minutes earned per task. Top 3 tasks earn 5 more. Spend them on social media or games, guilt-free.</div></div></section>
    <section><div class="sec-head"><h2>App</h2></div><div class="list">
      <div class="arow"><span class="name">Appearance</span><div class="segtabs" style="width:210px">${[['auto','Auto'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button data-act="theme" data-id="${k}" aria-pressed="${theme===k}">${l}</button>`).join('')}</div></div>
      <div class="arow"><span class="name">Sounds</span><button class="btn sm" data-act="sound">${soundOn?'On':'Off'}</button></div>
      ${window.qdBackup?`<div class="arow"><span class="name">Calendar, backup &amp; account<small>Subscribe your phone calendar, export a backup, sign out</small></span><button class="btn sm" data-act="account">Open</button></div>`:''}
    </div></section>
    ${typeof moneySettingsHtml==='function'?moneySettingsHtml():''}
    <section><div class="sec-head"><h2>Quick capture syntax</h2></div><div class="card" style="font-size:14.5px;line-height:1.7;gap:4px">
      <div><code>+ministry</code> channel (required) · <code>#highshear</code> add to a project</div>
      <div><code>fri</code> <code>tomorrow</code> <code>jan 12</code> <code>in 3 days</code> due date · <code>3pm</code> <code>at 9</code> time slot · <code>30m</code> duration</div>
      <div><code>!1</code> high priority · <code>*L</code> large · <code>@waiting</code> someone else has it · <code>@someday</code> park it</div>
      <div><code>every mon wed</code> <code>daily</code> <code>monthly</code> repeat · One line per task in a brain dump</div></div></section>
    <div class="hint" style="text-align:center;padding:10px">${APP} · your data stays in your own database. Formerly Quest Deck.</div>`}

/* ---------- Money (its own code, unchanged) ---------- */
function viewMoneyPage(){return `${head('Money','Payments and budgets')}${viewMoney()}`}
