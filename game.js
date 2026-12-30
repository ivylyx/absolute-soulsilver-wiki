'use strict';
// 对每张表合并相同分布的时段，保留分区和每档等级的权重。
// 问答由游戏脚本建立，旧攻略中的组合只作核对。
for(let i=events.length-1;i>=0;i--)if(events[i].method==='问答')events.splice(i,1);
const quizSpecies=[...new Set(quiz.map(a=>a[5]))].sort((a,b)=>a-b);
events.push({place:'烟墨市',method:'问答',pokemon:quizSpecies,items:[],before:5,script:943,entry:3,documented:true,url:'qq:game',choice:'问答仅能触发一次',note:'在东侧民宅回答问题，触发 Lv. 10 异色野生战。请先存档并备球，点开精灵查看具体选项。',routeURL:'https://www.bilibili.com/video/BV11b41187DT/?p=11&t=1640'});
// 对照地图的发放或领取脚本。无从判断剧情进度的条目留在待核列表。
for(const [place,area,bank,name,item,qty] of scriptItems){
 const same=events.filter(e=>!e.held&&e.ground==null&&e.place===place&&e.items.includes(name));
 if(same.length){
  for(const e of same)if(!e.script){
   if(!e.scriptRefs)e.scriptRefs={};
   if(e.scriptRefs[name]==null)e.scriptRefs[name]=bank;
  }
 }else{
  const machine=item>=328&&item<=427?(item<420?'技能机':'秘传机'):'';
  events.push({place,items:[name],pokemon:[],before:0,machine,script:bank,url:'qq:game',note:(area?area+' · ':'')+'地图脚本中存在发放或领取记录。',gate:'尚未确认可触发的剧情分支'});
 }
}
// 保留旧道具链接的序号。合并同编号异译，并剔除本版不走的另一条羽毛分支。
// 物品文本 a/0/2/7 第 219 表。保留两个指向 #460 的旧链接。
const ticketNames={'邀请票':'邀请券','兑换券1':'邀请券','兑换券2':'电影门票','兑换券3':'通行证'};
const itemPermalinks=[...new Set(events.flatMap(e=>e.items))].map(n=>n==='兑换券1'?n:ticketNames[n]||n);
const itemAliases={'兑换券1':'邀请券','火山镇石':'火山巨石','向尾喵的尾巴':'向尾喵玩偶'};
for(let i=events.length-1;i>=0;i--){
 const e=events[i],n=e.items[0];
 if((e.script===882&&n==='兑换券1')||(e.script===748&&n==='银色之羽')||(e.script===254&&n==='火山镇石')||(e.script===882&&n==='向尾喵的尾巴')){
  events.splice(i,1);
 }else if(n==='邀请票'){
  Object.assign(e,{items:['邀请券'],scriptRefs:{'邀请券':882},note:e.note.replace('邀请票','邀请券（#460）')});
 }else if(e.script===816&&n==='兑换券3'){
  Object.assign(e,{items:['通行证'],entry:1,note:'入口 · 联盟脚本中有发放通行证（#462）的记录。'});
 }else if(e.script===220&&n==='兑换券2'){
  Object.assign(e,{items:['电影门票'],entry:2,before:21,giftItem:491,note:'达克莱伊战斗返回后发放电影门票（#461）。',gate:'持有该物品时，对话会提前结束'});
 }else if(e.script===796&&n==='银色之羽'){
  Object.assign(e,{entry:3,before:14,note:'玉虹市公寓3楼。背包里没有银色之羽（#482，又称银色羽毛）时可领取1枚。漩涡列岛另有剧情条件。',gate:'按抵达玉虹市的顺序推定'});
 }else if(e.script===247&&n==='贝壳之铃'){
  Object.assign(e,{entry:5,before:3,note:'击败首发狩猎凤蝶的训练家 #63 获得，同时设置标记1196。取得卡吉徽章后，17:00–19:59 可回访异色幼基拉斯。',gate:'按道路开放顺序推定'});
 }
}
const normalTables = new Map();
for(const [place,area,mapId,bank,how,time,condition,before,gate,method,kind,slots] of encounters){
 const key=JSON.stringify([place,area,mapId,bank,how,condition,before,gate,slots]);
 if(normalTables.has(key)){
  const r=normalTables.get(key);
  r.time=[r.time,time].join('、').replace('早晨、白天、夜晚','全天');
 }else{
  normalTables.set(key,{place,area,mapId,bank,how,time,condition,before,gate,method,kind,slots:Object.fromEntries(slots),pokemon:slots.map(p=>p[0]),items:[],url:'qq:game'});
 }
}
for(const r of normalTables.values()){
 r.note=[r.area,r.how,r.time,r.condition].filter(Boolean).join(' · ');
 if(r.place==='32号道路'&&r.how==='步行'&&r.kind==='野生'){
  r.routeURL='https://www.bilibili.com/video/BV11b41187DT/?p=3&t=2951';r.documented=true;
 }
 events.push(r);
}
const gameMark=()=>qqLink('game');
const slotInfo=(row,id)=>{
 const slots=row.slots?.[id];
 if(!slots)return '';
 const partial=['广播','摆件'].includes(row.kind);
 return 'Lv. '+slots.map(([lo,hi,w])=>(lo===hi?lo:lo+'–'+hi)+' · '+(partial?'替换 ':'')+w+'%').join(' / ');
};
const zoneRef=e=>e.mapId!=null?'地图 '+e.mapId+' · '+e.kind+'表 '+e.bank:e.slots?e.kind+'表 '+e.bank:e.ground!=null?'地图 '+e.ground:e.script?'脚本 '+e.script+(e.entry?' · 入口 '+e.entry:''):e.held?'野生携带表':'';
const howFound=e=>e.held?'野生携带':e.ground!=null?'地图拾取':e.machine||'剧情与商店';
const machineNames=new Map(Object.entries(machines).map(([k,id])=>[skills[id-1].name,k]));
const moveNumber=n=>machineNames.get(n);
const machineTitle=n=>moveNumber(n)||'';
const machineMatches=(name,q)=>!q||norm(name).includes(queryKey(q))||norm(machineTitle(name)).includes(queryKey(q));
const machineUsers=k=>dex.filter(p=>compat[p.id].includes(k));
function tmLinks(id){
 const codes=compat[id]||[];
 const no=state.page==='stages'?stageProgress.current:0;
 const available=code=>no&&stageProgress.resources.machines.has(skills[machines[code]-1].name);
 const order=[...codes].sort((a,b)=>Number(!!available(b))-Number(!!available(a)));
 return section('能学的技能机与秘传机 · '+codes.length,
 `<div class="sub">${gameMark()} ${no?' · 蓝底为'+stageOf(no).name+'战前已收录的 '+codes.filter(available).length+' 项。':' · 选择招式可查看已收录的获取地点。'}</div><div class="tmList">${order.map(k=>`<button class="${available(k)?'available':''}" data-detail="move/${machines[k]}">${itemIcon(k)}<small>${k}</small> ${skills[machines[k]-1].name}</button>`).join('')}</div>`);
}
function tmDetail(m){
 const code=moveNumber(m.name);
 if(!code)return '';
 const able=machineUsers(code);
 return section(code+' · '+able.length+' 种可学',`<div class="sub">${gameMark()} · 机器对应表与可学习标记</div><details class="fold"><summary>查看可学习的宝可梦</summary><div class="chips">${able.map(p=>pLink(p.id)).join('')}</div></details>`);
}
function romStats(p){
 const old=earlierStats[p.id];
 const carry=unique((p.items||[]).filter(Boolean));
 return `<div class="sub">${gameMark()} · 捕获度 ${p.catchRate}　努力值 ${p.evs.map((n,i)=>n?axes[i]+' +'+n:'').filter(Boolean).join('、')||'—'}${carry.length?'<br>野生携带位　'+carry.map(n=>itemIcon(n)+n).join(' / '):''}</div>`+
 (old?`<details class="fold"><summary>早期资料与游戏数值不同</summary><p>本站旧表综合了 ${qqLink('author')} 与第四世代参考值。旧值依次为 ${old.join(' / ')}，合计 ${sum(old)}。当前采用 1.0 文件中的 ${sum(p.stats)}。</p></details>`:'');
}
const gameEvidence=`<p>fevwind 于 2022 年 2 月 18 日上传至「绝对魂银二群 → 群文件 → 绝对魂银The End 1.0」。压缩包内文件为 <b>绝对魂银the end.V1.0版本.nds</b>，大小 130,637,792 字节。基底标识为 IPGJ，版本依据来自文件夹、文件名与上传记录。</p>
<p>SHA-256 版本校验值</p><code class="digest">c0260edfb9d2ea0ed44bb76e60c151fc6c6d383924a54e0ce4021a085a4f2f62</code>
<p>群内原件没有公开直链。本站只发布整理后的资料，点下方作者原帖可查版本背景。地图编号与脚本文件号从 0 起计，文件内的入口序号从 1 起计。</p>`;
function gameSources(row){
 return gameEvidence+
 `<details class="fold"><summary>读取了哪些数据</summary>
 <p>图鉴基本数据与学习器标记取自 a/0/0/2，升级招式与进化分别取自 a/0/3/3 和 a/0/3/4，招式取自 a/0/1/1。100 台技能机与秘传机编号取自游戏内的对应表。特性和物品名称按通用译名显示，特定招式替换另参考作者说明。</p>
 <p>道具、技能机与秘传机图标取自 1.0 原文件 a/0/1/8。按解压后 ARM9 的 0xFF914 对应表读取每个编号的图形和配色。邀请券、电影门票和通行证（#460–462）按 a/0/2/7 的第 219 表核对名称，第 218 表核对说明。书本代表定点教学，道具合集与编号未核实的剧情物品使用分类图标。</p>
 <p>鲶鱼王的龙之舞、沼王的自我再生分别追溯到泥泥鳅和乌波的遗传表 a/2/2/9，蛋组来自 a/0/0/2。叶伊布的水流尾按圆朱市商店 #917 入口 5 核实。定点教学逐项检查物种、招式、材料与扣除指令，当前只整理了部分组合。</p>
 <p>阶段备战中，初始伙伴、草系、火系、水系、希塔奖励分别对应 a/0/1/2 的 #840 入口 13、#845 入口 2、#916 入口 23、#907 入口 23、#225 入口 2。烟墨道馆 #939 入口 1 的五条奖励分支由搭档决定，问答 #943 入口 3 的结果共用完成标记 1204。桔梗市 #857 入口 5 的暗语蛋各有独立标记 345、346、347，分别列出。</p>
 <p>训练家配置与队伍取自 a/0/5/5、a/0/5/6，按实况核对身份。地图事件取自 a/0/3/2，脚本取自 a/0/1/2，交换参数来自 a/1/1/2。<a href="#guide/shiny">定点闪光</a>按事件入口、异色参数、指定队首分支和交换表逐条核对，定点战个体与交换个体分开标注。烟墨异色问答沿 #943 第 3 个入口逐分支核对。发放指令可能属于兑换、连战奖励或互斥事件。地面道具坐标取游戏格坐标，部分地图共用坐标系。</p>
 <p>普通遭遇取自 a/1/3/6，头锤取自 a/2/5/2，狩猎地带取自 a/2/3/0，捕虫大赛取自 data/mushi/mushi_encount.bin。地图与表号依游戏内 540 个地图头对应。百分比是触发相应遇敌后各槽位的基础权重，不表示每步、每次下竿或丢球的成功率。替换位仅列变化部分。</p>
 <p>事件脚本可区分五段。1.0 的小时表（ARM9 解压后偏移 0xF5874）对应深夜 00:00–03:59、早晨 04:00–09:59、白天 10:00–16:59、黄昏 17:00–19:59、夜间 20:00–23:59。提醒页的数字偏移按脚本成员内的十进制字节数标注。共用标记可能被其他剧情或系统重置，未实测的影响单独标注。</p>
 <p>普通野外遭遇按三段显示。早晨为 04:00–09:59，白天为 10:00–19:59，其余为夜晚。部分表未提供夜钓替换值，仅列可确认的时段。广播、树木、摆件点数和队首特性仍会影响结果。</p>
 ${row('https://github.com/pret/pokeheartgold/blob/master/include/struct_defs/personal_narc_structs.h','pret · 宝可梦基础数据结构','格式参考。改版数值从群内版本读取。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/get_egg.c#L358-L425','pret · 孵蛋与招式遗传','父方携带招式与子代遗传表的匹配方式。')}
 ${row('https://bulbapedia.bulbagarden.net/wiki/Simple_(Ability)#Generation_IV','Bulbapedia · 单纯','按第四世代机制解释能力变化的计算。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/item.c#L131','pret · 道具图标索引','表结构参考。图标与配色均取自 The End 1.0。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/include/trainer_data.h','pret · 训练家表结构','队伍成员、等级、招式与携带道具。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/field/encounter_check.c','pret · 遇敌规则','遇敌方法、时段与权重参考。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/include/constants/std_script.h','pret · 事件与脚本编号','物品赠送、道具球和隐藏物品。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/tools/py_scripts/scrcmd.json','pret · 事件指令表','对照脚本跳转、定点战、赠送与交换指令。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/scrcmd_c.c','pret · 定点战及时段判定','用于核对参数含义和时间范围。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/map_object.c#L289','pret · 地图事件标记','28 号道路脚本 #223 入口 3 的连战剧情会移除对象，写入标记 1042。三圣兽事件检查这一标记与常磐徽章。')}
 ${row('https://github.com/pret/pokeheartgold/blob/master/src/data/map_headers.h','pret · 地图头与分区','地图编号与区域名对照。')}</details>`;
}
function wildGroup(rows,focus){
 if(!rows.length)return '';
 const ordered=rows.sort((a,b)=>Number(focus(b))-Number(focus(a)));
 const groups=unique(ordered.map(e=>e.area||e.place));
 return `<div class="wildGuide">${gameMark()}　百分比为该时段遇敌后的基础占比。特殊事件仅列替换位。部分水域夜钓资料不全。</div>`+groups.map((area,i)=>{
  const arr=ordered.filter(e=>(e.area||e.place)===area),ids=wildIds(arr);
  const byMethod=unique(arr.map(e=>e.how));
  return `<details class="fold zone" ${!i||arr.some(focus)?'open':''}><summary>${area} <small>${ids.length} 种</small></summary>${byMethod.map(m=>{
   const list=arr.filter(e=>e.how===m);
   return `<details class="fold encounter" ${list.some(focus)||m==='步行'&&i===0?'open':''}><summary>${m} <small>${wildIds(list).length} 种</small></summary>${list.map(e=>`<div class="wildHeading"><b>${[e.time,e.condition].filter(Boolean).join(' · ')}</b> ${progressTag(e)}</div>
   <div class="wildGrid">${e.pokemon.map(id=>`<button class="${focus(e)&&(state.catchId?state.catchId===id:state.found?.[byPlace[e.place].id]?.ids.includes(id))?'foundMon':''}" data-detail="pokemon/${id}">${sprite(id,53)}<b>${dex[id-1].name}</b><small>${slotInfo(e,id)}</small></button>`).join('')}</div>
   <small>${e.gate?e.gate+' · ':''}${zoneRef(e)}　${gameMark()} ${e.routeURL?external(e.routeURL,'实况位置'):''}</small>`).join('')}</details>`;
  }).join('')}</details>`;
 }).join('');
}
function recordsFold(records,fn,n=5){
 const block=records.slice(0,n).map(e=>fn(e)).join('');
 if(records.length<=n)return block;
 return block+`<details class="fold moreRoutes"><summary>另有 ${records.length-n} 条记录</summary>${records.slice(n).map(e=>fn(e)).join('')}</details>`;
}
function formSection(id){
 if(!dexForms[id])return '';
 return section('其他形态',gameMark()+dexForms[id].map(f=>`<details class="fold"><summary>${f.name} · ${f.types.join(' / ')} · ${sum(f.stats)}</summary>
 <p>${f.abilities.join(' / ')}</p>
 <p>${axes.map((n,i)=>n+' '+f.stats[i]).join('　')}</p>
 <div class="learn">${f.learnset.map(([l,m])=>`<div><small>Lv. ${l}</small>${skillLink(skills[m-1])}</div>`).join('')}</div>
 <div class="tmList">${f.compat.map(k=>`<button data-detail="move/${machines[k]}">${itemIcon(k)}<small>${k}</small> ${skills[machines[k]-1].name}</button>`).join('')}</div></details>`).join(''));
}
