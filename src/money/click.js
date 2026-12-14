  if(a==='money-setup'){openMoneySheet();return}
  if(a==='mcat-del'){if(delArmed!=='mcat:'+id){delArmed='mcat:'+id;el.textContent='Tap again';return}delArmed=null;moneyCatCall({qd:'removeCategory',name:id},`Removed <b>${esc(id)}</b> from your sheet's list`);return}
  if(a==='quick-del'){const q=[...(S.meta.money?.quick||[])];q.splice(+id,1);saveMeta({money:{...(S.meta.money||{}),quick:q}});return}
  if(a==='note-chip'){const inp=document.getElementById('p-note');if(inp)inp.value=id;return}
  if(a==='pay-edit'){openPaySheet(+el.dataset.row);return}
  if(a==='money-budgets'){openBudgetSheet();return}
  if(a==='qlog'){openQuickLog({});return}
  if(a==='qlog-later'){const f=el.closest('form');const lid=f&&f.dataset.later;const d=qlogDraft();
    if(lid){LATER=LATER.map(l=>l.id===lid?{...l,...d}:l)}else{LATER.push({id:'l_'+uid(),at:new Date().toISOString(),...d})}
    saveLater();closeSheet();toast(lid?'Kept for later':'Saved. Finish it from the Money tab when you have a moment.');render();return}
  if(a==='later-open'){const l=LATER.find(x=>x.id===id);if(l)openQuickLog({laterId:l.id,amount:l.amount,cat:l.cat,note:l.note});return}
  if(a==='later-del'){LATER=LATER.filter(x=>x.id!==id);saveLater();render();return}
  if(a==='qp-cat'){closeSheet();categorizeRow(+el.dataset.row,el.dataset.cat);return}
  if(a==='qp-note'){closeSheet();openPaySheet(+el.dataset.row);return}
  if(a==='money-range'){M.range=id;render();return}
  if(a==='nospend'){const mm=S.meta.money||{};saveMeta({money:{...mm,nospend:[...(mm.nospend||[]),today()].slice(-120)}});toast('Marked today as a no-spend day');return}
  if(a==='money-remind'){openRemindSheet();return}
  if(a==='money-widget'){if(!MC.url){openMoneySheet();return}openWidgetSheet();return}
  if(a==='widget-copy'){const txt=id==='script'?widgetScript():location.origin+location.pathname+'#log';copyText(txt).then(ok=>toast(ok?(id==='script'?'Widget script copied. Paste it into Scriptable.':'Link copied'):'Could not copy. Try again.'));return}
  if(a==='money-tab'){M.tab=id;render();window.scrollTo({top:0});return}
  if(a==='h-method'){(M.h||(M.h={})).method=id;render();return}
  if(a==='money-refresh'){moneyLoad(true);return}
  if(a==='money-disconnect'){MC={};M.rows=null;M.cats=[];M.at=0;M.err='';try{localStorage.removeItem('qd-money');localStorage.removeItem('qd-money-cache')}catch{}closeSheet();render();return}
  if(a==='money-cat'){const row=+el.dataset.row;const r=(M.rows||[]).find(x=>x.row===row);if(!r)return;const cat=el.dataset.cat;const since=addDays(today(),-2);
    const same=M.rows.filter(x=>x===r||(cat!=='Ignored'&&x.merchant===r.merchant&&x.category==='Uncategorized'&&x.date>=since&&!/^(cash spend|unknown merchant)$/i.test(x.merchant)));
    same.forEach(x=>x.category=cat);render();
    moneyCall({qd:'categorize',row,merchant:r.merchant,category:cat,remember:cat!=='Ignored',since}).then(d=>{if(!d||d.ok!==true)throw 0;cacheMoney()})
      .catch(()=>{same.forEach(x=>x.category='Uncategorized');render();toast('Could not save that category. Check your connection and try again.')});return}
