'use strict';
const timeRank=(before,no)=>!before?0:before===no?3:before<no?2:1;
const timeLabel=(before,no)=>['进度待核','第 '+before+' 段','此前可得','本段开放'][timeRank(before,no)];
function monClue(id,no){
 const path=pathFor(id,no);
 if(!path)return '进度待核';
 const g=stageChoiceFor.get(path.source),picked=selectedGift(path.source);
 const method=g?(picked&&picked!==path.origin?'限选已用':g.ids.length+' 选 1'):path.source.shiny?'固定闪光':specialMon(path.source)?'定点':path.chain.length?'从'+dex[path.origin-1].name+'培养':'直接';
 return (path.first>no?'第 '+path.first+' 段':path.first===no?'本段':'此前')+' · '+method;
}
function moveClue(m,no){
 const code=moveNumber(m.name),rows=supplyRows(m.name).filter(e=>e.machine);
 const e=rows.find(x=>code?x.machine!=='定点教学':x.machine==='定点教学');
 if(e?.before&&e.before<=no)return (code||'教学')+' · '+e.place;
 if(readyLevel(m,no).length)return '升级可学'+(code?' · '+code+(e?.before?' 第 '+e.before+' 段':' 待核'):'');
 if(rows.some(x=>x.before&&x.before<=no))return '有定点教学';
 if(code||rows.length)return (code||'教学')+' · '+timeLabel(e?.before,no);
 const facts=howLearn(m.id);
 return facts.level.length?'升级表 '+facts.level.length+' 种':facts.egg.length?'可遗传':'学习条件详见条目';
}
function searchWhen(category,v,no){
 switch(category){
  case '宝可梦':return pathFor(v.id,no)?.first;
  case '地点':return firstStop(v);
  case '招式':{
   const when=supplyRows(v.name).find(e=>e.machine&&e.before)?.before;
   return when&&when<=no?when:readyLevel(v,no).length?no:when;
  }
  case '道具':return supplyRows(v)[0]?.before;
  case '阶段备战':return v.no;
  case '关键对战':return stageIndexForBattle(v)?.no;
  case '行前提醒':return alertDates(v).includes(no)?no:v.before;
 }
}
function lookupContext(no){
 return `<div class="lookupContext">${runState.wiki?'Wiki · 全部记录，精确名称与编号优先':stageOf(no).name+'前 · 优先本段，后续结果折叠'}<a href="#spotlight">改版特色 ›</a></div>`;
}
function lookupDefault(s){
 if(runState.wiki)return `<h3>查原文件资料</h3><div class="quickLinks"><a href="#dex">全国图鉴</a><a href="#roads/wiki">道路与条件</a><a href="#skills">招式与遗传</a><a href="#battles">对战配置</a></div>`;
 const b=stageFoe(s,null),r=prepFor(s.no);
 return `<a class="result quickLink" href="#stages/${s.no}">${ic('flag',17)}${s.name}战前准备 <small>${s.label}</small>${ic('chevron-right',15)}</a>
 <h3>本段伙伴与地点</h3><div class="chips">${travelPicks(s,r).map(t=>pLink(t.id)).join('')}${unique(trailStops[s.no-1]).slice(-4).map(p=>locLink(p.name)).join('')}</div>
 <div class="quickLinks"><a href="#team/vs/${b.id}">检查对位</a><a href="#stages/${s.no}/prep/machines">本段机器</a></div>`;
}
// Editorial copy is deliberately separate from designNotes and raw ROM fields.
const spotlights31=[
 [15,'开荒','小虫也能抢节奏','适应力放大双针和毒击的本系伤害。前期靠速度 95 先打，等到对面钢系和厚物防增多，转做急速折返的换人手。'],
 [83,'开荒','大葱鸭不用等到后期','Lv.13 的燕返应付闪避，Lv.25 才有剑舞。双防扛不住连续攻击，先用队友的催眠或减攻创造空档。'],
 [203,'开荒','小松前的幽灵免疫','一般属性可以挡幽灵招式，适应力让物攻和特攻两边都有本系输出。先看对方有没有恶系打点，再找换入回合。'],
 [162,'开荒','让连击招式稳定发挥','选连续攻击。乱抓能打穿替身，种子机关枪和岩石爆击提供不同打点。速度提升到 105，遇到更快的先制手仍要先换下。'],
 [195,'中坚','让强化手白忙一场','纯朴配合双防各 105，适合接住对手强化后的攻击。用哈欠逼换，地震和攀瀑保留输出。自我再生需要另行遗传，四倍弱草要靠队友接。'],
 [405,'中坚','从小猫怪一路打到最后','小猫怪 Lv.9 学伏特替换，Lv.13 学疯狂伏特。前期威吓转场，进化后靠 120 物攻收尾。碰上地面系先换人，伏特替换会被挡下。'],
 [340,'中坚','单纯与龙之舞','龙之舞让单纯的攻击和速度收益放大，威吓带来的降攻也更重。先等威吓手退场，再找强化回合。野外抓来的泥泥鳅需要重新培育这招。'],
 [219,'晴天','自己开晴，自己输出','日照让火系输出更强，也让日光束省去蓄力。切天气时先看出手顺序和地面打点，晴天里的四倍弱水仍然危险。'],
 [465,'晴天','总和没变，打法完全不同','物攻升到 125，特攻降到 50。靠强力鞭打输出，用拍落拆道具。日照队友退场后可借叶绿素抢先手，没晴天时仍有耐久和麻痹粉。'],
 [470,'晴天','叶伊布留几个辅助位','剑舞、光合作用和补盲招式要争格子。缺续航就留回复，缺打点就加十字剪。物防高，特防只有 65，别让它去硬拼特攻手。'],
 [148,'不进化','让哈克龙留在队里','先比较两种形态的属性与招式，再决定进化时机。喜欢哈克龙的玩家也可以保留这个形态。'],
 [431,'不进化','把进化决定权留给玩家','进化改用月之石。可以先用魅力喵，再对照进化型的面板和招式决定这块石头要不要留给它。']
];
function spotlightTeaser(){
 return `<a class="card spotLead" href="#spotlight"><div><small>改版特色 · 本站选读</small><b>在绝银里翻身的宝可梦</b><span>适应力大针蜂、单纯鲶鱼王与晴天搭档 ›</span></div>${sprite(15,62)}</a>`;
}
function spotlightCard([id,theme,title,opinion]){
 const p=dex[id-1],c=changeFor(p),no=runState.no;
 const deltas=c.diff.map((v,i)=>v?axes[i]+' '+signed(v):'').filter(Boolean);
 return `<article class="card spotCard">
 <button class="spotName" data-detail="pokemon/${id}">${sprite(id,69)}<span><small>${theme} · #${pad(id)}</small><strong>${p.name} ›</strong></span></button>
 <h3>${title}</h3><div class="statSlip"><b>第四世代 → 绝银 1.0</b>
 <div>总和 ${sum(c.old.stats)} → ${sum(p.stats)} · ${deltas.join('，')||'六维不变'}</div>
 <div>${c.types?c.old.types.join('/')+' → '+p.types.join('/')+' · ':''}${c.abilities?c.old.abilities.join('/')+' → ':''}${p.abilities.join('/')}</div></div>
 ${buildAttribution(p)}
 <p><b>本站分析</b>　${opinion}</p>
 <div class="runTitle"><small>${runState.wiki?'查看完整数据与出处':monClue(id,no)}</small><button class="link" data-detail="pokemon/${id}">${runState.wiki?'查图鉴':'看培养路线'} ›</button></div>
 </article>`;
}
function drawSpotlight(){
 const filters=['全部','本段能养',...unique(spotlights31.map(r=>r[1]))];
 main.innerHTML=`<div class="spotIntro card"><b>在绝银里翻身的宝可梦</b>
 <p>从开荒到最后一战，看看哪些旧伙伴值得再带一次。${gameMark()}　${csv('pokemon_stats_past','第四世代数值')}　<a href="./about/" data-about>站长的话 ›</a></p>
 <div class="trailTabs">${filters.map(t=>`<button data-spot-filter="${t}">${t}</button>`).join('')}</div></div><div id="spotGrid"></div>
 <section class="card spotIntro"><h2>作者谈改版</h2><p>只摘录作者公开写过的想法。下列每条均可核对资料行号与原文件记录。</p>${Object.keys(designNotes).map(id=>`<details class="fold"><summary>${dex[id-1].name}</summary>${buildAttribution(dex[id-1])}${pLink(+id)}</details>`).join('')}</section>`;
 const show=filter=>{
  $$('[data-spot-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.spotFilter===filter));
  const rows=spotlights31.filter(([id,k])=>filter==='全部'||filter===k||filter==='本段能养'&&pathFor(id,runState.no)?.first<=runState.no);
  $('#spotGrid').innerHTML=rows.map(spotlightCard).join('')||empty('这一段还没遇到专题里的伙伴。');
 };
 for(const b of $$('[data-spot-filter]'))b.onclick=()=>show(b.dataset.spotFilter);
 show('全部');
}


const journalKey='ss-goals-v1';
const readJournal=()=>{const raw=read(journalKey,[]);return new Set(Array.isArray(raw)?raw.filter(k=>typeof k==='string'):[])};
let milestones=readJournal(),journalSaved=true;
const journalView={tab:'places',all:false,showDone:false};
const shinyTask=g=>'shiny/'+g.id+'/'+g.e.place;
const fightTask=b=>'battle/'+b.id;
const watchTask=r=>'watch/'+r.key;
const watchButton=r=>`<button class="link watchIt" data-watch="${esc(r.key)}" aria-pressed="${milestones.has(watchTask(r))}">${milestones.has(watchTask(r))?'已追踪':'＋ 追踪'}</button>`;
function writeJournal(key,value){
 if(value)milestones.add(key);else milestones.delete(key);
 write(journalKey,[...milestones]);
 const saved=read(journalKey,null);
 journalSaved=Array.isArray(saved)&&saved.includes(key)===value;
 for(const b of $$('[data-watch]')){
  const k='watch/'+b.dataset.watch;
  b.setAttribute('aria-pressed',milestones.has(k));
  b.textContent=!journalSaved?'未能保存':milestones.has(k)?'已追踪':'＋ 追踪';
 }
 if($('#collectNext'))collectionGoals();
 refreshHunt();
}
function huntGoals(){
 const groups=[['异色巡礼','shiny',shinyGroups.map(shinyTask),'处'],['挑战全记录','fights',battles.map(fightTask),'场'],['山顶三连战','fights',stageBook.slice(-3).map(s=>fightTask(battles[s.battle])),'场']];
 return groups.map(([title,filter,keys,unit])=>({title,kind:'hunt',filter,current:keys.filter(k=>milestones.has(k)).length,goal:keys.length,unit}));
}
function localGaps(no){
 const all=new Map();
 for(const r of collectionIndex().all){
  if(collectionHas(r))continue;
  const seen=new Set();
  for(const e of r.rows){
   if(!e.before||e.before>no||!primaryRecord(e)||e.detached||r.p&&specialMon(e)||seen.has(e.place))continue;
   seen.add(e.place);
   if(!all.has(e.place))all.set(e.place,[]);
   all.get(e.place).push(r);
  }
 }
 const list=[...all].map(([place,rows])=>({place,rows,here:trailStops[no-1].some(p=>p.name===place),seen:!!travel.seen[byPlace[place].id]}));
 return list.sort((a,b)=>Number(b.here)-Number(a.here)||Number(b.seen)-Number(a.seen)||b.rows.length-a.rows.length);
}
function huntLabel(g){
 return `<div class="huntHead"><span>${g.title}</span><b>${g.current} / ${g.goal}</b></div>${collectionMeter(g.current,g.goal,g.title)}`;
}
function huntRow(key,html,done=milestones.has(key)){
 return `<div class="huntRow" data-hunt-row="${esc(key)}"><div>${html}</div><button class="markHunt" data-achieve="${esc(key)}" aria-pressed="${done}">${done?'已完成':'标记完成'}</button></div>`;
}
function watched(){
 return collectionIndex().all.filter(r=>milestones.has(watchTask(r)));
}
function goalList(tab,no){
 const include=k=>journalView.showDone||!milestones.has(k);
 const show=when=>journalView.all||when>0&&when<=no;
 if(tab==='pinned'){
  const list=watched().filter(r=>journalView.showDone||!collectionHas(r));
  return `<p class="sub">在精灵、道具或技能机详情点「追踪」，这里会保留目标和获取条件。完成状态与下方收集记录同步。</p>`+list.map(r=>{
   const {e,before,evolved,origin}=collectionOrigin(r,no);
   const label=!before?'条件待核':before>no?'第 '+before+' 段':timeLabel(before,no);
   return `<div class="huntRow"><div><button class="link" data-detail="${r.path}">${r.p?sprite(r.id,38):bagIcon(r.name,28)}${r.name}</button> ${watchButton(r)}
   <small>${label} · ${e?locLink(e.place):'地点待核'} ${e&&r.p&&specialMon(e)?'· 特殊机会':''}${evolved?' · 从'+dex[origin-1].name+'培养':''}</small></div>
   <button class="markHunt" data-goal-own="${esc(r.key)}" aria-pressed="${collectionHas(r)}">${collectionHas(r)?'已收集':'标记收集'}</button></div>`;
  }).join('')+(list.length?'':'<small>暂无待追踪目标。</small>');
 }
 if(tab==='places'){
  const list=localGaps(no);
  return `<p class="sub">先看沿途和已到访地点。只统计有原文件依据的常规直接来源，限选与特殊定点另查。同一目标可能有多个地点。</p>`+
   recordsFold(list,({place,rows,here,seen})=>`<details class="fold"><summary>${place} · ${rows.length} 项${here?' · 沿途':seen?' · 到过':''}</summary>
   <button class="link" data-detail="list/${byPlace[place].id}">地点清单 ›</button>
   <div class="chips">${rows.map(r=>`<button class="link gapLink" data-detail="${r.path}">${r.p?sprite(r.id,36):bagIcon(r.name,22)}${r.code||''} ${r.name}</button>`).join('')}</div></details>`,5)+(list.length?'':'本段已知常规直接来源已收齐。');
 }
 if(tab==='visits'){
  const trips=returnTrips(no);
  return `<p class="sub">${stageOf(no).name}前 · 清单中已标记的回访与本段新开放的项目</p>${tripRows(trips)||'暂无待回访地点'} <a class="link" href="#explore">探索清单 ›</a>`;
 }
 const shiny=tab==='shiny';
 const head=huntLabel(huntGoals()[shiny?0:1]);
 const rows=shiny?shinyGroups.filter(g=>include(shinyTask(g))&&show(g.e.before)).map(g=>
  huntRow(shinyTask(g),`<a href="#guide/shiny/${g.id}">${shinyImage(g.id,40)}${dex[g.id-1].name} ›</a><small>${g.e.place} · ${shinyIV(g.e)} · ${g.e.before?'第 '+g.e.before+' 段':'进度待核'}</small>`)):
  battleOrder.map(i=>battles[i]).filter(b=>include(fightTask(b))&&show(stageIndexForBattle(b)?.no)).map(b=>huntRow(fightTask(b),
  `<button class="link" data-detail="battle/${b.id}">${b.name} · ${b.badge}</button><small>第 ${stageIndexForBattle(b).no} 段 · ${b.place} · <a href="#team/vs/${b.id}">队伍对位 ›</a></small>`));
 return head+`<p class="sub">${shiny?'记录已取得的固定异色，独立于普通图鉴。进度待核的事件可在全部记录中查阅。':'单场记录独立于主线进度，打完支线不会推进阶段。'} 勾选仅用于本站成就。</p>`+(rows.join('')||'当前范围已无待办。');
}
function refreshHunt(){
 const host=$('#hunt');if(!host)return;
 const tab=journalView.tab,no=journalView.all&&tab!=='pinned'?stageBook.length:runState.no;
 const pins=watched().filter(r=>!collectionHas(r)).length;
 const old=$('.huntList',host),scroll=host.dataset.view===tab?old?.scrollTop:0;
 host.dataset.view=tab;
 host.innerHTML=`<div class="trailHead"><strong>探索目标</strong><small>${!journalSaved?'记录未能保存':journalView.all&&!['visits','pinned'].includes(tab)?'全部记录':playerStage().name+'前'}</small></div>
 <div class="trailTabs">${[['places','按地点补漏'],['pinned','追踪 '+pins],['shiny','定点异色'],['fights','强敌'],['visits','回访']].map(([id,t])=>`<button data-hunt="${id}" aria-pressed="${tab===id}">${t}</button>`).join('')}</div>
 <div class="huntOptions">${!['visits','pinned'].includes(tab)?`<label><input type="checkbox" data-hunt-all ${journalView.all?'checked':''}>全部进度</label>`:''}
 ${['pinned','shiny','fights'].includes(tab)?`<label><input type="checkbox" data-hunt-done ${journalView.showDone?'checked':''}>含已完成</label>`:''}</div>
 <div class="huntList">${goalList(tab,tab==='visits'?runState.no:no)}</div>`;
 if(scroll)$('.huntList',host).scrollTop=scroll;
}
function openHunt(tab){
 journalView.tab=tab;refreshHunt();
 if($('#hunt'))$('#hunt').scrollIntoView({block:'nearest'});
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if(d.watch)writeJournal('watch/'+d.watch,!milestones.has('watch/'+d.watch));
 if(d.hunt)openHunt(d.hunt);
 if(d.achieve)writeJournal(d.achieve,!milestones.has(d.achieve));
 if(d.goalOwn){
  const r=collectionIndex().byKey.get(d.goalOwn);if(r)collectionMark(r,!collectionHas(r));
 }
});
document.addEventListener('change',e=>{
 if(e.target.hasAttribute('data-hunt-all'))journalView.all=e.target.checked;
 else if(e.target.hasAttribute('data-hunt-done'))journalView.showDone=e.target.checked;
 else return;
 refreshHunt();
});
window.addEventListener('storage',e=>{
 if(e.key===journalKey||e.key===null){milestones=readJournal();collectionRefresh()}
});
