/* ================= day calendar =================
   One calendar for the day: a week strip, then a horizontal hour timeline with every booked task as a card.
   Drag a card sideways to move it (15-minute steps). Tap to open. Unscheduled work for the day is listed under it. */
const DC={start:6,end:23,hw:()=>innerWidth<600?92:120,laneH:66};
function dayItems(day){const items=[],loose=[];
  activeTasks().concat(tasks().filter(t=>t.status==='done'&&isoDay(t.doneAt)===day)).forEach(t=>{
    let sm=null;
    if(t.startAt){const d=new Date(t.startAt);if(ymd(d)===day)sm=mins(d)}
    else if(t.at&&t.due===day){const[h,m]=t.at.split(':').map(Number);sm=h*60+m}
    if(sm!=null){items.push({t,sm,dur:t.auto?(t.autoDur||t.dur||30):(t.dur||30)});return}
    if(t.status==='done')return;
    if(t.due===day||t.todayOn===day||t.mustWinOn===day||(day===today()&&t.due&&t.due<day&&!t.recur))loose.push(t)});
  return{items:items.sort((a,b)=>a.sm-b.sm),loose:sortTasks(loose)}}
function dayCalHtml(){const td=today();const day=S.sub.day||td;const HW=DC.hw();const ws=weekStart(day);
  const {items,loose}=dayItems(day);
  const strip=[...Array(7)].map((_,i)=>{const d=addDays(ws,i),dt=parseYmd(d);const n=dayItems(d).items.filter(x=>x.t.status!=='done').length;
    return `<button class="dpill ${d===day?'on':''} ${d===td?'td':''}" data-act="dc-day" data-id="${d}" aria-pressed="${d===day}"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString(undefined,{weekday:'short'})}</span>${n?`<i>${n}</i>`:''}</button>`}).join('');
  const lo=Math.min(DC.start,...items.map(x=>Math.floor(x.sm/60))),hi=Math.max(DC.end,...items.map(x=>Math.ceil((x.sm+x.dur)/60)));
  const W=(hi-lo)*HW+40,X=m=>(m-lo*60)/60*HW+16;
  const lanes=[];const placed=items.map(x=>{const left=X(x.sm),w=Math.max(156,x.dur/60*HW);let L=lanes.findIndex(end=>end<=left);if(L<0){L=lanes.length;lanes.push(0)}lanes[L]=left+w+10;return{...x,left,w,L}});
  const H=Math.max(2,lanes.length)*DC.laneH+40;
  const hours=[...Array(hi-lo+1)].map((_,i)=>`<span class="dc-h" style="left:${i*HW+16}px">${pad(lo+i)}:00</span><i class="dc-l" style="left:${i*HW+16}px"></i>`).join('');
  const nowM=mins(new Date());const now=day===td&&nowM>=lo*60&&nowM<=hi*60?`<div class="dc-now" style="left:${X(nowM)}px"><span>${fmtTime(pad(Math.floor(nowM/60))+':'+pad(nowM%60))}</span></div>`:'';
  const cards=placed.map(x=>{const t=x.t,a=areaOf(t),p=projOf(t);const done=t.status==='done';const end=x.sm+x.dur;const past=day<td||day===td&&end<nowM;
    const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
    return `<div class="dc-card ${done?'done':''} ${!done&&past?'late':''} ${t.auto?'auto':''}" data-dc="${t.id}" data-day="${day}" data-sm="${x.sm}" style="left:${x.left}px;top:${x.L*DC.laneH+34}px;width:${x.w}px;--ac:${a?areaVar(a):'var(--accent)'}">
      <i class="dc-dur" style="width:${Math.min(100,x.dur/60*HW/x.w*100)}%"></i>
      <b>${done?'✓ ':''}${esc(t.title)}</b><small>${hm(x.sm)}–${hm(end)} · ${fmtDur(x.dur)}${t.auto?' · suggested':''}${p?' · '+esc(p.name):a?' · '+esc(a):''}</small></div>`}).join('');
  const total=items.reduce((s,x)=>s+(x.t.status!=='done'?x.dur:0),0);
  return `<section class="dc">
    <div class="dc-top"><div><div class="dc-date">${parseYmd(day).toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'})}</div>
      <div class="dc-sub">${plural(items.filter(x=>x.t.status!=='done').length,'block')} booked · ${fmtDur(total||0)} committed${loose.length?` · <b>${loose.length} unscheduled</b>`:''}</div></div>
      <span style="display:flex;gap:8px"><button class="icon-btn" data-act="dc-week" data-id="-7" aria-label="Previous week">${ICON.left}</button>${day!==td?`<button class="btn sm" data-act="dc-day" data-id="${td}">Today</button>`:''}<button class="icon-btn" data-act="dc-week" data-id="7" aria-label="Next week">${ICON.right}</button></span></div>
    <div class="dstrip">${strip}</div>
    <div class="dc-h2"><span>Timeline</span><button class="btn sm" data-act="layout">Auto-schedule</button></div>
    <div class="dc-scroll" id="dcs" data-key="${day}" data-now="${day===td?X(nowM):X(9*60)}"><div class="dc-in" style="width:${W}px;height:${H}px">${hours}${now}${cards}
      ${!placed.length?`<div class="dc-empty" style="left:${X(9*60)}px">Nothing booked. A task without a time is a wish.</div>`:''}</div></div>
    ${loose.length?`<div class="dc-loose"><div class="dc-h2"><span style="color:var(--danger)">Unscheduled · give each a time</span></div>${listOf(loose.slice(0,8),{star:true,hideToday:day===td})}${loose.length>8?`<div class="hint" style="padding:0 6px">and ${loose.length-8} more</div>`:''}</div>`:''}
    <button class="btn primary block big" data-act="new-at" data-id="${day}">${ICON.plus}Create new task</button></section>`}

