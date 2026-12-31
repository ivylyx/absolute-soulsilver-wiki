'use strict';
const ssSpeed=(u,weather,wind=false)=>{
 const field=ssField({weather,tailA:wind});
 return SS4.getFinalSpeed(ssGen,ssMon(u),field,field.attackerSide);
};
const ssDoubles=b=>[4,8,14,20].includes(b.id)||/双打/.test(b.badge);
const ssOrder=(x,y)=>x===y?'同速':x>y?'更快':'更慢';
const ssEff=x=>(Math.round(x*100)/100)+'×';
const ssRows=(a,d,opts)=>unique(a.moves).map(id=>ssHit(a,d,id,opts)).filter(h=>!h.skip).sort((x,y)=>y.ko-x.ko||y.lo-x.lo||y.hi-x.hi);
function ssMatch(u,v,idx,b){
 const weather=ssTeam.weather==='auto'||[u,v].some(t=>['Air Lock','Cloud Nine'].includes(ssBridge.abilities[t.ability]))?ssWeatherFor(u,v):ssTeam.weather;
 const opts={weather,doubles:ssDoubles(b)};
 const go=ssRows(u,v,opts)[0],replies=ssRows(v,u,opts).sort((x,y)=>y.hi-x.hi),risk=replies[0];
 const speed=ssSpeed(u,weather),foe=ssSpeed(v,weather);
 const tie=(go?.m.priority||0)===(risk?.m.priority||0);
 const faster=tie?speed>foe:(go?.m.priority||0)>(risk?.m.priority||0);
 const offense=go?go.lo/go.hp:0,incoming=risk?risk.hi/risk.hp:0;
 const score=Math.min(1,offense)*1.4-Math.min(1.6,incoming)+(faster?0.22:0)+(go?.ko||0)*(faster?1:0.4)-(!faster&&incoming>=1?0.85:0);
 return {u,v,idx,go,risk,speed,foe,score,weather,offense,incoming,first:faster,priority:replies.find(h=>h.hi&&h.m.priority>(go?.m.priority||0)),d:v};
}
function ssMatchTeam(b){
 return b.team.map(m=>{
  const v=ssFoe(m);
  return ssParty.map((u,i)=>ssMatch(u,v,i,b)).sort((a,b)=>b.score-a.score);
 });
}
function ssSlotBench(b){
 return `<section class="card ssRoster">
 <div class="ssHeading"><h2>出战阵容 <small>${ssParty.length} / 6</small></h2><span class="ssHint">${!ssSaved?'无法保存，刷新会丢失':ssParty.length?'点队员调整配招':'点击空位添加'}</span></div>
 <div class="ssSix">${Array.from({length:6},(_,i)=>{
  const u=ssParty[i];
  return u?`<button data-ss-seat="${i}" class="ssSeat"><small>${i===0?'首位':'#'+(i+1)}</small>${sprite(u.id,72)}
   <b>${ssName(u)}</b><span>Lv.${u.lv} · 速 ${ssMon(u).rawStats.spe}</span><div>${ssTags(u)}</div></button>`:
   `<button data-ss-empty="${i}" class="ssSeat ssVacant" aria-label="添加队员 · 空位 ${i+1}">${ic('plus',23)}<span>${i===ssParty.length?'添加队员':'空位 '+(i+1)}</span></button>`;
 }).join('')}</div>
 <div class="ssMini">${ssParty.length?'首位可在队员编辑中调整。面板速度未计道具、特性与天气。':'先添加自己的宝可梦，或 <button class="link" data-ss-ideas>从战前候选加入 ↓</button>。默认按本场对手最高等级。'} 队伍仅保存在此浏览器。</div></section>`;
}
function ssEnemyBar(b,i,attr){
 return `<div class="ssEnemies">${b.team.map((m,j)=>`<button data-${attr}="${j}" aria-pressed="${j===i}" aria-label="${memberName(m)} · 第 ${j+1} 位">${sprite(m.id,58)}<b>${memberName(m)}</b><small>Lv.${m.lv}</small></button>`).join('')}</div>`;
}
function ssFoeInfo(v,raw=true){
 const meta=foeData[v.rom]?.[v.slot-1];
 if(!meta)return '';
 return `<div class="ssMini">${rawLink(v.rom)} · 队位 ${v.slot} · 难度 ${meta.d}　${gameMark()}<br>${raw?'推算':'原始推算'}　个体 ${meta.iv} · 努力 0 · ${ssNatureText(meta.nature??12)} · 特性槽 ${meta.ability||'待核'}${v.observed?'（另有形态或实况依据）':''}</div>`;
}
function ssVsSummary(b,matrix){
 const lead=matrix[0]?.[0];
 if(!lead)return '';
 const alt=matrix.map((rows,i)=>({top:rows[0],second:rows[1],i})).filter(x=>x.i>0&&x.top.offense>0&&x.top.score>-.45)
  .sort((x,y)=>(y.top.score-(y.second?.score??0))-(x.top.score-(x.second?.score??0)))[0];
 const danger=!lead.go?.hi||lead.incoming>=1&&!(lead.first&&lead.go?.ko===1);
 return `<div class="ssSummary">
  <div>${sprite(lead.u.id,50)}<span><small>${danger?'首发需谨慎':'首发候选'} · 对位 ${ssName(lead.v)}</small><b>${ssName(lead.u)}</b>${lead.go?.hi?' · '+lead.go.m.name+' '+ssPercent(lead.go):' · 缺少有效攻击'}</span></div>
  <div>${alt?sprite(alt.top.u.id,50):ic('info',22)}<span><small>${alt?'留给后排 · '+ssName(alt.top.v):'换人提醒'}</small>${alt?`<b>${ssName(alt.top.u)}</b> · ${alt.top.go.m.name} ${ssPercent(alt.top.go)}`:ssParty.length===1?'再加入队员可对比备选。':'本场暂无明确的后排优势。'}</span></div></div>
  <p class="ssMini">本站分析 · 按列表中的首只对手估算，实战顺序可能不同。候选综合伤害下限、受伤上限、速度与招式优先度，保留建议优先考虑替补差距。${ssDoubles(b)?'双打只比较单个对位，另需考虑集火。':''}</p>`;
}
function ssPairCard(r,no){
 const {u,go,risk,speed,foe,idx}=r;
 return `<div class="ssPair">
 <div class="ssPairWho">${sprite(u.id,50)}<span><b>${ssName(u)}</b> <small>Lv.${u.lv}</small><small class="${speed>foe?'ssSafe':''}">速 ${speed} / ${foe} · ${ssOrder(speed,foe)}${r.weather?' · '+ssWeather[r.weather]:''}</small><small>${pveRisk(r)}</small></span></div>
 <div class="ssPairHits">${[[go,'进攻'],[risk,'承伤']].map(([h,name])=>`<div><small>${name}</small>${h?skillLink(h.m):'无直接估算'}<b class="${h?.hi>=h?.hp&&h?.ko>0?(name==='进攻'?'ssSafe':'ssRisk'):''}">${h?ssPercent(h):'—'}</b></div>`).join('')}</div>
 <a href="#calc/fight/${ssTeam.battle}/${no}/${idx}" class="link">试算 ${ic('chevron-right',14)}</a>
 </div>`;
}
function ssMatchPanel(b,matrix){
 const i=ssTeam.enemy,v=ssFoe(b.team[i]);
 const rows=matrix[i],threat=new Map();
 for(const r of rows)if(r.risk?.hi){const h=r.risk,id=h.id;threat.set(id,[...(threat.get(id)||[]),ssName(r.u)])}
 return `<section class="ssPanel card">
 <div class="ssHeading"><h2>逐只对位</h2>${ssSelect('weather',[['auto','按入场特性'],...ssOptDict(ssWeather)],ssTeam.weather,'备战天气')}</div>
 ${ssEnemyBar(b,i,'ss-enemy')}
 <div class="ssInfoBar"><b>${ssName(v)}</b> ${ssTags(v)}<span>${v.ability} · ${itemIcon(v.item)}${ssItemName(v)}</span></div>
 <div class="chips">${v.moves.map(id=>skillLink(skills[id-1])).join('')}</div>
 ${ssFoeInfo(v)}
 ${rows.length?`<div class="ssThreats">${[...threat].map(([id,list])=>`<div>${ic('swords',14)} ${skillLink(skills[id-1])} 对 ${list.join('、')} 的估算伤害最高</div>`).join('')||'对手缺少可估算的直接攻击。'}</div>
 ${rows.map(r=>ssPairCard(r,i)).join('')}<p class="ssMini">百分比以目标满血为基准，比较当前配招中最有威胁的一击。快慢只比速度，先制招式可改变行动顺序。变化招式和未核实的特殊招式另查。</p>`:
 `<a class="ssWide" href="#calc/vs/${b.id}/${i}">用示例队员试算 ${ic('arrow-right',15)}</a>`}
 <button class="link ssSee" data-detail="battle/${b.id}">查看本场打法和实况 ${ic('chevron-right',14)}</button></section>`;
}
function ssTypePanel(){
 if(!ssParty.length)return '<section class="ssPanel card">添加队员后，将按实际属性、特性和伤害招式检查队伍。</section>';
 const mons=ssParty.map(u=>({u,mon:ssMon(u)}));
 const moves=mons.flatMap(({u,mon})=>u.moves.map(i=>skills[i-1]).filter(m=>m.category!=='变化'&&!ssUnsupported[m.id]&&![49,69,82,101,162,283].includes(m.id)).map(m=>{
  const type=u.ability==='一般皮肤'?'一般':m.id===237?ssZhType(SS4.Stats.getHiddenPower(ssGen,mon.ivs).type):m.type;
  return {u,m,type};
 }));
 const rows=ssTypeNames.map(t=>{
  const mult=ssParty.map(u=>ssDefense(t,u)),hit=moves.filter(v=>ssFactor(v.type,[t])>1);
  return {t,mult,hit,weak:mult.filter(n=>n>1).length,resist:mult.filter(n=>n<1).length};
 });
 const weak=rows.filter(x=>x.weak>=2).sort((a,b)=>b.weak-a.weak);
 const gaps=rows.filter(x=>!x.hit.length);
 return `<section class="card ssPanel">
 <h2>共同弱点与打击面</h2>
 <div class="ssTypeSummary"><b>两只以上怕</b> ${weak.map(x=>`<span>${pill(x.t)} ${x.weak} 只</span>`).join('')||'暂未发现'} </div>
 <div class="ssTypeSummary"><b>缺少克制招式</b> ${gaps.map(x=>pill(x.t)).join('')||'已覆盖全部属性'}</div>
 <p class="ssMini">${gameMark()}　依本版相克表，左侧统计怕该属性和可抵抗的队员，右侧统计能对单一属性造成加成的招式。含 1.3 倍特殊倍率。点击查看明细。</p>
 <details class="ssTypeNote"><summary>本版的 4 处基础倍率变动</summary><p>幽灵、恶攻击钢系都是 1 倍。钢对格斗、毒对水都是 1.3 倍，后两项不单独触发“效果绝佳”判定。</p></details>
 <div class="ssChartTop"><span>属性</span><span>弱点</span><span>抵抗</span><span>打击招式</span></div>
 ${rows.map(({t,mult,hit,weak,resist})=>`<details class="ssTypeRow"><summary>${pill(t)}<b class="${weak>=2?'ssRisk':''}">${weak}</b><b class="${resist?'ssSafe':''}">${resist}</b><span>${hit.length||'缺少'} ${ic('chevron-down',13)}</span></summary>
  <p>防守　${mult.map((v,i)=>ssName(ssParty[i])+' '+ssEff(v)).join('、')}</p>
  <p>进攻　${hit.map(o=>ssName(o.u)+' '+skillLink(o.m)+' '+ssEff(ssFactor(o.type,[t]))).join('、')||'当前没有属性优势招式'}</p></details>`).join('')}
 <p class="ssMini">防守包含常见属性免疫和减伤特性。进攻按伤害招式的基础属性，变化、固定伤害和无法判断的招式不计，天气与道具改变招式属性时以试算为准。</p></section>`;
}
function ssIdeas(b){
 const s=stageIndexForBattle(b),picks=tacticPlans[b.id].options,cap=ssMax(b);
 const candidates=picks.map(([k,n])=>{
  const r=tacticRoutes[k],src=tacticSource(r);
  if(!src||src.before>s.no||r.need>cap||ssParty.some(u=>u.id===r.id))return null;
  const lock=travelLists[byPlace[r.place].id].find(t=>t.options?.includes(r.root)&&t.rows.includes(src));
  const chosen=lock&&travel.marks[lock.key];
  if(Number.isInteger(chosen)&&chosen!==r.root)return null;
  const fit=ssParty.length?unique(ssParty.flatMap(u=>ssDex(u).types)).filter(t=>dex[r.id-1].types.includes(t)).length:0;
  const help=ssTypeNames.filter(t=>ssParty.filter(u=>ssDefense(t,u)>1).length>=2&&ssDefense(t,ssUnit(r.id,cap,{ability:pveChosenAbility(r.id)}))<1);
  return {k,r,src,n,help,score:help.length*3-fit};
 }).filter(Boolean).sort((x,y)=>y.score-x.score);
 return `<section class="card ssPanel ssSuggest">
 <div class="ssHeading"><h2>战前补员</h2>${stageLink(s.no,'查全部资源')}</div>
 <p class="ssMini">${s.name}战前 · 优先补共同弱点。路线按推荐流程，需另行练级，互斥奖励按清单选择过滤。</p>
 ${candidates.map(({k,r,src,n,help})=>`<div class="ssIdea">
 <div>${pLink(r.id)} ${skillLink(skills[r.move-1])}<button class="ssAdd" data-ss-recruit="${esc(k)}">${ic('plus',15)} ${ssParty.length>=6?'替换':'加入'}</button></div>
 <p>${help.length?'按推荐特性可减免'+help.join('、')+'系攻击。':''}${n}</p>
 <details><summary>${r.place}${r.root===r.id?'':' · '+dex[r.root-1].name+'进化'} · ${src.documented?'流程记录':'路线推定'}</summary>${tacticMember(k,n,cap,b)}</details>
 </div>`).join('')||'<p class="ssMini">本场推荐的队员已在队中，或互斥路线不可用。可在阶段备战查更多选择。</p>'}
 </section>`;
}
function ssTMs(b){
 const stage=stageIndexForBattle(b),book=byCheckpoint(stage.no);
 const list=[];
 for(const [name,records] of book.machines){
  const code=moveNumber(name),m=skills[machines[code]-1];if(!code||!m)continue;
  const holders=ssParty.filter(u=>ssCompat(u).includes(code)&&!u.moves.includes(m.id));
  if(ssParty.length&&!holders.length)continue;
  const good=m.category==='变化'?[]:b.team.filter(v=>ssDefense(m.type,ssFoe(v))>1);
  list.push({code,m,holders,good,e:records[0],rank:good.length*100+(m.power||0)});
 }
 list.sort((a,b)=>b.rank-a.rank);
 return `<section class="card ssPanel ssTMs"><h2>本阶段可得的学习器 <small>${list.length}</small></h2>
 <p class="ssMini">${ssParty.length?'仅列队内有成员可学、尚未配置的机器。':'加入队员后可筛出适配的招式。'}按对本场的属性优势排序，使用前请确认是否需要保留。</p>
 ${list.length?recordsFold(list,({code,m,holders,good,e})=>`<div class="ssMachine"><div>${itemIcon(code)}<b>${code}</b> ${skillLink(m)} ${pill(m.type)} ${locLink(e.place)}</div>
 <small>${good.length?'可打 '+good.map(memberName).join('、')+' 的属性弱点':'请结合战术选择'} · ${e.documented?'流程记录':'路线推定'}</small>
 ${holders.map(u=>`<button class="ssAdd" data-ss-equip="${ssParty.indexOf(u)}" data-teach="${m.id}">${ic('plus',13)} ${ssName(u)}</button>`).join('')}
 <details><summary>取得方式及来源</summary>${routeNotes(e,m.name)}　${stageCitations(e,m.name)}</details></div>`,5):'<p class="ssMini">暂无匹配机器。可调整队伍，或查看阶段备战中的定点教学。</p>'}</section>`;
}
function drawTeam(){
 const b=battles[ssTeam.battle],s=stageIndexForBattle(b),matrix=ssMatchTeam(b);
 const mode=ssTeam.sub,body=mode==='types'?ssTypePanel():mode==='supply'?ssTMs(b):ssMatchPanel(b,matrix);
 const options=[['match','对位分析'],['types','属性盲点'],['supply','技能机']];
 main.innerHTML=ssLinks()+`<div id="ssTeam">
 <section class="card ssTarget">${coachFace(b)}<div><label>备战对手 · ${s.label} · ${b.place}${ssChooseBattle(b.id,'challenge')}</label></div>
 <a href="${stageFightHash(s,b)}">阶段备战 ${ic('arrow-right',14)}</a></section>
 ${ssSlotBench(b)}
 <div class="ssColumns"><div>
 <div class="ssTabs">${options.map(([id,n])=>`<button data-ss-tab="${id}" aria-pressed="${mode===id}">${n}</button>`).join('')}</div>
 ${mode==='match'&&ssParty.length?`<div class="card ssPanel">${ssVsSummary(b,matrix)}${matchAdvice(b,matrix)}</div>`:''}
 ${body}</div><div>${ssIdeas(b)}${mode==='supply'?ssMatchPanel(b,matrix):''}${ssModelSources()}</div></div></div>`;
}
function ssChangeBattle(id){
 ssTeam.battle=id;ssTeam.enemy=0;ssTeam.sub='match';ssTeam.weather='auto';
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el||ssEditor.open)return;
 const a=el.dataset;
 if('ssIdeas'in a)$('.ssSuggest').scrollIntoView({block:'start'});
 if(a.ssJoin)ssJoin(+a.ssJoin);
 if(a.ssRecruit)ssJoin(tacticRoutes[a.ssRecruit].id,tacticRoutes[a.ssRecruit],+a.fightLevel||ssDefaultLevel());
 if(a.ssSeat)ssOpenEditor({at:+a.ssSeat,unit:ssParty[+a.ssSeat]});
 if(a.ssEmpty)ssOpenEditor({});
 if(a.ssEquip){
  const u=ssCopy(ssParty[+a.ssEquip]),last=u.moves[3];u.moves=[+a.teach,...u.moves].slice(0,4);
  ssOpenEditor({at:+a.ssEquip,unit:u,teaching:'已预填'+skills[+a.teach-1].name+(last?'，替换原第四招'+skills[last-1].name:'')+'。确认保存才会更新配招。'});
 }
 if(a.ssTab){ssTeam.sub=a.ssTab;drawTeam()}
 if(a.ssEnemy){ssTeam.enemy=+a.ssEnemy;drawTeam()}
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.ssSelect;
 if(k==='challenge'){ssChangeBattle(+e.target.value);drawTeam()}
 if(k==='weather'){ssTeam.weather=e.target.value;drawTeam()}
});
