'use strict';
const Output=(()=>{
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function filename(p,period,used){
    const base=(p.dept.trim()||p.name).replace(/[<>:"/\\|?*\x00-\x1f]/g,'_')+'_'+period;
    let name=base+'.docx',i=1;
    while(used.has(name.toLowerCase()))name=base+'_'+(++i)+'.docx';
    used.add(name.toLowerCase());return name;
  }
  function download(data,name){
    const url=URL.createObjectURL(data),el=document.createElement('a');
    el.href=url;el.download=name;document.body.append(el);el.click();el.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function guard(items,batch){
    if(!checkBatch(batch))throw Error('统计数据已更新，请重新查询');
    if(!Demo.download||!Demo.view||!items.every(canExport))throw Error('项目权限已变化，请重新查询');
  }
  async function start(format){
    closeMenus();
    if(app.busy||app.loading)return;
    const q={...app.input},batch=app.batch,excel=format==='excel';
    const error=validation(q,batch);
    if(!Demo.view||!Demo.download)return toast('暂无导出权限');
    if(error)return toast(error);
    if(!checkBatch(batch))return toast('统计数据已更新，请重新查询');
    const sort=app.sort,dir=app.dir;
    const items=excel?projects.filter(p=>canExport(p)&&matches(p,q)):pageRows().filter(r=>app.checked.has(r.p.id)).map(r=>r.p);
    if(!items.length)return toast(excel?'暂无可导出的项目':'请选择需要导出的项目');
    if(!items.every(canExport))return toast('项目权限已变化，请重新查询');
    if(!excel&&Demo.blockConflict&&items.some(p=>!matches(p,q)))return toast('勾选项目与当前筛选条件不一致，请重新查询');
    const job=Object.freeze({
      excel,sort,dir,q:Object.freeze(q),batch:Object.freeze({...batch}),
      ids:Object.freeze(items.map(p=>p.id))
    });
    return generate(job);
  }
  async function generate(job){
    if(app.busy)return;
    const {excel,sort,dir,q,batch,ids}=job;
    const items=ids.map(id=>projects.find(p=>p.id===id));
    if(!items.every(p=>p&&canExport(p)))return toast('项目权限已变化，请重新查询');
    if(!checkBatch(batch))return toast('统计数据已更新，请重新查询');
    $('#toast').hidden=true;
    const period=(q.a+'-'+q.b).replace(/(\d{4})-(\d\d)-(\d\d)/g,'$1$2$3');
    const multi=!excel&&items.length>1;
    app.busy=true;app.jobs++;
    app.progress=multi?`正在生成 ${items.length} 个项目的 Word 报告，请稍候`:'正在导出，请稍候';
    $('#formats').classList.add('busy');toolbar();
    let id;
    try{
      await delay(Demo.delay);
      guard(items,batch);
      let blob,name;
      if(excel){
        const rows=sorted(items.map(p=>Stats.compute(p,q,batch)),sort,dir);
        blob=await Office.excel(rows);
        name='项目系统使用情况汇总表_'+period+'.xlsx';
      }else{
        const zip=new JSZip(),used=new Set();
        for(const p of items){
          id=p.id;guard(items,batch);
          if(multi&&Demo.zipFail&&p===items[1]){
            Demo.zipFail=false;Demo.errors.push({id,reason:'模拟报告生成失败'});
            if(Demo.atomicZip)throw Error('批量生成失败');
            zip.file('未生成项目.txt',p.name+' 生成失败');continue;
          }
          name=filename(p,period,used);
          const doc=await Office.word(Stats.compute(p,q,batch,true));
          if(multi)zip.file(name,doc);
          else blob=new Blob([doc],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
        }
        if(multi){name='项目系统使用情况报告_'+period+'.zip';blob=await zip.generateAsync({type:'blob'})}
      }
      if(Demo.revoke){Demo.revoke=false;Demo.download=false}
      guard(items,batch);
      download(blob,name);
      if(!Demo.keepChecked)clearChecked();
    }catch(e){
      Demo.errors.push({id,reason:e.message});
      if(e.message.includes('重新查询'))toast(e.message);
      else{
        const scope=multi?`原 ${ids.length} 个项目`:excel?'原汇总表':'原项目';
        toast(`${multi?'批量生成':'生成'}失败，重试将使用${scope}（${q.a} 至 ${q.b}）`,()=>generate(job));
      }
    }finally{
      app.busy=false;$('#formats').classList.remove('busy');toolbar();
      if(!Demo.view)deny();
      else if(app.results.some(r=>!canView(r.p)))accessChanged();
    }
  }
  function bind(){
    $('#export').onclick=()=>{if(Demo.download&&!app.busy)toggleMenu($('#formats'))};
    $('#formats').onclick=e=>{if(e.target.dataset.format)start(e.target.dataset.format)};
  }
  return {bind,start,filename};
})();
