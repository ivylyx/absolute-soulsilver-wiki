'use strict';
// 试算副本不回写队伍。对战或原始 NPC 深链仅携带公开表项编号。
let ssLab=null;
const ssFirstMove=u=>u.moves.find(id=>skills[id-1].category!=='变化'&&!ssUnsupported[id])||u.moves[0]||1;
function ssLabFor(bid,slot=0,at=0,autoBest=false){
 const b=battles[bid]||battles[0],enemy=b.team[slot]||b.team[0];
 const r=tacticRoutes[tacticPlans[b.id].options[0][0]];
 const sample=ssUnit(r.id,ssMax(b),{ability:pveChosenAbility(r.id)});
 if(!sample.moves.includes(r.move))sample.moves=[r.move,...sample.moves].slice(0,4);
 const a=ssCopy(ssParty[at]||sample),d=ssFoe(enemy);
 const f={weather:bid===ssTeam.battle&&autoBest&&state.page==='team'?ssTeam.weather:'auto',doubles:ssDoubles(b)};
 ssLab={a,d,bid:b.id,slot:b.team.indexOf(enemy),f,move:ssFirstMove(a),sample:!ssParty[at],at:ssParty[at]?at:-1};
 if(autoBest)ssLab.move=ssRows(a,d,ssFieldOpts())[0]?.id||ssFirstMove(a);
}
function ssRoute(tab,k,id,arg,mine){
 if(tab==='team'){
  if(k!=='vs'||!battles[id])return false;
  ssChangeBattle(id);
 }else if(tab==='calc'){
  if(k==='pve'){
   const pid=Math.floor(mine/1000),mid=mine%1000,b=battles[id];
   if(!b?.team[arg]||!dex[pid-1]||!skills[mid-1]||skills[mid-1].category==='变化')return false;
   ssLabFor(id,arg);
   const a=ssUnit(pid,ssMax(b),{ability:pveChosenAbility(pid),iv:Array(6).fill(15),moves:[mid]});
   Object.assign(ssLab,{a,move:mid,sample:true,at:-1});
  }else if(k==='from'){
   if(!battles[id]?.team[arg]?.moveIds.includes(mine)||!mine||skills[mine-1].category==='变化')return false;
   ssLabFor(id,arg);
   const {a,d,sample}=ssLab;
   Object.assign(ssLab,{a:d,d:a,fromFoe:true,sample:false,guardSample:sample,move:mine});
  }else if(k==='vs'||k==='fight'){
   if(!battles[id])return false;
   ssLabFor(id,arg,mine||0,true);
  }else if(k==='npc'){
   const m=partiesById.get(id)?.team[arg-1];if(!m)return false;
   ssLabFor(ssTeam.battle);const item=Object.keys(romItems).find(i=>romItems[i]===m.item);
   const d=ssFoe({id:m.id,formId:m.form,moveIds:m.moves||[],itemId:+item||0,lv:m.lv,rom:id,slot:m.slot});
   if(!d.moves.length){d.moves=ssAutoMoves(d);d.estimatedMoves=true}
   Object.assign(ssLab,{bid:-1,d,f:{weather:'auto'}});
  }else if(k==='unit'&&dex[id-1]){
   ssLabFor(ssTeam.battle);
   const at=ssParty.findIndex(u=>u.id===id);
   ssLab.a=ssCopy(ssParty[at]||ssUnit(id,ssLab.d.lv));
   Object.assign(ssLab,{at,sample:false,move:ssFirstMove(ssLab.a)});
  }else if(k==='test'&&skills[id-1]){
   if(!ssLab)ssLabFor(ssTeam.battle);
   ssLab.move=id;delete ssLab.f.hits;
  }else return false;
 }else return false;
 return true;
}
function ssFieldOpts(){
 const {a,d,f}=ssLab;
 return {...f,weather:f.weather==='auto'?ssWeatherFor(a,d):f.weather};
}
function ssSetCalcUnit(key,u,edited=false){
 ssLab[key]=ssCopy(u);
 if(edited)ssLab[key].edited=true;
 if(key==='d'){ssLab.guardSample=false;if(ssLab.fromFoe)ssLab.at=-1}
 if(key==='a'){
  if(!ssLab.fromFoe)ssLab.at=-1;ssLab.sample=false;
  if(!edited||!u.moves.includes(ssLab.move))ssLab.move=ssFirstMove(u);
  delete ssLab.f.hits;
 }
 drawCalc();
}
function ssSide(key){
 const u=ssLab[key],m=ssMon(u),p=ssFieldOpts(),neutral=[ssLab.a,ssLab.d].some(x=>['Air Lock','Cloud Nine'].includes(ssBridge.abilities[x.ability]));
 const speed=ssSpeed(u,neutral?'':p.weather,p[key==='a'?'tailA':'tailD']);
 const meta=u.rom?'训练家 #'+u.rom+(u.edited?' · 已调整':' · 推算'):(key==='a'?ssLab.sample:ssLab.guardSample)?'示例队员':u.edited?'手动参数':'当前参数';
 return `<section class="ssSide">
 <div class="ssHeading"><small>${key==='a'?'攻方':'守方'}</small><button class="link" data-ss-edit="${key}">修改参数 ${ic('chevron-right',14)}</button></div>
 <button class="ssHero" data-ss-change="${key}" aria-label="更换${key==='a'?'攻方':'守方'}宝可梦">${sprite(u.id,76)}<span><b>${ssName(u)}</b> ${ic('chevrons-up-down',14)}<small>Lv.${u.lv} · 速度 ${speed}</small></span></button>
 <div class="ssKinds">${ssTags(u)}</div>
 <div class="ssMini">${meta}<br>${ssNLabel[u.nature]} · ${u.ability}${['威吓','引火','正电','负电','轻装','慢启动','下载'].includes(u.ability)?u.on?'（已发动）':u.ability==='引火'?'（未强化）':'（未发动）':''}<br>${itemIcon(u.item)}${ssItemName(u)}${u.status?' · '+ssStatuses[u.status]:''}</div>
 <div class="ssHP"><span>HP ${m.curHP()} / ${m.maxHP()}</span><i style="--hp:${100*m.curHP()/m.maxHP()}%"></i></div>
 </section>`;
}
function ssMoveResult(h){
 const {a,d}=ssLab;
 const m=h.m;
 if(!m)return '';
 const edited=!a.moves.includes(m.id),msg=edited?'<span class="ssRisk">自由试算 · 不在当前配招</span>':'';
 const title=`<div class="ssHeading"><h2>${skillLink(m)} ${pill(h.type)} <small>${m.category}${h.power?' · 威力 '+h.power:''}${h.hits>1?' · '+h.hits+' 段':''}</small></h2>${msg}</div>`;
 if(h.skip)return title+`<p class="ssEmpty">${h.skip}。请检查招式或调整双方状态。</p>`;
 const remLo=Math.max(h.sash&&h.ko===0?1:0,h.hp-h.hi),remHi=Math.max(h.sash?1:0,h.hp-h.lo);
 const chance=h.ko===0?'本击无法击倒':h.ko===1?'命中即可击倒':ssPct(h.ko)+' 击倒';
 const rolls=h.rolls.map((row,i)=>`<div>${h.rolls.length>1?'第 '+(i+1)+' 段　':''}${row.join(' / ')}</div>`).join('');
 const effect=ssFactor(h.type,ssDex(d).types);
 return title+`<div class="ssNumber"><strong>${ssRange(h)}</strong> HP <b>${ssPercent(h)}</b></div>
 <div class="ssLife" aria-label="预计剩余 HP ${remLo} 至 ${remHi}"><i style="width:${remLo/h.max*100}%"></i><i style="width:${(remHi-remLo)/h.max*100}%"></i></div>
 <div class="ssSplit"><span>预计剩余 ${remLo===remHi?remLo:remLo+'–'+remHi} / ${h.max}</span><b class="${h.ko?'ssRisk':'ssSafe'}">${chance}</b></div>
 <div class="ssFactors"><span>基础相克 ${ssEff(effect)}</span><span>速度 ${h.as} ${h.as>h.ds?'＞':h.as===h.ds?'＝':'＜'} ${h.ds}</span><span>优先度 ${m.priority>0?'+':''}${m.priority}</span>${h.crit?'<span>击中要害</span>':''}${a.ability==='威吓'&&a.on||d.ability==='威吓'&&d.on?'<span>入场威吓</span>':''}</div>
 ${h.note?`<p class="ssNotice">${h.note}</p>`:''}
 <div class="ssMini">按命中后、当前 HP 计算击倒率，伤害百分比按满血显示。基础相克不含特性与道具。${m.accuracy?'招式表命中 '+m.accuracy+'。':''}</div>
 <details class="ssRolls"><summary>查看伤害取值与计算参数</summary>
 ${rolls}<p>能力顺序为 ${axes.join(' / ')}。以下为未计道具和等级变化的面板值。</p>
 ${[a,d].map(u=>`<p>${ssName(u)}　${Object.values(ssMon(u).rawStats).join(' / ')}<br>个体　${u.iv.join(' / ')}<br>努力　${u.ev.join(' / ')}<br>能力等级　${u.boost.slice(1).join(' / ')}</p>`).join('')}
 </details>`;
}
function ssLabMoves(){
 const {a,d,move:id}=ssLab;
 const opts=ssFieldOpts(),u=unique(a.moves);
 return `<section class="card ssPanel ssPickMove"><div class="ssHeading"><h2>选择招式</h2><small>点选查看结果</small></div>
 <div class="ssMoves">${u.map(i=>{
  const h=ssHit(a,d,i,{...opts,hits:i===id?opts.hits:undefined});
  return `<button data-ss-attack="${i}" aria-pressed="${i===id}">${pill(h.type)}<b>${h.m.name}</b><small>${h.skip?h.m.category==='变化'?'变化招式':'需满足条件':ssPercent(h)}</small></button>`;
 }).join('')}</div>
 <details id="ssFree" ${u.includes(id)?'':'open'}><summary>自由选招 · 名称或编号搜索</summary>
 ${searchBox('ssMoveSearch','输入招式、编号或 TM')}<div id="ssMoveHits"></div></details>
 <p class="ssMini">招式参数取自 ${gameMark()}。自由试算可选择其他招式，能否学习请另查图鉴。</p></section>`;
}
function ssMoveSearch(q){
 const key=norm(q),matches=skills.filter(m=>matchMove(m,key));
 matches.sort((a,b)=>Number(b.id===+key||b.name===key)-Number(a.id===+key||a.name===key));
 $('#ssMoveHits').innerHTML=matches.map(m=>`<button data-ss-attack="${m.id}"><small>${pad(m.id)}</small> ${m.name} ${pill(m.type)}<small>${m.power||m.category}</small></button>`).join('')||empty('没有匹配的招式');
}
function ssEnv(h){
 const f=ssLab.f;
 const checks={crit:'击中要害',doubles:'双打多目标',reflect:'守方反射壁',light:'守方光墙',tailA:'攻方顺风',tailD:'守方顺风',help:'帮助',gravity:'重力',switching:'目标正在换下'};
 const auto=ssWeather[ssWeatherFor(ssLab.a,ssLab.d)];
 return `<div class="card ssPanel ssEnv">
 <div class="ssHeading"><h2>场地与状态</h2><button class="link" data-ss-neutral>重置场地</button></div>
 <div class="ssFilters"><label>天气${ssSelect('calcWeather',[['auto','按入场 · '+auto],...ssOptDict(ssWeather)],f.weather,'天气')}</label>
 ${romEffects[h.id]?.effect===29?`<label>命中次数${ssSelect('hitCount',[2,3,4,5].map(v=>[v,v+' 次']),h.hits,'命中次数')}</label>`:''}</div>
 <div class="ssOptions">${Object.entries(checks).map(([k,v])=>`<label><input type="checkbox" data-ss-field="${k}" ${f[k]?'checked':''}> ${v}</label>`).join('')}</div>
 <small>双方异常状态、能力等级和特性开关可在「修改参数」中设置。</small>
 </div>`;
}
function drawCalc(){
 if(!ssLab)ssLabFor(ssTeam.battle,ssTeam.enemy,0,true);
 const {a,d,bid,move,at}=ssLab,b=battles[bid],h=ssHit(a,d,move,ssFieldOpts());
 const raw=[a,d].filter(u=>u.rom),opponent=ssLab.fromFoe?a:d;
 main.innerHTML=ssLinks()+`<div id="ssCalc">
 <section class="ssLoad card">
 <div class="ssPreset">${ssParty.length?ssSelect('loadPlayer',[[-1,'选择我的队员'],...ssParty.map((u,i)=>[i,ssWho(u)])],at,'载入队员'):'<a class="link" href="#team">＋ 添加我的队员</a>'}
 ${ssChooseBattle(bid,'loadBattle')}<button class="link" data-ss-reset>重置</button></div>
 ${b?ssEnemyBar(b,opponent.rom===b.team[ssLab.slot]?.rom&&opponent.slot===b.team[ssLab.slot]?.slot?ssLab.slot:-1,'ss-load-foe'):''}
 <div class="ssMini">${b?(ssLab.fromFoe?'对手为攻方，选择我方队员来承受攻击。':'点对手载入守方。')+(b.team.length>=4?`<span class="ssMoreFoes">共 ${b.team.length} 只，可左右滑动。</span>`:''):''}${ssLab.sample?'攻方为本场推荐示例。':ssLab.guardSample?'守方为本场推荐示例。':''}手动调整仅用于试算，不影响已保存队伍。</div></section>
 <div class="ssCalcGrid"><div><section class="card ssDuel">
 ${ssSide('a')}<button data-ss-flip aria-label="互换攻防" title="互换攻防">⇄</button>${ssSide('d')}</section>
 <section class="card ssPanel ssResult" aria-live="polite">${ssMoveResult(h)}</section>
 ${ssEnv(h)}</div>
 <div>${ssLabMoves()}${raw.length?`<section class="card ssPanel"><h2>训练家参数</h2>${raw.map(u=>`<b>${ssName(u)}</b>${ssFoeInfo(u,!u.edited)}${u.estimatedMoves?'<div class="ssMini">未指定配招，按升级表估算。</div>':''}`).join('')}${b?`<button class="link" data-detail="battle/${b.id}">查看${b.name}的完整阵容与实况 →</button>`:''}</section>`:''}
 ${ssModelSources()}</div></div></div>`;
 $('#ssMoveSearch').oninput=e=>ssMoveSearch(e.target.value);
 if($('#ssFree').open)ssMoveSearch(skills[move-1].name);
 $('#ssFree').ontoggle=e=>{if(e.target.open&&!$('#ssMoveHits').childElementCount)ssMoveSearch('')};
 const selected=$('.ssLoad [aria-pressed=true]');
 if(selected){
  const list=selected.parentElement;
  list.scrollLeft=selected.offsetLeft-list.offsetLeft-(list.clientWidth-selected.offsetWidth)/2;
 }
 if(!b)$('[data-ss-select="loadBattle"]').insertAdjacentHTML('afterbegin','<option selected value="-1">选择关键战</option>');
}
function ssLoadFoe(i){
 const b=battles[ssLab.bid];if(!b?.team[i])return;
 if(ssLab.fromFoe){
  ssLab.a=ssFoe(b.team[i]);ssLab.move=ssFirstMove(ssLab.a);
 }else{ssLab.guardSample=false;ssLab.d=ssFoe(b.team[i])}
 ssLab.slot=i;
 ssLab.f={weather:'auto',doubles:ssDoubles(b)};
 drawCalc();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el||ssEditor.open||!ssLab)return;
 const x=el.dataset,z=ssLab;
 if(x.ssEdit)ssOpenEditor({from:x.ssEdit,unit:z[x.ssEdit],level:z[x.ssEdit].lv});
 else if(x.ssChange)ssOpenEditor({from:x.ssChange,level:z[x.ssChange].lv});
 else if('ssFlip'in x){
  [z.a,z.d]=[z.d,z.a];z.fromFoe=false;z.at=-1;[z.sample,z.guardSample]=[z.guardSample,z.sample];z.move=ssFirstMove(z.a);
  z.f={weather:z.f.weather,doubles:z.f.doubles,gravity:z.f.gravity,tailA:z.f.tailD,tailD:z.f.tailA};
  drawCalc();
 }else if(x.ssLoadFoe)ssLoadFoe(+x.ssLoadFoe);
 else if('ssNeutral'in x){z.f={weather:'auto'};drawCalc()}
 else if('ssReset'in x){ssLabFor(z.bid>=0?z.bid:ssTeam.battle,z.slot,0,true);drawCalc()}
 else if(x.ssAttack){
  const free=!!el.closest('#ssMoveHits');
  z.move=+x.ssAttack;delete z.f.hits;drawCalc();
  if(free||$('.ssResult').getBoundingClientRect().bottom<60)$('.ssResult').scrollIntoView({block:'nearest'});
 }
});
document.addEventListener('change',e=>{
 if(!ssLab)return;
 const {ssSelect:k,ssField:field}=e.target.dataset,value=e.target.value;
 if(k==='loadPlayer'&&ssParty[value]){
  ssLab.at=+value;
  if(ssLab.fromFoe){
   ssLab.guardSample=false;ssLab.d=ssCopy(ssParty[value]);
  }else{
   ssLab.sample=false;ssLab.a=ssCopy(ssParty[value]);ssLab.move=ssFirstMove(ssLab.a);delete ssLab.f.hits;
  }
  drawCalc();
 }else if(k==='loadBattle'&&battles[value]){ssLab.bid=+value;ssLoadFoe(0)}
 else if(k==='calcWeather'){ssLab.f.weather=value;drawCalc()}
 else if(k==='hitCount'){ssLab.f.hits=+value;drawCalc()}
 else if(field){ssLab.f[field]=e.target.checked;drawCalc()}
});
