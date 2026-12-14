/* Money: copied unchanged from Quest Deck v1 (index.html lines 1985-2209, 2211, 2244-2246). Do not edit. */
/* ---------- money: reads the expense sheet your bank SMS already fills ---------- */
const NOSPEND=['Cash Withdrawal','Ignored'];
let MC={};try{MC=JSON.parse(localStorage.getItem('qd-money')||'{}')||{}}catch{}
const M={rows:null,cats:[],at:0,busy:false,err:''};
try{const c=JSON.parse(localStorage.getItem('qd-money-cache')||'null');if(c&&Array.isArray(c.rows)){M.rows=c.rows;M.cats=c.cats||[];M.at=c.at||0}}catch{}
const cacheMoney=()=>{try{localStorage.setItem('qd-money-cache',JSON.stringify({rows:M.rows,cats:M.cats,at:M.at}))}catch{}};
const inr=n=>'₹'+Math.round(+n||0).toLocaleString('en-IN');
const newest=(a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||''));
const moneyTodo=()=>(M.rows||[]).filter(r=>r.category==='Uncategorized'&&r.date>=addDays(today(),-2)).sort(newest);
async function moneyCall(body){const r=await fetch(MC.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:MC.token,...body})});return r.json()}
async function moneyLoad(force){if(!MC.url||M.busy)return;if(!force&&Date.now()-M.at<120000)return;M.busy=true;M.err='';render();
  try{const d=await moneyCall({qd:'list',since:addDays(today(),-400)});
    if(!d||d.ok!==true)throw new Error(d&&d.error==='bad_token'?'token':d&&d.ok===false?'script':'missing');
    M.rows=d.rows||[];M.cats=d.categories||[];M.at=Date.now();cacheMoney()}
  catch(e){M.err=e.message==='token'?'The secret phrase did not match your script. Open Connection and check it.':e.message==='missing'?'Your sheet answered, but it does not have the Quest Deck addition yet. Add QuestDeck.gs and deploy a new version.':'Could not reach your sheet. Check your connection, then try Refresh.'}
  M.busy=false;render();setTimeout(maybePrompt,300)}
function openMoneySheet(){sheet(`<form class="sheet" data-form="money-setup" role="dialog" aria-label="Connect your expense sheet" autocomplete="off">
    <h2>Connect your expense sheet</h2>
    <p style="margin:0;font-size:14px;color:var(--muted)">Paste the same Web app URL and secret phrase your iPhone Shortcut uses. They stay on this device and are only ever sent to your own script.</p>
    <div class="field"><label for="m-url">Web app URL</label><input id="m-url" type="url" value="${esc(MC.url||'')}" placeholder="https://script.google.com/macros/s/…/exec" required></div>
    <div class="field"><label for="m-token">Secret phrase</label><input id="m-token" type="password" value="${esc(MC.token||'')}" autocomplete="off" required></div>
    <div class="foot">${MC.url?`<button type="button" class="btn danger" data-act="money-disconnect">Disconnect</button>`:'<span></span>'}
      <span style="display:flex;gap:8px"><button type="button" class="btn" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Connect</button></span></div></form>`);
  document.getElementById('m-url').focus()}
