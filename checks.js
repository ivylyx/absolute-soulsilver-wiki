'use strict';
const repeated=m=>m.moves&&new Set(m.moves.filter(Boolean)).size<m.moves.filter(Boolean).length;
const gapped=m=>m.moves&&m.moves.some((n,i)=>!n&&m.moves.slice(i+1).some(Boolean));
const mappedParties=new Map();
for(const b of battles){
 for(const n of unique(b.team.map(m=>m.rom))){
  if(!mappedParties.has(n))mappedParties.set(n,[]);
  mappedParties.get(n).push(b);
 }
}
const partiesById=new Map(parties.map(([id,kind,held,t])=>{
 const matches=mappedParties.get(id)||[],zones=partySpots[id]||[];
 const team=t.map(([id,form,lv,item,moves],i)=>{
  const f=dexForms[id]?.find(f=>f.form===form),p=dex[id-1];
  const name=f?(f.name.includes(p.name)?f.name:p.name+' · '+f.name):p.name+(form?' · 形态 '+form:'');
  return {id,form,lv,item,moves,slot:i+1,name};
 });
 const filter=norm([id,...zones.flatMap(z=>z.slice(0,2)),...matches.map(b=>b.name+b.badge),...held,...team.flatMap(m=>[m.name,m.item,...(m.moves||[]).map(k=>skills[k-1]?.name||'')])].join(' '));
 return [id,{id,kind,held,team,filter,matches,zones}];
}));
const rawLink=(id,label)=>`<button class="link" data-detail="trainer/${id}">${label||'训练家 #'+id} ${ic('chevron-right',14)}</button>`;
const rawMoves=m=>m.moves?`<div class="rawMoves">${m.moves.map((k,i)=>`<div><small>${i+1}</small>${k?skillLink(skills[k-1]):'<small>空位</small>'}</div>`).join('')}</div>`:'<p class="sub">本队没有指定招式。</p>';
const fileMember=m=>`<div class="rawMon">
 <div class="row">${sprite(m.id,50)}<span><small>队位 ${m.slot}　·　Lv. ${m.lv}</small><br><button data-detail="pokemon/${m.id}" class="link">${m.name}</button>　${itemIcon(m.item)}${m.item||'无携带物'}</span>
 ${repeated(m)||gapped(m)?`<a class="phaseHint" href="#checks">${repeated(m)?'重复招式':'中间空位'}</a>`:''}</div>
 ${rawMoves(m)}</div>`;
