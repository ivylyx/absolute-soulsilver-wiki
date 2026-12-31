'use strict';
// The saved run belongs to this browser. Individual lists can preview any checkpoint.
function viewSwitch(local=false){
 return `<div class="runSwitch" role="group" aria-label="${local?'详情':'网站'}阅读模式">
 ${['攻略','Wiki'].map((name,i)=>`<button data-reading="${i}" aria-pressed="${runState.wiki===!!i}">${name}</button>`).join('')}</div>`;
}
function runBar(){
 const s=playerStage();
 const opts=journeys.map((name,i)=>`<optgroup label="${name}">${stageList(i).map(c=>`<option value="${c.no}" ${c===s?'selected':''}>${c.no} · ${c.name}前</option>`).join('')}</optgroup>`).join('');
 return `<div class="runBar"><div class="wrap">${viewSwitch()}
 <label>${ic('flag',15)}<span>${runState.saved?'当前进度':'未保存'}</span><select aria-label="设置实际游戏进度" id="runStage">${opts}</select></label>
 </div></div>`;
}
function refreshReading(){
 const page=state.page,wasOpen=detail.open,hash=location.hash;
 const wasBuilds=page==='dex'&&$('#buildPanel:not([hidden])');
 state.limit=guideLimit();
 if(page==='atlas'&&!wasOpen&&/^#(atlas|original|illustrated)\/before\//.test(hash))history.replaceState(history.state,'','#atlas');
 if(page==='stages'){
  header();drawStages();
  if(wasOpen)render();
 }else{
  if(page==='atlas'&&runState.wiki&&hash.includes('/before/'))state.limit=0;
  state.page='';render();
  if(wasBuilds&&wasOpen)$('#buildEntry')?.setPanel(true,history.state?.base?.split('/')[2]);
 }
 if(wasOpen)detail.scrollTop=0;

}
function setRun(no){
 saveRun(no);
 if(state.page==='stages'&&stageProgress.current!==+no){
  stageProgress.tab='plan';location.hash='#stages/'+no;
 }else refreshReading();
}
document.addEventListener('change',e=>{
 if(e.target.id==='runStage')setRun(+e.target.value);
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-start-run]')&&!runState.started)saveRun(1);
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if(d.reading!==undefined&&!!+d.reading!==runState.wiki){
  runState.wiki=!!+d.reading;write('ss-view-v2',runState.wiki?'wiki':'guide');
  if(state.page==='roads'&&!detail.open)history.replaceState(null,'','#roads');
  refreshReading();
 }
 if(d.runHere)setRun(+d.runHere);
 if(d.prepJump){
  const next=$('#stageTabs [data-prep="'+d.prepJump+'"]');
  next?.click();
  const group=d.choiceGo&&$('[data-choice-script="'+d.choiceGo+'"]');
  if(group){group.open=true;jumpStageSection(group)}
  else if(!['roster','plan'].includes(d.prepJump))jumpStageSection($('#stagePane'));
 }
});
function runPreview(s){
 if(s.no===runState.no)return '';
 return `<div class="previewRun">预览第 ${s.no} 段 <a href="#stages/${runState.no}">回到当前进度</a><button data-run-here="${s.no}">设为当前</button></div>`;
}
const fieldPicks={
 1:[[179,'Lv.8 学电击，打第一馆的飞行系。'],[92,'夜里上塔抓，先用催眠术争取换人回合。'],[403,'夜里更常见。挑威吓，Lv.9 学伏特替换。']],
 2:[[203,'一般属性免疫幽灵招式，留心对手的其他打点。'],[58,'威吓压低物攻，打不动也能换下。'],[37,'Lv.15 奇异之光争取回合，Lv.24 学喷射火焰。']],
 3:[[81,'Lv.15 电磁波控速，后续能进化成自爆磁怪。'],[83,'Lv.13 燕返稳定命中，Lv.25 剑舞补输出。'],[417,'撒娇削物攻，疯狂伏特收尾要算反伤。']],
 4:[[228,'火、恶双属性补打点，注意别硬接地面招式。'],[359,'挑衅封变化招式，Lv.25 剑舞要找安全回合。'],[246,'先用岩崩。Lv.55 才进化到最终形态，适合提前养。']],
 5:[[459,'降雪能切换天气。Lv.26 冰砾可以先手收尾。'],[227,'物理对局找机会撒菱，别硬接火、电招式。'],[220,'Lv.24 冰砾补刀，挑厚脂肪减轻火、冰伤害。']],
 6:[[114,'冲浪上湖心岛。Lv.33 学原始之力后升级进化。'],[214,'Lv.34 近身战打物理爆发，降防后及时换下。'],[258,'打算养巨沼怪可以在这里补抓，留意四倍弱草。']],
 7:[[63,'为胡地提前准备。先养到进化，别指望凯西直接主攻。'],[285,'想留蘑菇孢子，让蘑蘑菇到 Lv.45 学会后再进化。']],
 8:[[318,'挑加速，先避开先制招式再考虑连续进攻。'],[280,'Lv.23 冥想，打特殊攻击手时找机会强化。']],
 9:[[131,'冰冻光束打龙系，再用冰砾收尾。']]
};
function travelPicks(s,r){
 const list=[];
 for(const [id,reason] of fieldPicks[s.no]||[]){
  const path=r.regular.get(id);
  if(path?.first===s.no)list.push({id,reason,path,fresh:true});
 }
 for(const [id,why,note] of s.picks){
  const path=r.regular.get(id)||r.earliest.get(id);
  if(!path||list.some(v=>v.path.origin===path.origin))continue;
  list.push({id,reason:why,path,fresh:!path.chain.length&&path.first===s.no});
 }
 return list.slice(0,4);
}
function smallPicks(s,r){
 const entries=travelPicks(s,r);
 if(!entries.length)return '';
 return `<div class="runPicks">${entries.map(({id,reason,path,fresh})=>{
  const group=stageChoiceFor.get(path.source);
  const label=group?group.title+' · 限选':specialMon(path.source)?'特殊获取':fresh?'本段首获':path.chain.length?'培养':'此前可得';
  return `<button data-detail="pokemon/${id}" class="runPick">${sprite(id,50)}<span><b>${dex[id-1].name}</b><small>${label}</small>
  <span>${reason}</span><em>${path.source.place}${path.chain.length?' · '+dex[path.origin-1].name+'进化':path.source.how?' · '+path.source.how:''}</em></span></button>`;
 }).join('')}</div>`;
}
function machineFocus(r,no){
 return [...r.machines].filter(([,list])=>list.every(e=>e.before===no)).sort(([a],[b])=>{
  const priority=n=>/^(冲浪|潮旋|攀瀑|攀岩|飞翔|居合劈|碎岩|怪力|闪光)$/.test(n)?0:/^(地震|冰冻光束|十万伏特|暗影球|羽栖|隐形岩|喷射火焰|替身|剑舞)$/.test(n)?1:2;
  return priority(a)-priority(b);
 });
}
function runMetrics(s,r,stage=false){
 const fresh=stageNewMons(r,s.no),machines=machineFocus(r,s.no);
 const gear=[...r.gear.values()].filter(list=>list.every(e=>e.before===s.no));
 return `<div class="runMetrics">${[['mons','常规首获',fresh.ordinary.size,'种'],['gear','新增道具',gear.length,'种'],['machines','新增机器',machines.length,'台']].map(([key,t,n,u])=>stage
  ?`<button data-prep-jump="${key}"><strong>${n}</strong> ${u}<small>${t} ›</small></button>`
  :`<a href="#stages/${s.no}/prep/${key}"><strong>${n}</strong> ${u}<small>${t} ›</small></a>`).join('')}</div>`;
}
function runTeam(){
 const slots=Array.from({length:6},(_,i)=>ssParty[i]?sprite(ssParty[i].id,53):ic('plus',17));
 return `<a class="homeParty" href="#team/vs/${ssStartBattle()}"><span class="runTitle"><b>我的队伍 · ${ssParty.length}/6</b><span>${ssParty.length?'对位分析':'添加队员'} ›</span></span><span class="runSlots">${slots.map(t=>`<span>${t}</span>`).join('')}</span></a>`;
}
function wikiHome(){
 return `<div class="indexGrid">${[
 ['dex','改版图鉴','493 种 · 属性、特性与六维变化',148],['atlas','分布地图','按地点、时段与获取方式查询',179],
 ['battles','关键对战','50 场 · 全队配置与战斗实况',248],['skills','招式','威力、命中、学习方式与改动',94],
 ['items','道具与机器','获取条件、野生携带与商店',25],['trainers','训练家','按编号查完整队伍',448],
 ['roads/wiki','道路开放时间','入口、地形、脚本与回访',403],['guide/shiny','定点闪光','触发条件、属性与个体',246],
 ['guide/quiz','烟墨异色问答','按目标查答案 · 只能选一只',133]
 ].map(([link,t,desc,id])=>`<a href="#${link}" class="card">${sprite(id,60)}<span><b>${t}</b><small>${desc}</small></span>${ic('chevron-right',18)}</a>`).join('')}</div>
 <div class="homeLinks"><a href="#checks">文件核对</a><a href="#sources">资料来源</a><a href="#stages/${runState.no}">阶段备战</a><a href="#dex/builds">本站培养建议</a></div>`;
}
function adventureHome(){
 const s=playerStage(),r=prepFor(s.no),b=stageFoe(s,null),first=!runState.started;
 const total=stageProgress.completed.length;
 const due=places.reduce((n,p)=>n+Number(!!fieldStats(p,s.no).due.length),0);
 return `<div class="homeGrid"><div>
 <section class="card runCard nextRun">
 <a href="#stages/${s.no}" class="runOpponent"><span>${coachFace(b)}</span><div>
 <small>${first?'从若叶镇出发':journeys[s.part]+' · 第 '+s.no+' 段'}　/　${s.town}</small>
 <h2>${s.name}战前</h2><span>${s.label} · ${b.team.length} 只对手</span></div>${ic('chevron-right',20)}</a>
 <p>${s.path}</p>
 <a class="runAction" ${first?'data-start-run':''} href="#stages/${s.no}">${first?'开始冒险':total===stageBook.length?'回顾战斗':'继续备战'} ${ic('arrow-right',17)}</a>
 ${runMetrics(s,r)}</section>
 <section class="card runCard"><div class="runTitle"><h2>值得留意的伙伴</h2><a href="#stages/${s.no}/prep/mons">可得精灵 ›</a></div>
 ${smallPicks(s,r)}<small class="runCaption">本站推荐 · 点开查捕捉、进化与当前可学招式</small></section></div>
 <div>${first?starterNote():''}
 <section class="card runCard">${runTeam()}</section>
 ${stageCautions(s.no)}
 <section class="card runCard"><div class="runTitle"><h2>沿途与回访</h2><a href="#explore">${due?due+' 处待回访':'探索清单'} ›</a></div>
 ${stageRoads(s)||`<p>${s.town} · 按本段剧情推进。</p>`}
 <div class="homeLinks"><a href="#atlas/before/${s.no}">当前分布</a><a href="#guide">流程实况</a><a href="#collection">收集记录</a></div></section></div></div>`;
}
function starterNote(){
 const pick=stageChoices.find(g=>g.title==='初始御三家');
 return `<section class="card runCard starter"><div class="runTitle"><h2>第一只伙伴怎么选？</h2><small>三选一</small></div>
 <div class="starterRow">${pick.ids.map(id=>`<button data-detail="pokemon/${id}">${sprite(id,52)}${dex[id-1].name}</button>`).join('')}</div>
 <p>想在第一馆少练一只，可以选火球鼠，用火花打盔甲鸟。选了其他伙伴，出桔梗市南门抓咩利羊也能补电系打点。</p>
 <small class="runCaption">本站建议 · ${gameMark()}</small></section>`;
}
function drawHome(){
 main.innerHTML=`<button class="homeFind card" data-action="search">${ic('search',19)} 搜精灵、地点、对手、招式或道具</button>
 ${runState.wiki?wikiHome():adventureHome()}
 <div class="homeLinks homeExtra"><a href="#dex/builds">改版特色与培养</a><a href="./about/" data-about>站长的话</a><a href="#feedback" data-feedback>建议与纠错</a></div>`;
}


