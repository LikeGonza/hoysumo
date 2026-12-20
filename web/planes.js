// El mismo HTML para la app y el generador de la web. Sin pagos.
function planCards(cfg,locale,translate,app=false){
 const live=cfg.status==='live',p=cfg.plans,ids=['free','monthly','quarterly','annual'];
 const money=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'});
 const price=c=>'<bdi>'+money.format(c/100)+'</bdi>';
 const text=k=>translate(cfg.es[k]);
 const limits=(key,l)=>text(key).replace('{n}',l.chat).replace('{m}',l.vision);
 const per=id=>p[id].cents/p[id].months;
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
}
if(typeof module!=='undefined')module.exports=planCards;
