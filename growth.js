'use strict';
// These are editorial preferences. The candidates themselves come from the ROM tables.
const levelPriorities={
 92:'催眠术 黑夜魔影 舌舔 奇异之光',93:'暗影球 催眠术 黑夜魔影 奇异之光',94:'暗影球 十万伏特 催眠术 同命',
 403:'疯狂伏特 伏特替换 撞击 瞪眼',404:'疯狂伏特 咬住 伏特替换 雷电牙',405:'疯狂伏特 伏特替换 咬碎 雷电牙',
 194:'泥巴射击 泡沫 瞬间失忆 哈欠',195:'地震 攀瀑 哈欠 瞬间失忆 泥巴射击 泡沫',
 339:'震级 水之波动 瞬间失忆 泡沫',340:'地震 攀瀑 震级 水流尾 瞬间失忆',
 218:'喷射火焰 喷烟 火花 自我再生 原始之力 哈欠',219:'喷射火焰 日光束 大地之力 自我再生 原始之力',
 246:'岩崩 咬住 刺耳声',247:'地震 咬碎 岩崩 以牙还牙',114:'催眠粉 超级吸取 原始之力 拍落',465:'强力鞭打 拍落 麻痹粉 地震 超级吸取 原始之力',
 179:'电击 电磁波 撞击',248:'咬碎 地震 尖石攻击 岩崩',470:'叶刃 剑舞 光合作用 十字剪'
};
function trainingRoles(id){
 const row=pveRoles[id],tags=buildPicks.get(id)?.tags.split(' ')||[];
 return [row?.[0]?'过渡':'',row?.[1]?'终端':'',tags.includes('通关轮椅')?'轮椅':''].filter(Boolean);
}
function teamFit(id){
 return ({
  15:'双针靠适应力直接输出。对方能抗虫、毒时，保留急速折返的位置。',
  94:'能独立控场和输出。物防低，别让它硬接先制物攻。',
  195:'纯朴适合挡强化。四倍弱草，队里要有人能接草系攻击。',
  219:'日照可以自己开晴天。先看对面的地面和岩石招式，再决定能否留场。',
  248:'扬沙会磨队友的血，先检查气势披带和其他天气手。',
  340:'单纯配龙之舞成型后能连续进攻。威吓也会被放大，先处理对方的威吓手。',
  405:'威吓后可以直接输出，也能用伏特替换接队友。地面系会截断换人。',
  465:'晴天能发挥叶绿素。没有日照时也能靠耐久接水、地面招式。',
  470:'剑舞和光合作用适合持久战。先确认对手的火、冰招式，别急着强化。'
 })[id];
}
function trainLevel(ev){
 if([4,8,9,10,11,12,13,14,22,23].includes(ev.methodId))return ev.param;
 if(ev.methodId===20)return learnset[ev.from].find(([,mid])=>mid===ev.param)?.[0]||0;
 return 0;
}
function trainForm(path,cap){
 let current=path.origin,lv=0;
 for(const step of path.chain){
  const need=trainLevel(step);
  if(need>cap)break;
  current=step.to;lv=Math.max(lv,need);
 }
 return {id:current,lv};
}
function movesAt(id,no,cap,floor=0){
 const mon=dex[id-1],plan=buildProfile(mon);
 const preferred=(levelPriorities[id]||'').split(' ').concat(plan.moves.map(v=>v.m.name));
 const {ups,tms}=buildOptions(mon);
 const pool=new Map(),path=pathFor(id,no);
 // Keep earlier forms' moves learned up to each evolution, never a move from a later form.
 if(path&&path.first<=no&&path.origin!==id){
  let at=1;
  for(const ev of path.chain){
   const until=trainLevel(ev);
   if(!until||until>cap)break;
   for(const [lv,mid] of learnset[ev.from]){
    if(lv<at||lv>until||pool.has(mid))continue;
    const m=skills[mid-1];
    pool.set(mid,{m,source:dex[ev.from-1].name+' Lv.'+lv+' 保留',from:ev.from,lv});
   }
   at=until;
  }
 }
 for(const {m,levels} of ups){
  const lv=levels.find(v=>v>=Math.max(1,floor)&&v<=cap);
  if(!lv||pool.has(m.id))continue;
  pool.set(m.id,{m,source:'Lv.'+lv,lv});
 }
 for(const {code,m,site} of tms){
  if(!site||site.before>no||pool.has(m.id)||!preferred.includes(m.name))continue;
  pool.set(m.id,{m,source:code+' · '+site.place,site});
 }
 const rank=({m})=>{
  const k=preferred.indexOf(m.name);
  if(pveConditional.has(m.id)&&!levelPriorities[id]?.split(' ').includes(m.name))return -1;
  if(k>=0)return 1000-k;
  if(!m.power||m.category==='变化')return -1;
  return Math.min(pvePower(m,plan.ability),110)*(mon.types.includes(m.type)?1.5:1)*(m.category==='物理'?mon.stats[1]:mon.stats[3])/180;
 };
 const chosen=[],seen=new Set();
 for(const entry of [...pool.values()].sort((a,b)=>rank(b)-rank(a))){
  const {m}=entry;
  if(rank(entry)<0||chosen.length===4)continue;
  if(chosen.length>=2&&rank(entry)<500&&m.power<=45&&!m.priority)continue;
  if(seen.has(m.type)&&m.category!=='变化'&&!['伏特替换','冰砾','电光一闪','音速拳','急速折返'].includes(m.name))continue;
  if(m.category!=='变化'&&!['伏特替换','急速折返'].includes(m.name))seen.add(m.type);
  chosen.push(entry);
 }
 return chosen;
}
function stageTraining(p,path,no){
 if(!path||path.first>no)return '';
 const level=s=>Math.max(...battles[s.battle].team.map(m=>m.lv));
 const cap=level(stageOf(no)),form=trainForm(path,cap);
 const moves=movesAt(form.id,no,cap,form.lv);
 const row=({m,source})=>`<span>${skillLink(m)}<small>${source}</small></span>`;
 const upgrades=stageBook.slice(no).filter(s=>s.no<=9||s.no===no+1);
 let future='';
 for(const s of upgrades){
  const later=level(s),next=trainForm(path,later);
  const unlocked=movesAt(next.id,s.no,later,next.lv).filter(v=>!moves.some(u=>u.m.id===v.m.id));
  if(next.id===form.id&&!unlocked.length)continue;
  future=`<div class="nextSkill"><b>${s.name}前 · ${dex[next.id-1].name}</b><div class="trainMoves">${unlocked.map(row).join('')||'进化后可先保留已有招式。'}</div></div>`;
  break;
 }
 const extra=buildExtras(p.id).filter(e=>e.egg);
 return `<div class="levelPlan">
 <b>本段先用${dex[form.id-1].name} · 参考 Lv.${cap}</b>
 <div class="trainMoves">${moves.map(row).join('')||'可先保留进化前的招式，下方可查完整学习表。'}</div>
 ${future}
 ${extra.map(e=>`<p class="eggStep"><b>${no>=7?'可安排培育':'小茜前再培育'}</b>　${skillLink(e.m)}需遗传。${buildExtras(e.egg).find(v=>v.m.id===e.m.id)?.how||e.how}。${p.id!==e.egg?e.how+"。":""}${locLink(e.place)} · ${gameMark()}</p>`).join('')}
 <small>参考本段主战对手的最高等级。只列升级招式和按路线可得的机器。进化前的招式要留好，错过的低等级招式可能要回忆。</small></div>`;
}
function trainingMatchups(id,no){
 const rows=[];
 for(const stage of stageBook){
  const pick=stage.picks.find(v=>v[0]===id);
  if(pick)rows.push({stage,b:battles[stage.battle],tip:pick[2]});
 }
 const plan=buildPicks.get(id);
 if(plan?.tip&&!rows.some(x=>x.b.id===plan.battle)){
  const b=battles[plan.battle],stage=stageIndexForBattle(b);
  if(stage)rows.push({stage,b,tip:plan.tip});
 }
 if(!rows.length)return '';
 rows.sort((a,b)=>((a.stage.no-no+27)%27)-((b.stage.no-no+27)%27));
 return `<details class="fold trainMatch" ${rows[0].stage.no===no?'open':''}><summary>对战用途 · 本站分析 · ${rows.length} 场</summary>${rows.map(({stage,b,tip})=>
 `<a href="${stageFightHash(stage,b)}">${stage.no===no?'本段':'第 '+stage.no+' 段'} · ${b.name} ›</a><p>${tip}</p>`).join('')}</details>`;
}
function trainingFacts(p,plan,no){
 const r=buildMainRoute(p.id,no),path=pathFor(p.id,no);
 const ready=path&&path.first<=no;
 const group=stageChoiceFor.get(path?.source),special=path&&specialMon(path.source);
 const status=!path?'进度待核':!ready?'后续可得':special?group?.title||'特殊定点':path.chain.length?'可开始培养':'可直接获得';
 const start=path?.chain.find(ev=>ev.methodId===20);
 const roles=trainingRoles(p.id),notes=pveRoles[p.id],guide=buildGuides[p.id];
 const advice=guide?.brief||(no>=9&&notes?.[1])||notes?.[0]||notes?.[1]||plan.advice;
 const direct=(accessBook().mons.get(p.id)||[]).find(e=>!specialMon(e)&&e.before<=no);
 const alternate=accessBook().special.get(p.id);
 const normal=accessBook().regular.get(p.id);
 const rare=alternate&&alternate!==path&&alternate.first<=no;
 const costs=plan.moves.filter(e=>e.code||e.source||e.levels?.length===1&&e.levels[0]===1);
 return `<section class="trainerRead">
 <div class="runTitle"><b>${stageOf(no).name}前 · ${status}</b><small>${no!==runState.no?'预览':'当前进度'}</small></div>
 <div class="trainTags">${roles.map(t=>`<b>${t}</b>`).join('')}<span>${plan.ability} · 本站${buildPicks.has(p.id)?'推荐':'分析'}</span></div>
 <p>${advice}</p>
 <div class="runAccess">${group?`<strong>${group.title} · ${group.ids.length} 选 1</strong>`:''}${buildAccess(p,r)}
 ${start?`<small>${dex[start.from-1].name} Lv.${trainLevel(start)} 可学${skills[start.param-1].name}。</small>`:''}
 ${special&&normal?`<p>常规路线 · ${stageLink(normal.first)} ${locLink(normal.source.place)}${normal.chain.length?' · 从'+dex[normal.origin-1].name+'培养':''}</p>`:''}
 ${rare?`<p>特殊机会 · ${locLink(alternate.source.place)} ${stageChoiceFor.get(alternate.source)?.title||'定点'}${alternate.chain.length?' · 从'+dex[alternate.origin-1].name+'培养':''}</p>`:''}
 ${direct&&path?.chain.length?`<p>也能直接获得 · ${locLink(direct.place)} ${way(direct)}</p>`:''}</div>
 ${ssPartyActions(p.id)}
 ${stageTraining(p,path,no)}
 ${trainingMatchups(p.id,no)}
 <div class="goalPlan"><b>成型配招 · 本站建议</b><div class="trainMoves">${plan.moves.map(v=>`<span>${skillLink(v.m)}<small>${v.code? v.code+' · '+(v.site?.before?stageOf(v.site.before).name+'前':'进度待核'):v.source||(v.levels?.some(n=>n>1)?'Lv.'+v.levels.find(n=>n>1):'初始／回忆')}</small></span>`).join('')}</div>
 ${teamFit(p.id)||notes?.[2]?`<p>${teamFit(p.id)||notes[2]}</p>`:''}
 <small>${costs.length?'培养时留意机器、回忆或额外学习条件。':'这组招式可通过升级学习。'}${guide?.min>no?'完整方案尚未到开放阶段。':''}</small></div>
 </section>`;
}
function pokemonBody(p,a,ev,qa){
 const id=p.id,mode=runState.wiki;
 const facts=`<div class="sub">${p.alias?'旧译 '+p.alias+' · ':''}${p.form||''} 特性　${p.abilities.join(' / ')}　${gameMark()}</div>`;
 const evos=section('进化条件',ev.map(evolutionRow).join(''));
 const map=a.length?`<button class="callout" data-track="${p.id}">${ic('map-pinned',17)} 查看分布地图 · 共 ${unique(a.map(e=>e.place)).length} 个地点${a.some(specialMon)?"（含特殊）":""} →</button>`:'';
 const split=mode?stageBook.length:runContext();
 const normal=inOrder(a.filter(e=>!specialMon(e))),fixed=inOrder(a.filter(e=>specialMon(e)&&e.method!=='问答'));
 const rows=arr=>recordsFold(arr,e=>record(e,'pokemon',id));
 const live=normal.filter(e=>e.before&&e.before<=split);
 const later=normal.filter(e=>!e.before||e.before>split);
 const sites=section('获取地点 · 常规',map+(rows(live)||`<p class="sub">${mode?'未收录常规直接获取记录。':'本阶段未收录常规直接获取记录。'}可查看进化条件和特殊机会。</p>`)+
  (later.length?`<details class="fold"><summary>后续与待核记录 · ${later.length}</summary>${rows(later)}</details>`:''));
 const choice=section('限选、定点与闪光',fixed.length?rows(fixed):'')+
  section('烟墨市异色问答',qa.length?`<p>${gameMark()} · 脚本 #943 · Lv. 10 异色野生战，建议存档并备好球。按序选择，跳过未出现的问题。</p>${recordsFold(qa,t=>'<p>'+t.slice(0,5).join(' → ')+'</p>',3)}${answerLink(id)}`:'');
 const moves=section('升级招式 · The End 1.0',`<div class="sub">${gameMark()} · 按等级排列。</div><div class="learn">${[...learnset[id]].sort((a,b)=>a[0]-b[0]).map(([l,m])=>`<div><small>Lv. ${l}</small>${skillLink(skills[m-1])}</div>`).join('')}</div>`)+tmLinks(id)+buildExtraList(id)+fullLessons(id);
 const references=buildHistory(p)+section('专题实况',bonus.filter(s=>s.title.includes(p.name)).map(s=>external(s.url,s.title)).join('<br>'));
 const opponents=relatedBattles(b=>b.team.some(m=>m.id===id),'使用它的对手');
 const flags=shinyTip(id)+contextCautions('mons',id)+(id===354?'<a class="callout" href="#checks">文件里的招式顺序有倒置，查看核对结果 →</a>':'');
 const data=statDetail(p)+romStats(p)+formSection(id)+buildAttribution(p);
 const collect=collectionToggle('pokemon',id);
 if(mode)return facts+data+evos+sites+choice+moves+opponents+flags+references+collect+ssPartyActions(id)+
  `<details class="fold deepPlan"><summary>本站培养建议与对战分析</summary>${buildSection(p)}</details>`;
 return facts+trainingFacts(p,buildProfile(p),split)+collect+
  section('培养建议与实战',`<details class="fold deepPlan"><summary>进阶打法、替换招式与对战试算</summary>${buildSection(p)}</details>`)+
  sites+evos+flags+choice+data+moves+
  `<details class="fold"><summary>对手记录与专题资料</summary>${opponents+references}</details>`;
}
