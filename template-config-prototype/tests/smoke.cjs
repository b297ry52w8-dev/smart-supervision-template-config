const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const slots = {app:{innerHTML:''}, 'modal-root':{innerHTML:''}, 'toast-root':{innerHTML:''}};
const document = {
  getElementById(id){ return slots[id] || (slots[id] = {innerHTML:''}); },
  querySelector(){ return null; },
  querySelectorAll(){ return []; },
  addEventListener(){},
  createElement(){ return {className:'',innerHTML:'',style:{},appendChild(){}}; },
  body:{appendChild(){}}
};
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
assert(slots.app.innerHTML.includes('JLRZ-006'), '演示编号缺失');
assert(!slots.app.innerHTML.includes('任务模板状态'), '不得出现独立任务模板状态列');
assert(!slots.app.innerHTML.includes('Word模板状态'), '不得出现独立Word模板状态列');
assert((slots.app.innerHTML.match(/<th>/g) || []).length === 11, '主表必须严格为11列');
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
assert(t.state.templates.find(x => x.id === 't5').status === 'stopped', '旧指定模板无项目后应自动停用');
assert(t.state.templates.find(x => x.id === 't3').status === 'active', '目标模板应启用');

t.copyTemplate('t6');
const copied = t.state.templates.find(x => x.number === 'JLRZ-007');
assert(copied && copied.version === 7 && copied.status === 'draft', '复制编号、版本或状态不正确');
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
assert(generalConflicts.length === 1 && generalConflicts[0].template.id === 't6', '通用模板冲突检测错误');
t.state.modal = {type:'enable-conflict', id:'t2', conflicts:generalConflicts, mode:'enable'};
t.applyConflict();
assert(t.state.templates.find(x => x.id === 't6').status === 'stopped', '新通用模板启用后旧通用模板应停用');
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

const form = vm.runInContext('renderDirectoryModal({})', context);
assert(form.includes('<select class="select" id="dirName"') && !form.includes('关联菜单'), '目录名称应为下拉且无关联菜单');
const options = [...form.matchAll(/<option value="([^"]+)"([^>]*)>/g)];
assert(options.map(x=>x[1]).join(',')==='监理日记,监理日志,旁站记录','枚举顺序错误');
assert(options.map(x=>x[2].includes('disabled')).join(',')==='false,true,true','已用名称应禁选');
const edit = vm.runInContext("renderDirectoryModal({id:'d1'})", context);
assert(/value="监理日志"\s+selected/.test(edit),'编辑应回显目录名称');
document.querySelector = selector=>({value:selector==='#dirName'?'监理日记':'3'});
vm.runInContext('saveDirectory()',context);
assert(t.state.directories.at(-1).name==='监理日记' && t.renderProjectCall().includes('监理日记'),'新增目录应可用于项目端');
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
console.log('smoke: ok');