/* drag cards in time */
let DD=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-dc]');if(!c)return;const t=S.tasks[c.dataset.dc];if(!t)return;
  DD={id:t.id,el:c,x0:e.clientX,left0:parseFloat(c.style.left),sm:+c.dataset.sm,day:c.dataset.day,moved:false,dm:0};try{c.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{if(!DD)return;const dx=e.clientX-DD.x0;if(Math.abs(dx)>6)DD.moved=true;if(!DD.moved)return;e.preventDefault();
  const HW=DC.hw();const dm=Math.round(dx/HW*60/15)*15;DD.dm=dm;DD.el.style.left=(DD.left0+dm/60*HW)+'px';DD.el.classList.add('drag');
  const m=Math.max(0,Math.min(1425,DD.sm+dm));tlTip(fmtTime(pad(Math.floor(m/60))+':'+pad(m%60)),e.clientX,e.clientY)});
document.addEventListener('pointerup',()=>{if(!DD)return;const d=DD;DD=null;tlTip(null);const t=S.tasks[d.id];if(!t)return;
  if(!d.moved){openTaskSheet(t.id);return}
  if(!d.dm){render();return}
  const m=Math.max(0,Math.min(1425,d.sm+d.dm));const at=pad(Math.floor(m/60))+':'+pad(m%60);
  const n={...t,at,due:d.day,auto:false};stampStart(n);saveTask(n);buzz(8);toast(`<b>${esc(t.title)}</b> moved to ${fmtTime(at)}`,()=>saveTask(t))});
const dcScroll={};
function dcBefore(){const g=document.getElementById('dcs');if(g)dcScroll[g.dataset.key]=g.scrollLeft}
function dcAfter(){const g=document.getElementById('dcs');if(!g)return;const s=dcScroll[g.dataset.key];g.scrollLeft=s!=null?s:Math.max(0,+g.dataset.now-g.clientWidth*0.3);dcScroll[g.dataset.key]=g.scrollLeft}
