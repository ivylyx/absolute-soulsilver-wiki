'use strict';
const journeys=['一周目','二周目','后续强敌'];
const stageBook=stageDefs.map(([town,name,label,battle,episodes,extra,path,tip,picks],i)=>({
  no:i+1,part:i<9?0:i<20?1:2,town,name,label,battle,episodes,extra,path,tip,picks
}));
// 烟墨馆的对手最高 34 级，雪笠怪本身已有降雪。
stageBook[4].picks=stageBook[4].picks.map(p=>p[0]===460?[459,'换掉雨天','雪笠怪上场就有降雪。暴雪王要 40 级才进化，限级时保留雪笠怪，注意冰雹也会消耗搭档的体力。']:p);
const stageList=n=>stageBook.filter(s=>s.part===n);
const stageOf=n=>stageBook[n-1];
const stageProgress={current:0,tab:'plan',scope:'all',q:'',filter:'',completed:read('ss-cleared',[])};
const stageLink=(no,title)=>`<a href="#stages/${no}" class="link">${title||stageOf(no).name+'战前'} ${ic('arrow-right',14)}</a>`;
function progressTag(e){
 if(e.before===undefined)return '';
 if(!e.before)return '<span class="phaseHint">进度待核</span>';
 const s=stageOf(e.before);
 return `<a class="phaseHint" href="#stages/${e.before}" title="打开战前准备">${s.name}战前 · ${e.documented?'流程记录':'路线推定'}</a>`;
}
const stageMatchesBattle=(s,b)=>[s.battle,...(stagePartners[s.no]||[])].includes(b.id);
const stageIndexForBattle=b=>stageBook.find(s=>stageMatchesBattle(s,b));
const stagePartners={1:[8,9,10,11,12],2:[13],3:[14],6:[15,16],...extraStages,9:[17,...extraStages[9]]};
function byCheckpoint(no){
 const list=events.filter(e=>e.before>0&&e.before<=no&&primaryRecord(e)&&!e.detached).sort((a,b)=>b.before-a.before||Number(b.documented||false)-Number(a.documented||false));
 const entries=(rows,field)=>{
  const out=new Map();
  for(const row of rows)for(const v of row[field]){
   if(!out.has(v))out.set(v,[]);
   out.get(v).push(row);
  }
  return out;
 };
 const mons=entries(list,'pokemon'),gear=entries(list.filter(e=>!e.machine),'items');
 const machines=entries(list.filter(e=>e.machine&&e.machine!=='定点教学'),'items');
 const tutor=entries(list.filter(e=>e.machine==='定点教学'),'items');
 // 最早可得与当前最方便的拿法分开。后来的直接捕捉不能覆盖更早的进化路线。
 const gearById=new Map([...gear.keys()].map(name=>[itemIconIds.get(norm(name)),name]));
 const paths=directPaths(mons,false);
 const earliest=withEvolution(paths,gear,gearById);
 const regular=withEvolution(directPaths(mons,true),gear,gearById);
 for(const [id,path] of earliest)if(!paths.has(id))paths.set(id,path);
 return {no,mons,gear,machines,tutor,paths,earliest,regular};
}
function specialMon(e){
 return stageChoiceFor.has(e)||e.method==='定点'||!!e.shiny;
}
function directPaths(mons,regularOnly){
 const paths=new Map();
 for(const [id,all] of mons){
  const records=regularOnly?all.filter(e=>!specialMon(e)):all;
  if(!records.length)continue;
  const first=records[records.length-1].before;
  const source=records.find(e=>e.before===first&&!e.choice)||records.find(e=>e.before===first);
  paths.set(id,{origin:id,chain:[],first,source});
 }
 return paths;
}
function withEvolution(paths,gear,gearById){
 const earliest=new Map(paths);
 // 1.0 进化表按条件编号取参数。每一段进化都要等前置精灵与所需物品齐全。
 for(let i=0;i<3;i++)for(const e of evolutions){
  const base=earliest.get(e.from),method=e.methodId;
  if(!base||earliest.get(e.to)?.first<=base.first)continue;
  let first=base.first,item;
  if([7,16,17,18,19,14].includes(method)){
   item=method===14?'精灵球':gearById.get(e.param);
   if(!gear.has(item))continue;
   first=Math.max(first,Math.min(...gear.get(item).map(r=>r.before)));
  }else if(method===20){
   if(!learnset[e.from]?.some(([,id])=>id===e.param))continue;
  }else if(method===21){
   const partner=earliest.get(e.param);
   if(!partner)continue;
   first=Math.max(first,partner.first);
  }else if(![1,2,3,4,8,9,10,11,12,13,22,23].includes(method))continue;
  if(earliest.get(e.to)?.first<=first)continue;
  earliest.set(e.to,{origin:base.origin,chain:[...base.chain,{...e,item}],first,source:base.source});
 }
 return earliest;
}
function firstMonRoute(path){
 const {first,source,origin,chain}=path;
 const group=stageChoiceFor.get(source);
 const why=group?group.title+'限选':source.place+' · '+(source.how||source.method);
 const steps=chain.length?' · '+dex[origin-1].name+' → '+chain.map(e=>dex[e.to-1].name).join(' → ')+'（进化推算）':'';
 return `第 ${first} 段 · ${stageOf(first).name}战前 · ${why}${source.documented?'':'（路线推定）'}${steps}`;
}
function routeText(chain){
 return chain.map(e=>`<span class="evoStep">${ic('arrow-right',13)} ${e.method} · ${dex[e.to-1].name} ${gameMark()}</span>`).join('');
}
function routeNotes(e,id){
 return [e.choice,e.gate,slotInfo(e,id),e.note==='一般遭遇'?'':e.note].filter(Boolean).map(esc).join(' · ')||'一般遭遇';
}
function stageCitations(e,item){
 const meta=zoneRef(e);
 const extra=e.support?' '+ref({...e,url:e.support}):'';
 const route=e.routeURL||(e.slots&&e.before?story[stageOf(e.before).episodes.slice(-1)[0]-1].url:null);
 return (e.clue?'<small>攻略线索 · 待核</small> ':'')+ref(e)+(meta?' <small>'+meta+'</small>':'')+extra+(route?' '+external(route,e.routeURL?'进度依据':'流程参考'):'');

}
function pathBadge(e){
 return `<span class="markStage">${!e.before?'暂不计入':e.before===stageProgress.current?'本段':stageOf(e.before).name+'前'}${e.before&&!e.documented?' · 路线推定':''}</span>`;
}
function routeCard(id,strategy,why,resources){
 const p=dex[id-1],path=resources.paths.get(id);
 if(!path)return '';
 const origins=resources.mons.get(path.origin);
 const named=origins.filter(e=>why.includes(e.place));
 const e=named.find(r=>r.slots&&r.kind==='野生'&&r.how==='步行')||origins.find(r=>r.documented&&!r.choice&&r.method!=='问答')||origins.find(r=>r.slots&&r.kind==='野生'&&r.how==='步行')||origins.find(r=>!r.choice&&!r.gate)||origins.find(r=>r.documented&&r.method!=='问答')||origins.find(r=>r.method!=='问答'&&r.kind!=='广播')||origins[0];
 const others=origins.filter(r=>r!==e).sort((a,b)=>Number(b.place===e.place)-Number(a.place===e.place));
 const more=others.length?`<details class="fold moreRoutes"><summary>其他时段与获取途径 · ${others.length} 条</summary>
 ${recordsFold(others,row=>`<div class="altRoute">${locLink(row.place)} · ${routeNotes(row,path.origin)} ${stageCitations(row)}</div>`,3)}</details>`:'';
 return `<article class="counter">
 <button class="counterPic" data-detail="pokemon/${id}">${sprite(id,78)}<b>${p.name}</b></button>
 <div><h3>${strategy}</h3><p>${why}</p>${counterMoves(id,resources)}
 <div class="obtainPath">${locLink(e.place)} · ${path.chain.length?`<button class="link" data-detail="pokemon/${path.origin}">${dex[path.origin-1].name}</button> · `:''}${routeNotes(e,path.origin)} ${stageCitations(e)}
 ${routeText(path.chain)}${path.chain.filter(s=>s.item).map(s=>`<span class="evoStep">${itemLink(s.item)}　${locLink(resources.gear.get(s.item).find(e=>!e.held)?.place||resources.gear.get(s.item)[0].place)}</span>`).join('')}${more}</div></div></article>`;
}
function stageAdvice(s,r){
 const current=stageFoe(s).id,options=tacticPlans[current].options;
 const shown=new Set(options.slice(0,2).map(([k])=>tacticRoutes[k].id));
 const picks=s.picks.filter(([id])=>r.paths.has(id));
 const more=picks.filter(([id])=>!shown.has(id)),repeat=picks.filter(([id])=>shown.has(id));
 const count=chosenTactics(options).length+(tacticStyle==='standard'?more.length:0);
 return {current,more,repeat,count};
}
function planPane(s,resources){
 const {current,more,repeat}=stageAdvice(s,resources);
 const panel=tacticalPanel(battles[current],'stage');
 const cards=picks=>picks.map(pick=>routeCard(...pick,resources)).join('');
 return `${panel}<div class="planHint">${ic('info',16)}<span>${current!==s.battle?'以下补充队员针对本阶段的'+battles[s.battle].name+'。':'点开精灵可查战前技能机。'}初始招式可能需要回忆。</span></div>
 ${cards(more)}
 ${repeat.length?`<details class="fold extendedCrew"><summary>其他招式和获取地点 · ${repeat.map(([id])=>dex[id-1].name).join('、')}</summary>${cards(repeat)}</details>`:''}
`;
}
function resourceRow(name,rows,tab,prior=''){
 const mon=tab==='mons'?dex[name-1]:null;
 const skill=!mon&&tab!=='gear'&&skills.find(m=>m.name===name||m.alias===name||battleMoveIds[name]===m.id);
 const detailTarget=mon?'pokemon/'+name:skill&&!['报复'].includes(name)?'move/'+skill.id:'item/'+items.indexOf(name);
 const label=mon?mon.name:name;
 const tutor=tab==='tutor'||rows.every(e=>e.machine==='定点教学');
 const visual=mon?(rows.every(e=>e.shiny)?shinyImage(name,55):sprite(name,55)):bagIcon(name,32,tutor);
 return `<article class="resourceRow">
 <button class="resTitle" data-detail="${detailTarget}">${visual}<span><b>${label}</b><small>${mon?mon.types.join(' / '):tutor?'定点教学':machineTitle(name)||howFound(rows[0])}</small></span></button>
 <div>${prior?`<div class="priorRoute">${prior}</div>`:''}${recordsFold(rows,e=>`<div class="resSite"><div>${locLink(e.place)} ${mon?`<small>${e.method}</small>`:''} ${pathBadge(e)}</div>
 <p>${shinyBadge(e)} ${routeNotes(e,name)}　${stageCitations(e,name)}</p></div>`,2)}</div></article>`;
}
function evolutionEntry(id,path,r){
 const e=path.source;
 return `<article class="resourceRow">
 <button class="resTitle" data-detail="pokemon/${id}">${sprite(id,55)}<span><b>${dex[id-1].name}</b><small>培养路线</small></span></button>
 <div class="resSite">${specialMon(e)?'<strong>特殊获取 · </strong>':''}${pLink(path.origin)} ${locLink(e.place)} ${e.choice||e.how||e.method} ${stageCitations(e)}
 ${routeText(path.chain)}${path.chain.filter(s=>s.item).map(s=>`<span class="evoStep">${itemLink(s.item)}　${locLink(r.gear.get(s.item).find(v=>v.before<=path.first).place)}</span>`).join('')}</div></article>`;
}
// 仅在搜索缺少直取结果的进化形态时，按阶段缓存已有来源的培养路线。
const laterEvolutions=new Map();
function laterEvolution(no,limit,matches){
 if(!evolutions.some(e=>matches(e.to)))return;
 for(let i=no+1;i<limit;i++){
  if(!laterEvolutions.has(i)){
   const paths=byCheckpoint(i).paths;
   laterEvolutions.set(i,[...paths].filter(([,p])=>p.chain.length));
  }
  const candidate=laterEvolutions.get(i).find(([id])=>matches(id));
  if(candidate)return {stage:stageOf(i),id:candidate[0],path:candidate[1]};
 }
}
function stageMethod(e,filter){
 if(filter==='常规')return !specialMon(e);
 if(filter==='特殊')return specialMon(e);
 return matchesMonMethod(e,filter);
}
function resourceHint(s,r,key){
 const {tab,filter,scope}=stageProgress;
 const fallback=scope==='new'?(tab==='mons'?'当前范围没有首次可得的精灵。':'当前范围没有首次可得的项目。'):scope==='routes'?'本段没有匹配的获取途径。':'没有匹配当前条件的记录。';
 const action=(mode,label)=>`<button class="link" data-find-route="${mode}">${label} ${ic('arrow-right',14)}</button>`;
 const hint=(text,link='')=>`<div class="resHint">${text} ${link}</div>`;
 const reset=()=>hint(fallback,action('','查战前累计'));
 if(tab==='mons'&&key&&scope==='new'){
  const previous=[...r.earliest].filter(([id,path])=>path.first<s.no&&matchDex(dex[id-1],key));
  if(previous.length===1){
   const [id,first]=previous[0];
   const path=r.regular.get(id)?.first<s.no?r.regular.get(id):first;
   const direct=r.mons.has(id);
   return hint(`${pLink(id)}${specialMon(path.source)?'此前有特殊获取机会。':'此前已可获得。'}<br>${stageLink(path.first,firstMonRoute(path))}<br>`,action(direct?'':'培养路线',direct?'查战前累计':'查看培养路线'));
  }
 }
 if(tab==='mons'&&filter==='定点闪光'){
  const hits=shinyGroups.filter(g=>shinyMatch(g,key));
  const jump='<a class="link" href="#guide/shiny'+(hits.length===1?'/'+hits[0].id:'')+'">查全部定点闪光 →</a>';
  if(scope==='new'&&hits.some(g=>g.e.before>0&&g.e.before<s.no))return hint('此前阶段已有对应的闪光途径。',action(filter,'查战前累计'));
  return hint('当前范围没有匹配的定点闪光。',jump);
 }
 if(tab==='mons'&&scope==='new'&&filter&&filter!=='培养路线'){
  const earlier=events.some(e=>e.before>0&&e.before<s.no&&stageMethod(e,filter)&&
   (!key||isPlaceMatch(byPlace[e.place],key)||e.pokemon.some(id=>matchDex(dex[id-1],key)||norm(routeNotes(e,id)).includes(key))));
  if(earlier)return hint('本段没有新增的匹配记录。',action(filter,'查战前累计'));
 }
 if(!key)return scope!=='all'||filter?reset():empty();
 const mon=tab==='mons',field=mon?'pokemon':'items';
 const tested=new Map();
 const matches=id=>{
  if(!tested.has(id))tested.set(id,mon?matchDex(dex[id-1],key):machineMatches(id,key));
  return tested.get(id);
 };
 if((filter||scope!=='all')&&[...r[tab].keys()].some(matches))return reset();
 if(mon){
  const routes=[...r.paths].filter(([id,v])=>v.chain.length&&matches(id));
  if(routes.length){
   const [,path]=routes[0],steps=path.chain.map(v=>v.method+' → '+dex[v.to-1].name).join('，');
   return hint(`战前可以从${dex[path.origin-1].name}开始培养。${routes.length===1?steps+'。':''}`,action('培养路线','查看培养路线'));
  }
 }
 if(tab==='machines'&&[...r.tutor.keys()].some(matches))return hint('战前可通过定点教学学习。',action('定点教学','查看教学地点'));
 const isSource=e=>mon?e.pokemon.length:tab==='gear'?!e.machine:!!e.machine;
 const future=events.filter(e=>e.before>s.no&&isSource(e)&&e[field].some(matches)).sort((a,b)=>a.before-b.before||Number(!!b.documented)-Number(!!a.documented))[0];
 const later=mon&&laterEvolution(s.no,future?.before||stageBook.length+1,matches);
 if(later){
  const {stage:next,id,path}=later;
  const route=path.chain.map(e=>e.method+' → '+dex[e.to-1].name).join('，');
  return hint('当前阶段还没有获取记录。',`<details><summary>查看后续最早的培养路线</summary>
  ${stageLink(next.no,journeys[next.part]+' · '+next.label+' · '+next.name)}
  <div>${dex[path.origin-1].name} · ${route}</div>进入该阶段后，在「培养路线」中查找${dex[id-1].name}。</details>`);
 }
 if(future){
  const next=stageOf(future.before);
  const entry=future[field].find(matches);
  const name=mon?dex[entry-1].name:entry;
  return hint('当前阶段还没有直接获取记录。',`<details><summary>查看后续最早收录阶段</summary>${esc(name)} · ${stageLink(next.no,journeys[next.part]+' · '+next.label+' · '+next.name)} ${future.documented?'':'（路线推定）'}</details>`);
 }
 if(scope!=='pending'&&events.some(e=>e.before===0&&isSource(e)&&e[field].some(matches)))return hint('已有取得线索，解锁进度还待核对。',action('pending','查看待核记录'));
 return filter||scope!=='all'?reset():empty('暂无匹配记录，试试其他名称或地点。');
}
// 限选单位是脚本中的一次机会。按成员和入口定位，避免把同一地图上的独立赠送合并。
// 例如 #840 的入口 4 另送泥泥鳅，#857 的三种蛋各有一个领取标记。
const stageChoices=[
 [840,13,'初始御三家','空木研究所 1 层 · Lv. 5'],
 [845,2,'草系御三家','选好初始伙伴后，去镇南民宅 1 层。Lv. 5 · 携带释陀果'],
 [225,2,'希塔的奖励','击败希塔后领取 · Lv. 5'],
 [916,23,'火系御三家','取得圆朱道馆徽章后领取。Lv. 5 · 携带奇秘果'],
 [907,23,'水系御三家','取得浅葱道馆徽章后领取。Lv. 5 · 携带谜芝果'],
 [943,3,'烟墨异色问答','东侧民宅的答案决定遇到哪只 Lv. 10 异色精灵。只有一次捕捉机会，先存档并备球。'],
 [939,1,'烟墨道馆搭档奖励','挑战前选搭档，战后领取对应的 Lv. 1 精灵。下表按搭档首发区分。']
].map(([script,entry,title,note])=>{
 const rows=events.filter(e=>e.script===script&&e.entry===entry&&e.choice&&e.pokemon.length);
 const ids=unique(rows.flatMap(e=>e.pokemon));
 if([845,916,907].includes(script))ids.sort((a,b)=>a-b);
 return {script,entry,title,note,rows,ids,quiz:script===943,partners:script===939};
});
const stageChoiceFor=new Map(stageChoices.flatMap(g=>g.rows.map(e=>[e,g])));
// #939 赠送分支对应的搭档编号。首发取训练家队伍，携带物取赠送记录。
const partnerRewards=new Map(stageChoices.find(g=>g.partners).rows.map(e=>{
 const id=e.pokemon[0],trainer=({104:130,132:124,172:84,83:125,113:126})[id];
 const lead=parties.find(t=>t[0]===trainer)[3][0][0];
 return [id,{lead,item:e.note.match(/携带([^\s]+)/)?.[1],trainer}];
}));
// 限选、定点与固定闪光保留各自的事件时间。它们及其进化形态都不占常规首获。
function stageMonList(mons,include){
 const ordinary=new Map(),special=new Map(),found=new Set();
 for(const [id,records] of mons){
  for(const e of records){
   const group=stageChoiceFor.get(e);
   if(!include(e,id,group))continue;
   if(group){found.add(group);continue}
   const dest=specialMon(e)?special:ordinary;
   if(!dest.has(id))dest.set(id,[]);
   dest.get(id).push(e);
  }
 }
 const groups=stageChoices.filter(g=>found.has(g)).sort((a,b)=>b.rows[0].before-a.rows[0].before);
 return {ordinary,special,groups};
}
function stageNewMons(r,no,match=()=>true){
 const list=stageMonList(r.mons,(e,id,g)=>e.before===no&&match(e,id,g));
 const repeats=new Map();
 for(const [id,records] of list.ordinary){
  if(r.regular.get(id).first===no)continue;
  repeats.set(id,records);
  list.ordinary.delete(id);
 }
 return {...list,repeats};
}
function stageQuizResult(id){
 return id?`<div class="quizPicked">${pLink(id)}<span>一组可用答案</span></div>${answerPreview(id)}`:'';
}
function stageQuizChoices(g,hits){
 const options=hits.length?hits:g.ids;
 const id=hits.length===1?hits[0]:0;
 return `<div class="stageQuiz">
 <select aria-label="按目标精灵查问答选项" data-stage-quiz>
 <option value="">${hits.length?'匹配 '+hits.length+' 种，选择目标':'选择目标精灵，查看答案'}</option>
 ${options.map(v=>`<option value="${v}" ${v===id?'selected':''}>#${pad(v)}　${dex[v-1].name}</option>`).join('')}</select>
 <a href="#guide/quiz">按答案查结果 ${ic('arrow-right',13)}</a></div>
 <div class="stageQuizAnswer" aria-live="polite">${stageQuizResult(id)}</div>`;
}
function stageChoiceCard(g,key){
 const first=g.rows[0],hits=key?g.ids.filter(id=>matchDex(dex[id-1],key)):[];
 const open=key||stageProgress.filter;
 const button=id=>`<button class="pickMon${hits.includes(id)?' pickHit':''}" data-detail="pokemon/${id}">${sprite(id,46)}<b>${dex[id-1].name}</b></button>`;
 let options;
 if(g.quiz)options=stageQuizChoices(g,hits);
 else if(g.partners)options=`<div class="partnerOptions">${g.ids.map(id=>{
  const {lead,item,trainer}=partnerRewards.get(id);
  return `<div><button class="link" data-detail="trainer/${trainer}">${dex[lead-1].name}</button>${ic('arrow-right',14)}${button(id)}<span>${itemIcon(item,20)}${item}</span></div>`;
 }).join('')}</div>`;
 else options=`<div class="pickOptions">${g.ids.map(button).join('')}</div>`;
 const citations=unique(g.rows.map(e=>e.support).filter(Boolean)).map(url=>ref({url,note:''})).join(' ');
 return `<details class="choiceGroup" data-choice-script="${g.script}" ${open?'open':''}>
 <summary><strong>${g.title}</strong><b>${g.ids.length} 选 1</b>${ic('chevron-down',16)}</summary>
 <div class="choiceBody"><div class="choiceNote">${locLink(first.place)} ${pathBadge(first)}　${g.note}</div>
 ${options}
 <div class="choiceRefs">${stageCitations({...first,support:''})} ${citations}</div></div></details>`;
}

function showResources(s,r){
 const {tab,scope,q,filter}=stageProgress,mon=tab==='mons',evo=mon&&filter==='培养路线',tutor=tab==='machines'&&filter==='定点教学';
 const key=norm(q),pending=scope==='pending';
 const rows=[];
 let groups=[],special=new Map(),otherRoutes=0;
 if(evo){
  for(const [id,possible] of r.paths){
   const path=r.regular.get(id)||possible;
   if(!path.chain.length||r.mons.get(id)?.some(e=>!specialMon(e)))continue;
   if(scope==='new'&&(path.first!==s.no||specialMon(path.source)))continue;
   const root=r.mons.get(path.origin);
   if(key&&!matchDex(dex[id-1],key)&&!matchDex(dex[path.origin-1],key)&&!root.some(e=>isPlaceMatch(byPlace[e.place],key)))continue;
   rows.push(()=>evolutionEntry(id,path,r));
  }
 }else{
  let all;
  if(pending){
   all=new Map();
   for(const e of events.filter(v=>v.before===0&&(tab==='machines'?v.machine&&(tutor?v.machine==='定点教学':v.machine!=='定点教学'):!v.machine))){
    for(const v of mon?e.pokemon:e.items){if(!all.has(v))all.set(v,[]);all.get(v).push(e)}
   }
  }else all=tutor?r.tutor:r[tab];
  const nameMatch=new Map();
  const named=key&&mon&&dex.find(p=>norm(p.name)===key||pad(p.id)===key);
  const match=(e,v,g)=>{
   if(scope==='routes'&&e.before!==s.no)return false;
   if(scope==='game'&&!primaryRecord(e))return false;
   if(scope==='documented'&&!e.documented)return false;
   if(filter&&!(mon?stageMethod(e,filter):filter===howFound(e)))return false;
   if(named)return v===named.id||!!(e.shiny&&shinyFor(v)?.family.includes(named.id));
   if(key&&mon&&e.shiny&&shinyMatch(shinyFor(v),key))return true;
   if(!key||isPlaceMatch(byPlace[e.place],key))return true;
   if(g&&norm(g.title+g.note+g.ids.length+'选1').includes(key))return true;
   if(!nameMatch.has(v))nameMatch.set(v,mon?matchDex(dex[v-1],key):machineMatches(v,key));
   return nameMatch.get(v)||norm(routeNotes(e,v)).includes(key);
  };
  if(mon){
   const list=scope==='new'?stageNewMons(r,s.no,match):stageMonList(all,match);
   groups=list.groups;
   special=list.special;
   otherRoutes=list.repeats?.size||0;
   for(const [v,sources] of list.ordinary){
    const path=r.regular.get(v),priorPath=r.earliest.get(v);
    let prior='';
    if(scope==='routes'&&path.first<s.no)prior=stageLink(path.first,'此前可得 · '+firstMonRoute(path));
    else if((scope==='new'||scope==='routes')&&priorPath.first<s.no){
     const from=stageChoiceFor.get(priorPath.source)?.title||priorPath.source.place+priorPath.source.method;
     prior=stageLink(priorPath.first,`第 ${priorPath.first} 段 · ${from}${priorPath.chain.length?'后进化':''}`);
    }
    rows.push(()=>resourceRow(v,sources,tab,prior));
   }
  }else for(const [v,list] of all){
   if(scope==='new'&&list.some(e=>e.before<s.no))continue;
   const sources=list.filter(e=>match(e,v));
   if(sources.length)rows.push(()=>resourceRow(v,sources,tutor?'tutor':tab));
  }
 }
 const count=rows.length+groups.length+special.size;
 $('#resCount').textContent=!mon?count+' 项':rows.length||!count?rows.length+' 种':special.size?'特殊 '+special.size+' 种':'限选 '+groups.length+' 组';
 const hint=pending?'解锁时间待核，未计入任何阶段。':
  evo?'按 1.0 进化表推算，不限等级。本段新增只看常规来源，战前累计也可查看需特殊获取的路线。':
  scope==='game'?'获取方式可查 1.0 游戏表或脚本。「路线推定」的前置条件仍需核对。':
  scope==='routes'?'本段开放的直接获取途径，含以前能拿到的精灵。点击「此前可得」可回看最早阶段。':
  scope==='new'&&mon?'常规新增只看第一次能拿到的精灵。此前能进化得到的也会排除（不限级推算）。':
  scope==='new'?'按首次取得阶段统计，同一道具或招式换地点不重复计算。':
  tutor?'教学与技能机分开统计。请先确认教学材料和适用的宝可梦。':'「路线推定」可能还需触发事件。每组限选只能选一只。';
 const moreRoutes=otherRoutes?`<button class="link stageMoreRoutes" data-stage-routes>查看本段全部途径（含 ${otherRoutes} 种此前可得）${ic('arrow-right',14)}</button>`:'';
 const thisStage=scope==='new'||scope==='routes';
 const specialIds=[...special.keys()];
 const fixed=special.size?`<details class="choiceGroup fixedGroup" ${key||filter||!rows.length?'open':''}>
 <summary><strong>定点与固定闪光</strong><b>${special.size} 种</b>${ic('chevron-down',16)}</summary>
 <div class="choiceBody">${specialIds.map(id=>resourceRow(id,special.get(id),tab)).join('')}</div></details>`:'';
 const specials=groups.length||special.size?`<section class="stageSpecial"><div class="choiceCount"><b>${thisStage?'本段':''}特殊获取</b><small>与常规分开统计</small></div>
 ${groups.map(g=>stageChoiceCard(g,key)).join('')}${fixed}</section>`:'';
 const heading=mon&&!evo&&rows.length?`<div class="choiceCount"><b>${scope==='new'?'常规新增':scope==='routes'?'本段常规途径':'常规获取'} · ${rows.length} 种</b></div>`:'';
 $('#resRows').innerHTML=`<p class="planHint">${ic('info',15)}<span>${mon&&!pending&&!evo?`<a href="#atlas/before/${s.no}" class="resMap">${ic('map',14)} 查看战前分布地图</a>　<a class="resMap" href="#guide/shiny">${ic('sparkles',14)} 全阶段定点闪光</a>　`:''}${hint}</span></p>`+
  specials+heading+moreRoutes+(count?'':resourceHint(s,r,key));
 const routes=$('[data-stage-routes]');
 if(routes)routes.onclick=()=>{stageProgress.scope='routes';renderStagePane()};
 const quizPicker=$('[data-stage-quiz]');
 if(quizPicker)quizPicker.onchange=()=>{$('.stageQuizAnswer').innerHTML=stageQuizResult(+quizPicker.value)};
 const route=$('[data-find-route]');
 if(route)route.onclick=()=>{
  const next=route.dataset.findRoute;
  stageProgress.filter=next==='pending'?'':next;
  stageProgress.scope=next==='pending'?'pending':'all';
  renderStagePane();
 };
 let next=0;
 const more=()=>{
  $('#moreRes')?.remove();
  const end=Math.min(next+30,rows.length);
  $('#resRows').insertAdjacentHTML('beforeend',rows.slice(next,end).map(fn=>fn()).join(''));
  next=end;
  if(next<rows.length){
   $('#resRows').insertAdjacentHTML('beforeend',`<button class="moreRes" id="moreRes">继续显示 · 已列 ${next} / ${rows.length}</button>`);
   $('#moreRes').onclick=more;
  }
 };
 more();
}
function renderStagePane(){
 const active=stageProgress,s=stageOf(active.current),r=active.resources;
 const fresh=stageNewMons(r,s.no);
 const total=fresh.ordinary.size?'新增 '+fresh.ordinary.size+' 种':fresh.special.size?'特殊 '+fresh.special.size+' 种':'新增 0 种';
 const choices=[['roster','阵容',stageFoe(s).team.length],['plan','对策',stageAdvice(s,r).count],['mons','可得精灵',total],['gear','道具',r.gear.size],['machines','技能机',r.machines.size]];
 const tab=active.tab,mon=tab==='mons',machine=tab==='machines';
 $('#stageTabs').innerHTML=choices.map(([k,n,c])=>`<button data-prep="${k}" aria-pressed="${tab===k}">${n}<b>${c}</b></button>`).join('');
 const panel=$('#stagePane');
 $('.stageRight').dataset.view=tab;
 if(tab==='plan')refreshPrepLocation();
 if(tab==='plan'){
  panel.innerHTML=planPane(s,r);
  return;
 }
 const opt=(arr,key)=>arr.map(([v,n])=>`<option value="${v}" ${key===v?'selected':''}>${n}</option>`).join('');
 const scopes=[['all','战前累计'],['new','本段新增']];
 if(mon&&active.filter!=='培养路线')scopes.splice(1,0,['routes','本段全部途径']);
 const scopeOptions=[...(mon?scopes.reverse():scopes),...(active.filter==='培养路线'?[]:[['game','原文件可查'],['documented','有流程记录'],['pending','进度待核']])];
 const methods=mon?[['','全部直接获取'],['常规','仅常规获取'],['特殊','仅特殊获取'],['野外','野外与捕虫'],['水域','水域与钓鱼'],['定点','定点'],['定点闪光','定点闪光'],['领取','领取与交换'],['问答','烟墨异色问答'],['培养路线','培养路线']]:tab==='gear'?[['','全部方式'],['剧情与商店','剧情与商店'],['地图拾取','地图拾取'],['野生携带','野生携带']]:[['','技能机与秘传机'],['技能机','技能机'],['秘传机','秘传机'],['定点教学','定点教学 · '+r.tutor.size]];
 panel.innerHTML=`<div class="resControls">${searchBox('resQ',mon?'搜精灵、地点或条件':machine?'搜招式、TM 编号或地点':'搜道具或地点')}<select id="scopeStage" aria-label="进度范围">${opt(scopeOptions,active.scope)}</select>
 <select id="methodStage" aria-label="资源类别">${opt(methods,active.filter)}</select><small id="resCount" aria-live="polite"></small></div><div id="resRows"></div>`;
 $('#resQ').value=active.q;$('#resQ').oninput=e=>{active.q=e.target.value;showResources(s,r)};
 $('#scopeStage').onchange=e=>{active.scope=e.target.value;showResources(s,r)};
 if($('#methodStage'))$('#methodStage').onchange=e=>{
  const wasEvolution=active.filter==='培养路线';active.filter=e.target.value;
  if(active.filter==='培养路线'&&['pending','documented','game','routes'].includes(active.scope))active.scope='all';
  if(wasEvolution||active.filter==='培养路线')renderStagePane();else showResources(s,r);
 };
 showResources(s,r);
}
function stageFace(s){
 const b=battles[s.battle];
 return b.coach?coachFace(b):sprite(b.team[0].id,52);
}
function extraScript(no){
 if(no===21)return `<details class="fold"><summary>可选剧情 · 26 号道路小屋的两场连战</summary>
 <p>带上新月之羽，在 20:00 至次日 03:59 进入 ${locLink('26号道路')} 的小屋。先是 6 只 Lv. 1 绿毛虫，接着是 6 只 Lv. 100 烈空坐。脚本中第二场胜负两条路径都通向 Lv. 66 ${pLink(491)}。留好精灵球。</p>
 <div class="chips">${rawLink(520,'首战 · 绿毛虫')} ${rawLink(522,'次战 · 烈空坐')} ${gameMark()}<small>脚本 #220 · 入口 2</small></div></details>`;
 if(no===23)return `<details class="fold"><summary>查看训练家之屋五场连战的队伍</summary>
 <p>首战壶壶会撒隐形岩。第二场留意先制之爪，第三场有多只火系，第四场的青铜钟会开双墙。最后才轮到竹兰。</p>
 <div class="chips">${[612,643,644,645,71].map((id,i)=>rawLink(id,'第 '+(i+1)+' 战 · '+(i===4?'竹兰':partiesById.get(id).team[0].name+'首发'))).join(' ')}</div>
 <p>${gameMark()}　脚本 #746。胜利后可回访 ${locLink('22号道路')}、${locLink('45号道路')} 和 ${locLink('常磐市')}。</p></details>`;
 return '';
}
// 阶段页与关键对战共用队伍、队位及计算器。支线不会改变本段可得资源的时间界限。
function stageFights(s){
 const others=stagePartners[s.no]||[];
 const ids=[9,20].includes(s.no)?[...others,s.battle]:[s.battle,...others];
 return unique(ids).map(id=>battles[id]);
}
function stageFoe(s,picked=stageProgress.fight){
 const rows=stageFights(s);
 // 小银在进联盟前。默认选中四天王的第一战。
 return rows.find(v=>v.id===picked)||rows[s.no===9?1:0];
}
function stageFightHash(s,b){
 return '#stages/'+s.no+(b.id===stageFoe(s,null).id?'':'/vs/'+b.id);
}
function stageFightPicker(s,b){
 const list=stageFights(s);
 if(list.length===1)return '';
 if([9,20].includes(s.no)){
  return `<div class="leaguePick" role="group" aria-label="切换本阶段对手">${list.map((v,i)=>`<button data-fight="${v.id}" aria-pressed="${v===b}">${v.id===17?'':`<small>${s.no===9?i:i+1}</small>`}${v.name}</button>`).join('')}</div>`;
 }
 return `<label class="stageOpponent"><span>本段对手</span><select id="stageFight" aria-label="切换本阶段对手">${list.map(v=>`<option value="${v.id}" ${v===b?'selected':''}>${v.name} · ${v.badge}</option>`).join('')}</select></label>`;
}
function stageHeading(s,picked=stageProgress.fight){
 const b=stageFoe(s,picked),lv=b.team.map(m=>m.lv),low=Math.min(...lv),high=Math.max(...lv);
 const levels='Lv. '+low+(high!==low?'–'+high:'');
 const done=stageProgress.completed.includes(s.no),next=stageOf(s.no+1);
 const compact=matchMedia('(max-width:680px)').matches;
 const championTip=s.no===9?'化石翼龙、暴飞龙和暴鲤龙都带气势披带。提前用隐形岩消耗后排，再配合冰、电系招式。':s.tip;
 const tip=b.id!==s.battle?b.advice:championTip;
 return `<article class="card checkpoint" data-stage-foe="${b.id}">
 <div class="checkpointTop"><div>
 <small>${s.label}　·　${locLink(s.town)}</small>
 <h2>${s.no===20?'四天王与渡':s.name}</h2>
 </div>
 <div class="stageActions"><button data-clear-stage="${s.no}" class="clearStage" aria-pressed="${done}">${ic('circle-check',17)}<span>${done?'已通过':'标记通过'}</span></button>
 ${next?`<a class="nextNow" href="#stages/${next.no}" aria-label="下一段 · ${next.name}">下一段 ${ic('arrow-right',14)}</a>`:''}</div>
 </div>
 ${stageFightPicker(s,b)}
 ${!runState.wiki?`<div class="foeBrief">${battleFocus(b)}<b>${b.name} · 先防什么</b><p>${pveBattle[b.id][0]}</p><p>${pveBattle[b.id][1]}</p><small>本站分析</small></div>`:''}
 <section class="stageRoster" aria-label="${b.name}的本场阵容">
 <div class="stageOpponentHead">${b.coach?coachFace(b):sprite(b.team[0].id,45)}<div><strong>${b.name===s.name?b.name+'的阵容':b.name}</strong><small>${b.team.length} 只 · ${levels}</small></div>${boardAllButton()}</div>
 ${battleBoard(b)}
 <div class="stageLineRefs">${gameMark()}<button class="link" data-detail="evidence/1">推算依据</button><button class="seeTeam link" data-detail="battle/${b.id}">战报与出处 ${ic('chevron-right',14)}</button></div>
 </section>
 <div class="stageApproach">
 ${teamReadout(b)}${ssTeamLinks(b)}
 <p class="planTip">${ic('swords',19)}<span><b>本站建议 · ${b.name}</b>　${tip}</span></p>
 <details class="routeFold" ${compact?'':'open'}><summary>前往路线与资料来源</summary>
 ${runState.wiki?`<p class="routeInfo">${s.path}</p>`:''}
 ${extraScript(s.no)}
 <div class="phaseRefs">${gameMark()}${external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'战斗原片':'图文攻略')}${external(bonus[s.extra-1].url,'沁竹成书 · 参考')}
 <details><summary>流程依据 ${ic('chevron-down',14)}</summary><div>${s.episodes.map(i=>external(story[i-1].url,'70 君 · 第 '+i+' 集')).join('')} <a href="#sources">全部来源</a></div></details></div></details>
 </div></article>`;
}

