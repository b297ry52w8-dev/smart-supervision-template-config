const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const slots = {app:{innerHTML:''}, 'modal-root':{innerHTML:''}, 'toast-root':{innerHTML:''}};
const document = {
  getElementById(id){ return slots[id] || (slots[id] = {innerHTML:''}); },
  querySelector(){ return null; },
  querySelectorAll(){ return []; },
  addEventListener(type,fn){if(type==='click')clickHandlers.push(fn)},
  createElement(){ return {className:'',innerHTML:'',style:{},appendChild(){}}; },
  body:{appendChild(){}}
};
const clickHandlers=[];
const context = vm.createContext({
  console, document, window:{innerWidth:1920,innerHeight:1080}, navigator:{},
  setTimeout(){ return 0; }, clearTimeout(){}, Date, Math, Set
});
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8') +
  '\n;globalThis.__test={state,COMPONENTS,makePrefix,renderMain,renderTaskDesigner,renderWordConfig,renderTestExport,renderProjectCall,validateForEnable,getScopeConflicts,applyConflict,copyTemplate,deleteField,matchTemplate};';
vm.runInContext(source, context, {filename:'app.js'});

const t = context.__test;
function assert(value, message){ if(!value) throw new Error(message); }

assert(slots.app.innerHTML.includes('模板配置'), '主页面未渲染');
for(const dir of t.state.directories){
  t.state.selectedDir=dir.id;
  assert(t.renderMain().includes('data-action="template-add"')===Boolean(t.state.directories.find(x=>x.id===dir.parentId)?.parentId),'仅三级目录显示新增按钮');
}
t.state.selectedDir='d1';
assert(slots.app.innerHTML.includes('JLRZ-006'), '演示编号缺失');
assert(!slots.app.innerHTML.includes('任务模板状态'), '不得出现独立任务模板状态列');
assert(!slots.app.innerHTML.includes('Word模板状态'), '不得出现独立Word模板状态列');
assert((slots.app.innerHTML.match(/<th>/g) || []).length === 13 && slots.app.innerHTML.includes('剔除项目'), '主表需包含剔除项目');
assert(t.COMPONENTS.length === 13, '任务模板组件必须严格为13种');
assert(!t.COMPONENTS.some(x => ['人员选择','项目选择','分组标题','说明信息'].includes(x[1])), '出现PRD未确认组件');
assert(t.makePrefix('监理日志') === 'JLRZ', '目录拼音首字母前缀错误');
t.state.authorized = false;
assert(!t.renderMain().includes('data-action="dir-menu"'), '未授权账号不应显示目录维护操作');
t.state.authorized = true;
t.state.activeTemplateId = 't3';
assert(t.renderTaskDesigner().includes('组件库（13种）'), '任务模板配置页渲染失败');
assert(t.renderWordConfig().includes('word-grid'), 'Word左右两栏配置页渲染失败');
assert(t.renderTestExport().includes('导出测试Word'), '测试导出页渲染失败');
assert(t.renderProjectCall().includes('项目端模板匹配'), '项目端调用页渲染失败');

const draft = t.state.templates.find(x => x.id === 't3');
const conflicts = t.getScopeConflicts(draft, draft.scope, draft.projectIds);
assert(conflicts.length === 2, '指定项目冲突检测错误');
t.state.modal = {type:'enable-conflict', id:'t3', conflicts, mode:'enable'};
t.applyConflict();
const old=t.state.templates.find(x=>x.id==='t5');
assert(old.status==='active'&&draft.status==='draft'&&old.projectIds.length===2,'冲突不得自动迁移');
old.status='stopped';
assert(!t.matchTemplate('d1','p01')&&t.matchTemplate('d1','p02').id==='t6','指定模板停用后需要检查剔除名单');
t.state.modal.conflicts=[];
t.applyConflict();
assert(t.state.templates.find(x => x.id === 't3').status === 'active', '目标模板应启用');

const initialCount=t.state.templates.length;
t.state.selectedDir='d4';
t.copyTemplate('t6');
assert(t.state.templates.length===initialCount,'二级目录不可复制');
t.state.selectedDir='general';
t.copyTemplate('t6');
const copied = t.state.templates.find(x => x.number === 'JLRZ-008');
assert(copied && copied.version === 8 && copied.status === 'draft', '复制编号、版本或状态不正确');
assert(new Set(t.state.templates.filter(x => x.dirId === 'd1').map(x => x.version)).size === t.state.templates.filter(x => x.dirId === 'd1').length, '同目录版本号不得重复');

