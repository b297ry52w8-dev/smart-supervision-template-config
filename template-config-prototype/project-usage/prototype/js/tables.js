'use strict';
function detailTable(t,i){
  const n=t.head.length;
  let width=0,cols='',right=0;
  const attrs=Array(n).fill('');
  if(t.days){
    const first=t.sections?176:t.days>7?117:94;
    const cell=t.head[1].length>6?106:t.days>7?67:78;
    const fixed=n-t.days-1;
    const widths=Array(n).fill(0);
    widths[0]=first;attrs[0]='class="fixed left"';
    for(let j=n-1;j>t.days;j--){
      const w=fixed>=6?92:fixed>=4?(t.days>7?103:j===n-1?144:106):150;
      widths[j]=w;attrs[j]=`class="fixed right" style="right:${right}px"`;right+=w;
    }
    width=first+right+t.days*cell;
    cols='<colgroup>'+widths.map(w=>w?`<col style="width:${w}px">`:'<col>').join('')+'</colgroup>';
  }else if(t.diaryIssues){
    cols='<colgroup><col style="width:82px"><col style="width:164px"><col style="width:158px"><col style="width:148px"><col></colgroup>';
    attrs[n-1]='class="issueDescription"';
  }else if(t.head[0]==='通知单编号'){
    cols='<colgroup><col style="width:14%"><col style="width:20%"><col><col><col><col style="width:16%"><col></colgroup>';
  }
  const row=cells=>`<tr>${cells.map((v,j)=>`<td ${attrs[j]}><span class="${t.head[j].endsWith('率')&&v!=null?'rate':''}">${esc(Stats.display(t.head[j],v))}</span></td>`).join('')}</tr>`;
  const heads=t.head.map((h,j)=>{
    const active=t.order===j;
    if(t.days&&j>t.days)return `<th ${attrs[j]} data-order="${j}" aria-sort="${active?(t.dir===1?'ascending':'descending'):'none'}"><button>${h}${active?(t.dir===1?' ↑':' ↓'):''}</button></th>`;
    return `<th ${attrs[j]}>${h}</th>`;
  }).join('');
  const empty=!t.rows.length&&!t.reserved;
  return `<section class="block"><h2>${t.title}</h2><div data-table="${i}" class="scroll ${t.daily?'daily':''}"><table aria-label="${t.title}" style="min-width:${width}px" class="${t.days?'matrix':''}">${cols}<thead><tr>${heads}</tr></thead><tbody>${t.rows.map(row).join('')}</tbody>${t.total?`<tfoot>${row(t.total)}</tfoot>`:''}</table></div>${empty?'<div class="blank">暂无数据</div>':''}</section>`;
}
