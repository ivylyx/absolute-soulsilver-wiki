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
function statCard(p,mode){
 const {old,stats,net,types,abilities}=changeFor(p);
 if(mode==='all')return `<button class="card mon" data-detail="pokemon/${p.id}"><small>#${pad(p.id)}</small>${sprite(p.id,88)}<b>${p.name}</b><span>${p.types.map(pill).join('')}</span><small>总和 ${sum(p.stats)} ${net?delta(net):''}</small></button>`;
 return `<button class="card statcard" data-detail="pokemon/${p.id}">
 <span class="monhead">${sprite(p.id,76)}<span><small>#${pad(p.id)}</small><strong>${p.name}</strong><span>${p.types.map(pill).join('')}</span></span>
 ${stats?`<span class="gain"><small>${net?'种族值总和':'重新分配'}</small>${net?delta(net):'±0'}</span>`:''}${ic('chevron-right',17)}</span>
 ${mode==='abilities'?'':statTable(p)}
 ${featureDiff(p,mode)}
 ${old.note?`<span class="authornote">${ic('book-open',15)}<span>${old.note}</span></span>`:''}</button>`;
}
function statDetail(p){
 const {old,stats,abilities,types,diff,net}=changeFor(p);
 return (old.note?`<div class="authornote"><span><b>作者说明摘意</b>　${old.note} ${qqLink('author')}</span></div>`:'')+
 (types||abilities?section('属性与特性变化',featureDiff(p)):'')+
 section('种族值 · '+sum(old.stats)+(stats?' → '+sum(p.stats)+(net?'（'+signed(net)+'）':'（重新分配）'):''),
 `<div class="barChart"><div><small>能力</small><small>原版</small><small>改版</small><small></small><small>变化</small></div>${p.stats.map((n,i)=>{
  let a=old.stats[i],max=Math.max(160,...old.stats,...p.stats);
  return `<div><span>${axes[i]}</span><span>${a}</span><b>${n}</b><i class="track"><i style="width:${Math.min(a,n)/max*100}%"></i><i class="${n>a?'add':'deduct'}" style="width:${Math.abs(n-a)/max*100}%"></i></i>${delta(diff[i])}</div>`}).join('')}</div>
 <div class="sub">${stats?'改版取自 '+qqLink('author'):'作者表未列种族值变化，沿用第四世代参考值。'}　${csv('pokemon_stats','原版数值')} ${csv('pokemon_stats_past','历史值')} ${csv('pokemon_abilities_past','历代特性')} ${csv('pokemon_types_past','历代属性')}</div>`);
}
function drawDex(){
 const tabs=[['stats','种族值'],['abilities','特性'],['types','属性'],['all','全部图鉴']];
 let mode='stats';
 pageBase('搜索名称、编号或特性',chooseType()+pick('scope',['全部记录','有分布记录','烟墨异色问答','总和上升','总和下降','总和不变'])+pick('order',['总和增幅','图鉴顺序','改版总和','总和降幅',...axes.map(a=>a+'增幅'),'改版速度']),`改版数据取自 ${qqLink('author')}，原版对照 ${csv('pokemon_stats_past','第四世代数据')}。统一特性译名后比较，差额按数值计算。 <a href="#sources">核对出处 ↗</a>`);
 $('.filter').insertAdjacentHTML('afterbegin',`<div class="modeTabs" id="compareModes">${tabs.map(([m,n])=>`<button data-mode="${m}">${n} <b>${m==='all'?dex.length:changes.filter(c=>c[m]).length}</b></button>`).join('')}</div>`);
 const renderTable=()=>{
  const q=norm($('#q').value),t=$('#typ').value,o=$('#order').selectedIndex,s=$('#scope').selectedIndex;
  const filtered=dex.filter(p=>{
   const c=changeFor(p);
   return (matchDex(p,q)||[...revised(p),...c.old.abilities].some(v=>norm(v).includes(q)))&&(!t||p.types.includes(t))&&
    (!s||(s===1?events.some(e=>e.pokemon.includes(p.id)):s===2?quiz.some(a=>a[5]===p.id):s===3?c.net>0:s===4?c.net<0:c.net===0));
  });
  const arr=filtered.filter(p=>mode==='all'||changeFor(p)[mode]);
  const metric=p=>o===0?changeFor(p).net:o===2?sum(p.stats):o===3?-changeFor(p).net:o===10?p.stats[5]:changeFor(p).diff[o-4];
  if(o!==1)arr.sort((a,b)=>metric(b)-metric(a));
  $('#total').textContent='共 '+arr.length+' 种';
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  $('#results').innerHTML=(q&&filtered.length>arr.length?`<button class="link moreMatches" data-all>在全部图鉴中查看 ${filtered.length} 个匹配结果 ${ic('arrow-right',15)}</button>`:'')+(arr.length?`<div class="${mode==='all'?'dexgrid':'statgrid'}">${arr.map(p=>statCard(p,mode)).join('')}</div>`:empty('当前分类没有匹配的宝可梦。'));
  const all=$('[data-all]');if(all)all.onclick=()=>$('[data-mode=all]').click();
 };
 $$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;$('#order').selectedIndex=mode==='stats'?0:1;renderTable()});
 $$('.filter input,.filter select').forEach(el=>el.oninput=renderTable);renderTable();
}