function stagePicker(s){
 const route=stageList(s.part);
 const done=stageProgress.completed;
 const completed=route.filter(c=>done.includes(c.no)).length;
 return `<aside class="card journey">
 <div class="journeyParts">${journeys.map((part,i)=>`<a href="#stages/${i===s.part?s.no:stageList(i)[0].no}" ${i===s.part?'aria-current="page"':''}>${part}</a>`).join('')}</div>
 <div class="phaseProgress"><span>${['城都地区','关都地区','通关后'][s.part]}</span><progress value="${completed}" max="${route.length}"></progress><small>${completed} / ${route.length} 通过</small></div>
 <select id="stageSelect" aria-label="选择备战阶段">${route.map(c=>`<option value="${c.no}" ${s.no===c.no?'selected':''}>${done.includes(c.no)?'✓ ':''}${c.label} · ${c.name}（${c.town}）</option>`).join('')}</select>
 <div class="stageRail">${route.map((c,i)=>`<a class="railStop ${done.includes(c.no)?'cleared':''}" href="#stages/${c.no}" ${s.no===c.no?'aria-current="step"':''}>
 <span class="railNo">${done.includes(c.no)?ic('check',14):pad(i+1,2)}</span>${stageFace(c)}<span class="milestone"><b>${c.name}</b><small>${c.town} · ${c.label.replace(/^(城都|关都) /,'')}</small></span>${ic('chevron-right',15)}</a>`).join('')}</div>
 <div class="tripInfo">${s.part===0?'以进入该场战斗前为界。击败对手才能取得的奖励，从下一段起列入。':s.part===1?'按 70 君的 1.0 实况排序。关都还可先挑战阿杏，部分道馆顺序可调。':'按实况的强敌与事件分段。支线先后可调，山顶三战按登场顺序列出。'}</div>
 </aside>`;
}
function stepControls(s){
 const go=(n,dir)=>stageOf(n)?`<a href="#stages/${n}">${dir<0?ic('chevron-left',17):''}<span>${dir<0?'上一段':'下一段'} · ${stageOf(n).name}</span>${dir>0?ic('chevron-right',17):''}</a>`:'<span></span>';
 return `<div class="stageSteps">${go(s.no-1,-1)}${go(s.no+1,1)}</div>`;
}
function resetStageFilters(){
 Object.assign(stageProgress,{scope:stageProgress.tab==='mons'?'new':'all',q:'',filter:''});
}
function drawStages(){
 const s=stageOf(stageProgress.current);
 stageProgress.resources=prepFor(s.no);

 main.innerHTML=`<div class="prepBar">
 <span>${ic('flag',17)} 战前准备 <small>·  共 ${stageBook.length} 个阶段</small></span>
 <div><a href="#feedback" data-feedback>提建议</a><a href="#battles">${ic('swords',16)} 全部对战</a><a href="#guide">${ic('book-open',16)} 流程实况</a></div></div>
 <div class="stageLayout">${stagePicker(s)}
 <div class="stageRight">
 <div class="modeTabs card" id="stageTabs" role="group" aria-label="战前准备"></div>
 ${runPreview(s)}${stageBrief(s,stageProgress.resources)}${stageHeading(s)}
 <section class="card prepCard"><div id="stagePane"></div></section>
 ${stageAfter(s)}${stepControls(s)}
 <p class="stageNote">进度仅保存于当前浏览器。常规新增按首次可得的种类统计，特殊获取单列。路线时间为本站整理。 <a href="#sources">查看判定依据 ↗</a></p></div></div>`;
 bindStagePicker();
 $('#stageTabs').onclick=e=>{
  const button=e.target.closest('[data-prep]');if(!button)return;
  const key=button.dataset.prep,tab=key==='roster'?'plan':key;
  const sticky=$('#stageTabs').getBoundingClientRect().top<2;
  if(location.hash.includes('/prep/'))history.replaceState(null,'',stageFightHash(s,stageFoe(s)));
  if(stageProgress.tab!==tab){
   stageProgress.tab=tab;resetStageFilters();renderStagePane();
  }
  if(key==='plan')jumpStageSection($('.stageApproach'));
  else if(key==='roster')jumpStageSection($('#stageFight,.leaguePick,.stageRoster'));
  else if(sticky)jumpStageSection($('#stagePane'));
  refreshPrepLocation();
 };
 bindCheckpoint(s);
 renderStagePane();
}
function jumpStageSection(el){
 const dy=el.getBoundingClientRect().top-$('#stageTabs').offsetHeight-10;
 window.scrollBy(0,dy);
}
function refreshPrepLocation(){
 if(state.page!=='stages'||stageProgress.tab!=='plan')return;
 const tabs=$('#stageTabs'),target=$('.stageApproach');
 if(!tabs||!target)return;
 const current=target.getBoundingClientRect().top<=tabs.offsetHeight+15?'plan':'roster';
 if($('[data-prep="'+current+'"]',tabs)?.getAttribute('aria-pressed')==='true')return;
 for(const btn of $$('button',tabs))btn.setAttribute('aria-pressed',btn.dataset.prep===current);
}
document.addEventListener('scroll',refreshPrepLocation,{passive:true});
function bindCheckpoint(s){
 const switchOpponent=(id)=>{
  const b=stageFoe(s,id),expanded=$('.routeFold').open;
  if(+$('.checkpoint').dataset.stageFoe===b.id)return;
  stageProgress.fight=b.id;
  history.replaceState(null,'',stageFightHash(s,b));
  $('.checkpoint').outerHTML=stageHeading(s,b.id);
  $('.routeFold').open=expanded;
  bindCheckpoint(s);
  renderStagePane();
  $('#stageFight,.leaguePick [aria-pressed=true]').focus({preventScroll:true});
  if(matchMedia('(max-width:680px)').matches)jumpStageSection($('#stageFight,.leaguePick'));
  refreshPrepLocation();
 };
 if($('#stageFight'))$('#stageFight').onchange=e=>switchOpponent(+e.target.value);
 for(const control of $$('.leaguePick [data-fight]'))control.onclick=()=>switchOpponent(+control.dataset.fight);
 $('[data-clear-stage]').onclick=e=>{
  const b=e.currentTarget,n=s.no,done=stageProgress.completed,checked=done.includes(n);
  stageProgress.completed=checked?done.filter(i=>i!==n):[...done,n];write('ss-cleared',stageProgress.completed);
  if(!checked&&n===runState.no)saveRun(Math.min(n+1,stageBook.length));
  else if(checked&&n===runState.no-1)saveRun(n);
  header();drawStages();
 };
}
function bindStagePicker(){
 const rail=$('.stageRail'),sel=$('.railStop[aria-current=step]');
 if(rail&&sel&&rail.offsetHeight)rail.scrollTop=Math.max(0,sel.offsetTop-rail.offsetTop-rail.clientHeight+sel.offsetHeight+6);
 $('#stageSelect').onchange=e=>{location.hash='#stages/'+e.target.value};
}
function prepHash(raw,kind,foe){
 const s=stageOf(+raw)||playerStage();
 if(stageProgress.current!==s.no||state.page!=='stages'){
  resetStageFilters();if(state.page!=='stages')stageProgress.tab='plan';
 }
 if(stageProgress.current!==s.no||state.page!=='stages'||!kind||kind==='vs'){
  stageProgress.fight=stageFoe(s,kind==='vs'?Number(foe):null).id;
 }
 if(kind==='vs'&&!(detail.open&&state.page==='stages'&&stageProgress.current===s.no))stageProgress.tab='plan';
 if(kind==='prep'&&['mons','gear','machines'].includes(foe)){
  stageProgress.tab=foe;resetStageFilters();stageProgress.scope='new';
 }
 stageProgress.current=s.no;
 return s;
}
// 手选战术招式，等级与机器编号从本版文件查询。必须在进化前保留的招式标出原形态。
const keyMoves={
 92:'催眠术 咒术',93:'黑夜魔影 暗影球',
 405:'伏特替换 疯狂伏特 咬碎 冰冻牙',
 179:'电击 电磁波',155:'火花 烟幕',163:'催眠术 啄',422:'水之波动',58:'咬住 火花',37:'火焰旋涡 磷火',156:'火花 电光一闪',339:'水之波动 泥巴炸弹',8:'水流喷射 高速旋转',
 229:'咬住 火焰牙 喷射火焰',82:'电击 电磁波 放电',259:'泡沫 泥巴射击',459:'冰砾 冰冻之风',460:'冰砾 木槌 暴风雪',423:'水之波动 泥巴炸弹 浊流',398:'燕返 近身战',157:'喷烟 喷射火焰',359:'挑衅 突袭',462:'放电 电磁波',214:'劈瓦 近身战',
 94:'暗影球 挑衅 十万伏特 同命',65:'精神强念 幻象光线',260:'地震 浊流',131:'冰冻光束 冰砾',448:'近身战 波导弹 神速',470:'叶刃 飞叶快刀',149:'龙之俯冲 逆鳞',445:'地震 龙爪 咬碎',227:'空气利刃 空气之刃',212:'子弹拳 十字剪',197:'咬碎 突袭',248:'岩崩 尖石攻击',461:'冰砾 暗袭要害'
};
function counterMoves(id,r){
 const ceiling=Math.max(...battles[stageOf(stageProgress.current).battle].team.map(m=>m.lv));
 const refs=(keyMoves[id]||'').split(' ').map(name=>{
  const skill=skills.find(m=>m.name===name);
  if(!skill)return '';
  const src=id===461&&name==='冰砾'?215:id===82&&name==='放电'?81:id===8&&name==='水流喷射'?7:id===259&&name==='泡沫'?258:id;
  const entries=learnset[src].filter(([,mid])=>skill.id===mid);
  const level=entries.find(([l])=>l>1)?.[0]||entries[0]?.[0];
  const code=moveNumber(name);
  let how=level?(src===id?'':dex[src-1].name+' ')+(level===1?'初始招式':'Lv. '+level):'';
  const machineNow=code&&compat[id].includes(code)&&r.machines.has(name);
  if(machineNow&&(!how||level>ceiling))how=how?code+' / '+how:code;
  if(!how)return '';
  const high=level>ceiling&&!machineNow;
  return `<button data-detail="move/${skill.id}">${code&&how.startsWith(code)?itemIcon(code):''}${name} <small>${how}${high?' · 高于对手等级':''}</small></button>`;
 }).join('');
 return refs?`<div class="tmList counterMoves">${refs}</div>`:'';
}