function viewMoney(){const td=today();
  if(!MC.url)return `<section>
    <div class="empty-note solid">Your bank SMS already fills your Google Sheet. This tab reads that sheet and shows today, this week and this month. Cash is one tap.<br><br>
    <b>One-time setup:</b> add <code>QuestDeck.gs</code> to the sheet's Apps Script and deploy a new version, then connect here with the same URL and secret phrase your Shortcut uses.</div>
    <div><button class="btn primary" data-act="money-setup">Connect my sheet</button></div></section>`;
  const head=`<div class="mhead"><span class="qnote">${M.busy?'Updating…':M.at?'Updated '+new Date(M.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}).toLowerCase():'From your expense sheet'}</span>
    <span style="display:flex;gap:6px"><button class="btn sm" data-act="money-refresh" ${M.busy?'disabled':''}>Refresh</button><button class="btn sm" data-act="money-setup">Connection</button></span></div>`;
  const err=M.err?`<div class="banner" role="alert">${esc(M.err)}</div>`:'';
  if(!M.rows)return `<section>${head}${err||`<div class="empty-note">Reading your sheet…</div>`}</section>`;
  const spend=M.rows.filter(r=>!NOSPEND.includes(r.category));const sum=f=>spend.filter(f).reduce((s,r)=>s+(+r.inr||0),0);
  const ws=weekStart();const mo=td.slice(0,7);const dSum=sum(r=>r.date===td),wSum=sum(r=>r.date>=ws),mSum=sum(r=>r.date.slice(0,7)===mo);
  const mm=S.meta.money||{};const notes=mm.notes||{};
  const buds=[['Today',dSum,+mm.dayLimit||0],['This week',wSum,+mm.weekLimit||0],['This month',mSum,+mm.monthLimit||0]].filter(b=>b[2]>0);
  const todo=moneyTodo();const one=todo[0];
  const cats=(M.cats.length?M.cats:['Food','Transport','Shopping','Other']).filter(c=>c!=='Uncategorized'&&!NOSPEND.includes(c));
  const pie=pieHtml(spend.filter(r=>r.date.slice(0,7)===mo));
  const when=moneyWhen;
  const mtabs=`<div class="mtabs" role="group" aria-label="Money view">${[['overview','Overview'],['history','History']].map(([k,l])=>`<button class="cat" data-act="money-tab" data-id="${k}" aria-pressed="${(M.tab||'overview')===k}">${l}</button>`).join('')}</div>`;
  if(M.tab==='history')return `<section>${mtabs}${head}${err}</section>${historyHtml()}`;
  return `<section>${mtabs}${head}${err}
    <div class="mstats"><div class="mstat"><small>Today</small><b>${inr(dSum)}</b></div><div class="mstat"><small>This week</small><b>${inr(wSum)}</b></div><div class="mstat"><small>This month</small><b>${inr(mSum)}</b></div></div>
    <div class="mact"><button class="btn primary" data-act="qlog">${ICON.rupee}Log a spend</button>${dSum===0&&!(mm.nospend||[]).includes(td)?`<button class="btn" data-act="nospend">No spend today</button>`:''}${logStreak()>1?`<span class="stat flame lit">${ICON.flame}<b>${logStreak()}</b> day streak</span>`:''}</div>
    </section>
   <section><div class="sec-head"><h2>Budget</h2><span style="display:flex;gap:6px"><button class="btn sm" data-act="money-widget">Widget</button><button class="btn sm" data-act="money-remind">Remind me</button><button class="btn sm" data-act="money-budgets">${buds.length?'Edit':'Set budgets'}</button></span></div>
    <div class="qcard">${buds.length?buds.map(([l,spent,lim])=>{const left=lim-spent;return `<div class="brow"><div class="btop"><b style="color:${left<0?'var(--danger)':'inherit'}">${left<0?inr(-left)+' over':inr(left)+' left'}</b><span class="qnote">${l} · ${inr(spent)} of ${inr(lim)}</span></div>
      <div class="mbar ${left<0?'over':''}"><i style="width:${Math.min(100,spent/lim*100)}%"></i></div></div>`}).join(''):`<div class="qnote"><b style="color:var(--ink)">No budget yet.</b> Set a daily, weekly or monthly number, or all three. Each one shows what is left.</div>`}</div></section>
   ${laterHtml()}
   ${one?`<section><div class="sec-head"><h2>What was this?</h2><span class="sub">${todo.length>1?(todo.length-1)+' more':''}</span></div>
     <div class="qcard"><div class="pay"><b>${inr(one.inr)}</b><span>${esc(notes[payKey(one)]||one.merchant)}</span><span class="qnote">${when(one)} · ${esc(one.method)}${notes[payKey(one)]?' · '+esc(one.merchant):''}</span></div>
       <div><button type="button" class="btn sm" data-act="pay-edit" data-row="${one.row}">${notes[payKey(one)]?'Edit note':'Add a note: what was it for?'}</button></div>
       <div class="seg">${cats.map(c=>`<button type="button" data-act="money-cat" data-row="${one.row}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}<button type="button" data-act="money-cat" data-row="${one.row}" data-cat="Ignored">Not a spend</button></div></div></section>`:''}
   <section><div class="sec-head"><h2>Spending</h2></div><div class="qcard">${trendHtml(spend,M.range||'7d')}</div></section>
   <section><div class="sec-head"><h2>Where it went this month</h2></div>${pie?`<div class="qcard">${pie}</div>`:`<div class="empty-note">No spending logged this month yet. Older months are under History.</div>`}</section>
   <section><div class="sec-head"><h2>Latest</h2><button class="btn sm" data-act="money-tab" data-id="history">History</button></div>
     ${M.rows.length?`<div class="list">${[...M.rows].sort(newest).slice(0,10).map(r=>payRow(r)).join('')}</div>`:`<div class="empty-note">No payments yet.</div>`}</section>`}
/* pie of spend by category: six biggest named, the rest folded together. A category keeps its colour from the sheet's list order. */
const PIE_NAMED=6;
function pieSlices(rows){const by=new Map();rows.forEach(r=>{const v=+r.inr||0;if(v>0){const c=r.category||'Uncategorized';by.set(c,(by.get(c)||0)+v)}});
  const all=[...by].sort((a,b)=>b[1]-a[1]);const named=all.filter(x=>x[0]!=='Uncategorized');
  const top=named.length>PIE_NAMED+1?named.slice(0,PIE_NAMED):named;const rest=named.slice(top.length);
  const order=[...new Set([...payCats(),...(M.rows||[]).map(r=>r.category).sort()])];
  const pos=c=>{const i=order.indexOf(c);return i<0?order.length:i};
  const used=new Set(top.map(x=>pos(x[0])).filter(i=>i<8));const slot={};
  [...top].sort((a,b)=>pos(a[0])-pos(b[0])).forEach(([c])=>{let i=pos(c);if(i>=8){i=0;while(used.has(i))i++;used.add(i)}slot[c]=i});
  const out=top.map(([c,v])=>({name:c,v,color:'--v'+(slot[c]+1)}));
  if(rest.length)out.push({name:rest.length+' smaller categories',v:rest.reduce((s,x)=>s+x[1],0),color:'--muted'});
  if(by.has('Uncategorized'))out.push({name:'Uncategorized',v:by.get('Uncategorized'),color:'--faint'});
  return out}
function pieHtml(rows){const list=pieSlices(rows);const total=list.reduce((s,x)=>s+x.v,0);if(!total)return '';
  const pct=v=>{const p=v/total*100;return p<1?'<1%':Math.round(p)+'%'};
  const pt=f=>{const a=f*2*Math.PI-Math.PI/2;return (Math.cos(a)*98).toFixed(2)+' '+(Math.sin(a)*98).toFixed(2)};
  let at=0;const marks=list.map(x=>{const from=at;at+=x.v/total;const tip=`<title>${esc(x.name)}: ${inr(x.v)} (${pct(x.v)})</title>`;
    return list.length===1?`<circle r="98" style="fill:var(${x.color})">${tip}</circle>`
      :`<path d="M0 0L${pt(from)}A98 98 0 ${at-from>.5?1:0} 1 ${pt(at)}Z" style="fill:var(${x.color})">${tip}</path>`}).join('');
  return `<div class="pie"><svg viewBox="-100 -100 200 200" role="img" aria-label="Pie chart of spending by category, total ${inr(total)}">${marks}</svg>
    <ul class="pleg">${list.map(x=>`<li><i style="background:var(${x.color})"></i><span class="n" title="${esc(x.name)}">${esc(x.name)}</span><span class="p">${pct(x.v)}</span><b>${inr(x.v)}</b></li>`).join('')}</ul></div>`}
const payKey=r=>[r.date,r.time||'',Math.round((+r.inr||0)*100),r.merchant].join('|');
const moneyWhen=r=>{const td=today();return (r.date===td?'Today':r.date===addDays(td,-1)?'Yesterday':parseYmd(r.date).toLocaleDateString(undefined,{month:'short',day:'numeric'}))+(r.time?' · '+r.time:'')};
const payCats=()=>(M.cats.length?M.cats:['Food','Transport','Shopping','Other']).filter(c=>c!=='Uncategorized'&&!NOSPEND.includes(c));
const catLabel=c=>c==='Ignored'?'Not a spend':c;
function payRow(r,showDay=true){const n=(S.meta.money?.notes||{})[payKey(r)];
  return `<button type="button" class="row tap" data-act="pay-edit" data-row="${r.row}" style="align-items:center"><div class="body"><span class="title" style="${NOSPEND.includes(r.category)?'color:var(--muted);text-decoration:line-through':''}">${esc(n||r.merchant)}</span><div class="meta">${showDay?`<span>${moneyWhen(r)}</span>`:r.time?`<span>${esc(r.time)}</span>`:''}<span class="${r.category==='Uncategorized'?'late':''}">${esc(catLabel(r.category))}</span>${n?`<span>${esc(r.merchant)}</span>`:`<span>${esc(r.method)}</span>`}</div></div><span class="amt">${inr(r.inr)}</span></button>`}
function historyHtml(){const td=today();const h=M.h||(M.h={month:td.slice(0,7),from:'',to:'',cat:'',method:''});
  const months=[...new Set([td.slice(0,7),...M.rows.map(r=>r.date.slice(0,7))])].sort().reverse();
  const inRange=r=>h.month==='range'?(!h.from||r.date>=h.from)&&(!h.to||r.date<=h.to):h.month==='all'||r.date.slice(0,7)===h.month;
  const list=M.rows.filter(r=>inRange(r)&&(!h.cat||r.category===h.cat)&&(!h.method||(h.method==='cash')===(r.method==='Cash'))).sort(newest);
  const spend=list.filter(r=>!NOSPEND.includes(r.category));const total=spend.reduce((s,r)=>s+(+r.inr||0),0);
  const mLabel=m=>parseYmd(m+'-01').toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const cats=[...new Set([...payCats(),'Uncategorized',...M.rows.map(r=>r.category)])];
  const opt=(v,l,cur)=>`<option value="${esc(v)}" ${cur===v?'selected':''}>${esc(l)}</option>`;
  const days=[];list.slice(0,400).forEach(r=>{const d=days[days.length-1];if(d&&d.d===r.date)d.rows.push(r);else days.push({d:r.date,rows:[r]})});
  return `<section><div class="qcard">
     <div class="grid2"><div class="field"><label for="h-month">Month</label><select id="h-month">${opt('all','All months',h.month)}${months.map(m=>opt(m,mLabel(m),h.month)).join('')}${opt('range','Pick dates…',h.month)}</select></div>
       <div class="field"><label for="h-cat">Category</label><select id="h-cat">${opt('','All',h.cat)}${cats.map(c=>opt(c,catLabel(c),h.cat)).join('')}</select></div></div>
     ${h.month==='range'?`<div class="grid2"><div class="field"><label for="h-from">From</label><input type="date" id="h-from" value="${h.from}" max="${td}"></div><div class="field"><label for="h-to">To</label><input type="date" id="h-to" value="${h.to}" max="${td}"></div></div>`:''}
     <div class="field"><span class="lbl">Paid by</span><div class="seg">${[['','All'],['bank','UPI and card'],['cash','Cash']].map(([v,l])=>`<button type="button" data-act="h-method" data-id="${v}" aria-pressed="${h.method===v}">${l}</button>`).join('')}</div></div>
     <div class="btop"><b>${inr(total)}</b><span class="qnote">${spend.length} payment${spend.length===1?'':'s'}${list.length>spend.length?` · ${list.length-spend.length} not counted`:''}</span></div>
   </div></section>
   ${!h.cat&&total>0?`<section><div class="sec-head"><h2>By category</h2></div><div class="qcard">${pieHtml(spend)}</div></section>`:''}
   ${days.length?days.map(g=>`<section><div class="hday"><span>${fmtDate(g.d)}</span><b>${inr(g.rows.filter(r=>!NOSPEND.includes(r.category)).reduce((s,r)=>s+(+r.inr||0),0))}</b></div><div class="list">${g.rows.map(r=>payRow(r,false)).join('')}</div></section>`).join(''):`<div class="empty-note">Nothing matches these filters.</div>`}
   ${list.length>400?`<div class="qnote" style="padding:0 6px">Showing the latest 400 of ${list.length}. Narrow the filters to see older ones.</div>`:''}`}
function openPaySheet(row){const r=(M.rows||[]).find(x=>x.row===row);if(!r)return;const note=(S.meta.money?.notes||{})[payKey(r)]||'';const cash=r.method==='Cash';
  sheet(`<form class="sheet" data-form="pay" data-row="${row}" role="dialog" aria-label="Edit payment" autocomplete="off">
    <h2>${inr(r.inr)}</h2>
    <div style="color:var(--muted);font-size:15px;margin-top:-6px">${esc(r.method)}${r.time?' · '+esc(r.time):''} · ${cash?'Cash, so you can correct the amount':'The amount comes from your bank and stays as it is'}</div>
    <div class="field"><label for="p-note">What was it actually for?</label><input id="p-note" value="${esc(note)}" maxlength="80" placeholder="e.g. Auto to church, lunch with Sam"></div>
    ${(S.meta.money?.quick||[]).length?`<div class="chips">${S.meta.money.quick.map(q=>`<button type="button" class="chip" data-act="note-chip" data-id="${esc(q)}">${esc(q)}</button>`).join('')}</div>`:''}
    <div class="field"><span class="lbl">Category</span>${segHtml('p-cat',r.category,[...payCats().map(c=>[c,esc(c)]),['Ignored','Not a spend']])}</div>
    <div class="grid2"><div class="field"><label for="p-name">Paid to</label><input id="p-name" value="${esc(r.merchant)}" maxlength="60" required></div>
      <div class="field"><label for="p-date">Date</label><input type="date" id="p-date" value="${r.date}" max="${today()}" required></div></div>
    ${cash?`<div class="field"><label for="p-amt">Amount in ₹</label><input id="p-amt" type="number" min="1" step="any" inputmode="decimal" value="${+r.inr||''}" required></div>`:''}
    <div class="foot"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`)}
function openBudgetSheet(){const mm=S.meta.money||{};
  const f=(id,l,v,ph)=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" type="number" min="0" step="50" inputmode="numeric" value="${+v||''}" placeholder="${ph}"></div>`;
  sheet(`<form class="sheet" data-form="budgets" role="dialog" aria-label="Budgets" autocomplete="off">
    <h2>Budgets</h2>
    <div style="color:var(--muted);font-size:15px;margin-top:-6px">Amounts in ₹. Leave one empty to switch it off.</div>
    ${f('b-day','Daily budget',mm.dayLimit,'e.g. 500')}${f('b-week','Weekly budget',mm.weekLimit,'e.g. 3500')}${f('b-month','Monthly budget',mm.monthLimit,'e.g. 15000')}
    <div class="foot"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Save</button></div></form>`);
  document.getElementById('b-day').focus()}

/* ---------- money: quick log, log-later list, trend chart, new-payment prompt, daily reminder ---------- */
const LATER_KEY='qd-money-later',SEEN_KEY='qd-money-seen',LASTCAT_KEY='qd-money-lastcat';
let LATER=[];try{LATER=JSON.parse(localStorage.getItem(LATER_KEY)||'[]')||[]}catch{}
const saveLater=()=>{try{localStorage.setItem(LATER_KEY,JSON.stringify(LATER))}catch{}};
let SEEN=null;try{SEEN=JSON.parse(localStorage.getItem(SEEN_KEY)||'null')}catch{}
const saveSeen=()=>{try{localStorage.setItem(SEEN_KEY,JSON.stringify((SEEN||[]).slice(-300)))}catch{}};
function moneyLeft(){const mm=S.meta.money||{};const lim=+mm.dayLimit||0;if(!M.rows||!(lim>0))return null;const td=today();
  const spent=M.rows.filter(r=>!NOSPEND.includes(r.category)&&r.date===td).reduce((s,r)=>s+(+r.inr||0),0);return{spent,limit:lim,left:lim-spent}}
function logStreak(){const ns=new Set((S.meta.money||{}).nospend||[]);const days=new Set((M.rows||[]).filter(r=>!NOSPEND.includes(r.category)).map(r=>r.date));
  let d=today(),n=0;if(!days.has(d)&&!ns.has(d))d=addDays(d,-1);while(days.has(d)||ns.has(d)){n++;d=addDays(d,-1)}return n}
const ago=iso=>{const m=Math.round((Date.now()-new Date(iso))/6e4);return m<2?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};

function laterHtml(){if(!LATER.length)return '';
  return `<section><div class="sec-head"><h2>To log later</h2><span class="sub">${LATER.length}</span></div><div class="list">${LATER.map(l=>`<div class="row" style="padding:10px 14px"><div class="body"><button class="title" data-act="later-open" data-id="${l.id}">${l.amount?inr(l.amount):'Amount not set'}${l.note?' · '+esc(l.note):''}</button><div class="meta"><span>${ago(l.at)}${l.cat?' · '+esc(l.cat):''}</span></div></div>
    <button class="btn sm primary" data-act="later-open" data-id="${l.id}">Log</button><button class="mini" data-act="later-del" data-id="${l.id}" aria-label="Remove">${ICON.trash}</button></div>`).join('')}</div></section>`}

function moneyStrip(){if(!MC.url)return '';const ml=moneyLeft();const n=LATER.length;if(!ml&&!n)return '';
  const td=today();const nospend=((S.meta.money||{}).nospend||[]).includes(td);const loggedToday=(M.rows||[]).some(r=>r.date===td&&!NOSPEND.includes(r.category));
  const over=ml&&ml.left<0;
  return `<section><button class="mstrip" data-view="money">${ml?`<div class="ms-top"><b style="color:${over?'var(--danger)':'inherit'}">${over?inr(-ml.left)+' over':inr(ml.left)+' left'} today</b><span>${inr(ml.spent)} of ${inr(ml.limit)}</span></div>
    <div class="mbar ${over?'over':''}"><i style="width:${Math.min(100,ml.spent/ml.limit*100)}%"></i></div>`:''}
    ${n?`<div class="ms-sub">${n} spend${n>1?'s':''} waiting to be logged</div>`:!loggedToday&&!nospend&&new Date().getHours()>=12?`<div class="ms-sub">Nothing logged today yet</div>`:''}</button></section>`}

function trendHtml(spend,range){const td=today(),mm=S.meta.money||{};let b=[],limit=0;
  if(range==='6m'){const [y,m]=td.split('-').map(Number);for(let i=5;i>=0;i--){const d=new Date(y,m-1-i,1);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    b.push({l:d.toLocaleDateString(undefined,{month:'short'}),v:spend.filter(r=>r.date.slice(0,7)===k).reduce((s,r)=>s+(+r.inr||0),0)})}limit=+mm.monthLimit||0}
  else{const n=range==='30d'?30:7;for(let i=n-1;i>=0;i--){const d=addDays(td,-i);const v=spend.filter(r=>r.date===d).reduce((s,r)=>s+(+r.inr||0),0);
    b.push({l:n===7?parseYmd(d).toLocaleDateString(undefined,{weekday:'short'}).slice(0,3):(i%5===0||i===n-1?String(+d.slice(8)):''),v,today:i===0})}limit=+mm.dayLimit||0}
  const W=320,H=150,top=16,base=122,pad=8,n=b.length;const max=Math.max(1,...b.map(x=>x.v),limit)*1.12;const bw=(W-pad*2)/n;const y=v=>base-(v/max)*(base-top);
  const bars=b.map((x,i)=>{const h=Math.max(x.v>0?2:0,base-y(x.v));const bx=pad+i*bw+bw*.15,w=bw*.7;const over=limit&&x.v>limit;
    return `<rect x="${bx.toFixed(1)}" y="${(base-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4,w/2).toFixed(1)}" fill="${over?'var(--danger)':'var(--accent)'}" opacity="${x.today||range==='6m'?1:.75}"/>
      ${n<=7&&x.v>0?`<text x="${(bx+w/2).toFixed(1)}" y="${(base-h-4).toFixed(1)}" text-anchor="middle" class="tv">${x.v>=1000?(x.v/1000).toFixed(1).replace('.0','')+'k':Math.round(x.v)}</text>`:''}
      ${x.l?`<text x="${(bx+w/2).toFixed(1)}" y="${base+16}" text-anchor="middle" class="tl">${x.l}</text>`:''}`}).join('');
  const line=limit?`<line x1="${pad}" x2="${W-pad}" y1="${y(limit).toFixed(1)}" y2="${y(limit).toFixed(1)}" class="tlim"/><text x="${W-pad}" y="${(y(limit)-4).toFixed(1)}" text-anchor="end" class="tv">budget ${inr(limit)}</text>`:'';
  const total=b.reduce((s,x)=>s+x.v,0);const avgDiv=range==='6m'?6:b.length;
  return `<div class="trend"><div class="seg" role="group" aria-label="Chart range">${[['7d','7 days'],['30d','30 days'],['6m','6 months']].map(([k,l])=>`<button type="button" data-act="money-range" data-id="${k}" aria-pressed="${range===k}">${l}</button>`).join('')}</div>
    <div class="ttot"><b>${inr(total)}</b><span>${inr(total/avgDiv)} per ${range==='6m'?'month':'day'} on average</span></div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of spending, ${inr(total)} in total">${line}${bars}</svg></div>`}

function openQuickLog(pre={}){if(!MC.url){openMoneySheet();return}
  const cats=payCats();let last='';try{last=localStorage.getItem(LASTCAT_KEY)||''}catch{}
  const cat=cats.includes(pre.cat)?pre.cat:cats.includes(last)?last:cats[0];const ml=moneyLeft();
  sheet(`<form class="sheet" data-form="qlog" data-later="${pre.laterId||''}" role="dialog" aria-label="Log a spend" autocomplete="off">
    <h2>${pre.laterId?'Finish this one':'Log a spend'}</h2>
    ${ml?`<div class="qnote" style="margin-top:-6px">${ml.left<0?inr(-ml.left)+' over':inr(ml.left)+' left'} today</div>`:''}
    <div class="field"><label for="q-amt">Amount in ₹</label><input id="q-amt" class="bigamt" type="number" min="1" step="1" inputmode="decimal" value="${pre.amount?esc(String(pre.amount)):''}" placeholder="0"></div>
    <div class="field"><span class="lbl">Category</span>${segHtml('q-cat',cat,cats.map(c=>[c,esc(c)]))}</div>
    <div class="field"><label for="q-note">What was it? (optional)</label><input id="q-note" value="${esc(pre.note||'')}" placeholder="Tea, auto, groceries…"></div>
    <div class="foot"><button type="button" class="btn ghost" data-act="qlog-later">${pre.laterId?'Keep for later':'Log later'}</button><button class="btn primary" type="submit" id="q-go">Log it</button></div></form>`);
  setTimeout(()=>{const e=document.getElementById('q-amt');if(e)e.focus()},50)}
function qlogDraft(){const g=id=>document.getElementById(id);return{amount:Math.round(+g('q-amt').value)||0,cat:g('q-cat').dataset.v||'',note:g('q-note').value.trim()}}

function categorizeRow(row,cat){const r=(M.rows||[]).find(x=>x.row===row);if(!r)return;const since=addDays(today(),-2);
  const same=M.rows.filter(x=>x===r||(cat!=='Ignored'&&x.merchant===r.merchant&&x.category==='Uncategorized'&&x.date>=since&&!/^(cash spend|unknown merchant)$/i.test(x.merchant)));
  same.forEach(x=>x.category=cat);render();
  moneyCall({qd:'categorize',row,merchant:r.merchant,category:cat,remember:cat!=='Ignored',since}).then(d=>{if(!d||d.ok!==true)throw 0;cacheMoney()})
    .catch(()=>{same.forEach(x=>x.category='Uncategorized');render();toast('Could not save that category. Check your connection and try again.')})}

/* a new payment from the bank SMS: ask what it was, right when the app opens */
function maybePrompt(){if(!MC.url||!M.rows||document.visibilityState!=='visible'||document.querySelector('.sheet'))return;
  if(!SEEN){SEEN=M.rows.map(payKey);saveSeen();return}
  const seen=new Set(SEEN);const r=moneyTodo().find(x=>!seen.has(payKey(x)));if(!r)return;
  SEEN.push(payKey(r));saveSeen();const cats=payCats();const ml=moneyLeft();
  sheet(`<div class="sheet" role="dialog" aria-label="New payment"><h2>What was this?</h2>
    <div class="pay"><b style="font-size:34px">${inr(r.inr)}</b><span>${esc(r.merchant)}</span><span class="qnote">${moneyWhen(r)} · ${esc(r.method)}${ml?` · ${ml.left<0?inr(-ml.left)+' over':inr(ml.left)+' left'} today`:''}</span></div>
    <div class="seg">${cats.map(c=>`<button type="button" data-act="qp-cat" data-row="${r.row}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}<button type="button" data-act="qp-cat" data-row="${r.row}" data-cat="Ignored">Not a spend</button></div>
    <div class="foot"><button type="button" class="btn ghost" data-act="close-sheet">Later</button><button type="button" class="btn" data-act="qp-note" data-row="${r.row}">Add a note</button></div></div>`)}

/* daily reminder: a repeating calendar event with an alert, added to the phone's own calendar */
function openRemindSheet(){const mm=S.meta.money||{};
  sheet(`<form class="sheet" data-form="remind" role="dialog" aria-label="Daily reminder" autocomplete="off"><h2>Daily spend reminder</h2>
    <p style="margin:0;font-size:14px;color:var(--muted)">Adds a repeating event to your phone's calendar with an alert. Tapping it opens the Money tab, where today's budget left is the first thing you see.</p>
    <div class="field"><label for="r-time">Remind me at</label><input id="r-time" type="time" value="${esc(mm.remindAt||'21:00')}" required></div>
    <p style="margin:0;font-size:13px;color:var(--muted)"><b>Pop-up the moment you pay:</b> end your iPhone Shortcut (the one that logs bank SMS) with the action <i>Open URL</i> and this address: <code>${esc(location.origin+location.pathname)}#money</code>. The app opens straight to a "What was this?" question.</p>
    <div class="foot"><button type="button" class="btn ghost" data-act="close-sheet">Cancel</button><button class="btn primary" type="submit">Add to calendar</button></div></form>`)}
function downloadReminder(time){const [h,m]=time.split(':');const d=today().replace(/-/g,'');const e=String((+h*60+ +m+15)%1440);const hh=String(+h).padStart(2,'0'),mi=String(+m).padStart(2,'0');
  const eh=String(Math.floor(e/60)).padStart(2,'0'),em=String(e%60).padStart(2,'0');const url0=location.origin+location.pathname+'#money';
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Quest Deck//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:daily-spend-reminder@quest-deck',`DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${d}T${hh}${mi}00`,`DTEND:${d}T${eh}${em}00`,'RRULE:FREQ=DAILY','SUMMARY:Check today\'s spend and budget',`DESCRIPTION:Open Quest Deck: ${url0}`,`URL:${url0}`,'TRANSP:TRANSPARENT',
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Check today\'s spend and budget','TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR'];
  const url=URL.createObjectURL(new Blob([L.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;if(!/iPhone|iPad/.test(navigator.userAgent))a.download='daily-spend-reminder.ics';else a.target='_blank';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}

/* iPhone widget: Quest Deck is a web app, so the real widget comes from the free Scriptable app. This builds its script. */
const WIDGET_TPL="// Quest Deck: budget left and spend (Scriptable). Works as a small or medium widget.\nconst SHEET = __SHEET__;\nconst TOKEN = __TOKEN__;\nconst DAY = __DAY__, WEEK = __WEEK__, MONTH = __MONTH__;   // budgets in ₹, 0 = not set\nconst APP = __APP__;\nconst NOSPEND = [\"Cash Withdrawal\", \"Ignored\"];\n\nconst p = n => String(n).padStart(2, \"0\");\nconst ymd = d => d.getFullYear() + \"-\" + p(d.getMonth() + 1) + \"-\" + p(d.getDate());\nconst inr = n => \"₹\" + Math.round(n).toLocaleString(\"en-IN\");\nconst t = new Date();\nconst today = ymd(t);\nconst wk = new Date(t); wk.setDate(t.getDate() - ((t.getDay() + 6) % 7));\nconst weekStart = ymd(wk);\nconst monthStart = today.slice(0, 8) + \"01\";\nconst since = weekStart < monthStart ? weekStart : monthStart;\n\nlet sd = 0, sw = 0, sm = 0, ok = true, err = \"\";\ntry {\n  const r = new Request(SHEET);\n  r.method = \"POST\";\n  r.headers = { \"Content-Type\": \"text/plain;charset=utf-8\" };\n  r.body = JSON.stringify({ token: TOKEN, qd: \"list\", since: since });\n  r.onRedirect = req => { const n = new Request(req.url); n.method = \"GET\"; return n; };\n  const txt = await r.loadString();\n  let d;\n  try { d = JSON.parse(txt); } catch (e) { throw new Error(\"Not JSON: \" + txt.slice(0, 80)); }\n  if (!d || d.ok !== true) throw new Error(\"Sheet said: \" + ((d && d.error) || \"unknown\"));\n  for (const x of d.rows) {\n    if (NOSPEND.includes(x.category)) continue;\n    const v = +x.inr || 0;\n    if (x.date === today) sd += v;\n    if (x.date >= weekStart && x.date <= today) sw += v;\n    if (x.date >= monthStart && x.date <= today) sm += v;\n  }\n} catch (e) { ok = false; err = String((e && e.message) || e); }\n\nif (!ok && !config.runsInWidget) {\n  const al = new Alert();\n  al.title = \"Quest Deck widget\";\n  al.message = err;\n  await al.present();\n}\n\nconst ink = Color.dynamic(new Color(\"#000000\"), new Color(\"#ffffff\"));\nconst mute = new Color(\"#8e8e93\"), accent = new Color(\"#007aff\"), red = new Color(\"#ff3b30\");\n\nfunction bar(st, spent, limit, wd) {\n  const H = 6;\n  const dc = new DrawContext();\n  dc.size = new Size(wd, H);\n  dc.opaque = false;\n  dc.respectScreenScale = true;\n  dc.setFillColor(new Color(\"#8e8e93\", 0.25));\n  dc.fillRect(new Rect(0, 0, wd, H));\n  dc.setFillColor(spent > limit ? red : accent);\n  dc.fillRect(new Rect(0, 0, wd * Math.min(1, spent / limit), H));\n  const im = st.addImage(dc.getImage());\n  im.imageSize = new Size(wd, H);\n  im.cornerRadius = 3;\n}\n\nfunction block(st, label, spent, limit, big, wd) {\n  const over = limit > 0 && spent > limit;\n  const a = st.addText((limit > 0 ? (over ? \"Over \" : \"Left \") : \"Spent \") + label);\n  a.font = Font.semiboldSystemFont(11);\n  a.textColor = mute;\n  const b = st.addText(ok ? inr(limit > 0 ? Math.abs(limit - spent) : spent) : \"No data\");\n  b.font = Font.boldRoundedSystemFont(big);\n  b.textColor = over ? red : ink;\n  b.minimumScaleFactor = 0.6;\n  b.lineLimit = 1;\n  if (ok && limit > 0) {\n    const c = st.addText(inr(spent) + \" of \" + inr(limit));\n    c.font = Font.systemFont(10);\n    c.textColor = mute;\n    c.lineLimit = 1;\n    c.minimumScaleFactor = 0.7;\n    st.addSpacer(3);\n    bar(st, spent, limit, wd);\n  }\n}\n\nconst w = new ListWidget();\nw.url = APP;\nw.setPadding(14, 14, 14, 14);\nw.backgroundColor = Color.dynamic(new Color(\"#ffffff\"), new Color(\"#1c1c1e\"));\nconst medium = config.runsInWidget ? config.widgetFamily !== \"small\" : true;\n\nif (medium) {\n  const row = w.addStack();\n  row.topAlignContent();\n  const cols = [[\"today\", sd, DAY], [\"this week\", sw, WEEK], [\"this month\", sm, MONTH]];\n  cols.forEach((c, i) => {\n    if (i) row.addSpacer(12);\n    const col = row.addStack();\n    col.layoutVertically();\n    block(col, c[0], c[1], c[2], 22, 90);\n  });\n  if (!ok) {\n    w.addSpacer(4);\n    const e = w.addText(err.slice(0, 80));\n    e.font = Font.systemFont(10);\n    e.textColor = mute;\n  }\n} else {\n  block(w, \"today\", sd, DAY, 30, 120);\n  w.addSpacer();\n  const wl = w.addText(ok ? \"Week \" + inr(sw) + (WEEK > 0 ? \" of \" + inr(WEEK) : \"\") : err.slice(0, 60));\n  wl.font = Font.systemFont(11);\n  wl.textColor = WEEK > 0 && sw > WEEK ? red : mute;\n  wl.lineLimit = 1;\n  wl.minimumScaleFactor = 0.7;\n}\n\nif (config.runsInWidget) Script.setWidget(w);\nelse await w.presentMedium();\nScript.complete();\n";
function widgetScript(){const mm=S.meta.money||{};const app=location.origin+location.pathname+'#log';
  return WIDGET_TPL.replace('__SHEET__',()=>JSON.stringify(MC.url||'')).replace('__TOKEN__',()=>JSON.stringify(MC.token||'')).replace('__DAY__',+mm.dayLimit||0).replace('__WEEK__',+mm.weekLimit||0).replace('__MONTH__',+mm.monthLimit||0).replace('__APP__',()=>JSON.stringify(app))}
function openWidgetSheet(){const link=location.origin+location.pathname+'#log';
  sheet(`<div class="sheet" role="dialog" aria-label="iPhone widget"><h2>iPhone widget</h2>
    <p style="margin:0;font-size:14px;color:var(--muted)">Quest Deck is a web app, so iOS does not let it make a widget itself. The free <b>Scriptable</b> app can. This gives you a widget with <b>budget left and spend</b> for today, this week and this month (medium size), or today and this week (small). Tap it and Quest Deck opens on the quick log.</p>
    <ol style="margin:0;padding-left:20px;display:grid;gap:8px;font-size:15px">
      <li>Install <b>Scriptable</b> from the App Store.</li>
      <li>Tap <b>Copy widget script</b> below. In Scriptable tap + and paste, then name it Quest Deck.</li>
      <li>On the Home Screen press and hold, tap +, choose <b>Scriptable</b>, add it, then press and hold the widget, choose Edit Widget and pick the script.</li></ol>
    <div class="foot" style="flex-wrap:wrap;gap:8px"><button type="button" class="btn primary" data-act="widget-copy" data-id="script">Copy widget script</button><button type="button" class="btn" data-act="widget-copy" data-id="link">Copy log link</button></div>
    <p style="margin:0;font-size:13px;color:var(--muted)">The script holds your sheet address and secret phrase, so keep it on your phone only. If you change a budget, copy the script again. For a one-tap icon instead, open <code>${esc(link)}</code> in Safari, then Share, then Add to Home Screen.</p>
    <div class="foot"><span></span><button type="button" class="btn ghost" data-act="close-sheet">Close</button></div></div>`)}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);return true}catch{const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok}}

const MONEY_FIXED=['Uncategorized','Cash Withdrawal','Ignored'];
function moneyCatCall(body,okMsg){moneyCall(body).then(d=>{if(!d||d.ok!==true)throw new Error((d&&d.error)||'');M.cats=d.categories||M.cats;cacheMoney();render();toast(okMsg)})
  .catch(e=>toast(e.message==='unknown_action'?'Paste the newer QuestDeck.gs into your sheet script and deploy a new version, then try again.':e.message==='exists'?'That category is already there.':e.message==='protected'?'That one is needed by the sheet and cannot be removed.':'Could not reach your sheet. Check your connection and try again.'))}

function moneySettingsHtml(){/* copied unchanged from Quest Deck v1 viewAdmin */
  const mcats=(M.cats||[]).filter(c=>!MONEY_FIXED.includes(c));const quick=S.meta.money?.quick||[];
  const spentIn=c=>(M.rows||[]).filter(r=>r.category===c).length;
  return `<section><div class="sec-head"><h2>Money categories</h2></div>
     ${!MC.url?`<div class="empty-note">Connect your expense sheet in the Money tab first. Money categories live in that sheet.</div>`
       :`${mcats.length?`<div class="list">${mcats.map(c=>`<div class="arow"><span class="name">${esc(c)}<small>${spentIn(c)} payment${spentIn(c)===1?'':'s'}</small></span><button class="btn sm" data-act="mcat-del" data-id="${esc(c)}">Remove</button></div>`).join('')}</div>`:`<div class="empty-note">Open the Money tab once so the list can load.</div>`}
     <form class="aadd" data-form="mcat-add" autocomplete="off"><input id="am-name" maxlength="30" placeholder="New money category, e.g. House" aria-label="New money category"><button class="btn primary" type="submit">Add</button></form>
     <div class="qnote" style="padding:0 6px">Saved to the Settings tab of your Google Sheet, so the sheet's own dropdown gets them too. Removing one leaves past payments as they are.</div>`}</section>
   <section><div class="sec-head"><h2>Quick notes</h2></div>
     ${quick.length?`<div class="list">${quick.map((q,i)=>`<div class="arow"><span class="name">${esc(q)}</span><button class="btn sm" data-act="quick-del" data-id="${i}">Remove</button></div>`).join('')}</div>`:''}
     <form class="aadd" data-form="quick-add" autocomplete="off"><input id="aq-name" maxlength="40" placeholder="e.g. Auto, Lunch, Groceries" aria-label="New quick note"><button class="btn primary" type="submit">Add</button></form>
     <div class="qnote" style="padding:0 6px">One-tap answers to "What was it actually for?" when you open a payment.</div></section>`}
