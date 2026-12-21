'use strict';
async function boot(){
  watchAccess(accessChanged);
  bindSummary();bindTabs();Output.bind();
  sidebar();
  if(!Demo.view)return deny();
  bindFilters();activate(null);
  const s=Demo.scenario;
  // 演示入口也只提供一个周内日期，起止日统一推算。
  const presets={'13':'2026-12-02','14':'2026-11-25','19':'2026-01-01',history:'2025-12-24'};
  const date=Object.hasOwn(presets,s)&&presets[s];
  if(date){[app.input.a,app.input.b]=Day.week(date);fields()}
  await runQuery();
  if(s==='tabs'&&app.results.length){
    const sample=app.results.slice(0,7);
    for(const {p} of sample)app.tabs.set(p.id,{p});
    activate(sample.at(-1).p.id);
  }
  if(s==='stale')Demo.now='2026-12-19 08:00:00';
  const n=Number(s);
  if((n>=1&&n<=10)||date){
    openProject(projects[0]);
    showModule(app.tabs.get(projects[0].id),n===13?8:n>=1&&n<=10?n-1:0);
  }
  if(n===11)$('#grid').scrollLeft=$('#grid').scrollWidth;
  if(n===12||n===18||s==='zipFail'){
    $('[data-check]').click();
    if(n===12)$('#export').click();
    else{$$('[data-check]')[1].click();if(n===18)Output.start('word')}
  }
  if(n===15){
    for(const el of $$('[data-check]').slice(0,2))el.click();
    [app.input.a,app.input.b]=Day.week('2026-12-02');fields();
  }
  if([20,21,22].includes(n)){
    if(n!==20){
      [app.input.a,app.input.b]=Day.week(n===21?'2026-11-30':'2025-12-31');fields();
    }
    openCalendar();
    if(n!==20){cursor=Day.month(app.input.a);drawCalendar()}
  }
}
boot();
