'use strict';
// 所有分析只针对默认形态。招式选择和对战计算共用同一套属性表、特性及招式记录。
function pveTiming(id){
 const row=pveRoles[id];
 return row?`<div class="pveTiming">${row.map((s,i)=>s?`<div><b>${['过渡','终端','换人'][i]}</b><span>${s}</span></div>`:'').join('')}</div>`:'';
}
function pveBrief(b){
 return `<div class="pveBrief"><b>本站打法</b>${pveBattle[b.id].map((s,i)=>`<p><strong>${i?'后手':'先看'}</strong>${s}</p>`).join('')}</div>`;
}
const pveUtilities={
 蘑菇孢子:'先催眠，再换上怕挨打的队友。对不眠、干劲或已异常的目标别重复用。',
 催眠粉:'能承受一次落空的代价时再用催眠粉。命中后可让队友安全进场。',
 恶魔之吻:'先看对方有没有解眠果。催眠落空也能承受反击时再尝试。',
 暗黑洞:'先压制仍能行动的目标。留意木子果与不眠，别预设一定睡着。',
 诡计:'对手只能打出轻伤时用一次诡计，随后连续打特攻。碰上特殊墙就换物攻队友。',
 龙之舞:'安全上场后先看提速一次能否超车。对面还有先制或披带时，先削血再龙舞。',
 剑舞:'剑舞只补物攻。先压低更快的对手，或给队友控速后再强化。',
 冥想:'用冥想接住偏弱的特殊攻击，同时提特攻。对面转物攻就别继续叠。',
 健美:'在物攻手面前健美提高攻防，注意身体接触带来的异常。特殊攻击不会因此减轻。',
 自我再生:'趁对手单击打不掉半血时回复，保留下一次换入的体力。',
 偷懒:'对方伤害低于回复量时再用偷懒。看到强化就转进攻或换人。',
 羽栖:'对方难以打掉半血时再羽栖。有飞行属性且先手回复时，当回合还要重算地面招的伤害。',
 生蛋:'对方一击不到半血时可以用生蛋保持血量，别让对面趁机强化。',
 喝牛奶:'在伤害不足半血的对位中回复。对面开始强化就优先打断。',
 回复指令:'趁能承受一击时回复。先清入场岩钉，再考虑反复换入。',
 寄生种子:'先给非草系耐久手寄生，再换抗它主攻招的队友吃回复。已有替身时先打破。',
 哈欠:'对方尚未异常时用哈欠。它换下便重新选对位，留下则要多撑一回合才会睡。',
 麻痹粉:'能扛住一次攻击再撒粉，优先把速度优势让给下一位打手。',
 电磁波:'优先麻痹速度快的后排威胁，再交给慢速队友。地面免疫，已麻痹的目标也不能再催眠。',
 大蛇瞪眼:'先限制高速目标。队友打算催眠或灼伤时，别抢占异常状态。',
 磷火:'优先烧伤物理打手。避开火系和毅力，落空时要有能承受反击的退路。',
 再来一次:'看到对方刚用回复或强化招时锁招，再换入克制它的队友。后手可能锁到下一招。',
 隐形岩:'对方还有多只没上场时再铺，削掉后排的满血披带。魔法防守和已在场目标不受影响。',
 毒菱:'对方还有多只落地又能中毒的后排时再铺，对面落地毒系会吸收毒菱。',
 撒菱:'后排多为地面上的对手才值得布场，遇到飞行和飘浮改为直接进攻。',
 顺风:'开顺风前先找好接替者，避免把短暂的提速回合都用在换人上。',
 反射壁:'看见物攻手再开墙，下一位队友也能减伤。对方特攻仍要另防。',
 光墙:'对特殊攻击手开光墙，再让队友上场。物理招式仍能打出原来的伤害。',
 挑衅:'能先动时拦下催眠、布场或回复。若对面只有伤害招就直接打。',
 守住:'看清对方锁在哪一招，或等一回合天气伤害。连续使用会失败，也可能白送强化。',
 黑雾:'对面叠起强化再用。黑雾会一并消去己方的强化。',
 撒娇:'对物攻手用撒娇再换队友。恒净之躯和怪力钳能挡降攻。'
};
const pveRecovery='自我再生 生蛋 喝牛奶 羽栖 偷懒 回复指令'.split(' ');
const pveSetup='龙之舞 剑舞 健美 诡计 冥想'.split(' ');
const pveTopAbilities='大力士 瑜伽之力 威吓 适应力 加速 无防守 魔法防守 纯朴 日照 降雨 降雪 扬沙 飘浮 蓄电 电气引擎 储水 引火 毒疗 厚脂肪 干燥皮肤 天恩 有色眼镜 复眼 坚硬岩石 过滤 破格 不眠 铁拳 毅力 叶绿素 悠游自如 单纯 自然回复 胆量'.split(' ');
const pveFixed={49:20,82:40};
function pveAbility(p,options){
 const has=a=>p.abilities.includes(a);
 if([164,229].includes(p.id))return '不眠';
 if(has('连续攻击')&&options.some(e=>romEffects[e.m.id]?.effect===29))return '连续攻击';
 if(has('技术高手')&&options.some(({m})=>m.power>=35&&m.power<=60&&(m.priority>0||p.types.includes(m.type))))return '技术高手';
 if(has('一般皮肤')&&has('迷人之躯'))return '迷人之躯';
 return pveTopAbilities.find(has)||p.abilities[0];
}
// 不把反击、条件招、蓄力和休息回合当普通打点。低威力多段招按段数评估。
const pveConditional=new Set([12,32,37,63,68,90,99,117,120,130,138,143,149,153,162,173,175,179,205,206,210,214,216,217,218,222,237,243,248,251,253,255,264,283,301,307,308,338,353,363,368,374,376,378,386,387,416,439,459,462,467]);
function pvePower(m,ability){
 if(m.category==='变化'||pveConditional.has(m.id)||m.id===76&&ability!=='日照')return 0;
 const fx=romEffects[m.id]||{};
 const hits=fx.effect===29?(ability==='连续攻击'?5:3):[24,41,155,458].includes(m.id)?2:1;
 let power=m.power||0;
 if(ability==='技术高手'&&power<=60)power*=1.5;
 if(fx.punch&&ability==='铁拳')power*=1.2;
 if([48,198,262,253,269].includes(fx.effect))power*=ability==='坚硬脑袋'?1:ability==='舍身'?1.16:.86;
 if([80,200,284,323,315,434,437,354,276,91,19,291,371,389,252].includes(m.id))power*=.72;
 if(ability==='日照'&&m.type==='火'||ability==='降雨'&&m.type==='水')power*=1.5;
 if(ability==='日照'&&m.type==='水'||ability==='降雨'&&m.type==='火')power*=.5;
 const steady=ability==='无防守'||ability==='降雪'&&m.id===59||ability==='降雨'&&m.id===87;
 const acc=steady?1:Math.min(1,(m.accuracy||100)/100*(ability==='复眼'?1.3:1));
 return power*hits*acc*acc;
}
const pveAutoCache=new Map();
function pveProfile(p,ups,tms){
 if(pveAutoCache.has(p.id))return pveAutoCache.get(p.id);
 if(p.id===92||p.id===93){
  const early=p.id===92;
  const core=['催眠术','黑夜魔影','咒术'].map(name=>ups.find(e=>e.m.name===name));
  const shadow=early?tms.find(e=>e.code==='TM30'):ups.find(e=>e.m.name==='暗影球');
  return {title:early?'第一馆前就能催眠':'保留黑夜魔影，暗影球主攻',ability:'飘浮',moves:[shadow,...core],progress:true,
   advice:early?'喇叭芽之塔 2、3 层夜晚抓 Lv.4 鬼斯。催眠术入队就有，命中 65。Lv.15 学黑夜魔影，打完小松就能用 TM30 发挥 100 特攻。Lv.25 进化成鬼斯通，Lv.38 再进化成耿鬼。':'想省 TM30，等 Lv.33 自学暗影球。打蜜柑的壶壶时用固定伤害的黑夜魔影，遇到低特防的大钢蛇改用暗影球。Lv.38 直接进化成耿鬼，无需通信。'};
 }
 const growth=evolutions.find(e=>e.from===p.id&&e.methodId===4);
 const progress=growth&&growth.param<=55&&ups.some(e=>e.levels[0]<=growth.param&&e.m.power>=35);
 const cycle=progress?ups.filter(e=>e.levels[0]<=growth.param):ups;
 const available=[...cycle,...tms.filter(v=>v.site&&!progress&&!cycle.some(e=>e.m.id===v.m.id))];
 const ability=pveAbility(p,available);
 const [hp,atk,def,spa,spd,spe]=p.stats,pa=atk*(['大力士','瑜伽之力'].includes(ability)?2:1);
 const phys=pa>=spa,bulk=hp*(def+spd)>=16000;
 const stab=m=>p.types.includes(m.type),stat=m=>m.category==='物理'?pa:spa;
 const base=m=>pvePower(m,ability)*stat(m)/Math.max(pa,spa)*(stab(m)?ability==='适应力'?2:1.5:1);
 const rank=e=>base(e.m)+(e.m.priority>0?17:0)+(e.code?-10:4)+(e.m.id===223&&ability==='无防守'?18:0)+(e.m.id===268||e.m.id===369?10:0);
 const attacks=available.filter(e=>base(e.m)>0).sort((a,b)=>rank(b)-rank(a));
 const moves=[],add=e=>{if(e&&moves.length<4&&!moves.some(x=>x.m.id===e.m.id))moves.push(e)};
 const lead=attacks.find(e=>stab(e.m)&&rank(e)>=.72*rank(attacks[0])&&![252,389].includes(e.m.id))||attacks[0];
 const typeSet=()=>moves.filter(e=>e.m.category!=='变化').map(e=>e.m.type);
 const coverage=()=>{
  const present=typeSet();
  const score=e=>rank(e)+ssTypeNames.reduce((s,t)=>s+(ssFactor(e.m.type,[t])>1&&!present.some(v=>ssFactor(v,[t])>1)?(ssFactor(t,p.types)>1?11:5):0),0);
  return attacks.filter(e=>!present.includes(e.m.type)&&stat(e.m)>=.62*Math.max(pa,spa)&&base(e.m)>=(progress?45:48)&&(!progress||e.m.id!==33)).sort((x,y)=>score(y)-score(x))[0];
 };
 const util=names=>names.map(n=>available.find(e=>e.m.name===n)).find(Boolean);
 const utility=util(['蘑菇孢子','暗黑洞','恶魔之吻','催眠粉','寄生种子','哈欠','再来一次','磷火','电磁波','麻痹粉','大蛇瞪眼','撒娇']);
 const boost=ability==='懒惰'||!lead||(lead.m.category==='物理')!==phys?null:util(phys?['龙之舞','剑舞','健美']:['诡计','冥想']);
 const heal=util(pveRecovery),team=util(['隐形岩','黑雾','顺风','撒菱','毒菱',spe>=85?'挑衅':'反射壁','光墙']);
 const quick=attacks.find(e=>e.m.priority>0&&![252,389].includes(e.m.id)&&stat(e.m)>=.7*Math.max(pa,spa));
 const restricted=!tms.length&&ups.length<=4||[63,202,360,235].includes(p.id);
 if(restricted)ups.slice(-4).forEach(add);
 else{
  add(lead);
  if(progress)add(cycle.find(e=>[268,369].includes(e.m.id)));
  if(ability==='加速')add(util(['守住']));
  if(lead&&ability!=='懒惰'&&utility&&['蘑菇孢子','暗黑洞','催眠粉','恶魔之吻'].includes(utility.m.name))add(utility);
  if(bulk&&heal&&hp>1&&ability!=='懒惰')add(heal);
  add(coverage());
  if(boost&&(!bulk||rank(lead)>90)&&moves.some(e=>base(e.m)&&e.m.category===lead.m.category))add(boost);
  if((ability!=='懒惰'||p.id===287)&&(!moves.some(e=>e.m.category==='变化')||!boost&&bulk))add(utility||team);
  if(quick&&quick.m.type!==lead?.m.type)add(quick);
  add(coverage());
  if(ability!=='懒惰'){add(team);add(utility);if(hp>1)add(heal)}
  add(coverage());add(quick);
  if(!moves.length)cycle.slice(0,3).forEach(add);
 }
 const main=moves.find(v=>base(v.m)>0),tools=moves.filter(e=>pveUtilities[e.m.name]);
 const side=moves.find(e=>e!==main&&base(e.m)>0&&e.m.type!==main?.m.type);
 const role=main?.m.category==='物理'?'物攻':'特攻';
 const title=progress&&!restricted?'进化前 · Lv.'+growth.param:restricted?'当前形态能做什么':tools.some(e=>pveSetup.includes(e.m.name))?tools.find(e=>pveSetup.includes(e.m.name)).m.name+'强化':bulk&&tools.length?(def>=spd?'接物攻':'接特攻')+'与'+tools[0].m.name:main?(spe>=95?'高速':'')+role+' · '+main.m.name:'辅助与培养取舍';
 const hit=main?.m;
 const first=hit?`${ability==='大力士'||ability==='瑜伽之力'?ability+'提高实际物攻。':''}主攻用${hit.name}${stab(hit)?'，有本系加成':''}。`:'';
 const extra=side?ssTypeNames.filter(t=>ssFactor(hit.type,[t])<1&&ssFactor(side.m.type,[t])>1):[];
 const second=side?(extra.length?`遇到抵抗它的${extra.slice(0,2).join('、')}系，改用${side.m.name}打弱点。`:side.m.priority>0?`${side.m.name}留给高速残血。`:`${side.m.name}${ssTypeNames.some(t=>ssFactor(side.m.type,[t])>1)?'可补打'+ssTypeNames.filter(t=>ssFactor(side.m.type,[t])>1).slice(0,3).join('、')+'系的弱点':'用来补充等倍伤害'}。`):'';
 const special={
  403:'先留住 Lv.9 伏特替换。Lv.13 的疯狂伏特打得更疼，确认能收掉再承担反伤。优先保留威吓个体。',
  404:'伏特替换用来换队友，疯狂伏特用来收尾。Lv.18 学咬住补幽灵。Lv.30 进化后再去回忆冰冻牙。',
  114:'想进化成物攻 125 的巨蔓藤，先留 Lv.27 拍落，Lv.33 学原始之力并保留。不要为了过渡把稀缺的特殊草系技能机用掉。',
  194:'Lv.9 泥巴射击处理三合一磁怪。按时 Lv.20 进化能早点补双防，限级打舞女可以拖到 Lv.33 先学地震。',
  246:'岩崩先打飞行和火系，四倍怕水和草。嫌练级久就到能攀瀑时再抓 Lv.40 沙基拉斯。',
  247:'Lv.41 咬碎、Lv.47 地震、Lv.54 尖石攻击都能自学，把技能机留给别人。到 Lv.55 再转扬沙。',
  285:'按时进化能早用音速拳。要蘑菇孢子就留到 Lv.45 再进化，先用寄生种子和麻痹粉帮队友换入。',
  215:'想用先制冰砾就让狃拉练到 Lv.47。提前进化成玛狃拉无法靠它自己的升级表或回忆补回。',
  339:'赠送的泥泥鳅先用水之波动打高物防目标，Lv.26 震级的伤害不固定。想要龙舞配单纯，等 34 号道路培育屋开放后另孵。',
  63:'凯西升级只学瞬间移动。先用队友带到 Lv.16 进化，急需参战再考虑兼容的特殊技能机。',289:'懒惰会空过回合。抓单次高伤害，若对面趁机强化或回复，就及时换下。',287:'懒惰会让对手多拿行动回合。先用哈欠逼换，尽早进化再承担输出。',374:'升级表只有猛撞。带练到 Lv.20 进化，别在反伤中耗光血量。'};
 const advice=buildSpecial[p.id]||special[p.id]||(restricted?'升级选择很少。先看下方进化条件，别把练级时间都花在这个形态。':first+second+(tools.length?pveUtilities[tools[0].m.name]:''));
 if(progress&&!restricted&&moves.length<3){
  for(const e of cycle.filter(v=>v.m.category==='变化'&&!pveUtilities[v.m.name]&&!['跃起','聚气','挥指','玩泥巴','玩水','瞬间移动','影子分身'].includes(v.m.name)).reverse()){
   if(moves.length>=2)break;
   add(e);
  }
 }
 const note=progress&&!restricted&&growth?'按时进化时先练到 Lv.'+growth.param+'，再查'+dex[growth.to-1].name+'的学习表。':'';
 const result={title,ability,advice:advice||note||'先查下方进化路线与可用技能机。',moves,tools,progress};
 pveAutoCache.set(p.id,result);return result;
}
// 只比较相邻两形态的升级表。同一招若能靠进化后回忆补回，不列为错过。
function pveBeforeEvolution(id){
 const links=evolutions.filter(e=>e.to===id||e.from===id);
 const notes=[];
 for(const ev of links){
  const former=dex[ev.from-1],next=dex[ev.to-1];
  const canLearn=new Set(learnset[next.id].map(([,mid])=>mid));
  const alsoTM=new Set(compat[next.id].map(k=>machines[k]));
  const learned=new Set();
  const rows=[];
  for(const [lv,mid] of learnset[former.id]){
   if(canLearn.has(mid)||learned.has(mid))continue;
   learned.add(mid);
   const m=skills[mid-1],ability=next.abilities[0];
   const power=pvePower(m,ability);
   const score=(pveUtilities[m.name]?100:0)+(m.priority>0?95:0)+power*(next.types.includes(m.type)?1.25:1);
   if(score>=75||[147,333,420,268,430].includes(mid))rows.push({m,lv,score:score+(pveKeep[next.id]?.slice(1).includes(mid)?300:0)});
  }
  if(!rows.length)continue;
  const keep=rows.sort((a,b)=>b.score-a.score).slice(0,2).sort((a,b)=>a.lv-b.lv);
  notes.push(`<p>${pLink(former.id)} → ${pLink(next.id)}<br>${keep.map(({m,lv})=>'Lv.'+lv+' '+skillLink(m)+(alsoTM.has(m.id)?'（进化后兼容技能机）':'')).join('、')}</p>`);
 }
 return notes.length?`<details class="pveBench"><summary>进化前可保留的招式 · ${notes.length} 条路线</summary>${notes.join('')}<small>${gameMark()}　以上招式列在前一形态的升级表，进化后不能靠本形态升级或回忆补回。仅列部分实用招式，可能还有教学等其他途径。</small></details>`:'';
}
function pveBench(p,plan){
 const {ability,moves}=plan;
 const unit={id:p.id,ability,item:0};
 const weak=ssTypeNames.filter(t=>ssDefense(t,unit)>1).sort((a,b)=>ssDefense(b,unit)-ssDefense(a,unit));
 const safe=ssTypeNames.filter(t=>ssDefense(t,unit)<1).sort((a,b)=>ssDefense(a,unit)-ssDefense(b,unit));
 const main=moves.find(e=>pvePower(e.m,ability));
 const early=learnset[p.id].map(([lv,id])=>({lv,m:skills[id-1]})).filter(e=>e.lv<=25&&(!main||main.code||main.levels?.[0]>e.lv)&&!moves.some(v=>v.m.id===e.m.id)&&e.m.category!=='变化'&&
  (pveFixed[e.m.id]||pvePower(e.m,ability)>=40&&(p.types.includes(e.m.type)||e.m.category===main?.m.category)))
  .sort((a,b)=>Number(!!pveFixed[b.m.id])-Number(!!pveFixed[a.m.id])||Number(p.types.includes(b.m.type))-Number(p.types.includes(a.m.type))||pvePower(b.m,ability)-pvePower(a.m,ability))[0];
 const prep=early&&!plan.progress&&main&&!buildSpecial[p.id]&&![114,215,63].includes(p.id)&&!buildPicks.has(p.id)&&!['泥巴炸弹','迁怒'].includes(early.m.name)?`<p><b>成型前</b>　${early.lv===1?'初始表有':'Lv.'+early.lv+' 可学'}${skillLink(early.m)}${pveFixed[early.m.id]?'，有效命中时固定打 '+pveFixed[early.m.id]+' 点':''}。${main.code?'拿到 '+main.code:'学到'+main.m.name} 后再换。</p>`:'';
 const help=plan.tools?.slice(1).map(e=>pveUtilities[e.m.name]).join('')||'';
 const side=safe.length?'可预判'+safe.slice(0,3).map(t=>t+' '+ssEff(ssDefense(t,unit))).join('、')+' 换入。':'没有常规抗性时，优先等队友安全送上场。';
 const risk=weak.length?'先查对手有没有'+weak.slice(0,3).map(t=>t+' '+ssEff(ssDefense(t,unit))).join('、')+' 的招式。':'仍要看对手的实际攻击和强化。';
 const warnings=[];
 for(const {m} of moves){
  const fx=romEffects[m.id]||{};
  if(m.id===252)warnings.push('击掌奇袭只在刚上场时有效。');
  if(m.id===389)warnings.push('突袭遇到变化招会失败。');
  if([80,200,37].includes(m.id))warnings.push(m.name+'会锁招，先清掉抵抗它的对手。');
  if([315,354,434,437].includes(m.id))warnings.push(m.name+'会大幅降特攻，打完准备换人。');
  if([48,198,262,253,269].includes(fx.effect)&&ability!=='坚硬脑袋'&&ability!=='魔法防守')warnings.push(m.name+'会反伤，别把最后一击也算成无损。');
  if(fx.effect===29)warnings.push(ability==='连续攻击'?m.name+'命中后按五段算。按第四世代，满血披带仍可能保命。':m.name+'段数有波动，别用最高伤害安排补刀。');
 }
 return `<details class="pveBench"><summary>换入风险与招式取舍</summary>${prep}<p>${side}${risk}</p>${help?'<p>'+help+'</p>':''}${warnings.length?'<p>'+warnings.join('')+'</p>':''}<small>按默认形态、${ability}和单一攻击属性估算。未计双属性对手的抗性组合、破格、天气与场地。</small></details>`;
}

