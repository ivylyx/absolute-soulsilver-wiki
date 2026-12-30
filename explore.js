'use strict';
// 以地点内的可完成事件计数。记录只保存在本机，不读写游戏存档。
const fieldGroups={
 event:['定点、赠送与交换','sparkles'],battle:['关键对战','swords'],story:['剧情与支线','book-open'],
 pickup:['地面与隐藏道具','map-pin'],tm:['技能机与教学','zap'],item:['领取与购买','backpack'],
 catch:['野外捕捉','trees'],carry:['野生携带','tag']
};
const fieldStops=[
 [1,1,'若叶镇','到空木研究所，完成初始剧情'],[2,1,'吉花市','出城前与小蓝交谈'],
 [3,1,'桔梗市','完成进馆前的两项测试'],[4,2,'桔梗市','接博士电话，去商店找助手'],[4,2,'黑暗穴','沿台阶下跳，找走失的火球鼠'],
 [5,2,'烧焦塔','先处理塔内事件，再回圆朱市'],[6,3,'圆朱市','取得徽章后回舞台找武藏'],
 [7,3,'圆朱市','到市南公园喷泉一带挑战双打'],[8,3,'浅葱灯塔','抵达顶层处理火箭队事件'],
 [9,4,'研钵山','穿过洞穴追查新组'],[11,5,'烟墨市','确定搭档，挑选三只参战精灵'],
 [11,6,'烟墨市','去商店挑战面具男'],[11,6,'龙穴','拿到冲浪后进入龙穴'],
 [13,6,'圆朱市','回到南边公园和 69 君组队'],[14,6,'桧皮镇','进入宝可梦中心触发剧情'],
 [14,6,'呆呆兽之井','深入井底寻找诺流'],[15,6,'连接洞穴','找到阿笔并交谈'],[15,7,'桐树林','馆战后迎战伦达'],
 [16,7,'满金市','百货二楼找玩偶，交给街上的小女孩'],[17,8,'桔梗市','沿通往喇叭芽之塔的路处理鸟群事件'],
 [17,8,'湛蓝市','带一只水属性宝可梦参加海天庆典'],[18,8,'狩猎地带','找到阿四，再回湛蓝市'],
 [18,9,'湛蓝市','拿到徽章后跟进玲玛的剧情'],[19,9,'若叶镇','回到若叶镇，出发前往联盟'],
 [21,10,'若叶镇','首轮联盟后回研究所'],[21,10,'愤怒之湖','调查三处装置，再找大木博士'],
 [22,10,'浅葱市','持船票从码头登船'],[23,10,'枯叶市','参加协调训练家的连续对战'],
 [24,10,'华蓝市','推进与竹兰相遇的剧情'],[26,10,'月见山','迎战伦达，追回零件'],[26,10,'发电厂','推进发电站修复'],
 [27,11,'月见山','触发小霞的剧情'],[33,15,'满金市','在基地内继续调查坂木'],[36,19,'阿露福遗迹','前往新组基地，准备连续对战'],
 [38,22,'漩涡列岛','带上冲浪与潮旋，追查 K 与冥王'],[39,23,'常磐市','完成训练家之屋地下连战']
];
function fieldTasks(p){
 const pool=new Map();
 const add=(id,group,title,before,info={},row)=>{
  const key=p.id+':'+id;
  if(!pool.has(key))pool.set(key,{key,group,title,before,p,rows:[],...info});
  const t=pool.get(key);
  if(row)t.rows.push(row);
  if(before&&(!t.before||before<t.before))t.before=before;
 };
 for(const e of eventsOf(p)){
  if(e.slots){
   for(const id of e.pokemon)add('wild:'+id,'catch',dex[id-1].name,e.before,{mon:id},e);
  }else if(e.method==='问答'){
   add('quiz','event','烟墨异色问答',e.before,{options:e.pokemon,quiz:true},e);
  }else if(e.gift){
   const id=e.pokemon[0],choice=e.choice;
   if(choice){
    const limit=/选/.test(choice);
    add('option:'+e.script+':'+choice,'event',limit?choice:dex[id-1].name+' · '+choice,e.before,{option:limit,mon:limit?0:id},e);
   }else{
    // 同一事件的多个等级属于一条路线，保留各个分支供玩家对照。
    const sub=p.name==='呆呆兽之井'&&id===442&&e.note.includes('异色')?':shiny':'';
    add('gift:'+e.script+':'+e.entry+':'+id+sub,'event',dex[id-1].name+' · '+(sub?'异色挑战':e.method),e.before,{mon:id},e);
   }
  }else if(e.items.length&&!e.giftItem){
   for(const name of e.items){
    const group=e.machine?'tm':e.held?'carry':e.ground!=null?'pickup':'item';
    const key=group+':'+name+(e.ground!=null?':'+e.ground+':'+(e.note.match(/坐标 [\d， ]+/)?.[0]||e.note):'');
    const type=e.machine==='定点教学'?'教学':e.machine?machineTitle(name)||e.machine:e.ground!=null?(e.note.includes('隐藏')?'隐藏':'拾取'):'';
    add(key,group,(type?type+' · ':'')+name,e.before,{item:name},e);
   }
  }else if(!e.giftItem&&!e.pokemon.length){
   if(['桔梗市','黑暗穴','研钵山'].includes(p.name))continue;
   add('note:'+e.before,'story',e.note.split(/[，。]/)[0],e.before,{},e);
  }
 }
 if(p.name==='紫苑镇'){
  const e=events.find(e=>e.place==='10号道路'&&e.note.includes('从紫苑镇向北'));
  if(e)add('north','story','向北出城，衔接 10 号道路剧情',e.before,{},e);
 }
 for(const [ep,no,name,title]of fieldStops)if(name===p.name)add('scene:'+ep,'story',title,no,{ep});
 for(const b of battles)if(b.place===p.name){
  const s=stageIndexForBattle(b);
  add('battle:'+b.id,'battle',b.name+' · '+b.badge,s?.no||0,{battle:b});
 }
 const tasks=[...pool.values()];
 for(const t of tasks){
  t.rows=inOrder(t.rows);
  if(t.option)t.options=unique(t.rows.flatMap(e=>e.pokemon));
  const e=t.rows[0];
  t.rom=!!(t.battle||t.rows.some(r=>r.url==='qq:game'||r.scriptRefs?.[t.item]));
  t.hint=t.ep?'实况 · 第 '+t.ep+' 集':t.battle?'Lv. '+Math.max(...t.battle.team.map(m=>m.lv||0))+' · '+t.battle.team.length+' 只':
   t.quiz?t.options.length+' 种结果，限一次':t.option?t.options.map(id=>dex[id-1].name).join(' / '):
   t.mon&&e?.slots?unique(t.rows.map(r=>r.how)).join(' / '):e?.note||'';
  t.find=norm([t.title,t.hint,...[...queryAliases.keys()].filter(alias=>queryAliases.get(alias)===t.item),...(t.options||[]).map(id=>dex[id-1].name),...t.rows.map(r=>[r.note,r.gate].join(" "))].join(' '));
 }
 return tasks.sort((a,b)=>(a.before||99)-(b.before||99)||Number(b.rom)-Number(a.rom));
}
const travelLists=places.map(fieldTasks);
const fieldIndex=new Map(travelLists.flat().map(t=>[t.key,t]));
const travelKey='ss-explore-v1';
function loadJourney(){
 const data=read(travelKey,{});
 const clean=(v,fn)=>Object.fromEntries(Object.entries(v||{}).map(([k,x])=>{
  const key=k.replace(/:item:([^:]+)$/,(part,n)=>ticketNames[n]?':item:'+ticketNames[n]:part);
  return [key,x];
 }).filter(([k,x])=>fn(k,x)));
 return {
  at:stageOf(data?.at)?.no||0,
  marks:clean(data?.marks,(k,x)=>fieldIndex.has(k)&&(x===true||fieldIndex.get(k).options?.includes(x))),
  seen:clean(data?.seen,(k,x)=>places[k]&&stageOf(x)),
  pins:clean(data?.pins,(k,x)=>fieldIndex.has(k)&&x===true),
  ignore:clean(data?.ignore,(k,x)=>fieldIndex.has(k)&&x===true)
 };
}
let travel=loadJourney();
const travelUI={scope:'now',mode:'all',q:'',overview:'all',term:'',open:new Set(),atPlace:null};
function fieldStage(){
 return stageOf(travel.at)||(state.page==='stages'?stageOf(stageProgress.current):null)||stageOf(state.limit)||playerStage()||stageOf(1);
}
const travelReady=(t,n)=>!!t.before&&t.before<=n;
const fieldMarked=t=>!!travel.marks[t.key];
const fieldBack=t=>!fieldMarked(t)&&!travel.ignore[t.key]&&(travel.pins[t.key]||travel.seen[t.p.id]&&t.before>travel.seen[t.p.id]);
const isDue=(t,n)=>fieldBack(t)&&travelReady(t,n);
const travelCount=arr=>arr.filter(fieldMarked).length;
function persistTravel(){
 try{localStorage.setItem(travelKey,JSON.stringify(travel));return true}
 catch{return false}
}
function fieldStats(p,n=fieldStage().no){
 const all=travelLists[p.id],now=all.filter(t=>travelReady(t,n));
 return {all,now,done:travelCount(now),later:all.filter(t=>t.before>n&&!fieldMarked(t)),due:all.filter(t=>isDue(t,n)),pending:all.filter(t=>!t.before)};
}
function travelStageSelect(){
 const n=fieldStage().no;
 return `<label class="journeyWhen">${ic('flag',15)}<select aria-label="探索进度" data-field-stage>
 <option value="0">跟随进度${!travel.at?' · '+stageOf(n).name+'前':''}</option>
 ${journeys.map((title,i)=>`<optgroup label="${title}">${stageList(i).map(s=>`<option value="${s.no}" ${travel.at===s.no?'selected':''}>${s.label} · ${s.name}前</option>`).join('')}</optgroup>`).join('')}</select></label>`;
}
function travelSummary(p){
 const {done,now,all,due,later}=fieldStats(p);
 if(!all.length)return '';
 const s=fieldStage();
 return `<button class="travelEntry" data-detail="list/${p.id}">
  <span class="fieldBadge">${ic('book-marked',20)}</span><span><b>探索清单</b> <small>${now.length?s.name+'前 · '+done+' / '+now.length:later.length?stageOf(later[0].before).name+'前起 · 共 '+all.length+' 项':'完整探索 · '+all.length+' 项'}</small>
  ${now.length?`<progress aria-label="${p.name}探索进度" max="${now.length}" value="${done}"></progress>`:''}</span>
  <span class="entryRight">${!now.length?'查看清单':due.length?'可回访 '+due.length+' 项':later.length?'后续 '+later.length+' 项':'去勾选'} ${ic('chevron-right',15)}</span></button>`;
}
function journalLink(){
 const n=fieldStage().no;
 const num=travelLists.filter(arr=>arr.some(t=>isDue(t,n))).length;
 return `<a href="#explore" class="journalLink">${ic('book-marked',16)} 探索清单${num?' · '+num+' 处可回访':''} ${ic('chevron-right',14)}</a>`;
}
function travelLabel(t,n){
 const s=stageOf(t.before);
 return !s?'进度待核':(isDue(t,n)?'可回访 · ':s.no>n?'后续 · ':'')+s.name+'前'+(t.ep||t.battle||t.rows.some(e=>e.documented&&e.before===s.no)?'':' · 推定');
}
function visitRoutes(t,n){
 if(t.battle){
  const b=t.battle;
  return `<div class="trackProof"><div class="chips">${b.team.map(m=>pLink(m.id)).join('')}</div>
  <button class="link" data-detail="battle/${b.id}">查看配置和应对 ${ic('chevron-right',14)}</button>　${gameMark()} ${battleSources(b)}</div>`;
 }
 if(t.ep)return `<div class="trackProof">${external(story[t.ep-1].url,'70 君 · 第 '+t.ep+' 集')}　${stageLink(t.before,'前往备战')}</div>`;
 let rows=t.rows;
 if(travelUI.scope==='now')rows=rows.filter(e=>e.before&&e.before<=n);
 const choice=t.options?.length>1?`<label class="fieldChoice">记录结果<select data-choice="${esc(t.key)}" aria-label="记录${esc(t.title)}的选择"><option value="">未选择</option>${t.options.map(id=>`<option value="${id}" ${travel.marks[t.key]===id?'selected':''}>${pad(id)} · ${dex[id-1].name}</option>`).join('')}</select></label>`:'';
 const link=t.mon?pLink(t.mon):t.item?(t.group==='tm'&&moveNumber(t.item)?bagIcon(t.item,24,t.rows.every(e=>e.machine==='定点教学'))+skillLink(skills[machines[moveNumber(t.item)]-1]):itemLink(t.item)):'';
 return `<div class="trackProof">${choice}${link}${t.quiz?'<a class="link" href="#guide/quiz">查询烟墨异色问答 →</a>':''}
 ${recordsFold(rows,e=>`<div class="taskRoute">${t.options&&!t.quiz?e.pokemon.map(pLink).join(''):''}${routeNotes(t.options?{...e,choice:''}:e,t.mon||t.item)}
 <div>${stageCitations(e,t.item||t.mon)} ${progressTag(e)}</div></div>`,3)}</div>`;
}
function travelRow(t,n){
 const key=esc(t.key),done=fieldMarked(t),pin=!!travel.pins[t.key],due=isDue(t,n),back=fieldBack(t),open=travelUI.open.has(t.key);
 const result=Number.isInteger(travel.marks[t.key])?dex[travel.marks[t.key]-1]:null;
 return `<div class="taskRow${done?' checkedTask':''}" data-task="${key}">
 <div class="fieldLine"><label class="markTask"><input type="checkbox" aria-label="已完成 · ${esc(t.title)}" data-mark-task="${key}" ${done?'checked':''}></label>
 <button class="taskPeek" data-peek-task="${key}" aria-expanded="${open}">
 ${t.mon?sprite(t.mon,42):t.item?bagIcon(t.item,30,t.rows.every(e=>e.machine==='定点教学')):''}<span><b>${esc(t.title)}${result?' · '+result.name:''}</b>
 <small class="${due?'fieldDue':''}">${travelLabel(t,n)} ${t.rom?'· 1.0':''}</small>
 ${t.hint?`<span class="taskHint">${esc(t.hint)}</span>`:''}</span>${ic(open?'chevron-down':'chevron-right',14)}</button>
 ${done?'':`<button class="setReturn" data-pin-task="${key}" aria-pressed="${!!back}" title="${back?'移除回访':'加入回访'}" aria-label="${back?'移除回访':'加入回访'} · ${esc(t.title)}">${ic(back?'check':'bookmark',15)}<span>${back?(pin?'已记':'提醒'):'回访'}</span></button>`}</div>
 ${open?visitRoutes(t,n):''}</div>`;
}
function journalPanel(p){
 const s=fieldStage(),n=s.no,{all,now,later,due,pending}=fieldStats(p,n);
 if(travelUI.atPlace!==p.id){
  Object.assign(travelUI,{atPlace:p.id,scope:now.length?'now':'all',mode:'all',q:'',open:new Set()});
 }
 const {scope,mode,q}=travelUI;
 const list=scope==='now'?now:all,done=travelCount(list),visited=travel.seen[p.id];
 const tabs=(a,k,active)=>a.map(([v,label])=>`<button data-${k}="${v}" aria-pressed="${active===v}">${label}</button>`).join('');
 const backlog=all.filter(fieldBack);
 let visible=list.filter(t=>mode==='all'||(mode==='todo'&&!fieldMarked(t))||(mode==='back'&&fieldBack(t))||(mode==='due'&&isDue(t,n))||(mode==='waiting'&&fieldBack(t)&&!isDue(t,n))||(mode==='later'&&t.before>n&&!fieldMarked(t))||(mode==='pending'&&!t.before));
 if(q)visible=visible.filter(t=>t.find.includes(norm(q)));
 const groups=Object.entries(fieldGroups).map(([k,[title,icon]])=>{
  const group=visible.filter(t=>t.group===k);
  if(!group.length)return '';
  const show=travelUI.open.has(k)||q||mode!=='all';
  return `<details class="taskGroup" data-group="${k}" ${show?'open':''}><summary>${ic(icon,17)}<b>${title}</b><small>${travelCount(group)} / ${group.length}</small>${ic('chevron-down',16)}</summary>
  ${group.map(t=>travelRow(t,n)).join('')}</details>`;
 }).join('');
 return `<div id="localJournal" data-location="${p.id}">
 <div class="travelBox">
 <div class="travelHead">${travelStageSelect()}<button data-visit="${p.id}" aria-pressed="${!!visited}">${ic(visited?'check':'flag',15)} ${visited?'已到过':'标记到过'}</button></div>
 <div class="travelModes">${tabs([['now','当前进度 · '+now.length],['all','完整探索 · '+all.length]],'field-view',scope)}</div>
 <div class="fieldBar"><progress aria-label="已完成" max="${list.length||1}" value="${done}"></progress><b>${done} / ${list.length}</b></div>
 <div class="planStatus">${visited?'已跟踪后续解锁。':'标记到过或完成一项，即可跟踪后续解锁。'}${later.length?`<button class="link" data-later>后续可回访 ${later.length} 项</button>`:''}
 ${due.length?`<button class="link" data-task-filter="due">现在可回访 ${due.length} 项</button>`:''}</div></div>
 ${typeof placeCautions==='function'?placeCautions(p,n,true):''}
 <div class="localTools">${searchBox('taskSearch','搜此地精灵、道具或事件')}
 <div class="smallTabs">${tabs([['all','全部'],['todo','未完成'],['back','回访 '+backlog.length],['pending','待核 '+pending.length]],'task-filter',mode)}</div></div>
 <div class="taskSet">${['later','due','waiting'].includes(mode)?`<div class="laterFlag">${({later:'后续解锁',due:'现在可回访',waiting:'稍后回访'})[mode]} · <button class="link" data-show-full>显示全部</button></div>`:''}${groups||`<div class="blankLocal">${['back','due','waiting'].includes(mode)?'尚无回访记录。点任务右边的书签可单独标记。':mode==='todo'&&list.length&&!q?'这一页的项目已全部完成。':!list.length?'这个阶段还没有已知的可做项目。':'没有匹配的任务。'}<button class="link" data-show-full>查看完整探索</button></div>`}</div>
 <small class="journalNote">同地同种的野外捕捉算一项，互斥奖励只需记录一次。完整探索包含待核线索，勾选表示已处理。进度仅保存在本浏览器。</small>
 <a class="link journalHome" href="#explore">全部地点与回访提醒 ${ic('arrow-right',15)}</a></div>`;
}


