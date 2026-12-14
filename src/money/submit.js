  if(f.dataset.form==='mcat-add'){const inp=document.getElementById('am-name');const n=inp.value.trim().replace(/\s+/g,' ');if(!n)return;
    if((M.cats||[]).some(c=>c.toLowerCase()===n.toLowerCase())){toast('That category is already there.');return}
    moneyCatCall({qd:'addCategory',name:n},`Added <b>${esc(n)}</b> to your sheet`);return}
  if(f.dataset.form==='quick-add'){const inp=document.getElementById('aq-name');const n=inp.value.trim();if(!n)return;const q=S.meta.money?.quick||[];
    if(q.some(x=>x.toLowerCase()===n.toLowerCase())){toast('That one is already there.');return}
    saveMeta({money:{...(S.meta.money||{}),quick:[...q,n].slice(0,24)}});return}
  if(f.dataset.form==='budgets'){const g=id=>Math.max(0,Math.round(+document.getElementById(id).value||0));
    saveMeta({money:{...(S.meta.money||{}),dayLimit:g('b-day'),weekLimit:g('b-week'),monthLimit:g('b-month')}});closeSheet();toast('Budgets saved');return}
  if(f.dataset.form==='pay'){const row=+f.dataset.row;const r=(M.rows||[]).find(x=>x.row===row);if(!r)return;const g=k=>document.getElementById(k);
    const note=g('p-note').value.trim();const cat=g('p-cat').dataset.v||r.category;const name=g('p-name').value.trim()||r.merchant;const date=g('p-date').value||r.date;
    const cash=r.method==='Cash';const amt=cash&&g('p-amt')?Math.round(+g('p-amt').value*100)/100:r.inr;
    if(cash&&!(amt>0)){toast('Enter an amount above zero.');return}
    const set={};if(cat!==r.category)set.category=cat;if(name!==r.merchant)set.merchant=name;if(date!==r.date)set.date=date;if(cash&&amt!==r.inr)set.amount=amt;
    const before={...r};const oldKey=payKey(r);const oldNote=(S.meta.money?.notes||{})[oldKey]||'';
    Object.assign(r,{category:cat,merchant:name,date,inr:amt});const newKey=payKey(r);
    const putNotes=(drop,key,text)=>{const all={...(S.meta.money?.notes||{})};delete all[drop];if(text)all[key]=text;else delete all[key];
      const keep={};Object.keys(all).sort().slice(-600).forEach(x=>keep[x]=all[x]);saveMeta({money:{...(S.meta.money||{}),notes:keep}})};
    if(note!==oldNote||newKey!==oldKey)putNotes(oldKey,newKey,note);
    closeSheet();render();
    const keys=Object.keys(set);if(!keys.length){if(note!==oldNote)toast('Note saved');return}
    const call=keys.length===1&&set.category?{qd:'categorize',row,merchant:before.merchant,category:cat,remember:false}:{qd:'update',row,merchant:before.merchant,set};
    moneyCall(call).then(d=>{if(!d||d.ok!==true)throw new Error((d&&d.error)||'');cacheMoney();toast('Saved to your sheet')})
      .catch(e=>{Object.assign(r,before);if(newKey!==oldKey)putNotes(newKey,oldKey,note);render();
        toast(e.message==='unknown_action'?'To change names, dates and cash amounts, paste the newer QuestDeck.gs into your sheet script and deploy a new version.':e.message==='amount_locked'?'Only cash amounts can be changed.':'Could not save that to your sheet. Check your connection and try again.')});return}
  if(f.dataset.form==='money-setup'){const url=document.getElementById('m-url').value.trim();const token=document.getElementById('m-token').value;
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)){toast('That is not an Apps Script Web app URL. It starts with https://script.google.com/macros/s/ and ends with /exec.');return}
    MC={url,token};try{localStorage.setItem('qd-money',JSON.stringify(MC))}catch{}M.rows=null;M.at=0;closeSheet();moneyLoad(true);return}
  if(f.dataset.form==='qlog'){const d=qlogDraft();if(!(d.amount>0)){toast('Enter the amount first, or tap Log later.');return}
    const lid=f.dataset.later;const go=document.getElementById('q-go');go.disabled=true;go.textContent='Logging…';
    fetch(MC.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:MC.token,amount:d.amount,category:d.cat,method:'Cash',merchant:d.note||'Cash spend',source:'Quest Deck'})})
      .then(r=>{if(!r.ok)throw 0;try{localStorage.setItem(LASTCAT_KEY,d.cat)}catch{}if(lid){LATER=LATER.filter(x=>x.id!==lid);saveLater()}closeSheet();
        const ml=moneyLeft();toast(`Logged <b>${inr(d.amount)}</b> · ${esc(d.cat)}${ml?` · ${ml.left-d.amount<0?inr(d.amount-ml.left)+' over':inr(ml.left-d.amount)+' left'} today`:''}`);return moneyLoad(true)})
      .catch(()=>{go.disabled=false;go.textContent='Log it';toast('Could not log that. Check your connection, or tap Log later.')});return}
  if(f.dataset.form==='remind'){const t=document.getElementById('r-time').value||'21:00';saveMeta({money:{...(S.meta.money||{}),remindAt:t}});downloadReminder(t);closeSheet();toast('Reminder file ready. Confirm it in your calendar.');return}
  if(f.dataset.form==='cash'){const amount=Math.round(+document.getElementById('c-amt').value);const category=document.getElementById('c-cat').dataset.v;if(!(amount>0))return;
    const go=document.getElementById('c-go');go.disabled=true;go.textContent='Logging…';
    fetch(MC.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:MC.token,amount,category,method:'Cash',merchant:'Cash spend',source:'Quest Deck'})})
      .then(r=>{if(!r.ok)throw 0;toast(`Logged <b>${inr(amount)}</b> cash · ${esc(category)}`);return moneyLoad(true)})
      .catch(()=>{toast('Could not log that cash. Check your connection and try again.');render()});return}
