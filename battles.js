'use strict';
const coachSource='https://play.pokemonshowdown.com/sprites/trainers/';
const trainerMatch=(b,q)=>!q||norm([b.name,b.badge,b.place,b.design,b.advice,b.plan,...b.team.flatMap(m=>[dex[m.id-1].name,m.item,m.ability,...m.moves])].join(' ')).includes(q);
const coachFace=b=>b.coach?`<img class="coach" src="./assets/coaches/${b.coach}" alt="">`:`<span class="coach blank">${ic('swords',32)}</span>`;
const battleSources=b=>b.sources.map(s=>external(s.url,s.label)).join(' ');
const relatedBattles=(fn,title)=>section(title,battles.some(fn)?`<div class="chips">${battles.filter(fn).map(b=>`<button class="link" data-detail="battle/${b.id}">${ic('swords',14)}${b.name} · ${b.badge}</button>`).join('')}</div>`:'');
function spotlights(){
 const b=battles.find(v=>v.name==='蜜柑');
 return `<div class="spotlights">
 <a class="card spotlight" href="#dex/pokemon/148">${sprite(148,82)}<span><small>改版图鉴　·　${changes.filter(c=>c.stats).length} 种数值调整</small><b>哈克龙的种族值从 420 提到 ${sum(dex[147].stats)}</b><span>特攻提高 ${changeFor(dex[147]).diff[3]} 点，保留这一形态也能上场。</span></span>${ic('arrow-right',20)}</a>
 <a class="card spotlight" href="#stages/3">${coachFace(b)}<span><small>阶段备战　·　${stageBook.length} 个阶段</small><b>蜜柑的大钢蛇为什么要降速？</b><span>看懂诅咒与陀螺球的配合，抢在强化前出手。</span></span>${ic('arrow-right',20)}</a></div>`;
}
function battleHead(b,full=false){
 return `<div class="coachHead">${coachFace(b)}<div><small>${b.badge}　·　${full?locLink(b.place):b.place}</small>
 <h2 ${full?'id="dialogTitle"':''}>${b.name}</h2></div><span class="tactic">${b.plan}</span></div>`;
}
const battleMoveIds={催眠粉:79,睡眠粉:79,诅咒:174,痛苦平分:220,空气斩:403};
const seenAt=(b,m)=>m.sec!=null?external(b.sources[0].url.replace(/([?&])t=[\d.]+/, '$1t='+m.sec),'出场 '+Math.floor(m.sec/60)+':'+pad(m.sec%60,2)):'';
const memberName=m=>m.form||dex[m.id-1].name;
function roster(b){
 return `<div class="roster">${b.team.map(m=>`<button data-detail="pokemon/${m.id}">${sprite(m.id,67)}<b>${memberName(m)}</b>${m.lv?`<small>Lv. ${m.lv}</small>`:''}</button>`).join('')}</div>`;
}
function battleBody(b){
 const target=stageIndexForBattle(b);
 const note=b.sources.some(s=>s.url.includes('BV1fr4y1q7ym'))?'出场时间取自 70 君 1.0 实况。队伍与等级已对照摸鱼咕咕怪的 The End 实况，后者未标小版本。两次出场顺序可能不同。':'';
 return (target?`<a class="callout" href="#stages/${target.no}">${ic('flag',16)} ${target.name}战前 · 对策、可得精灵与道具 →</a>`:'')+`${ssTeamLinks(b)}<p><b>本站分析</b>　${b.design}</p>`+(typeof tacticalPanel==='function'?tacticalPanel(b):'')+section('1.0 队伍配置 · '+b.team.length+' 只',`<div class="sub">${b.team.some(m=>m.rom!=null)?gameMark()+' · 训练家编号 '+unique(b.team.map(m=>m.rom).filter(n=>n!=null)).join('、')+'。队位对应训练家记录，不代表固定出场顺序。带时间的链接可定位实况，未核到上场的队员标为「仅配置」。':'按实况与攻略整理。'}${b.team.some(m=>m.form)?'特殊形态共用默认形态图标和图鉴链接。':''}</div>`+
 b.team.map((m,i)=>{
  const p=dex[m.id-1];
  let facts=[m.ability&&'特性　'+m.ability+(m.abilitySource==='form'?'（形态唯一）':'（实况或攻略）'),m.item&&'道具　'+m.item].filter(Boolean);
  return `<div class="unit"><button data-detail="pokemon/${m.id}">${sprite(m.id,62)}<b>${memberName(m)}</b></button>
  <div><div class="chips">${m.lv?`<b>Lv. ${m.lv}</b>`:''}${(m.types||p.types).map(pill).join('')} ${m.configOnly?'<small>仅配置</small>':seenAt(b,m)}${!m.form&&changeFor(p).stats?`<button class="link" data-detail="pokemon/${m.id}">种族值 ${sum(p.stats)} ${delta(changeFor(p).net)}</button>`:''}</div>
  ${m.rom!=null?`<small>${rawLink(m.rom)} · 队位 ${m.slot}　<a href="#calc/vs/${b.id}/${i}">试算伤害 →</a> ${m.conflict?esc(m.conflict):''}</small>`:''}
  ${m.moveIds&&repeated({moves:m.moveIds})?`<div class="sub">重复招式按原槽保留 ${checkLink()}</div>${rawMoves({moves:m.moveIds})}`:''}
  ${facts.length?`<div class="sub">${facts.join('　')}</div>`:''}
  ${m.moves.length&&!repeated({moves:m.moveIds})?`<div class="chips moves">${m.moves.map(n=>{const s=skills.find(v=>v.name===n||v.alias===n||v.id===battleMoveIds[n]);return s?`<button class="link" data-detail="move/${s.id}">${n}</button>`:`<span>${n}</span>`}).join('')}</div>`:''}</div></div>`;
 }).join(''))+section('本站建议 · 换人和收尾',`<p>${b.advice}</p>`)+section('实况与攻略出处',`<div class="sub">${note} ${b.coach?external(coachSource+b.coach,'训练家图源'):''}</div><div class="battleSources">${battleSources(b)}</div>`);
}
function battleCard(b){
 return `<article class="card battleCard">${battleHead(b)}${roster(b)}
 <p><small>本站分析</small>　${b.design}</p>
 <div class="battleFoot">${external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'回看对战':'图文出处')}<button class="link" data-detail="battle/${b.id}">招式与应对 ${ic('arrow-right',16)}</button></div>
 </article>`;
}
// 保留原有对战详情编号，列表按通关顺序展示。
const battleOrder=[8,9,10,11,12,0,13,1,14,2,3,4,15,16,5,6,7,17,43,44,45,18,19,42,25,26,27,28,29,20,30,31,32,41,34,33,46,47,48,49,21,35,36,37,38,39,40,22,23,24];
function drawBattles(){
 pageBase('搜索对手、地点、宝可梦或招式',pick('battleKind',['全部对战','城都道馆','关都道馆','剧情对战','精灵联盟','后续强敌','白银山']),
 `<a href="#stages">按进度备战 →</a>　<a href="#trainers">游戏内 ${parties.length} 支队伍 →</a>　${checkLink()}`);
 watch(q=>{
  let group=$('#battleKind').value;
  const arr=battleOrder.map(i=>battles[i]).filter(b=>(!group||group===b.group)&&trainerMatch(b,q));
  return [arr,`<div class="battleGrid">${arr.map(battleCard).join('')}</div>`];
 });
}
