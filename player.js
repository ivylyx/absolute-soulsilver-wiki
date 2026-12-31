'use strict';
// 只规范搜索输入，游戏数据继续用原编号关联。
const queryAliases=new Map(Object.entries({
 ...itemAliases,
 '重量球':'沉重球','爱情球':'甜蜜球','赠品球':'纪念球','友谊球':'友友球','混合果汁':'果汁牛奶','虹色之羽':'彩虹羽毛','银色羽毛':'银色之羽','火山镇石':'火山巨石','向尾喵的尾巴':'向尾喵玩偶','剩饭':'吃剩的东西','金属膜':'金属外套','龙之鳞片':'龙鳞','护具':'护身防具','电力增幅器':'电力驱动器','熔岩增幅器':'火力驱动器',
 '经验分享':'学习装置','经验共享':'学习装置','生命玉':'生命宝珠','专爱围巾':'讲究围巾','专爱头带':'讲究头带','气息腰带':'气势披带','闪光问答':'异色问答'
}));
function queryKey(q){
 const machine=q.match(/^(tm|技能机|招式学习器|学习器|hm|秘传机|秘传学习器|秘籍)0*(\d{1,2})号?$/);
 if(machine)return (/^(hm|秘)/.test(machine[1])?'hm':'tm')+pad(+machine[2],2);
 return queryAliases.get(q)||q;
}
const roadKey=q=>q.replace(/^(?:道路|路线|route)?(\d+)号?(?:道路|路|路线)$/,'$1号道路').replace(/^(?:道路|路线|route)(\d+)$/,'$1号道路');
function matchedForms(id,q){
 const p=dex[id-1];
 return q?(dexForms[id]||[]).filter(f=>[f.name,f.name+p.name,p.name+f.name,...f.abilities].some(n=>norm(n).includes(q))):[];
}
const moveKeywords=m=>[m.name,m.alias,m.en,pad(m.id),machineTitle(m.name),...Object.keys(battleMoveIds).filter(n=>battleMoveIds[n]===m.id)];
const inOrder=rows=>[...rows].sort((a,b)=>(a.before||99)-(b.before||99)||Number(primaryRecord(b))-Number(primaryRecord(a))||Number(!!b.documented)-Number(!!a.documented)||Number(!!b.slots)-Number(!!a.slots));
// Browsing another checkpoint does not advance the saved run. Read the old save once.
const oldStage=stageOf(read('ss-stage',0))||stageOf(read('ss-explore-v1',{})?.at);
const oldNext=oldStage&&(stageOf(oldStage.no+Number(stageProgress.completed.includes(oldStage.no)))||oldStage);
const runState={
 no:(stageOf(read('ss-run-v2',0))||oldNext||stageOf(1)).no,
 started:!!(oldNext||stageOf(read('ss-run-v2',0))),
 wiki:read('ss-view-v2','guide')==='wiki',saved:true
};
function playerStage(){return stageOf(runState.no)}
function guideLimit(){return runState.wiki?0:runState.no}
function runContext(){
 if(state.page==='stages')return stageProgress.current;
 if(state.page==='dex'&&$('#buildPanel:not([hidden])')&&$('#buildLimit'))return $('#buildLimit').selectedIndex||runState.no;
 if(['dex','atlas'].includes(state.page))return state.limit||runState.no;
 if(state.page==='explore')return travel.at||runState.no;
 if(state.page==='collection')return +collectionUi.limit||runState.no;
 if(state.page==='team')return stageIndexForBattle(battles[ssTeam.battle])?.no||runState.no;
 return runState.no;
}
function saveRun(no){
 if(!stageOf(no))return;
 runState.no=+no;runState.started=true;
 write('ss-run-v2',+no);runState.saved=read('ss-run-v2',0)===+no;
 state.limit=guideLimit();travel.at=0;collectionUi.limit=runState.wiki?'':'travel';
 ssChangeBattle(ssStartBattle());
}
function resumeGuide(){
 const recent=runState.started,s=playerStage();
 return `<a class="resumeGuide" href="#stages/${s.no}">${ic('swords',15)}${recent?'继续备战':'从第一馆开始'}<b>${s.name}</b>${ic('arrow-right',15)}</a>`;
}
function mapLimitSelect(){
 const current=playerStage();
 return `<label for="mapLimit">${ic('flag',14)} 战前可得</label>
 <select id="mapLimit" aria-label="地图按进度筛选"><option value="0">全部进度</option>${journeys.map((name,i)=>`<optgroup label="${name}">${stageList(i).map(s=>`<option value="${s.no}" ${state.limit===s.no?'selected':''}>${s.label} · ${s.name}前</option>`).join('')}</optgroup>`).join('')}</select>${current?`<button class="link" data-use-stage="${current.no}" title="按上次的备战进度筛选">${current.name}前</button>`:''}`;
}
const rowsWith=(rows,id)=>inOrder(rows.filter(e=>e.pokemon.includes(id)));
const earliestSite=site=>rowsWith(site.rows,state.exact.id)[0]?.before||99;
const timing=e=>e.before?stageOf(e.before).name+'前'+(e.documented?'':' · 推定'):'进度待核';
const way=e=>[e.how||e.method,e.time].filter(Boolean).join(' · ');
function mapSiteHint(rows,id){
 const a=rowsWith(rows,id),e=a[0];
 const t=unique(a.filter(r=>r.how===e.how&&r.before===e.before&&r.kind===e.kind&&r.area===e.area&&r.condition===e.condition).flatMap(r=>r.time?.split('、')||[]));
 return `<span class="siteHint">${sprite(id,37)}<span>${e.how||e.method}${t.length?' · '+(t.length===3?'全天':t.join('、')):''}<small>${timing(e)}</small></span></span>`;
}
function mapAlternatives(q){
 if(!q)return '';
 const name=queryKey(q),found=state.found.some(v=>v.match);
 const mon=state.exact;
 if(mon&&!found)return `<div class="extraHit">${pLink(mon.id)}<span>${state.limit?'当前进度或方式下没有直接获取记录':'没有符合条件的直接获取记录'}，查看图鉴与进化。</span></div>`;
 if(found)return '';
 const move=skills.find(m=>[norm(m.name),norm(machineTitle(m.name))].includes(name));
 const matches=visibleItems.filter(n=>machineMatches(n,q)&&n!==move?.name).sort((a,b)=>Number(norm(b)===name)-Number(norm(a)===name));
 const result=(n,d)=>{
  const list=inOrder(itemRefs(n)),e=list.find(r=>!state.limit||r.before&&r.before<=state.limit);
  return `<button class="extraHit" data-detail="${d}" data-direct>${d.startsWith('move')&&!moveNumber(n)?ic('zap'):bagIcon(n,28)}<span><b>${machineTitle(n)} ${n}</b><small>${e?e.place+' · '+timing(e):list.length?'本段未收录，请查看其他阶段':'查看招式详情'}</small></span>${ic('chevron-right',16)}</button>`;
 };
 const html=(move?result(move.name,'move/'+move.id):'')+matches.slice(0,6).map(n=>result(n,'item/'+items.indexOf(n))).join('');
 return html+`<button class="link otherSearch" data-wider>${ic('search',15)} 在全站搜索「${esc(state.query.slice(0,18))}」</button>`;
}

