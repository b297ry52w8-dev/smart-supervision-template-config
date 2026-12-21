'use strict';
function matches(p,q){
  return (!q.dept||p.dept===q.dept)&&(!q.state||q.state===p.status)&&p.name.toLowerCase().includes(q.name.trim().toLowerCase());
}
function sorted(results,sort=app.sort,dir=app.dir){
  return results.sort((x,y)=>compareValue(x.values[sort],y.values[sort],dir)||compareName(x.p.name,y.p.name));
}
function pageRows(){return app.results.slice((app.page-1)*app.size,app.page*app.size)}
function toolbar(){
  $('#batch').innerHTML=stamp(app.batch);
  $('#range').disabled=!app.batch;
  $('#exportBox').hidden=!Demo.download||!Demo.view;
  const btn=$('#export');
  btn.disabled=app.busy||app.loading||!!validation(app.input,app.batch);
  btn.innerHTML=app.busy?'正在导出…':'<span>↓</span>导出<i class="arrow"></i>';
  $('#count').textContent=app.busy?app.progress:app.pending||app.loading||app.error?'':app.checked.size?'已选 '+app.checked.size+' 个项目':'共 '+app.results.length+' 个项目';
}
function syncChecked(){
  const n=app.checked.size,all=$('#all');
  if(all){all.checked=n>0&&n===pageRows().length;all.indeterminate=n>0&&!all.checked}
  $$('[data-check]').forEach(el=>{el.checked=app.checked.has(el.dataset.check);el.closest('tr').classList.toggle('selected',el.checked)});
  toolbar();
}
function clearChecked(){app.checked.clear();syncChecked()}
let sequence=0;
async function runQuery(){
  if(!Demo.view)return deny();
  refreshDepartments();
  const q={...app.input},batch=published();
  const error=validation(q,batch);
  if(error&&!Day.isWeek(q.a,q.b))return toast(error);
  const token=++sequence;
  clearChecked();
  Object.assign(app,{page:1,scroll:[0,0],batch,query:q,pending:!!error,loading:!error,error:false,results:[]});
  for(const [id,tab] of app.tabs){
    if(!batch||tab.batch?.id!==batch.id||tab.range.a!==q.a||tab.range.b!==q.b){
      app.tabs.set(id,{p:tab.p});
    }
  }
  renderSummary();
  if(error)return;
  if(Demo.scenario==='retry')await new Promise(resolve=>setTimeout(resolve,180));
  if(token!==sequence)return;
  if(!Demo.view)return deny();
  try{
    if(Demo.loadFail){Demo.loadFail=false;throw Error('模拟加载失败')}
    app.results=sorted(projects.filter(p=>canView(p)&&matches(p,q)).map(p=>Stats.compute(p,q,batch)));
  }catch(err){Demo.errors.push({reason:err.message});app.error=true}
  app.loading=false;renderSummary();
}
function renderSummary(keepX=false){
  const grid=$('#grid'),x=keepX?grid.scrollLeft:0;
  const rows=pageRows(),n=app.results.length;
  const widths=[42,217,...UsageModules.flatMap(m=>m.widths)];
  const reserved=UsageModules.flatMap(m=>m.fields.map(()=>m.reserved));
  const groups=UsageModules.map(m=>`<th colspan="${m.fields.length}" scope="colgroup">${m.name}</th>`).join('');
  const heads=Stats.columns.map((h,i)=>{
    const active=app.sort===i;
    const arrow=active?(app.dir===1?'↑':'↓'):'';
    return reserved[i]?`<th>${h}</th>`:`<th scope="col" data-sort="${i}" aria-sort="${active?(app.dir===1?'ascending':'descending'):'none'}"><button>${h}<span>${arrow}</span></button></th>`;
  }).join('');
  grid.innerHTML=`<table class="wide" aria-label="项目系统使用情况汇总" style="width:${widths.reduce((a,b)=>a+b)}px"><colgroup>${widths.map(w=>`<col style="width:${w}px">`).join('')}</colgroup>
    <thead><tr><th rowspan="2" class="check"><input id="all" type="checkbox" aria-label="当页全选" ${rows.length?'':'disabled'}></th><th rowspan="2" class="project">项目名称</th>${groups}</tr><tr>${heads}</tr></thead>
    <tbody>${rows.map(({p,values})=>`<tr><td class="check"><input type="checkbox" aria-label="选择${esc(p.name)}" data-check="${p.id}"></td><td class="project"><a href="#detail-${p.id}" data-open="${p.id}" title="${esc(p.name)}">${esc(p.name)}</a></td>${values.map((v,i)=>`<td>${Stats.display(Stats.columns[i],v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  grid.scrollTo(x,0);app.scroll=[x,0];
  $('#empty').hidden=n>0;
  $('#empty').innerHTML=app.pending?'<i class="clock"></i><strong>当前统计周期数据尚未同步完成</strong>请于每日07:00数据同步完成后查看。'+(app.batch?'也可选择已同步的历史自然周。':''):
    app.error?'数据加载失败　<button class="btn" id="retry">重试</button>':app.loading?'正在查询…':'暂无数据';
  if($('#retry'))$('#retry').onclick=runQuery;
  const last=Math.ceil(n/app.size);
  $('#pager').hidden=!n;
  const pageButton=(p,label=p,disabled=false)=>`<button class="btn ${p===app.page?'current':''}" data-page="${p}" ${disabled?'disabled':''}>${label}</button>`;
  $('#pager').innerHTML=`<span>共 ${n} 条</span><select class="control" aria-label="每页条数" id="size">${Demo.sizes.map(s=>`<option value="${s}" ${app.size===s?'selected':''}>${s} 条 / 页</option>`).join('')}</select>${pageButton(app.page-1,'〈',app.page===1)}${Array.from({length:last},(_,i)=>pageButton(i+1)).join('')}${pageButton(app.page+1,'〉',app.page===last)}`;
  $('#size').onchange=e=>{app.size=+e.target.value;app.page=1;app.checked.clear();renderSummary()};
  syncChecked();
}
function bindSummary(){
  $('#pager').onclick=e=>{
    const el=e.target.closest('[data-page]');
    if(el&&!el.disabled){app.page=+el.dataset.page;app.checked.clear();renderSummary()}
  };
  $('#grid').onchange=e=>{
    const el=e.target;
    if(el.id==='all')app.checked=new Set(el.checked?pageRows().map(r=>r.p.id):[]);
    if(el.dataset.check)app.checked[el.checked?'add':'delete'](el.dataset.check);
    syncChecked();
  };
  $('#grid').onclick=e=>{
    const link=e.target.closest('[data-open]'),th=e.target.closest('[data-sort]');
    if(link){e.preventDefault();return openProject(pageRows().find(r=>r.p.id===link.dataset.open).p)}
    if(th){
      const i=+th.dataset.sort;
      app.dir=app.sort===i?-app.dir:1;app.sort=i;
      app.checked.clear();app.page=1;sorted(app.results);renderSummary(true);
    }
  };
}
