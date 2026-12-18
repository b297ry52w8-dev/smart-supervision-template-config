'use strict';

const COMPONENTS = [
  ['text','单行文本'],['textarea','多行文本'],['number','数字'],['radio','单选'],['checkbox','多选'],
  ['select','下拉选择'],['date','日期'],['datetime','日期时间'],['time','时间'],['image','图片'],
  ['attachment','附件'],['signature','手写签名'],['detail','明细表格']
];

const PROJECTS = [
  {id:'p01',name:'襄阳东站综合交通枢纽工程',province:'湖北省',type:'铁路工程',director:'张伟',status:'在建'},
  {id:'p02',name:'随州北站站房改扩建工程',province:'湖北省',type:'铁路工程',director:'李强',status:'在建'},
  {id:'p03',name:'十堰至襄阳铁路增建二线工程',province:'湖北省',type:'铁路工程',director:'王磊',status:'已开工'},
  {id:'p04',name:'鄂西高速公路改扩建工程',province:'湖北省',type:'公路工程',director:'刘洋',status:'在建'},
  {id:'p05',name:'汉江治理水利枢纽工程',province:'湖北省',type:'水利工程',director:'陈峰',status:'在建'},
  {id:'p06',name:'襄阳城市轨道交通1号线工程',province:'湖北省',type:'市政工程',director:'赵敏',status:'前期准备'},
  {id:'p07',name:'枣阳智慧城市基础设施工程',province:'湖北省',type:'市政工程',director:'周军',status:'已完工'},
  {id:'p08',name:'南漳县城区排水防涝提升工程',province:'湖北省',type:'市政工程',director:'孙涛',status:'前期准备'},
  {id:'p09',name:'谷城县水库除险加固工程',province:'湖北省',type:'水利工程',director:'吴刚',status:'在建'},
  {id:'p10',name:'保康县文化体育中心工程',province:'湖北省',type:'房建工程',director:'郑凯',status:'已完工'},
  {id:'p11',name:'宜城产业园标准厂房工程',province:'湖北省',type:'房建工程',director:'马超',status:'已开工'},
  {id:'p12',name:'老河口国省干线改造工程',province:'湖北省',type:'公路工程',director:'何平',status:'在建'},
  {id:'p13',name:'南阳城区排水管网工程',province:'河南省',type:'市政工程',director:'杨晨',status:'在建'},
  {id:'p14',name:'安康市滨江道路改造工程',province:'陕西省',type:'市政工程',director:'吴敏',status:'已开工'}
];

function baseFields(){return [
  {id:'field_001',type:'text',name:'日志编号',required:false,help:'请输入日志编号',defaultValue:'',maxLength:50,wordRefs:true},
  {id:'field_002',type:'date',name:'填写日期',required:true,help:'用于记录监理日志的实际填写日期',dateFormat:'yyyy-MM-dd',wordRefs:true},
  {id:'field_003',type:'textarea',name:'当日工作情况',required:true,help:'填写当日主要工作内容',defaultValue:'',maxLength:500,wordRefs:true},
  {id:'field_004',type:'select',name:'天气情况',required:false,help:'选择现场天气',options:['晴','多云','小雨'],wordRefs:true},
  {id:'field_005',type:'detail',name:'现场检查明细',required:false,help:'可新增、删除行',wordRefs:true,columns:[
    {id:'field_005_01',type:'text',name:'检查部位',defaultValue:'',maxLength:100},
    {id:'field_005_02',type:'text',name:'检查内容',defaultValue:'',maxLength:200},
    {id:'field_005_03',type:'select',name:'检查结果',options:['合格','整改']}
  ]}
]}

function cloneFields(){return JSON.parse(JSON.stringify(baseFields()))}