function partyBody(t){
 return `<div class="sub">${gameMark()} · 训练家类别编号 ${t.kind} · ${t.team.length} 只</div>
 ${t.zones.length?section('地图中的引用',t.zones.map(([pl,a,mid,bank,sc,how])=>`<p>${locLink(pl)} ${a} <small>${how} · 地图 ${mid} · 脚本 ${bank} / ${sc}</small></p>`).join('')+'<small>地图名沿用基底分区。多人战可能是同伴或对手，是否登场需结合流程。</small>'):''}
 <p>训练家道具　${t.held.map(n=>itemIcon(n)+n).join('、')||'无'}</p>
 ${t.matches.length?section('已对应的关键对战',t.matches.map(b=>`<button class="link" data-detail="battle/${b.id}">${b.name} · ${b.badge} ${ic('arrow-right',16)}</button>`).join('　')):'<div class="sub">未对应到具体战斗。配置存在不代表正常流程一定能遇到。</div>'}
 ${section('原始队伍与招式顺序',t.team.map(m=>fileMember(m)+`<a class="ssTrial link" href="#calc/npc/${t.id}/${m.slot}">${ic('zap',15)} 用${m.name}试算 →</a>`).join(''))}
 <p class="sub">编号依据训练家配置表 a/0/5/5 和队伍表 a/0/5/6。空位与重复招式按原顺序保留。</p>`;
}
function drawTrainers(){
 pageBase('搜编号、地点、精灵、招式或道具',pick('romClass',['全部配置','已核对战斗','有重复招式','有中间空位','未指定招式']),`${gameMark()}　共 ${parties.length} 支非空队伍，含尚未对应剧情的配置。 <a href="#battles">已确认的关键对战 →</a>　<a href="#checks">疑似异常 →</a>`);
 const all=[...partiesById.values()];
 let shown=0,filtered=[];
 function next(){
  $('#moreRaw')?.remove();
  const rows=filtered.slice(shown,shown+36);
  $('#rawGrid').insertAdjacentHTML('beforeend',rows.map(t=>{
   const m=t.matches[0];
   return `<button class="card rawTeam" data-detail="trainer/${t.id}"><span><b>#${pad(t.id)}　${m?m.name+' · '+m.badge:t.zones[0]?.[0]||'训练家配置'}</b>${ic('chevron-right',16)}</span>
    <span>${t.team.map(v=>`<span>${sprite(v.id,54)}<small>Lv. ${v.lv}</small></span>`).join('')}</span></button>`;
  }).join(''));
  shown+=rows.length;
  if(shown<filtered.length){
   $('#results').insertAdjacentHTML('beforeend',`<button id="moreRaw" class="moreRes">继续显示 · 已列 ${shown} / ${filtered.length}</button>`);
   $('#moreRaw').onclick=next;
  }
 }
 function update(){
  const q=norm($('#q').value),type=$('#romClass').selectedIndex;
  filtered=all.filter(t=>(!q||(/^\d+$/.test(q)?t.id===+q:t.filter.includes(q)))&&(!type||[true,t.matches.length,t.team.some(repeated),t.team.some(gapped),!t.team[0].moves][type]));
  $('#total').textContent='共 '+filtered.length+' 支';
  $('#results').innerHTML=filtered.length?'<div id="rawGrid"></div>':empty();
  shown=0;if(filtered.length)next();
 }
 $('#q').oninput=update;$('#romClass').onchange=update;update();
}
const checkLink=()=>`<a class="link" href="#checks">文件核对与疑似异常 ${ic('arrow-right',15)}</a>`;
function drawChecks(){
 const teams=[...partiesById.values()];
 const issues=fn=>teams.flatMap(t=>t.team.filter(fn).map(m=>[t.id,m]));
 const slots=issues(repeated),holes=issues(gapped);
 const anomaly=([id,m])=>`<div class="case">${rawLink(id)} ${fileMember(m)}</div>`;
 const byId=n=>slots.find(([id])=>n===id);
 const banks=unique(encounters.filter(e=>e[4]==='好钓竿'&&e[5]==='早晨、白天'&&e[10]==='野生').map(e=>e[0]));
 const old=Object.keys(earlierStats).map(Number);
 const versions=Object.entries(previousDifferences);
 const group=(t,b)=>`<section class="card sourceGroup"><h2>${t}</h2>${b}</section>`;
 main.innerHTML=`<div class="card filter factIntro">${gameMark()}　下列现象可在文件中复查。是否影响正常游戏，仍需实机验证。<div><a href="#alerts">行前提醒 →</a>　<a href="#trainers">按编号查队伍 →</a>　<a href="#sources">版本与出处 →</a></div></div>`+
 group('这次对照了哪些资料',`<p>游戏文件决定数值、队伍、掉落和脚本内容。流程视频补充对手身份与到达顺序。「路线推定」表示本站估计的时点，前置任务、徽章和回访条件还会影响实际获取。</p>
 <div class="chips"><a href="#guide/training">训练和教学 →</a> <a href="#items">道具和技能机 →</a> <a href="#sources/qq/4">原文件版本 →</a></div>
 <details class="fold"><summary>查看逐项核对范围</summary>
 <p><b>图鉴与招式</b>　${dex.length} 种宝可梦和 ${Object.values(dexForms).flat().length} 个额外形态，${skills.length} 个招式，${evolutions.length} 条进化记录。默认形态共 ${Object.values(learnset).flat().length} 条升级记录，${Object.values(compat).flat().length} 条技能机和秘传机兼容记录。招式和道具按编号核对，部分译名沿用通行称呼。</p>
 <p><b>对战</b>　${parties.length} 支队伍，${parties.reduce((n,t)=>n+t[3].length,0)} 个队员。${battles.length} 场关键战的 ${battles.reduce((n,t)=>n+t.team.length,0)} 个队位核对物种、形态、等级、道具和四个招式位。性格、面板和伤害含计算结果，打法属于本站分析。</p>
 <p><b>地点与事件</b>　${encounters.length} 条分区、时段和遇敌方式记录，${events.filter(e=>e.gift).length} 条赠送、交换和定点记录，${quiz.length} 条烟墨问答路径。地图底图、公开像素图和视频截图只作识别参考。${external(src.sprite,'像素图出处')}</p>
 <p><b>道具与教学</b>　${events.filter(e=>e.fieldId).length} 处地面道具，${events.filter(e=>e.held).length} 条野生携带记录，${events.reduce((a,e)=>a+(e.teachIds?.length||0),0)} 项定点教学。技能机与秘传机的编号和兼容性均已读取，尚未找到获取地点的光盘保留待核标记。</p>
 <p>${gameMark()}　${external('https://github.com/ivylyx/absolute-soulsilver-wiki/blob/main/scripts/audit_rom.py','本站核对工具')}　<a href="#sources">文件路径与其他来源 →</a></p></details>`)+
 group('容易白跑的几个地方',`<p><b>奇迹种子</b>　${locLink('桔梗市')}南侧的 NPC 一次送 2 颗。脚本 #854 入口 16。32 号道路旧脚本 #232 入口 2 未找到地图触发点。</p>
 <p><b>湛蓝市教学</b>　市中心民宅收 4 份星星沙子。#880 入口 3 检查并写入 ${skillLink(skills[324])}，与 ${qqLink('teach')} 记的信号光束相差一个编号。</p>
 <p><b>满金百货</b>　一楼货表 18 有无理取闹。找挑衅请去 ${locLink('浅红市')}商店看货表 24。三楼 #898 入口 5 用 12 瓶果汁牛奶换打草结 TM86。</p>
 <p><b>换会员卡</b>　25 号道路七人连战给五色玻璃哨各 10 个（#216 入口 13）。35 号道路通往满金市的关卡正好要交五色各 10 个（#241 入口 4），换卡前记得留好。</p>
 <p><b>浅葱市餐厅</b>　#915 入口 8 引用的四支队伍全部含超能力属性。准备瓜西果 ×2。${[631,628,629,630].map(id=>rawLink(id)).join('　')}</p>${gameMark()}`)+
 group('尚未确认的获取途径',`<p>以下资料保留原出处，不计入战前可得清单。脚本中有发放指令，也要查地图是否还在使用该入口。</p>
 <details class="fold"><summary>待核的攻略线索与地图入口</summary>${events.filter(e=>e.detached||e.clue).map(e=>record(e,'check')).join('')}</details>
 <p>另有这些光盘尚未定位到获取事件。${Object.entries(machines).filter(([,id])=>!itemRefs(skills[id-1].name).some(e=>e.machine&&e.machine!=='定点教学'&&primaryRecord(e))).map(([code,id])=>code+' '+skillLink(skills[id-1])).join('　')}</p>`)+
 group('百货领奖和定点事件共用标记',`<p>黑带和谢米共用 1000，贝壳之铃和亚克诺姆共用 994，光之黏土和艾姆利多共用 996。训练家之屋连战结束会清除 994 和 996，尚未发现同处清除 1000。</p>
 ${cautions.filter(t=>['mart-shaymin','lake-flags'].includes(t.id)).map(t=>cautionStrip([t])).join('')}
 <p><b>实机怎么核对</b>　保留领奖前存档，分别测试领过和没领过的路线。亚克诺姆和艾姆利多要在连战后再对照。保持时段、持有物和队首相同，记录能否触发定点战。</p>${gameMark()}`)+
 group('花岩怪和基拉祈可能互相影响',`<p>两处事件都会检查同一个完成标记 993。呆呆兽之井的异色花岩怪分支会写入该标记，3 号道路的基拉祈事件也会写入。若标记一直保留，先触发其中一处可能影响另一处。</p>
 <div class="caseList">
 <div class="case">${pLink(442)} ${locLink('呆呆兽之井')} <small>脚本 #59 · 入口 4</small><p>交出 1 枚楔石后先遇到 Lv. 25 花岩怪。后续分支会检查背包是否还剩至少 98 枚，再确认是否挑战 Lv. 35 异色个体。</p></div>
 <div class="case">${pLink(385)} ${locLink('3号道路')} <small>脚本 #175 · 入口 11</small><p>拿到枯叶道馆徽章后，星期日 00:00–03:59 或 20:00–23:59 前往。基拉祈为 Lv. 30，首只可战宝可梦为火岩鼠时触发异色分支。</p></div></div>
 <p><b>实机怎么核对</b>　建议先保留两处均未完成的存档。确认两个事件各自能触发后，分别按两种顺序完成，观察第二处是否消失。尚未确认后续剧情会不会重置标记。</p>${gameMark()}`)+
 group('换了队首，仍没有固定异色',`<p>常磐市的亚克诺姆事件会检查队首，但脚本 #739 中偏移 642 和 911 的两处分支都没有设置固定异色。由克希和艾姆利多的对应分支会在首只可战宝可梦为太阳珊瑚时设置固定异色。</p>
 <p>双子岛的白海狮也有类似情况。脚本 #14 中偏移 248 和 440 的参数均为 0，换成叶伊布领队也不保证异色。是否为作者有意安排，目前没有定论。</p>
 <div class="chips">${pLink(482)} ${pLink(87)} ${locLink('常磐市')} ${locLink('双子岛')} ${gameMark()}</div>`)+
 group('招式栏的中间有空位',`<p>在 2,722 条队员配置中，只有下方这一条在空位之后还有招式。未确认它对应哪场战斗，也未确认最后一招是否可用。</p>
 ${holes.map(anomaly).join('')}<p><b>实机怎么核对</b>　先核对等级、携带物和同队成员。若观察到这只浮潜鼬使用咬碎，即可确认第四格可用。未看到它用咬碎，还不能证明招式失效。</p>`)+
 group('相同招式反复出现',`<p>有 ${slots.length} 个队员的非空招式重复。讲究围巾配合单一招式可能出于战术设计。仅凭重复配置无法确定 PP、招式选择或 AI 是否受影响。</p>
 <div class="caseList">${[65,485,618,486].map(byId).filter(Boolean).map(anomaly).join('')}</div>
 <details class="fold"><summary>查看其余记录</summary><div class="caseList">${slots.filter(([n])=>![65,485,618,486].includes(n)).map(anomaly).join('')}</div></details>`)+
 group('诅咒娃娃的升级表顺序',`<p>文件 a/0/3/3 的 #354 记录先列 8 级刺耳声，再列 5 级黑夜魔影。两招也都在 1 级列表内。正常从怨影娃娃进化时已经达到 37 级。</p>
 <p>核查时可在回忆招式界面对照招式是否齐全。原版初始化招式与升级学习的查表方式不同，数据倒序本身不足以证明漏招。</p><div class="chips">${pLink(354)} ${external('https://github.com/pret/pokeheartgold/blob/master/src/pokemon.c#L3048-L3057','初始招式逻辑')} ${external('https://github.com/pret/pokeheartgold/blob/master/src/pokemon.c#L3142-L3166','升级学习逻辑')}</div>`)+
 group('夜钓数据缺口',`<p>45 号道路和枯叶市的破旧钓竿、好钓竿表里，五个槽位的物种编号均为 0（野生表 #67、#98）。本站未填入原版遭遇，也未据此断定一定钓不到宝可梦。</p><p>共有 74 份野外表长度为 192 字节，缺少 196 字节格式末尾的替换字段。对缺值或零值的水域，只展示可核对的时段。夜间是否仍可钓到，要看游戏执行时的处理。</p>
 <details class="fold"><summary>查看受影响的地点</summary><div class="chips">${banks.map(locLink).join('')}</div></details>${external('https://github.com/pret/pokeheartgold/blob/master/include/wild_encounter.h','野外表结构参考')}`)+
 group('烟墨问答 · 跳题与旧表修订',`<p>脚本 #943 有 ${quiz.length.toLocaleString('zh-CN')} 条路径，结果为 ${quizSpecies.length} 种 Lv. 10 异色宝可梦。前三题按选项序号走 1 → 4 → 2、2 → 5 → 2 或 5 → 4 → 2 时，脚本直接进入最后一题。共 21 条路径只需作答四次。${gameMark()}　<a href="#guide/quiz">查询问答 →</a></p>
 <p>与 ${qqLink('quiz')} 的 718 条已整理记录相比，有 ${quizDifferences.length} 条结果不同。以游戏脚本的分支和宝可梦编号为准。汉字标签辅助辨认，遇到出入请按顺序选。${external('https://www.bilibili.com/video/BV11b41187DT/?p=11&t=1698','70 君实况 · 大舌贝')}。</p>
 <details class="fold"><summary>查看旧记录 → 脚本结果</summary>${quizDifferences.map(a=>`<div class="compareOld"><small>${a.slice(0,5).join(' → ')}</small><div class="chips">${pLink(a[5])} ${ic('arrow-right',15)} ${pLink(a[6])}</div></div>`).join('')}</details>`)+
 group('满金游戏厅的技能机扣费',`<p>睡觉和喷射火焰都检查 4,000 枚代币，扣除指令分别为 6,000 与 10,000。冰冻光束两处均为 4,000。仅确认脚本差异，余额不足时的实机行为待核。</p><p>${gameMark()}　${external(sourceScript,'核对脚本')}　<button class="link" data-detail="warning/${cautions.findIndex(t=>t.id==='arcade-charge')}">查看指令偏移 ›</button></p>`);
 group('满金游戏厅的重复选项',`<p>脚本 #903 的兑换分支有两项指向圆陆鲨，另一个是幼基拉斯。脚本里虽有多边兽的赋值，但当前追踪到的菜单分支没有走到它。请在兑换前保存，并核对实际扣费与获得的宝可梦。</p><p>要找多边兽，可先去满金市正辉家查看 Lv. 1 赠送事件，或到玉虹市游戏厅用 9,999 枚代币兑换 Lv. 15 个体。</p><div class="chips">${pLink(137)} ${locLink('满金市')} ${locLink('玉虹市')} ${gameMark()}</div>`)+
 group('资料差异与修订',`<p>愤怒之湖小屋的脚本 #935 给出 TM10 觉醒力量。${external('https://www.andlaou.com/archives/62343/11','旧攻略')} 写作秘密之力。两招分别对应 TM10、TM43，领取时可以对照背包。${skillLink(skills[236])} 的实战威力仍需另核。</p>
 <p>下面比较的是本站旧数据与这次读取的 1.0 文件，原版到改版的变化另见 <a href="#dex">改版图鉴</a>。可对照 ${qqLink('author')} 或 ${external(src.first,'作者原帖')}。</p>
 <details class="fold"><summary>${old.length} 种种族值差异</summary><p>依次为 HP、物攻、物防、特攻、特防、速度。</p>${old.map(i=>`<div class="compareOld">${pLink(i)}<span>旧　${earlierStats[i].join(' / ')}<br>现　${dex[i-1].stats.join(' / ')}</span></div>`).join('')}</details>
 ${[['types','属性'],['abilities','特性']].map(([k,h])=>{
  const list=versions.filter(([,v])=>v[k]);
  return `<details class="fold"><summary>${list.length} 种${h}差异</summary>${list.map(([i,v])=>`<div class="compareOld">${pLink(+i)}<span>${v[k].map(a=>a.join(' / ')).join(' → ')}</span></div>`).join('')}</details>`;
 }).join('')}<p>招式编号 030、035、342 的参数已读取，改版显示名仍待确认。${[30,35,342].map(n=>skillLink(skills[n-1])).join('　')}</p>`);
}

function trainerPlaces(p){
 const arr=[...partiesById.values()].filter(t=>t.zones.some(z=>z[0]===p.name));
 return arr.length?'<details class="fold"><summary>查看 '+arr.length+' 支队伍的地图引用</summary><div class="chips">'+arr.map(t=>rawLink(t.id,'#'+t.id+' · '+t.team[0].name+' Lv. '+t.team[0].lv)).join('')+'</div><small>地图内可能包括搭档、支线和不同剧情分支。按编号查看原始配置。</small></details>':'';
}
