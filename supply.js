'use strict';
const sourceScript='https://github.com/ivylyx/absolute-soulsilver-wiki/blob/main/scripts/lessons.py';
function lessonMark(){
 return `${gameMark()}　${external(sourceScript,'读取脚本')} · 遗传表 a/2/2/9，常规教学表 waza_oshie.bin。教学标记不保证特殊 NPC 接受，实际还要看事件脚本。`;
}
function fullLessons(id){
 const egg=lessonData.egg[id]||[],tutor=lessonData.tutor[id]||[];
 const links=arr=>arr.map(mid=>skillLink(skills[mid-1])).join('　');
 if(!egg.length&&!tutor.length)return '';
 return section('遗传与常规教学',`<details class="fold" ${runState.wiki?'open':''}><summary>本形态 · 遗传 ${egg.length} 招 · 教学 ${tutor.length} 招</summary>
 ${egg.length?`<p>孵化时可遗传</p><div class="chips">${links(egg)}</div>`:''}
 ${tutor.length?`<p>常规教学兼容</p><div class="chips">${links(tutor)}</div>`:''}
 <p class="sub">${lessonMark()} 进化前可保留的遗传招式请查幼体图鉴。</p></details>`);
}
const moveFacts=new Map();
function howLearn(mid){
 if(moveFacts.has(mid))return moveFacts.get(mid);
 const level=[],egg=[],tutor=[];
 for(const p of dex){
  const lv=learnset[p.id].filter(([,i])=>i===mid).map(([n])=>n);
  if(lv.length)level.push({id:p.id,lv:Math.min(...lv)});
  if(lessonData.egg[p.id]?.includes(mid))egg.push(p.id);
  if(lessonData.tutor[p.id]?.includes(mid))tutor.push(p.id);
 }
 level.sort((a,b)=>a.lv-b.lv||a.id-b.id);
 const result={level,egg,tutor};moveFacts.set(mid,result);return result;
}
function moveRecords(m){
 const {level,egg,tutor}=howLearn(m.id);
 const group=(name,list,fn)=>list.length?`<details class="fold"><summary>${name} · ${list.length} 种</summary><div class="chips">${list.map(fn).join('')}</div></details>`:'';
 return section('升级可学、遗传与教学',group('升级与初始招式',level,v=>`<span>${pLink(v.id)} Lv.${v.lv}</span>`)+group('幼体遗传表',egg,pLink)+group('常规教学标记',tutor,pLink)+
 `<p class="sub">${lessonMark()} 升级列首次学习等级，特殊形态另查图鉴。</p>`);
}
function npcRecords(m){
 const rows=parties.filter(([, , ,team])=>team.some(u=>u[4]?.includes(m.id)));
 if(!rows.length)return '';
 return section('训练家原始配置',`<details class="fold"><summary>携带${m.name} · ${rows.length} 支队伍</summary>
 ${recordsFold(rows,([n,,,team])=>`<p><button class="link" data-detail="trainer/${n}">训练家 #${n}</button>　${team.filter(u=>u[4]?.includes(m.id)).map(u=>dex[u[0]-1].name+' Lv.'+u[2]).join(' · ')}</p>`,6)}
 <small>${gameMark()} · 按队伍中显式配置的招式编号 #${m.id} 查找。未计自动配招。</small></details>`);
}
function supplyRows(name){
 return inOrder(itemRefs(name).filter(e=>primaryRecord(e)&&!e.detached));
}
function stockCost(e,name){
 const idx=e.items.indexOf(name),id=e.itemIds?.[idx],value=lessonData.price[id];
 const offer=lessonData.offers[e.script+'/'+id];
 if(offer&&e.stock==null){
  const [amount,unit,,checked]=offer,suffix=unit==='coins'?' 枚代币':' 元';
  return (amount!==checked?'检查 '+checked.toLocaleString('en-US')+'，扣除指令 ':'脚本扣除 ')+amount.toLocaleString('en-US')+suffix+' · 每次 1 张';
 }
 if(e.stock!=null&&value>0)return '道具表基价 '+value.toLocaleString('en-US')+' · 以柜台为准';
 if(e.held)return '野生携带 · 可能需要反复遇敌';
 if(e.ground!=null)return '地图拾取 · 先按一份规划';
 if(e.machine==='定点教学')return '定点教学 · 条件按脚本';
 if(e.shop||e.stock!=null)return '商店或兑换 · 库存以现场为准';
 return '事件来源 · 可重复性待核';
}
function supplyNow(name,no,rows=supplyRows(name)){
 const active=rows.filter(e=>e.before&&e.before<=no);
 const near=trailStops[no-1];
 const priority=e=>Number(near.includes(byPlace[e.place]))*8+Number(!e.held)*4+Number(e.before===no)*2+Number(e.documented||false);
 const e=active.sort((a,b)=>priority(b)-priority(a))[0]||rows[0];
 const label=!e?.before?'获取进度待核':active.length?'本段已可尝试':'第 '+e.before+' 段可取';
 if(!e)return `<p>${label} · 暂无可核对的直接来源</p>`;
 return `<div class="supplyWhen"><b>${label}</b> · ${locLink(e.place)} <small>${e.machine||howFound(e)}</small>
 <p>${routeNotes(e,name)}</p><small>${stockCost(e,name)}　${e.before?stageLink(e.before,timing(e)):''}</small>
 <details><summary>依据${active.length>1?'与其他可用地点':''}</summary>${stageCitations(e,name)}　${external(sourceScript,'价格核对脚本')}
 ${active.slice(1).map(v=>`<p>${locLink(v.place)} · ${stockCost(v,name)}　${stageCitations(v,name)}</p>`).join('')}</details></div>`;
}
function evoUses(name){
 const id=itemIconIds.get(norm(name));
 return evolutions.filter(ev=>ev.method.includes(name)||id&&[7,16,17,18,19].includes(ev.methodId)&&ev.param===id);
}
function gearAdvice(name){
 const no=runContext(),steps=evoUses(name),rows=supplyRows(name);
 const inParty=id=>ssParty.some(u=>u.id===id);
 const owns=id=>collectionOwned.has('p:'+id);
 const rank=e=>inParty(e.from)?3:owns(e.from)?2:prepFor(no).earliest.has(e.from)?1:0;
 const machine=skills.find(m=>m.name===name&&rows.some(e=>e.machine));
 if(machine)return moveAdvice(machine);
 return `<section class="guideNote"><strong>${stageOf(no).name}前 · 去哪拿</strong>${supplyNow(name,no,rows)}
 ${steps.length?`<h3>可以留给谁</h3>${steps.sort((a,b)=>rank(b)-rank(a)).map(ev=>`<div class="supplyChoice"><small>${['后续或待核','可开始培养','曾收集','在队'][rank(ev)]}</small>${pLink(ev.from)} → ${pLink(ev.to)}<small>${ev.method}</small></div>`).join('')}
 <small>本站建议 · ${steps.length>1?'有多种用途，用前先定进化目标。':''}检查进化前的升级表，以免错过想保留的招式。</small>`:''}</section>`;
}
function readyLevel(m,no){
 const cap=ssMax(battles[stageOf(no).battle]);
 return howLearn(m.id).level.filter(({id,lv})=>{
  const path=pathFor(id,no);
  if(!path||path.first>no||lv>cap||specialMon(path.source))return false;
  const form=trainForm(path,cap);
  return form.id===id&&form.lv<=lv;
 });
}
function machineFit(m,u,no){
 const code=moveNumber(m.name),lv=ssMoves(u).filter(([,mid])=>mid===m.id).map(([l])=>l).sort((a,b)=>a-b)[0];
 const tm=!!code&&ssCompat(u).includes(code);
 const held=u.moves.includes(m.id),match=ssDex(u).types.includes(m.type);
 const tutor=buildExtras(u.id).find(v=>!v.egg&&v.m.id===m.id);
 const alt=lessonData.tutor[u.id]?.includes(m.id)&&!u.form;
 if(!tm&&!held&&!lv&&!tutor&&!alt)return null;
 const st=ssMon(u).rawStats;
 const fit=m.category==='物理'?st.atk>=st.spa:m.category==='特殊'?st.spa>=st.atk:false;
 const available=tm&&prepFor(no).machines.has(m.name);
 const reason=held?'已配置':lv&&lv<=u.lv?'Lv.'+lv+' 可学或回忆':available?code+' 可用':lv?'Lv.'+lv+' 可学':tm?code+' 尚未确认可取':tutor?'教学 · '+tutor.place:'教学标记 · 需核对 NPC';
 const hit=m.category!=='变化'&&m.power>0;
 return {u,reason,held,lv,available,fit,match,hit,score:held?-10:!available?-5:lv&&lv<=u.lv?-2:hit?(match?3:0)+(fit?2:0):0};
}
function alternateSkill(m,no,holders){
 if(m.category==='变化'||!m.power)return '';
 const pool=new Map();
 for(const u of holders){
  for(const [lv,id] of ssMoves(u)){
   const v=skills[id-1];
   if(id===m.id||lv>u.lv||!v.power||v.type!==m.type||v.category!==m.category||pveConditional.has(id))continue;
   pool.set(id,{v,label:ssName(u)+' Lv.'+lv});
  }
 }
 for(const [name,rows] of prepFor(no).machines){
  const v=skills[machines[moveNumber(name)]-1];
  if(!v||v.id===m.id||v.category!==m.category||v.type!==m.type||!v.power||pveConditional.has(v.id))continue;
  const fit=holders.filter(u=>ssCompat(u).includes(moveNumber(name)));
  if(holders.length&&!fit.length||pool.has(v.id))continue;
  pool.set(v.id,{v,label:(fit.length?fit.map(ssName).join('、')+' · ':'')+moveNumber(name)+' '+rows[0].place});
 }
 const alts=[...pool.values()].sort((a,b)=>b.v.power-a.v.power).slice(0,2);
 return alts.length?`<p>同属性、同分类备选　${alts.map(({v,label})=>`${skillLink(v)} <small>${label}</small>`).join('　')}</p>`:'';
}
function moveAdvice(m){
 const no=runContext(),code=moveNumber(m.name),s=stageOf(no);
 const rows=supplyRows(m.name).filter(e=>e.machine),disc=rows.filter(e=>e.machine!=='定点教学'),tutor=rows.filter(e=>e.machine==='定点教学');
 const level=readyLevel(m,no),can=disc.some(e=>e.before&&e.before<=no);
 const members=ssParty.map(u=>machineFit(m,u,no)).filter(Boolean).sort((a,b)=>b.score-a.score);
 const top=members.find(r=>r.score>0);
 const title=code?code+' · '+(can?'当前有获取途径':'当前未确认可取'):'本段学习途径';
 const method=code?supplyNow(m.name,no,disc):'';
 const early=level.slice(0,4).map(({id,lv})=>`<span>${pLink(id)} Lv.${lv}</span>`).join(' ');
 return `<section data-plan-move="${m.id}" class="guideNote"><b>${s.name}前 · ${title}</b>
 ${method}${tutor.length?supplyNow(m.name,no,tutor):''}
 ${early?`<p>能靠升级学会 · 参考 Lv.${ssMax(battles[s.battle])}</p><div class="chips">${early}</div>`:''}
 ${!early&&!method&&!tutor.length?'<p>当前未确认常规升级或教学路线。可查下方遗传与学习记录。</p>':''}
 <div class="runTitle"><h3>队伍里谁能学</h3><a href="#team">编辑队伍 ›</a></div>
 ${members.map(r=>`<div class="lessonMember"><span>${sprite(r.u.id,36)}${ssName(r.u)}</span>
 <small>${r.reason}${r.hit&&r.match?' · 本系':''}</small>
 ${r.available&&!r.held?`<button class="link" data-ss-equip="${ssParty.indexOf(r.u)}" data-teach="${m.id}">试配</button>`:''}</div>`).join('')||
 `<p>${ssParty.length?'队内暂未查到直接学习方式，另查遗传和进化前招式。':'录入队员后可以核对每只的学习方式。'}</p>`}
 ${top?`<p>本站建议 · 优先考虑${ssName(top.u)}，${[top.match?'有本系加成':'',top.fit?'面板更适合'+m.category+'输出':''].filter(Boolean).join('，')}。先检查现有招式。</p>`:''}
 ${pveUtilities[m.name]?`<p>本站分析 · ${pveUtilities[m.name]}</p>`:''}
 ${!can?alternateSkill(m,no,ssParty):''}
 <small>${code?'机器和升级分开判断。':''}升级按当前形态，错过可能需要回忆。参考等级按本段主战估算。${gameMark()}</small></section>`;
}