t.state.activeTemplateId = copied.id;
const refId = copied.fields.find(x => x.wordRefs).id;
t.deleteField(refId);
assert(copied.wordConfigured === false, '删除Word引用字段后应恢复未配置');
assert(copied.taskConfigured === false, '任务字段变更后任务模板应立即恢复未配置');
const detail = copied.fields.find(x => x.type === 'detail');
const detailToken = detail.columns[0].id;
copied.wordConfigured = true;
copied.wordHtml = `<p>\${${detailToken}}</p>`;
t.deleteField(detail.id);
assert(copied.wordConfigured === false && copied.wordUnknown.includes(`\${${detailToken}}`), '删除明细父字段应识别列占位符失效');
const badSelect = copied.fields.find(x => x.type === 'select');
if (badSelect) badSelect.options = [];
copied.taskConfigured = true;
assert(t.validateForEnable(copied).some(x => x.includes('至少需要一个选项')), '启用时必须动态复核任务字段有效性');

const invalid = t.state.templates.find(x => x.id === 't2');
assert(t.validateForEnable(invalid).length >= 2, '启用前应校验任务与Word配置');
const generalConflicts = t.getScopeConflicts(invalid, 'all', []);
assert(generalConflicts.length > 1 && generalConflicts[0].template.id === 't6', '通用模板冲突检测错误');
t.state.modal = {type:'enable-conflict', id:'t2', conflicts:generalConflicts, mode:'enable'};
t.applyConflict();
assert(t.state.templates.find(x => x.id === 't6').status === 'active', '通用模板冲突不自动停用');
assert(t.state.templates.find(x => x.id === 't3').status === 'active', '通用模板替换不应影响指定项目模板');

assert(t.matchTemplate('d1','p01')?.id === 't3', '指定项目模板应优先匹配');
assert(t.matchTemplate('d2','p01') === null, '无模板目录应返回空匹配');

const picker = t.state.projectPicker = {
  selected:new Set(['p01']), province:'河南省', type:'市政工程', name:'南阳', page:1, pageSize:6
};
const results = () => vm.runInContext('projectFiltered()', context);
const modal = () => vm.runInContext('renderProjectsModal()', context);
assert(results().length === 1 && results()[0].id === 'p13', '省份、工程类型和名称应同时生效');
assert(modal().includes('所属省份') && modal().includes('<td>河南省</td>'), '省份列缺失');
picker.selected.add('p13');
Object.assign(picker,{province:'湖北省',type:'',name:'',page:2});
assert(results().length > picker.pageSize && modal().includes('p07'), '省份筛选应支持翻页');
picker.onlySelected = true;
assert(results().length === 1 && picker.selected.size === 2, '跨省筛选应保留已选项目');
Object.assign(picker,{province:'',onlySelected:false,readonly:true});
assert(results().length === 2 && !modal().includes('data-action="project-toggle"'), '只读应仅展示适用项目');
picker.province = '陕西省';
assert(results().length === 0, '只读筛选不能超出当前范围');

