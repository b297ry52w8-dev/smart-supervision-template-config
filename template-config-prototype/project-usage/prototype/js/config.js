'use strict';
// 工程状态按下拉显示顺序定义，项目数据和查询默认值复用同一份枚举。
const ProjectStatus=Object.freeze({
  construction:'施工中',handedOver:'已交工',completed:'已竣工',terminated:'终止',paused:'暂停'
});
// 所有时间均为北京时间。日期运算只处理公历日序，不依赖浏览器所在时区。
const Demo = {
  now: '2026-12-18 10:00:00', launch: '2026-01-01',
  state: ProjectStatus.construction, size: 20, sizes: [10,20,50,100],
  keepChecked: true, blockConflict: true, atomicZip: true, retainBatch: true,
  view: true, download: true, denied: new Set(), exportDenied: new Set(),
  delay: 600, scenario: new URLSearchParams(location.search).get('demo') || '00',
  errors: []
};
const Day = (() => {
  const pad = x => String(x).padStart(2,'0');
  const date = d => new Date(d+'T00:00:00Z');
  const iso = d => d.toISOString().slice(0,10);
  const shift = (d,n) => iso(new Date(+date(d)+86400000*n));
  const monday = d => shift(d,-((date(d).getUTCDay()+6)%7));
  const valid = d => /^\d{4}-\d\d-\d\d$/.test(d) && d>='0001-01-01' && Number.isFinite(+date(d)) && iso(date(d))===d;
  const span = (a,b) => Math.round((date(b)-date(a))/86400000)+1;
  const list = (a,b) => Array.from({length:span(a,b)},(_,i)=>shift(a,i));
  const month = (s,n=0) => {
    const d=date(s.slice(0,7)+'-01');
    d.setUTCMonth(d.getUTCMonth()+n);
    return iso(d).slice(0,7);
  };
  const end = m => shift(month(m,1)+'-01',-1);
  const week = d => [monday(d),shift(monday(d),6)];
  const isWeek = (a,b) => valid(a)&&valid(b)&&monday(a)===a&&shift(a,6)===b;
  const last = d => week(shift(d,-7));
  const latest = d => week(shift(d,-6));
  const title = m => m.replace('-','年')+'月';
  return {pad,shift,valid,span,list,month,end,week,isWeek,last,latest,title};
})();
switch(Demo.scenario){
  case '16': Demo.now='2026-12-14 06:30:00'; break;
  case 'monday': Demo.now='2026-12-14 07:06:00'; break;
  case '17': Demo.download=false; break;
  case 'denied': Demo.view=false; break;
  case '18': Demo.delay=4500; break;
  case 'failed': Demo.failed=true; break;
  case 'noBatch': Demo.noBatch=true; break;
  case 'retry': Demo.loadFail=true; break;
  case 'zipFail': Demo.zipFail=true; break;
  case 'revoke': Demo.revoke=true; break;
  case 'stale': Demo.retainBatch=false;break;
}
function published(){
  if(Demo.noBatch) return null;
  const today=Demo.now.slice(0,10);
  const time=today==='2026-12-14'?'07:05:00':'07:03:25';
  const day=Demo.failed || Demo.now.slice(11)<time ? Day.shift(today,-1) : today;
  return {id:day, updated:day+' '+(day==='2026-12-14'?'07:05:00':'07:03:25'), cutoff:Day.shift(day,-1), snapshot:day+' 07:00:00'};
}
const canView = p => Demo.view && !Demo.denied.has(p.id);
const canExport = p => canView(p) && Demo.download && !Demo.exportDenied.has(p.id);
// 模拟授权服务主动通知。刷新界面和下载前的权限检查分别执行。
function watchAccess(notify){
  class AccessSet extends Set {
    add(id){const changed=!this.has(id);super.add(id);if(changed)notify();return this}
    delete(id){const changed=super.delete(id);if(changed)notify();return changed}
    clear(){if(this.size){super.clear();notify()}}
  }
  for(const key of ['denied','exportDenied','view','download']){
    const normalize=v=>{
      if(key==='view'||key==='download')return Boolean(v);
      const set=new AccessSet();
      for(const id of v)Set.prototype.add.call(set,id);
      return set;
    };
    let value=normalize(Demo[key]);
    Object.defineProperty(Demo,key,{
      get:()=>value,
      set(v){if(v!==value){value=normalize(v);notify()}}
    });
  }
}
const compareName = new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true}).compare;
const fmt = x => x==null ? '-' : typeof x==='number' && !Number.isInteger(x) ? x.toFixed(2) : String(x);
const percent = x => x==null ? '-' : (Math.round((x*10000)+1e-9)/100).toFixed(2)+'%';
const compareValue = (a,b,dir) => a==null ? (b==null?0:1) : b==null?-1:dir*(a-b);
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
