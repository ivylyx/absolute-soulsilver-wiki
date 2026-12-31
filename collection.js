'use strict';
// 图鉴按全国编号，道具按名称，学习器按本版的 TM/HM 编号。列表重排不会影响已记录的条目。
const collectionKey='ss-collection-v1';
const collectionLegend=new Set([144,145,146,150,243,244,245,249,250,377,378,379,380,381,382,383,384,480,481,482,483,484,485,486,487,488]);
const collectionMyth=new Set([151,251,385,386,489,490,491,492,493]);
const collectionGroup={pokemon:'全国图鉴',item:'道具记录',machine:'技能机与秘传机'};
const collectionUi={group:'pokemon',filter:'all',status:'all',limit:'',q:'',importing:new Set(),saved:true};
let collectionCache;
function collectionLoad(){
 const keys=read(collectionKey,[]);
 const list=Array.isArray(keys)?keys.filter(x=>typeof x==='string'):[];
 return new Set(list.map(k=>k.startsWith('i:')&&itemAliases[k.slice(2)]?'i:'+itemAliases[k.slice(2)]:k));
}
let collectionOwned=collectionLoad();
const collectionItemName=n=>norm(n)==='pp提升剂'?'PP提升剂':itemAliases[n]||n;
function collectionIndex(){
 if(collectionCache)return collectionCache;
 const pokemon=[],item=[],machine=[],byKey=new Map(),byItem=new Map(),byMove=new Map();
 for(const p of dex){
  const rows=inOrder(events.filter(e=>e.pokemon.includes(p.id)));
  const r={key:'p:'+p.id,id:p.id,name:p.name,kind:'pokemon',path:'pokemon/'+p.id,rows,p};
  pokemon.push(r);
 }
 for(const [code,id] of Object.entries(machines)){
  const m=skills[id-1],name=m.name;
  const rows=inOrder(itemRefs(name).filter(e=>e.machine&&e.machine!=='定点教学'));
  const r={key:'m:'+code,id,kind:'machine',path:'move/'+id,code,name,rows,m};
  machine.push(r);byMove.set(id,r);byItem.set(name,r);
 }
 for(const n of visibleItems){
  const rows=itemRefs(n).filter(e=>!e.machine);
  if(!rows.length)continue;
  const name=collectionItemName(n),id=items.indexOf(n);
  if(!byItem.has(name)){
   const r={key:'i:'+name,id,kind:'item',path:'item/'+id,name,rows:[]};
   byItem.set(name,r);item.push(r);
  }
  const r=byItem.get(name);
  r.rows=inOrder([...r.rows,...rows]);
  r.id=items.indexOf(r.rows[0].items.find(v=>collectionItemName(v)===name));
  r.path='item/'+r.id;
 }
 const all=[...pokemon,...item,...machine];
 for(const r of all){
  byKey.set(r.key,r);
  r.rom=r.kind!=='item'||r.rows.some(e=>primaryRecord(e));
  r.reg=r.p?(r.id<=151?'kanto':r.id<=251?'johto':r.id<=386?'hoenn':'sinnoh'):'';
  r.match=norm([r.name,r.code,r.m?.alias,r.m?.en,r.m?.type,r.p?.alias,r.p?.en,...(r.p?.types||[]),...(r.p?.abilities||[])].filter(Boolean).join(' '));
 }
 collectionCache={all,pokemon,item,machine,byKey,byMove,byItem};return collectionCache;
}
function collectionRecord(kind,id){
 const index=collectionIndex();
 if(kind==='pokemon')return index.byKey.get('p:'+id);
 if(kind==='move')return index.byMove.get(+id);
 if(kind==='item'&&items[id])return index.byItem.get(collectionItemName(items[id]));
}
const collectionHas=r=>collectionOwned.has(r.key);
const collectionCount=rows=>rows.reduce((n,r)=>n+Number(collectionHas(r)),0);
const collectionLabel=r=>r.kind==='pokemon'?'已拥有':'已获得';
function collectionButton(r){
 const done=collectionHas(r);
 return `${ic(done?'circle-check':'circle',17)} ${done?collectionLabel(r):'标记'+collectionLabel(r)}${r.code?' · '+r.code:''}`;
}
function collectionToggle(kind,id){
 const r=collectionRecord(kind,id);
 if(!r)return '';
 // 教学专属记录不应被误认为获得了同名技能机。
 if(kind==='item'&&r.code&&!r.rows.length)return '';
 return `<span class="collectToggle"><button data-collect-toggle="${esc(r.key)}" aria-pressed="${collectionHas(r)}">${collectionButton(r)}</button>${watchButton(r)}<a href="#collection">收集进度 ${ic('chevron-right',14)}</a><small role="status">${collectionUi.saved?'':'未能保存到浏览器'}</small></span>`;
}
function collectionLink(){
 return `<a class="link collectionLink" href="#collection">${ball(16)} 收集进度 · ${collectionCount(collectionIndex().pokemon)} / ${dex.length} ${ic('chevron-right',15)}</a>`;
}
function collectionSave(){
 try{localStorage.setItem(collectionKey,JSON.stringify([...collectionOwned]));collectionUi.saved=true}
 catch{collectionUi.saved=false}
}
function collectionMark(r,checked){
 if(!r)return;
 if(checked)collectionOwned.add(r.key);else collectionOwned.delete(r.key);
 collectionSave();collectionRefresh(true);
}
function collectionOrigin(r,no=0,placeQuery=''){
 const exact=placeQuery&&r.rows.find(e=>(!no||e.before&&e.before<=no)&&norm(e.place).includes(placeQuery));
 const e=exact||r.rows[0];
 if(exact)return {e,before:e.before||0,origin:r.p?.id};
 if(!r.p)return {e,before:e?.before||0};
 // 优先可重复的普通路线与进化。阶段较早、仅有问答可选时明确提示。
 const path=buildMainRoute(r.id,no);
 if(path){
  return {e:path.e,before:path.before,origin:path.origin,evolved:!!path.steps.length};
 }
 return {e,before:e?.before||0,origin:r.id};
}
function collectionKinds(r,f){
 if(f==='all')return true;
 if(f==='legend')return collectionLegend.has(r.id);
 if(f==='myth')return collectionMyth.has(r.id);
 if(f==='evo')return evolutions.some(ev=>ev.method.includes(r.name));
 if(f==='pickup')return r.rows.some(e=>e.ground!=null);
 if(f==='held')return r.rows.some(e=>e.held);
 if(f==='game')return r.rom;
 if(f==='TM'||f==='HM')return r.code?.startsWith(f);
 return r.reg===f;
}
const collectionCategories={
 pokemon:[['all','全部'],['legend','神兽'],['myth','幻兽'],['kanto','关都'],['johto','城都'],['hoenn','丰缘'],['sinnoh','神奥']],
 item:[['all','全部'],['evo','进化道具'],['pickup','地图拾取'],['held','野生携带'],['game','原文件有记录']],
 machine:[['all','全部'],['TM','TM 技能机'],['HM','HM 秘传机']]
};
function collectionMilestones(){
 const {pokemon,item,machine}=collectionIndex();
 const goals=[];
 const add=(title,kind,filter,arr,goal,unit)=>{
  const list=arr.filter(r=>collectionKinds(r,filter));
  goals.push({title,kind,filter,current:collectionCount(list),goal:goal||list.length,unit});
 };
 add('初遇伙伴','pokemon','all',pokemon,1,'种');
 add('小队成形','pokemon','all',pokemon,6,'种');
 add('图鉴破百','pokemon','all',pokemon,100,'种');
 for(const [filter,label] of collectionCategories.pokemon.slice(3))add(label+'图鉴','pokemon',filter,pokemon,0,'种');
 add('神兽集齐','pokemon','legend',pokemon,0,'种');
 add('幻兽集齐','pokemon','myth',pokemon,0,'种');
 add('全国图鉴','pokemon','all',pokemon,0,'种');
 add('道具收藏家','item','all',item,50,'项');
 add('进化准备','item','evo',item,0,'项');
 add('秘传齐备','machine','HM',machine,0,'台');
 add('技能机大师','machine','TM',machine,0,'台');
 goals.push({title:'踏遍地图',kind:'explore',current:places.filter(p=>travel.seen[p.id]).length,goal:places.length,unit:'处'});
 return goals.concat(huntGoals());
}
const collectionMeter=(n,max,label)=>`<progress aria-label="${label}" value="${Math.min(n,max)}" max="${max}"></progress>`;
function collectionGoals(){
 const goals=collectionMilestones(),done=goals.filter(g=>g.current>=g.goal).length;
 const next=goals.filter(g=>g.current<g.goal).sort((a,b)=>(a.goal-a.current)-(b.goal-b.current))[0];
 $('#collectTally').innerHTML=`${ic('star',17)} 收集成就 <b>${done}/${goals.length}</b> ${ic('chevron-down',14)}`;
 $('#collectNext').textContent=next?`${next.title} · 还差 ${next.goal-next.current} ${next.unit}`:'已完成全部里程碑';
 $('#collectMedals').innerHTML=goals.map((g,i)=>{
  const ok=g.current>=g.goal;
  return `<button data-collect-goal="${i}" class="${ok?'achieved':''}" title="查看相关条目">${ic(ok?'circle-check':'star',16)}<span><b>${g.title}</b><small>${ok?'已达成':g.current+' / '+g.goal+' '+g.unit}</small>${collectionMeter(g.current,g.goal,g.title)}</span></button>`;
 }).join('');
}
// 此处只读地点清单。普通的“已处理”不会自动写入收集，问答和多选一必须有明确选择。
function collectionCandidates(){
 const result=new Map();
 for(const [taskKey,mark] of Object.entries(travel.marks)){
  const t=fieldIndex.get(taskKey);if(!t)continue;
  let r;
  if(t.options&&Number.isInteger(mark)&&t.options.includes(mark))r=collectionRecord('pokemon',mark);
  else if(!t.options&&t.mon&&['catch','event'].includes(t.group))r=collectionRecord('pokemon',t.mon);
  else if(t.item&&t.rows.some(e=>e.machine!=='定点教学'))r=collectionRecord('item',items.indexOf(t.item));
  if(!r||collectionHas(r)||result.has(r.key))continue;
  result.set(r.key,{r,source:t.p.name+' · '+(t.options?'已选结果':fieldGroups[t.group][0])});
 }
 return result;
}
function collectionImport(){
 const list=collectionCandidates(),pending=collectionUi.importing;
 for(const key of pending)if(!list.has(key))pending.delete(key);
 const visited=places.filter(p=>travel.seen[p.id]).length;
 $('#collectExploreCount').textContent=`探索 ${visited}/${places.length} 处`;
 $('#collectImportCount').textContent=list.size?`从清单导入 · ${list.size} 项待确认`:'从探索清单导入';
 $('#collectCandidates').innerHTML=list.size?`<p>请只勾选实际获得的精灵或道具。导入只新增收集记录，不改动地点清单。</p>
 <div class="collectChoices">${[...list].map(([key,{r,source}])=>`<label><input type="checkbox" data-collect-import="${esc(key)}" ${pending.has(key)?'checked':''}><span>${r.code?r.code+' ':''}${esc(r.name)}<small>${esc(source)}</small></span></label>`).join('')}</div>
 <button id="collectConfirm" ${pending.size?'':'disabled'}>导入所选 ${pending.size} 项</button>`:'<p>暂无可导入的新项目。先在地点清单中记录捕捉、已选精灵或取得的道具，再回到这里确认。</p>';
}
function collectionMatch(r,q,no){
 if(!q)return true;
 if(/^\d+$/.test(q)&&r.p)return +q===r.id;
 if(/^(?:tm|hm)\d{2}$/.test(q))return norm(r.code)===q;
 if(r.match.includes(q)||r.p&&matchDex(r.p,q)||r.m&&matchMove(r.m,q))return true;
 return r.rows.some(e=>(!no||e.before&&e.before<=no)&&norm(e.place).includes(roadKey(q)));
}
function collectionRow(r,where){
 const {e,before,evolved,origin}=where,owned=collectionHas(r);
 const stage=before?stageOf(before).name+'前'+(evolved||!e.documented?' · 推定':''):'时点待核';
 const via=[e?.method==='问答'?'一次问答':'',evolved?dex[origin-1].name+'进化':''].filter(Boolean).join(' · ');
 const place=e&&byPlace[e.place];
 const target=place?'place/'+place.id+(r.p&&origin?'/'+origin:''):r.path;
 const line=e?[e.place,via,stage].filter(Boolean).join(' · '):'获取方式待核';
 const suffix=r.p?(collectionLegend.has(r.id)?'神兽':collectionMyth.has(r.id)?'幻兽':''):'';
 return `<article class="card collectRow" data-owned="${owned}">
 <label class="collectCheck"><input type="checkbox" data-collect-check="${esc(r.key)}" aria-label="${collectionLabel(r)} · ${r.code||''} ${esc(r.name)}" ${owned?'checked':''}></label>
 <button class="collectTarget" data-detail="${r.path}" aria-label="查看${esc(r.name)}详情">
 ${r.p?sprite(r.id,54):`<span class="collectIcon">${bagIcon(r.code||r.name,32)}</span>`}
 <span><b>${esc(r.name)}</b>${r.p?'<small>#'+pad(r.id)+'</small>':''}${r.code?'<small>'+r.code+'</small>':''}${suffix?'<em>'+suffix+'</em>':''}</span>${ic('chevron-right',14)}</button>
 <button class="collectWhere" data-detail="${target}" aria-label="${esc(r.name)} · ${esc(line)}">${ic(place?'map-pin':'circle-help',13)} ${esc(line)}</button></article>`;
}
function collectionRenderList(){
 const {group,filter,status,q,limit}=collectionUi;
 const no=limit==='travel'?fieldStage().no:+limit||0;
 const key=queryKey(norm(q)),rows=collectionIndex()[group];
 const list=[];
 for(const r of rows){
  if(!collectionKinds(r,filter)||!collectionMatch(r,key,no))continue;
  const where=collectionOrigin(r,no,key&&!/^\d+$/.test(key)&&!r.match.includes(key)?roadKey(key):'');
  if(limit==='unknown'?where.before:no&&(!where.before||where.before>no))continue;
  if(status==='owned'&&!collectionHas(r)||status==='missing'&&collectionHas(r))continue;
  list.push({r,where});
 }
 $('#collectResultCount').textContent='共 '+list.length+' 项';
 $('#collectRows').innerHTML=list.length?list.map(({r,where})=>collectionRow(r,where)).join(''):`<div class="empty">没有符合这些条件的条目。<button class="link" data-collect-reset>清除筛选</button></div>`;
}
function collectionRefresh(markOnly=false){
 if(!$('#collectionPage')&&!$('.collectionLink')&&!$('[data-collect-toggle]'))return;
 const index=collectionIndex();
 for(const b of $$('[data-collect-toggle]')){
  const r=index.byKey.get(b.dataset.collectToggle);
  if(!r)continue;
  b.setAttribute('aria-pressed',collectionHas(r));b.innerHTML=collectionButton(r);
  $('small',b.parentElement).textContent=collectionUi.saved?'':'未能保存到浏览器';
 }
 for(const link of $$('.collectionLink'))link.outerHTML=collectionLink();
 if(!$('#collectionPage'))return;
 for(const b of $$('[data-collect-tab]')){
  const group=b.dataset.collectTab,arr=index[group],n=collectionCount(arr);
  b.setAttribute('aria-pressed',collectionUi.group===group);
  b.innerHTML=`<span>${group==='pokemon'?ball(17):ic(group==='item'?'backpack':'zap',17)} ${collectionGroup[group]}</span><strong>${n}<small> / ${arr.length}</small></strong>${collectionMeter(n,arr.length,collectionGroup[group])}`;
 }
 $('#collectWarning').textContent=collectionUi.saved?'':'当前浏览器无法保存，刷新后新记录可能丢失。';
 collectionGoals();collectionImport();refreshHunt();
 const follow=$('#collectLimit option[value="travel"]');
 follow.textContent='跟随探索 · '+fieldStage().name+'前';
 if(markOnly===true&&collectionUi.status==='all'){
  for(const input of $$('[data-collect-check]')){
   const done=collectionOwned.has(input.dataset.collectCheck);
   if(input.checked!==done)input.checked=done;
   const row=input.closest('.collectRow');
   if(row.dataset.owned!==String(done))row.dataset.owned=done;
  }
 }else collectionRenderList();
}
function collectionSwitch(group,filter='all',status='all',reset=false){
 const previous=collectionUi.group;
 collectionUi.group=group;collectionUi.filter=filter;collectionUi.status=status;
 if(reset||previous!==group)collectionUi.q='';
 if(reset)collectionUi.limit=runState.wiki?'':'travel';
 $('#collectQ').value=collectionUi.q;
 $('#collectQ').placeholder=group==='pokemon'?'搜索精灵、编号、特性或地点':group==='item'?'搜索道具名称或地点':'搜索 TM、HM、招式或地点';
 $('#collectQ').setAttribute('aria-label',$('#collectQ').placeholder);
 $('#collectStatus').value=status;
 $('#collectLimit').value=collectionUi.limit;
 $('#collectTypes').innerHTML=collectionCategories[group].map(([key,label])=>`<button data-collect-type="${key}" aria-pressed="${filter===key}">${label}</button>`).join('');
 $('#collectNotes').innerHTML=group==='pokemon'?'神兽和幻兽按 '+csv('pokemon_species','全国图鉴分类')+' 区分。地区按首次登场世代划分。战前含可能的培养路线，所需等级和前置条件请点开核对。':group==='item'?'统计本站有来源的非教学道具记录，含少量整组道具。不同写法的 PP 提升剂计为一项。':'按游戏编号收录 92 台 TM 和 8 台 HM。教学不计作获得机器，未确认取得方式的机器也可手动记录。';
 collectionRefresh();
}
function drawCollection(){
 journalView.all=runState.wiki;
 if(location.hash==='#collection/targets')journalView.tab='pinned';
 collectionUi.limit=runState.wiki?'':'travel';
 main.innerHTML=`<div id="collectionPage">
 <div class="collectTabs">${Object.keys(collectionGroup).map(k=>`<button class="card" data-collect-tab="${k}"></button>`).join('')}</div>
 <section class="card" id="hunt"></section>
 <section class="card collectLedger">
  <details id="collectGoals"><summary><span id="collectTally"></span><small id="collectNext"></small></summary>
  <div class="sub">以下成就由本站设定。点选目标可查看未收集的条目，不代表游戏奖励或单周目一定能集齐。</div>
  <div id="collectMedals"></div></details>
  <div class="collectExplore"><a href="#explore" class="link">${ic('book-marked',16)} <span id="collectExploreCount"></span></a>
   <button id="collectImportOpen" aria-expanded="false" aria-controls="collectImportBox"><span id="collectImportCount"></span>${ic('chevron-down',14)}</button></div>
  <div id="collectImportBox" hidden><div class="sub">地点清单的「已处理」与这里的「已拥有」独立记录。未指明结果的多选一事件和定点教学不参与导入。</div><div id="collectImportStatus" role="status"></div><div id="collectCandidates"></div></div>
 </section>
 <section class="card collectTools">
  <div id="collectTypes"></div>
  <div class="controls">${searchBox('collectQ','搜索收集条目')}
   <select id="collectStatus" aria-label="收集状态"><option value="all">全部状态</option><option value="missing">未获得</option><option value="owned">已获得</option></select>
   <select id="collectLimit" aria-label="按阶段筛选"><option value="">不限进度</option><option value="travel">跟随探索进度</option>${journeys.map((title,i)=>`<optgroup label="${title}">${stageList(i).map(s=>`<option value="${s.no}">${s.name}前 · ${s.label}</option>`).join('')}</optgroup>`).join('')}<option value="unknown">进度待核</option></select>
   <span id="collectResultCount" aria-live="polite"></span></div>
  <details class="sub"><summary>本机保存 · 收集与进度说明</summary><p>记录只在当前浏览器中保存，清除站点数据会丢失。不会读写游戏存档。勾选表示曾经获得，消耗或进化后可保留记录。</p>
  <p>${gameMark()}　<span id="collectNotes"></span> 选择名称看详情，选择地点查来源。「推定」仅供安排路线。</p></details>
  <div id="collectWarning" role="status"></div>
 </section>
 <div id="collectRows"></div></div>`;
 const ui=collectionUi;
 $('#collectQ').oninput=e=>{ui.q=e.target.value;collectionRenderList()};
 $('#collectStatus').onchange=e=>{ui.status=e.target.value;collectionRenderList()};
 $('#collectLimit').onchange=e=>{ui.limit=e.target.value;collectionRenderList()};
 $('#collectionPage').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.collectTab)return collectionSwitch(d.collectTab,'all',ui.status);
  if(d.collectType)return collectionSwitch(ui.group,d.collectType,ui.status);
  if(d.collectReset!==undefined)return collectionSwitch(ui.group,'all','all',true);
  if(d.collectGoal!==undefined){
   const g=collectionMilestones()[+d.collectGoal];
   if(g.kind==='hunt'){journalView.all=true;journalView.showDone=g.current>=g.goal;openHunt(g.filter);return}
   if(g.kind==='explore'){location.hash='#explore';return}
   $('#collectGoals').open=false;
   collectionSwitch(g.kind,g.filter,g.current>=g.goal?'owned':'missing',true);
   $('#collectionPage').scrollIntoView({block:'start'});return;
  }
  if(b.id==='collectImportOpen'){
   const box=$('#collectImportBox');box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden);
   if(!box.hidden){$('#collectImportStatus').textContent='';collectionImport()}
  }
  if(b.id==='collectConfirm'){
   const candidates=collectionCandidates(),start=collectionOwned.size;
   for(const key of ui.importing)if(candidates.has(key))collectionOwned.add(key);
   ui.importing.clear();collectionSave();collectionRefresh();
   $('#collectImportStatus').textContent='本次新增 '+(collectionOwned.size-start)+' 项。地点清单保持不变。';
  }
 };
 $('#collectionPage').onchange=e=>{
  const d=e.target.dataset;
  if(d.collectCheck){
   collectionMark(collectionIndex().byKey.get(d.collectCheck),e.target.checked);
   $$('[data-collect-check]').find(el=>el.dataset.collectCheck===d.collectCheck)?.focus({preventScroll:true});
  }else if(d.collectImport){
   if(e.target.checked)ui.importing.add(d.collectImport);else ui.importing.delete(d.collectImport);
   $('#collectConfirm').disabled=!ui.importing.size;
   $('#collectConfirm').textContent='导入所选 '+ui.importing.size+' 项';
  }
 };
 collectionSwitch(ui.group,ui.filter,ui.status);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-collect-toggle]');if(!b)return;
 const r=collectionIndex().byKey.get(b.dataset.collectToggle);
 if(r)collectionMark(r,!collectionHas(r));
});
window.addEventListener('storage',e=>{
 if(e.key===collectionKey||e.key===null){collectionOwned=collectionLoad();collectionRefresh()}
});