function stationExamples(){
  return ['现场通用','质量检查','混凝土浇筑','钢筋安装'].map((label,i)=>{
    const version=i+1, name='旁站记录（'+label+'）';
    const fields=cloneFields().slice(1,3);
    fields[0].help='填写旁站日期';
    fields[1].name=label+'情况';
    return {id:'station'+version,dirId:'d3',folderId:i<2?'station-common':'d10',number:'PZJL-00'+version,name,version,status:'active',
      scope:i<2?'all':'specified',projectIds:i<2?[]:['p01'],remark:'',enabledAt:'2026-12-15 09:00:00',
      creator:'企业管理员',createdAt:'2026-12-15 08:00:00',file:name+'.docx',taskConfigured:true,
      wordConfigured:true,wordUnknown:[],fields,wordHtml:'<h1>'+name+'</h1><p>填写日期：${field_002}</p><p>'+label+'情况：${field_003}</p>',wasEnabled:true};
  });
}
const initialState = () => ({
  view:'main', selectedDir:'d1', authorized:true, keyword:'', statusFilter:'', modal:null, menu:null,
  collapsed:new Set(),nextDir:12,
  directories:[
    {id:'d1',name:'监理日志',sort:1,prefix:'JLRZ'},
    {id:'d2',name:'监理日记',sort:2,prefix:'JLRJ'},
    {id:'notice',name:'监理通知单',sort:3,prefix:'JLTZD'},
    {id:'contact',name:'监理联系单',sort:4,prefix:'JLLXD'},
    {id:'d3',name:'旁站记录',sort:5,prefix:'PZJL'},
    {id:'d4',parentId:'d1',name:'综合工程',sort:1},
    {id:'d5',parentId:'d1',name:'铁路工程',sort:2},
    {id:'d6',parentId:'d5',name:'湖北省',sort:1},
    {id:'d7',parentId:'d1',name:'公路工程',sort:3},
    {id:'d8',parentId:'d1',name:'水利工程',sort:4},
    {id:'d11',parentId:'d1',name:'市政工程',sort:5},
    {id:'d9',parentId:'d3',name:'现场旁站',sort:1},
    {id:'general',parentId:'d4',name:'通用记录',sort:1},
    {id:'road',parentId:'d7',name:'公路施工',sort:1},
    {id:'water',parentId:'d8',name:'水利施工',sort:1},
    {id:'city',parentId:'d11',name:'市政施工',sort:1},
    {id:'station-common',parentId:'d9',name:'常规旁站',sort:2},
    {id:'d10',parentId:'d9',name:'专项检查',sort:1}
  ],
  counters:{d1:{serial:7,version:7},d2:{serial:0,version:0},notice:{serial:0,version:0},contact:{serial:0,version:0},d3:{serial:4,version:4}},
  templates:[
    {id:'t7',dirId:'d1',folderId:'city',number:'JLRZ-007',name:'监理日志（市政工程）',version:7,status:'draft',scope:'specified',projectIds:['p06','p07'],remark:'市政工程现场施工记录',enabledAt:'',creator:'企业管理员',createdAt:'2026-12-09 09:20:00',file:'市政工程监理日志.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:false},
    {id:'t6',dirId:'d1',folderId:'general',number:'JLRZ-006',name:'监理日志（通用版）',version:6,status:'active',scope:'all',projectIds:[],excludedIds:['p01','p06'],remark:'房建、市政等项目通用模板',enabledAt:'2026-12-07 16:07:37',creator:'企业管理员',createdAt:'2026-12-07 10:12:06',file:'监理日志通用模板.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:true},
    {id:'t5',dirId:'d1',folderId:'d6',number:'JLRZ-005',name:'监理日志（铁路专项）',version:5,status:'active',scope:'specified',projectIds:['p01','p02'],remark:'铁路工程专项版本',enabledAt:'2026-11-18 14:56:44',creator:'企业管理员',createdAt:'2026-11-16 09:20:18',file:'铁路监理日志模板.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:true},
    {id:'t4',dirId:'d1',folderId:'road',number:'JLRZ-004',name:'监理日志（公路工程）',version:4,status:'stopped',scope:'specified',projectIds:['p04'],remark:'历史版本，已停用',enabledAt:'2026-11-10 11:33:01',creator:'王丽',createdAt:'2026-11-08 13:08:12',file:'公路监理日志模板.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:true},
    {id:'t3',dirId:'d1',folderId:'d6',number:'JLRZ-003',name:'监理日志（铁路复测版）',version:3,status:'draft',scope:'specified',projectIds:['p01','p02'],remark:'用于演示启用冲突校验',enabledAt:'',creator:'企业管理员',createdAt:'2026-12-08 09:32:15',file:'铁路复测日志模板.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:false},
    {id:'t2',dirId:'d1',folderId:'water',number:'JLRZ-002',name:'监理日志（水利工程）',version:2,status:'draft',scope:'all',projectIds:[],remark:'待完成任务与Word配置',enabledAt:'',creator:'李明',createdAt:'2026-12-05 15:21:08',file:'水利监理日志模板.docx',taskConfigured:false,wordConfigured:false,wordUnknown:[],fields:[],wordHtml:'',wasEnabled:false},
    {id:'t1',dirId:'d1',folderId:'general',number:'JLRZ-001',name:'监理日志（初始版本）',version:1,status:'stopped',scope:'all',projectIds:[],remark:'历史通用模板',enabledAt:'2026-10-14 10:21:05',creator:'企业管理员',createdAt:'2026-10-12 08:40:33',file:'监理日志初始模板.docx',taskConfigured:true,wordConfigured:true,wordUnknown:[],fields:cloneFields(),wordHtml:'',wasEnabled:true},
    ...stationExamples()
  ],
  activeTemplateId:null, selectedFieldId:null, fieldSeq:5, wordSearch:'', projectPicker:null,
  toasts:[], historicalRecords:[{id:'R-2026-001',project:'襄阳东站综合交通枢纽工程',template:'JLRZ-005 / V5'}]
});

let state = initialState();
const $ = (s,root=document) => root.querySelector(s);
const $$ = (s,root=document) => [...root.querySelectorAll(s)];
const esc = v => String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const nowText = () => new Date().toLocaleString('zh-CN',{hour12:false}).replaceAll('/','-');
const currentDir = () => state.directories.find(x=>x.id===state.selectedDir);
// dirId 绑定一级业务类型，folderId 指向模板直接所属的三级目录。
const directory=id=>state.directories.find(d=>d.id===id);
const childrenOf=id=>state.directories.filter(d=>d.parentId===id).sort((a,b)=>a.sort-b.sort);
function dirPath(id){
  const path=[];
  for(let d=directory(id);d;d=directory(d.parentId))path.unshift(d);
  return path;
}
const rootOf=id=>dirPath(id)[0];
const pathName=id=>dirPath(id).map(d=>d.name).join(' / ');
function selectDirectory(id){
  state.selectedDir=id;
  state.keyword=state.statusFilter='';
  dirPath(id).forEach(d=>state.collapsed.delete(d.id));
}
function renderTree(parentId,level=2){
  return childrenOf(parentId).map(d=>{
    const children=childrenOf(d.id),open=!state.collapsed.has(d.id);
    const count=level===3?state.templates.filter(t=>t.folderId===d.id).length:null;
    return `<div class="catalog-item ${d.id===state.selectedDir?'active':''}" style="padding-left:${4+(level-2)*17}px">
      ${children.length?`<button class="dir-arrow" data-action="dir-toggle" data-id="${d.id}" aria-expanded="${open}" aria-label="${open?'收起':'展开'}${esc(d.name)}">${open?'▾':'▸'}</button>`:'<span class="dir-arrow"></span>'}
      <button class="dir-label" title="${esc(pathName(d.id))}" data-action="dir-select" data-id="${d.id}"><span>${esc(d.name)}</span>${count===null?'':`<span>（${count}）</span>`}</button>
      ${state.authorized?`<button class="item-kebab" title="目录操作" data-action="dir-menu" data-id="${d.id}">${icon('more')}</button>`:''}
    </div>${children.length&&open?renderTree(d.id,level+1):''}`;
  }).join('');
}
function deletionBlock(id){
  if(!directory(id)?.parentId)return '一级目录固定，不允许删除。';
  if(childrenOf(id).length)return '当前目录下存在子目录，不允许删除。';
  if(state.templates.some(t=>t.folderId===id||t.dirId===id))return '当前目录下存在模板记录，不允许删除。';
  return '';
}
const currentTemplate = () => state.templates.find(x=>x.id===state.activeTemplateId);
const templateById = id => state.templates.find(x=>x.id===id);
const projectById = id => PROJECTS.find(x=>x.id===id);
const typeName = type => Object.fromEntries(COMPONENTS)[type] || type;

function icon(name){
  const paths={
    plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',reset:'<path d="M4 4v6h6"/><path d="M5.5 15a7 7 0 1 0 .5-7"/>',
    copy:'<rect x="8" y="8" width="11" height="11" rx="1"/><path d="M16 8V5H5v11h3"/>',edit:'<path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z"/><path d="m14 7 3 3"/>',
    trash:'<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>',eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    back:'<path d="m15 18-6-6 6-6"/>',save:'<path d="M5 3h12l2 2v16H5V3Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',download:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    warn:'<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18h.01"/>',file:'<path d="M6 2h8l4 4v16H6V2Z"/><path d="M14 2v5h5M9 12h6M9 16h6"/>',
    grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',chev:'<path d="m9 18 6-6-6-6"/>'
  };
  return `<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.file}</svg></span>`
}

function btn(label,action,opts={}){return `<button type="button" class="btn ${opts.kind||''} ${opts.small?'small':''}" data-action="${action}" ${opts.id?`data-id="${opts.id}"`:''} ${opts.disabled?'disabled':''}>${opts.icon?icon(opts.icon):''}${esc(label)}</button>`}

function toast(message,type='success'){
  const id='toast_'+Date.now()+Math.random();state.toasts.push({id,message,type});renderToasts();
  setTimeout(()=>{state.toasts=state.toasts.filter(x=>x.id!==id);renderToasts()},3000)
}
function renderToasts(){document.getElementById('toast-root').innerHTML=`<div class="toast-stack">${state.toasts.map(x=>`<div class="toast ${x.type}">${esc(x.message)}</div>`).join('')}</div>`}
function copyText(text){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(text);return new Promise((resolve,reject)=>{try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.focus();ta.select();const ok=document.execCommand('copy');ta.remove();ok?resolve():reject(new Error('copy failed'))}catch(err){reject(err)}})}

function topbar(){return `<header class="topbar"><div class="brand"><span class="brand-mark"><span>智</span></span><span>企业级工作台</span></div><nav class="topnav"><button>门户</button><button>市场经营</button><button class="active">工程管理</button><button>人力资源</button><button>财务管理</button><button>行政综合</button><button>常用网址</button><button>AI知识库</button><button>大屏数据</button></nav><div class="top-actions"><span class="screen-entry">数字大屏</span><span class="top-badge">提醒<i>9+</i></span><span class="avatar">管</span><span>管理员</span></div></header>`}
function tabsbar(){return `<div class="tabsbar"><span class="tabs-collapse"></span><button class="worktab">工程管理</button><button class="worktab active">模板配置</button><span class="tabs-tools">本地交互原型 · 数据均为模拟</span></div>`}
function sidebar(){return `<aside class="sidebar"><div class="side-search"><span class="search-dot"></span><span>请输入关键词搜索</span></div>
  ${sideGroup('项目台账')}${sideGroup('项目部管理')}
  <div class="side-group"><button class="active"><span class="side-folder"><span class="folder-shape"></span></span>配置<span class="side-arrow open"></span></button></div>
  <div class="side-sub"><button>流程配置</button><button class="active">模板配置</button></div>
  <div class="side-divider"></div>${sideGroup('总部连线')}${sideGroup('项目上报汇总')}${sideGroup('项目履约检查')}
  </aside>`}
function sideGroup(name){return `<div class="side-group"><button><span class="side-folder"><span class="folder-shape"></span></span>${name}<span class="side-arrow"></span></button></div>`}
function shell(content){return `<div class="app">${topbar()}${tabsbar()}<div class="main-shell">${sidebar()}<main class="workspace">${content}</main></div></div>`}

function render(){
  state.menu=null;
  const app=document.getElementById('app');
  if(state.view==='main') app.innerHTML=shell(renderMain());
  else if(state.view==='task') app.innerHTML=shell(renderTaskDesigner());
  else if(state.view==='word') app.innerHTML=shell(renderWordConfig());
  else if(state.view==='test') app.innerHTML=shell(renderTestExport());
  else if(state.view==='project-demo') app.innerHTML=shell(renderProjectCall());
  renderModal();renderToasts();enhanceInteractive();
}
function enhanceInteractive(root=document){$$('a[data-action]',root).forEach(a=>{a.tabIndex=0;a.setAttribute('role','button')})}

function filteredTemplates(){
  return state.templates.filter(x=>dirPath(x.folderId||x.dirId).some(d=>d.id===state.selectedDir))
    .filter(x=>!state.keyword||x.number.toLowerCase().includes(state.keyword.toLowerCase())||x.name.includes(state.keyword))
    .filter(x=>!state.statusFilter||x.status===state.statusFilter)
    .sort((a,b)=>b.version-a.version)
}
function statusLabel(s){return s==='active'?'已启用':s==='stopped'?'已停用':'未启用'}
function statusClass(s){return s==='active'?'active':s==='stopped'?'stopped':'draft'}
function scopeText(t){return t.scope==='all'?'全部项目':`${t.projectIds.length}个项目`}

function renderMain(){
  const dir=currentDir(),root=rootOf(dir.id),rows=filteredTemplates();
  return `<div class="crumb">工程管理<span>›</span>配置<span>›</span>模板配置</div>
  <div class="page-head"><h1 class="page-title">模板配置</h1></div>
  <div class="config-layout split-catalog">
    <section class="panel catalog"><div class="catalog-head">模板类型</div>
      <div class="type-list">${childrenOf().map(type=>`<button class="catalog-item ${type.id===root.id?'active':''}" data-action="dir-select" data-id="${type.id}" aria-pressed="${type.id===root.id}">${esc(type.name)}</button>`).join('')}</div>
    </section>
    <section class="panel catalog">
      <div class="catalog-head">模板目录${state.authorized?`<button class="add-folder" data-action="dir-add" data-id="${root.id}" title="新增二级目录" aria-label="新增二级目录">${icon('plus')}</button>`:''}</div>
      <div class="catalog-list">${renderTree(root.id)||'<div class="catalog-empty">暂无目录</div>'}</div>
    </section>
    <section class="panel template-pane"><div class="list-head">${esc(dir?.name||"")}模板 <small style="font-size:12px;font-weight:400;color:#526984;margin-left:12px">${dir?ruleText(rootOf(dir.id).id):''}</small></div><div class="list-body">
      <div class="querybar">${canAddTemplate()?btn('新增','template-add',{kind:'primary',icon:'plus',disabled:!state.authorized}):''}<input class="control keyword" id="keyword" value="${esc(state.keyword)}" placeholder="请输入模板编号或名称"><select class="select status-filter" id="statusFilter"><option value="">全部状态</option><option value="draft" ${state.statusFilter==='draft'?'selected':''}>未启用</option><option value="active" ${state.statusFilter==='active'?'selected':''}>已启用</option><option value="stopped" ${state.statusFilter==='stopped'?'selected':''}>已停用</option></select>${btn('查询','query',{kind:'primary',icon:'search'})}${btn('重置','query-reset',{icon:'reset'})}<div class="permission-switch"><span>${state.authorized?'企业配置权限：已授权':'企业配置权限：未授权'}</span><button class="switch ${state.authorized?'on':''}" data-action="permission-toggle" aria-label="切换演示权限"></button></div></div>
      <div class="table-wrap"><table class="data-table"><colgroup><col style="width:54px"><col style="width:100px"><col style="width:172px"><col style="width:185px"><col style="width:78px"><col style="width:132px"><col style="width:132px"><col style="width:98px"><col style="width:98px"><col style="width:90px"><col style="width:190px"><col style="width:146px"><col style="width:170px"></colgroup><thead><tr><th>序号</th><th>模板编号</th><th>模板名称</th><th>所属目录</th><th>模板版本</th><th>任务模板</th><th>Word模板</th><th>适用项目</th><th>剔除项目</th><th>状态</th><th>备注</th><th>启用时间</th><th>操作</th></tr></thead><tbody>${rows.length?rows.map((t,i)=>renderTemplateRow(t,i+1)).join(''):`<tr><td colspan="13" style="height:200px;color:var(--muted)">当前目录暂无模板记录</td></tr>`}</tbody></table></div>
      <div class="pager"><span>共 ${rows.length} 条</span><div class="pager-right"><select class="page-size"><option>10条/页</option></select><button class="page-btn" disabled>‹</button><button class="page-btn active">1</button><button class="page-btn" disabled>›</button></div></div>
    </div></section>
  </div>`
}

function renderTemplateRow(t,index){
  const locked=t.status!=='draft',can=state.authorized;
  const task=!can?`<span class="config-state">${locked?'预览':`配置（${t.taskConfigured?'已配':'未配置'}）`}</span>`:locked?`<a data-action="task-open" data-id="${t.id}" data-preview="1">预览</a>`:`<span class="link-pair"><a data-action="task-open" data-id="${t.id}">配置</a><span class="config-state ${t.taskConfigured?'ok':''}">（${t.taskConfigured?'已配':'未配置'}）</span>${t.taskConfigured?`<a data-action="task-open" data-id="${t.id}" data-preview="1">预览</a>`:''}</span>`;
  const word=!can?`<span class="config-state">${locked?'预览':`配置（${t.wordConfigured?'已配':'未配置'}）`}</span>`:locked?`<a data-action="word-open" data-id="${t.id}" data-preview="1">预览</a>`:`<span class="link-pair"><a data-action="word-open" data-id="${t.id}">配置</a><span class="config-state ${t.wordConfigured?'ok':''}">（${t.wordConfigured?'已配':'未配置'}）</span>${t.wordConfigured?`<a data-action="word-open" data-id="${t.id}" data-preview="1">预览</a>`:''}</span>`;
  const count=t.scope==='all'?t.excludedIds?.length:0;
  const excluded=count?(can?`<a data-action="excluded-view" data-id="${t.id}">${count}个项目</a>`:count+'个项目'):'—';
  return `<tr><td>${index}</td><td>${esc(t.number)}</td><td class="text-left" title="${esc(t.name)}">${esc(t.name)}</td><td title="${esc(pathName(t.folderId))}">${esc(pathName(t.folderId))}</td><td>V${t.version}</td><td>${task}</td><td>${word}</td><td>${can?`<a data-action="projects-view" data-id="${t.id}">${scopeText(t)}</a>`:`<span>${scopeText(t)}</span>`}</td><td>${excluded}</td><td><span class="status ${statusClass(t.status)}">${statusLabel(t.status)}</span></td><td class="text-left" title="${esc(t.remark)}">${esc(t.remark||'-')}</td><td class="wrap">${t.enabledAt||'-'}</td><td>${can?`<div class="op-links"><a data-action="template-edit" data-id="${t.id}">编辑</a><a data-action="${t.status==='active'?'template-stop':'template-enable'}" data-id="${t.id}">${t.status==='active'?'停用':'启用'}</a><a data-action="more" data-id="${t.id}">更多</a></div>`:'<span style="color:var(--muted)">无操作权限</span>'}</td></tr>`
}

function openModal(type,data={}){state.modal={type,...data};renderModal()}
function closeModal(){
  const m=state.modal;
  if(m?.type==='projects'&&state.projectPicker)return closeProjectPicker(false);
  if(m?.type==='enable-conflict'&&m.mode==='scope')return openModal('template',{id:m.id,draft:m.draft});
  state.modal=null;document.getElementById('modal-root').innerHTML=''
}
function modalShell(title,body,foot,cls=''){return `<div class="overlay" data-action="modal-backdrop"><section class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="modal-head">${esc(title)}<button class="close" data-action="modal-close" aria-label="关闭">×</button></header><div class="modal-body">${body}</div><footer class="modal-foot">${foot}</footer></section></div>`}

function renderModal(){
  const root=document.getElementById('modal-root'),m=state.modal;
  if(!m){root.innerHTML='';return}
  if(m.type==='directory') root.innerHTML=renderDirectoryModal(m);
  else if(m.type==='call-picker')root.innerHTML=renderCallPicker();
  else if(m.type==='dir-delete') root.innerHTML=renderDirDelete(m);
  else if(m.type==='creation-method')root.innerHTML=renderCreationMethod();
  else if(m.type==='reference'){
    root.innerHTML=renderReferenceModal(m);
    updateReferenceSelection()
  }
  else if(m.type==='template')root.innerHTML=renderTemplateModal(m);
  else if(m.type==='file-confirm') root.innerHTML=renderFileConfirm(m);
  else if(m.type==='projects') root.innerHTML=renderProjectsModal(m);
  else if(m.type==='confirm') root.innerHTML=renderConfirmModal(m);
  else if(m.type==='enable-conflict') root.innerHTML=renderConflictModal(m);
  else if(m.type==='validation') root.innerHTML=renderValidationModal(m);
  enhanceInteractive(root);
}


function renderDirectoryModal(m){
  const d=state.directories.find(x=>x.id===m.id);
  const parentId=d?.parentId||m.parentId, siblings=childrenOf(parentId);

  return modalShell(d?'编辑目录':'新增目录',`<div class="form-stack">
    <div class="field"><label>上级目录</label><input class="control" readonly value="${esc(pathName(parentId))}"></div>
    <div class="field"><label for="dirName"><span class="required">*</span>目录名称</label>
      <input id="dirName" class="control" required placeholder="请输入目录名称" value="${esc(d?.name||'')}">
    </div>
    <div class="field"><label><span class="required">*</span>排序</label><input class="control" id="dirSort" type="number" min="1" step="1" value="${d?.sort||Math.max(0,...siblings.map(x=>x.sort))+1}"></div>
  </div>`,`${btn('取消','modal-close')}${btn('保存','dir-save',{kind:'primary',id:d?.id})}`)
}
function saveDirectory(id){
  const name=$('#dirName').value.trim(),sort=Number($('#dirSort').value),d=id?state.directories.find(x=>x.id===id):null;
  const parentId=d?.parentId||state.modal?.parentId;
  if(!parentId||(d&&!d.parentId))return toast('一级目录固定，不允许修改。','error');
  if(!directory(parentId)||dirPath(parentId).length>=3)return toast('目录最多支持三级。','error');
  if(!name)return toast('请输入目录名称。','error');
  if(!Number.isInteger(sort)||sort<1)return toast('排序须为正整数。','error');
  if(childrenOf(parentId).some(x=>x.name===name&&x.id!==id))return toast('同级目录名称已存在，请更换。','error');
  if(d){d.name=name;d.sort=sort;toast('目录已更新。')}
  else{
    const newId='d'+state.nextDir++;
    const entry={id:newId,name,sort,parentId};

    state.directories.push(entry);selectDirectory(newId);toast('目录已新增。')
  }
  closeModal();render()
}
function makePrefix(name){const bounds=[['A','阿'],['B','八'],['C','嚓'],['D','咑'],['E','妸'],['F','发'],['G','旮'],['H','哈'],['J','讥'],['K','咔'],['L','垃'],['M','妈'],['N','拏'],['O','噢'],['P','妑'],['Q','七'],['R','呥'],['S','仨'],['T','他'],['W','屲'],['X','夕'],['Y','丫'],['Z','帀']];return [...name].filter(c=>/[\u3400-\u9fffA-Za-z0-9]/.test(c)).map(c=>{if(/[A-Za-z]/.test(c))return c.toUpperCase();if(/[0-9]/.test(c))return c;for(let i=bounds.length-1;i>=0;i--)if(c.localeCompare(bounds[i][1],'zh-CN-u-co-pinyin')>=0)return bounds[i][0];return 'X'}).join('').slice(0,12)||'ML'}
function renderDirDelete(m){const d=state.directories.find(x=>x.id===m.id),has=deletionBlock(m.id);return modalShell('删除目录',has?`<div class="danger-note">${has}</div>`:`<div class="alert">确定删除目录“${esc(d.name)}”吗？删除后不可恢复。</div>`,has?btn('知道了','modal-close'):btn('取消','modal-close')+btn('确认删除','dir-delete-confirm',{kind:'danger',id:d.id}))}

function renderCreationMethod(){
  const choices=`<div class="method-options" role="radiogroup" aria-label="新增方式">
    <label><input type="radio" name="creationMethod" value="manual" checked>自主新增</label>
    <label><input type="radio" name="creationMethod" value="reference">引用模板</label>
  </div>`;
  return modalShell('选择新增方式',choices,btn('取消','modal-close')+btn('确定','method-confirm',{kind:'primary'}),'creation-method')
}
const canAddTemplate=(id=state.selectedDir)=>state.authorized&&dirPath(id).length===3;
function canCopyTemplate(id){return canAddTemplate()&&templateById(id)?.folderId===state.selectedDir}
function sourceFolders(target){
  if(!canAddTemplate(target))return [];
  return childrenOf(rootOf(target).id).flatMap(d=>[d,...childrenOf(d.id)]).filter(d=>d.id!==target)
}
function sourceTemplates(target,source){
  if(!sourceFolders(target).some(d=>d.id===source))return [];
  return state.templates.filter(t=>t.folderId!==target&&dirPath(t.folderId).some(d=>d.id===source))
    .sort((a,b)=>b.version-a.version)
}
function renderReferenceModal(m){
  const target=state.selectedDir,folders=sourceFolders(target);
  const r=m.ref??={source:folders[0]?.id,selected:new Set(),query:''};
  const rows=sourceTemplates(target,r.source).filter(t=>(t.number+' '+t.name).toLowerCase().includes(r.query.toLowerCase()));
  const preview=(ok,action,id)=>ok?`<a data-action="${action}" data-id="${id}">预览</a>`:'未配置';
  return modalShell('引用模板',`
    <div class="info">目标目录　<strong>${esc(pathName(target))}</strong>　引用后生成独立的未启用模板，后续修改互不影响。</div>
    <div class="ref-grid">
      <div class="ref-tree"><strong>${esc(rootOf(target).name)}</strong>
      ${folders.map(d=>`<button class="${dirPath(d.id).length===3&&d.parentId!==target?'nested':''}" data-action="ref-folder" data-id="${d.id}" aria-pressed="${r.source===d.id}">${esc(d.parentId===target?directory(target).name+' / '+d.name:d.name)}</button>`).join('')||'暂无来源目录'}</div>
      <div class="ref-main"><div class="ref-tools">
        <input id="refQuery" class="control" placeholder="请输入模板编号或名称" value="${esc(r.query)}">
        ${btn('查询','ref-search',{kind:'primary',icon:'search'})}${btn('重置','ref-reset')}
      </div>
      <div class="ref-scroll"><table class="simple-table"><thead><tr>
        <th><input type="checkbox" data-action="ref-all" aria-label="全选查询结果" ${rows.length?'':'disabled'}></th>
        <th>所属目录</th><th>模板编号</th><th>模板名称</th><th>版本</th><th>任务模板</th><th>Word模板</th><th>状态</th>
      </tr></thead><tbody>${rows.map(t=>`<tr>
        <td><input type="checkbox" aria-label="${esc(t.number)}" data-action="ref-check" data-id="${t.id}" ${r.selected.has(t.id)?'checked':''}></td>
        <td>${esc(pathName(t.folderId))}</td><td>${esc(t.number)}</td><td>${esc(t.name)}</td><td>V${t.version}</td>
        <td>${preview(t.taskConfigured,'ref-task',t.id)}</td><td>${preview(t.wordConfigured,'ref-word',t.id)}</td>
        <td><span class="status ${statusClass(t.status)}">${statusLabel(t.status)}</span></td>
      </tr>`).join('')||'<tr><td colspan="8">暂无可引用的模板</td></tr>'}</tbody></table></div></div>
    </div>`,`<span id="refCount"></span>${btn('取消','modal-close')}${btn('确认引用','ref-submit',{kind:'primary'})}`,'xwide ref-modal')
}
function updateReferenceSelection(){
  const checked=$$('[data-action="ref-check"]:checked').length,all=$('[data-action="ref-all"]'),count=state.modal.ref.selected.size;
  all.checked=checked>0&&checked===$$('[data-action="ref-check"]').length;
  all.indeterminate=checked>0&&!all.checked;
  $('#refCount').textContent='已选 '+count+' 个模板';
  $('[data-action="ref-submit"]').disabled=!count
}
function referenceDialog(title,body,confirm){
  const dialog=document.createElement('dialog');
  dialog.className='ref-dialog'+(confirm?'':' ref-paper');
  dialog.innerHTML=`<header class="modal-head">${esc(title)}<button class="close" aria-label="关闭">×</button></header>
    <div class="modal-body">${body}</div><footer class="modal-foot"><button class="btn">${confirm?'取消':'关闭'}</button>
    ${confirm?'<button class="btn primary">继续引用</button>':''}</footer>`;
  dialog.onclick=e=>{
    if(!e.target.matches('button'))return;
    dialog.close();
    if(e.target.matches('.primary'))confirm()
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal()
}
function handleReference(action,id,el){
  const r=state.modal?.ref;
  if(!r||!state.authorized||state.modal.type!=='reference')return;
  if(action==='ref-folder'){
    if(r.source===id)return;
    r.source=id;r.selected.clear();r.query='';renderModal()
  }else if(action==='ref-search'||action==='ref-reset'){
    r.query=action==='ref-search'?$('#refQuery').value.trim():'';
    renderModal()
  }else if(action==='ref-check'||action==='ref-all'){
    for(const box of id?[el]:$$('[data-action="ref-check"]')){
      box.checked=el.checked;
      if(box.checked)r.selected.add(box.dataset.id);
      else r.selected.delete(box.dataset.id)
    }
    updateReferenceSelection()
  }else if(action==='ref-task')openFormPreview(templateById(id));
  else if(action==='ref-word'){
    const t=templateById(id);
    referenceDialog('Word模板预览（只读模拟） · '+t.file,`<div class="word-paper">${t.wordHtml||defaultWordHtml(t)}</div>`)
  }else if(action==='ref-submit'){
    const target=state.selectedDir,batch=sourceTemplates(target,r.source).filter(t=>r.selected.has(t.id));
    if(!batch.length)return;
    const repeated=batch.filter(t=>state.templates.some(x=>x.folderId===target&&x.referenceSourceId===t.id));
    function commit(){
      if(state.modal?.ref!==r||target!==state.selectedDir||!canAddTemplate(target))return;
      const copies=batch.map(t=>duplicateTemplate(t,target,true));
      state.templates.push(...copies);
      selectDirectory(target);closeModal();render();toast('成功引用 '+copies.length+' 个模板，状态为未启用。')
    }
    if(repeated.length)referenceDialog('重复引用确认',`当前目录已引用过以下模板：
      <ul>${repeated.map(t=>`<li>${esc(t.name)}　V${t.version}（${esc(t.number)}）</li>`).join('')}</ul>
      继续引用将为全部 ${batch.length} 个所选模板生成新副本，已有模板保持不变。`,commit);
    else commit()
  }
}
function renderTemplateModal(m){
  const t=m.id?templateById(m.id):null,locked=t&&t.status!=='draft',draft=m.draft||{
    name:t?.name||'',file:t?.file||'',scope:t?.scope||'all',projectIds:[...(t?.projectIds||[])],excludedIds:[...(t?.excludedIds||[])],remark:t?.remark||'',fileChanged:false
  };m.draft=draft;
  return modalShell(t?'编辑模板':'自主新增模板',`<div class="form-stack">
    ${t?`<div class="info">模板编号：${esc(t.number)}　模板版本：V${t.version}<br>创建人：${esc(t.creator)}　创建时间：${esc(t.createdAt)}</div>`:''}
    <div class="field"><label><span class="required">*</span>模板名称</label><input class="control" id="tplName" value="${esc(draft.name)}" placeholder="请输入模板名称" ${locked?'disabled':''}></div>
    <div class="field"><label><span class="required">*</span>Word模板文件</label><div class="upload-box ${draft.file?'has-file':''}" data-action="file-choose" ${locked?'data-locked="1"':''}>${draft.file?`<div class="file-card"><span class="file-glyph">DOC</span><div class="file-info"><strong>${esc(draft.file)}</strong><span class="help">本地文件仅记录名称，上传接口待接入</span></div>${!locked?`<div class="file-actions"><a data-action="file-choose">更换</a><a data-action="file-remove">移除</a></div>`:''}</div>`:`${icon('upload')}<span>点击选择一份Word文件（格式与大小沿用系统规则）</span>`}</div><input id="wordFileInput" type="file" accept=".doc,.docx" hidden ${locked?'disabled':''}></div>
    <div class="field"><label><span class="required">*</span>适用项目</label><div class="radio-row"><label><input type="radio" name="tplScope" value="all" ${draft.scope==='all'?'checked':''}>全部项目</label><label><input type="radio" name="tplScope" value="specified" ${draft.scope==='specified'?'checked':''}>指定项目</label></div><div class="selected-projects" id="tplProjects"><span>${draft.scope==='all'?`包含现有及未来新增项目，已剔除 ${draft.excludedIds?.length||0} 个项目`:draft.projectIds.length?`已选择 ${draft.projectIds.length} 个项目`:'暂未选择项目'}</span>${draft.scope==='specified'?btn('选择项目','template-projects',{small:true}):btn('剔除项目','template-exclude',{small:true})}</div></div>
    <div class="field"><label>备注</label><textarea class="textarea" id="tplRemark" maxlength="200" placeholder="请输入模板备注">${esc(draft.remark)}</textarea></div>
    ${locked?'<div class="help">已启用、已停用版本仅可修改适用项目及备注；名称与Word附件永久锁定。</div>':''}
  </div>`,`${btn('取消','modal-close')}${btn('保存','template-save',{kind:'primary',id:t?.id})}`,'wide')
}
function syncTemplateDraft(){const m=state.modal;if(m?.type!=='template')return;m.draft.name=$('#tplName')?.value??m.draft.name;m.draft.remark=$('#tplRemark')?.value??m.draft.remark;m.draft.scope=$('input[name="tplScope"]:checked')?.value||m.draft.scope}
function saveTemplate(id){
  syncTemplateDraft();const m=state.modal,d=m.draft,t=id?templateById(id):null;
  if(!d.name.trim()||!d.file)return toast('模板名称与Word模板文件均为必填项。','error');
  if(d.scope==='specified'&&!d.projectIds.length)return toast('指定项目至少选择一个项目。','error');
  const excludedIds=d.scope==='all'?[...(d.excludedIds||[])]:[];
  const projectIds=d.scope==='specified'?[...d.projectIds]:[];
  if(t){
    const apply=()=>{if(t.status==='draft')t.name=d.name.trim();t.scope=d.scope;t.projectIds=projectIds;t.excludedIds=excludedIds;t.remark=d.remark.trim();if(d.fileChanged){t.file=d.file;t.wordConfigured=false;t.wordUnknown=[];t.wordHtml=''}closeModal();render();toast(d.fileChanged?'文件已更换，旧Word占位符配置已清空并恢复为未配置。':'模板信息已保存。')};
    if(t.status==='active'){
      const candidate={...t,scope:d.scope,projectIds,excludedIds};
      if(!effectiveIds(candidate).length)return toast(emptyRange,'error');
      const conflicts=getScopeConflicts(candidate);
      if(conflicts.length)return openConflictForScope(t,d,conflicts)
    }
    apply()
  }else{
    if(!canAddTemplate())return toast('请选择三级目录。','error');
    const dir=rootOf(state.selectedDir),c=state.counters[dir.id];c.serial++;c.version++;
    const n={id:'t'+Date.now(),dirId:dir.id,folderId:state.selectedDir,number:`${dir.prefix}-${String(c.serial).padStart(3,'0')}`,name:d.name.trim(),version:c.version,status:'draft',scope:d.scope,projectIds,excludedIds,remark:d.remark.trim(),enabledAt:'',creator:'企业管理员',createdAt:nowText(),file:d.file,taskConfigured:false,wordConfigured:false,wordUnknown:[],fields:[],wordHtml:'',wasEnabled:false};
    state.templates.push(n);closeModal();render();toast(`已新增 ${n.number} / V${n.version}，状态为未启用。`)
  }
}
function renderFileConfirm(m){return modalShell('确认更换Word附件',`<div class="alert">更换为“${esc(m.file)}”后，原Word文件将被覆盖，原占位符配置会清空并恢复为未配置；任务模板字段及其占位符不变。</div><div class="history-note">取消或模拟上传失败将保留原文件和配置。</div>`,`${btn('取消','file-change-cancel')}${btn('确认更换','file-change-confirm',{kind:'primary'})}`)}

function openProjectPicker(source,readonly=false,exclude=false){
  let selected=[],returnDraft=null,templateId=null,scope='specified';
  if(source==='template'){syncTemplateDraft();returnDraft=JSON.parse(JSON.stringify(state.modal.draft));templateId=state.modal.id||null;selected=[...(returnDraft[exclude?"excludedIds":"projectIds"]||[])]}
  else{const t=templateById(source);scope=t.scope;selected=exclude?t.excludedIds||[]:effectiveIds(t)}
  state.projectPicker={source,exclude,readonly,scope,selected:new Set(selected),returnDraft,templateId,province:'',type:'',name:'',onlySelected:false,page:1,pageSize:6};openModal('projects',{picker:true})
}
function projectFiltered(ignoreOnlySelected=false){const p=state.projectPicker;return PROJECTS.filter(x=>(!p.readonly||p.selected.has(x.id))&&(!p.province||x.province===p.province)&&(!p.type||x.type===p.type)&&(!p.name||x.name.includes(p.name))&&(ignoreOnlySelected||!p.onlySelected||p.selected.has(x.id)))}
function projectStatusClass(status){return status==='在建'?'building':status==='已开工'?'started':status==='前期准备'?'preparing':'completed'}
function syncProjectSelectionUi(){
  const root=document.getElementById('modal-root'),p=state.projectPicker;if(!p)return;
  const count=root.querySelector('.project-actions .count strong');if(count)count.textContent=p.selected.size;
  const checks=[...root.querySelectorAll('input[data-action="project-toggle"]')];
  checks.forEach(box=>{box.checked=p.selected.has(box.dataset.id);box.closest('tr')?.classList.toggle('selected',box.checked)});
  const pageToggle=root.querySelector('input[data-action="project-page-toggle"]');if(pageToggle){pageToggle.checked=checks.length>0&&checks.every(x=>x.checked);pageToggle.indeterminate=checks.some(x=>x.checked)&&!checks.every(x=>x.checked)}
}
function renderProjectsModal(){
  const p=state.projectPicker,rows=projectFiltered(),pages=Math.max(1,Math.ceil(rows.length/p.pageSize));p.page=Math.min(p.page,pages);const pageRows=rows.slice((p.page-1)*p.pageSize,p.page*p.pageSize);
  const readonly=p.readonly;
  const title=(readonly?'查看':'选择')+(p.exclude?'剔除项目':'适用项目');
  const hint=p.exclude?(readonly?'下列项目已从当前模板版本剔除。':'勾选需要从当前模板版本剔除的项目，取消勾选可恢复适用。'):readonly&&p.scope==='all'?'仅展示扣除剔除名单后的现有适用项目，未来新增项目默认纳入范围。':'';
  return modalShell(title,`${hint?`<div class="info" style="margin-bottom:12px">${hint}</div>`:''}<div class="project-tools"><div class="field"><label for="projectProvince">所属省份</label><select class="select" id="projectProvince"><option value="">全部</option>${[...new Set(PROJECTS.map(x=>x.province))].map(x=>`<option ${p.province===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>工程类型</label><select class="select" id="projectType"><option value="">全部</option>${[...new Set(PROJECTS.map(x=>x.type))].map(x=>`<option ${p.type===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>项目名称</label><input class="control" id="projectName" value="${esc(p.name)}" placeholder="请输入项目名称"></div>${btn('查询','project-query',{kind:'primary',icon:'search'})}${btn('重置','project-reset',{icon:'reset'})}</div>
    ${!readonly?`<div class="project-actions"><span class="count">已选：<strong>${p.selected.size}</strong> 个项目</span>${btn('全选筛选结果','project-select-all',{small:true})}${btn('清空','project-clear',{small:true})}<label class="check-row"><input type="checkbox" id="onlySelected" ${p.onlySelected?'checked':''}>仅看已选</label></div>`:`<div class="project-actions"><span class="count">当前范围共 ${p.selected.size} 个项目</span></div>`}
    <div class="project-scroll"><table class="simple-table project-table"><thead><tr><th style="width:56px">${readonly?'序号':`<input type="checkbox" data-action="project-page-toggle" ${pageRows.length&&pageRows.every(x=>p.selected.has(x.id))?'checked':''} title="当前页全选">`}</th><th>项目名称</th><th style="width:106px">所属省份</th><th style="width:114px">工程类型</th><th style="width:104px">项目总监</th><th style="width:104px">工程状态</th></tr></thead><tbody>${pageRows.map((x,i)=>`<tr class="${p.selected.has(x.id)?'selected':''}"><td>${readonly?(p.page-1)*p.pageSize+i+1:`<input type="checkbox" data-action="project-toggle" data-id="${x.id}" ${p.selected.has(x.id)?'checked':''}>`}</td><td>${esc(x.name)}</td><td>${esc(x.province)}</td><td>${esc(x.type)}</td><td>${esc(x.director)}</td><td><span class="project-status ${projectStatusClass(x.status)}">${esc(x.status)}</span></td></tr>`).join('')}</tbody></table></div>
    <div class="pager"><span>共 ${rows.length} 条${readonly?'':'，筛选和翻页保留勾选'}</span><div class="pager-right">${Array.from({length:pages},(_,i)=>`<button class="page-btn ${p.page===i+1?'active':''}" data-action="project-page" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`,readonly?btn('关闭','project-close'):`${btn('取消','project-cancel')}${btn('确定','project-confirm',{kind:'primary'})}`,'xwide')
}
function closeProjectPicker(confirmed){
  const p=state.projectPicker;state.projectPicker=null;
  if(p.source!=='template')return closeModal();
  if(confirmed)p.returnDraft[p.exclude?'excludedIds':'projectIds']=[...p.selected];
  openModal('template',{id:p.templateId,draft:p.returnDraft})
}

function renderConfirmModal(m){
  const t=m.id?templateById(m.id):null;
  if(m.action==='stop')return modalShell('停用模板',`<div class="alert">确定停用 ${esc(t.number)} / V${t.version} 吗？停用不影响历史业务记录，项目新增时将重新匹配可用模板。</div>`,`${btn('取消','modal-close')}${btn('确认停用','stop-confirm',{kind:'primary',id:t.id})}`);
  if(m.action==='delete')return modalShell('删除模板',`<div class="danger-note">确定删除 ${esc(t.number)} / V${t.version} 吗？编号与版本号均不回收、不复用。</div>`,`${btn('取消','modal-close')}${btn('确认删除','delete-confirm',{kind:'danger',id:t.id})}`);
  if(m.action==='copy')return modalShell('复制模板',`<div class="confirm-card"><dl class="confirm-grid"><dt>来源编号</dt><dd>${esc(t.number)}</dd><dt>来源版本</dt><dd>V${t.version}</dd><dt>继承内容</dt><dd>任务字段、Word文件、项目范围、剔除名单及备注</dd><dt>复制结果</dt><dd>生成新编号、新版本，状态未启用</dd></dl></div><div class="history-note">复制后的字段与Word文件独立调整，不影响来源版本。</div>`,`${btn('取消','modal-close')}${btn('确认复制','copy-confirm',{kind:'primary',id:t.id})}`);
}
function unknownTokens(t){const valid=new Set(t.fields.flatMap(f=>[f.id,...(f.columns||[]).map(c=>c.id)])),plain=(t.wordHtml||'').replace(/<[^>]+>/g,' '),tokens=[...plain.matchAll(/\$\{([^}]+)\}/g)].map(x=>x[1]);return [...new Set(tokens.filter(x=>!valid.has(x)).map(x=>`\${${x}}`))]}
function validateForEnable(t){const errors=[],unknown=unknownTokens(t),definitionError=t.fields.length?t.fields.map(f=>fieldDefinitionError(f)).find(Boolean):'任务模板至少需要一个有效字段';t.wordUnknown=unknown;if(!t.name||!t.file)errors.push('基础信息或Word文件不完整');if(definitionError)errors.push(definitionError);else if(!t.taskConfigured)errors.push('任务模板发生变更后尚未重新保存');if(!t.wordConfigured)errors.push('Word模板尚未完成有效配置并保存');if(unknown.length)errors.push(`Word中存在未知占位符：${unknown.join('、')}`);if(t.scope==='specified'&&!t.projectIds.length)errors.push('指定项目范围至少选择一个项目');if(t.scope==='all'&&!effectiveIds(t).length)errors.push(emptyRange);return errors}
function multipleAllowed(id){
  const name=state.directories.find(d=>d.id===id)?.name;
  return name==='监理日记'||name==='旁站记录';
}
function ruleText(id){
  return multipleAllowed(id)?'同一项目可同时使用多个通用和指定模板，新增时选择一个。':'每个项目仅一个模板生效，指定项目优先，未指定时匹配唯一适用的通用模板。';
}
const emptyRange='剔除后暂无适用项目，请至少保留一个适用项目。';
function effectiveIds(t){
  return t.scope==='specified'?t.projectIds:PROJECTS.map(p=>p.id).filter(id=>!t.excludedIds?.includes(id))
}
function getScopeConflicts(t,scope=t.scope,projectIds=t.projectIds){
  if(multipleAllowed(t.dirId))return [];
  const ids=new Set(effectiveIds({...t,scope,projectIds}));
  return state.templates.filter(x=>x.dirId===t.dirId&&x.id!==t.id&&x.status==='active'&&x.scope===scope)
    .flatMap(template=>effectiveIds(template).filter(id=>ids.has(id)).map(projectId=>({template,projectId})))
}
function attemptEnable(id){const t=templateById(id),errors=validateForEnable(t);if(errors.length){openModal('validation',{id,errors});return}const conflicts=getScopeConflicts(t,t.scope,t.projectIds);if(conflicts.length)openModal('enable-conflict',{id,conflicts,mode:'enable'});else openModal('enable-conflict',{id,conflicts:[],mode:'enable'})}
function renderValidationModal(m){return modalShell('启用校验未通过',`<div class="danger-note">当前模板暂不能启用，请先完成以下事项：</div><ul class="unknown-list">${m.errors.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,btn('知道了','modal-close'))}
function openConflictForScope(t,draft,conflicts){openModal('enable-conflict',{id:t.id,conflicts,mode:'scope',draft})}
function renderConflictModal(m){
  const t=templateById(m.id);
  if(m.conflicts.length){
    const rows=m.conflicts.map(({template:x,projectId})=>`<tr><td>${esc(x.name)}</td><td>${esc(x.number)} / V${x.version}</td><td>${esc(projectById(projectId).name)}</td></tr>`).join('');
    return modalShell(m.mode==='scope'?'项目范围冲突':'模板启用冲突',`
      <div class="alert">“${esc(t.name)}”（V${t.version}）与以下已启用模板存在项目重叠，请先停用冲突模板或调整适用范围。</div>
      <table class="simple-table conflict-table"><thead><tr><th>已启用模板</th><th>编号 / 版本</th><th>重叠项目</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="history-note">本次操作未生效，原有模板和历史记录保持不变。</div>`,btn(m.mode==='scope'?'返回编辑':'我知道了','modal-close',{kind:'primary'}),'wide')
  }
  return modalShell('模板启用确认',`<div class="alert">启用校验已通过，确认启用该模板吗？</div>
    <div class="confirm-card"><dl class="confirm-grid"><dt>模板名称</dt><dd>${esc(t.name)}</dd><dt>目标版本</dt><dd>${esc(t.number)} / V${t.version}</dd><dt>适用范围</dt><dd>${scopeText(t)}${t.scope==='all'?'，已剔除 '+(t.excludedIds?.length||0)+' 个项目':''}</dd></dl></div>
    <div class="history-note">${ruleText(t.dirId)}历史记录不受影响。</div>`,btn('取消','modal-close')+btn('确认启用','conflict-confirm',{kind:'primary'}),'wide')
}
function applyConflict(){
  const m=state.modal,t=templateById(m.id);
  if(!state.authorized||m.mode!=='enable'||m.conflicts.length||!t||t.status==='active')return;
  if(validateForEnable(t).length||getScopeConflicts(t).length)return attemptEnable(t.id);
  t.status='active';t.wasEnabled=true;t.enabledAt=nowText();
  closeModal();render();toast('模板已启用。')
}
function duplicateTemplate(src,folderId,reference=false){
  if(!canAddTemplate(folderId))throw new Error('仅允许在三级目录新增模板');
  const dir=rootOf(folderId),c=state.counters[dir.id],cp=JSON.parse(JSON.stringify(src));
  c.serial++;c.version++;
  Object.assign(cp,{id:'copy-'+dir.id+'-'+c.version,dirId:dir.id,folderId,
    number:dir.prefix+'-'+String(c.serial).padStart(3,'0'),version:c.version,status:'draft',
    enabledAt:'',creator:'企业管理员',createdAt:nowText(),wasEnabled:false});
  delete cp.referenceSourceId;
  if(reference)cp.referenceSourceId=src.id;
  if(cp.wordConfigured&&!cp.wordHtml)cp.wordHtml=defaultWordHtml(src);
  return cp
}
function copyTemplate(id){
  if(!canCopyTemplate(id))return;
  const src=templateById(id),cp=duplicateTemplate(src,src.folderId);
  state.templates.push(cp);closeModal();render();toast('复制成功：'+cp.number+' / V'+cp.version)
}

function renderTaskDesigner(){
  const t=currentTemplate();if(!t)return renderMain();const readonly=t.status!=='draft'||state.taskPreview;
  if(!state.selectedFieldId&&t.fields.length)state.selectedFieldId=t.fields[0].id;const f=t.fields.find(x=>x.id===state.selectedFieldId)||null;
  return `<div class="full-page"><header class="full-head">${btn('返回','back-main',{icon:'back'})}<div class="full-title">${esc(t.name)} - ${readonly?'任务模板预览':'任务模板配置'}<small>${esc(t.number)}　V${t.version}　${statusLabel(t.status)}</small></div><div class="full-actions">${readonly?'<span class="meta-chip">只读预览</span>':btn('预览','task-preview',{icon:'eye'})}</div></header>
    <div class="full-body"><div class="designer-grid">
      <section class="designer-panel"><div class="designer-panel-head">组件库（13种）</div><div class="component-list">${COMPONENTS.map(([k,n])=>`<button class="component-btn" data-action="field-add" data-type="${k}" ${readonly?'disabled':''}>${icon('plus')} ${n}</button>`).join('')}</div></section>
      <section class="designer-panel design-canvas"><div class="canvas-note">固定单列设计区；拖拽字段可调整顺序。所有字段均由管理员自定义，不自动带入系统字段。</div><div class="field-list" id="fieldList">${t.fields.map(x=>renderFieldBlock(x,readonly)).join('')}</div>${!readonly?'<div class="add-field-zone">从左侧选择组件添加字段</div>':''}</section>
      <aside class="designer-panel"><div class="designer-panel-head">字段属性</div>${f?renderProperties(f,readonly):'<div style="padding:30px;color:var(--muted)">请选择一个字段</div>'}</aside>
    </div></div><footer class="full-foot"><span class="note">${readonly?'当前版本内容只读。':'保存更新当前版本；新增字段生成新占位符，删除后不复用。'}</span>${readonly?'':btn('保存','task-save',{kind:'primary',icon:'save'})}</footer></div>`
}
function renderFieldBlock(f,readonly){return `<div class="field-block ${state.selectedFieldId===f.id?'active':''}" draggable="${!readonly}" data-action="field-select" data-id="${f.id}"><div class="field-block-top"><span class="drag-handle">${icon('grip')}</span><span class="field-label">${esc(f.name)}${f.required?' <span class="required">*</span>':''}</span><span class="field-placeholder">${esc(typeName(f.type))}　\${${f.id}}</span>${!readonly?`<span class="field-tools"><button data-action="field-delete" data-id="${f.id}" title="删除">${icon('trash')}</button></span>`:''}</div><div class="field-preview">${renderInputPreview(f,true)}</div>${f.type==='detail'?`<div class="detail-columns">${f.columns.map(c=>`<div class="detail-column"><span>${esc(c.name)}</span><span style="margin-left:auto;color:var(--muted)">${esc(typeName(c.type))}　\${${c.id}}</span></div>`).join('')}</div>`:''}</div>`}
function renderProperties(f,readonly){return `<div class="property-form"><div class="field"><label><span class="required">*</span>字段名称</label><input class="control" id="propName" data-field="${f.id}" value="${esc(f.name)}" ${readonly?'disabled':''}></div><div class="field"><label>字段类型</label><input class="control" value="${esc(typeName(f.type))}" disabled></div><div class="field"><label>占位符</label><div class="copy-box"><input class="control" value="\${${f.id}}" disabled><button class="btn" data-action="copy-placeholder" data-token="\${${f.id}}">${icon('copy')}复制</button></div></div><div class="field"><label>是否必填</label><div class="radio-row"><label><input type="radio" name="required" value="1" ${f.required?'checked':''} ${readonly?'disabled':''}>是</label><label><input type="radio" name="required" value="0" ${!f.required?'checked':''} ${readonly?'disabled':''}>否</label></div></div><div class="field"><label>填写说明</label><textarea class="textarea" id="propHelp" data-field="${f.id}" ${readonly?'disabled':''}>${esc(f.help||'')}</textarea></div>${renderSpecificProperties(f,readonly)}</div>`}
function renderSpecificProperties(f,readonly){
  if(['text','textarea'].includes(f.type))return `<div class="form-grid"><div class="field"><label>默认值</label><input class="control" id="propDefault" value="${esc(f.defaultValue||'')}" ${readonly?'disabled':''}></div><div class="field"><label>最大字数</label><input class="control" id="propMax" type="number" min="1" value="${f.maxLength||200}" ${readonly?'disabled':''}></div></div>`;
  if(f.type==='number')return `<div class="form-grid"><div class="field"><label>默认值</label><input class="control" id="propDefault" type="number" value="${f.defaultValue??''}" ${readonly?'disabled':''}></div><div class="field"><label>最小值</label><input class="control" id="propMin" type="number" value="${f.min??0}" ${readonly?'disabled':''}></div><div class="field"><label>最大值</label><input class="control" id="propMaxNum" type="number" value="${f.max??100}" ${readonly?'disabled':''}></div><div class="field"><label>小数位数</label><input class="control" id="propDigits" type="number" min="0" value="${f.digits??0}" ${readonly?'disabled':''}></div><div class="field"><label>单位</label><input class="control" id="propUnit" value="${esc(f.unit||'')}" ${readonly?'disabled':''}></div></div>`;
  if(['radio','checkbox','select'].includes(f.type))return `<div class="field"><label>选项（每行一个）</label><textarea class="textarea" id="propOptions" ${readonly?'disabled':''}>${esc((f.options||[]).join('\n'))}</textarea></div><div class="field"><label>默认选项${f.type==='checkbox'?'（每行一个）':''}</label><textarea class="textarea" id="propDefaults" style="height:${f.type==='checkbox'?62:36}px" ${readonly?'disabled':''}>${esc((f.defaultOptions||[]).join('\n'))}</textarea></div>`;
  if(['date','datetime','time'].includes(f.type))return `<div class="form-grid"><div class="field"><label>${f.type==='date'?'日期':f.type==='time'?'时间':'日期时间'}格式</label><input class="control" id="propFormat" value="${esc(f.dateFormat||'yyyy-MM-dd')}" ${readonly?'disabled':''}></div><div class="field"><label>默认值</label><input class="control" id="propDefault" value="${esc(f.defaultValue||'')}" placeholder="可留空" ${readonly?'disabled':''}></div></div>`;
  if(f.type==='image')return `<div class="field"><label>最大上传数量</label><input class="control" id="propCount" type="number" min="1" value="${f.maxCount||3}" ${readonly?'disabled':''}></div>`;
  if(f.type==='attachment')return `<div class="form-grid"><div class="field"><label>最大上传数量</label><input class="control" id="propCount" type="number" min="1" value="${f.maxCount||3}" ${readonly?'disabled':''}></div><div class="field"><label>允许文件格式</label><input class="control" id="propFormats" value="${esc((f.allowedFormats||['doc','docx','pdf','jpg','png']).join(','))}" placeholder="以英文逗号分隔" ${readonly?'disabled':''}></div></div>`;
  if(f.type==='detail')return `<div class="field"><label>明细列配置（支持其他12种组件，不支持嵌套）</label><div class="detail-columns" id="detailColumnEditor">${f.columns.map((c,i)=>`<div class="detail-column" data-col-id="${c.id}"><span class="drag-handle">${icon('grip')}</span><input class="control detail-col-name" value="${esc(c.name)}" ${readonly?'disabled':''}><select class="select detail-col-type" ${readonly?'disabled':''}>${COMPONENTS.filter(x=>x[0]!=='detail').map(([k,n])=>`<option value="${k}" ${c.type===k?'selected':''}>${n}</option>`).join('')}</select><button type="button" class="btn icon-btn small" data-action="detail-col-up" data-index="${i}" ${readonly||i===0?'disabled':''} title="上移">↑</button><button type="button" class="btn icon-btn small" data-action="detail-col-down" data-index="${i}" ${readonly||i===f.columns.length-1?'disabled':''} title="下移">↓</button><button type="button" class="btn icon-btn small danger" data-action="detail-col-delete" data-index="${i}" ${readonly?'disabled':''} title="删除">${icon('trash')}</button>${renderDetailColumnSpecific(c,readonly)}<div class="copy-box detail-col-token"><input class="control" value="\${${c.id}}" disabled><button type="button" class="btn" data-action="copy-placeholder" data-token="\${${c.id}}">${icon('copy')}复制</button></div></div>`).join('')}</div>${readonly?'':`<button type="button" class="btn small" data-action="detail-col-add" style="margin-top:8px">${icon('plus')}新增列</button>`}</div>`;
  return ''
}
function renderDetailColumnSpecific(c,readonly){const d=readonly?'disabled':'';if(['text','textarea'].includes(c.type))return `<div class="detail-col-specific"><input class="control" data-prop="defaultValue" value="${esc(c.defaultValue||'')}" placeholder="默认值" ${d}><input class="control" type="number" data-prop="maxLength" value="${c.maxLength||200}" min="1" placeholder="最大字数" ${d}></div>`;if(c.type==='number')return `<div class="detail-col-specific"><input class="control" type="number" data-prop="defaultValue" value="${c.defaultValue??''}" placeholder="默认值" ${d}><input class="control" type="number" data-prop="min" value="${c.min??0}" placeholder="最小值" ${d}><input class="control" type="number" data-prop="max" value="${c.max??100}" placeholder="最大值" ${d}><input class="control" type="number" data-prop="digits" value="${c.digits??0}" min="0" placeholder="小数位" ${d}><input class="control" data-prop="unit" value="${esc(c.unit||'')}" placeholder="单位" ${d}></div>`;if(['radio','checkbox','select'].includes(c.type))return `<div class="detail-col-specific"><input class="control" data-prop="options" value="${esc((c.options||['选项一','选项二']).join(','))}" placeholder="选项，逗号分隔" ${d}><input class="control" data-prop="defaultOptions" value="${esc((c.defaultOptions||[]).join(','))}" placeholder="默认选项" ${d}></div>`;if(['date','datetime','time'].includes(c.type))return `<div class="detail-col-specific"><input class="control" data-prop="dateFormat" value="${esc(c.dateFormat||'yyyy-MM-dd')}" placeholder="格式" ${d}><input class="control" data-prop="defaultValue" value="${esc(c.defaultValue||'')}" placeholder="默认值" ${d}></div>`;if(c.type==='image')return `<div class="detail-col-specific"><input class="control" type="number" data-prop="maxCount" value="${c.maxCount||3}" min="1" placeholder="最大数量" ${d}></div>`;if(c.type==='attachment')return `<div class="detail-col-specific"><input class="control" type="number" data-prop="maxCount" value="${c.maxCount||3}" min="1" placeholder="最大数量" ${d}><input class="control" data-prop="allowedFormats" value="${esc((c.allowedFormats||['doc','docx']).join(','))}" placeholder="允许格式" ${d}></div>`;return '<div class="detail-col-specific"><span class="help">无专属属性</span></div>'}

function renderInputPreview(f,compact=false){
  const ph=esc(f.help||`请输入${f.name}`);
  if(f.type==='textarea')return `<textarea class="textarea" disabled placeholder="${ph}" style="height:${compact?52:78}px"></textarea>`;
  if(f.type==='number')return `<input class="control" disabled type="number" placeholder="请输入数字${f.unit?`（${esc(f.unit)}）`:''}">`;
  if(['radio','checkbox'].includes(f.type))return `<div class="check-row">${(f.options||['选项一','选项二']).map((x,i)=>`<label><input type="${f.type==='radio'?'radio':'checkbox'}" disabled ${i===0?'checked':''}>${esc(x)}</label>`).join('')}</div>`;
  if(f.type==='select')return `<select class="select" disabled><option>${esc((f.options||[])[0]||'请选择')}</option></select>`;
  if(['date','datetime','time'].includes(f.type))return `<input class="control" disabled type="${f.type==='datetime'?'datetime-local':f.type}">`;
  if(['image','attachment','signature'].includes(f.type))return `<button class="btn small" disabled>${f.type==='image'?'上传图片':f.type==='attachment'?'上传附件':'录入签名'}</button>`;
  if(f.type==='detail')return `<table class="simple-table"><thead><tr>${f.columns.map(x=>`<th>${esc(x.name)}</th>`).join('')}</tr></thead><tbody><tr>${f.columns.map(()=>'<td>业务填写时动态新增行</td>').join('')}</tr></tbody></table>`;
  return `<input class="control" disabled placeholder="${ph}">`
}
function addField(type){const t=currentTemplate();state.fieldSeq++;const id=`field_${String(state.fieldSeq).padStart(3,'0')}`,name=typeName(type);const f={id,type,name,required:false,help:`请输入${name}`,wordRefs:false,defaultValue:''};if(['text','textarea'].includes(type))f.maxLength=200;if(type==='number')Object.assign(f,{min:0,max:100,digits:0,unit:''});if(['radio','checkbox','select'].includes(type))Object.assign(f,{options:['选项一','选项二'],defaultOptions:[]});if(['date','datetime','time'].includes(type))f.dateFormat=type==='date'?'yyyy-MM-dd':type==='time'?'HH:mm':'yyyy-MM-dd HH:mm';if(['image','attachment'].includes(type))f.maxCount=3;if(type==='attachment')f.allowedFormats=['doc','docx'];if(type==='detail')f.columns=[{id:`${id}_01`,type:'text',name:'列1',defaultValue:'',maxLength:200},{id:`${id}_02`,type:'text',name:'列2',defaultValue:'',maxLength:200}];t.fields.push(f);t.taskConfigured=false;state.selectedFieldId=id;render();toast(`已添加${name}字段；请重新保存任务模板。`,'warn')}
function saveCurrentProperties(){const t=currentTemplate(),f=t?.fields.find(x=>x.id===state.selectedFieldId);if(!f)return true;const before=JSON.stringify(f),name=$('#propName')?.value.trim();if(!name){toast('字段名称不能为空。','error');return false}f.name=name;f.help=$('#propHelp')?.value.trim()||'';f.required=$('input[name="required"]:checked')?.value==='1';if($('#propDefault'))f.defaultValue=$('#propDefault').value;if($('#propMax'))f.maxLength=Number($('#propMax').value)||200;if($('#propOptions'))f.options=$('#propOptions').value.split('\n').map(x=>x.trim()).filter(Boolean);if($('#propDefaults'))f.defaultOptions=$('#propDefaults').value.split('\n').map(x=>x.trim()).filter(Boolean);if($('#propFormat'))f.dateFormat=$('#propFormat').value.trim();if($('#propCount'))f.maxCount=Math.max(1,Number($('#propCount').value)||1);if($('#propFormats'))f.allowedFormats=$('#propFormats').value.split(',').map(x=>x.trim().replace(/^\./,'')).filter(Boolean);if($('#propMin'))f.min=Number($('#propMin').value);if($('#propMaxNum'))f.max=Number($('#propMaxNum').value);if($('#propDigits'))f.digits=Math.max(0,Number($('#propDigits').value)||0);if($('#propUnit'))f.unit=$('#propUnit').value.trim();if(f.type==='detail'&&!saveDetailColumnsFromDom(f))return false;if(JSON.stringify(f)!==before)t.taskConfigured=false;return true}
function saveDetailColumnsFromDom(f){const rows=$$('#detailColumnEditor .detail-column');if(!rows.length)return true;const next=[];for(const row of rows){const name=$('.detail-col-name',row).value.trim();if(!name){toast('明细列名称不能为空。','error');return false}const old=f.columns.find(x=>x.id===row.dataset.colId)||{},c={...old,id:row.dataset.colId,name,type:$('.detail-col-type',row).value};$$('[data-prop]',row).forEach(input=>{let v=input.value;if(['maxLength','min','max','digits','maxCount'].includes(input.dataset.prop))v=Number(v);if(['options','defaultOptions','allowedFormats'].includes(input.dataset.prop))v=v.split(',').map(x=>x.trim()).filter(Boolean);c[input.dataset.prop]=v});next.push(c)}f.columns=next;return true}
function mutateDetailColumn(action,index){const t=currentTemplate(),f=t.fields.find(x=>x.id===state.selectedFieldId);if(!f||f.type!=='detail'||!saveDetailColumnsFromDom(f))return;if(action==='add'){f.columnSeq=Math.max(f.columnSeq||0,...f.columns.map(x=>Number(x.id.split('_').pop())||0))+1;f.columns.push({id:`${f.id}_${String(f.columnSeq).padStart(2,'0')}`,name:`列${f.columnSeq}`,type:'text',defaultValue:'',maxLength:200})}else if(action==='delete'){const col=f.columns[index];if(f.columns.length===1)return toast('明细表格至少保留一列。','warn');f.columns.splice(index,1);if(col&&t.wordHtml.includes(`\${${col.id}}`)){t.wordConfigured=false;t.wordUnknown=[...new Set([...(t.wordUnknown||[]),`\${${col.id}}`])]}}else if(action==='up'&&index>0)[f.columns[index-1],f.columns[index]]=[f.columns[index],f.columns[index-1]];else if(action==='down'&&index<f.columns.length-1)[f.columns[index+1],f.columns[index]]=[f.columns[index],f.columns[index+1]];t.taskConfigured=false;render();toast('明细列已变更，请重新保存任务模板。','warn')}
function deleteField(id){const t=currentTemplate(),f=t.fields.find(x=>x.id===id),index=t.fields.findIndex(x=>x.id===id);if(index<0)return;const ids=[f.id,...(f.columns||[]).map(c=>c.id)],referenced=ids.filter(fid=>t.wordHtml.includes(`\${${fid}}`)),invalidates=f.wordRefs||referenced.length>0;t.fields.splice(index,1);t.taskConfigured=false;if(invalidates){t.wordConfigured=false;t.wordUnknown=[...new Set([...(t.wordUnknown||[]),...(referenced.length?referenced:ids.slice(0,1)).map(fid=>`\${${fid}}`)])]}state.selectedFieldId=t.fields[0]?.id||null;render();toast(invalidates?'字段或明细列已被Word引用；任务与Word均恢复为未配置。':'字段已删除；请重新保存任务模板，占位符不会复用。','warn')}
function fieldDefinitionError(f,prefix=''){const n=prefix||f.name;if(!f.name?.trim())return `${n}名称不能为空`;if(['text','textarea'].includes(f.type)&&!(f.maxLength>0))return `${n}的最大字数须为正整数`;if(f.type==='number'&&Number(f.min)>Number(f.max))return `${n}的最小值不能大于最大值`;if(f.type==='number'&&Number(f.digits)<0)return `${n}的小数位数不能小于0`;if(['radio','checkbox','select'].includes(f.type)){if(!f.options?.length)return `${n}至少需要一个选项`;if(new Set(f.options).size!==f.options.length)return `${n}存在重复选项`;if((f.defaultOptions||[]).some(x=>!f.options.includes(x)))return `${n}的默认选项必须来自选项列表`;if(f.type!=='checkbox'&&(f.defaultOptions||[]).length>1)return `${n}只能设置一个默认选项`}if(['date','datetime','time'].includes(f.type)&&!f.dateFormat?.trim())return `${n}的格式不能为空`;if(['image','attachment'].includes(f.type)&&!(f.maxCount>0))return `${n}的最大上传数量须为正整数`;if(f.type==='attachment'&&!f.allowedFormats?.length)return `${n}至少需要一种允许文件格式`;if(f.type==='detail'){if(!f.columns?.length)return `${n}至少需要一列`;for(const c of f.columns){if(c.type==='detail')return `${n}不支持嵌套明细表格`;const err=fieldDefinitionError(c,`${n} / ${c.name}`);if(err)return err}}return ''}
function saveTask(){if(!saveCurrentProperties())return;const t=currentTemplate();const error=t.fields.length?t.fields.map(f=>fieldDefinitionError(f)).find(Boolean):'任务模板至少需要一个有效字段';t.taskConfigured=!error;if(error)return toast(error+'。','error');render();toast('任务模板已保存并标记为已配。')}
function formPreviewControl(f){
  const value=esc(f.defaultValue??''), defaults=f.defaultOptions||[];
  if(f.type==='detail'){
    const cols=f.columns||[];
    return `<div class="fp-table"><table class="simple-table"><thead><tr>${cols.map(c=>`<th>${esc(c.name)}</th>`).join('')}</tr></thead>
      <tbody><tr>${cols.map(c=>`<td>${formPreviewControl(c)}</td>`).join('')}</tr></tbody></table></div>`;
  }
  if(f.type==='signature')return '<div class="fp-sign">添加签名</div>';
  if(f.type==='radio'||f.type==='checkbox')return `<div class="fp-options">${(f.options||[]).map(x=>`<label><input disabled type="${f.type}" ${defaults.includes(x)?'checked':''}>${esc(x)}</label>`).join('')}</div>`;
  if(f.type==='select')return `<select class="select" disabled><option>${esc(defaults[0]||'请选择')}</option></select>`;
  if(f.type==='textarea')return `<textarea class="textarea" readonly placeholder="${esc(f.help||'请输入内容')}">${value}</textarea>`;
  if(['text','number'].includes(f.type))return `<input class="control" readonly placeholder="${esc(f.help||'请输入内容')}" value="${value}">${f.unit?`<small>${esc(f.unit)}</small>`:''}`;
  if(['date','datetime','time'].includes(f.type))return `<input class="control" disabled type="${f.type==='datetime'?'datetime-local':f.type}" value="${value}">`;
  return renderInputPreview(f);
}
function openFormPreview(t){
  const dialog=document.createElement('dialog');
  dialog.className='form-preview';
  dialog.setAttribute('aria-label','表单预览 · '+t.name);
  dialog.innerHTML=`<header class="fp-bar">
    <strong>表单预览</strong>
    <div class="fp-switch" role="group" aria-label="预览设备">
      <button aria-pressed="true">电脑端</button><button aria-pressed="false">手机端</button>
    </div>
    <button class="fp-size" title="全屏" aria-label="全屏" aria-pressed="false">
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 2H2V7M13 2H18V7M2 13V18H7M18 13V18H13"/></svg>
    </button><button class="fp-close" aria-label="关闭" title="关闭">×</button>
  </header>
  <div class="fp-stage"><div class="fp-screen"><div class="fp-sheet" tabindex="0">
    <h2>表单详情</h2>
    ${t.fields.map(f=>`<div class="fp-row"><div class="fp-label">${esc(f.name)}${f.required?' <span class="required">*</span>':''}</div>${formPreviewControl(f)}</div>`).join('')||'<div class="fp-row">暂无表单字段</div>'}
  </div></div></div>`;
  const devices=$$('.fp-switch button',dialog),size=$('.fp-size',dialog);
  devices.forEach((button,index)=>button.onclick=()=>{
    dialog.classList.toggle('is-phone',index===1);
    devices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  });
  size.onclick=()=>{
    const full=dialog.classList.toggle('is-full');
    size.setAttribute('aria-pressed',String(full));
    size.setAttribute('aria-label',size.title=full?'还原':'全屏');
  };
  $('.fp-close',dialog).onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>dialog.remove();
  document.body.appendChild(dialog);
  dialog.showModal();
}

function defaultWordHtml(t){const fs=t.fields,find=n=>fs.find(x=>x.name.includes(n))?.id||fs[0]?.id||'field_001';return `<h1>监 理 日 志</h1><table><tr><td>日志编号</td><td><span class="placeholder-token">\${${find('编号')}}</span></td><td>填写日期</td><td><span class="placeholder-token">\${${find('日期')}}</span></td></tr><tr><td>天气情况</td><td colspan="3"><span class="placeholder-token">\${${find('天气')}}</span></td></tr><tr><td colspan="4"><strong>一、当日工作情况</strong><p><span class="placeholder-token">\${${find('工作')}}</span></p></td></tr><tr><td colspan="4"><strong>二、现场检查明细</strong><p><span class="placeholder-token">\${${find('明细')}}</span></p></td></tr></table>`}
function renderWordConfig(){
  const t=currentTemplate();if(!t)return renderMain();const readonly=t.status!=='draft'||state.wordPreview;
  if(!t.wordHtml)t.wordHtml=defaultWordHtml(t);const fields=t.fields.filter(x=>!state.wordSearch||x.name.includes(state.wordSearch));
  return `<div class="full-page"><header class="full-head">${btn('返回','back-main',{icon:'back'})}<div class="full-title">${esc(t.name)} - ${readonly?'Word模板预览':'Word模板配置'}<small>${esc(t.number)}　V${t.version}　${esc(t.file)}</small></div><div class="full-actions"><span class="sim-badge">WPS在线编辑模拟 · 接口待接入</span>${readonly?'<span class="meta-chip">只读预览</span>':btn('预览','word-preview',{icon:'eye'})}</div></header>
    <div class="full-body"><div class="word-grid">
      <aside class="word-fields"><div class="word-fields-head">任务字段</div><div class="word-search"><input class="control" id="wordSearch" value="${esc(state.wordSearch)}" placeholder="按字段名称搜索"></div><div class="word-list">${fields.map(f=>renderWordField(f)).join('')}</div></aside>
      <section class="wps-shell"><div class="wps-tabs"><span>开始</span><span>插入</span><span>页面布局</span><span>引用</span><span>审阅</span><span>视图</span></div><div class="wps-toolbar"><select class="tool-select" ${readonly?'disabled':''}><option>宋体</option><option>微软雅黑</option></select><select class="tool-select" ${readonly?'disabled':''}><option>小四</option><option>五号</option></select><button class="tool-button" ${readonly?'disabled':''}>B</button><button class="tool-button" ${readonly?'disabled':''}><i>I</i></button><button class="tool-button" ${readonly?'disabled':''}><u>U</u></button><span style="color:var(--muted)">此区域模拟现有WPS文本、段落、表格及页眉页脚能力</span></div><div class="word-stage"><article class="word-paper" id="wordPaper" contenteditable="${!readonly}">${t.wordHtml}</article></div><div class="wps-status"><span>页数：1/1　字数：模拟</span><span>100%</span></div></section>
    </div></div><footer class="full-foot"><span class="note">未引用的任务字段不报错；未知占位符会提示并禁止启用。</span>${readonly?'':btn('保存并校验','word-save',{kind:'primary',icon:'save'})}</footer></div>`
}
function renderWordField(f){return `<div class="word-item"><div class="word-item-main">${f.type==='detail'?`<button class="detail-expand" data-action="detail-expand" data-id="${f.id}">${state.expandedDetail===f.id?'−':'+'}</button>`:''}<span class="word-item-name">${esc(f.name)}</span><span class="word-item-type">${esc(typeName(f.type))}</span><button class="btn small copy" data-action="copy-placeholder" data-token="\${${f.id}}">${icon('copy')}复制</button></div><div class="placeholder">\${${f.id}}</div>${f.type==='detail'&&state.expandedDetail===f.id?f.columns.map(c=>`<div class="word-subfield">${esc(c.name)}（${esc(typeName(c.type))}）　<span class="placeholder">\${${c.id}}</span>　<a data-action="copy-placeholder" data-token="\${${c.id}}">复制</a></div>`).join(''):''}</div>`}
function saveWord(){const t=currentTemplate(),paper=$('#wordPaper'),text=paper.innerText,valid=new Set(t.fields.flatMap(f=>[f.id,...(f.columns||[]).map(c=>c.id)])),tokens=[...text.matchAll(/\$\{([^}]+)\}/g)].map(x=>x[1]),unknown=[...new Set(tokens.filter(x=>!valid.has(x)).map(x=>`\${${x}}`))];t.wordHtml=paper.innerHTML;t.wordUnknown=unknown;t.wordConfigured=unknown.length===0;if(unknown.length){openModal('validation',{id:t.id,errors:[`存在未知占位符：${unknown.join('、')}`,'请删除或替换为左侧任务字段中的有效占位符']});return}render();toast('WPS保存回传模拟完成，校验通过，Word模板已配。')}

function renderTestExport(){
  const t=currentTemplate();if(!t)return renderMain();return `<div class="full-page"><header class="full-head">${btn('关闭','back-main',{icon:'back'})}<div class="full-title">测试导出<small>${esc(t.name)}　${esc(t.number)} / V${t.version}</small></div><div class="full-actions"><span class="sim-badge">只测试Word导出，不生成正式业务数据</span></div></header><div class="full-body"><section class="test-layout"><div class="test-head"><h2>${esc(t.name)} - 测试导出</h2><div>模板版本：V${t.version}　适用项目：${scopeText(t)}</div></div><div class="test-content"><div class="info test-tip">测试数据仅用于验证模板配置，不进入台账、不触发审批、不修改模板状态及项目范围。</div><h3 class="test-section-title">模拟数据填写</h3><form id="testForm" class="test-form">${t.fields.map(f=>renderTestField(f)).join('')}</form></div><div class="test-actions">${btn('关闭','back-main')}${btn('导出测试Word','test-export',{kind:'primary',icon:'download'})}</div></section></div><footer class="full-foot"><span class="note">真实Word生成与下载接口待接入；当前仅模拟必填及属性校验。</span></footer></div>`
}
function renderTestField(f){const span=['textarea','detail','image','attachment','signature'].includes(f.type)?'span-2':'';let input='';if(f.type==='textarea')input=`<textarea class="textarea" name="${f.id}" ${f.required?'required':''} maxlength="${f.maxLength||500}" placeholder="${esc(f.help||'请输入')}">${esc(f.defaultValue||'')}</textarea>`;else if(f.type==='select')input=`<select class="select" name="${f.id}" ${f.required?'required':''}><option value="">请选择</option>${(f.options||[]).map(x=>`<option ${(f.defaultOptions||[]).includes(x)?'selected':''}>${esc(x)}</option>`).join('')}</select>`;else if(f.type==='radio'||f.type==='checkbox')input=`<div class="check-row">${(f.options||[]).map(x=>`<label><input type="${f.type}" name="${f.id}" value="${esc(x)}" ${(f.defaultOptions||[]).includes(x)?'checked':''}>${esc(x)}</label>`).join('')}</div>`;else if(['date','datetime','time'].includes(f.type))input=`<input class="control" name="${f.id}" type="${f.type==='datetime'?'datetime-local':f.type}" value="${esc(f.defaultValue||'')}" ${f.required?'required':''}>`;else if(f.type==='number')input=`<input class="control" name="${f.id}" type="number" value="${f.defaultValue??''}" min="${f.min??''}" max="${f.max??''}" step="${f.digits?'.'+''.padEnd(f.digits-1,'0')+'1':'1'}" ${f.required?'required':''}>`;else if(['image','attachment'].includes(f.type))input=`<input class="control" name="${f.id}" type="file" ${f.type==='image'?'accept="image/*"':f.allowedFormats?.length?`accept="${f.allowedFormats.map(x=>'.'+x).join(',')}"`:''} ${f.required?'required':''}>`;else if(f.type==='signature')input=`<div class="upload-box" style="min-height:60px"><span id="signatureLabel-${f.id}">手写签名组件模拟 · 业务组件待接入</span><button type="button" class="btn small" data-action="test-signature" data-target="${f.id}">模拟签名</button><input type="hidden" id="${f.id}" name="${f.id}"></div>`;else if(f.type==='detail')input=renderTestDetail(f);else input=`<input class="control" name="${f.id}" value="${esc(f.defaultValue||'')}" maxlength="${f.maxLength||200}" ${f.required?'required':''} placeholder="${esc(f.help||'请输入')}">`;return `<div class="field ${span}"><label>${f.required?'<span class="required">*</span>':''}${esc(f.name)}</label>${input}<div class="help">${esc(f.help||'')}</div></div>`}
function renderDetailTestInput(c,row=0){const name=`${c.id}_${row}`,defaults=c.defaultOptions||[];if(c.type==='textarea')return `<textarea class="textarea" data-col="${c.id}" name="${name}" maxlength="${c.maxLength||200}" style="height:48px">${esc(c.defaultValue||'')}</textarea>`;if(c.type==='number')return `<input data-col="${c.id}" name="${name}" type="number" value="${c.defaultValue??''}" min="${c.min??''}" max="${c.max??''}" step="${c.digits?'.'+''.padEnd(c.digits-1,'0')+'1':'1'}">`;if(c.type==='select')return `<select class="select" data-col="${c.id}" name="${name}"><option value="">请选择</option>${(c.options||[]).map(x=>`<option ${defaults.includes(x)?'selected':''}>${esc(x)}</option>`).join('')}</select>`;if(c.type==='radio'||c.type==='checkbox')return `<div class="check-row">${(c.options||[]).map(x=>`<label><input data-col="${c.id}" name="${name}" type="${c.type}" value="${esc(x)}" ${defaults.includes(x)?'checked':''}>${esc(x)}</label>`).join('')}</div>`;if(['date','datetime','time'].includes(c.type))return `<input data-col="${c.id}" name="${name}" type="${c.type==='datetime'?'datetime-local':c.type}" value="${esc(c.defaultValue||'')}">`;if(c.type==='image'||c.type==='attachment')return `<input data-col="${c.id}" name="${name}" type="file" ${c.type==='image'?'accept="image/*"':c.allowedFormats?.length?`accept="${c.allowedFormats.map(x=>'.'+x).join(',')}"`:''}>`;if(c.type==='signature')return `<button type="button" class="btn small" data-action="test-signature" data-target="${name}">模拟签名</button><input type="hidden" data-col="${c.id}" id="${name}" name="${name}">`;return `<input data-col="${c.id}" name="${name}" value="${esc(c.defaultValue||'')}" maxlength="${c.maxLength||200}">`}
function renderTestDetail(f){return `<div class="table-wrap"><table class="simple-table preview-table"><thead><tr>${f.columns.map(c=>`<th>${esc(c.name)}</th>`).join('')}<th style="width:64px">操作</th></tr></thead><tbody id="testDetailBody-${f.id}" data-detail-id="${f.id}"><tr>${f.columns.map(c=>`<td>${renderDetailTestInput(c,0)}</td>`).join('')}<td><a class="row-delete" data-action="test-row-delete">删除</a></td></tr></tbody></table></div><button type="button" class="btn small" data-action="test-row-add" data-id="${f.id}" style="margin-top:8px">${icon('plus')}新增一行</button>`}
function validateTestForm(){const form=$('#testForm'),t=currentTemplate();if(!form.checkValidity()){form.reportValidity();return false}for(const f of t.fields.filter(x=>x.required)){if(f.type==='radio'&&!form.querySelector(`input[name="${f.id}"]:checked`))return toast(`${f.name}为必填项。`,'error'),false;if(f.type==='checkbox'&&!form.querySelector(`input[name="${f.id}"]:checked`))return toast(`${f.name}至少选择一项。`,'error'),false;if(f.type==='signature'&&!form.querySelector(`[name="${f.id}"]`)?.value)return toast(`${f.name}为必填项，请完成模拟签名。`,'error'),false;if(f.type==='detail'){const body=form.querySelector(`[data-detail-id="${f.id}"]`),has=[...body.querySelectorAll('input,textarea,select')].some(x=>x.type==='file'?x.files?.length:x.type==='checkbox'||x.type==='radio'?x.checked:Boolean(x.value));if(!has)return toast(`${f.name}为必填项，请至少填写一条明细。`,'error'),false}}return true}

function resolveTemplates(dirId,projectId){
  const active=state.templates.filter(t=>t.dirId===dirId&&t.status==='active');
  const specific=active.filter(t=>t.scope==='specified'&&t.projectIds.includes(projectId));
  const general=active.filter(t=>t.scope==='all'&&!t.excludedIds?.includes(projectId));
  if(multipleAllowed(dirId))return {matches:specific.concat(general)};
  const choices=specific.length?specific:general;
  return choices.length>1?{matches:[],ambiguous:true}:{matches:choices}
}
function matchingTemplates(dirId,projectId){return resolveTemplates(dirId,projectId).matches}
function matchTemplate(dirId,projectId){
  const matches=matchingTemplates(dirId,projectId);
  return matches.length===1?matches[0]:null;
}
function callOptions(){return matchingTemplates(state.callDirId,state.callProjectId)}
function renderCallPicker(){
  const rows=callOptions().map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.number)}</td><td>V${t.version}</td><td>${t.scope==='all'?'全部项目':'指定项目'}</td><td>${btn('选择','choose-call',{id:t.id,small:true})}</td></tr>`).join('');
  return modalShell('选择模板',`<p>${esc(projectById(state.callProjectId).name)} · 本次新增请选择一个模板</p><table class="simple-table"><thead><tr><th>模板名称</th><th>编号</th><th>版本</th><th>适用范围</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table>`,btn('取消','modal-close'),'wide');
}
function renderProjectCall(){
  const d=directory(state.callDirId)||rootOf(state.selectedDir);
  state.callDirId=d.id;
  state.callProjectId=state.callProjectId||'p01';
  const p=projectById(state.callProjectId),matches=callOptions();
  const t=matches.length===1?matches[0]:matches.find(x=>x.id===state.callTemplateId);
  return `<div class="crumb">工程管理<span>›</span>项目端业务调用演示</div><div class="page-head"><h1 class="page-title">项目端模板匹配</h1><div class="page-meta">${btn('返回模板配置','back-main',{icon:'back'})}</div></div><section class="panel" style="max-width:1200px;margin:0 auto;padding:16px"><div class="form-grid"><div class="field"><label>当前业务菜单</label><select class="select" id="callDir">${childrenOf().map(x=>`<option value="${x.id}" ${x.id===d.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><div class="field"><label>当前项目</label><select class="select" id="callProject">${PROJECTS.map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div></div>
  <div style="display:flex;align-items:center;gap:12px;margin-top:16px"><span>${ruleText(d.id)} 当前可用 ${matches.length} 个。</span>${matches.length!==1?btn(t?'重新选择模板':'新增','new-call',{kind:'primary',disabled:!matches.length}):''}</div>
  ${t?`<div class="info" style="margin-top:15px">当前模板：<strong>${esc(t.name)}</strong>　<strong>${esc(t.number)} / V${t.version}</strong>（${t.scope==='specified'?'指定项目':'全部项目'}）。</div><div class="preview-form">${t.fields.map(f=>`<div class="preview-field"><label>${esc(f.name)}${f.required?'<span class="required"> *</span>':''}</label>${renderInputPreview(f)}</div>`).join('')}</div>`:matches.length?'':`<div class="danger-note" style="margin-top:15px">${resolveTemplates(d.id,p.id).ambiguous?"当前项目匹配多个通用模板，请联系企业管理员调整适用范围后再新增。":`当前项目暂无可用的${esc(d.name)}模板，请联系企业管理员完成模板配置并启用后，再进行操作。`}</div>`}
  <div class="history-note">历史记录 R-2026-001 始终调用原关联模板 JLRZ-005 / V5；模板范围变更、停用及新版本均不影响历史业务记录。</div></section>`
}

function showFloatingMenu(anchor,html){document.querySelector('.more-menu')?.remove();const r=anchor.getBoundingClientRect(),menu=document.createElement('div');menu.className='more-menu';menu.innerHTML=html;menu.style.left=Math.min(r.left,window.innerWidth-140)+'px';menu.style.top=Math.min(r.bottom+4,window.innerHeight-170)+'px';document.body.appendChild(menu)}
function showTemplateMore(anchor,id){const t=templateById(id);showFloatingMenu(anchor,`<button data-action="test-open" data-id="${id}">测试导出</button>${canCopyTemplate(id)?`<button data-action="copy-open" data-id="${id}">复制</button>`:''}${t.status==='draft'?`<button class="danger" data-action="delete-open" data-id="${id}">删除</button>`:''}`)}
function showDirectoryMenu(anchor,id){
  const add=dirPath(id).length<3?`<button data-action="dir-add" data-id="${id}">新增目录</button>`:'';
  showFloatingMenu(anchor,`${add}<button data-action="dir-edit" data-id="${id}">编辑目录</button><button class="danger" data-action="dir-delete-open" data-id="${id}">删除目录</button>`)
}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el){if(!e.target.closest('.more-menu'))document.querySelector('.more-menu')?.remove();return}
  const a=el.dataset.action,id=el.dataset.id;
  if(a.startsWith('ref-'))return handleReference(a,id,el);
  if(a!=='more'&&a!=='dir-menu')document.querySelector('.more-menu')?.remove();
  if(a==='dir-select'){selectDirectory(id);render()}
  else if(a==='dir-toggle'){
    const list=$('.catalog-list'),top=list.scrollTop;
    if(state.collapsed.has(id))state.collapsed.delete(id);
    else{
      if(dirPath(state.selectedDir).slice(0,-1).some(d=>d.id===id))selectDirectory(id);
      state.collapsed.add(id);
    }
    render();$('.catalog-list').scrollTop=top;
  }
  else if(a==='dir-menu'){e.stopPropagation();if(!state.authorized)return toast('当前账号无目录维护权限。','error');showDirectoryMenu(el,id)}
  else if(a==='dir-add'){if(!state.authorized)return toast('当前账号无目录维护权限。','error');if(id&&dirPath(id).length>=3)return;openModal('directory',{parentId:id});$('#dirName').focus()}
  else if(a==='dir-edit'){if(!state.authorized)return toast('当前账号无目录维护权限。','error');openModal('directory',{id});$('#dirName').focus()}
  else if(a==='dir-delete-open'){if(!state.authorized)return toast('当前账号无目录维护权限。','error');openModal('dir-delete',{id})}
  else if(a==='dir-save'){if(!state.authorized)return toast('当前账号无目录维护权限。','error');saveDirectory(id||null)}
  else if(a==='dir-delete-confirm'){
    if(!state.authorized||deletionBlock(id))return;
    const parentId=directory(id).parentId;
    state.directories=state.directories.filter(d=>d.id!==id);
    if(state.selectedDir===id)selectDirectory(parentId||childrenOf()[0]?.id);
    closeModal();render();toast('目录已删除。')
  }
  else if(a==='permission-toggle'){state.authorized=!state.authorized;render();toast(state.authorized?'已切换为企业配置管理员。':'已切换为未授权只读账号。','warn')}
  else if(a==='query'){state.keyword=$('#keyword').value.trim();state.statusFilter=$('#statusFilter').value;render()}
  else if(a==='query-reset'){state.keyword='';state.statusFilter='';render()}
  else if(a==='template-add'||a==='method-confirm'){
    if(!state.authorized)return toast('当前账号无新增权限。','error');
    if(!canAddTemplate())return toast('请选择三级目录。','warn');
    if(a==='template-add'){
      openModal('creation-method');$('input[name="creationMethod"]:checked')?.focus()
    }else if($('input[name="creationMethod"]:checked')?.value==='manual'){
      openModal('template');$('#tplName')?.focus()
    }else{
      openModal('reference');$('#refQuery')?.focus()
    }
  }
  else if(a==='template-edit'){if(!state.authorized)return toast('当前账号无编辑权限。','error');openModal('template',{id})}
  else if(a==='template-save')saveTemplate(id||null)
  else if(a==='file-choose'){if(el.dataset.locked)return toast('当前版本内容已锁定。','warn');$('#wordFileInput')?.click()}
  else if(a==='file-remove'){syncTemplateDraft();state.modal.draft.file='';state.modal.draft.fileChanged=true;renderModal()}
  else if(a==='file-change-cancel'){const ret=state.modal.returnModal;state.modal=ret;renderModal()}
  else if(a==='file-change-confirm'){const m=state.modal,ret=m.returnModal;ret.draft.file=m.file;ret.draft.fileChanged=true;state.modal=ret;renderModal()}
  else if(a==='template-exclude'&&state.authorized)openProjectPicker('template',false,true)
  else if(a==='excluded-view'&&state.authorized)openProjectPicker(id,true,true)
  else if(a==='template-projects')openProjectPicker('template')
  else if(a==='projects-view'){if(!state.authorized)return toast('当前账号无查看配置范围权限。','error');openProjectPicker(id,true)}
  else if(a==='project-query'){const p=state.projectPicker;p.province=$('#projectProvince').value;p.type=$('#projectType').value;p.name=$('#projectName').value.trim();p.page=1;renderModal()}
  else if(a==='project-reset'){Object.assign(state.projectPicker,{province:'',type:'',name:'',onlySelected:false,page:1});renderModal()}
  else if(a==='project-select-all'){projectFiltered(true).forEach(x=>state.projectPicker.selected.add(x.id));state.projectPicker.onlySelected?renderModal():syncProjectSelectionUi()}
  else if(a==='project-clear'){state.projectPicker.selected.clear();state.projectPicker.onlySelected?renderModal():syncProjectSelectionUi()}
  else if(a==='project-page-toggle'){const p=state.projectPicker,rows=projectFiltered().slice((p.page-1)*p.pageSize,p.page*p.pageSize),all=rows.length&&rows.every(x=>p.selected.has(x.id));rows.forEach(x=>all?p.selected.delete(x.id):p.selected.add(x.id));syncProjectSelectionUi()}
  else if(a==='project-toggle'){id&&(el.checked?state.projectPicker.selected.add(id):state.projectPicker.selected.delete(id));state.projectPicker.onlySelected&&!el.checked?renderModal():syncProjectSelectionUi()}
  else if(a==='project-page'){state.projectPicker.page=Number(el.dataset.page);renderModal()}
  else if(a==='project-confirm')closeProjectPicker(true)
  else if(a==='project-cancel')closeProjectPicker(false)
  else if(a==='project-close'){state.projectPicker=null;closeModal()}
  else if(a==='task-open'){
    if(!state.authorized)return toast('当前账号无任务模板操作权限。','error');
    const t=templateById(id);
    if(el.dataset.preview==='1'||t.status!=='draft')return openFormPreview(t);
    state.activeTemplateId=id;state.taskPreview=false;state.selectedFieldId=null;state.view='task';render()
  }
  else if(a==='word-open'){if(!state.authorized)return toast('当前账号无Word模板操作权限。','error');state.activeTemplateId=id;state.wordPreview=el.dataset.preview==='1'||templateById(id).status!=='draft';state.wordSearch='';state.view='word';render()}
  else if(a==='more')showTemplateMore(el,id)
  else if(a==='test-open'){const t=templateById(id);if(!t.taskConfigured||!t.wordConfigured)return openModal('validation',{id,errors:['成功测试导出需要有效任务模板与有效Word配置']});state.activeTemplateId=id;state.view='test';render()}
  else if(a==='copy-open'&&canCopyTemplate(id))openModal('confirm',{action:'copy',id})
  else if(a==='delete-open')openModal('confirm',{action:'delete',id})
  else if(a==='template-stop')openModal('confirm',{action:'stop',id})
  else if(a==='template-enable')attemptEnable(id)
  else if(a==='stop-confirm'){const t=templateById(id);t.status='stopped';closeModal();render();toast('模板已停用，历史业务记录不受影响。')}
  else if(a==='delete-confirm'){state.templates=state.templates.filter(x=>x.id!==id);closeModal();render();toast('未启用模板已删除；编号与版本未回收。')}
  else if(a==='copy-confirm')copyTemplate(id)
  else if(a==='conflict-confirm')applyConflict()
  else if(a==='modal-close')closeModal()
  else if(a==='modal-backdrop'&&e.target===el)closeModal()
  else if(a==='back-main'){if(state.view==='task'&&!state.taskPreview)saveCurrentProperties();state.view='main';state.activeTemplateId=null;render()}
  else if(a==='field-add')addField(el.dataset.type)
  else if(a==='field-select'){if(e.target.closest('[data-action="field-delete"]'))return;if(!state.taskPreview)saveCurrentProperties();state.selectedFieldId=id;render()}
  else if(a==='field-delete'){e.stopPropagation();deleteField(id)}
  else if(a==='detail-col-add')mutateDetailColumn('add',0)
  else if(a==='detail-col-delete')mutateDetailColumn('delete',Number(el.dataset.index))
  else if(a==='detail-col-up')mutateDetailColumn('up',Number(el.dataset.index))
  else if(a==='detail-col-down')mutateDetailColumn('down',Number(el.dataset.index))
  else if(a==='copy-placeholder'){copyText(el.dataset.token).then(()=>toast(`已复制 ${el.dataset.token}`)).catch(()=>toast(`请手动复制占位符：${el.dataset.token}`,'warn'))}
  else if(a==='task-save')saveTask()
  else if(a==='task-preview'){if(saveCurrentProperties())openFormPreview(currentTemplate())}
  else if(a==='word-preview'){state.wordPreview=true;render()}
  else if(a==='word-save')saveWord()
  else if(a==='detail-expand'){state.expandedDetail=state.expandedDetail===id?null:id;render()}
  else if(a==='test-export'){if(!validateTestForm())return;toast('校验通过：已模拟生成Word文件。真实文件生成接口待接入。')}
  else if(a==='test-signature'){const input=document.getElementById(el.dataset.target),label=document.getElementById(`signatureLabel-${el.dataset.target}`);if(input){input.value='signed';if(label)label.textContent='已完成模拟签名';toast('签名组件状态已模拟。')}}
  else if(a==='test-row-add'){const f=currentTemplate().fields.find(x=>x.id===id),body=$(`#testDetailBody-${id}`),key=`${currentTemplate().id}:${id}`;state.testRowSeq=state.testRowSeq||{};state.testRowSeq[key]=(state.testRowSeq[key]||0)+1;const row=state.testRowSeq[key],tr=document.createElement('tr');tr.innerHTML=f.columns.map(c=>`<td>${renderDetailTestInput(c,row)}</td>`).join('')+'<td><a class="row-delete" data-action="test-row-delete">删除</a></td>';body.appendChild(tr);enhanceInteractive()}
  else if(a==='test-row-delete'){const body=el.closest('tbody'),rows=$$('tr',body);if(rows.length===1)return toast('明细表格至少保留一行演示数据。','warn');el.closest('tr').remove()}
  else if(a==='project-demo'){state.callDirId=rootOf(state.selectedDir).id;state.callTemplateId=null;state.view='project-demo';render()}
  else if(a==='new-call'&&callOptions().length>1)openModal('call-picker')
  else if(a==='choose-call'&&state.modal?.type==='call-picker'&&callOptions().some(t=>t.id===id)){
    state.callTemplateId=id;closeModal();render()
  }
});

document.addEventListener('change',e=>{
  if(e.target.id==='wordFileInput'&&e.target.files[0]){syncTemplateDraft();const file=e.target.files[0],m=state.modal;if(m.draft.file)openModal('file-confirm',{file:file.name,returnModal:m});else{m.draft.file=file.name;m.draft.fileChanged=true;renderModal()}}
  else if(e.target.name==='tplScope'){syncTemplateDraft();state.modal.draft.scope=e.target.value;renderModal()}
  else if(e.target.id==='onlySelected'){state.projectPicker.onlySelected=e.target.checked;state.projectPicker.page=1;renderModal()}
  else if(e.target.id==='wordSearch'){state.wordSearch=e.target.value.trim();render()}
  else if(e.target.id==='callDir'){state.callDirId=e.target.value;state.callTemplateId=null;render()}
  else if(e.target.id==='callProject'){state.callProjectId=e.target.value;state.callTemplateId=null;render()}
  else if(e.target.classList.contains('detail-col-type')){const t=currentTemplate(),f=t.fields.find(x=>x.id===state.selectedFieldId);if(f&&saveDetailColumnsFromDom(f)){t.taskConfigured=false;render()}}
});

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='refQuery')handleReference('ref-search')})
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('a[data-action]')){e.preventDefault();e.target.click();return}if(e.key==='Enter'&&e.target.id==='keyword'){state.keyword=e.target.value.trim();state.statusFilter=$('#statusFilter').value;render()}if(e.key==='Enter'&&e.target.id==='wordSearch'){state.wordSearch=e.target.value.trim();render()}})
document.addEventListener('dragstart',e=>{const block=e.target.closest('.field-block');if(block)state.dragFieldId=block.dataset.id})
document.addEventListener('dragover',e=>{if(e.target.closest('.field-block'))e.preventDefault()})
document.addEventListener('drop',e=>{const target=e.target.closest('.field-block');if(!target||!state.dragFieldId||target.dataset.id===state.dragFieldId)return;e.preventDefault();const t=currentTemplate(),from=t.fields.findIndex(x=>x.id===state.dragFieldId),to=t.fields.findIndex(x=>x.id===target.dataset.id),[item]=t.fields.splice(from,1);t.fields.splice(to,0,item);t.taskConfigured=false;state.dragFieldId=null;render();toast('字段顺序已调整，请重新保存任务模板。','warn')})

render();
