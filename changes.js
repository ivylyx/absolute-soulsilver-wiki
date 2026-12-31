'use strict';
// 就同一默认形态比较，特性先统一译名，再忽略排列顺序。
const asSet=a=>[...new Set(a)];
const axes=['HP','物攻','物防','特攻','特防','速度'];
const sum=a=>a.reduce((x,y)=>x+y,0);
const sameNames=(a,b)=>asSet(a).sort().join('|')===asSet(b).sort().join('|');
const revised=p=>asSet(p.abilities.map(n=>abilityNames[n]||n));
const changes=dex.map((p,i)=>{
 const old=gen4[i],diff=p.stats.map((n,j)=>n-old.stats[j]);
 return {old,diff,net:sum(diff),stats:diff.some(Boolean),abilities:!sameNames(old.abilities,revised(p)),types:!sameNames(old.types,p.types)};
});
const signed=n=>n>0?'+'+n:String(n);
const delta=n=>`<span class="delta ${n>0?'up':n<0?'down':'same'}">${n?signed(n):'—'}</span>`;
const changeFor=p=>changes[p.id-1];
function statTable(p){
 const {old,diff,net}=changeFor(p);
 return `<span class="comparison">
 <small></small>${axes.map(a=>`<small>${a}</small>`).join('')}<small>总和</small>
 <small>原版</small>${[...old.stats,sum(old.stats)].map(n=>`<span>${n}</span>`).join('')}
 <small>改版</small>${[...p.stats,sum(p.stats)].map(n=>`<b>${n}</b>`).join('')}
 <small>变化</small>${[...diff,net].map(delta).join('')}</span>`;
}
function featureDiff(p,mode=''){
 const {old,types,abilities}=changeFor(p);
 const line=(title,a,b)=>`<span class="pair"><small>${title}</small><span>${a}</span>${ic('arrow-right',14)}<b>${b}</b></span>`;
 return (types||mode==='types'?line('属性',old.types.join(' / '),p.types.join(' / ')):'')+
 (abilities||mode==='abilities'?line('特性',old.abilities.join(' / '),revised(p).join(' / ')):'');
}
function statCard(p,mode,forms=[]){
 const formInfo=forms.map(f=>`<span class="dexFormHit">${f.name} · ${f.types.join('/')} · ${revised(f).join('/')} · 速度 ${f.stats[5]}</span>`).join('');
 const {old,stats,net,abilities}=changeFor(p);
 if(mode==='all')return `<button class="card mon" data-detail="pokemon/${p.id}"><small>#${pad(p.id)}</small>${sprite(p.id,88)}<b>${p.name}</b><span>${p.types.map(pill).join('')}</span><small>总和 ${sum(p.stats)} · 速度 ${p.stats[5]}</small><span class="dexTrait">${revised(p).join(' / ')}</span>${formInfo}</button>`;
 return `<button class="card statcard" data-detail="pokemon/${p.id}">
 <span class="monhead">${sprite(p.id,76)}<span><small>#${pad(p.id)}</small><strong>${p.name}</strong><span>${p.types.map(pill).join('')}</span></span>
 ${stats?`<span class="gain"><small>${net?'种族值总和':'重新分配'}</small>${net?delta(net):'±0'}</span>`:''}${ic('chevron-right',17)}</span>
 ${mode==='abilities'?'':statTable(p)}
 ${featureDiff(p,mode)}
 ${!abilities&&mode!=='abilities'?`<span class="pair"><small>特性</small>${revised(p).join(' / ')}</span>`:""}
 ${mode==='abilities'?`<span class="pair"><small>改版</small>总和 ${sum(p.stats)} · 速度 ${p.stats[5]}</span>`:""}
 ${formInfo}
 ${typeof buildAttribution==='function'?buildAttribution(p,true):''}</button>`;
}
function statDetail(p){
 const {old,stats,abilities,types,diff,net}=changeFor(p);
 return (types||abilities?section('属性与特性变化',featureDiff(p)):'')+
 section('种族值 · '+sum(old.stats)+(stats?' → '+sum(p.stats)+(net?'（'+signed(net)+'）':'（重新分配）'):''),
 `<div class="barChart"><div><small>能力</small><small>原版</small><small>改版</small><small></small><small>变化</small></div>${p.stats.map((n,i)=>{
  let a=old.stats[i],max=Math.max(160,...old.stats,...p.stats);
  return `<div><span>${axes[i]}</span><span>${a}</span><b>${n}</b><i class="track"><i style="width:${Math.min(a,n)/max*100}%"></i><i class="${n>a?'add':'deduct'}" style="width:${Math.abs(n-a)/max*100}%"></i></i>${delta(diff[i])}</div>`}).join('')}</div>
 <div class="sub">改版取自 ${gameMark()}　${csv('pokemon_stats','原版数值')} ${csv('pokemon_stats_past','历史值')} ${csv('pokemon_abilities_past','历代特性')} ${csv('pokemon_types_past','历代属性')}</div>`);
}
// 与备战页共用常规、进化和特殊路线判定。
function dexSources(no=0){
 const first=new Map();
 for(const p of dex){
  const route=buildMainRoute(p.id,no);
  if(!route)continue;
  const {e,before,steps}=route;
  first.set(p.id,{...e,before,documented:!steps.length&&e.documented,access:
    (specialMon(e)?(e.method==='问答'?'问答':stageChoiceFor.has(e)?'限选':'定点'):'')+
    (steps.length?'进化':specialMon(e)?'':'直接')});
 }
 return first;
}
function dexProgress(e){
 if(!e?.before)return '进度待核';
 return stageOf(e.before).name+'前 · '+e.access+(e.documented?'':'推定');
}
function duelTable(pair,first){
 const row=(title,value)=>`<div><small>${title}</small>${pair.map((p,i)=>`<span>${value(p,i)}</span>`).join('')}</div>`;
 const stats=[...axes,'总和'].map((title,j)=>{
  const nums=pair.map(p=>j===6?sum(p.stats):p.stats[j]);
  return row(title,(_,i)=>nums[i]>nums[1-i]?`<b>${nums[i]}</b>`:nums[i]);
 }).join('');
 return row('1.0',p=>`<button class="link" data-detail="pokemon/${p.id}">${p.name}</button>`)+
  row('属性',p=>p.types.map(pill).join(''))+row('特性',p=>revised(p).join(' / '))+stats+
  row('获取方式',p=>dexProgress(first.get(p.id)))+
  (pair.some(p=>dexForms[p.id])?'<small>按默认形态对比，其他形态见详情。</small>':'');
}
function drawDex(){
 const tabs=[['stats','种族值'],['abilities','特性'],['types','属性'],['all','全部图鉴']];
 let first=dexSources(state.limit),firstLimit=state.limit;
 const shiny=new Set(quiz.map(a=>a[5]));
 let mode=runState.wiki?'all':'stats',pair=[],expanded=false;
 pageBase('搜名称、编号、特性或龙舞',chooseType()+pick('scope',['全部记录','有分布记录','烟墨异色问答','总和上升','总和下降','总和不变'])+
 pick('order',['总和增幅','图鉴顺序','改版总和','总和降幅',...axes.map(a=>a+'增幅'),'改版速度'])+
 pick('dexStage',['不限进度',...stageBook.map(s=>s.name+'战前 · '+s.label)]),
 `含进化推算，限选与定点另标。 <a href="#stages">查培养路线 ↗</a>　<a href="#guide/shiny">定点闪光 ↗</a>
 <details><summary>筛选与来源</summary>按常规途径优先推算，进化未限制练级。仅有特殊途径可用时单独标明。图鉴对比采用默认形态。改版数据取自 ${gameMark()}，原版对照 ${csv('pokemon_stats_past','第四世代数据')}。统一特性译名后比较，差额按数值计算。 <a href="#sources">核对出处 ↗</a></details>`);
 $('.filter').classList.add('dexFilter');
 $('#dexStage').selectedIndex=state.limit;
 if(runState.wiki)$('#order').selectedIndex=1;
 $('#dexStage').setAttribute('aria-label','按战前可得与培养路线筛选');
 $('#order').setAttribute('aria-label','图鉴排序');
 $('.filter').insertAdjacentHTML('afterbegin',`<div class="modeTabs" id="compareModes">${tabs.map(([m,n])=>`<button data-mode="${m}">${n} <b>${m==='all'?dex.length:changes.filter(c=>c[m]).length}</b></button>`).join('')}</div>`);
 $('#results').insertAdjacentHTML('afterend','<aside id="dexPair" class="card" aria-label="宝可梦对比" hidden></aside>');
 const renderPair=()=>{
  const bar=$('#dexPair');
  bar.hidden=!pair.length;
  bar.innerHTML=`<div class="dexPairHead">${pair.map(p=>`<button data-duel="${p.id}" aria-label="移除${p.name}">${p.name} ×</button>`).join('')}
   ${pair.length===2?`<button class="link" data-duel-toggle aria-expanded="${expanded}">${expanded?'收起':'查看对比'}</button>`:'<button class="link" data-duel-find>搜索第二只</button>'}</div>`+
   (expanded&&pair.length===2?`<div class="dexPairStats">${duelTable(pair,first)}</div>`:'');
  $$('#results [data-duel]').forEach(b=>{
   const candidate=dex[+b.dataset.duel-1],selected=pair.includes(candidate);
   b.setAttribute('aria-pressed',selected);
   b.setAttribute('aria-label',(selected?'移除对比':pair.length===2?'替换右侧为':'对比')+candidate.name);
   b.textContent=selected?'移除对比':pair.length===2?'替换右侧':'+ 对比';
  });
 };
 const renderTable=()=>{
  const q=norm($('#q').value),t=$('#typ').value,o=$('#order').selectedIndex,s=$('#scope').selectedIndex,no=$('#dexStage').selectedIndex;
  state.limit=no;
  if(firstLimit!==no){firstLimit=no;first=dexSources(no)}
  const hits=new Map(),exact=new Set(),traits=new Set(),guided=new Set();
  const filtered=dex.filter(p=>{
   const c=changeFor(p),e=first.get(p.id);
   if(t&&!p.types.includes(t)||no&&(!e?.before||e.before>no))return false;
   if(s&&!(s===1?e:s===2?shiny.has(p.id):s===3?c.net>0:s===4?c.net<0:c.net===0))return false;
   if(!q)return true;
   const forms=typeof matchedForms==='function'?matchedForms(p.id,q):[];
   if(forms.length)hits.set(p.id,forms);
   if([...revised(p),...forms.flatMap(revised)].some(n=>norm(n)===q))traits.add(p.id);
   if([p.name,p.alias,p.en,...forms.map(f=>f.name)].some(v=>norm(v)===q)||/^\d+$/.test(q)&&+q===p.id)exact.add(p.id);
   if(matchesGuide(p.id,q))guided.add(p.id);
   return guided.has(p.id)||forms.length||matchDex(p,q)||[...revised(p),...c.old.abilities].some(v=>norm(v).includes(q));
  });
  const inMode=p=>mode==='all'||changeFor(p)[mode];
  let arr=filtered.filter(p=>inMode(p)||exact.has(p.id)||traits.has(p.id)||guided.has(p.id));
  if(q&&!arr.length)arr=filtered;
  const metric=p=>o===0?changeFor(p).net:o===2?sum(p.stats):o===3?-changeFor(p).net:o===10?p.stats[5]:changeFor(p).diff[o-4];
  arr.sort((a,b)=>Number(exact.has(b.id))-Number(exact.has(a.id))||Number(guided.has(b.id))-Number(guided.has(a.id))||(o===1?0:metric(b)-metric(a)));
  $('#total').textContent='共 '+arr.length+' 种';
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  const hint=q&&arr.some(p=>!inMode(p))?`<small class="dexExtra">包含${tabs.find(a=>a[0]===mode)[1]}未变的匹配结果</small>`:'';
  const grid=arr.map(p=>{
   const e=first.get(p.id);
   const progress=e?.before?`<a href="#stages/${e.before}" title="${e.place} · 查看战前准备">${dexProgress(e)}</a>`:`<small>${dexProgress(e)}</small>`;
   return `<article class="card dexCard">${statCard(p,mode,hits.get(p.id))}${buildGuides[p.id]?`<button class="guideTeaser" data-detail="pokemon/${p.id}">本站推荐 · ${buildGuides[p.id].label} ${ic("chevron-right",14)}</button>`:''}<div class="dexFoot">${progress}<button data-duel="${p.id}" aria-label="对比${p.name}">+ 对比</button></div></article>`;
  }).join('');
  $('#results').innerHTML=hint+(q&&filtered.length>arr.length?`<button class="link moreMatches" data-all>在全部图鉴中查看 ${filtered.length} 个匹配结果 ${ic('arrow-right',15)}</button>`:'')+
   (arr.length?`<div class="${mode==='all'?'dexgrid':'statgrid'}">${grid}</div>`:empty('当前筛选条件下没有匹配的宝可梦。')+'<button class="clear" data-dex-reset>重置筛选并查看全部图鉴</button>');
  renderPair();
 };
 const reset=()=>{
  for(const el of $$('.dexFilter select'))el.selectedIndex=0;
  $('[data-mode=all]').click();
 };
 const onAction=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-all'))return $('[data-mode=all]').click();
  if(b.hasAttribute('data-dex-reset'))return reset();
  if(b.hasAttribute('data-duel-find')){
   const input=$('#q');input.value='';reset();input.focus();input.scrollIntoView({block:'center'});return;
  }
  if(b.hasAttribute('data-duel-toggle'))expanded=!expanded;
  else if(b.dataset.duel){
   const p=dex[+b.dataset.duel-1];
   pair=pair.includes(p)?pair.filter(v=>v!==p):[...pair.slice(0,1),p];
   expanded=pair.length===2;
  }else return;
  renderPair();
 };
 $('#results').onclick=$('#dexPair').onclick=onAction;
 $$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;$('#order').selectedIndex=mode==='stats'?0:1;renderTable()});
 $$('.filter input,.filter select').forEach(el=>el.oninput=renderTable);renderTable();
 if(typeof installBuilds==='function')installBuilds();
}