function drawJournal(){
 main.innerHTML=`<section class="card journalLead">
 <div class="travelHead"><div><b>我的探索进度</b><p>标记到过的地点，后续解锁时在这里查看提醒。${gameMark()}</p></div>${travelStageSelect()}</div>
 <div id="travelStats"></div>${collectionLink()}<a class="link journalHome" href="#alerts">${ic('flag',15)} 查看一次性事件和行前提醒 ${ic('arrow-right',15)}</a></section>
 <div class="fieldTop"><div id="travelScopes"></div>${searchBox('travelQ','按地点、精灵或道具筛选')}</div>
 <div id="travelGrid"></div><p class="journalNote">探索勾选保存在当前浏览器，不会更改游戏存档。当前进度以所选对战前为界，包含按流程推定的路线。<a href="#sources">查看资料依据</a></p>`;
 $('#travelQ').value=travelUI.term;
 $('#travelQ').oninput=e=>{travelUI.term=e.target.value;showJournal()};
 showJournal();
}
function showJournal(){
 if(!$('#travelGrid'))return;
 const {overview,term}=travelUI,q=norm(term),n=fieldStage().no;
 const data=places.map(p=>{
  const stats=fieldStats(p,n);
  const {now,due,all}=stats;
  const back=all.filter(t=>fieldBack(t)&&!isDue(t,n));
  const watched=!!travel.seen[p.id];
  const first=all.find(t=>t.before)?.before||99;
  return {p,...stats,watched,back,first};
 });
 const count=fn=>data.filter(fn).length;
 const due=count(x=>x.due.length),visited=count(x=>x.watched),later=count(x=>x.back.length);
 const total=data.reduce((v,x)=>v+travelCount(x.all),0);
 $('#travelStats').innerHTML=`<div><b>${visited}</b> 已到访</div><div><b>${total}</b> 已完成</div><div><b>${due}</b> 处可回访</div><div><b>${later}</b> 处稍后回访</div>`;
 const categories=[['all','所有地点'],['now','当前可做'],['due','现在回访'],['back','稍后回访'],['seen','已到过']];
 $('#travelScopes').innerHTML=categories.map(([k,v])=>`<button data-overview="${k}" aria-pressed="${k===overview}">${v}</button>`).join('');
 const list=data.filter(({p,due,back,watched,now,done,all})=>{
  const records=overview==='due'?due:overview==='back'?back:overview==='now'?now.filter(t=>!fieldMarked(t)):all;
  return records.length&&(overview!=='seen'||watched)&&(!q||isPlaceMatch(p,q)||records.some(t=>t.find.includes(q)));
 }).sort((a,b)=>Number(!!b.due.length)-Number(!!a.due.length)||Number(b.watched)-Number(a.watched)||a.first-b.first||a.p.id-b.p.id);
 $('#travelGrid').innerHTML=list.map(({p,now,all,done,watched,due,back,first})=>{
  const future=overview==='back'||(!due.length&&back.length),when=future?back:due;
  const hit=q&&all.find(t=>t.find.includes(q));
  const text=hit?hit.title:when.length?when[0].title:now.length?done===now.length?'当前项目均已处理':'尚有 '+(now.length-done)+' 项未完成':'';
  const label=hit?travelLabel(hit,n):when.length?(future?(when[0].before?stageOf(when[0].before).name+'前':'待核'):'回访 '+when.length+' 项'):now.length?done+' / '+now.length:first<99?stageOf(first).name+'前':'进度待核';
  return `<button class="card travelTile" data-open-local="${p.id}">
  <span class="placeFace">${thumb(p)}</span><span class="tileCopy"><span><b>${p.name}</b> ${watched?ic('circle-check',14):''}</span>
  <small>${esc(text||'查看后续项目')}</small></span>
  <span class="tileScore ${due.length?'fieldDue':''}">${esc(label)}${ic('chevron-right',15)}</span></button>`;
 }).join('')||`<div class="card travelEmpty">${q?'没有符合条件的地点。':overview==='due'?'暂无到期提醒。在地点清单中标记到过，或为具体任务添加回访。':'暂无相关地点。'}<button class="link" data-overview="all">浏览全部地点</button></div>`;
}
function updateJournal(opts={}){
 const prev=$('#localJournal');
 if(!prev)return;
 const p=places[+prev.dataset.location],y=detail.scrollTop;
 const caret=$('#taskSearch')?.selectionStart;
 prev.outerHTML=journalPanel(p);
 const input=$('#taskSearch');
 input.value=travelUI.q;
 if(opts.search){input.focus({preventScroll:true});input.setSelectionRange(caret,caret)}
 if(opts.focus){
  const b=$$('[data-mark-task], [data-pin-task], [data-choice]',detail).find(el=>el.getAttribute(opts.focus[0])===opts.focus[1]);
  b?.focus({preventScroll:true});
 }
 detail.scrollTop=opts.reset?0:y;
}
function noteJourney(){
 const stored=persistTravel();
 collectionRefresh();
 showJournal();
 if($('#main .journalLink'))$('#main .journalLink').outerHTML=journalLink();
 if(!stored&&$('#localJournal'))$('.planStatus',detail).textContent='当前浏览器无法保存，刷新后记录会丢失。';
}
function fieldChange(e){
 const d=e.target.dataset;
 if(d.fieldStage!==undefined){
  travel.at=+e.target.value;
  if($('#localJournal'))updateJournal({reset:true});
  if($('#travelGrid'))drawJournal();
 }else if(d.markTask||d.choice){
  const key=d.markTask||d.choice,t=fieldIndex.get(key);
  if(!t)return;
  const v=d.markTask?e.target.checked:+e.target.value;
  if(v){
   travel.marks[key]=v;
   if(travel.seen[t.p.id]==null)travel.seen[t.p.id]=fieldStage().no;
  }else delete travel.marks[key];
  updateJournal({focus:[d.markTask?'data-mark-task':'data-choice',key]});
 }else return;
 noteJourney();
}
document.addEventListener('change',fieldChange);
document.addEventListener('input',e=>{
 if(e.target.id==='taskSearch'&&!e.isComposing){
  travelUI.q=e.target.value;
  const fresh=document.createElement('template');fresh.innerHTML=journalPanel(places[+$('#localJournal').dataset.location]);
  $('.taskSet').replaceWith($('.taskSet',fresh.content));
 }
});
document.addEventListener('compositionend',e=>{if(e.target.id==='taskSearch')e.target.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('toggle',e=>{
 if(!e.target.matches?.('details[data-group]')||!e.target.isConnected||travelUI.mode!=='all'||travelUI.q)return;
 if(e.target.open)travelUI.open.add(e.target.dataset.group);
 else travelUI.open.delete(e.target.dataset.group);
},true);
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.overview){
  if(d.overview==='all'){travelUI.term='';$('#travelQ').value=''}
  travelUI.overview=d.overview;showJournal();return;
 }
 if(d.openLocal){
  const mode=travelUI.overview==='due'?'due':travelUI.overview==='back'?'waiting':travelUI.overview==='now'?'todo':'all';
  const p=places[+d.openLocal],q=isPlaceMatch(p,norm(travelUI.term))?'':travelUI.term;
  const scope=travelUI.overview==='back'||q||!fieldStats(p).now.length?'all':'now';
  Object.assign(travelUI,{scope,mode,q,atPlace:p.id,open:new Set()});
  openEntry('list/'+p.id);return;
 }
 if(!el.closest('#localJournal'))return;
 let save=false;
 if(d.peekTask){
  const t=fieldIndex.get(d.peekTask),open=!travelUI.open.has(t.key);
  if(open)travelUI.open.add(t.key);else travelUI.open.delete(t.key);
  el.closest('.taskRow').outerHTML=travelRow(t,fieldStage().no);
  return;
 }
 if(d.visit){
  if(travel.seen[d.visit])delete travel.seen[d.visit];
  else travel.seen[d.visit]=fieldStage().no;
  save=true;
 }else if(d.pinTask){
  const k=d.pinTask;
  if(fieldBack(fieldIndex.get(k))){delete travel.pins[k];travel.ignore[k]=true}
  else{travel.pins[k]=true;delete travel.ignore[k]}
  save=true;
 }else if(d.fieldView||d.showFull!==undefined){
  travelUI.scope=d.fieldView||'all';travelUI.mode='all';travelUI.q='';
 }else if(d.taskFilter){
  travelUI.mode=d.taskFilter;
  if(['pending','back'].includes(d.taskFilter))travelUI.scope='all';
 }else if(d.later!==undefined){
  travelUI.scope='all';travelUI.mode='later';travelUI.q='';
 }else return;
 updateJournal({reset:!save,focus:d.pinTask?['data-pin-task',d.pinTask]:null});
 if(save)noteJourney();
});
