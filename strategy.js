'use strict';
// Calculations are about an individual matchup, not a simulation of the NPC's choices.
function selectedGift(e){
 if(!e||!stageChoiceFor.has(e))return 0;
 const t=travelLists[byPlace[e.place].id].find(task=>task.options?.length&&task.rows.includes(e));
 const id=t&&travel.marks[t.key];
 return Number.isInteger(id)?id:0;
}
function keyThreat(b){
 const t=tacticPlans[b.id];
 const index=b.team.findIndex(m=>m.rom===t.rom&&m.slot===t.slot);
 return {t,index,mon:b.team[index],move:skills[t.move-1]};
}
function viableReply(r){
 return !!r.go?.hi&&(r.incoming<1||r.first&&r.go.ko===1&&!r.priority)&&r.offense>=.5;
}
function strategyRows(b,matrix){
 const {index}=keyThreat(b);
 return matrix.map((rows,i)=>{
  const best=rows.find(viableReply)||rows[0];
  const weak=!rows.some(viableReply);
  return {i,rows,best,weak,main:i===index};
 }).sort((a,b)=>Number(b.main)-Number(a.main)||Number(b.weak)-Number(a.weak)||a.i-b.i);
}
function recruitPlan(b,target){
 const s=stageIndexForBattle(b),cap=ssMax(b),raw=b.team[target];
 const options=tacticPlans[b.id].options.slice(0,3);
 const list=[];
 for(const [key] of options){
  const r=tacticRoutes[key],src=tacticSource(r),chosen=selectedGift(src);
  if(!src||!src.before||src.before>s.no||r.need>cap||ssParty.some(u=>u.id===r.id)||chosen&&chosen!==r.root)continue;
  if(r.proof?.some(a=>a[2]>s.no))continue;
  const u=ssUnit(r.id,cap,{ability:pveChosenAbility(r.id),moves:[r.move]});
  const hit=ssMatch(u,ssFoe(raw),0,b);
  if(!hit.go?.hi||hit.offense<.3)continue;
  const easy=!r.proof?.length&&!specialMon(src)&&!r.tm;
  const score=Number(viableReply(hit))*3+Number(easy)*.55+hit.score;
  list.push({key,r,hit,easy,score});
 }
 return list.sort((a,b)=>b.score-a.score)[0];
}
function matchAdvice(b,matrix){
 const sorted=strategyRows(b,matrix),core=sorted[0];
 if(!core)return '';
 const {mon,move}=keyThreat(b);
 const gap=sorted.find(q=>q.weak);
 const reply=({best:r,i,weak})=>{
  const {go,risk}=r;
  const pace=!go?.hi?'缺少有效直伤':r.priority?'留意先制招式':r.first?'我方先手':r.foe===r.speed&&go.m.priority===risk?.m.priority?'同速':'对方可能先手';
  const line=!go?.hi?'建议换人或用变化招式':`${ssName(r.u)} · ${go.m.name} ${ssPercent(go)}`;
  return `<div class="replyLine"><span>${sprite(r.v.id,41)}</span><div><strong>${memberName(b.team[i])}</strong>　${pace}
   <p>${line}</p><small>${risk?.hi?'防 '+risk.m.name+' · 我方受伤 '+ssPercent(risk):'未算出有效反击，注意控场'}${weak?' · 对攻有风险':''}</small></div>
   <a href="#calc/fight/${b.id}/${i}/${r.idx}">试算 ›</a></div>`;
 };
 const patch=gap&&recruitPlan(b,gap.i);
 const danger=unique(sorted.filter(x=>x.weak).map(x=>memberName(b.team[x.i])));
 const riskTypes=unique(b.team.flatMap(v=>v.moveIds).map(i=>skills[i-1]).filter(m=>m?.power&&ssParty.every(u=>ssDefense(m.type,u)>=1)&&ssParty.some(u=>ssDefense(m.type,u)>1)).map(m=>m.type));
 return `<div class="replyBrief"><b>重点防 ${memberName(mon)} · ${skillLink(move)}</b>
 ${reply(core)}
 ${danger.length?`<p>难以正面对攻　${danger.join('、')}</p>`:''}
 ${riskTypes.length?`<p>队里没人抵抗对方的${riskTypes.join('、')}系攻击，换入前先看覆盖招式。</p>`:''}
 ${patch?`<div class="patchBox"><strong>${patch.easy?'沿途补强':'备选对策'} · 对付${memberName(b.team[gap.i])}</strong>
 <div>${pLink(patch.r.id)} ${skillLink(skills[patch.r.move-1])} ${ssPercent(patch.hit.go)}</div>
 <small>${locLink(patch.r.place)} · ${dex[patch.r.root-1].name}起练 · 按 Lv.${ssMax(b)} 试算${patch.hit.incoming>=1?'，不能硬吃反击':''}</small>
 <details><summary>培养条件与原文件依据</summary>${tacticMember(patch.key,'试算只考虑这个打点，留意其他对手。',ssMax(b))}</details>
 <button class="link" data-ss-recruit="${esc(patch.key)}" data-fight-level="${ssMax(b)}">${ssParty.length===6?'替换一名队员':'加入队伍试算'} ›</button></div>`:''}
 ${sorted.length>1?`<details><summary>其余 ${sorted.length-1} 个对位</summary>${sorted.slice(1).map(reply).join('')}</details>`:''}
 <small>本站估算 · 按队内当前等级与配招比较。缺少能打掉一半体力且能承受反击或抢先击倒的队员时提示风险。未模拟换人、命中、控场和联防。</small></div>`;
}
function battleFocus(b){
 const {mon,move}=keyThreat(b);
 return `<div class="keyThreat">${sprite(mon.id,43)}<div><small>本站分析 · 留意${mon.configOnly?'（仅配置）':''}</small><b>${memberName(mon)} · ${skillLink(move)}${mon.itemId?' · '+mon.item:''}</b></div></div>`;
}
function battleReadout(b){
 return `<div class="personalBattle" data-scout="${b.id}">${runState.wiki?'':ssParty.length?teamReadout(b):`<a href="#team/vs/${b.id}" class="callout">录入队伍，查这场的首发、对位和补强 ›</a>`}</div>`;
}
function refreshPartyViews(){
 const panel=$('[data-scout]',detail);
 if(panel)panel.outerHTML=battleReadout(battles[+panel.dataset.scout]);
 const supply=$('[data-plan-move]',detail);
 if(supply)supply.outerHTML=moveAdvice(skills[+supply.dataset.planMove-1]);
}