// 查到名字后直接列出最早路线，未标进度的脚本不能排在已知阶段前。
function quickObtain(p,rows){
 const e=inOrder(rows)[0];
 const phase=state.page==='stages'?stageProgress.current:state.limit||playerStage()?.no;
 const route=phase?prepFor(phase).paths.get(p.id):null;
 const evolution=evolutions.find(r=>r.to===p.id);
 if(!e&&!evolution)return '';
 if(route?.chain.length||!e&&evolution){
  const origin=route?.origin||evolution.from;
  const steps=route?.chain.length?route.chain:[evolution];
  return `<div class="quickFind">${ic('route',17)}<div><b>${route?.chain.length?stageOf(phase).name+'战前可培养':'进化获得'}</b><div>${pLink(origin)} ${steps.map(v=>v.method+' → '+dex[v.to-1].name).join('，')}</div></div></div>`;
 }
 const t=unique(rows.filter(r=>r.how&&r.how===e.how&&r.before===e.before&&r.place===e.place&&r.area===e.area&&r.kind===e.kind&&r.condition===e.condition).flatMap(r=>r.time?.split('、')||[]));
 const note=e.method==='问答'?'一次性异色问答，记得备球':e.slots?[e.area,e.how,t.length===3?'全天':t.join('、'),e.condition,e.gate].filter(Boolean).join(' · '):[e.method,e.choice,e.gate,e.note].filter(Boolean).join(' · ');
 return `<div class="quickFind">${ic('map-pin',17)}<div><b>${e.before?'最早直接获取':'直接获取线索'}</b> ${progressTag(e)}
 <div><button class="link" data-detail="place/${byPlace[e.place].id}">${e.place}</button> · ${esc(note)}</div>
 ${e.method==='问答'?answerPreview(p.id):''}</div></div>`;
}
let cachedPrep;
function prepFor(no){
 if(no===stageProgress.resources?.no)return stageProgress.resources;
 if(cachedPrep?.no!==no)cachedPrep={no,...byCheckpoint(no)};
 return cachedPrep;
}
const answerLink=id=>`<a class="link" href="#guide/quiz/${id}">查看${dex[id-1].name}的全部答案 ${ic('arrow-right',14)}</a>`;
function answerPreview(id){
 const path=quiz.find(a=>a[5]===id);
 return path?`<div class="answerSequence">${path.slice(0,5).map(t=>`<b>${t.match(/\d+/)?.[0]||'跳过'}</b>`).join(ic('arrow-right',13))}</div>${answerLink(id)}`:'';
}
function placeAnswer(p){
 if(!state.catchId)return '';
 const id=state.catchId;
 const filtered=state.page==='atlas'&&state.exact?.id===id;
 const a=rowsWith(filtered?state.found[p.id].rows:wildIndex[p.id],id);
 if(!a.length)return '';
 return `<section class="targetCatch"><div><button class="foundMon" data-detail="pokemon/${id}">${sprite(id,42)}${dex[id-1].name}</button><b>在这里怎么获得</b></div>
 ${recordsFold(a,e=>`<div class="localRoute"><b>${way(e)}</b> ${progressTag(e)}
 <div>${e.slots?[e.area,e.condition,slotInfo(e,id),e.gate].filter(Boolean).join(' · '):esc([e.choice,e.gate,e.note].filter(Boolean).join(' · '))}</div>
 ${e.method==='问答'?answerPreview(id):''}
 <small>${stageCitations(e)}</small></div>`,3)}</section>`;
}
function stashDetail(){
 const folds=$$('details',detail).map((el,i)=>el.open?i:-1).filter(i=>i>=0);
 history.replaceState({...history.state,detailTop:detail.scrollTop,folds},'',location.href);
}
const jumps={
 pokemon:[['培养建议','培养'],['限选、定点','定点'],['种族值','种族值'],['获取地点','获取'],['进化条件','进化'],['升级招式','升级'],['能学的技能机','技能机'],['烟墨市异色问答','问答']],
 place:[['宝可梦分布','分布'],['道具与事件','道具'],['当地对战','对战'],['地图中的训练家','队伍'],['训练与招式','教学'],['流程提示','流程']],
 move:[['入手提示','获取'],['教学','教学'],['机器学习','技能机'],['升级可学','升级'],['配置或实况','对手']],
 battle:[['1.0 队伍配置','完整阵容'],['本站分析与应对','应对思路'],['实况与攻略出处','实况与来源']]
};
function setupDetail(kind,id){
 const h=history.state;
 const bar=$('.dialogbar',detail);
 const parts=$$('.inside>.block',detail);
 const targets=[];
 for(const [prefix,label] of jumps[kind]||[]){
  const el=parts.find(item=>{
   const title=item.firstElementChild.textContent;
   return prefix==='机器学习'?/^[TH]M\d/.test(title):title.startsWith(prefix);
  });
  if(el)targets.push([el,label]);
 }
 targets.sort(([a],[b])=>parts.indexOf(a)-parts.indexOf(b));
 if(targets.length>1){
  bar.insertAdjacentHTML('beforeend',`<div class="jumpRow" role="group" aria-label="快速定位">${kind==='battle'?'':'<button data-jump="-1">概览</button>'}${targets.map(([,label],i)=>`<button data-jump="${i}">${label}</button>`).join('')}</div>`);
  const btns=$$('[data-jump]',bar);
  const top=el=>el.getBoundingClientRect().top-detail.getBoundingClientRect().top+detail.scrollTop-bar.offsetHeight-16;
  btns.forEach(b=>b.onclick=()=>{
   const i=+b.dataset.jump;
   const training=i>=0&&kind==='pokemon'&&targets[i][1]==='培养'&&$('.levelPlan',detail);
   detail.scrollTop=i<0||(kind==='battle'&&i===0&&runState.wiki)?0:Math.max(0,top(training||targets[i][0]));
   btns.forEach(n=>n.classList.toggle('selected',n===b));
  });
 }
 if(h?.folds){
  $$('details',detail).forEach((d,i)=>{
   if(d.matches('.combatSheet'))setBoardFold(d,h.folds.includes(i));
   else d.open=h.folds.includes(i);
  });
  if(kind==='battle')syncBoardFolds(detail);
 }
 const copy=$('[data-copy-link]',detail);
 copy.onclick=async()=>{
  const value=publicSiteBase+location.hash;
  try{
   await navigator.clipboard.writeText(value);
   copy.innerHTML=ic('check');copy.title='链接已复制';
   const live=document.createElement('span');live.className='copyDone';live.setAttribute('role','status');live.textContent='链接已复制';bar.append(live);
   setTimeout(()=>{copy.innerHTML=ic('link');copy.title='复制链接';live.remove()},1500);
  }catch{
   const field=document.createElement('input');field.value=value;field.readOnly=true;field.setAttribute('aria-label','选中并复制详情链接');field.className='manualLink';
   $('.manualLink',bar)?.remove();bar.append(field);field.focus();field.select();
  }
 };
 const form=kind==='pokemon'?matchedForms(id,norm(h?.lookupParent?h?.term:$('#q')?.value)):[];
 if(form.length&&norm(h?.lookupParent?h?.term:$('#q')?.value)!==norm(dex[id-1].name)){
  const el=$$('.inside details.fold',detail).find(f=>form.some(v=>f.firstElementChild.textContent.startsWith(v.name+' · ')));
  if(el){
   el.open=true;
   $('.detailhead',detail).insertAdjacentHTML('afterend',`<button class="callout link" data-form-jump>查看${esc(el.firstElementChild.textContent.split(' · ')[0])}数据 ${ic('arrow-right',14)}</button>`);
   $('[data-form-jump]',detail).onclick=()=>{el.open=true;detail.scrollTop+=el.getBoundingClientRect().top-bar.getBoundingClientRect().bottom-10};
  }
 }
 detail.scrollTop=h?.detailTop||0;
}


