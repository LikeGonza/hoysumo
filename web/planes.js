// El mismo HTML para la app y el generador de la web. Sin pagos.
function planCards(cfg,locale,translate,app=false,title=''){
 const live=cfg.status==='live',p=cfg.plans,ids=['free','monthly','quarterly','annual'].filter(id=>p[id].cents!=null); // Sin precio decidido, el plan no se enseña.
 const money=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'});
 const price=c=>'<bdi>'+money.format(c/100)+'</bdi>';
 const text=k=>translate(cfg.es[k]);
 const limits=(key,l)=>text(key).replace('{n}',l.chat).replace('{m}',l.vision);
 const per=id=>p[id].cents/p[id].months;
 if(app)return planSheet();
 const cards=ids.map(id=>{
  const plan=p[id],free=id==='free',monthly=per(id);
  const saving=Math.round(100*(1-monthly/per('monthly')));
  const best=id==='annual'&&monthly<Math.min(per('monthly'),per('quarterly'));
  const limit=cfg.limits[live?(free?'free':'paid'):'today'];
  const badge=free&&app?'current':best?'best':'';
  return `<article data-plan="${id}">
   ${badge?'<strong>'+text(badge)+'</strong>':''}
   <h3>${text(id)}</h3><div class="price">${price(plan.cents)}</div>
   ${plan.months>1?'<div>'+text('month').replace('{n}',price(monthly))+'</div>':''}
   ${!free&&saving>0?'<small>'+text('save').replace('{n}',saving)+'</small>':''}
   <ul>${plan.includes.map(k=>'<li>'+text(k)+'</li>').join('')}
   ${limit.chat||limit.vision?'<li>'+limits('usage',limit)+'</li>':''}</ul>
   ${free?'':'<button type="button" class="full" data-purchase '+(live?'':'disabled')+'>'+text(live?'choose':'soon')+'</button>'}
  </article>`
 }).join('').replace(/^[ \t]+$/gm,'');
 return (live?'':'<p>'+text('off')+'</p>')+'<div class="plans">'+cards+'</div><p>'+limits('first',cfg.limits.firstDay)+'</p>'+
 (live?'<p data-renew>'+text('renew')+'</p><p role="status" hidden>'+text('unavailable')+'</p>':'')
 // En la app: lo que incluye una sola vez y los planes en filas.
 function planSheet(){
  const paid=cfg.limits[live?'paid':'today'],icons={tracking:'🏋️',sleep:'🌙',scanner:'🔎'};
  const save=id=>Math.round(100*(1-per(id)/per('monthly')));
  const gets=p.annual.includes.map(k=>`<li><i aria-hidden="true">${icons[k]||'✓'}</i><span>${text(k)}</span></li>`).join('')+
   (paid.chat||paid.vision?`<li><i aria-hidden="true">🤖</i><span>${limits('usage',paid)}</span></li>`:'');
  const row=id=>{
   const top=id==='annual',tag=live?'label':'div';
   return `<${tag} class="planRow${top?' top':''}" data-plan="${id}">${top?`<span class="planTag">${text('best')}</span>`:''}`+
    (live?`<input type="radio" name="plan" value="${id}"${top?' checked':''}>`:'')+
    `<span><h3>${text(id)}</h3>${save(id)>0?`<small>${text('save').replace('{n}',save(id))}</small>`:''}</span>`+
    `<span><b class="price">${price(p[id].cents)}</b>${p[id].months>1?`<small>${text('month').replace('{n}',price(per(id)))}</small>`:''}</span></${tag}>`
  };
  return `<div class="planHero"><img src="logo-icono.svg" alt="" width="64" height="64"><h2>${title||text(live?'title':'off')}</h2>${live?'':`<p>${text('all')}</p>`}</div>
  <ul class="planGets">${gets}</ul>
  <div class="planRow mine" data-plan="free"><span><h3>${text('free')}</h3><small>${live?limits('usage',cfg.limits.free):text('current')}</small></span><span><b class="price"><bdi>${new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(0)}</bdi></b></span></div>
  ${live||ids.length<2?'':`<div class="planSoon">${text('soon')}</div>`}${['annual','quarterly','monthly'].filter(id=>ids.includes(id)).map(row).join('')}
  <button type="button" class="pri full planGo" ${live?'data-purchase':'data-stay'}>${text(live?'choose':'stay')}</button>
  ${live?`<p class="planFoot" data-renew>${text('renew')}</p>`:''}<p class="planFoot">${limits('first',cfg.limits.firstDay)}</p>`
 }
}
if(typeof module!=='undefined')module.exports=planCards;
