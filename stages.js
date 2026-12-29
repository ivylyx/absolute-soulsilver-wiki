'use strict';
const journeys=['一周目','二周目','后续强敌'];
const stageBook=stageDefs.map(([town,name,label,battle,episodes,extra,path,tip,picks],i)=>({
  no:i+1,part:i<9?0:i<20?1:2,town,name,label,battle,episodes,extra,path,tip,picks
}));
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
 const list=events.filter(e=>e.before>0&&e.before<=no).sort((a,b)=>b.before-a.before||Number(b.documented||false)-Number(a.documented||false));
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
 // 进化是培养路线，不列为对应地点的直接遭遇。消耗道具须有战前来源。
 const paths=new Map();
 for(const [id,records] of mons)paths.set(id,{origin:id,chain:[],first:Math.min(...records.map(e=>e.before))});
 for(let i=0;i<3;i++)for(const e of evolutions){
  if(!paths.has(e.from)||mons.has(e.to))continue;
  const base=paths.get(e.from);
  const key=e.method.match(/携带(.+?)升级|使用(.+)$/);
  const item=key&&(key[1]||key[2]);
  if(item&&!gear.has(item))continue;
  if(!item&&!/达到 Lv\.|亲密度/.test(e.method)&&!(e.methodId===20&&learnset[e.from]?.some(([,id])=>id===e.param)))continue;
  const first=Math.max(base.first,item?Math.min(...gear.get(item).map(r=>r.before)):0);
  paths.set(e.to,{origin:base.origin,chain:[...base.chain,{...e,item}],first});
 }
 return {mons,gear,machines,tutor,paths};
}
function routeText(chain){
 return chain.map(e=>`<span class="evoStep">${ic('arrow-right',13)} ${e.method} · ${dex[e.to-1].name} ${gameMark()}</span>`).join('');
}
function routeNotes(e,id){
 return [e.choice,e.gate,slotInfo(e,id),e.note==='一般遭遇'?'':e.note].filter(Boolean).map(esc).join(' · ')||'一般遭遇';
}
function stageCitations(e,item){
 const refs=e.scriptRefs||{};
 const code=refs[item]||(!item?unique(Object.values(refs)).join('、'):'');
 const meta=zoneRef(e);
 const extra=e.support?' '+ref({...e,url:e.support}):'';
 const route=e.routeURL||(e.slots&&e.before?story[stageOf(e.before).episodes.at(-1)-1].url:null);
 return (code?gameMark()+' <small>脚本 '+code+'</small> ':'')+ref(e)+(meta?' <small>'+meta+'</small>':'')+extra+(route?' '+external(route,e.routeURL?'进度依据':'流程参考'):'');

}
function pathBadge(e){
 return `<span class="markStage">${!e.before?'暂不计入':e.before===stageProgress.current?'本段':stageOf(e.before).name+'前'}${e.before&&!e.documented?' · 路线推定':''}</span>`;
}
function routeCard(id,strategy,why,resources){
 const p=dex[id-1],path=resources.paths.get(id);
 if(!path)return '';
 const origins=resources.mons.get(path.origin);
 const e=origins.find(r=>r.documented&&!r.choice&&r.method!=='问答')||origins.find(r=>r.slots&&r.kind==='野生'&&r.how==='步行')||origins.find(r=>!r.choice&&!r.gate)||origins.find(r=>r.documented&&r.method!=='问答')||origins.find(r=>r.method!=='问答'&&r.kind!=='广播')||origins[0];
 return `<article class="counter">
 <button class="counterPic" data-detail="pokemon/${id}">${sprite(id,78)}<b>${p.name}</b></button>
 <div><h3>${strategy}</h3><p>${why}</p>${counterMoves(id,resources)}
 <div class="obtainPath">${locLink(e.place)} · ${path.chain.length?`<button class="link" data-detail="pokemon/${path.origin}">${dex[path.origin-1].name}</button> · `:''}${routeNotes(e,path.origin)} ${stageCitations(e)}
 ${routeText(path.chain)}${path.chain.filter(s=>s.item).map(s=>`<span class="evoStep">${itemLink(s.item)}　${locLink(resources.gear.get(s.item).find(e=>!e.held)?.place||resources.gear.get(s.item)[0].place)}</span>`).join('')}</div></div></article>`;
}
function planPane(s,resources){
 return `<div class="planHint">${ic('info',16)}<span>对策可按队伍替换。招式等级按当前形态的升级表列出，初始招式可能需要回忆。点开精灵可查战前可用的技能机。</span></div>
 ${s.picks.map(pick=>routeCard(...pick,resources)).join('')}
 <div class="phaseRelated">${(stagePartners[s.no]||[]).filter(id=>!extraStages[s.no]?.includes(id)).map(i=>battles[i]?`<button data-detail="battle/${i}" class="link">${ic('swords',15)} ${battles[i].name} · ${battles[i].badge}</button>`:'').join('')}</div>`;
}
function resourceRow(name,rows,tab){
 const mon=tab==='mons'?dex[name-1]:null;
 const skill=!mon&&tab!=='gear'&&skills.find(m=>m.name===name||m.alias===name||battleMoveIds[name]===m.id);
 const detailTarget=mon?'pokemon/'+name:skill&&!['报复'].includes(name)?'move/'+skill.id:'item/'+items.indexOf(name);
 const label=mon?mon.name:name;
 const visual=mon?sprite(name,55):ic(tab==='gear'?'backpack':tab==='tutor'?'book-open':'zap',20);
 return `<article class="resourceRow">
 <button class="resTitle" data-detail="${detailTarget}">${visual}<span><b>${label}</b><small>${mon?mon.types.join(' / '):machineTitle(name)||howFound(rows[0])}</small></span></button>
 <div>${recordsFold(rows,e=>`<div class="resSite"><div>${locLink(e.place)} ${mon?`<small>${e.method}</small>`:''} ${pathBadge(e)}</div>
 <p>${routeNotes(e,name)}　${stageCitations(e,name)}</p></div>`,2)}</div></article>`;
}
function evolutionEntry(id,path,r){
 const base=r.mons.get(path.origin),e=base.find(v=>!v.choice)||base[0];
 return `<article class="resourceRow">
 <button class="resTitle" data-detail="pokemon/${id}">${sprite(id,55)}<span><b>${dex[id-1].name}</b><small>培养路线</small></span></button>
 <div class="resSite">${pLink(path.origin)} ${locLink(e.place)} ${e.choice||e.how||e.method} ${stageCitations(e)}
 ${routeText(path.chain)}${path.chain.filter(s=>s.item).map(s=>`<span class="evoStep">${itemLink(s.item)}　${locLink(r.gear.get(s.item)[0].place)}</span>`).join('')}</div></article>`;
}
function showResources(s,r){
 const {tab,scope,q,filter}=stageProgress,mon=tab==='mons',evo=mon&&filter==='培养路线',tutor=tab==='machines'&&filter==='定点教学';
 const key=norm(q),pending=scope==='pending';
 let rows=[],total=0;
 if(evo){
  for(const [id,path] of r.paths){
   if(!path.chain.length||scope==='new'&&path.first!==s.no)continue;
   const root=r.mons.get(path.origin);
   if(key&&!matchDex(dex[id-1],key)&&!matchDex(dex[path.origin-1],key)&&!root.some(e=>isPlaceMatch(byPlace[e.place],key)))continue;
   rows.push(()=>evolutionEntry(id,path,r));
  }
 }else{
  let all;
  if(pending){
   all=new Map();
   for(const e of events.filter(v=>v.before===0&&(tab==='machines'?v.machine&&!v.shop:!v.machine))){
    for(const v of mon?e.pokemon:e.items){if(!all.has(v))all.set(v,[]);all.get(v).push(e)}
   }
  }else all=tutor?r.tutor:r[tab];
  for(const [v,list] of all){
   const nameMatch=mon?matchDex(dex[v-1],key):machineMatches(v,key);
   const sources=list.filter(e=>(scope!=='new'||e.before===s.no)
    &&(scope!=='game'||e.url==='qq:game'||e.scriptRefs?.[v])
    &&(scope!=='documented'||e.documented)
    &&(!filter||filter===(mon?methodGroup[e.method]:howFound(e)))
    &&(nameMatch||isPlaceMatch(byPlace[e.place],key)||norm(routeNotes(e,v)).includes(key)));
   if(sources.length)rows.push(()=>resourceRow(v,sources,tutor?'tutor':tab));
  }
 }
 total=rows.length;
 $('#resCount').textContent=total+(mon?' 种':' 项');
 const hint=pending?'下列记录有获取线索，但解锁时间尚未核清，不计入任何阶段。':evo?'这里列出等级、亲密度及已有道具支持的进化路线。还需自行培养，不计入直接获取数量。':scope==='game'?'仅列可由 1.0 游戏表或脚本核对的记录。解锁进度标为「路线推定」时，仍可能有前置条件。':scope==='new'?'显示本段新增的取得途径，同一种宝可梦或道具可能此前已能获取。':tutor?'教学与技能机分开统计。请先确认教学材料和适用的宝可梦。':'“路线推定”按首次可到达或攻略回访时间整理，可能还需触发事件。互斥赠送与异色问答只能各选一只。';
 $('#resRows').innerHTML=`<p class="planHint">${ic('info',15)}<span>${hint}</span></p>`+(rows.length?'':empty(scope==='new'?'这段暂无新收录的取得途径，可切换到战前累计。':'没有匹配的记录，试试其他条件。'));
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
 const choices=[['plan','对策',s.picks.filter(([id])=>r.paths.has(id)).length],['mons','可得精灵',r.mons.size],['gear','道具',r.gear.size],['machines','技能机',r.machines.size]];
 const tab=active.tab,mon=tab==='mons',machine=tab==='machines';
 $('#stageTabs').innerHTML=choices.map(([k,n,c])=>`<button data-prep="${k}" aria-pressed="${tab===k}">${n}<b>${c}</b></button>`).join('');
 const panel=$('#stagePane');
 if(tab==='plan'){panel.innerHTML=planPane(s,r);return}
 const opt=(arr,key)=>arr.map(([v,n])=>`<option value="${v}" ${key===v?'selected':''}>${n}</option>`).join('');
 const scopeOptions=[['all','战前累计'],['new','本段新增'],...(active.filter==='培养路线'?[]:[['game','原文件可查'],['documented','有流程记录'],['pending','进度待核']])];
 const methods=mon?[['','全部直接获取'],['野外','野外与捕虫'],['水域','水域与钓鱼'],['定点','定点'],['领取','领取与交换'],['问答','烟墨异色问答'],['培养路线','培养路线']]:tab==='gear'?[['','全部方式'],['剧情与商店','剧情与商店'],['地图拾取','地图拾取'],['野生携带','野生携带']]:[['','技能机与秘传机'],['技能机','技能机'],['秘传机','秘传机'],['定点教学','定点教学 · '+r.tutor.size]];
 panel.innerHTML=`<div class="resControls">${searchBox('resQ',mon?'搜精灵、地点或条件':machine?'搜招式、TM 编号或地点':'搜道具或地点')}<select id="scopeStage" aria-label="进度范围">${opt(scopeOptions,active.scope)}</select>
 <select id="methodStage" aria-label="资源类别">${opt(methods,active.filter)}</select><small id="resCount" aria-live="polite"></small></div><div id="resRows"></div>`;
 $('#resQ').value=active.q;$('#resQ').oninput=e=>{active.q=e.target.value;showResources(s,r)};
 $('#scopeStage').onchange=e=>{active.scope=e.target.value;showResources(s,r)};
 if($('#methodStage'))$('#methodStage').onchange=e=>{
  const wasEvolution=active.filter==='培养路线';active.filter=e.target.value;
  if(active.filter==='培养路线'&&['pending','documented','game'].includes(active.scope))active.scope='all';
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
function stageHeading(s){
 const b=battles[s.battle],lv=b.team.map(m=>m.lv).filter(Boolean),low=Math.min(...lv),high=Math.max(...lv);
 const levels=lv.length?'Lv. '+low+(high!==low?'–'+high:''):'';
 const also=(extraStages[s.no]||[]).map(id=>battles[id]).filter(Boolean);
 return `<article class="card checkpoint">
 <div class="checkpointTop"><div>
 <small>${s.label}　·　${locLink(s.town)}</small>
 <h2>${s.name}<span>${levels}</span></h2>
 </div>
 <button data-clear-stage="${s.no}" class="clearStage" aria-pressed="${stageProgress.completed.includes(s.no)}">${ic('circle-check',17)}<span>${stageProgress.completed.includes(s.no)?'已通过':'标记通过'}</span></button>
 </div>
 <p class="routeInfo">${s.path}</p>
 <div class="lineup"><button class="faceLink" data-detail="battle/${b.id}" aria-label="${b.name}的对战资料">${stageFace(s)}</button>
 <div>${roster(b)}</div><button class="seeTeam link" data-detail="battle/${s.battle}">查看招式${ic('chevron-right',15)}</button></div>
 ${also.length?`<div class="linkFights">同阶段对战 ${also.map(other=>`<button class="link" data-detail="battle/${other.id}">${other.name} · ${other.badge} ${ic('arrow-right',14)}</button>`).join('')}</div>`:''}
 <p class="planTip">${ic('swords',19)}<span>${s.tip}</span></p>
 ${extraScript(s.no)}
 <div class="phaseRefs">${gameMark()}${external(b.sources[0].url,b.sources[0].url.includes('bilibili')?'战斗原片':'图文攻略')}${external(bonus[s.extra-1].url,'沁竹成书 · 参考')}
 <details><summary>流程依据 ${ic('chevron-down',14)}</summary><div>${s.episodes.map(i=>external(story[i-1].url,'70 君 · 第 '+i+' 集')).join('')} <a href="#sources">全部来源</a></div></details></div></article>`;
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
 Object.assign(stageProgress,{scope:'all',q:'',filter:''});
}
function drawStages(){
 const s=stageOf(stageProgress.current);
 stageProgress.resources=byCheckpoint(s.no);
 write('ss-stage',s.no);
 main.innerHTML=`<div class="prepBar">
 <span>${ic('flag',17)} 战前准备 <small>·  共 ${stageBook.length} 个阶段</small></span>
 <div><a href="#battles">${ic('swords',16)} 全部对战</a><a href="#guide">${ic('book-open',16)} 流程实况</a></div></div>
 <div class="stageLayout">${stagePicker(s)}
 <div class="stageRight">${stageHeading(s)}
 <section class="card prepCard"><div class="modeTabs" id="stageTabs"></div><div id="stagePane"></div></section>
 ${stepControls(s)}
 <p class="stageNote">进度仅保存于当前浏览器。数量按直接获取去重，培养路线与教学分开列出。 <a href="#sources">查看判定依据 ↗</a></p></div></div>`;
 bindStagePicker();
 $('#stageTabs').onclick=e=>{
  let b=e.target.closest('[data-prep]');if(!b)return;
  stageProgress.tab=b.dataset.prep;resetStageFilters();renderStagePane();if($('#stageTabs').getBoundingClientRect().top<1) $('.prepCard').scrollIntoView();
 };
 $('[data-clear-stage]').onclick=e=>{
  const b=e.currentTarget,n=s.no,done=stageProgress.completed,checked=done.includes(n);
  stageProgress.completed=checked?done.filter(i=>i!==n):[...done,n];write('ss-cleared',stageProgress.completed);
  b.setAttribute('aria-pressed',!checked);$('span',b).textContent=checked?'标记通过':'已通过';
  $('.journey').outerHTML=stagePicker(s);bindStagePicker();
 };
 renderStagePane();
}
function bindStagePicker(){
 const rail=$('.stageRail'),sel=$('.railStop[aria-current=step]');
 if(rail&&sel&&rail.offsetHeight)rail.scrollTop=Math.max(0,sel.offsetTop-rail.offsetTop-rail.clientHeight+sel.offsetHeight+6);
 $('#stageSelect').onchange=e=>{location.hash='#stages/'+e.target.value};
}
function prepHash(raw){
 const s=stageOf(+raw)||stageOf(+read('ss-stage',1))||stageBook[0];
 if(stageProgress.current!==s.no||state.page!=='stages'){
  resetStageFilters();if(state.page!=='stages')stageProgress.tab='plan';
 }
 stageProgress.current=s.no;
 return s;
}
// 手选战术招式，等级与机器编号从本版文件查询。必须在进化前保留的招式标出原形态。
const keyMoves={
 179:'电击 电磁波',155:'火花 烟幕',163:'催眠术 啄',422:'水之波动',58:'咬住 火花',37:'火焰旋涡 磷火',156:'火花 电光一闪',339:'水之波动 泥巴炸弹',8:'热水 高速旋转',
 229:'咬住 火焰牙 喷射火焰',82:'电击 电磁波 放电',259:'热水 泥巴射击',460:'冰砾 木槌 暴风雪',423:'水之波动 泥巴炸弹 浊流',398:'燕返 近身战',157:'喷烟 喷射火焰',359:'挑衅 突袭',462:'放电 电磁波',214:'劈瓦 近身战',
 94:'暗影球 催眠术',65:'精神强念 幻象光线',260:'地震 浊流',131:'冰冻光束 冰砾',448:'近身战 波导弹 神速',470:'叶刃 飞叶快刀',149:'龙之俯冲 逆鳞',445:'地震 龙爪 咬碎',227:'空气利刃 空气之刃',212:'子弹拳 十字剪',197:'咬碎 突袭',248:'岩崩 尖石攻击',461:'冰砾 暗袭要害'
};
function counterMoves(id,r){
 const refs=(keyMoves[id]||'').split(' ').map(name=>{
  const skill=skills.find(m=>m.name===name);
  if(!skill)return '';
  const src=id===461&&name==='冰砾'?215:id===82&&name==='放电'?81:id;
  const entries=learnset[src].filter(([,mid])=>skill.id===mid);
  const level=entries.find(([l])=>l>1)?.[0]||entries[0]?.[0];
  const code=moveNumber(name);
  let how=level?(src===id?'':dex[src-1].name+' ')+(level===1?'初始招式':'Lv. '+level):'';
  if(!how&&code&&compat[id].includes(code)&&r.machines.has(name))how=code;
  if(!how)return '';
  return `<button data-detail="move/${skill.id}">${name} <small>${how}</small></button>`;
 }).join('');
 return refs?`<div class="tmList counterMoves">${refs}</div>`:'';
}
