'use strict';
const cal=$('#calendar'),range=$('#range');
let cursor;
function validation(q,batch){
  if(!Day.isWeek(q.a,q.b))return '请选择完整自然周（周一至周日）';
  if(!batch||q.b>batch.cutoff)return '当前统计周期数据尚未同步完成，请于每日07:00数据同步完成后查看。';
  return '';
}
function fields(){
  const q=app.input;
  $('#keyword').value=q.name;$('#dept').value=q.dept;$('#state').value=q.state;
  $('#start').textContent=q.a;$('#end').textContent=q.b;
  range.setAttribute('aria-label',`统计时间，${q.a} 至 ${q.b}，选择自然周`);
  toolbar();
}
function openCalendar(){
  if(!app.batch)return;
  closeMenus(cal);
  cursor=Day.month(app.input.b);
  cal.hidden=false;range.setAttribute('aria-expanded','true');
  drawCalendar();
}
function drawCalendar(){
  const q=app.input,cutoff=app.batch.cutoff,first=cursor+'-01';
  const [year,month]=cursor.split('-');
  const nav=`<div class="calNav"><button type="button" data-move="-1" aria-label="上个月" ${cursor==='0001-01'?'disabled':''}>〈</button><b aria-live="polite">${year}年 ${Number(month)}月</b><button type="button" data-move="1" aria-label="下个月" ${cursor>=Day.month(cutoff)?'disabled':''}>〉</button></div>`;
  const labels=[...'一二三四五六日'].map(l=>`<b>${l}</b>`).join('');
  // 一周是一个按钮。补齐跨月、跨年的相邻日期，整行共同选中或禁用。
  const weeks=[],last=Day.end(first);
  for(let a=Day.week(first)[0];a<=last;a=Day.shift(a,7)){
    const b=Day.shift(a,6),disabled=b>cutoff,selected=q.a===a&&q.b===b;
    const days=Day.list(a,b).map(d=>`<span data-date="${d}" class="${d.startsWith(cursor)?'':'adjacent'}">${Number(d.slice(-2))}</span>`).join('');
    weeks.push(`<button type="button" class="week" data-week="${a}" aria-label="${a} 至 ${b}" aria-pressed="${selected}" ${disabled?'disabled':''}>${days}</button>`);
  }
  cal.innerHTML=nav+`<div class="weekLabels">${labels}</div>`+weeks.join('')+'<small>仅可选择已完整同步的自然周（周一至周日）</small>';
}
function refreshDepartments(){
  const allowed=new Set(projects.filter(canView).map(p=>p.dept).filter(Boolean));
  const select=$('#dept');
  select.replaceChildren(new Option('全部部门',''),...[...allowed].map(d=>new Option(d,d)));
  if(app.input.dept&&!allowed.has(app.input.dept)){
    app.input.dept='';
    app.checked.clear();
  }
  select.value=app.input.dept;
}
function bindFilters(){
  refreshDepartments();
  const state=$('#state'),placeholder=new Option('请选择','');
  placeholder.hidden=true;
  state.replaceChildren(placeholder,...Object.values(ProjectStatus).map(s=>new Option(s,s)));
  state.onkeydown=e=>{
    if(e.key==='Delete'||e.key==='Backspace'){
      e.preventDefault();
      state.value='';
      state.dispatchEvent(new Event('input',{bubbles:true}));
    }
  };
  for(const [selector,key] of [['#keyword','name'],['#dept','dept'],['#state','state']]){
    $(selector).oninput=e=>{app.input[key]=e.target.value;clearChecked()};
  }
  $('#filters').onsubmit=e=>{e.preventDefault();closeMenus();runQuery()};
  $('#reset').onclick=()=>{app.input=initial();app.sort=2;app.dir=1;app.size=Demo.size;fields();runQuery()};
  range.onclick=()=>cal.hidden?openCalendar():closeMenus();
  range.onkeydown=e=>{
    if(e.key==='ArrowDown'){
      e.preventDefault();if(cal.hidden)openCalendar();
      (cal.querySelector('.week[aria-pressed=true]:enabled')||[...cal.querySelectorAll('.week:enabled')].at(-1)||cal.querySelector('button:enabled'))?.focus();
    }
  };
  cal.onkeydown=e=>{if(e.key==='Escape')range.focus()};
  cal.onclick=e=>{
    const el=e.target.closest('button');if(!el||el.disabled)return;
    const {move,week}=el.dataset;
    if(move){
      cursor=Day.month(cursor,Number(move));drawCalendar();
      (cal.querySelector(`[data-move="${move}"]:enabled`)||cal.querySelector('.calNav button:enabled'))?.focus();
    }else if(week){
      [app.input.a,app.input.b]=Day.week(week);
      closeMenus();fields();range.focus();
    }
  };
  fields();
}
