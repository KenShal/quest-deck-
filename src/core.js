/* ================= Steward: core =================
   Same data as Quest Deck v1 (collections: projects, tasks, meta; plus notes for the second brain).
   Every save spreads the existing record, so fields this version does not use are kept. */
const APP='Steward';
const I=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON={
  today:I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  inbox:I('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>'),
  areas:I('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>'),
  brain:I('<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z"/>'),
  rupee:I('<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/>'),
  plus:I('<path d="M12 5v14M5 12h14"/>'),
  check:I('<path d="M20 6 9 17l-5-5"/>'),
  star:I('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
  clock:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cal:I('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  flag:I('<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'),
  wait:I('<path d="M6 2h12M6 22h12M7 2c0 5 10 5 10 10S7 17 7 22M17 2c0 5-10 5-10 10s10 5 10 10"/>'),
  repeat:I('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  trash:I('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
  left:I('<path d="m15 18-6-6 6-6"/>'),
  right:I('<path d="m9 18 6-6-6-6"/>'),
  search:I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  note:I('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  bolt:I('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>'),
  play:I('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01"/>'),
  flame:I('<path d="M12 22c4 0 7-2.7 7-7 0-3-1.6-5.4-3.5-7.5-.4 2-1.5 3-2.5 3.5C13 7 11 4 9 2c0 4-4 6.5-4 12 0 4.3 3 8 7 8z"/>'),
  gear:I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  gantt:I('<path d="M3 4v16h18"/><rect x="6" y="6" width="8" height="3" rx="1"/><rect x="9" y="11" width="9" height="3" rx="1"/><rect x="7" y="16" width="6" height="2.5" rx="1"/>'),
  review:I('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  x:I('<path d="M18 6 6 18M6 6l12 12"/>'),
  pin:I('<path d="M12 17v5M9 10.8V4h6v6.8l3 3.2v2H6v-2z"/>'),
  link:I('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  alert:I('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
  moon:I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  spark:I('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  archive:I('<rect x="2" y="3" width="20" height="5" rx="1.5"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>'),
  folder:I('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  book:I('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
  list:I('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  board:I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v12"/>'),
  target:I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  edit:I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  arrow:I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  people:I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  sort:I('<path d="M3 6h18M7 12h10M10 18h4"/>'),
  logo:I('<path d="M5 12.5 10 17 19 7"/>'),
};

/* ---------- dates ---------- */
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseYmd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d)};
const diffDays=(a,b)=>Math.round((parseYmd(a)-parseYmd(b))/864e5);
const weekStart=(s=today())=>{const k=(parseYmd(s).getDay()+6)%7;return addDays(s,-k)};
const fmtDate=s=>parseYmd(s).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const fmtD=s=>s?parseYmd(s).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
const isoDay=iso=>iso?ymd(new Date(iso)):null;
const hourNow=()=>new Date().getHours();
const fmtTime=hm=>{if(!hm)return'';const[h,m]=hm.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}).replace(/\s/g,' ').toLowerCase()};
const fmtDur=m=>m>=60?(m%60?`${Math.floor(m/60)}h ${m%60}m`:`${Math.floor(m/60)}h`):`${m}m`;
function dueLabel(due){const n=diffDays(due,today());
  if(n<0)return{t:n===-1?'Yesterday':(-n)+' days late',c:'late'};if(n===0)return{t:'Today',c:'soon'};if(n===1)return{t:'Tomorrow',c:'soon'};
  if(n<7)return{t:parseYmd(due).toLocaleDateString(undefined,{weekday:'long'}),c:''};
  return{t:fmtD(due),c:''}}
const icsStamp=d=>d.toISOString().replace(/\.\d+Z$/,'Z').replace(/[-:]/g,'');

/* ---------- helpers ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- state ---------- */
const S={projects:{},tasks:{},notes:{},meta:{},mode:'connecting',db:null,view:'today',arg:null,sub:{},tlOpen:{},q:''};
let soundOn=true;try{soundOn=localStorage.getItem('st-sound')!=='off'}catch{}

/* ---------- areas: the compartments ---------- */
const AREA_DEFAULTS=[{n:'Work',c:'--blue'},{n:'Ministry',c:'--purple'},{n:'LOGIA',c:'--indigo'},{n:'SMI',c:'--teal'},{n:'Fitnext',c:'--green'},
  {n:'Freelance',c:'--orange'},{n:'Finance',c:'--mint'},{n:'Personal',c:'--pink'},{n:'Ideas',c:'--yellow'}];
const PALETTE=['--blue','--purple','--indigo','--teal','--green','--orange','--mint','--pink','--yellow','--red','--brown','--gray'];
const areas=()=>(Array.isArray(S.meta.cats)&&S.meta.cats.length?S.meta.cats:AREA_DEFAULTS).filter(a=>a&&a.n);
const areaNames=()=>areas().map(a=>a.n);
const areaVar=n=>{const a=areas().find(x=>x.n===n);return a?`var(${a.c||'--gray'})`:'var(--gray)'};
const isIdeas=n=>/^(new\s*)?ideas?$/i.test(n||'');
const matchArea=w=>{w=norm(w);if(!w)return null;return areaNames().find(n=>norm(n)===w)||areaNames().find(n=>norm(n).startsWith(w))||null};
function saveAreas(list){saveMeta({cats:list})}

/* ---------- lookups ---------- */
const tasks=()=>Object.values(S.tasks);
const notes=()=>Object.values(S.notes);
const allProjects=()=>Object.values(S.projects).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
const projects=()=>allProjects().filter(p=>!p.archived);
const projOf=t=>t&&t.projectId?S.projects[t.projectId]:null;
// channel names match case-insensitively, so "work" written by Duet still lands in Work
const canonArea=n=>{if(!n)return null;const w=String(n).trim().toLowerCase();return areaNames().find(a=>a.toLowerCase()===w)||null};
const areaOfProject=p=>p?canonArea(p.area):null;
const areaOf=t=>areaOfProject(projOf(t))||canonArea(t.cat);
const noteArea=n=>areaOfProject(n.projectId&&S.projects[n.projectId])||canonArea(n.cat);
const hasChannel=o=>!!(canonArea(o.cat)||(o.projectId&&S.projects[o.projectId])||(o.newProject&&canonArea(o.cat)));
// a main task with open sub-tasks is a container: its sub-tasks are what you act on
const openTasks=()=>{const all=tasks(),par=new Set();all.forEach(t=>{if(t.parentId&&t.status!=='done')par.add(t.parentId)});return all.filter(t=>t.title&&t.status!=='done'&&!par.has(t.id))};
const activeTasks=()=>openTasks().filter(t=>t.status!=='inbox'&&t.status!=='someday');
const findProject=word=>{const w=norm(word);if(!w)return null;const ps=projects();return ps.find(p=>norm(p.name)===w)||ps.find(p=>norm(p.name).startsWith(w))||ps.find(p=>norm(p.name).includes(w))||null};
const PRI={1:'High',2:'Medium',3:'Low'};
const SIZE={S:'Small',M:'Medium',L:'Large'};
const KINDS=[['event','Event'],['meeting','Meeting'],['call','Call'],['online','Online'],['outside','Out & about'],['focus','Deep work'],['home','At home']];
const KINDL=Object.fromEntries(KINDS);
const DURS=[15,30,45,60,90,120,180];
const RECURS=[['','Never'],['daily','Every day'],['weekdays','Weekdays (Mon–Fri)'],['weekly','Every week'],['biweekly','Every 2 weeks'],['monthly','Every month'],['custom','On specific days']];
const DOWS=['sun','mon','tue','wed','thu','fri','sat'];
const DOWL=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const PLAY={S:5,M:10,L:20};
const NOTE_KINDS=[['note','Note'],['idea','Idea'],['link','Link'],['quote','Quote'],['meeting','Meeting'],['sermon','Sermon / talk'],['journal','Journal']];

/* ---------- recurrence (same rules as v1) ---------- */
function recurLabel(t){if(!t.recur)return'';if(t.recur==='custom')return 'Every '+(t.recurDays||[]).map(d=>DOWL[d]).join(', ');return(RECURS.find(r=>r[0]===t.recur)||['',''])[1]}
function matchesRecur(t,s){const dw=parseYmd(s).getDay();if(t.recur==='weekdays')return dw>0&&dw<6;if(t.recur==='custom')return(t.recurDays||[]).includes(dw);return true}
function nextDue(t){const td=today();const base=t.due&&t.due>td?t.due:td;
  if(t.recur==='daily')return addDays(base,1);if(t.recur==='weekly')return addDays(base,7);if(t.recur==='biweekly')return addDays(base,14);
  if(t.recur==='monthly'){const d=parseYmd(base);d.setMonth(d.getMonth()+1);return ymd(d)}
  for(let i=1;i<=7;i++){const x=addDays(base,i);if(matchesRecur(t,x))return x}return addDays(base,7)}
function firstDue(t){const td=today();if(t.recur==='weekdays'||t.recur==='custom'){for(let i=0;i<7;i++){const x=addDays(td,i);if(matchesRecur(t,x))return x}}return td}

// a repeating task is a habit, not a backlog: a missed day moves it to its next date instead of piling up as overdue
function stepRecur(t,d){if(t.recur==='daily')return addDays(d,1);if(t.recur==='weekly')return addDays(d,7);if(t.recur==='biweekly')return addDays(d,14);
  if(t.recur==='monthly'){const x=parseYmd(d);x.setMonth(x.getMonth()+1);return ymd(x)}for(let i=1;i<=7;i++){const x=addDays(d,i);if(matchesRecur(t,x))return x}return addDays(d,7)}
let rolledOn='';
function rollRecurring(){const td=today();if(rolledOn===td||S.mode==='connecting')return;rolledOn=td;let n=0;
  tasks().filter(t=>t.recur&&t.due&&t.due<td&&!['done','someday','inbox'].includes(t.status)).forEach(t=>{let d=t.due,k=0;while(d<td&&k++<800)d=stepRecur(t,d);
    const x={...t,due:d,missed:(t.missed||0)+1,todayOn:null,mustWinOn:null};if(x.at)stampStart(x);else{x.auto=false;x.startAt=null}saveTask(x,true);n++});
  if(n)render()}

/* ---------- time slots (same as v1, so the calendar feed keeps working) ---------- */
function stampStart(t){if(t.at&&t.due){const d=new Date(`${t.due}T${t.at}:00`);if(!isNaN(d)){t.startAt=d.toISOString();t.dur=t.dur||30;t.auto=false;return t}}t.startAt=null;t.auto=false;return t}
const isMissed=t=>!t.auto&&!!t.startAt&&t.status!=='done'&&t.status!=='someday'&&t.status!=='inbox'&&Date.parse(t.startAt)+(t.dur||30)*60000<Date.now();
const WORK_START=9*60,WORK_OVER=22*60,AUTO_DUR={S:15,M:30,L:60};
const mins=d=>d.getHours()*60+d.getMinutes();
const slotHm=t=>{if(t.at)return t.at;if(t.auto&&t.startAt){const d=new Date(t.startAt);return pad(d.getHours())+':'+pad(d.getMinutes())}return null};
function autoLayout(){
  if(S.mode==='connecting')return 0;
  const now=new Date(),td=today(),nowMin=mins(now);let changed=0;
  const save=n=>{changed++;saveTask(n,true)};
  const isoAt=(day,m)=>new Date(`${day}T${pad(Math.floor(m/60))}:${pad(m%60)}:00`).toISOString();
  const eligible=t=>t.due&&!['inbox','waiting','someday','done'].includes(t.status)&&!(t.kind==='event'&&!t.at)&&!(t.phaseId&&t.due>addDays(td,14));
  openTasks().forEach(t=>{if(t.auto&&(!eligible(t)||t.at)){const n={...t,auto:false};if(!t.at)n.startAt=null;save(n)}});
  const items=openTasks().filter(eligible);
  const busy={};const add=(d,a,b)=>(busy[d]=busy[d]||[]).push([a,b]);
  const free=(d,a,b)=>!(busy[d]||[]).some(([x,y])=>a<y&&b>x);
  items.filter(t=>t.at&&t.startAt).forEach(t=>{const d=new Date(t.startAt);add(ymd(d),mins(d),mins(d)+(t.dur||30))});
  const byDay={};items.filter(t=>!t.at).forEach(t=>{const eff=t.due<td?td:t.due;(byDay[eff]=byDay[eff]||[]).push(t)});
  const rank=t=>[t.mustWinOn===td?0:1,t.priority||3,t.due||'',t.createdAt||''];
  const cmp=(a,b)=>{const x=rank(a),y=rank(b);for(let i=0;i<x.length;i++){if(x[i]<y[i])return -1;if(x[i]>y[i])return 1}return 0};
  Object.keys(byDay).sort().forEach(day=>{
    const list=byDay[day].sort(cmp);const start=day===td?Math.max(WORK_START,Math.ceil((nowMin+1)/15)*15):WORK_START;const todo=[];
    list.forEach(t=>{const dur=t.dur||AUTO_DUR[t.size]||30;
      if(t.auto&&t.startAt&&t.autoDur===dur){const d=new Date(t.startAt),sm=mins(d);
        if(ymd(d)===day&&(day!==td||sm+dur>nowMin)&&free(day,sm,sm+dur)){add(day,sm,sm+dur);return}}
      todo.push([t,dur])});
    todo.forEach(([t,dur])=>{let at=null;
      for(let c=start;c+dur<=WORK_OVER;c+=15){if(free(day,c,c+dur)){at=c;break}}
      if(at==null)at=Math.max(0,WORK_OVER-dur);
      add(day,at,at+dur);const st=isoAt(day,at);
      if(!t.auto||t.startAt!==st||t.autoDur!==dur)save({...t,auto:true,at:null,startAt:st,autoDur:dur})})});
  if(changed)render();
  return changed}
window.qdRefreshCalendar=async()=>{const n=autoLayout();await new Promise(r=>setTimeout(r,400));return n};

/* ---------- quick add: "+area #project fri 3pm !1 *L @waiting every mon" (v1 syntax kept) ---------- */
function parseQuick(text,defaults={}){
  let t=' '+text+' ';const o={priority:3,size:'M'};const td=today();
  t=t.replace(/\s\+([\w-]+)(?=\s)/g,(m,w)=>{const c=matchArea(w);if(c){o.cat=c;return ' '}return m});
  t=t.replace(/\s#([\w-]+)/g,(m,w)=>{const c=matchArea(w);const p=findProject(w);if(p){o.projectId=p.id;return ' '}if(c&&norm(c)===norm(w)){o.cat=c;return ' '}o.newProject=w.replace(/[-_]/g,' ');return ' '});
  t=t.replace(/\s!([123])(?=\s)/g,(m,n)=>{o.priority=+n;return ' '});
  t=t.replace(/\s!(high|urgent)(?=\s)/gi,()=>{o.priority=1;return ' '});
  t=t.replace(/\s\*([sml])(?=\s)/gi,(m,z)=>{o.size=z.toUpperCase();return ' '});
  t=t.replace(/\s@wait(?:ing)?(?::|\s+on\s+)?([\w-]*)(?=\s)/gi,(m,who)=>{o.status='waiting';if(who&&!/^(on)$/i.test(who))o.waitingOn=who;return ' '});
  t=t.replace(/\s@(someday|idea|later)(?=\s)/gi,()=>{o.status='someday';return ' '});
  t=t.replace(/\s@(event|meeting|meet|call|online|zoom|outside|out|errand|focus|deep|home)(?=\s)/gi,(m,k)=>{k=k.toLowerCase();o.kind={meet:'meeting',zoom:'online',out:'outside',errand:'outside',deep:'focus'}[k]||k;return ' '});
  t=t.replace(/\s(?:for\s)?(\d{1,3})\s?(min|mins|m|h|hr|hrs|hour|hours)(?=\s)(?!\s*(?:left|late))/gi,(m,n,u)=>{const v=u[0].toLowerCase()==='h'?+n*60:+n;if(v>=5&&v<=480){o.dur=v;return ' '}return m});
  t=t.replace(/\s(?:@\s?|at\s)?(\d{1,2})(?::(\d{2}))?\s?(am|pm)(?=\s)/i,(m,h,mi,ap)=>{h=+h%12+(ap.toLowerCase()==='pm'?12:0);o.at=pad(h)+':'+(mi||'00');return ' '});
  t=t.replace(/\s(?:@\s?|at\s)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/,(m,h,mi)=>{o.at=pad(+h)+':'+mi;return ' '});
  if(!o.at)t=t.replace(/\s(?:@\s?|at\s)(\d{1,2})(?=\s)/i,(m,h)=>{h=+h;if(h<1||h>12)return m;const hh=h>=7&&h<=11?h:(h===12?12:h+12);o.at=pad(hh)+':00';return ' '});
  t=t.replace(/\severy((?:[\s,]+(?:and\s+)?(?:sun|mon|tue|wed|thu|fri|sat)[a-z]*)+)(?=\s)/i,(m,days)=>{
    const ds=[...new Set((days.toLowerCase().match(/sun|mon|tue|wed|thu|fri|sat/g)||[]).map(d=>DOWS.indexOf(d)))].sort();o.recur='custom';o.recurDays=ds;return ' '});
  t=t.replace(/\s(every\s?day|daily|weekdays|every\s?weekday|every\s?2\s?weeks|biweekly|every\s?other\s?week|every\s?week|weekly|every\s?month|monthly)(?=\s)/i,(m,w)=>{const x=w.toLowerCase().replace(/\s/g,'');
    o.recur=x.includes('weekday')?'weekdays':x.includes('2')||x.includes('other')||x==='biweekly'?'biweekly':x.includes('day')||x==='daily'?'daily':x.includes('month')?'monthly':'weekly';return ' '});
  const setDue=d=>{o.due=d;return ' '};
  t=t.replace(/\s(\d{4}-\d{2}-\d{2})(?=\s)/,(m,d)=>setDue(d));
  t=t.replace(/\s(today|tod|tonight)(?=\s)/i,()=>setDue(td));
  t=t.replace(/\s(tomorrow|tmr|tmrw)(?=\s)/i,()=>setDue(addDays(td,1)));
  t=t.replace(/\snext week(?=\s)/i,()=>{const k=(parseYmd(td).getDay()+6)%7;return setDue(addDays(td,7-k))});
  t=t.replace(/\sin (\d+) ?(d|days?|w|wks?|weeks?)(?=\s)/i,(m,n,u)=>setDue(addDays(td,+n*(u[0].toLowerCase()==='w'?7:1))));
  t=t.replace(/\s(?:on |by )?(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|urday|rsday)?(?=\s)/i,(m,d)=>{const target=DOWS.indexOf(d.toLowerCase());let n=(target-parseYmd(td).getDay()+7)%7;if(n===0)n=7;return setDue(addDays(td,n))});
  t=t.replace(/\s(?:on |by )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?=\s)/i,(m,mo,d)=>{const now=new Date();let dt=new Date(now.getFullYear(),MONTHS.indexOf(mo.toLowerCase()),+d);if(ymd(dt)<td)dt.setFullYear(dt.getFullYear()+1);return setDue(ymd(dt))});
  t=t.replace(/\s(\d{1,2}) (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?=\s)/i,(m,d,mo)=>{const now=new Date();let dt=new Date(now.getFullYear(),MONTHS.indexOf(mo.toLowerCase()),+d);if(ymd(dt)<td)dt.setFullYear(dt.getFullYear()+1);return setDue(ymd(dt))});
  o.title=t.trim().replace(/\s+/g,' ');
  if(!o.cat&&!o.projectId&&defaults.cat)o.cat=defaults.cat;
  if(!o.projectId&&defaults.projectId)o.projectId=defaults.projectId;
  if(o.at&&!o.due){const nowHm=pad(new Date().getHours())+':'+pad(new Date().getMinutes());o.due=o.at>nowHm?td:addDays(td,1)}
  if(o.recur&&!o.due)o.due=firstDue(o);
  if(o.at)stampStart(o);
  if(o.kind==='event'&&!o.due)o.due=td;
  if(!o.status)o.status=isIdeas(o.cat)?'someday':(o.projectId||o.newProject||o.due||o.cat)?'next':'inbox';
  return o}

/* ---------- persistence (same document paths as v1) ---------- */
const queues={};
function queue(path,fn){const p=(queues[path]||Promise.resolve()).then(fn).catch(e=>{
  toast(e&&e.code==='quota_exceeded'?'Storage is full. Delete some old items, then try again.':'Could not save that change. Check your connection and try again.')});queues[path]=p;return p}
const local={load(){try{return JSON.parse(localStorage.getItem('qd-local')||'null')}catch{return null}},
  save(){try{localStorage.setItem('qd-local',JSON.stringify({projects:S.projects,tasks:S.tasks,notes:S.notes,meta:S.meta}))}catch{}}};
function persist(col,id,obj){if(!S.db){local.save();return}const body={...obj};delete body.id;const path=col+'/'+id;queue(path,()=>S.db.doc(path).set(body))}
function persistDel(col,id){if(!S.db){local.save();return}const path=col+'/'+id;queue(path,()=>S.db.doc(path).delete())}
function saveTask(t,quiet){S.tasks[t.id]={...t};persist('tasks',t.id,t);if(!quiet)render();if(t.parentId)syncParent(t.parentId)}
function deleteTask(id){const t=S.tasks[id];delete S.tasks[id];persistDel('tasks',id);render();if(t&&t.parentId)syncParent(t.parentId)}
function saveProject(p){S.projects[p.id]={...p};persist('projects',p.id,p);render()}
function deleteProject(id){delete S.projects[id];persistDel('projects',id);render()}
function saveNote(n){n={...n,updatedAt:new Date().toISOString()};S.notes[n.id]=n;persist('notes',n.id,n);render();return n}
function deleteNote(id){delete S.notes[id];persistDel('notes',id);render()}
function saveMeta(patch){S.meta={...S.meta,...patch};if(!S.db){local.save()}else{const m={...S.meta};queue('meta/state',()=>S.db.doc('meta/state').set(m))}render()}
function syncParent(pid){const par=S.tasks[pid];if(!par)return;const kids=tasks().filter(t=>t.parentId===pid);if(!kids.length)return;
  const all=kids.every(k=>k.status==='done');
  if(all&&par.status!=='done')saveTask({...par,prevStatus:par.status,status:'done',doneAt:new Date().toISOString(),rolled:true});
  else if(!all&&par.status==='done'&&par.rolled)saveTask({...par,status:par.prevStatus||'next',doneAt:null,rolled:false})}

/* ---------- creating ---------- */
function newTask(o){const t={id:'t_'+uid(),createdAt:new Date().toISOString(),priority:3,size:'M',status:'next',...o};
  if(t.projectId&&t.status==='inbox')t.status='next';
  if(t.status==='waiting'&&!t.waitingSince)t.waitingSince=new Date().toISOString();
  return t}
function addFromText(text,defaults={}){const o=parseQuick(text,defaults);if(!o.title)return null;
  if(o.newProject){const area=o.cat||defaults.cat||'Personal';const p={id:'p_'+uid(),name:o.newProject.replace(/\b\w/g,c=>c.toUpperCase()),area,color:'c'+(1+projects().length%6),createdAt:new Date().toISOString()};saveProject(p);o.projectId=p.id;o.status=o.status==='inbox'?'next':o.status}
  delete o.newProject;
  const t=newTask(o);saveTask(t);return t}
function newNoteObj(o){return{id:'n_'+uid(),createdAt:new Date().toISOString(),kind:'note',title:'',body:'',summary:'',tags:[],...o}}

/* ---------- project model ---------- */
const projTasks=pid=>tasks().filter(t=>t.projectId===pid);
function projectInfo(p){const all=projTasks(p.id);const par=new Set(all.map(t=>t.parentId).filter(Boolean));
  const leaves=all.filter(t=>!par.has(t.id));const work=leaves.filter(t=>!t.milestone);
  const done=work.filter(t=>t.status==='done').length;const open=leaves.filter(t=>t.status!=='done');
  const td=today();const overdue=open.filter(t=>t.due&&t.due<td&&t.status!=='someday');
  const next=sortTasks(open.filter(t=>['next','waiting'].includes(t.status)&&!isBlocked(t)))[0]||null;
  const nextAction=sortTasks(open.filter(t=>t.status==='next'&&!isBlocked(t)))[0]||null;
  const dates=all.flatMap(t=>[t.start,t.due]).filter(Boolean).sort();
  const start=p.start||dates[0]||null;const end=p.deadline||dates[dates.length-1]||null;
  const progress=work.length?done/work.length:0;
  let health='none';
  if(open.length||p.deadline){
    if(p.deadline&&p.deadline<td&&open.length)health='late';
    else if(overdue.length>2||(overdue.length&&p.deadline&&diffDays(p.deadline,td)<14))health='late';
    else if(start&&end&&end>start){const el=Math.max(0,Math.min(1,diffDays(td,start)/Math.max(1,diffDays(end,start))));health=overdue.length||progress+0.15<el?'risk':'ok'}
    else health=overdue.length?'risk':'ok'}
  return{all,leaves,work,open,overdue,next,nextAction,start,end,progress,done,health}}
const HEALTH={ok:'On track',risk:'At risk',late:'Off track',none:'No dates'};
const unmet=t=>(t.dep||[]).map(i=>S.tasks[i]).filter(d=>d&&d.status!=='done');
const isBlocked=t=>unmet(t).length>0;
function sortTasks(list){const td=today();
  return [...list].sort((a,b)=>{
    const ka=[a.mustWinOn===td?0:1,a.due&&a.due<=td?0:1,a.priority||3,a.due||'9999',a.start||'9999',a.createdAt||''];
    const kb=[b.mustWinOn===td?0:1,b.due&&b.due<=td?0:1,b.priority||3,b.due||'9999',b.start||'9999',b.createdAt||''];
    for(let i=0;i<ka.length;i++){if(ka[i]<kb[i])return -1;if(ka[i]>kb[i])return 1}return 0})}

/* ---------- today model ---------- */
const isToday=t=>{const td=today();return t.mustWinOn===td||t.todayOn===td||(t.due&&t.due<=td&&t.status==='next')||(t.status==='waiting'&&t.due&&t.due<=td)};
function todayModel(){const td=today();const open=activeTasks();
  const wins=tasks().filter(t=>t.mustWinOn===td).slice(0,3);
  const overdue=open.filter(t=>t.due&&t.due<td&&!t.recur||t.recur&&t.due&&t.due<td);
  const timed=open.filter(t=>(t.due===td||t.todayOn===td)&&slotHm(t)&&t.mustWinOn!==td).sort((a,b)=>slotHm(a).localeCompare(slotHm(b)));
  const rest=sortTasks(open.filter(t=>(t.due===td||t.todayOn===td)&&!slotHm(t)&&t.mustWinOn!==td));
  const doneToday=tasks().filter(t=>t.status==='done'&&!t.rolled&&isoDay(t.doneAt)===td);
  const planned=new Set([...wins,...timed,...rest,...overdue].map(t=>t.id));doneToday.forEach(t=>planned.add(t.id));
  return{td,wins,overdue,timed,rest,doneToday,plannedN:planned.size}}
function playToday(){const td=today();const done=tasks().filter(t=>t.status==='done'&&!t.rolled&&isoDay(t.doneAt)===td);
  const rates=S.meta.playRates||PLAY;
  const earned=done.reduce((s,t)=>s+(rates[t.size||'M']||10)+(t.mustWinOn===td?5:0),0);
  const spent=((S.meta.play||{})[td]||[]).reduce((s,x)=>s+(x.mins||0),0);
  return{earned,spent,left:Math.max(0,earned-spent)}}
function streak(){const rep=S.meta.reports||{};const doneDays=new Set(tasks().filter(t=>t.status==='done'&&t.doneAt).map(t=>isoDay(t.doneAt)));
  let n=0,d=today();if(!doneDays.has(d)&&!rep[d]?.closed)d=addDays(d,-1);
  while(doneDays.has(d)||rep[d]?.closed){n++;d=addDays(d,-1);if(n>999)break}return n}

/* ---------- the radar: everything that could slip ---------- */
function radar(scope){const td=today();const items=[];const inScope=t=>!scope||areaOf(t)===scope;
  const open=openTasks().filter(inScope);
  const late=open.filter(t=>t.due&&t.due<td&&!['someday','inbox'].includes(t.status));
  if(late.length)items.push({k:'late',ac:'var(--red)',ic:ICON.alert,t:`${plural(late.length,'commitment')} missed`,s:late.slice(0,3).map(t=>t.title).join(' · '),act:'triage',btn:'Decide'});
  const missed=open.filter(t=>isMissed(t)&&t.due===td);
  if(missed.length)items.push({k:'missed',ac:'var(--orange)',ic:ICON.clock,t:`${plural(missed.length,'time slot')} passed today`,s:missed.map(t=>t.title).join(' · '),act:'triage-missed',btn:'Move'});
  const follow=open.filter(t=>t.status==='waiting'&&(t.reviewOn?t.reviewOn<=td:diffDays(td,isoDay(t.waitingSince||t.createdAt)||td)>=4));
  follow.forEach(t=>items.push({k:'wait',ac:'var(--teal)',ic:ICON.wait,t:`Follow up: ${t.title}`,s:`Waiting on ${t.waitingOn||'someone'} for ${diffDays(td,isoDay(t.waitingSince||t.createdAt)||td)} days`,act:'edit',id:t.id,btn:'Open'}));
  const review=open.filter(t=>t.reviewOn&&t.reviewOn<=td&&t.status!=='waiting');
  review.forEach(t=>items.push({k:'review',ac:'var(--indigo)',ic:ICON.review,t:`Review: ${t.title}`,s:'Its review date has come',act:'edit',id:t.id,btn:'Open'}));
  const stuck=open.filter(t=>(t.resched||0)>=3&&t.status!=='someday');
  stuck.forEach(t=>items.push({k:'stuck',ac:'var(--pink)',ic:ICON.repeat,t:`Stuck: ${t.title}`,s:`Moved ${t.resched} times. Break it down, delegate it, or kill it.`,act:'unstick',id:t.id,btn:'Fix'}));
  projects().filter(p=>!scope||areaOfProject(p)===scope).forEach(p=>{const i=projectInfo(p);
    if(i.open.length&&!i.nextAction&&!i.open.some(t=>t.status==='waiting'))items.push({k:'nonext',ac:'var(--orange)',ic:ICON.target,t:`${p.name} has no next step`,s:'No next action means no progress.',act:'add-next',id:p.id,btn:'Add'});
    if(!i.open.length&&!i.all.length)items.push({k:'empty',ac:'var(--gray)',ic:ICON.folder,t:`${p.name} is empty`,s:'Give it a first step or archive it.',act:'add-next',id:p.id,btn:'Add'});
    if(p.deadline&&p.deadline>=td&&diffDays(p.deadline,td)<=7&&i.open.length)items.push({k:'deadline',ac:'var(--red)',ic:ICON.flag,t:`${p.name} is due ${dueLabel(p.deadline).t.toLowerCase()}`,s:`${plural(i.open.length,'step')} still open`,act:'open-project',id:p.id,btn:'Open'})});
  if(!scope){const ws=weekStart();const quiet=areaNames().filter(a=>!isIdeas(a)&&openTasks().some(t=>areaOf(t)===a)&&!tasks().some(t=>t.status==='done'&&areaOf(t)===a&&isoDay(t.doneAt)>=ws));
    if(quiet.length&&new Date().getDay()>=4||quiet.length&&new Date().getDay()===0)items.push({k:'quiet',ac:'var(--purple)',ic:ICON.areas,t:`Quiet this week: ${quiet.join(', ')}`,s:'Zero delivered there this week. Neglect compounds.',act:'go-areas',btn:'Look'})}
  return items}