function stageBrief(s,r){
 if(runState.wiki)return stageRoads(s)+stageCautions(s.no);
 const machines=machineFocus(r,s.no).slice(0,4);
 const choices=stageChoices.filter(g=>g.rows[0].before===s.no);
 const due=places.filter(p=>fieldStats(p,s.no).due.length);
 const pickups=[...r.gear].filter(([name,events])=>events.every(e=>e.before===s.no)&&/钓竿|学习装置|讲究|气势披带|生命宝珠|不变之石|幸运蛋|心之鳞片|吃剩的东西|护身|先制之爪|银色之羽|虹色之羽|贝壳之铃/.test(name)).slice(0,3);
 const actions=choices.map(g=>`<button class="runChoice" data-prep-jump="mons" data-choice-go="${g.script}">${g.title} · ${g.ids.length} 选 1 ›</button>`).join('');
 return `<section class="runBrief card">
 <div class="runTitle"><h2>${s.town} · 这段怎么走</h2><button data-prep-jump="roster">看阵容 ↓</button></div>
 <p>${s.path}</p>
 ${stageCautions(s.no)}
 ${actions?`<div class="choiceLinks">${actions}</div>`:''}
 ${machines.length||pickups.length?`<div class="runSupplies"><b>顺路拿</b>${[...machines,...pickups].map(([n,rows])=>`<span>${rows[0].machine?skillLink(skills[machinesByName(n)-1]):itemLink(n)} · ${rows[0].place}</span>`).join('')}</div>`:''}
 <div class="runTitle"><h3>本站推荐 · ${fieldPicks[s.no]?'可抓与可培养':'本场可用伙伴'}</h3><button data-prep-jump="mons">查看全部 ›</button></div>
 ${smallPicks(s,r)}
 ${stageRoads(s)}
 ${due.length?`<div class="runDue">已标记的回访　${due.slice(0,3).map(p=>locLink(p.name)).join(' ')} <a href="#explore">探索清单 ›</a></div>`:''}
 <small class="runCaption">${gameMark()}　获取时间按流程推定。限选、固定闪光和问答单列。</small>
 </section>`;
}
function machinesByName(name){return machines[machineTitle(name)]||skills.find(m=>m.name===name)?.id}
function stageAfter(s){
 const next=stageOf(s.no+1);
 if(!next||runState.wiki)return '';
 const visits=roadsAt(next.no).later;
 return `<details class="runAfter card"><summary>打完这一段 · 回访与下一步</summary>
 ${visits.length?roadSteps({first:[],later:visits}):''}<p>${next.path}</p>
 <a href="#stages/${next.no}">预览下一段 · ${next.name} ›</a></details>`;
}
function teamReadout(b){
 if(runState.wiki||!ssParty.length)return '';
 const matrix=ssMatchTeam(b);
 const unsafe=matrix.filter(rows=>rows.every(r=>!r.go?.hi||r.incoming>=1&&!(r.first&&r.go.ko===1)));
 return `<div class="quickTeam"><b>我的队伍 · ${ssParty.length} 只</b>${ssVsSummary(b,matrix)}
 ${unsafe.length?`<p>正面对攻需谨慎　${unsafe.map(a=>ssName(a[0].v)).join('、')}。换人、控速或补先制招式后再试算。</p>`:''}</div>`;
}
