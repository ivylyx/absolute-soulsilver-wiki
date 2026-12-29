'use strict';
const coachSource='https://play.pokemonshowdown.com/sprites/trainers/';
const trainerMatch=(b,q)=>!q||norm([b.name,b.badge,b.place,b.design,b.advice,b.plan,...b.team.flatMap(m=>[dex[m.id-1].name,m.item,m.ability,...m.moves])].join(' ')).includes(q);
const coachFace=b=>b.coach?`<img class="coach" src="./assets/coaches/${b.coach}" alt="">`:`<span class="coach blank">${ic('swords',32)}</span>`;
const battleSources=b=>b.sources.map(s=>external(s.url,s.label)).join(' ');
const relatedBattles=(fn,title)=>section(title,battles.some(fn)?`<div class="chips">${battles.filter(fn).map(b=>`<button class="link" data-detail="battle/${b.id}">${ic('swords',14)}${b.name} · ${b.badge}</button>`).join('')}</div>`:'');
function spotlights(){
 const b=battles.find(v=>v.name==='蜜柑');
 return `<div class="spotlights">
 <a class="card spotlight" href="#dex/pokemon/148">${sprite(148,82)}<span><small>改版图鉴　·　${changes.filter(c=>c.stats).length} 种数值调整</small><b>哈克龙的种族值从 420 提到 540</b><span>特攻提高 35 点，保留这一形态也能上场。</span></span>${ic('arrow-right',20)}</a>
 <a class="card spotlight" href="#battles/battle/${b.id}">${coachFace(b)}<span><small>关键对战　·　${battles.length} 场阵容解析</small><b>蜜柑的大钢蛇为什么要降速？</b><span>看懂诅咒与陀螺球的配合，抢在强化前出手。</span></span>${ic('arrow-right',20)}</a></div>`;
}
function battleHead(b,full=false){
 return `<div class="coachHead">${coachFace(b)}<div><small>${b.badge}　·　${full?locLink(b.place):b.place}</small>
 <h2 ${full?'id="dialogTitle"':''}>${b.name}</h2></div><span class="tactic">${b.plan}</span></div>`;
}
const battleMoveIds={催眠粉:79,睡眠粉:79,诅咒:174,痛苦平分:220,空气斩:403};
const seenAt=(b,m)=>m.sec?external(b.sources[0].url.replace(/&t=\d+/, '&t='+m.sec),'出场 '+Math.floor(m.sec/60)+':'+pad(m.sec%60,2)):'';
const memberName=m=>m.form||dex[m.id-1].name;
function roster(b){
 return `<div class="roster">${b.team.map(m=>`<button data-detail="pokemon/${m.id}">${sprite(m.id,67)}<b>${memberName(m)}</b>${m.lv?`<small>Lv. ${m.lv}</small>`:''}</button>`).join('')}</div>`;
}
function battleBody(b){
 const note=b.sources.some(s=>s.url.includes('BV1fr4y1q7ym'))?'出场时间取自 70 君 1.0 实况。队伍与等级已对照摸鱼咕咕怪的 The End 实况，后者未标小版本。两次出场顺序可能不同。':'';
 return `<p>${b.design}</p>`+section('出场记录 · '+b.team.length+' 只',`<div class="sub">仅列资料中可确认的成员、等级和招式。${b.team.some(m=>m.form)?'洛托姆的图标和图鉴链接指向普通形态。':''}</div>`+
 b.team.map(m=>{
  const p=dex[m.id-1];
  let facts=[m.ability&&'特性　'+m.ability,m.item&&'道具　'+m.item].filter(Boolean);
  return `<div class="unit"><button data-detail="pokemon/${m.id}">${sprite(m.id,62)}<b>${memberName(m)}</b></button>
  <div><div class="chips">${m.lv?`<b>Lv. ${m.lv}</b>`:''}${m.form?'':p.types.map(pill).join('')} ${seenAt(b,m)}${changeFor(p).stats?`<button class="link" data-detail="pokemon/${m.id}">种族值 ${sum(p.stats)} ${delta(changeFor(p).net)}</button>`:''}</div>
  ${facts.length?`<div class="sub">${facts.join('　')}</div>`:''}
  ${m.moves.length?`<div class="chips moves">${m.moves.map(n=>{const s=skills.find(v=>v.name===n||v.alias===n||v.id===battleMoveIds[n]);return s?`<button class="link" data-detail="move/${s.id}">${n}</button>`:`<span>${n}</span>`}).join('')}</div>`:''}</div></div>`;
 }).join(''))+section('应对建议',`<p>${b.advice}</p>`)+section('对战出处',`<div class="sub">${note} ${b.coach?external(coachSource+b.coach,'训练家图源'):''}</div><div class="battleSources">${battleSources(b)}</div>`);
}
function battleCard(b){
 return `<article class="card battleCard">${battleHead(b)}${roster(b)}
 <p>${b.design}</p>
 <div class="battleFoot">${external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'回看对战':'图文出处')}<button class="link" data-detail="battle/${b.id}">招式与应对 ${ic('arrow-right',16)}</button></div>
 </article>`;
}
function drawBattles(){
 pageBase('搜索对手、地点、宝可梦或招式',pick('battleKind',['全部对战','城都道馆','剧情对战','精灵联盟','白银山']),
 '城都八馆可逐只回看 1.0 实况。其余对战仅列已确认的成员和招式。 <a href="#sources">版本与出处 ↗</a>');
 watch(q=>{
  let group=$('#battleKind').value;
  const arr=battles.filter(b=>(!group||group===b.group)&&trainerMatch(b,q));
  return [arr,`<div class="battleGrid">${arr.map(battleCard).join('')}</div>`];
 });
}
