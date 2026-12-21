'use strict';
function rememberDetail(tab){
  tab.position={
    top:$('#tables').scrollTop,
    tables:$$('#tables [data-table]').map(el=>[el.scrollLeft,el.scrollTop])
  };
}
function renderDetail(tab){
  const {p,range,batch}=tab;
  const dates=[range.a,range.b].map(d=>d.replaceAll('-','.')).join(' — ');
  $('#detail').innerHTML=`<div id="info">
    <div><div class="name">项目名称：<strong>${esc(p.name)}</strong></div><div>项目总监：<strong>${esc(p.director)}</strong></div></div>
    <div>统计周期：<span>${dates}</span><div class="stamp">${stamp(batch)}</div></div>
    </div><nav id="modules" aria-label="业务页签">${UsageModules.map(({id,name})=>`<button data-module="${id}">${name}</button>`).join('')}</nav><div id="tables"></div>`;
  $('#modules').onclick=e=>{if(e.target.dataset.module)showModule(tab,+e.target.dataset.module)};
  $('#tables').onclick=e=>{
    const th=e.target.closest('[data-order]');
    if(!th)return;
    const scroll=th.closest('[data-table]'),i=+scroll.dataset.table,j=+th.dataset.order;
    const t=tab.tables[tab.mod][i],x=scroll.scrollLeft;
    t.dir=(t.order??t.sort)===j?-(t.dir||1):1;t.order=j;
    Stats.sortRows(t.rows,j,t.dir);
    scroll.parentElement.outerHTML=detailTable(t,i);
    $('[data-table="'+i+'"]').scrollLeft=x;
  };
  showModule(tab,tab.mod);
  if(tab.position){
    $('#tables').scrollTop=tab.position.top;
    $$('#tables [data-table]').forEach((el,i)=>el.scrollTo(...tab.position.tables[i]));
  }
}
function showModule(tab,m){
  if(!canView(tab.p)||!checkBatch(tab.batch))return activate(tab.p.id);
  tab.mod=m;
  $$('#modules button').forEach(el=>el.classList.toggle('active',m===Number(el.dataset.module)));
  const note=m===2?'历史已编月份仅计数量。监督期按月累计，当前未结束且尚未编制的月份暂不计入。':
    m<2&&tab.range.a<tab.origin?'监督起始日 '+tab.origin+'　　监督前仅展示实际填写记录，“-” 表示不计入应填及缺失。':'';
  $('#tables').innerHTML=tab.tables[m].map(detailTable).join('')+(note?`<p>${note}</p>`:'');
  $('#tables').scrollTop=0;
}
