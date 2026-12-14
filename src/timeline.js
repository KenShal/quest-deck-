/* ================= timeline (Gantt) =================
   One chart for one project or all of them. Bars come from a task's start and due dates.
   Drag a bar to move it, drag its ends to change start or due, tap it to edit. */
const TLZ={d:38,w:16,m:6};
const tlLW=()=>Math.round(Math.min(240,Math.max(128,innerWidth*0.32)));
const pcolor=p=>`var(--${p&&p.color||'c1'})`;
function barDates(t){let s=t.start||t.due,e=t.due||t.start;if(!s)return null;if(e<s)[s,e]=[e,s];return{s,e}}

function tlRows(list,single){const rows=[];const td=today();const undated=[];
  list.forEach(p=>{const all=projTasks(p.id).filter(t=>t.title);const kids={};all.forEach(t=>{if(t.parentId)(kids[t.parentId]=kids[t.parentId]||[]).push(t)});
    const top=all.filter(t=>!t.parentId||!S.tasks[t.parentId]);
    const i=projectInfo(p);
    const open=single||S.tlOpen[p.id];
    if(!single)rows.push({k:'proj',p,label:p.name,s:i.start,e:i.end||i.start,prog:i.progress,open,ms:all.filter(t=>t.milestone&&t.due)});
    if(!open)return;
    const phases=p.phases||[];const valid=new Set(phases.map(x=>x.id));
    const groups=[...phases.map(ph=>[ph.name,top.filter(t=>t.phaseId===ph.id)]),[phases.length?'Not in a phase':'',top.filter(t=>!valid.has(t.phaseId))]].filter(g=>g[1].length);
    groups.forEach(([name,ts])=>{
      const ds=ts.flatMap(t=>[t,...(kids[t.id]||[])]).flatMap(t=>[t.start,t.due]).filter(Boolean).sort();
      const lv=ts.flatMap(t=>(kids[t.id]||[]).length?kids[t.id]:[t]).filter(t=>!t.milestone);
      if(name)rows.push({k:'phase',p,label:name,s:ds[0],e:ds[ds.length-1],prog:lv.length?lv.filter(t=>t.status==='done').length/lv.length:0});
      ts.sort((a,b)=>((barDates(a)||{s:'9999'}).s).localeCompare((barDates(b)||{s:'9999'}).s)).forEach(t=>{const ks=kids[t.id]||[];
        const bd=barDates(t);if(!bd&&!ks.length){if(t.status!=='done')undated.push(t);return}
        if(ks.length){const d2=ks.flatMap(x=>[x.start,x.due]).filter(Boolean).sort();rows.push({k:'sum',p,t,label:t.title,s:d2[0]||bd?.s,e:d2[d2.length-1]||bd?.e,prog:ks.filter(x=>x.status==='done').length/ks.length});
          ks.forEach(x=>{const b=barDates(x);if(b)rows.push({k:x.milestone?'ms':'task',p,t:x,label:x.title,...b,lvl:1});else if(x.status!=='done')undated.push(x)})}
        else rows.push({k:t.milestone?'ms':'task',p,t,label:t.title,...bd,lvl:0})})})});
  return{rows,undated}}

