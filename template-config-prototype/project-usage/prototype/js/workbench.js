'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const projects=Records.build();
const initial=()=>{const [a,b]=Day.last(Demo.now.slice(0,10));return {name:'',dept:'',state:Demo.state,a,b}};
const app={input:initial(),query:null,batch:null,results:[],checked:new Set(),tabs:new Map(),active:null,
  sort:2,dir:1,page:1,size:Demo.size,pending:false,loading:false,busy:false,jobs:0};
const stamp=b=>`数据更新时间　${b?.updated||'-'}<i></i>数据统计截至　${b?.cutoff||'-'}`;
let timer;
function toast(text,retry){
  const box=$('#toast');
  clearTimeout(timer);box.hidden=false;box.textContent=text;
  if(retry){
    const btn=document.createElement('button');btn.textContent='重试';
    btn.onclick=()=>{box.hidden=true;retry()};box.append(btn);
  }
  timer=setTimeout(()=>box.hidden=true,retry?12000:3300);
}
function closeMenus(except){
  $$('.menu').forEach(el=>{
    if(el!==except){el.hidden=true;el.parentElement.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded','false')}
  });
}
function toggleMenu(el){
  closeMenus(el);el.hidden=!el.hidden;
  el.parentElement.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded',String(!el.hidden));
}
document.addEventListener('click',e=>{if(!e.composedPath().some(el=>el.classList?.contains('pop')))closeMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();$('#toast').hidden=true}});
function sidebar(){
  const folders=['项目台账','项目部管理','配置','总部连线','项目上报汇总'];
  const items=['重大危险源清单','危大工程监控汇总','业主通报文件汇总','工程监管部门通报','项目风险清单汇总','监理月报','项目系统使用情况','项目履约检查'];
  $('#sideMenu').innerHTML=folders.map((x,i)=>`<button class="folder ${i===4?'expanded':''}"><i></i>${x}<span class="arrow"></span></button>`).join('')+
    `<div id="sub">${items.map((x,i)=>i===6&&!Demo.view?'':`<button ${i===6?'id="entry"':''}><i></i>${x}</button>`).join('')}</div>`;
  $('#engineering').onclick=()=>{document.body.classList.remove('collapsed');$('#sub').hidden=false};
  $('.folder.expanded').onclick=()=>$('#sub').hidden=!$('#sub').hidden;
  if($('#entry'))$('#entry').onclick=()=>activate(null);
  $('#desk').onclick=()=>activate(null);
  $('#collapse').onclick=()=>document.body.classList.toggle('collapsed');
  $('.search input').oninput=e=>{
    const q=e.target.value.trim();
    $('#sub').hidden=false;
    $$('#sideMenu button').forEach(el=>el.hidden=!el.textContent.includes(q)&&!el.classList.contains('expanded'));
  };
  $('#moreTabs').onclick=()=>{const el=$('#pages');el.scrollLeft=el.scrollLeft+el.clientWidth>=el.scrollWidth-2?0:el.scrollLeft+320};
  $('#pages').onwheel=e=>$('#pages').scrollLeft+=e.deltaY;
}
function deny(){
  sequence++;
  closeMenus();
  app.tabs.clear();app.results=[];app.checked.clear();
  Object.assign(app,{active:null,query:null,input:initial(),scroll:[0,0],loading:false});
  $('#grid').replaceChildren();$('#pages').replaceChildren();$('#detail').replaceChildren();
  $('#dept').replaceChildren();$('#keyword').value='';
  $('#summary').hidden=$('#detail').hidden=$('#home').hidden=true;
  $('#denied').hidden=false;$('#entry')?.remove();
  $('#toast').hidden=true;
}
function renderTabs(){
  const id=app.active,bar=$('#pages'),x=bar.scrollLeft;
  $('#home').hidden=false;
  $('#home').classList.toggle('active',!id);
  bar.innerHTML=[...app.tabs].map(([key,t])=>`<div class="worktab ${key===id?'active':''}"><button data-tab="${key}" title="${esc(t.p.name)}">${esc(t.p.name)} · 使用详情</button><button data-close="${key}" aria-label="关闭${esc(t.p.name)}">×</button></div>`).join('');
  bar.scrollLeft=x;
  const active=$('#pages .active');
  if(active){
    const rect=active.getBoundingClientRect(),view=bar.getBoundingClientRect();
    if(rect.left<view.left)bar.scrollLeft+=rect.left-view.left;
    else if(rect.right>view.right)bar.scrollLeft+=rect.right-view.right;
  }
}
function bindTabs(){
  $('#home').onclick=()=>activate(null);
  $('#pages').onclick=e=>{
    const el=e.target.closest('[data-tab],[data-close]');
    if(!el)return;
    if(el.dataset.tab)return activate(el.dataset.tab);
    const key=el.dataset.close;
    app.tabs.delete(key);
    // 关闭后台项目只更新页签栏，不重建当前页面或恢复旧的滚动位置。
    if(key===app.active)activate(null);
    else renderTabs();
  };
}
function accessChanged(){
  if(!Demo.view)return deny();
  if(!$('#denied').hidden){
    $('#denied').hidden=true;
    sidebar();bindFilters();activate(null);runQuery();return;
  }
  if(!Demo.download)closeMenus();
  refreshDepartments();
  let removed=false;
  for(const [id,t] of app.tabs){
    if(!canView(t.p)){app.tabs.delete(id);removed=true}
  }
  if(app.results.some(r=>!canView(r.p))){
    const grid=$('#grid');
    const pos=app.active?app.scroll:[grid.scrollLeft,grid.scrollTop];
    app.results=app.results.filter(r=>canView(r.p));
    app.page=Math.min(app.page,Math.max(1,Math.ceil(app.results.length/app.size)));
    const visible=new Set(pageRows().map(r=>r.p.id));
    for(const key of app.checked)if(!visible.has(key))app.checked.delete(key);
    renderSummary();
    app.scroll=pos;
    if(!app.active)grid.scrollTo(...pos);
  }else syncChecked();
  if(app.active&&!app.tabs.has(app.active)){
    activate(null);toast('项目权限已变化，请重新查询');
  }else if(removed)renderTabs();
}
function checkBatch(batch){return batch && (Demo.retainBatch||published()?.id===batch.id)}
function activate(id){
  closeMenus();
  if(!Demo.view)return deny();
  let tab=app.tabs.get(id);
  if(id){
    if(!tab||!canView(tab.p)){accessChanged();return toast('项目权限已变化，请重新查询')}
    if(app.loading)return toast('正在查询，请稍候');
    if(app.pending)return toast('当前统计周期数据尚未同步完成');
    if(app.error||!app.query||!checkBatch(app.batch))return toast('统计数据已更新，请重新查询');
    // 仅对刚被激活的项目计算新一周的数据。
    if(!tab.tables){
      tab={...Stats.compute(tab.p,app.query,app.batch,true),mod:0};
      app.tabs.set(id,tab);
    }
  }
  const prev=app.active;
  if(!prev&&id)app.scroll=[$('#grid').scrollLeft,$('#grid').scrollTop];
  if(prev&&prev!==id&&app.tabs.has(prev))rememberDetail(app.tabs.get(prev));
  app.active=id;
  $('#summary').hidden=!!id;$('#detail').hidden=!id;
  renderTabs();
  if(id){
    if(prev!==id)renderDetail(tab);
  }else{
    $('#detail').replaceChildren();
    if(prev&&app.scroll)$('#grid').scrollTo(...app.scroll);
    toolbar();
  }
}
function openProject(p){
  if(!canView(p))return accessChanged();
  if(!checkBatch(app.batch))return toast('统计数据已更新，请重新查询');
  // 项目名是重新进入日记的入口，切换顶部页签才恢复上次查看的业务模块。
  app.tabs.set(p.id,{p});
  activate(p.id);
}
