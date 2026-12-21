'use strict';
// 模拟源表。每日字符串的每一位为相应创建人在 12/7 至 12/13 的原始记录条数。
const Records = (()=>{
  const fields=['diaryDate','logDate','reportMonth','visitDate','acceptedAt','sampleDate','firstSentAt','firstSentAt','watchDate'];
  const titles=['温福高铁浙江段','鄂州花湖铁路监理项目部','杭温铁路监理项目部','宁波枢纽工程监理项目部','沪苏湖铁路监理项目部','金建铁路监理项目部','嘉兴南站改扩建监理项目部','衢丽铁路监理项目部','甬舟铁路监理项目部','杭州西站配套工程监理项目部','绍兴轨道交通监理项目部','温州北站综合枢纽监理项目部'];
  const directors=['冯浩','周俊','陈峰','张伟','徐磊','刘涛','杨晨','林凯','李明','张浩','王磊','马远'];
  const people=['陈文涛','孙明远','李欣','郑峰','王海波','许晨','张凯','周伟'];
  const seed=[
    ['1010011','1110101','1111011','1011111','1111111','1111111','1111111','1111111'],
    ['1101101','1011111','0000000','2111111'],[],
    ['1003122','3100120','2032100','0320002','0310301'],
    ['3131130','2023200','0020313','0313030','1310113'],
    ['1230100','3020130','2200000','3020200','0320102'],
    ['1000010','1000000','1010001','0010010','1000000'],
    ['0100000','0110001','1010100','0010001','0000110'],
    ['2321121','1110202','0103103','2313102','2013200']
  ];
  const make = (i,name,status=ProjectStatus.construction,mode='base')=>{
    const id='p'+Day.pad(i+1);
    const names=mode==='diary'?['张三','李四','王五','赵六','孙七']:
      mode==='cross'?['张三','李四']:mode==='zero'?[]:mode==='empty'?Array.from({length:30},(_,k)=>people[k]||'项目成员'+Day.pad(k+1)):[...people];
    const p={id,name,status,mode,dept:i?name:'温福高铁5标监理项目部',director:directors[i%12],
      effective:mode==='new'?'2026-01-15':'2025-03-01',users:{},roles:[],sections:{},rows:[],diaryIssues:[]};
    names.forEach((n,k)=>{p.users[k]=n;p.roles.push({user:k,role:'监理工程师'})});
    if(names.length)p.roles.push({user:0,role:'专业负责人'});
    if(mode!=='zero')for(let s=1;s<=3;s++)p.sections['s'+s]=(i?'ZQ'+i:'WFZJZQ')+'-'+s+'标';
    function add(m,u,d,extra={}){
      const no=p.rows.length+1;
      const row={id:id+'-'+no,project:id,module:m,creator:u,[fields[m]]:d,
        submitted:(m===2?d+'-01':d.slice(0,10))+' 16:00:00',
        status:['审批中','审核通过','审核退回'][no%3],...extra};
      p.rows.push(row);
      return row;
    }
    // 问题子表只存关联键和问题本身。日期、编写人由有效日记提供。
    function issue(diary,type,text){
      p.diaryIssues.push({id:id+'-issue-'+(p.diaryIssues.length+1),diaryId:diary.id,type,text});
    }
    function siteIssues(first,second=first){
      issue(first,'安全','施工现场临边防护栏杆缺失');
      issue(first,'质量','钢筋间距与设计要求不符');
      issue(second,'安全','现场配电箱箱门损坏');
    }
    if(['zero','empty','new'].includes(mode))return p;
    if(mode==='diary'){
      // 各篇有独立的业务 ID。王五次日补交，张三在两个所属日都有多篇。
      const entries=[0,0,0,1,1].map(u=>add(0,u,'2026-12-07'));
      siteIssues(entries[0],entries[1]);
      add(0,2,'2026-12-07',{submitted:'2026-12-08 08:00:00'});
      for(const u of [0,0])add(0,u,'2026-12-08');
      // 监督前同一天的两篇均为历史补传。
      add(0,0,'2025-12-31',{submitted:'2026-02-01 08:00:00'});
      add(0,0,'2025-12-31',{submitted:'2026-02-02 08:00:00'});
      add(0,1,'2026-01-01');
      // 仅在边界演示中设置单人验收日，三篇各关联 2、1、0 条问题。
      const single=[0,0,0].map(u=>add(0,u,'2026-12-16'));
      siteIssues(single[0],single[1]);
      return p;
    }
    if(mode==='cross'){
      ['1011011','0101111'].forEach((str,u)=>[...str].forEach((v,d)=>{if(+v)add(0,u,Day.shift('2025-12-29',d))}));
      add(1,0,'2025-12-30',{section:'s1'});
      return p;
    }
    const problem=['02','134','2','0','04','','3'];
    const missing=['023','','4','','01','',''];
    const negative=['','024','','','','',''];
    const day=d=>Day.shift('2026-12-07',d);
    function push(m,u,d,k=0,ext={}){
      const date=day(d), first=k===0;
      const extra={};
      if(m===1)extra.section='s'+(u===3?3:u+1);
      if(m===3){
        const issue=first && problem[d].includes(u);
        const open=issue && u===0 && (d===0||d===4);
        Object.assign(extra,{result:issue?'存在问题':'正常',rectify:issue?(open?'整改中':'验收通过'):null,
          number:open?(d?'XS-1205':'XS-1201'):'XS-A'+p.rows.length,section:'s1',
          type:d?'质量':'安全',text:d?'钢筋间距偏差':'临边防护缺失'});
      }
      if(m===5){
        const none=first && missing[d].includes(u),bad=first && negative[d].includes(u);
        Object.assign(extra,{result:none?null:bad?'不合格':'合格',issued:none?null:date,
          report:!none&&!bad?'报告.pdf':null,material:bad?'碎石':null,amount:bad?2:null});
      }
      if(m===6){
        const open=(u===0&&d===0)||(u===3&&d===5);
        Object.assign(extra,{number:open?(d?'TZ-1205':'TZ-1201'):'TZ-A'+p.rows.length,
          type:d?'质量':'安全',text:d?'钢筋间距偏差':'临边防护缺失',deadline:Day.shift(date,3),reply:open?null:'回复.pdf'});
      }
      add(m,u,date+([4,6,7].includes(m)?' 09:30':''),{...extra,...ext});
    }
const n=mode==='people'?0:i%12;
    let diary=n,log=n;
    seed.forEach((group,m)=>group.forEach((counts,u)=>[...counts].forEach((value,d)=>{
      let count=+value;
      if(m===0&&!count&&diary>0){count++;diary--}
      if(m===1&&!count&&u<2&&log>0){count++;log--}
      for(let k=0;k<count;k++)push(m,u,d,k);
    })));
    for(let j=0;j<n;j++){
      push(3,1,j%7,2,{result:'存在问题',rectify:'验收通过'});
      push(4,0,j%7);push(5,0,j%7,2);push(6,2,j%7);push(7,2,j%7);
      p.rows.find(r=>r.module===8&&!r.deleted).deleted=true;
    }
    for(let m=-3;m<11;m++)if(n%2||m!==7)add(2,0,Day.month('2026-01',m));
    add(2,1,'2026-01'); // 同月的另一份月报
    // 11月历史数据供各自然周和跨月周使用。
    [21,22,24,23,25,28,27,26].forEach((days,u)=>{
      const middle=['0111111011010','0110101111011','1010011101101','1111111111101','1111111111100','1111111111111','1111111111111','1111111111101'][u];
      const tail=['0101111','1010111','1111111','0011011','1101111','1111110','1111110','1111111'][u];
      const left=days-[...middle+tail].filter(Number).length;
      const other=Array.from({length:10},(_,k)=>Number((k*7+u*3)%10<left)).join('');
      const month=other.slice(0,8)+middle+other.slice(8)+tail;
      for(let j=0;j<30;j++)if(+month[j])add(0,u,Day.shift('2026-11-01',j));
    });
    [0,1,3].forEach((u,k)=>add(1,u,'2026-11-30',{section:'s'+(k+1)}));
    add(0,0,'2025-12-29',{submitted:'2026-02-01 08:00:00'});
    add(1,3,'2025-12-29',{section:'s3'});
    // 纯历史演示使用上线前的完整自然周，补传仍归入原业务日。
    if(Demo.scenario==='history'){
      add(0,0,'2025-12-24',{submitted:'2026-02-01 08:00:00'});
      add(1,3,'2025-12-24',{section:'s3',submitted:'2026-02-01 08:00:00'});
    }
    for(let d=14;d<=17;d++){
      for(let u=0;u<d-10;u++)add(0,u,'2026-12-'+d);
      add(1,0,'2026-12-'+d,{section:'s1'});
      add(3,1,'2026-12-'+d,{result:'正常',section:'s2'});
    }
    p.rows[0].submitted='2026-12-08 08:00:00';
    if(i===0){
      const diary=(u,d)=>p.rows.find(r=>r.module===0&&r.creator===u&&r.diaryDate===day(d));
      siteIssues(diary(0,6));
      issue(diary(2,5),'质量','混凝土浇筑后养护措施不到位');
      issue(diary(4,4),'安全','个别施工人员未正确佩戴安全帽');
      // 11 月问题关联已有日记，切换自然周时按所属日筛选。
      for(const r of p.rows){
        if(r.module!==0||!r.diaryDate.startsWith('2026-11-')||r.creator>1)continue;
        const pier=Number(r.diaryDate.slice(-2));
        if(r.creator===0)issue(r,'安全',pier+' 号墩作业平台临边防护栏杆连接处松动');
        else issue(r,'质量',pier+' 号墩钢筋笼局部保护层垫块间距超过设计要求');
      }
    }else if(i===1){
      issue(p.rows[0],'安全','施工便道与材料运输通道交叉处的警示标志被堆放的周转材料遮挡，车辆转弯时无法看清前方行人。现场检查发现，靠近加工棚一侧的临时围挡向通道内倾斜，围挡底部支撑松动，夜间反光标识缺失。');
    }
    for(const status of ['暂存','主动撤回','已删除'])add(0,1,day(3),{status});
    add(0,1,day(3),{submitted:'2026-12-18 07:01:00'});
    p.rows.push({...p.rows[0]});
    if(mode==='people'){
      p.users[8]='李欣';p.users[9]='张山';
      for(const u of [8,9])for(const d of [0,1,2])add(0,u,day(d));
      add(0,0,day(0));add(0,0,day(0));add(2,0,'2026-12');
      add(5,0,day(0),{result:'合格',report:'附件.pdf'});
      add(5,1,day(2),{result:'不合格',issued:day(2)});
      add(0,null,day(2));add(1,1,day(2));add(0,1,'');
    }
    return p;
  };
  function build(){
    const mode=Demo.scenario;
    const active=ProjectStatus.construction;
    if(mode==='19')return [make(0,titles[0],active,'cross')];
    const all=titles.map((t,i)=>make(i,t));
    if(mode==='pages')for(let i=12;i<50;i++)all.push(make(i,'铁路建设工程第'+Day.pad(i+1)+'监理项目部'));
    if(mode==='edge'){
      all.push(make(12,'无关联标段项目',active,'zero'),make(13,'首次填报项目',active,'empty'),
        make(14,'一月新增项目',active,'new'),make(15,'调离与同名人员项目',active,'people'),
        make(16,'新建沿海高速铁路浙江段站前工程、站房及相关配套设施施工监理第一联合项目管理部（温州北站至省界段）'),
        make(17,'日记去重验证项目',active,'diary'));
      all[0].dept='同名/部门';all[1].dept='同名:部门';all[2].dept='';
    }
    if(mode==='scope'){Demo.denied.add('p02');Demo.exportDenied.add('p03')}
    all.push(make(50,'宁海铁路监理项目部',ProjectStatus.paused,'new'),
      make(51,'金华铁路监理项目部',ProjectStatus.completed),
      make(52,'绍兴枢纽监理项目部',ProjectStatus.handedOver),
      make(53,'台州铁路监理项目部',ProjectStatus.terminated));
    return all;
  }
  function valid(p,batch){
    const latest=new Map();
    for(const r of p.rows){
      if(!r.submitted || r.submitted>batch.snapshot)continue;
      const key=r.module+':'+r.id;
      if(!latest.has(key)||latest.get(key).submitted<=r.submitted)latest.set(key,r);
    }
    const out=[];
    for(const r of latest.values()){
      if(r.deleted||!['审批中','审核通过','审核退回','正式保存'].includes(r.status))continue;
      const date=r[fields[r.module]]?.slice(0,r.module===2?7:10);
      if(!r.id||!p.id||r.project!==p.id||r.creator==null||!Day.valid(r.module===2?date+'-01':date)||
          ([1,3].includes(r.module)&&!r.section)){
        Demo.errors.push({id:r.id,reason:'业务关键字段缺失'});continue;
      }
      if(date<=batch.cutoff)out.push({...r,date});
    }
    return out;
  }
  return {build,valid};
})();
