'use strict';
// 数组顺序用于展示和导出。id 始终对应原业务记录、详情计算及演示场景，不随列移动。
const UsageModules=[
  {id:0,name:'监理日记',fields:['应填数量','实填数量','填写完成率'],widths:[76,76,102]},
  {id:1,name:'监理日志',fields:['应填数量','实填数量','填写完成率'],widths:[76,76,102]},
  {id:2,name:'监理月报',fields:['应编数量','已编数量','编制完成率'],widths:[76,76,102]},
  {id:3,name:'巡视记录',fields:['存在问题数','已闭环数','问题闭环率'],widths:[92,78,98]},
  {id:5,name:'试验检测',fields:['检验数量','数据完整数量','数据完整率'],widths:[90,115,100]},
  {id:6,name:'监理通知单',fields:['发起数量','已闭环数量','整改闭环率'],widths:[92,104,100]},
  {id:9,name:'考勤',fields:['应出勤数量','实出勤数量','出勤率'],widths:[100,100,100],reserved:true},
  {id:4,name:'隐蔽工程验收',fields:['验收数量'],widths:[111]},
  {id:7,name:'监理联系单',fields:['发起数量'],widths:[122]},
  {id:8,name:'旁站记录',fields:['旁站数量'],widths:[116]}
];