function ganttHtml(list,single){
  const zoom=S.sub.zoom||(single?'w':'w');const DW=TLZ[zoom];const td=today();const LW=tlLW();
  const {rows,undated}=tlRows(list,single);
  const dated=rows.flatMap(r=>[r.s,r.e]).filter(Boolean).concat(list.map(p=>p.deadline).filter(Boolean)).concat([td]).sort();
  if(!rows.length)return {html:`<div class="empty-note calm">No dated steps yet. Give tasks a start and due date, or pick a template plan, and they appear here as bars you can drag.</div>`,undated};
  const r0=weekStart(addDays(dated[0],-4));let r1=addDays(dated[dated.length-1],21);if(diffDays(r1,r0)<56)r1=addDays(r0,56);
  const days=diffDays(r1,r0)+1,W=days*DW,X=d=>diffDays(d,r0)*DW;
  let hdr='';let lastM='';
  for(let n=0;n<days;n++){const d=addDays(r0,n),dt=parseYmd(d);const m=dt.toLocaleDateString(undefined,{month:'short',year:dt.getFullYear()!==new Date().getFullYear()?'numeric':undefined});
    if(m!==lastM){hdr+=`<span class="g-mo" style="left:${n*DW}px">${m}</span>`;lastM=m}
    if(zoom==='d')hdr+=`<span class="g-tk ${[0,6].includes(dt.getDay())?'we':''}" style="left:${n*DW+DW/2}px">${dt.getDate()}</span>`;
    else if(zoom==='w'&&dt.getDay()===1)hdr+=`<span class="g-tk" style="left:${n*DW+DW/2}px">${dt.getDate()}</span>`}
  const shade=zoom==='m'?'':`background-image:linear-gradient(to right,transparent ${5*DW}px,color-mix(in srgb,var(--ink) 3.5%,transparent) ${5*DW}px);background-size:${7*DW}px 100%;`;
  const H=38;
  const body=rows.map(r=>{
    let lbl,bar='',cls='';
    const c=pcolor(r.p);
    if(r.k==='proj'){cls='proj';lbl=`<button class="g-lbl proj" data-act="tl-toggle" data-id="${r.p.id}" style="width:${LW}px" aria-expanded="${!!r.open}"><svg class="ico tw ${r.open?'open':''}" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg><i class="pdot" style="background:${c}"></i><span>${esc(r.label)}</span></button>`;
      if(r.s&&r.e)bar=`<div class="g-sum" style="left:${X(r.s)}px;width:${Math.max(DW,(diffDays(r.e,r.s)+1)*DW)}px;--bc:${c}" title="${Math.round(r.prog*100)}% done"><i style="width:${Math.round(r.prog*100)}%"></i></div>`;
      if(r.p.deadline)bar+=`<div class="g-flag" style="left:${X(r.p.deadline)+DW}px;--bc:${r.p.deadline<td?'var(--red)':c}" title="Deadline ${fmtD(r.p.deadline)}"></div>`;
      (r.ms||[]).forEach(m=>{bar+=`<div class="g-ms ${m.status==='done'?'done':''}" style="left:${X(m.due)+DW/2-8}px;--bc:${c};pointer-events:none" title="${esc(m.title)}"></div>`})}
    else if(r.k==='phase'){lbl=`<div class="g-lbl phase" style="width:${LW}px"><span>${esc(r.label)}</span></div>`;
      if(r.s&&r.e)bar=`<div class="g-sum" style="left:${X(r.s)}px;width:${Math.max(DW,(diffDays(r.e,r.s)+1)*DW)}px;--bc:${c}"><i style="width:${Math.round(r.prog*100)}%"></i></div>`}
    else if(r.k==='sum'){lbl=`<button class="g-lbl" data-act="edit" data-id="${r.t.id}" style="width:${LW}px;font-weight:600"><span>${esc(r.label)}</span></button>`;
      if(r.s&&r.e)bar=`<div class="g-sum" style="left:${X(r.s)}px;width:${Math.max(DW,(diffDays(r.e,r.s)+1)*DW)}px;--bc:${c}"><i style="width:${Math.round(r.prog*100)}%"></i></div>`}
    else{const t=r.t;const done=t.status==='done';const late=!done&&t.due&&t.due<td;const blocked=!done&&isBlocked(t);
      lbl=`<button class="g-lbl ${r.lvl?'sub':''}" data-act="edit" data-id="${t.id}" style="width:${LW}px">${done?`<span style="color:var(--green)">✓</span>`:''}<span ${done?'style="color:var(--muted)"':''}>${r.k==='ms'?'◆ ':''}${esc(r.label)}</span></button>`;
      if(r.k==='ms')bar=`<div class="g-ms ${done?'done':''}" data-g="move" data-id="${t.id}" style="left:${X(r.e)+DW/2-8}px;--bc:${c}" title="${esc(t.title)} · ${fmtD(r.e)}"></div>`;
      else{const w=Math.max(DW,(diffDays(r.e,r.s)+1)*DW);
        bar=`<div class="g-bar ${done?'done':''} ${late?'late':''} ${blocked?'blocked':''}" data-g="move" data-id="${t.id}" style="left:${X(r.s)}px;width:${w}px;--bc:${c}" title="${esc(t.title)} · ${fmtD(r.s)} to ${fmtD(r.e)}">${w>DW*2.5?`<span>${esc(t.title)}</span>`:''}<i class="g-h l" data-g="l" data-id="${t.id}"></i><i class="g-h r" data-g="r" data-id="${t.id}"></i></div>`}}
    return `<div class="g-row ${cls}" style="height:${H}px">${lbl}<div class="g-trk" style="width:${W}px;height:${H}px;${shade}">${bar}</div></div>`}).join('');
  const nowX=LW+X(td)+DW/2;
  const html=`<div class="gantt" id="gantt" data-key="${single?list[0].id:'all'}-${zoom}" data-now="${nowX-LW}" data-dw="${DW}" data-r0="${r0}"><div class="g-in" style="width:${LW+W}px">
      <div class="g-hdr"><div class="g-corner" style="width:${LW}px">${single?'Steps':'Projects'}</div><div class="g-hd" style="width:${W}px">${hdr}</div></div>
      ${body}<div class="g-now" style="left:${nowX}px"></div></div></div>`;
  return{html,undated}}

