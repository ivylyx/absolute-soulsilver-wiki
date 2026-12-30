'use strict';
// 对战详情与阶段页共用。队位按训练家记录，出场顺序以各场实况为准。
const tacticStyles={standard:'常规',cap:'限级',clean:'战斗中不用药',ordinary:'不用传说与幻兽',cheap:'低成本'};
let tacticStyle=read('ss-tactic-style','standard');
if(!Object.hasOwn(tacticStyles,tacticStyle))tacticStyle='standard';
function tacticSource(r){
 const valid=e=>e?.place===r.place&&e.method===r.method&&e.before===r.before&&e.pokemon.includes(r.root)&&(!r.encounter||e.note===r.encounter);
 return valid(events[r.index])?events[r.index]:events.find(valid);
}
function tacticMember(key,note,limit,b){
 const r=tacticRoutes[key],source=tacticSource(r);
 if(!source||r.need>limit)return '';
 const root=dex[r.root-1],mon=dex[r.id-1],move=skills[r.move-1];
 const learn=r.tm||((r.learner!==r.id?dex[r.learner-1].name+' ':'')+(r.lv===1?'初始招式':'Lv. '+r.lv));
 const learnTip=r.tm?'该形态能使用此招式学习器。':r.learner!==r.id?'进化前学会并保留。':r.lv===1?'按初始招式列出，入队后先检查现有配招。':'按本版升级表列出，错过学习时机可能需要回忆。';
 const supplies=(r.proof||[]).map(([name,place,before])=>{
   const machine=name.match(/^([TH]M\d+) (.+)$/);
   const entry=events.find(e=>e.before===before&&e.place===place&&e.items.includes(machine?machine[2]:name)&&!e.held);
   return `<div>${machine?itemIcon(machine[1])+esc(name):itemLink(name)} · ${locLink(place)} ${entry?esc(entry.note)+' '+stageCitations(entry,machine?machine[2]:name):''}</div>`;
 }).join('');
 const how=r.root===r.id?'':' · 从'+root.name+'培养';
 const cost=r.proof?.length?' · 需'+r.proof[0][0].split(' ')[0]:source.choice?' · 限选':source.gate||r.method==='定点'?' · 有条件':'';
 return `<article class="tacticMember">
 <button class="crewIcon" data-detail="pokemon/${r.id}" aria-label="查看${mon.name}图鉴">${sprite(r.id,52)}</button>
 <div><div class="crewHeadline"><button class="link" data-detail="pokemon/${r.id}">${mon.name}</button>
 <button class="link" data-detail="move/${r.move}">${move.name}</button><small>${itemIcon(r.tm)}${learn}</small></div>
 <p>${note}</p>${b?pveTacticTrial(r,b,limit):''}
 <details class="crewPath"><summary>${r.place}${how}${cost} · 获取路线</summary>
 <div>${locLink(r.place)}　${root.name} · ${routeNotes(source,r.root)}</div>
 ${r.chain?`<div>${r.chain.join('，')}</div>`:''}
 <div>${move.name} · ${itemIcon(r.tm)}${learn}。${learnTip}</div>${supplies}
 <div>${source.documented?'有流程记录':'路线推定'} · ${stageCitations(source,r.root)}</div></details></div>
 </article>`;
}
function chosenTactics(choices){
 return tacticStyle==='cheap'?[choices[2]]:choices.slice(0,tacticStyle==='ordinary'?3:2);
}
function tacticalPanel(b,context='detail'){
 const t=tacticPlans[b.id];
 if(!t)return '';
 const m=b.team.find(u=>u.rom===t.rom&&u.slot===t.slot);
 if(!m||!m.moveIds.includes(t.move))return '';
 const ceiling=Math.max(...b.team.map(u=>u.lv));
 const mode=tacticStyle;
 const choices=t.options,hasBonus=choices.length>3;
 const best=chosenTactics(choices);
 const extra=mode==='standard'&&hasBonus?choices[3]:null;
 const modeText={
  standard:'',
  cap:`<strong>本站限级 · 本场最高 Lv. ${ceiling}</strong>　${t.cap}`,
  clean:`<strong>不在回合内用背包药品</strong>　${t.heal}`,
  ordinary:hasBonus?'已去掉传说或幻之宝可梦的替补，以下三只均可选。':'以下三条路线均无需传说或幻之宝可梦，第三条可用于替换缺少的队员。',
  cheap:'优先用沿途野生或固定赠送的队员，靠升级学习这招。省去技能机、进化道具和交换，仍需培养。'
 }[mode];
 const deep=tacticWalk[b.id];
 const watch=m.sec!=null?seenAt(b,m):external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'实况':'图文攻略');
 const panel=`<section class="tacticBox" data-tactics="${b.id}" data-tactic-context="${context}" data-style="${mode}">
 <div class="tacticTitle"><h3>${ic('swords',17)} ${context==='stage'?'对阵'+b.name:'本站对策'}</h3>
 <select aria-label="选择对战玩法" data-tactic-style>${Object.entries(tacticStyles).map(([k,v])=>`<option value="${k}"${mode===k?' selected':''}>${v}</option>`).join('')}</select></div>
 <div class="dangerRow"><small>${gameMark()}</small> <b>${memberName(m)}</b> · <button class="link" data-detail="move/${t.move}">${skills[t.move-1].name}</button> · ${itemIcon(m.itemId)}${m.item}
 ${m.configOnly?'<span>仅配置</span>':watch}</div>
 ${pveBrief(b)}
 ${modeText?`<p class="ruleNote">${modeText}</p>`:''}
 ${best.map(([k,n])=>tacticMember(k,n,ceiling,b)).join('')}
 ${extra?`<details class="crewExtra"><summary>可选支线 · ${dex[tacticRoutes[extra[0]].id-1].name}</summary>${tacticMember(...extra,ceiling,b)}</details>`:''}
 ${deep?`<details class="crewExtra deepLine"><summary>${deep[0]}</summary><ol>${deep.slice(1).map(line=>`<li>${line}</li>`).join('')}</ol></details>`:''}
 <small class="tacticDisclaimer">本站分析 · 先看对手实际出招，换人和技能选择会随战况变化。</small></section>`;
 return panel;
}
function countTactics(){
 const count=$('#stageTabs [data-prep=plan] b');
 if(count)count.textContent=stageAdvice(stageOf(stageProgress.current),stageProgress.resources).count;
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-tactic-style]'))return;
 const mode=e.target.value;
 if(!Object.hasOwn(tacticStyles,mode))return;
 tacticStyle=mode;write('ss-tactic-style',mode);
 for(const el of $$('[data-tactics]')){
  const active=el.contains(e.target),b=battles[Number(el.dataset.tactics)];
  const deep=el.querySelector('.deepLine')?.open;
  const holder=document.createElement('template');
  holder.innerHTML=tacticalPanel(b,el.dataset.tacticContext);
  const next=holder.content.firstElementChild;
  if(!next)continue;
  el.replaceWith(next);
  if(deep&&next.querySelector('.deepLine'))next.querySelector('.deepLine').open=true;
  if(active)next.querySelector('select').focus({preventScroll:true});
 }
 countTactics();
});
// 展开项只给出可按现场分支执行的做法，不把个别实况当作 AI 固定顺序。
const tacticWalk={
 0:['没选火球鼠？从抓咩利羊到收尾',
  '白天从桔梗市南口走到 32 号道路路障前。步行遇到 7 级咩利羊的表内权重是 20%，练到 8 级学电击，别忘掉电磁波。夜里在喇叭芽之塔还可找咕咕。',
  '用电击观察盔甲鸟的掉血量。若它先羽栖，临时只剩钢属性，电击失去克制。先控速或尝试催眠，下一回合抢在羽栖前打。没火主时，无壳海兔的水之波动也是特殊攻击。',
  '盔甲鸟残血时龙火果能提高特攻，别留低血量的队友试招。进大比鸟一段前安排好电系主攻。它带追打，残血换人有被拦截的风险。',
  '大比鸟带枝荔果和电光一闪。眼看触发果子时，宁可先保证接得下先制攻击，也不要只比较双方速度。燕返不受烟幕影响。'],
 43:['联盟入场前，先分好五战的任务','麒麟奇抗不了恶系，但一般属性免疫幽灵。先让地面系挡电磁波，别用暗影球试探。','三条披带分属沙奈朵、宝石海星和太阳伊布。岩钉只能破沙奈朵的披带，另两只有魔法防守。给它们留先制招式。','天然鸟的热风克制钢系，艾路雷朵的近身战威胁恶系。先观察对面出现谁，再决定用哪一只挡精神强念。下一战需要能压制盔甲鸟的队员。'],
 44:['盔甲鸟已经撒菱怎么办？','先解除持续布场的压力，再考虑要不要高速旋转。对方还有幽灵属性的耿鬼，免疫一般系的高速旋转，会妨碍清场。','撒菱不会伤害飞行和飘浮的换入，隐形岩却可以。开战前已预留火招的话，记得巨钳螳螂还有巧可果。','清洗洛托姆是电与水属性，特性飘浮，不能靠地震一并处理。留地面系火力给龙王蝎，再为志霸的路卡利欧保存一部分次数。'],
 45:['把幽灵系的换入留给哪一招？','路卡利欧有冰冻拳和火焰踢，换幽灵系仅能躲吸取拳。它刚准备剑舞时可以直接打地面系伤害。','火焰鸡使用飞膝踢时，幽灵免疫或守住能让它落空。怪力的先制之爪使单靠速度的做法有风险。','电击魔兽和烈焰猴有披带。下一场更需要格斗输出处理恶系，别在这里白白损失格斗队员。'],
 18:['勾魂眼与月亮伊布的突袭怎么拆？','勾魂眼有幽灵属性，不吃格斗招。首回合先防击掌奇袭，再考虑挑衅。它的突袭只能在目标准备攻击时得手。','月亮伊布没有幽灵属性，可以用格斗招。若它已多次咒术，改用特殊攻击或先清强化，避免被月光磨光次数。','乌鸦头头的围巾会锁招。先弄清是热风还是勇鸟猛攻，再选耐火或抗飞行的队员。把冰、电系的核心输出留给下一场。'],
 19:['渡的三条气势披带怎样分别处理？','化石翼龙已经在场，后撒的隐形岩不会立刻碰到它。打掉披带后要再补一下，先考虑岩崩带来的畏缩风险。','若岩钉还在，暴飞龙和暴鲤龙入场就不再满血。喷火龙四倍弱岩石，正常情况下进场会失去一半体力。','不要用同一只电系去接所有飞行系。暴飞龙与暴鲤龙都有地震，喷火龙有大地之力。看准目标后再换入电系。','快龙有讲究围巾，哈克龙则有十万伏特和冰冻光束。根据招式决定谁来接，别让拉普拉斯反复进出。'],
 46:['二轮联盟的三次催眠风险','青铜钟带木子果，先手挑衅能同时挡催眠术和隐形岩。若已经撒岩，减少对火系和飞行系的重复换入。','迷唇姐带恶魔之吻和食梦，沙奈朵带催眠术，两只都靠披带保命。预备两次打击，或确保它们入场前已经撒岩。','配置里的艾路雷朵有近身战，不能假定整队都会只打超能力招。为阿桔留能接大爆炸的幽灵系。'],
 47:['先处理撒菱还是先防大爆炸？','挑战前先看谁能承受第一击。若火招不能越过巧可果，佛烈托斯仍可能反击。挑衅不能阻止大爆炸。','换幽灵系前还要看地震风险，飘浮的耿鬼同时免疫这两招。对方耿鬼上来后，注意暗影球和气势披带。','摩鲁蛾同样有巧可果，别让最后一位能挡催眠的队员倒在这里。志霸的斗笠菇还有蘑菇孢子。'],
 48:['四条披带怎样用一回合拆？','目标是在四位披带持有者换入前布置隐形岩。首发烈焰猴若先用急速折返，新上来的第一只可能已经避过这次场地伤害。','逐只检查体力。飞腿郎和怪力都有子弹拳，战舞郎和斗笠菇都有音速拳。没破披带时，即使更快也要防下一回合的先制。','路卡利欧没有披带，持有沙鳞果和诡计。及时用火或地面系压制，避免它同时取得速度与特攻优势。'],
 49:['如何把体力留到冠军战？','先看乌鸦头头的围巾锁住哪招。热风会克制钢系，勇鸟猛攻会克制格斗系。若它急速折返，重新检查换上来的目标。','不要朝花岩怪打格斗招，幽灵属性会免疫。先阻止冥想与催眠术，再用物攻对付它，留好专门处理玛狃拉的格斗攻击。','玛狃拉有击掌奇袭和冰砾。最后收尾时尽量别给渡的对龙主力留下残血。'],
 21:['再战渡，哪些首轮经验要改？','化石翼龙改带木子果，还多了隐形岩。若让它成功布场，拉普拉斯和飞行系重复上场的成本就会上升。','烈咬陆鲨替换哈克龙，带讲究围巾。地震锁招后可换飞行或飘浮队员，逆鳞锁招后换钢系。电系攻击要防它免疫。','快龙的番荔果减轻一次克制的冰伤，暴鲤龙则带气势披带。先削血再用冰砾或电招，别赌单次击倒。']
};