const roots=vm.runInContext('childrenOf()',context);
assert(roots.map(d=>d.name).join(',')==='监理日志,监理日记,监理通知单,监理联系单,旁站记录','固定类型顺序');
for(const root of roots){
  t.state.selectedDir=root.id;
  const main=t.renderMain();
  assert(!main.split('class="catalog-list"')[0].includes('dir-menu') && main.includes('data-action="dir-add" data-id="'+root.id+'"'),'固定类型只允许新增下级目录');
  assert(main.includes('铁路工程')===(root.id==='d1'),'类型切换应隔离目录与模板');
  assert(t.state.counters[root.id] && vm.runInContext('deletionBlock(state.selectedDir)',context),'固定类型应有编号计数且不可删除');
}
function createFolder(parentId,name){
  t.state.modal={type:'directory',parentId};
  document.querySelector=selector=>({value:selector==='#dirName'?name:'1'});
  vm.runInContext('saveDirectory()',context);
  document.querySelector=()=>null;
  return t.state.selectedDir
}
const secondary=createFolder('notice','房建工程');
const tertiary=createFolder(secondary,'湖北区域');
assert(t.renderMain().includes('湖北区域') && t.renderMain().includes('（0）'),'三级目录可新增且显示数量');
const before=t.state.directories.length;
createFolder(tertiary,'第四级');
assert(t.state.directories.length===before,'不能超过三级');
t.state.selectedDir='d1';
const matches=vm.runInContext('matchingTemplates',context);
assert(matches('d1','p01').length===1 && matches('d1','p01')[0].scope==='specified','日志只使用指定模板');
assert(matches('d1','p14')[0].scope==='all','日志未指定时使用通用模板');
const diary=t.state.directories.find(d=>d.name==='监理日记');
const station=t.state.templates.filter(x=>x.dirId==='d3');
assert(matches(diary.id,'p01').length===0,'空目录不应返回其他目录的模板');
t.state.templates.push(...station.map(x=>({...x,dirId:diary.id,id:'diary-'+x.id})));
for(const id of ['d3',diary.id]){
  const options=matches(id,'p01');
  assert(options.length===4 && matches(id,'p02').length===2,'多模板应包含所有适用版本');
  assert(!t.matchTemplate(id,'p01'),'多个模板时不得自动选择');
  for(const x of options){
    assert(t.getScopeConflicts(x,'all',[]).length===0 && t.getScopeConflicts(x,'specified',['p01']).length===0,'多模板范围重叠不应触发替换');
  }
  options.slice(1).forEach(x=>x.status='stopped');
  assert(t.matchTemplate(id,'p01')===options[0],'只剩一个生效模板时应直接使用');
}
const run=code=>vm.runInContext(code,context);
assert(run("state.templates.filter(x=>!x.id.startsWith('diary')).every(x=>dirPath(x.folderId).length===3)"),'模板只能归属三级目录');
assert(run("!sourceTemplates('d5','d6').length"),'二级目录不可引用');
assert(run("sourceTemplates('d6','d5').every(x=>x.folderId!=='d6')"),'上级汇总应排除目标目录直属模板');
assert(run("sourceTemplates('general','d5').some(x=>x.id==='t5')"),'来源目录应包含下级模板');
assert(run("!sourceTemplates('d6','d9').length"),'不允许跨业务类型引用');
const municipal=run("templateById('t7')"), snapshot=JSON.stringify(municipal);
t.state.selectedDir='d6';
function clickAction(action,id){
  const target={dataset:{action,id},closest:()=>target};
  clickHandlers.forEach(fn=>fn({target}));
  return slots['modal-root'].innerHTML
}
slots['modal-root'].querySelectorAll=()=>[];
const chooser=clickAction('template-add');
assert(chooser.includes('自主新增')&&chooser.includes('引用模板')&&!chooser.includes('tplName')&&!chooser.includes('refQuery'),'新增应先选择方式');
assert(chooser.match(/type="radio" name="creationMethod"/g)?.length===2&&chooser.includes('value="manual" checked')&&chooser.includes('method-confirm'),'两种方式单选，默认自主新增');
document.querySelector=()=>({value:'manual',focus(){},remove(){}});
assert(clickAction('method-confirm').includes('id="tplName"'),'自主新增应进入表单');
document.querySelector=()=>null;
clickAction('modal-close');
assert(clickAction('template-edit','t7').includes('编辑模板'),'编辑应直接进入表单');
clickAction('modal-close');
clickAction('template-add');
document.querySelector=()=>({value:'reference',focus(){},remove(){}});
assert(clickAction('method-confirm').includes('id="refQuery"'),'引用模板应进入来源列表');
document.querySelector=()=>null;
t.state.modal={type:'reference',ref:{source:'d11',selected:new Set(['t7'])}};
run("handleReference('ref-submit')");
const imported=t.state.templates.find(x=>x.referenceSourceId==='t7');
assert(imported?.folderId==='d6' && imported.status==='draft' && !imported.wasEnabled && !imported.enabledAt,'引用应生成未启用副本');
assert(imported.file===municipal.file && imported.remark===municipal.remark && imported.projectIds.join()===municipal.projectIds.join(),'附件、备注及范围应继承');
imported.fields[0].name='铁路工程记录编号';
t.state.modal={type:'template',id:imported.id,draft:{...imported,name:'监理日志（铁路引用版）',projectIds:['p03']}};
run('saveTemplate(state.modal.id)');
assert(imported.name==='监理日志（铁路引用版）' && !t.validateForEnable(imported).length,'编辑后应可通过启用校验');
t.state.modal={type:'enable-conflict',id:imported.id,mode:'enable',conflicts:t.getScopeConflicts(imported,imported.scope,imported.projectIds)};
t.applyConflict();
assert(t.matchTemplate('d1','p03')===imported && JSON.stringify(municipal)===snapshot,'启用副本应生效且不改变来源模板');
const original=run("templateById('t6')");
for(const reference of [true,false]){
  const clone=run("duplicateTemplate(templateById('t6'),'d6',"+reference+")");
  assert(clone.excludedIds.join()===original.excludedIds.join(),'复制和引用均继承剔除名单');
  clone.excludedIds.length=0;
  assert(original.excludedIds.length===2,'副本独立修改');
}
for(const dirId of ['d1','notice','contact','d2','d3']){
  const many=['d2','d3'].includes(dirId);
  const x={...draft,id:'x',dirId,scope:'all',excludedIds:['p01']};
  const y={...x,id:'y',excludedIds:run("PROJECTS.slice(1).map(p=>p.id)")};
  t.state.templates=[x,y];
  assert(!t.getScopeConflicts(x).length && matches(dirId,'p01')[0]===y,'互补范围应允许');
  assert(matches(dirId,'future').length===(many?2:0),'未来项目多重匹配');
  y.excludedIds=[];
  assert(Boolean(t.getScopeConflicts(x).length)===!many,'重叠校验');
  y.scope='specified';y.projectIds=['p02'];
  assert(!t.getScopeConflicts(x).length && matches(dirId,'p02')[0]===y,'指定优先');
  x.excludedIds=run("PROJECTS.map(p=>p.id)");
  assert(t.validateForEnable(x).some(msg=>msg.includes('剔除后')),'空范围禁止启用');
}
console.log('smoke: ok');
