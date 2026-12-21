'use strict';
const Stats=(()=>{
  const columns=UsageModules.flatMap(m=>m.fields);
  const daily=['应填人数 实填人数 未填人数 人员覆盖率 提交总篇数','应填标段数 实填标段数 未填标段数 标段覆盖率 上传总份数 使用人数','',
    '巡视数量 使用人数 正常记录 存在问题 问题发现率 已闭环 未闭环 问题闭环率','验收记录数量 使用人数 人均验收数量',
    '检验数量 使用人数 完整数量 不完整数量 试验数据完整率','发起数量 使用人数 已闭环 未闭环 整改闭环率','联系单数量 使用人数','旁站记录数量 使用人数'];
  const person=['应填天数 实填天数 缺失天数 完成率','上传总份数 填写天数','','巡视数量 存在问题 已闭环 未闭环 闭环率','验收总数量 验收天数','检验总数 合格 不合格 未填结果 完整 不完整 完整率','发起总数 已闭环 未闭环 闭环率','发起总数','旁站总数量 旁站天数'];
  const unique=(rs,key)=>[...new Set(rs.map(r=>r[key]))];
  const group=(rs,key)=>{
    const map=new Map();
    for(const r of rs){
      if(!map.has(r[key]))map.set(r[key],[]);
      map.get(r[key]).push(r);
    }
    return map;
  };
  const ratio=(a,b)=>b?a/b:null;
  const issue=r=>r.result==='存在问题';
  const resolved=r=>issue(r)&&r.rectify==='验收通过';
  const complete=r=>Boolean(r.issued && (r.result==='合格' && r.report ||
    r.result==='不合格' && r.material?.trim() && r.amount!=null && String(r.amount).trim()));
  const laboratory=rs=>{
    const good=rs.filter(r=>r.result==='合格').length,bad=rs.filter(r=>r.result==='不合格').length;
    const n=rs.length,c=rs.filter(complete).length;
    return [n,good,bad,n-good-bad,c,n-c,ratio(c,n)];
  };
  function actual(m,rs,personal=false){
    const n=rs.length,users=unique(rs,'creator').length;
    if(m===3){
      const found=rs.filter(issue).length,c=rs.filter(resolved).length;
      const ends=[c,found-c,ratio(c,found)];
      return personal?[n,found,...ends]:[n,users,rs.filter(r=>r.result==='正常').length,found,ratio(found,n),...ends];
    }
    if(m===5){
      const lab=laboratory(rs);
      return personal?lab:[n,users,...lab.slice(4)];
    }
    if(m===6){
      const c=rs.filter(r=>r.reply).length;
      return [n,...(personal?[]:[users]),c,n-c,ratio(c,n)];
    }
    if(personal)return m===7?[n]:[n,unique(rs,'date').length];
    return m===4?[n,users,ratio(n,users)]:[n,users];
  }
  function monthly(rs,origin,end){
    const start=origin.slice(0,7),month=end.slice(0,7);
    const reports=new Set(unique(rs,'date').filter(m=>m<=month));
    const old=[...reports].filter(m=>m<start).length;
    const last=reports.has(month)||Day.end(month)===end?month:Day.month(month,-1);
    const missing=[];
    let due=0;
    for(let m=start;m<=last;m=Day.month(m,1)){
      due++;
      if(!reports.has(m))missing.push(Day.title(m));
    }
    const done=due-missing.length;
    return [old,Day.title(start),Day.title(last),due||null,done,due?missing.length:null,ratio(done,due),missing.join('、')||'-'];
  }
  // 业务版本筛选后，日记的 date 来自 diaryDate。保留监督前的人天，用于提交总篇数。
  function diaryDays(rows){
    const days=new Map();
    for(const r of rows)days.set(JSON.stringify([r.project,r.creator,r.date]),r);
    return [...days.values()];
  }
  // 日记与标段使用相同的“对象 × 监督日”计数。历史人员的义务仅来自监督期内实际填报。
  function coverage(m,rs,current,origin,a,b){
    const key=m===0?'creator':'section';
    const days=Math.max(0,Day.span(a>origin?a:origin,b));
    let filled=0,due=days*current.size;
    for(const [id,list] of group(rs,key)){
      const count=unique(list.filter(r=>r.date>=origin),'date').length;
      if(current.has(id))filled+=count;
      else if(!m){due+=count;filled+=count}
    }
    return [days?due:null,days?filled:a===b?unique(rs,key).length:null,days?due-filled:null,ratio(filled,due),rs.length,...(m?[unique(rs,'creator').length]:[])];
  }
  const table=(title,head,rows,extra={})=>({title,head:head.split(' '),rows,...extra});
  function diaryIssueTable(p,entries){
    // 关联所有有效原篇。同一人同一天的多篇日记可能各自有问题。
    const diaries=new Map(entries.map(r=>[r.id,r]));
    const seen=new Set(),rows=[];
    for(const item of p.diaryIssues||[]){
      const diary=diaries.get(item.diaryId);
      if(!diary||item.id==null||item.id===''||seen.has(item.id))continue;
      seen.add(item.id);
      rows.push([diary.date,p.users[diary.creator]||'-',item.type,item.text]);
    }
    rows.sort((a,b)=>b[0].localeCompare(a[0]));
    return table('问题明细','序号 日记日期 日记编写人 问题分类 问题描述',
      rows.map((row,i)=>[i+1,...row]),{diaryIssues:true});
  }
  const sortRows=(rows,index,dir=1)=>rows.sort((a,b)=>compareValue(a[index],b[index],dir)||compareName(a[0],b[0]));
  function compute(p,range,batch,detail=false){
    const {a,b}=range;
    const origin=Demo.launch>p.effective?Demo.launch:p.effective;
    const current=[new Set(p.roles.filter(r=>r.role).map(r=>r.user)),new Set(Object.keys(p.sections))];
    const source=group(Records.valid(p,batch).filter(r=>r.module===2?r.date<=b.slice(0,7):r.date>=a&&r.date<=b),'module');
    const sets=Array.from({length:UsageModules.length},(_,id)=>source.get(id)||[]);
    const issues=detail?diaryIssueTable(p,sets[0]):null;
    sets[0]=diaryDays(sets[0]); // 仅日记按人天合并，日志仍按实际上传份数计数。
    const totals=sets.map((rs,m)=>{
      if(m<2){
        const t=coverage(m,rs,current[m],origin,a,b);
        if(b<origin)t[1]=null;
        return t;
      }
      return m===2?monthly(rs,origin,b):actual(m,rs);
    });
    const metrics=UsageModules.map(({id:m})=>{
      const t=totals[m];
      switch(m){
        case 0:case 1:return [t[0],t[1],t[3]];
        case 2:return [t[3],t[3]==null?null:t[4],t[6]];
        case 3:return [t[3],t[5],t[7]];
        case 5:return [t[0],t[2],t[4]];
        case 6:return [t[0],t[2],t[4]];
        case 9:return ['','',''];
        default:return [t[0]];
      }
    });
    const result={p,range:{...range},batch,origin,metrics,values:metrics.flat()};
    if(!detail)return result;
    const dates=Day.list(a,b),cross=a.slice(0,4)!==b.slice(0,4);
    const dateLabel=(d,short=false)=>cross?d.replaceAll('-','/'):Number(d.slice(5,7))+(short?'/':'月')+Number(d.slice(8))+(short?'':'日');
    function matrix(m,sections=false){
      const duty=sections||m===0;
      const index=group(sets[m],sections?'section':'creator');
      const ids=new Set(duty&&b>=origin?current[m]:[]);
      for(const id of index.keys())ids.add(id);
      const tail=person[sections?0:m].split(' ');
      const sort=dates.length+(tail.at(-1).endsWith('率')?tail.length:1);
      const rows=[...ids].map(id=>{
        const rs=index.get(id)||[],byDay=group(rs,'date');
        const name=sections?p.sections[id]||id:p.users[id]||String(id);
        if(!duty)return [name,...dates.map(d=>byDay.get(d)?.length||0),...actual(m,rs,true)];
        let due=0,filled=0;
        const values=dates.map(d=>{
          const has=byDay.has(d);
          const required=d>=origin&&(current[m].has(id)||(!m&&has));
          if(required){due++;if(has)filled++}
          return has?1:required?0:null;
        });
        return [name,...values,due||null,due?filled:null,due?due-filled:null,ratio(filled,due)];
      });
      return {title:sections?'施工标段明细':'人员明细',head:[sections?'施工标段':'姓名',...dates.map(d=>dateLabel(d,true)),...tail],rows:sortRows(rows,sort),sort,days:dates.length,sections};
    }
    result.tables=sets.map((rs,m)=>{
      if(m===9)return [table('项目统计','统计周期 按时打卡人数 未打卡人数 请假人数 出勤率',[],{reserved:true}),table('人员明细','姓名 按时打卡天数 未打卡天数 请假天数 出勤率',[],{reserved:true})];
      if(m===2)return [table('月报编制情况','历史已编月份数 监督起始月 统计截止月 应编月份数 监督期已编 未编月份数 编制完成率 缺失月份',[totals[m]])];
      const byDay=group(rs,'date');
      const show=rs.length||(m<2&&totals[m][0]>0);
      const rows=show?dates.map(d=>{
        const list=byDay.get(d)||[];
        return [dateLabel(d),...(m<2?coverage(m,list,current[m],origin,d,d):actual(m,list))];
      }).reverse():[];
      const tables=[table('项目统计','日期 '+daily[m],rows,{daily:true,total:show?['合计',...totals[m]]:null})];
      if(m===1)tables.push(matrix(m,true));
      if(m===5)tables.push(table('试验数据完整性分析','检验总数量 合格数量 不合格数量 未填写结果 完整数量 不完整数量 试验数据完整率',show?[laboratory(rs)]:[]));
      tables.push(matrix(m));
      if(m===0)tables.push(issues);
      if(m===3)tables.push(table('未闭环明细','编号 施工标段 创建人 巡视日期 问题分类 问题描述 整改状态',
        rs.filter(r=>issue(r)&&!resolved(r)).map(r=>[r.number,p.sections[r.section],p.users[r.creator],r.date,r.type,r.text,r.rectify||'-'])));
      if(m===6)tables.push(table('未闭环明细','通知单编号 发起时间 创建人 事件类型 事由 要求整改时间 闭环状态',
        rs.filter(r=>!r.reply).map(r=>[r.number,r.firstSentAt.slice(0,16),p.users[r.creator],r.type,r.text,r.deadline,'未闭环'])));
      return tables;
    });
    return result;
  }
  function display(key,v){
    if(v===''||v==null)return fmt(v);
    if(key.endsWith('率'))return percent(v);
    return key==='人均验收数量'?v.toFixed(2):fmt(v);
  }
  return {columns,compute,display,sortRows};
})();
