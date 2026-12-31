// Standalone quick reference pages. Keep deep links to the interactive app.
function entries({page,jump,source,rows,name,mon,place,chips,tag,panel,stats,key,team,guide,guides,shineLink,itemText}){
 const linkMove=(id,label=skills[id-1].name)=>jump(pathMove(id),esc(label));
 const stage=n=>n?jump('../stage-'+n+'/','第 '+n+' 段 · '+stageOf(n).name+'前'):'进度待核';
 const picon=id=>sprite(id,80).replace('./assets/','../../assets/');
 const proof=source('https://github.com/ivylyx/absolute-soulsilver-wiki/blob/main/scripts/audit_rom.py','1.0 数据核对程序');
 const lessons=source(sourceScript,'遗传、教学与价格表');
 const stageByBattle=new Map(stageBook.flatMap(s=>stageFights(s).map(b=>[b.id,s])));
 const block=(t,body)=>body?'<h2>'+t+'</h2>'+body:'';
 const list=(a,fn)=>a.length?'<ul>'+rows(a,v=>'<li>'+fn(v)+'</li>')+'</ul>':'';
 const info=(t,body)=>'<article><strong>'+t+'</strong><p>'+body+'</p></article>';
 const lead=(t,body)=>'<section class="answer"><small>'+t+'</small>'+body+'</section>';
 const nums=q=>q.slice(0,5).filter(x=>x!=='跳过').map(x=>x.match(/第(\d+)项/)[1]).join(' → ');
 const answers=new Map(quizSpecies.map(id=>[id,quiz.filter(q=>q[5]===id)]));
 const answerLine=q=>'<b>'+nums(q)+'</b>'+(q[3]==='跳过'?'　'+tag('跳过颜色题'):'')+'<br><small>'+esc(q.slice(0,5).map(x=>x.split('·').pop()).join(' → '))+'</small>';
 const answerLink=id=>jump('../quiz/#q'+id,'烟墨问答 · 查看所有答案');
 const routeGroup=e=>stageChoiceFor.get(e);
 const where=(e,n='',id=0)=>{
  const g=routeGroup(e);
  const price=n&&primaryRecord(e)?stockCost(e,n):'';
  const slot=id?slotInfo(e,id):'';
  const whereFrom=primaryRecord(e)?zoneRef(e):'待核线索';
  return '<article><b>'+place(e.place)+'</b>　'+(e.machine||e.method||howFound(e)||'事件')+
   (e.shiny?'　'+tag('定点异色'):'')+(g?'　'+tag(g.ids.length+' 选 1'):'')+
   '<p>'+[slot,e.note,e.gate,e.choice].filter(Boolean).map(esc).join(' · ')+'</p>'+
   (e.held?.length?'<p>可能携带　'+e.held.map(n=>mon(n)).join('、')+'</p>':'')+
   (price?'<p>'+esc(price)+'</p>':'')+
   '<small>'+stage(e.before)+(e.before&&!e.documented?'（路线推定）':'')+' · '+esc(whereFrom)+'　'+
   [source(e.url,'记录'),source(e.support,'辅助资料'),source(e.routeURL,'流程实况')].filter(Boolean).join('　')+'</small></article>';
 };
 const evLine=(e,includeItem=true)=>mon(e.from)+' → '+mon(e.to)+'　'+esc(e.method)+(e.unchanged?'':'　'+tag('改版'))+
  (includeItem&&[7,16,17,18,19].includes(e.methodId)&&romItems[e.param]&&gearIDs.has(romItems[e.param])?'　'+jump(gearURL(romItems[e.param]),'查道具'):'');
 const changed=p=>{const c=changeFor(p);return c.stats||c.types||c.abilities};
 const differences=p=>{
  const c=changeFor(p);
  return [c.stats?c.diff.map((d,i)=>d?axes[i]+' '+signed(d):'').filter(Boolean).join('、'):'',
   c.types?'属性 '+c.old.types.join(' / ')+' → '+p.types.join(' / '):'',
   c.abilities?'特性 '+c.old.abilities.join(' / ')+' → '+p.abilities.join(' / '):''].filter(Boolean).join('。');
 };
 const statsPanel=p=>'<article><b>'+p.types.join(' / ')+'　·　合计 '+sum(p.stats)+'</b>'+stats(p.stats)+'<p>特性　'+p.abilities.join(' / ')+'</p></article>';
 const learnTable=a=>list(a,([lv,m])=>'<small>Lv. '+lv+'</small>　'+linkMove(m));
 const codes=a=>a.map(code=>linkMove(machines[code],code+' '+skills[machines[code]-1].name)).join('、');
 const battleLinks=a=>a.length?block('关键对战',list(a,b=>jump(pathBattle(b.id),b.name+' · '+b.badge)+'　'+esc(b.place))):'';
 const teachRows=(pid,mid)=>rows(buildSpecialMoves.filter(([p,m])=>(!pid||p===pid)&&(!mid||m===mid)),([p,m,placeName,cost,bank,entry,egg])=>
  '<p>'+mon(p)+' · '+linkMove(m)+'　'+(egg?esc(cost)+' · '+mon(egg)+' 遗传表':place(placeName)+' · '+esc(cost)+' <small>脚本 #'+bank+' / '+entry+'</small>')+'</p>');
 const quizInfo='烟墨市东侧民宅 · 脚本 #943 入口 3。先存档并备好球，答应参加后再按顺序选。189 种结果只能选 1 种，触发 Lv. 10 异色野生战。';
 page('quiz','烟墨市异色问答','guide/quiz',lead('一次性事件 · 第 5 段','<p>'+quizInfo+'</p><p>选项从上到下由 1 起算。跳过颜色题时只按四次，直接回答最后一题。</p>')+
  '<p>2,737 条答案按游戏脚本核对，文字提示参考群记录与实况。以序号为准。'+jump('../../#checks','核对说明')+'　'+source('https://tieba.baidu.com/p/5201805086','玩家记录')+'</p>'+
  '<div class="grid">'+rows(quizSpecies,id=>{
   const a=answers.get(id);
   return '<article id="q'+id+'" '+key([id,pad(id),name(id),dex[id-1].alias])+'><strong>'+mon(id)+'</strong>　'+tag(a.length+' 组')+
    '<p>'+answerLine(a[0])+'</p>'+(a.length>1?panel('其余 '+(a.length-1)+' 组',list(a.slice(1),answerLine)):'')+'</article>'
  })+'</div>','输入目标精灵名称或编号');
 page('changes','种族值、属性与特性改动','dex','<p>仅列出默认形态有变化的 '+dex.filter(changed).length+' 种宝可梦。以第四世代为参照，正负号表示改版增减。'+source(src.dex,'原版对照')+'　'+proof+'</p>'+
  '<div class="grid">'+rows(dex.filter(changed),p=>'<article '+key([pad(p.id),p.name,p.alias,...p.abilities,...p.types])+'><b>'+mon(p.id)+'</b>　合计 '+sum(changeFor(p).old.stats)+' → '+sum(p.stats)+stats(p.stats)+'<p>'+esc(differences(p))+'</p></article>')+'</div>','查名称、编号、属性或特性');
 for(const p of dex){
  const {id,name:n}=p,c=changeFor(p),qa=answers.get(id),path=pathFor(id);
  const routes=inOrder(events.filter(e=>e.pokemon.includes(id)&&e.method!=='问答'));
  const regular=routes.filter(e=>!specialMon(e)),special=routes.filter(specialMon);
  const evo=evolutions.filter(e=>e.from===id||e.to===id);
  const prior=evo.filter(e=>e.to===id);
  const intro=prior.map(e=>name(e.from)+' → '+n+'（'+e.method+'）').join('。')||
   (path?firstMonRoute(path):'常规获取进度待核');
  const basics=n+' · '+p.types.join(' / ')+'，特性'+p.abilities.join('、')+'，种族值合计 '+sum(p.stats)+'。';
  const plan=buildProfile(p),author=designNotes[id],tags=trainingRoles(id);
  const extra=spotlights31.find(a=>a[0]===id);
  const moveLinks=plan.moves.map(v=>linkMove(v.m.id,(v.code?v.code+' ':'')+v.m.name));
  const chain=path?.chain||[];
  const conditions=chain.length?list(chain,evLine):'';
  const routeOne=path?'<p>'+stage(path.first)+'　'+place(path.source.place)+' · '+esc(routeGroup(path.source)?.title||path.source.how||path.source.method||'事件')+(specialMon(path.source)?'（特殊获取）':'')+'</p>'+(path.source.slots?'<p>'+mon(path.origin)+' · '+esc(path.source.note)+' · '+slotInfo(path.source,path.origin)+'</p>':''):'<p>常规进度待核，查看下方来源。</p>';
  const statsChange=changed(p)?'<p>'+esc(differences(p))+'</p>'+(c.stats?'<small>第四世代 · 合计 '+sum(c.old.stats)+'</small>'+stats(c.old.stats):''):'<p>默认形态的种族值、属性和特性与第四世代相同。</p>';
  const uses=buildSpecialMoves.filter(x=>x[0]===id);
  const formList=dexForms[id]||[];
  const learned=[['遗传招式',lessonData.egg[id]],['常规教学标记',lessonData.tutor[id]]].map(([t,a])=>a?.length?panel(t+' · '+a.length+' 招',a.map(i=>linkMove(i)).join('、')):'').join('');
  const advice=lead('本站分析 · '+(tags.join(' / ')||'培养参考'),'<h2>'+esc(plan.title)+'</h2><p>'+esc(plan.ability)+' · '+esc(plan.advice)+'</p>'+chips(moveLinks));
  const match=guides.has(id)?guide(id).replace(/^<p>.*?<\/p>/,''):'';
  page('pokemon-'+id,n,'dex/pokemon/'+id,
   lead('获取与进化 · 路线推定',routeOne+conditions+(path?.chain?.length?'<small>阶段按路线推定，获得幼体后仍需满足进化条件。</small>':'')+
    (qa?'<p>'+answerLink(id)+'　'+tag('189 选 1')+'</p>':''))+
   chips([jump('#stats','种族值'),jump('#build','配招'),jump('#find','获取地点'),jump('#learn','学习表')])+
   '<h2 id="stats">属性与种族值</h2>'+statsPanel(p)+statsChange+
   '<small>'+source(src.dex,'第四世代对照')+'　'+proof+'</small>'+
   (author?info('作者说明摘要',esc(author[1])+'　'+source(src.first,'原帖')+'<br><small>'+esc(author[2])+'</small>'):'')+
   (formList.length?panel('其他形态 · '+formList.length,rows(formList,f=>'<h3>'+esc(f.name)+'</h3>'+statsPanel(f)+learnTable(f.learnset)+'<p>'+codes(f.compat)+'</p>')):'')+
   (evo.length?block('进化条件',list(evo,evLine)):'')+
   '<div id="build">'+advice+'</div>'+match+(extra?'<p>'+jump('../spotlight/',extra[2]+' · 改版专题')+'</p>':'')+
   '<h2 id="find">获取地点与条件</h2>'+
   (regular.length?rows(regular,e=>where(e,'',id)):'<p>暂无已核对的常规直接获取地点。</p>')+
   (special.length||qa?block('限选与特殊事件',rows(special,e=>where(e,'',id))+(qa?info('烟墨异色问答 · 189 选 1',answerLine(qa[0])+'<br>'+answerLink(id)):'')+(shinyFor(id)?'<p>'+shineLink(shinyFor(id))+'</p>':'')):'')+
   '<h2 id="learn">升级与学习方式</h2>'+learnTable(learnset[id])+
   (compat[id].length?panel('技能机与秘传机 · '+compat[id].length,codes(compat[id])):'')+learned+
   (uses.length?teachRows(id,0):'')+'<p class="muted">按当前形态列出。进化前能学的招式另查上一级。特殊 NPC 可能有额外条件。'+lessons+'</p>'+
   battleLinks(battles.filter(b=>b.team.some(u=>u.id===id)))+
   '<p>'+jump('../../#dex/pokemon/'+id,'互动图鉴 · 按当前进度规划培养 ›')+'</p>',
   '',{label:n+'获取、进化与配招',blurb:basics+intro+'。'+(guides.has(id)?plan.title+'。':''),over:'#'+pad(id)+'　'+p.en+(p.alias?' · '+p.alias:''),parent:'dex',icon:picon(id)});
 }
 for(const m of skills){
  const {id,name:n}=m,code=moveNumber(n),{level,egg,tutor}=howLearn(id);
  const disc=code?machineUsers(code):[], ways=supplyRows(n).filter(e=>e.machine);
  const title=[code,n].filter(Boolean).join(' ');
  const basics=m.type+'系 · '+m.category+'，威力 '+(m.power??'—')+'，命中 '+(m.accuracy??'—')+'，PP '+m.pp+'。';
  const tm=ways.find(e=>e.machine!=='定点教学');
  const first=tm||ways[0];
  const obtain=first?[first.place,first.note||stockCost(first,n)].join(' · '):'查升级、遗传和教学条件。';
  const npc=parties.filter(([,,,t])=>t.some(a=>a[4]?.includes(id)));
  const related=battles.filter(b=>b.team.some(t=>t.moveIds.includes(id)));
  const fallback=level.length?level.slice(0,4).map(v=>'<span class="keep">'+mon(v.id)+' Lv.'+v.lv+'</span>').join('、'):egg.length?'可通过遗传学习，见下方幼体。':tutor.length?'常规教学表有记录，另查教学 NPC。':'未核实常规学习途径，可能有专属事件。';
  page('move-'+id,title,'skills/move/'+id,
   lead(m.type+' · '+m.category,'<div class="numbers">'+[['威力',m.power],['命中',m.accuracy],['PP',m.pp],['优先度',m.priority]].map(([label,v])=>'<span>'+label+'<b>'+(v??'—')+'</b></span>').join('')+'</div><p>目标　'+esc(m.target)+'</p>')+
   (m.adjusted?info('与第四世代对照',esc(displayChange(m))):'')+
   (m.note?'<p>'+esc(m.note)+'</p>':'')+(m.nameSource?source(m.nameSource,'招式名出处'):'')+
   (code&&!tm?'<p>'+code+' 的实际获取地点待核。</p>':'')+
   block('获取与定点教学',rows(ways,e=>where(e,n))+teachRows(0,id))+
   '<h2>谁能学会</h2><p>'+fallback+'</p>'+
   (level.length?panel('升级或初始招式 · '+level.length+' 种',list(level,v=>mon(v.id)+'　Lv.'+v.lv),level.length<=12):'')+
   (disc.length?panel(code+' 兼容 · '+disc.length+' 种',list(disc,p=>mon(p.id)),disc.length<=10):'')+
   (egg.length?panel('幼体遗传 · '+egg.length+' 种',list(egg,i=>mon(i)),egg.length<=12):'')+
   (tutor.length?panel('常规教学标记 · '+tutor.length+' 种',list(tutor,i=>mon(i))):'')+
   '<p class="muted">升级列首次学习等级，特殊 NPC 可能另有条件。'+lessons+'　'+proof+'</p>'+
   battleLinks(related)+(npc.length?panel('原文件显式配招 · '+npc.length+' 支队伍',list(npc,([num,,,team])=>jump('../../#trainers/trainer/'+num,'训练家 #'+num)+'　'+team.filter(a=>a[4]?.includes(id)).map(a=>name(a[0])+' Lv.'+a[2]).join('、'))):'')+
   (gearIDs.has(n)?'<p>'+jump(gearURL(n),'同名道具 · '+n)+'</p>':'')+
   '<p>'+jump('../../#skills/move/'+id,'互动版 · 查队内适配 ›')+'</p>',
   '',{label:title+'的学习方式与数据',blurb:title+'，'+basics+obtain,parent:'skills',over:'招式 #'+pad(id)+' · '+m.en+(m.alias?' · '+m.alias:''),icon:code?itemIcon(code,54):''});
 }
 page('items','道具获取与进化','items','<p>按地点、道具名或可进化的精灵查找。'+jump('../skills/','技能机与定点教学 ›')+'</p><div class="grid">'+rows(gearNames,n=>{
  const uses=evoUses(n),a=supplyRows(n).filter(e=>!e.machine);
  return '<a class="row" href="'+gearURL(n)+'" '+key([n,...a.map(e=>e.place),...uses.flatMap(e=>[name(e.from),name(e.to)])])+'><b>'+bagIcon(n,28)+' '+esc(n)+'</b><span>'+(uses.length?'进化 · ':'')+(a[0]?.place||'待核')+' ›</span></a>'
 })+'</div>','搜道具、地点或进化对象');
 for(const n of gearNames){
  const id=gearIDs.get(n),events=supplyRows(n).filter(e=>!e.machine),uses=evoUses(n);
  const hint=inOrder(itemRefs(n).filter(e=>!e.machine&&!events.includes(e)));
  const first=events[0],t=first?first.place+' · '+(first.note||howFound(first)):'获取记录待核，当前只有攻略线索。';
  const actual=itemIconIds.get(norm(n));
  const battle=battles.filter(b=>b.team.some(u=>actual&&u.itemId===actual));
  const note=uses.length?'可用于'+uses.map(e=>name(e.from)).join('、')+'进化。':'';
  page('item-'+id,n,'items/item/'+id,
   (first?lead('按攻略进度排列','<p>'+stage(first.before)+'　'+place(first.place)+'</p><p>'+esc(first.note||stockCost(first,n))+'</p>'):'')+
   block('进化用途',list(uses,e=>evLine(e,false)))+block('原文件获取记录',rows(events,e=>where(e,n)))+
   block('补充线索 · 未计入可得阶段',rows(hint,e=>where(e)))+
   (pageMoves.has(n)?'<p>'+linkMove(pageMoves.get(n),'同名招式 · '+n)+'</p>':'')+
   battleLinks(battle)+'<p>'+proof+'　'+lessons+'</p>',
   '',{label:n+'的获取地点'+(uses.length?'与进化用途':''),blurb:n+'。'+note+t,parent:'items',over:actual?'道具 #'+pad(actual):'剧情物品',icon:bagIcon(n,54)});
 }
 page('battles','关键对战阵容','battles','<p>按阶段查对手，或输入精灵名查它在哪些战斗登场。</p>'+
  rows(stageBook,s=>'<h2>'+stage(s.no)+'</h2><div class="grid">'+rows(stageFights(s),b=>'<a class="row" href="'+pathBattle(b.id)+'" '+key([b.name,b.badge,b.place,...b.team.map(v=>name(v.id))])+'><b>'+esc(b.name)+'</b><span>'+esc(b.badge)+' ›</span></a>')+'</div>'),'搜对手、地点或精灵');
 for(const b of battles){
  const s=stageByBattle.get(b.id),k=keyThreat(b),tip=pveBattle[b.id];
  const title=b.name+' · '+b.badge;
  page('battle-'+b.id,title,'battles/battle/'+b.id,
   '<p>'+stage(s.no)+'　'+place(b.place)+'</p>'+
   lead('本站对策 · 重点留意 '+name(k.mon.id)+'的'+k.move.name,'<p>'+esc(tip[0])+'</p><p>'+esc(tip[1])+'</p>'+jump('../../#team/vs/'+b.id,'用我的队伍试算 ›'))+
   '<h2>完整出场配置</h2><p class="muted">按 1.0 队伍编号列出。面板由等级等参数推算，试算结果不预测 AI 行动。</p>'+
   team(b)+'<p>'+proof+'</p>'+block('出场依据',b.sources.map(a=>source(a.url,a.label)).join('　'))+
   '<p>'+jump('../stage-'+s.no+'/','回到本段查可得精灵与道具 ›')+'</p>',
   '',{label:title+'阵容与打法',blurb:b.place+' · '+title+'。'+b.team.slice(0,6).map(m=>name(m.id)+' Lv.'+m.lv).join('、')+(b.team.length>6?' 等 '+b.team.length+' 只':'')+'。含道具、特性、配招和种族值。',parent:'battles',over:journeys[s.part]+' · '+b.place});
 }
}