function timelineSection(list,single){
  const zoom=S.sub.zoom||'w';
  const g=ganttHtml(list,single);
  const zoomSeg=`<div class="segtabs" style="max-width:260px">${[['d','Days'],['w','Weeks'],['m','Months']].map(([k,l])=>`<button type="button" data-act="tl-zoom" data-id="${k}" aria-pressed="${zoom===k}">${l}</button>`).join('')}</div>`;
  const ctrl=!single?`<span style="display:flex;gap:6px"><button class="btn sm" data-act="tl-all" data-id="1">Expand all</button><button class="btn sm" data-act="tl-all" data-id="0">Collapse</button></span>`:'';
  return `<section><div class="tlbar">${zoomSeg}<span style="display:flex;gap:6px;align-items:center">${ctrl}<button class="btn sm" data-act="tl-today">Today</button></span></div>
    ${g.html}
    <div class="legend"><span><i></i>Step</span><span><i style="box-shadow:0 0 0 2px var(--red)"></i>Late</span><span><i style="background:repeating-linear-gradient(45deg,var(--accent) 0 3px,color-mix(in srgb,var(--accent) 50%,#fff) 3px 6px)"></i>Waiting on another step</span><span>◆ Milestone</span><span>⚑ Deadline</span><span class="hint">Drag a bar to move it. Drag its ends to change dates.</span></div>
    ${g.undated.length?`<div class="alert"><span class="ai" style="--ac:var(--orange)">${ICON.cal}</span><span class="at"><b>${plural(g.undated.length,'step')} without dates</b><small>They can't show on the timeline until they have dates.</small></span><button class="btn sm" data-act="give-dates" data-id="${single?list[0].id:''}">Add dates</button></div>`:''}</section>`}

/* drag */
let GD=null;
function tlTip(txt,x,y){let tip=document.getElementById('g-tip');if(!txt){tip&&tip.remove();return}if(!tip){tip=document.createElement('div');tip.id='g-tip';tip.className='g-tip';document.body.appendChild(tip)}tip.textContent=txt;tip.style.left=Math.min(innerWidth-170,x+12)+'px';tip.style.top=(y-38)+'px'}
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-g]');if(!h)return;const gantt=h.closest('.gantt');if(!gantt)return;
  const t=S.tasks[h.dataset.id];if(!t)return;const bar=h.classList.contains('g-h')?h.parentElement:h;const bd=barDates(t);if(!bd)return;
  e.preventDefault();GD={id:t.id,mode:h.dataset.g,x0:e.clientX,dd:0,bar,DW:+gantt.dataset.dw,left0:parseFloat(bar.style.left),w0:bar.offsetWidth,s:bd.s,e:bd.e,moved:false,pid:e.pointerId};
  try{bar.setPointerCapture(e.pointerId)}catch{}bar.classList.add('drag')});
document.addEventListener('pointermove',e=>{if(!GD)return;const dx=e.clientX-GD.x0;if(Math.abs(dx)>4)GD.moved=true;const dd=Math.round(dx/GD.DW);if(dd===GD.dd&&GD.moved){return}GD.dd=dd;
  const {bar,DW,mode}=GD;let s=GD.s,en=GD.e;
  if(mode==='move'){s=addDays(GD.s,dd);en=addDays(GD.e,dd);bar.style.left=(GD.left0+dd*DW)+'px'}
  else if(mode==='l'){s=addDays(GD.s,dd);if(s>en)s=en;const k=diffDays(s,GD.s);bar.style.left=(GD.left0+k*DW)+'px';bar.style.width=Math.max(DW,GD.w0-k*DW)+'px'}
  else{en=addDays(GD.e,dd);if(en<s)en=s;const k=diffDays(en,GD.e);bar.style.width=Math.max(DW,GD.w0+k*DW)+'px'}
  GD.ns=s;GD.ne=en;if(GD.moved)tlTip(s===en?fmtDate(s):`${fmtD(s)} → ${fmtD(en)} · ${diffDays(en,s)+1} days`,e.clientX,e.clientY)});
function endDrag(e){if(!GD)return;const g=GD;GD=null;tlTip(null);g.bar.classList.remove('drag');
  const t=S.tasks[g.id];if(!t)return;
  if(!g.moved){openTaskSheet(t.id);return}
  if(!g.ns||(g.ns===g.s&&g.ne===g.e)){render();return}
  const n={...t};const hadStart=!!t.start;
  if(g.mode==='move'){if(hadStart)n.start=g.ns;n.due=g.ne;if(!t.due)n.due=g.ne}
  else if(g.mode==='l'){n.start=g.ns;if(!t.due)n.due=g.e}
  else{n.due=g.ne;if(!hadStart)n.start=g.s}
  if(n.at)stampStart(n);
  saveTask(n);buzz(8);toast(`<b>${esc(t.title)}</b> · ${n.start&&n.start!==n.due?fmtD(n.start)+' → ':''}${fmtD(n.due)}`,()=>saveTask(t))}
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',e=>{if(GD){GD.moved=false;GD.ns=null;endDrag(e)}});
// keep the chart's scroll position across redraws, and open it on today the first time
const tlScroll={};
function tlBefore(){const g=document.getElementById('gantt');if(g)tlScroll[g.dataset.key]={x:g.scrollLeft,y:g.scrollTop}}
function tlAfter(){const g=document.getElementById('gantt');if(!g)return;const s=tlScroll[g.dataset.key];
  if(s){g.scrollLeft=s.x;g.scrollTop=s.y}else{g.scrollLeft=Math.max(0,+g.dataset.now-g.clientWidth*0.25);tlScroll[g.dataset.key]={x:g.scrollLeft,y:0}}}
function tlToday(){const g=document.getElementById('gantt');if(g)g.scrollTo({left:Math.max(0,+g.dataset.now-g.clientWidth*0.25),behavior:'smooth'})}