// 精确名称高于战报中的提及，图鉴编号和训练家编号分开显示。
function globalSearch(initial=''){
 const no=runContext()||runState.no,wiki=runState.wiki;
 if(detail.open)closeEntry(true);
 search.innerHTML=`<div class="searchbar">${searchBox('everything','搜精灵、地点、对手、招式或道具')}<button class="icon" data-action="close" aria-label="关闭">${ic('x')}</button></div><div id="matches"></div>`;
 search.showModal();
 const input=$('#everything'),out=$('#matches');
 input.focus();input.value=initial;
 input.oninput=()=>{
  const q=norm(input.value),key=queryKey(q),road=roadKey(q);
  search.scrollTop=0;
  if(!q){
   const s=stageOf(no);
   out.innerHTML=lookupContext(no)+lookupDefault(s)+`
   <div class="quickLinks"><a href="#team">我的队伍</a><a href="#calc">伤害计算</a><a href="#collection">收集成就</a><a href="#guide/shiny">${ic('sparkles',16)} 定点闪光</a><a href="#guide/quiz">异色问答</a><a href="#items">${ic('backpack',16)} 道具获取</a><a href="#trainers">${ic('swords',16)} 训练家队伍</a><a href="#alerts">${ic('flag',16)} 行前提醒</a><a href="#checks">${ic('circle-help',16)} 疑似异常</a></div>`;
   return;
  }
  const direct=[],groups=[],late=[];
  const row=(target,label)=>target.startsWith('#')?`<a href="${target}" class="result">${label}${ic('chevron-right',15)}</a>`:`<button class="result" data-detail="${target}">${label}${ic('chevron-right',15)}</button>`;
  const exact=arr=>arr.some(v=>v&&norm(v)===key);
  const group=(name,arr,render,priority)=>{
   const rest=[];
   const keyed=arr.map(v=>[v,wiki?0:searchWhen(name,v,no)]);
   if(!wiki)keyed.sort((a,b)=>timeRank(b[1],no)-timeRank(a[1],no));
   for(const [v,when] of keyed){
    const rank=priority?.(v)||0;
    if(rank)direct.push([rank+(wiki?(name==='阶段备战'?-19:0):timeRank(when,no)*2),render(v)]);
    else if(!wiki&&when>no)late.push(render(v));
    else rest.push(render(v));
   }
   if(rest.length)groups.push(`<h3>${name} · ${rest.length}</h3>${rest.slice(0,6).join('')}${rest.length>6?`<details class="searchMore"><summary>显示其余 ${rest.length-6} 条${name}结果</summary>${rest.slice(6).join('')}</details>`:''}`);
  };
  const showPoke=p=>{
   const f=matchedForms(p.id,q)[0];
   const form=f?.name&&f.name.includes(p.name)?f.name:p.name+(f?' · '+f.name:'');
   return row('pokemon/'+p.id,sprite(p.id,42)+form+'<small>'+(wiki?'#'+pad(p.id)+' · '+p.types.join('/'):monClue(p.id,no))+'</small>');
  };
  group('宝可梦',dex.filter(p=>matchDex(p,q)),showPoke,p=>exact([p.name,p.alias,p.en,...matchedForms(p.id,q).map(f=>f.name)])||/^\d+$/.test(q)&&p.id===+q?100:0);
  group('地点',places.filter(p=>isPlaceMatch(p,road)),p=>row('place/'+p.id,thumb(p)+p.name+'<small>'+(wiki?regions[p.region]:timeLabel(firstStop(p),no))+'</small>'),p=>[p.name,...p.aliases].some(n=>norm(n)===road)?99:0);
  const moves=skills.filter(m=>matchMove(m,q));
  group('招式',moves,m=>row('move/'+m.id,itemIcon(moveNumber(m.name))+pill(m.type)+m.name+'<small>'+(wiki?[machineTitle(m.name),m.category].filter(Boolean).join(' · '):moveClue(m,no))+'</small>'),m=>exact(moveKeywords(m))?(/^\d+$/.test(q)?72:99):0);
  group('道具',visibleItems.filter(n=>machineMatches(n,q)&&!moves.some(m=>m.name===n&&itemRefs(n).every(e=>e.machine))),n=>row('item/'+items.indexOf(n),bagIcon(n,24,itemRefs(n).every(e=>e.machine==='定点教学'))+n+'<small>'+(wiki?'获取地点':timeLabel(supplyRows(n)[0]?.before,no))+'</small>'),n=>norm(n)===key?92:0);
  group('阶段备战',stageBook.filter(s=>norm(s.town+s.name+s.label+journeys[s.part]).includes(q)),s=>row('#stages/'+s.no,ic('flag',16)+s.name+'战前 <small>'+s.label+' · '+s.town+'</small>'),s=>exact([s.name,s.label])?97:0);
  group('关键对战',battles.filter(b=>trainerMatch(b,q)),b=>row('battle/'+b.id,coachFace(b)+b.name+'<small>'+b.badge+'</small>'),b=>exact([b.name,b.badge])?90:0);
  group('行前提醒',cautions.filter(t=>alertMatches(t,q)),t=>row('warning/'+cautions.indexOf(t),ic('flag',16)+t.title+'<small>'+t.kind+'</small>'),()=>0);
  const tid=q.match(/^(训练家|npc)?(\d+)$/);
  if(tid&&partiesById.has(+tid[2]))direct.push([tid[1]?100:64,row('trainer/'+(+tid[2]),ic('swords',17)+'训练家 #'+(+tid[2])+'<small>原始配置</small>')]);
  for(const [link,label,words]of [['#spotlight','在绝银里翻身的宝可梦','冷门 翻身 改版 特色 专题 作者 思路 适应力 晴天 单纯'],['#team','我的队伍与智能备战','组队 配队 阵容 弱点 打击面 首发 补员 team'],['#calc','伤害计算器','速度 伤害 试算 计算器 努力 个体 性格 calc'],['#collection','收集进度与成就','已拥有 成就 神兽 幻兽 收集 进度 已抓 还差 图鉴完成'],['#dex/builds','改版特色精灵与培养推荐','培养 精选 冷门 改版推荐 配招 不进化 低成本'],['#alerts','行前提醒','预警 注意事项 一次性 互斥 不可逆 队首 事件 错过 隐藏 限时 冲突 bug'],['#explore','探索清单与回访','探索 回访 清单 到过 收集'],['#checks','文件核对与疑似异常','bug 异常 冲突 文件 核对 互斥'],['#guide/shiny','定点闪光与交换','闪光 异色 定点闪 定点异色 必闪 固定闪光 闪班 6v 5v 个体值 队首'],['#guide/quiz','烟墨市异色问答','问答 闪光 异色 答案 竞猜 烟墨市'],['#trainers','训练家队伍','训练家 队伍 npc'],['#stages','阶段备战','道馆 备战 对策 流程'],['#guide/training','训练与招式教学','努力值 定点教学 练级'],['#sources','资料来源','来源 原文件 出处']]){
   if((label+' '+words).includes(key))direct.push([70,row(link,ic('book-open',17)+label)]);
  }
  for(const g of shinyGroups){
   const hit=g.family.find(i=>[dex[i-1].name,dex[i-1].alias,g.id===246?'老班':''].some(v=>v&&norm(v)===key));
   if(hit)direct.push([80,row('#guide/shiny/'+g.id,ic('sparkles',17)+dex[g.id-1].name+' · 定点闪光<small>'+g.e.place+' · '+shinyIV(g.e)+'</small>')]);
  }
  const chapters=story.filter(s=>norm(s.title+s.note).includes(q));
  const chapter=s=>`<button class="result" data-episode="${s.episode}">${pad(s.episode,2)}　${s.title}${ic('chevron-right')}</button>`;
  const shown=chapters.filter(s=>wiki||s.episode<=Math.max(...stageOf(no).episodes));
  if(shown.length)groups.push('<h3>流程攻略</h3>'+shown.map(chapter).join(''));
  late.push(...chapters.filter(s=>!shown.includes(s)).map(chapter));
  if(late.length)groups.push(`<details class="searchMore laterHits"><summary>后续阶段 · 展开 ${late.length} 条结果</summary>${late.join('')}</details>`);
  const best=direct.sort((a,b)=>b[0]-a[0]).map(r=>r[1]).join('');
  out.innerHTML=lookupContext(no)+((best?'<h3>直接查看</h3><div class="bestHits">'+best+'</div>':'')+groups.join('')||empty('没有匹配结果，试试图鉴编号、地点简称或 TM 编号。'));
 };
 input.oninput();
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&norm(input.value))($$('.result',out).find(el=>!el.closest('details:not([open])'))||$('details summary',out))?.click()};
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-use-stage],[data-wider]');
 if(!el)return;
 if(el.hasAttribute('data-wider'))return globalSearch(state.query);
 const select=$('#mapLimit');select.value=el.dataset.useStage;select.onchange({target:select});
});