// 默认对位只取本场一只对手，最危险的反击不代表 AI 的下一招。
const pveTrials=new Map();
function pveCounter(b,t,id,ability,lv,moves){
 const idx=b.team.indexOf(t),key=[b.id,idx,id,ability,lv,...moves].join('/');
 if(pveTrials.has(key))return pveTrials.get(key);
 const a=ssUnit(id,lv,{ability,iv:Array(6).fill(15),moves}),d=ssFoe(t);
 const weather=ssWeatherFor(a,d),opts={weather,doubles:ssDoubles(b)};
 const go=ssRows(a,d,opts)[0];
 const replies=ssRows(d,a,opts).sort((x,y)=>y.hi-x.hi);
 const risk=replies[0],speed=ssSpeed(a,weather),foe=ssSpeed(d,weather);
 const priority=replies.find(h=>h.hi&&h.m.priority>(go?.m.priority||0));
 const first=(go?.m.priority||0)===(risk?.m.priority||0)?speed>foe:(go?.m.priority||0)>(risk?.m.priority||0);
 const out=go?.lo/go?.hp||0,back=risk?.hi/risk?.hp||0;
 const score=Math.min(out,1)+.5*(go?.ko||0)+(first ? .18 : 0)-Math.min(1.3,back)*.65-(back>=1&&!first ? .65 : 0);
 const row={b,t,idx,a,d,weather,go,risk,speed,foe,priority,first,score};
 pveTrials.set(key,row);return row;
}
function pveRisk(row){
 const {d,go,risk,priority,first}=row;
 if(!go&&!row.a)return '缺少可估算攻击';
 if(!go){
  const m=skills[row.a.moves[0]-1];
  if(m.name==='挑衅')return row.speed>row.foe?'能先手封变化招':'可能来不及封招';
  if(m.name==='黑雾')return '清强化，不清异常';
  if(m.name==='隐形岩')return '只伤后续换入者';
  if(m.name==='催眠术')return '防替身与催眠落空';
  return '先看能否承受反击';
 }
 if(!go?.hi&&go)return '此招无伤害，换招';
 if(risk?.hi>=risk?.hp&&(!first||!go||go.ko<1))return first?'反击可能致命':'有先被击倒的风险';
 if(go?.sash)return '满血披带，留补刀';
 if(priority)return '防先制'+priority.m.name;
 if(go?.m.id===389)return '对手用变化招会失败';
 if(!risk?.hi)return '另查变化招与特殊伤害';
 if(go.ko===1&&first&&!['Quick Claw','Focus Band'].includes(ssBridge.items[d.item]))return '先动且命中可击倒';
 if(risk.hi*2>=risk.hp)return '别硬换上来连吃两击';
 if(ssBridge.items[d.item]==='Focus Sash')return '提前削血，破满血披带';
 return '留意强化和异常状态';
}
function priorityText({priority,go,risk}){
 const text=[];
 if(priority&&priority!==risk&&!(priority.id===389&&!go))text.push('先制 '+priority.m.name+' '+ssPercent(priority));
 if(go&&[48,198,262,253,269].includes(romEffects[go.id]?.effect))text.push('注意反伤');
 return text.length?'<div>'+text.join(' · ')+'</div>':'';
}
function pveLine(row,compact=false){
 const {b,t,a,d,weather,go,risk,speed,foe,idx}=row;
 const hit=go?go.m.name+' '+ssPercent(go):skills[a.moves[0]-1].name+' · 变化招';
 const warn=d.moves.filter(i=>skills[i-1].category==='变化'||ssUnsupported[i]).map(i=>skills[i-1].name);
 const ret=risk?risk.m.name+' '+ssPercent(risk):'无可估算攻击';
 const who=memberName(t)+' Lv.'+d.lv;
 return `<div class="pveLine">${compact?'<b>'+who+' · '+pveRisk(row)+'</b>':''}
 <div>${d.ability} · ${itemIcon(t.itemId)}${t.item||'无道具'}${weather?' · '+ssWeather[weather]:''}</div>
 <div>速度　我 ${speed} / 敌 ${foe}　${ssOrder(speed,foe)}</div>
 <div>我方　${hit}${go?.hits>1?'（'+go.hits+' 段）':''}</div><div>对手　${ret}</div>
 ${warn.length?'<div>另防　'+warn.join('、')+'</div>':''}
 ${go&&go.lo>0&&go.lo<go.max&&go.hits===1&&![162,283,206,284,323,389,371,252].includes(go.id)?`<div>收尾　对手剩 ${go.lo} / ${go.max} HP 或更少时，按当前条件命中可收掉。</div>`:''}
 ${priorityText(row)}
 ${go?.sash?'<div>满血气势披带保留 1 HP。</div>':''}
 ${go?.m.accuracy&&go.m.accuracy<100?'<div>我方招式基础命中 '+go.m.accuracy+'。</div>':''}
 ${go?`<a class="link" href="#calc/pve/${b.id}/${idx}/${a.id*1000+go.id}">按这组条件试算 ↗</a>`:risk?`<a class="link" href="#calc/from/${b.id}/${idx}/${risk.id}">看对方攻击 ↗</a>`:''}</div>`;
}
function pveTrial(row,others=[]){
 if(!row)return '';
 const {a,b,t,go}=row;
 const hit=go?' · '+go.m.name+' '+ssPercent(go):'';
 return `<details class="pveTrial"><summary>对${memberName(t)}${hit}<span>${pveRisk(row)}</span></summary>
 <b>${ssName(a)} Lv.${a.lv} · ${a.ability} 对 ${memberName(t)} Lv.${t.lv}</b>
 ${pveLine(row)}
 ${others.length?`<details><summary>同一招对其他队员 · ${others.length}</summary>${others.map(r=>pveLine(r,true)).join('')}</details>`:''}
 <small>本站试算 · 我方按本场最高等级，性格无修正、个体均 15、努力 0、无道具。对手按本场记录及推算。双方满血同时上场，只计两只的入场特性，默认无其他天气与强化。百分比为命中后占目标满血的比例，披带生效前计数。比较可估算的最高反击，不预测出招。速度未计先制招式。${ssDoubles(b)?'双打未计搭档与集火。':''}${gameMark()} ${external('https://github.com/smogon/damage-calc/blob/master/calc/src/mechanics/gen4.ts','计算公式')} ${external('https://bulbapedia.bulbagarden.net/wiki/Focus_Sash#Generation_IV','披带规则')}</small></details>`;
}
function pveChosenAbility(id){
 const p=dex[id-1];
 return buildPicks.get(id)?.ability||buildProfile(p).ability;
}
function pveTacticTrial(r,b,limit){
 const ability=pveChosenAbility(r.id);
 const targets=b.team.map(t=>pveCounter(b,t,r.id,ability,limit,[r.move]));
 const slot=tacticPlans[b.id].options.findIndex(([k])=>tacticRoutes[k]===r);
 const index=pveTargets[b.id][slot]-1;
 return pveTrial(targets[index],targets.filter(t=>t.idx!==index));
}
const pveManualTargets={306:185,411:142,359:386,68:248,184:142,398:465,260:142,257:470,286:423,461:445,91:373,445:219,94:205,157:205,423:479,323:465,405:131,248:6,15:470,195:474,340:466,219:139,465:141,470:423,130:373,222:373,181:130,131:373,431:36,319:386,212:386,149:230,462:130,448:143,179:227,422:208,163:292,155:227,58:200};
function pveDexTrial(p,plan,r,no){
 if(!r?.before||[132,201,202,235,360].includes(p.id))return null;
 const stages=stageBook.filter(s=>s.no>=buildStart(p.id,r)&&(!no||s.no<=no));
 const manual=plan.battle!=null;
 const next=evolutions.find(e=>e.from===p.id&&e.methodId===4);
 const floor=Math.max(1,...r.steps.map(v=>+(v.ev.method.match(/Lv\. (\d+)/)?.[1]||0)),Math.min(...(r.e.slots?.[r.origin]||[[+(r.e.note?.match(/Lv\. (\d+)/)?.[1]||1)]]).map(v=>v[0])));
 const picks=[];
 for(const s of stages){
  if(manual&&s.battle!==plan.battle)continue;
  const b=battles[s.battle],lv=ssMax(b);
  if(lv<floor||!manual&&next&&lv>next.param+3)continue;
  const moves=plan.moves.filter(e=>(e.from?e.lv<lv:!e.source)&&(e.from|| (e.site?e.site.before<=s.no:e.levels?.some(l=>l<=lv&&(l>1||s.no>=5||!r.steps.length))))&&pvePower(e.m,plan.ability)&&![252,389,19,91,291].includes(e.m.id));
  if(!moves.length)continue;
  const named=pveManualTargets[p.id];
  for(const t of b.team){
   if(manual&&named&&t.id!==named)continue;
   if(p.id===359&&b.id===37&&b.team.indexOf(t)!==2)continue;
   const mult=Math.max(...moves.map(e=>ssFactor(e.m.type,t.types||dex[t.id-1].types)));
   if(!manual&&mult<2)continue;
   const target=manual&&plan.tip.includes(dex[t.id-1].name);
   picks.push({b,t,lv,moves,score:(target?8:0)+Math.min(4,mult)-.2*s.no});
  }
  if(picks.length>=4)break;
 }
 const rows=picks.sort((x,y)=>y.score-x.score).slice(0,4).map(({b,t,lv,moves,score})=>{
  const row=pveCounter(b,t,p.id,plan.ability,lv,moves.map(e=>e.m.id));
  return {row,rank:row.score+(score>=5?3:0)};
 }).filter(o=>o.row.go?.hi).sort((x,y)=>y.rank-x.rank);
 const best=rows[0]?.row;
 if(!manual&&best&&!best.first&&best.risk?.lo>=best.risk?.hp)return null;
 return best;
}

