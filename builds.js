'use strict';
// 推荐、设计说明、原文件三者分开。旧表行号包括空行，不把摘意当作游戏机制。
function buildAttribution(p,short=false){
 const note=designNotes[p.id];
 if(!note)return '';
 const [lines,summary,fact,word]=note;
 if(short)return `<span class="authornote">${ic('book-open',15)}<span><b>作者说明 · 摘要</b>　${summary}</span></span>`;
 return `<div class="designSource"><b>作者说明 · fevwind</b><p>${summary}</p>
 <div class="sub">${qqLink('author')}《绝对魂银end数据.txt》第 ${lines} 行 · 摘要<br>
 ${external(src.first,'作者数据帖')} ${external(src.pre+'#:~:text='+encodeURIComponent(word),'公开转载核对')}</div>
 <p>${gameMark()}　${fact}</p></div>`;
}
function buildHistory(p){
 const lines=buildMoveLines[p.id];
 if(!lines||!p.extraMoves?.length)return '';
 return section('作者表与 1.0 招式核对',`<details class="fold" ${buildMoveCorrections[p.id]?'open':''}><summary>作者表第 ${lines} 行 · ${buildMoveCorrections[p.id]?'另有核对说明':'与本版对照'}</summary>
 <p>${qqLink('author')}　旧表记录 · ${p.extraMoves.join('、')}</p>
 <p>${gameMark()}　${buildMoveCorrections[p.id]||'本版有对应记录。旧表可能使用旧译名，具体等级、招式名和兼容性见下方游戏表。'}</p>
 <small>作者表说明设计意图，实际版本的学习条件优先按 1.0 文件核对。Lv. 1 的招式可能需要回忆。</small></details>`);
}
const buildPicks=new Map(buildPlans.map(([id,tags,title,ability,advice,names,battle,tip])=>[id,{id,tags,title,ability,advice,names,battle,tip}]));
// 优先选有进度的常规来源。问答是一次性机会，独立保留，不挤掉普通捕捉或培养路线。
const buildCache=new Map();
function buildRoute(id){
 if(buildCache.has(id))return buildCache.get(id);
 const rows=inOrder(events.filter(e=>e.pokemon.includes(id)));
 const rank=e=>e.method==='问答'?9:e.gate?5:e.condition?4:e.method==='交换'?3:e.method==='赠送'?1:0;
 const routes=rows.map(e=>({e,origin:id,before:e.before||0,steps:[]}));
 for(const ev of evolutions.filter(ev=>ev.to===id)){
  const prev=buildRoute(ev.from);
  const item=ev.method.match(/携带(.+?)升级|使用(.+)$/)?.slice(1).find(Boolean);
  const gear=item&&inOrder(itemRefs(item))[0];
  const unknown=item&&!gear?.before||ev.methodId===21||ev.methodId===20&&!learnset[ev.from].some(([,m])=>m===ev.param);
  for(const r of [prev.main,prev.quiz].filter(Boolean)){
   const before=unknown||!r.before?0:Math.max(r.before,gear?.before||0);
   routes.push({...r,before,steps:[...r.steps,{ev,item,gear}]});
  }
 }
 routes.sort((a,b)=>(a.before||99)-(b.before||99)||a.steps.length-b.steps.length||rank(a.e)-rank(b.e));
 const main=routes.find(r=>r.e.method!=='问答'),quiz=routes.find(r=>r.e.method==='问答');
 const result={main,quiz};buildCache.set(id,result);return result;
}
function buildMainRoute(id,limit=0){
 const {main,quiz}=buildRoute(id);
 return quiz?.before&&(!main?.before||limit&&main.before>limit&&quiz.before<=limit)?quiz:main||quiz;
}
function buildAccess(p,r){
 if(!r){
  const ev=evolutions.find(e=>e.to===p.id);
  return ev?`${pLink(ev.from)} ${ev.method}。起点的获取进度待核。`:'暂缺可核对的获取路线，以下只分析已经拥有该精灵时的培养选择。';
 }
 const {origin,e,before,steps}=r;
 const gate=e.method==='问答'?'烟墨市问答仅能选一只':e.slots?[e.area,e.how,e.time,e.condition,slotInfo(e,origin),e.gate].filter(Boolean).join(' · '):[e.method,e.choice,e.note,e.gate].filter(Boolean).join(' · ');
 const start=origin===p.id?'':` · ${pLink(origin)}`;
 const stage=before?stageLink(before,stageOf(before).name+'战前')+(steps.length||!e.documented?'（推定）':''):'进度待核';
 const route=steps.map(({ev,item,gear})=>`<div>${ic('arrow-right',14)} ${ev.method} · ${ev.to===p.id?p.name:pLink(ev.to)}
 ${gear?`<div class="sub">${itemLink(item)}　${locLink(gear.place)}　${gear.held?'野生携带 · ':''}${timing(gear)}</div>`:item?' · 道具获取待核':''}</div>`).join('');
 return `<div>${stage} · ${locLink(e.place)}${start}</div><div>${esc(gate)}　${e.method==='问答'?answerLink(origin):ref(e)}</div>${route}`;
}
const buildAbilityHints={
 威吓:'换入时削弱对面的物攻',储水:'预判水系招式换入回血',蓄电:'接电系招式时回复体力',引火:'用来接火系攻击',飘浮:'可接大多数地面招式',不眠:'防止对方催眠',干劲:'防止对方催眠',厚脂肪:'减轻火和冰系攻击伤害',
 自然回复:'换下后解除异常状态',精神力:'减少畏缩打断行动的风险',坚硬岩石:'减轻克制招式的伤害',过滤:'减轻克制招式的伤害',复眼:'提高招式命中率',适应力:'优先用与自身属性一致的招式',天恩:'提高招式追加效果的触发机会',魔法防守:'减少天气等间接伤害',
 铁拳:'偏向使用拳类招式',加速:'找机会站稳一个回合提升速度',技术高手:'适合保留威力不超过 60 的攻击招式',超幸运:'适合搭配容易击中要害的招式',连续攻击:'优先搭配可攻击两到五次的招式',下载:'看清入场后提升的是哪项攻击再选招',蜕皮:'回合结束时有机会解除异常状态',无防守:'自己和对手的招式都更容易命中',
 大力士:'优先培养物理输出',瑜伽之力:'优先培养物理输出',毅力:'适合在异常状态下继续物理输出',纯朴:'适合应对对手的强化',有色眼镜:'减少招式被抵抗时的损失',神奇鳞片:'异常状态下提高物防',同步:'能把部分异常状态传给对手',
 降雪:'适合冰雹队，注意队友也会受到损伤',扬沙:'适合沙暴队，留意队友属性',降雨:'适合搭配水系攻击',日照:'适合搭配火系攻击',叶绿素:'晴天队能获得速度优势',悠游自如:'雨天队能获得速度优势',猛火:'体力低时增强火招',激流:'体力低时增强水招',茂盛:'体力低时增强草招',静电:'受到接触攻击时可能让对手麻痹',
 逃跑:'野外探索时便于逃跑',捡拾:'适合在跑图时寻找额外物品',坚硬脑袋:'适合搭配有反伤的冲撞招式',柔软:'减少麻痹带来的速度风险',压迫感:'适合消耗对方的招式次数',单纯:'能力变化会放大，降能力时也要小心'
};
const buildSpecial={
 129:'鲤鱼王能学的招式很少。目标是 Lv. 20 的暴鲤龙时，先让队友带练，不必为了抓狂继续推迟进化。',
 132:'百变怪只有变身。选择能复制到合适招式的目标，先考虑变身前能否安全撑过一回合。',
 201:'只能学习觉醒力量。实际属性受个体值影响，先在实战中确认，再决定它能补哪种属性。',
 202:'用双倍奉还接物理攻击，镜面反射接特殊攻击。注意对手的变化招式，无法判断时不要盲目反击。',
 213:'重点是利用双防争取回合，普通攻击输出很有限。',
 235:'学习表只有写生。先安排希望复制的招式和出手顺序，按等级保留写生机会，不把它当成直接攻击。',
 242:'优先面对特殊攻击。物防偏低，预判对方换上物理攻击手时及时换人。',
 292:'只有 1 点 HP。神奇守护不能防住天气、异常状态和入场伤害，先确认场地安全。',
 360:'先看清对手攻击分类再选双倍奉还或镜面反射。想留再来一次时先核对初始招式再进化。'
};
function buildOptions(p){
 const ups=[];
 for(const [lv,mid] of [...learnset[p.id]].sort((a,b)=>a[0]-b[0])){
  let found=ups.find(e=>e.m.id===mid);
  if(found)found.levels.push(lv);
  else ups.push({m:skills[mid-1],levels:[lv]});
 }
 const tms=compat[p.id].map(code=>{
  const m=skills[machines[code]-1];
  return {code,m,site:inOrder(itemRefs(m.name).filter(e=>e.machine&&e.machine!=='定点教学'&&e.before))[0]};
 });
 return {ups,tms};
}
function buildProfile(p){
 const manual=buildPicks.get(p.id);
 const {ups,tms}=buildOptions(p);
 if(manual)return {...manual,moves:manual.names.split(' ').map(key=>machines[key]?tms.find(e=>e.code===key):ups.find(e=>e.m.name===key)).filter(Boolean)};
 const [hp,atk,def,spa,spd,spe]=p.stats;
 const ability=Object.keys(buildAbilityHints).find(a=>p.abilities.includes(a))||p.abilities[0];
 const physical=atk>spa||['大力士','瑜伽之力'].includes(ability);
 const moves=[],chosen=e=>e&&!moves.some(v=>v.m.id===e.m.id)&&![30,35,342].includes(e.m.id);
 const attack=e=>e.m.power>=25&&!/自爆|玉石俱碎|大爆炸|梦|珍藏|破坏光线|终极冲击|蓄力|喷出|日光束|真气拳|反击|预知未来|报复|火箭头锤|神鸟猛击/.test(e.m.name)&&
  (e.m.category==='物理'?atk:spa)>=Math.max(atk,spa)*.65;
 const support='蘑菇孢子 龙之舞 自我再生 生蛋 喝牛奶 羽栖 催眠粉 剑舞 诡计 冥想 健美 寄生种子 恶魔之吻 麻痹粉 大蛇瞪眼 磷火 电磁波 光合作用 晨光 月光 哈欠 催眠术 光墙 反射壁 再来一次 顺风 高速移动 奇异之光 撒菱 隐形岩 毒菱 接棒 看穿 挑衅 守住 唱歌 烟幕 睡觉'.split(' ');
 const supportRank=e=>support.indexOf(e.m.name);
 const useful=e=>supportRank(e)>=0&&(!physical||!['诡计','冥想'].includes(e.m.name))&&(physical||!['剑舞','龙之舞','健美'].includes(e.m.name));
 const score=e=>Math.min(105,e.m.power||0)*(e.m.accuracy||100)/100*(p.types.includes(e.m.type)?1.45:1)*
  ((e.m.category==='物理')===physical?1.4:1)+(e.m.priority>0?12:0)-(moves.some(v=>v.m.type===e.m.type)?28:0)-(e.code&&e.site?e.site.before*2:0);
 const add=(from,predicate)=>{const e=from.filter(v=>chosen(v)&&predicate(v)).sort((a,b)=>score(b)-score(a))[0];if(e)moves.push(e)};
 const tiny=ups.length<=4&&!tms.length;
 if(tiny||[202,360].includes(p.id))moves.push(...ups.slice(-4));
 else{
  add(ups,e=>attack(e)&&e.levels[0]<=22&&e.m.power>=35);
  add(ups,attack);
  const utility=ups.filter(useful).sort((a,b)=>supportRank(a)-supportRank(b));
  if(utility.length)moves.push(utility[0]);
  const tm=e=>e.site&&attack(e)&&e.m.power>=60&&!['居合劈','碎岩'].includes(e.m.name);
  const cover=e=>tm(e)&&!moves.some(v=>v.m.type===e.m.type&&v.m.power>=60);
  add(tms,cover);
  if(!moves.some(e=>e.code))add(tms,e=>tm(e)&&moves.every(v=>v.m.type!==e.m.type||v.m.power<e.m.power-15));
  if(moves.length<4)add(ups,e=>attack(e)&&!moves.some(v=>v.m.type===e.m.type));
  if(moves.length<4&&utility.length>1)moves.push(utility[1]);
  if(moves.length<4)add(tms,cover);
  if(!moves.length)moves.push(...ups.slice(0,3));
 }
 const role=physical?'物攻':'特攻',favored=physical?atk:spa;
 const bulk=hp>=70&&Math.max(def,spd)>=105;
 const title=tiny?'有限招式与培养取舍':bulk?(def>=spd?'物防':'特防')+'见长':(spe>=95?'高速':'')+role+'路线';
 const advice=buildSpecial[p.id]||(tiny?'这个形态的选择很少，先核对进化条件，再决定是否投入练级。':
 `${role} ${favored}，速度 ${spe}。${bulk?'更适合接'+(def>=spd?'物理':'特殊')+'攻击，换入前先看对方招式。':spe>=95?'优先找能先手打击的目标，留意先制招式和讲究围巾。':spe<=60?'可以先用队友减速，或找能安全换入的回合。':'先确认能否承受对方一击，再决定要不要留场。'}`);
 return {ability,title,advice,moves};
}
// 第四世代属性表。行是防守方，列按同一属性顺序。@pkmn/dex 0.11.3，Dex.forGen(4)。
// 0 等倍、1 两倍、2 半伤、3 无效。只用于提示属性关系，不估算对战胜率。
const buildChart={
 一般:'00000010000003000',火:'02102200100210002',水:'02211200000000002',电:'00020000120000002',草:'01222101210100000',冰:'01000210000010001',
 格斗:'00000000011220020',毒:'00002022101200000',地面:'00131102000020000',飞行:'00012120300210000',超能力:'00000020002101010',虫:'01002020210010000',
 岩石:'22101012120000001',幽灵:'30000032000201010',龙:'02222100000000100',恶:'00000010003102020',钢:'21002213122222222'
};
const buildTypes=Object.keys(buildChart);
const buildFactor=(type,vs)=>vs.reduce((n,t)=>n*([1,2,.5,0][buildChart[t]?.[buildTypes.indexOf(type)]]??1),1);
function buildMatch(p,plan,r){
 let {battle,tip}=plan;
 const known=stageBook.find(s=>s.picks.some(v=>v[0]===p.id));
 if(!tip&&known){
  battle=known.battle;tip=known.picks.find(v=>v[0]===p.id)[2];
 }
 if(!tip&&r?.before&&p.id!==301){
  const floor=Math.max(1,...r.steps.map(v=>+(v.ev.method.match(/Lv\. (\d+)/)?.[1]||0)),Math.min(...(r.e.slots?.[r.origin]||[[1]]).map(v=>v[0])));
  const next=evolutions.find(e=>e.from===p.id);
  const cap=next?.method.match(/Lv\. (\d+)/)?next.param+6:100;
  for(const s of stageBook){
   if(s.no<r.before)continue;
   const opponent=battles[s.battle];
   const pick=[];
   for(const t of opponent.team){
    if(t.lv>cap||t.lv<floor)continue;
    const enemy=dex[t.id-1];
    for(const {m,levels,site} of plan.moves){
     if(!m.power||m.power<35||m.id===237||(site?site.before>s.no:levels[0]>t.lv))continue;
     const mult=buildFactor(m.type,t.types||enemy.types);
     if(mult<2)continue;
     const immunity={地面:['飘浮'],电:['蓄电','电气引擎'],水:['储水','干燥皮肤'],火:['引火']}[m.type];
     if(immunity?.some(a=>enemy.abilities.includes(a)))continue;
     const danger=t.moveIds?.map(id=>skills[id-1]).find(n=>n?.power&&buildFactor(n.type,p.types)>1);
     pick.push({m,mult,enemy,danger,lv:t.lv});
    }
   }
   if(!pick.length)continue;
   const {m,mult,enemy,danger,lv}=pick.sort((x,y)=>Number(!!x.danger)-Number(!!y.danger)||y.mult-x.mult)[0];
   battle=s.battle;
   tip=`属性参考 · ${m.name}对 Lv. ${lv} 的${enemy.name}是 ${mult} 倍。${danger?'留意对方的'+danger.name+'也能打到弱点。':''}仅按第四世代属性计算，未估算特性、道具、先手或击倒概率。`;
   break;
  }
 }
 if(!tip)return '';
 const b=battles[battle];
 return `<div class="buildRival"><button class="link" data-detail="battle/${battle}">${ic('swords',15)} ${b.name} · ${b.badge} ${ic('chevron-right',15)}</button><div>${tip}</div></div>`;
}
function buildMoveRow({m,levels,code,site},no){
 const how=code||levels.map(l=>'Lv. '+l).join(' / ');
 const available=no&&site&&site.before>no?' · 后续入手':'';
 const source=site?`${locLink(site.place)} · ${timing(site)}${available}`:code?'取得进度待核':levels[0]===1&&levels.length===1?'初始招式，可能需要回忆':'升级学习';
 return `<div class="buildMove"><div>${pill(m.type)} ${skillLink(m)} <small>${how}</small></div><div>${source}</div></div>`;
}
function buildSection(p){
 const plan=buildProfile(p);
 const no=state.page==='stages'?stageProgress.current:state.page==='dex'&&$('#buildPanel:not([hidden])')?$('#buildLimit').selectedIndex:state.limit;
 const r=buildMainRoute(p.id,no);
 const ability=buildAbilityHints[plan.ability];
 const isPick=buildPicks.has(p.id);
 const rival=buildMatch(p,plan,r);
 const next=evolutions.filter(ev=>ev.from===p.id);
 const later=next.length===1&&next[0].methodId===4&&plan.moves.some(v=>v.levels?.[0]>next[0].param);
 return section('培养建议',`<div class="buildBody"><div class="buildLine"><b>${plan.title}</b><small>${isPick?'本站精选':'本站按数据分析'}</small></div>
 <p>${plan.advice}</p>
 <details class="buildFold"><summary>路线与配招${rival?' · 对战参考':''}</summary>
 <div class="buildRoute">${buildAccess(p,r)}</div>
 <div class="buildLine"><b>${p.abilities.length>1?'推荐特性':'特性'} · ${plan.ability}</b>${!isPick&&ability?'<span>'+ability+'</span>':''}</div>
 <div class="buildMoves">${plan.moves.map(v=>buildMoveRow(v,no)).join('')}</div>
 ${later?`<small>有些招式晚于 Lv. ${next[0].param} 的进化等级。若按时进化，请另查 ${pLink(next[0].to)} 的升级表。</small>`:''}
 ${rival}
 <div class="sub">${gameMark()} · 招式按当前形态的升级表与机器兼容表列出。进度只计起点与道具，需另行练级。策略为本站建议。</div>
 </details></div>`);
}
function buildTopics(plan){
 const c=changeFor(dex[plan.id-1]);
 const topics=plan.tags.split(' ');
 if(c.net>0)topics.push('改版加强');
 if(c.abilities)topics.push('特性变化');
 if(stageBook.find(s=>s.battle===plan.battle)?.part>0)topics.push('针对强敌');
 return topics.filter(Boolean);
}
function buildPoster(plan,r){
 const p=dex[plan.id-1],c=changeFor(p),b=battles[plan.battle];
 const stage=r?.before?stageOf(r.before).name+'战前'+(r.steps.length||!r.e.documented?' · 推定':''):'进度待核';
 const way=r?`${r.e.place} · ${r.e.method==='问答'?'一次问答':r.steps.length?dex[r.origin-1].name+'进化':r.e.how||r.e.method}`:'';
 return `<button class="card buildPoster" data-detail="pokemon/${p.id}">
 <span class="buildMon">${sprite(p.id,61)}<span><strong>${p.name}</strong> ${p.types.map(pill).join('')}<small>${plan.ability} · 速度 ${p.stats[5]}${c.net?' · 总和 '+signed(c.net):''}</small></span>${ic('chevron-right',16)}</span>
 <b>${plan.title}</b><span>${plan.advice.split('。')[0]}。</span>
 <span class="buildSource">${stage} · ${way}</span><small>${ic('swords',14)} ${b.name} · ${b.badge}</small></button>`;
}
function installBuilds(){
 const topics=['全部精选','前期','改版加强','冷门','保留进化前','特性变化','低成本','针对强敌'];
 const notes=['点击查看技能等级、学习器获取和对战思路。','前三馆前能开始捕捉或培养，完整配招可能稍后才学会。','按默认形态比较，六项种族值总和高于第四世代。','本站挑选的非常规队员，不代表实际使用率。','保留当前形态有独立价值，进化与否可自行决定。','与第四世代的可用特性不同，已合并旧译名。','这套招式不消耗一次性技能机。仍可能需要回忆、练级或进化道具。','针对关都、再战与后续强敌，注意对手的补盲和道具。'];
 const filter=$('.dexFilter');
 filter.insertAdjacentHTML('beforebegin',`<button id="buildEntry" class="card" aria-expanded="false" aria-controls="buildPanel"><span>${sprite(148,52)}${sprite(431,48)}</span><span><b>改版特色精灵与培养推荐</b><small>${buildPicks.size} 只精选 · 前期队员、冷门与强敌对策</small></span>${ic('chevron-right',18)}</button>
 <section id="buildPanel" hidden>
 <div class="card buildTools"><div class="buildLine"><h2>改版特色精灵与培养推荐</h2><button class="link" id="buildClose">返回图鉴</button></div>
 <div class="buildFilters">${topics.map((title,i)=>`<button data-topic="${i}">${title}</button>`).join('')}</div>
 <div class="controls">${searchBox('buildQ','搜精灵、特性、招式或对手')}${pick('buildLimit',['不限培养进度',...stageBook.map(s=>s.name+'战前 · '+s.label)])}<span aria-live="polite" id="buildCount"></span></div>
 <div class="sub" id="buildNote"></div><details class="sub"><summary>筛选与资料依据</summary>进度筛选按入手起点与所需进化道具估算，不计练级时间。优先普通来源，烟墨市问答只可选一只。种族值、学习表和兼容性来自 ${gameMark()}。选角与战术由本站整理，其他精灵的详情也提供按数据整理的路线和招式建议。</details></div>
 <div id="buildGrid"></div></section>`);
 let topic=0;
 const panel=$('#buildPanel'),entry=$('#buildEntry'),limit=$('#buildLimit'),q=$('#buildQ');
 const show=()=>{
  const key=norm(q.value),no=limit.selectedIndex;
  const result=[];
  for(const plan of buildPicks.values()){
   const p=dex[plan.id-1],r=buildMainRoute(p.id,no);
   if(topic&&!buildTopics(plan).includes(topics[topic])||no&&(!r?.before||r.before>no))continue;
   if(key&&!matchDex(p,key)&&![...p.types,plan.title,plan.names,plan.tip,plan.advice,battles[plan.battle].name,...plan.names.split(' ').filter(k=>machines[k]).map(k=>skills[machines[k]-1].name)].some(v=>norm(v).includes(key)))continue;
   result.push(buildPoster(plan,r));
  }
  $$('[data-topic]',panel).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.topic===topic));
  $('#buildNote').textContent=notes[topic];
  $('#buildCount').textContent='共 '+result.length+' 只';
  $('#buildGrid').innerHTML=result.join('')||empty('没有匹配的精选方案。可切换分类，或返回图鉴查其他精灵。');
 };
 const toggle=open=>{
  filter.hidden=$('#results').hidden=entry.hidden=open;
  panel.hidden=!open;
  entry.setAttribute('aria-expanded',open);
  if(open){limit.selectedIndex=$('#dexStage').selectedIndex;show();$('#buildClose').focus({preventScroll:true})}
  else entry.focus({preventScroll:true});
 };
 entry.onclick=()=>{location.hash='dex/builds'};
 $('#buildClose').onclick=()=>{location.hash='dex'};
 entry.setPanel=open=>{if(panel.hidden===open)toggle(open)};
 q.oninput=limit.oninput=show;
 $$('[data-topic]',panel).forEach(b=>b.onclick=()=>{topic=+b.dataset.topic;show()});
}
