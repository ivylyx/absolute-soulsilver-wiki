'use strict';
const coachSource='https://play.pokemonshowdown.com/sprites/trainers/';
const trainerMatch=(b,q)=>!q||norm([b.name,b.badge,b.place,b.design,b.advice,b.plan,...b.team.flatMap(m=>[dex[m.id-1].name,m.form,m.item,ssFoe(m).ability,...m.moves,...m.moveIds.map(id=>skills[id-1]?.alias)])].join(' ')).includes(q);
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
 return `<div class="coachHead">${coachFace(b)}<div><small>${b.badge}　·　${full?locLink(b.place)||b.place:b.place}${full?'':'　·　'+b.team.length+' 只'}</small>
 <h2 ${full?'id="dialogTitle"':''}>${b.name}</h2></div><span class="tactic">${b.plan}</span>${full?'':boardAllButton()}</div>`;
}
const battleMoveIds={催眠粉:79,睡眠粉:79,诅咒:174,痛苦平分:220,空气斩:403};
const seenAt=(b,m)=>m.sec!=null?external(b.sources[0].url.replace(/([?&])t=[\d.]+/, '$1t='+m.sec),'出场 '+Math.floor(m.sec/60)+':'+pad(m.sec%60,2)):'';
const memberName=m=>m.form||dex[m.id-1].name;
function boardGroups(b){
 return unique(b.team.map(m=>m.rom)).map(id=>({
  id,indices:b.team.map((m,i)=>i).filter(i=>b.team[i].rom===id).sort((i,j)=>b.team[i].slot-b.team[j].slot)
 }));
}
function roster(b){
 const members=boardGroups(b).flatMap(g=>g.indices.map(i=>b.team[i]));
 return `<div class="roster">${members.map(m=>`<button data-detail="pokemon/${m.id}">${sprite(m.id,67)}<b>${memberName(m)}</b>${m.lv?`<small>Lv. ${m.lv}</small>`:''}</button>`).join('')}</div>`;
}
// 队位按原文件分组。试算仍接收 b.team 的索引，实况中换人的次序与队位并不总是一致。
const battleTrainers={15:'小纯',8:'小辉',35:'小椿',36:'丽香',65:'兰斯',66:'火箭队员',485:'亚普洛',479:'雅典娜'};
function battleMove(id,slot){
 if(!id)return `<span class="freeSlot" aria-label="招式 ${slot+1} 空位">空位</span>`;
 const s=skills[id-1];
 return `<button data-detail="move/${id}" title="${s.type} · ${s.category}" aria-label="招式 ${slot+1}　${s.name}，${s.type}系，${s.category}" style="--mv:${colors[s.type]||'var(--sub)'}">${s.name}</button>`;
}
function battleMember(b,i,full){
 const m=b.team[i],u=ssFoe(m),name=memberName(m);
 const item=ssItemName(u);
 const where=m.abilitySource==='form'?'形态唯一':m.ability?'实况或攻略':'推算';
 const note=m.configOnly?'仅配置':full?seenAt(b,m):'';
 const stat=ssMon(u).rawStats;
 const extra=full?`<div class="boardStats">
 <span title="${ssNatureText(u.nature)}">推算 · ${ssNLabel[u.nature]}　个体 ${u.iv[0]}　速度 ${stat.spe}</span>
 <div class="boardRefs"><button class="link" data-detail="trainer/${m.rom}" aria-label="查看训练家 ${m.rom} 号，原始队位 ${m.slot}">#${m.rom} · 队位 ${m.slot}</button>${note}</div></div>
 ${m.conflict?`<div class="boardNote">${esc(m.conflict)}</div>`:''}`:'';
 return `<div class="battleMon${full?' unit':''}" data-trainer="${m.rom}" data-slot="${m.slot}">
 <div class="boardMain">
 <button class="boardIcon" data-detail="pokemon/${m.id}" aria-label="查看${name}图鉴">${sprite(m.id,54)}</button>
 <div class="boardIdentity"><button data-open-profile aria-expanded="false" title="展开${name}的对战数据">${name}</button><b>Lv.${m.lv}</b><span class="boardTypes">${(m.types||ssDex(u).types).map(pill).join('')}</span></div>
 <a class="boardCalc" href="#calc/vs/${b.id}/${i}" aria-label="对${name}试算伤害">${ic('zap',13)}试算</a>
 <div class="boardGear">
 <span><small>特性</small>${u.ability}<em title="${where}">${where==='推算'?'推算':full?where:''}</em></span>
 <span><small>道具</small><button data-detail="${boardItemPath(u.item)}">${itemIcon(u.item,20)}${item}</button></span>
 ${m.configOnly&&!full?'<em>仅配置</em>':''}</div>
 </div>
 <div class="boardMoves" role="group" aria-label="${name}的四个招式槽">${m.moveIds.map(battleMove).join('')}</div>
 ${extra}${boardFold(b,i,stat)}</div>`;
}
function battleBoard(b,full=false){
 const groups=boardGroups(b),relay=b.id===16;
 const sections=groups.map(({id,indices},n)=>{
  const who=groups.length===1?b.name:relay?'第 '+(n+1)+' 战':battleTrainers[id]||'对手 '+(n+1);
  return (groups.length>1?`<div class="boardGroup"><b>${who}</b>${rawLink(id)}<small>${indices.length} 只</small></div>`:'')+
   `<div class="boardGrid" role="group" aria-label="${who}的队伍">${indices.map(i=>battleMember(b,i,full)).join('')}</div>`;
 }).join('');
 const repeatedMove=b.team.some(m=>repeated({moves:m.moveIds}));
 return `<div class="battleBoard">${sections}${repeatedMove?`<div class="boardNote">重复招式按 1.0 原槽位保留。 ${checkLink()}</div>`:''}</div>`;
}
function boardChanges(b){
 const mons=unique(b.team.filter(m=>!m.form).map(m=>dex[m.id-1])).filter(p=>changeFor(p).stats);
 return mons.length?`<div class="boardChanges"><small>改版种族值</small>${mons.map(p=>`<button class="link" data-detail="pokemon/${p.id}">${p.name} ${sum(p.stats)} ${delta(changeFor(p).net)}</button>`).join('')}</div>`:'';
}
function battleBody(b){
 const target=stageIndexForBattle(b);
 const note=b.sources.some(s=>s.url.includes('BV1fr4y1q7ym'))?'出场时间取自 70 君 1.0 实况。队伍与等级已对照摸鱼咕咕怪的 The End 实况，后者未标小版本。两次出场顺序可能不同。':'';
 return section('1.0 队伍配置 · '+b.team.length+' 只'+boardAllButton(),battleBoard(b,true)+boardChanges(b)+
 `<div class="sub boardEvidence">${gameMark()}　按原始队位排列，实际出场顺序可能不同。对手身份按实况与攻略核对。性格、个体值和标记为「推算」的特性按建队规则计算，速度按努力值 0、未计道具和场地的面板数值显示。${b.team.some(m=>m.configOnly)?'「仅配置」表示未核到实况出场。':''}${b.team.some(m=>m.form)?'特殊形态共用默认图标和图鉴链接。':''}</div>`)+
 section('本站分析与应对',battleReadout(b)+ssTeamLinks(b)+(target?`<a class="callout" href="${stageFightHash(target,b)}">${ic('flag',16)} ${b.name}战前 · 对策、可得精灵与道具 →</a>`:'')+`<p>${b.design}</p>`+tacticalPanel(b))+
 section('本站建议 · 换人和收尾',`<p>${b.advice}</p>`)+section('实况与攻略出处',`<div class="sub">${note} ${b.coach?external(coachSource+b.coach,'训练家图源'):''}</div><div class="battleSources">${battleSources(b)}</div>`);
}
function battleCard(b){
 return `<article class="card battleCard" data-battle="${b.id}">${battleHead(b)}${runState.wiki?'':battleFocus(b)}${battleBoard(b)}${!runState.wiki&&$('#battlePick')?.value===String(b.id)?battleReadout(b):''}
 <p><small>本站分析</small>　${b.design}</p>
 <div class="battleFoot">${external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'回看对战':'图文出处')}<a href="#team/vs/${b.id}">用我的队伍备战</a><button class="link" data-detail="battle/${b.id}">详情与对策 ${ic('arrow-right',16)}</button></div>
 </article>`;
}
// 保留原有对战详情编号，列表按通关顺序展示。
const battleOrder=[8,9,10,11,12,0,13,1,14,2,3,4,15,16,5,6,7,17,43,44,45,18,19,42,25,26,27,28,29,20,30,31,32,41,34,33,46,47,48,49,21,35,36,37,38,39,40,22,23,24];
function drawBattles(){
 pageBase('搜对手、精灵、特性、道具或招式',pick('battleKind',['全部对战','城都道馆','关都道馆','剧情对战','精灵联盟','后续强敌','白银山'])+
 '<select id="battlePick" aria-label="选择一场对战"></select>',
 `${gameMark()}<a href="#stages">阶段备战 →</a><a href="#trainers">训练家配置 →</a><a href="#checks">数据核对 →</a>`);
 const field=$('#q'),kind=$('#battleKind'),one=$('#battlePick');
 const choices=()=>battleOrder.map(i=>battles[i]).filter(b=>!kind.value||kind.value===b.group);
 const reset=()=>{
  one.innerHTML='<option value="">全部对手</option>'+choices().map(b=>`<option value="${b.id}">${b.name} · ${b.badge}</option>`).join('');
 };
 reset();
 if(!runState.wiki)one.value=String(stageFoe(playerStage(),null).id);
 kind.addEventListener('input',reset);
 field.addEventListener('input',()=>one.value='');
 one.addEventListener('input',()=>field.value='');
 one.addEventListener('change',()=>{
  if(one.value&&matchMedia('(max-width:720px)').matches){
   window.scrollBy(0,one.getBoundingClientRect().top-8);
  }
 });
 watch(q=>{
  const arr=choices().filter(b=>(one.value===''||b.id===+one.value)&&trainerMatch(b,q));
  return [arr,`<div class="battleGrid">${arr.map(battleCard).join('')}</div>`];
 });
}
