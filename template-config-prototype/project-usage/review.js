'use strict';
const pane=document.querySelector('main'), preview=document.querySelector('iframe');
const nav=Array.from(document.querySelectorAll('nav a'));
const sections=nav.map(a=>document.getElementById(a.hash.slice(1)));
function mark(links,current){
  for (const a of links){
    if(a===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function section(){
  const top=pane.getBoundingClientRect().top+(innerWidth<=990?80:40);
  const i=sections.reduce((j,x,i)=>x.getBoundingClientRect().top<=top?i:j,0);
  if(!nav[i].hasAttribute('aria-current')){
    mark(nav,nav[i]);
    const parent=nav[i].parentElement;
    const top=nav[i].offsetTop;
    if(top<parent.scrollTop||top+nav[i].offsetHeight>parent.scrollTop+parent.clientHeight)
      parent.scrollTop=top-parent.clientHeight/2;
  }
}
function route(){
  const id=location.hash.slice(1)||(new URLSearchParams(location.search).get('view')==='prd'?'prd':'prototype');
  const article=id==='prd'||sections.some(x=>x.id===id)||id.startsWith('sec-')&&document.getElementById(id);
  preview.hidden=!!article;pane.hidden=!article;
  const link=!article?'prototype':id==='metrics'||id==='sec-3-1-5-2'?'metrics':'prd';
  mark(document.querySelectorAll('header>a'),document.querySelector('header>a[href="#'+link+'"]'));
  if(article){
    const target=document.getElementById(id);
    if(id==='prd')pane.scrollTop=0;
    else if(target)target.scrollIntoView({block:'start'});
    section();
  }
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link&&link.hash===location.hash){event.preventDefault();route()}
});
window.addEventListener('hashchange',route);
pane.addEventListener('scroll',section,{passive:true});
route();