'use strict';
// The route index is deliberately independent of first-obtainable species.
// A shoreline, a grass patch and a road entrance may each open at a different point.
const roadAuditURL='https://github.com/ivylyx/absolute-soulsilver-wiki/blob/main/scripts/road_access.py';
const roadTitle=r=>r.n+'号道路';
const roadsByName=new Map(roadBook.map(r=>[roadTitle(r),r]));
const roadWhen=n=>'第 '+n+' 段 · '+stageOf(n).name+'前';
function roadsAt(no){
 const first=roadBook.filter(r=>r.stage===no).map(r=>[r,r.tip]);
 const later=roadBook.flatMap(r=>r.visits.filter(([n])=>n===no).map(([,text])=>[r,text]));
 return {first,later};
}
function roadMethods(r){
 const earliest=new Map();
 for(const e of wildIndex[byPlace[roadTitle(r)].id]){
  if(!e.slots||!e.before)continue;
  const key=e.how.split('（')[0];
  if(!earliest.has(key)||e.before<earliest.get(key))earliest.set(key,e.before);
 }
 const groups=new Map();
 for(const [method,no] of [...earliest].sort((a,b)=>a[1]-b[1])){
  if(!groups.has(no))groups.set(no,[]);
  groups.get(no).push(method);
 }
 return [...groups].map(([no,items])=>[no,items.join('、')]);
}
function roadProof(r){
 const ep=stageOf(r.stage).episodes[0];
 return `<details class="roadProof"><summary>查看依据与地图坐标</summary>
 <p>${r.proof}</p>
 <div class="roadTrace">${r.trace.map(t=>`<div>${t}</div>`).join('')}</div>
 <small>坐标是相邻格或出入口示例。格数按地形计算，剧情条件另计。</small>
 <div class="roadSources">${gameMark()} ${external(roadAuditURL,'核对脚本')}
 ${r.n===32?external(src.video+'?p=3&t=2951','实况 · 北段草丛')+' '+external(src.video+'?p=3&t=3055','实况 · 路障'):external(story[ep-1].url,'流程参考')}
 ${[13,14,15,18,19].includes(r.n)?external(src.walk+'/12/','另一种挑战顺序'):''}</div></details>`;
}
function roadInfo(r,compact=false){
 const methods=roadMethods(r);
 return `<div class="roadWhen">${stageLink(r.stage,roadWhen(r.stage))}<small>${r.n<=25?'关都顺序可变':'按流程推定'}</small></div>
 <p>${r.tip}</p>
 ${r.visits.map(([n,t])=>`<p class="roadVisit"><b>${stageOf(n).name}前</b>　${t}</p>`).join('')}
 ${methods.length?`<div class="roadMethods" aria-label="各遇敌方式首次可用阶段">${methods.map(([n,t])=>`<span><b>${n} 段</b> ${t}</span>`).join('')}</div>`:''}
 ${roadProof(r)}${compact?'<a class="roadAll" href="#roads/wiki">全部道路开放时间 ›</a>':''}`;
}
function roadSummary(p){
 const r=roadsByName.get(p.name);
 return r?`<section class="roadBox roadLocal"><b>怎么到这里</b>${roadInfo(r,true)}</section>`:'';
}
function roadSteps({first,later}){
 const lines=(title,list)=>list.length?`<h4>${title}</h4>${list.map(([r,text])=>`<div class="roadStep">${locLink(roadTitle(r))}<span>${text}</span></div>`).join('')}`:'';
 return lines('沿途与支路',first)+lines('回访与后续通路',later);
}
function stageRoads(s){
 const rows=roadsAt(s.no);
 const total=rows.first.length+rows.later.length;
 if(!total)return '';
 return `<details class="roadFold card"><summary>${ic('map',17)} 本段道路 <small>${rows.first.length?'沿途 '+rows.first.length+' 条':''} ${rows.later.length?'回访 '+rows.later.length+' 条':''}</small>${ic('chevron-down',16)}</summary>
 <div>${roadSteps(rows)}<small>按本站流程推定。点路名查分布和通行条件。</small>　<a href="#roads/guide/${s.no}">查看道路攻略 ›</a></div></details>`;
}
function drawRoads(){
 const [,mode,num]=location.hash.split('/');
 const guide=mode==='guide'||(!['guide','wiki'].includes(mode)&&!runState.wiki);
 const groups=stageBook.map(s=>({s,...roadsAt(s.no)})).filter(a=>a.first.length||a.later.length);
 const target=mode?+num:runState.no;
 const active=guide&&groups.some(a=>a.s.no===target)?target:0;
 const options=groups.map(({s})=>`<option value="${s.no}" ${active===s.no?'selected':''}>${roadWhen(s.no)}</option>`).join('');
 main.innerHTML=`<div class="roadBar card">
 <div class="roadSwitch"><a href="#roads/guide" ${guide?'aria-current="page"':''}>按阶段</a><a href="#roads/wiki" ${!guide?'aria-current="page"':''}>按路号</a></div>
 ${guide?`<select id="roadStage" aria-label="选择阶段"><option value="0">全部有道路提示的阶段</option>${options}</select>`:searchBox('roadFind','路号、城镇或条件')}
 <a href="#atlas">${ic('map',16)} 分布地图</a></div>
 <p class="roadNote">${guide?'按本站通关顺序列出沿途支路和回访时机。点击路名查精灵和道具，关都可以换顺序挑战。':'收录 47 条编号道路。阶段按常规流程推定，关都可调整顺序。每种遇敌方式单独标出起始阶段，特殊事件另查地点详情。'}</p>
 <details class="roadRead"><summary>怎样判断能不能到？</summary><p>先核对 1.0 原文件的地图边界、关卡和出入口，再对照守卫、踩点事件和剧情标志。部分路段另按地形检查到草丛或岸边的路径。路号相邻不保证能走通，单向落差、技能和剧情仍会挡路。</p>
 <p>阶段表示按这条攻略到达的时间。未验证所有剧情分支和逆向走法，也没有把进路等同于全图开放。游戏中没有单列的 23 号道路。</p><div class="roadSources">${gameMark()} ${external(roadAuditURL,'核对脚本')} <a href="#sources">流程资料</a></div></details>
 <div id="roadList" class="${guide?'roadGuide':'roadGrid'}"></div>`;
 const list=$('#roadList');
 if(guide){
  list.innerHTML=groups.map(({s,first,later})=>`<section class="card roadBox" data-road-stage="${s.no}" ${active&&active!==s.no?'hidden':''}>
   <div class="roadHeading"><h2>${roadWhen(s.no)}</h2>${stageLink(s.no,'战前准备')}</div>
   ${roadSteps({first,later})}</section>`).join('');
  $('#roadStage').onchange=e=>{
   const value=+e.target.value;
   for(const el of list.children)el.hidden=!!value&&+el.dataset.roadStage!==value;
   history.replaceState(null,'','#roads/guide'+(value?'/'+value:''));
  };
 }else{
  const sorted=roadBook.slice().sort((a,b)=>a.n-b.n);
  list.innerHTML=sorted.map(r=>`<article class="roadBox card" data-road="${r.n}">
   <div class="roadHeading"><h2>${r.n} 号道路</h2><button class="link" data-detail="place/${byPlace[roadTitle(r)].id}">精灵与道具 ${ic('chevron-right',15)}</button></div>
   ${roadInfo(r)}</article>`).join('')+'<p hidden>没有找到匹配的道路，试试路号或城镇名。</p>';
  $('#roadFind').oninput=e=>{
   const q=e.target.value.normalize('NFKC').replace(/\s/g,'');
   const num=q.match(/^(\d+)(?:号(?:道路)?)?$/);
   let count=0;
   sorted.forEach((r,i)=>{
    const row=list.children[i];
    row.hidden=num?r.n!==+num[1]:!row.textContent.replace(/\s/g,'').includes(q);
    if(!row.hidden)count++;
   });
   list.lastElementChild.hidden=!!count;
  };
 }
}