// 三个容易误判的对位：龙舞收益、晴天速度、后期威吓与披带。
function pveCompare(id){
 const [bid,target,move,heading,labels,note]={
  340:[25,466,89,'单纯与龙之舞',['未强化','一次龙舞'],'先手权也变了。电击魔兽如果仍是满血，披带会让它多拿一次行动。先破披带再舞。顽皮雷弹的大爆炸能直接击倒这里的满血鲶鱼王。'],
  405:[22,130,209,'小银的暴鲤龙',['未中威吓','已中威吓'],'即便吃过威吓，仍有足够的伤害。不过伦琴猫较慢，对方还有气势披带。先让队友削血，留足体力再上。大力鳄会地震，不要原样照搬。'],
  465:[28,141,438,'晴天改变谁先动',['无天气','有晴天'],'打镰刀盔，火力已经够用。晴天让叶绿素巨蔓藤先于普通招行动，但水流喷射仍有先制。强力鞭打也可能落空。']
 }[id];
 const b=battles[bid],t=b.team.find(v=>v.id===target),d=ssFoe(t);
 const a=ssUnit(id,ssMax(b),{iv:Array(6).fill(15),ability:buildPicks.get(id).ability});
 const rows=labels.map((label,i)=>{
  const actor=ssCopy(a),enemy=ssCopy(d);
  if(id===340)actor.boost[1]=actor.boost[5]=i;
  if(id===405)enemy.on=!!i;
  const h=ssHit(actor,enemy,move,{weather:id===465&&i?'Sun':''});
  return '<div class="pveCompare"><b>'+label+'</b><span>速度 '+h.as+' / '+h.ds+'</span><strong>'+ssRange(h)+'</strong></div>';
 });
 return '<div class="buildExample"><b>'+heading+'</b><div>Lv.'+a.lv+' '+ssName(a)+' · '+skills[move-1].name+' → '+ssName(d)+' · HP '+ssMon(d).maxHP()+'</div>'+rows.join('')+'<p>'+note+'</p><details><summary>试算条件与依据</summary>速度依次为我方、敌方，右列是命中后伤害，未扣除披带保命。性格无修正，个体 15、努力 0，无道具。仅改变所列条件。'+gameMark()+' '+external('https://github.com/smogon/damage-calc/blob/master/calc/src/mechanics/gen4.ts','第四世代公式')+' <button class="link" data-detail="battle/'+bid+'">'+b.name+' · 对手配置</button></details></div>';
}
