// Online HTML routes for slow connections. Use the same 1.0 data and calculations
// as the interactive app. Only the build runs Node. Browsing needs no JS or CSS requests.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2], 'fast');
fs.mkdirSync(out);
function save(page, html) {
  const dir = path.join(out, page);
  if (page) fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}
const context = vm.createContext({
  location:{protocol:'https:',href:'https://soulsilver-wiki.netlify.app/'}, URL,
  document:{querySelector:()=>({}),addEventListener(){}},window:{addEventListener(){}},
  hasSprite:id=>fs.existsSync(path.join(root,'assets/shiny',id+'.png')),
  save, iconCss: fs.readFileSync(path.join(root,'item-icons.css'),'utf8'),
  css: fs.readFileSync(path.join(__dirname,'quick.css'),'utf8')
});
const sources = fs.readFileSync(path.join(root,'index.html'),'utf8')
  .matchAll(/<script defer src="\.\/([\w./-]+\.js)/g);
const required = ['game','app','stages','roads','changes','battles','damage','vendor/gen4','player','pve','builds','item-icons','shiny','growth','adventure','trail','journey','supply','strategy'];
for(const [,name] of sources){
  if (name.startsWith('data/') || required.includes(name.slice(0,-3)))
    vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
}
for(const f of ['search.cjs','entries.cjs'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),context,{filename:f});
vm.runInContext('('+generate.toString()+')()', context);
console.log('HTML routes under /fast/ ready');

function generate(){
 const site = '绝对魂银';
 for(const s of stageBook){
  const line=trailStops[s.no-1];
  if(!line?.length||line.some(p=>!p)||line[line.length-1].name!==s.town)throw Error('Check itinerary '+s.no);
  for(const p of line){
   const road=roadsByName.get(p.name);
   if(road?.stage>s.no)throw Error('Road too early '+s.no+' '+p.name);
  }
 }
 for(const b of battles){
  const {mon,move}=keyThreat(b);
  if(!mon?.moveIds.includes(move.id))throw Error('Check threat '+b.id);
 }
 if(new Set(shinyGroups.map(shinyTask)).size!==38||new Set(battles.map(fightTask)).size!==50||
    Object.keys(lessonData.egg).length!==198||!lessonData.egg[339].includes(349)||!lessonData.egg[194].includes(105)||
    lessonData.price[80]!==2100||spotlights31.length!==12)throw Error('Check journal and lesson tables');
 if(Object.keys(lessonData.offers).length!==38||
    Object.entries(lessonData.offers).some(([k,data])=>{
     const [bank,item]=k.split('/').map(Number);
     return !events.some(e=>e.script===bank&&e.itemIds?.includes(item)&&e.machine==='技能机')||data[0]<=0;
    }))throw Error('Check scripted TM prices');
 if(lessonData.offers['903/371'][0]!==6000||lessonData.offers['903/362'][0]!==10000||
    lessonData.offers['903/340'][0]!==4000)throw Error('Recheck Goldenrod game corner');
 const eq=supplyRows('地震').find(e=>e.machine==='技能机'&&e.before);
 if(eq?.before!==9||eq.place!=='27号道路'||!eq.note.includes('40,000'))throw Error('Check TM26 script against the shop, not the base price');
 for(const e of events){
  if(e.before&&(e.pokemon.length||e.items.length)&&(!primaryRecord(e)||e.detached))
    throw Error('Stage needs game evidence · '+e.place+' '+e.items.join());
  if(e.machine==='定点教学'&&e.items.some((n,i)=>skills[e.teachIds[i]-1].name!==n))
    throw Error('Check tutor move · '+e.place);
  if(e.machine&&e.machine!=='定点教学'&&e.items.some((n,i)=>itemIconIds.get(norm(n))!==e.itemIds[i]))
    throw Error('Check machine ID · '+e.place);
 }
 for(const [name,r] of Object.entries(tacticRoutes)){
  if(!events.some(e=>primaryRecord(e)&&e.place===r.place&&e.method===r.method&&e.before===r.before&&
      e.pokemon.includes(r.root)&&(!r.encounter||e.note===r.encounter)))throw Error('Check route for '+name);
 }
 for(const [i,t] of tacticPlans.entries()){
  const opponent=battles[i].team.find(m=>t.rom===m.rom&&t.slot===m.slot);
  if(!opponent?.moveIds.includes(t.move))throw Error('Check tactic for '+battles[i].name);
 }
 // Catch missing disc numbers and mismatches between script rewards and the shared sheet.
 const ids=Object.keys(machines).map(code=>itemIconIds.get(norm(code))).sort((a,b)=>a-b);
 if(ids.length!==100||ids.some((id,i)=>id!==328+i))throw Error('Check TM/HM icon IDs');
 for(const [,,,name,id] of scriptItems){
  if(itemIconIds.get(norm(name))!==id)throw Error('Check item icon '+name+' #'+id);
 }
 const jump=(href,label)=>`<a href="${esc(href)}">${label}</a>`;
 const source=(url,label)=>/^https:\/\//.test(url||'')?`<a rel="noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`:'';
 const rows=(list,fn)=>list.map(fn).join('');
 const name=id=>dex[id-1].name;
 const mon=(id,label=name(id))=>jump(pathMon(id),esc(label));
 const place=n=>byPlace[n]?jump('../place-'+byPlace[n].id+'/',esc(n)):esc(n);
 const chips=list=>`<div class="chips">${list.join('')}</div>`;
 const tag=(s)=>`<span class="tag">${esc(s)}</span>`;
 const panel=(title,body,open=false)=>`<details${open?' open':''}><summary>${title}</summary>${body}</details>`;
 const stats=(values)=>`<div class="stats">${rows(values,(v,i)=>`<span>${axes[i]}<b>${v}</b></span>`)}</div>`;
 function page(route,title,full,body,filter='',info=null){
   const {meta,crumbs}=searchMeta(route,title,info);
   const prefix=route?'../':'./';
   const home=prefix+'../';
   const jumpFull=jump(home+'#'+full,'互动版 ↗');
   const here=route?'fast/'+route+'/':'fast/';
   const mirror='https://soulsilver-wiki.pages.dev/'+(info?'#'+full:here);
   const index=jump(prefix,'阶段备战')+jump(prefix+'atlas/','精灵分布')+jump(prefix+'dex/','改版图鉴');
   const cssHere=(css+iconCss.replace('./assets/',home+'assets/')).replaceAll('\n','');
   const find=filter?`<label hidden id="finder"><input aria-label="${filter}" type="search" placeholder="${filter}"><span id="total"></span></label>`:'';
   const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101932"><link rel="icon" href="${home}assets/ball.svg">
${meta}<style>${cssHere}</style></head><body>
<header><div><strong>${site} <small>THE END 1.0</small></strong>${jumpFull}</div><nav>${index}</nav></header>
<main><div class="crumbs">${crumbs}</div><div class="entryHead">${info?.icon||''}<div>${info?.over?'<small class="eyebrow">'+esc(info.over)+'</small>':''}<h1>${esc(title)}</h1></div></div>${find}${body}
<footer><div class="also">${[['','阶段'],['atlas','地图'],['dex','图鉴'],['changes','改动'],['skills','招式'],['items','道具'],['battles','对战'],['quiz','问答']].filter(([r])=>route!==r).map(([r,t])=>jump(prefix+(r?r+'/':''),t)).join('')}</div><b>资料与说明</b>　${jump(home+'#checks','原文件核对记录')}<p>优先依据 fevwind 上传的《${qqFiles.game[0]}》。群文件没有公开直链。进度含路线推定，对策为本站分析，互斥选项不能同时取得。</p>
${source(src.release,'作者发布帖')}　${jump(home+'#sources/qq/4','原文件记录')}　${jump(home+'#sources','全部来源')}
<p>${jump(prefix,'阶段目录')}　${jump(home+'about/','站长的话')}　<a id="switch" href="${mirror}">${info?'备用互动版':'切换线路'}</a>　${jump(home+'#feedback','建议与纠错')}</p></footer></main>
<script>
(function(){
 var alt=document.getElementById('switch');
 if(location.hostname==='soulsilver-wiki.pages.dev')alt.href='https://soulsilver-wiki.netlify.app/${here}';
 if(!alt.hash)alt.onclick=function(){this.hash=location.hash};
 var box=document.getElementById('finder');
 if(!box)return;
 var input=box.querySelector('input'),entries=document.querySelectorAll('[data-key]');
 function update(){
  var q=input.value.toLowerCase().replace(/[ #]/g,'').replace(/号路/g,'号道路'),n=0;
  for(var i=0;i<entries.length;i++){
    var e=entries[i],road=e.getAttribute('data-road'),num=road&&q.match(/^([0-9]+)(?:号(?:道路)?)?$/);
    e.hidden=num?+road!==+num[1]:e.getAttribute('data-key').indexOf(q)<0;
    if(!e.hidden)n++;
  }
  document.getElementById('total').textContent=n?'找到 '+n+' 条':'未找到，换个关键词试试';
 }
 box.hidden=false;input.oninput=update;
 window.addEventListener('hashchange',function(){input.value='';update()});
})();
</script></body></html>`;
   save(route,html);
 }
 if(pveBattle.length!==battles.length||pveBattle.some(t=>t.length!==2||!t.every(Boolean))||stageBook.length!==27 || battles.length!==50 || dex.length!==493 ||
    new Set(stageBook.flatMap(s=>stageFights(s).map(b=>b.id))).size!==battles.length)
   throw Error('Review coverage before publishing');
 for(const b of battles){
  const targets=pveTargets[b.id];
  if(targets?.length!==tacticPlans[b.id].options.length||targets.some(n=>!b.team[n-1]))throw Error('Bad example slots for '+b.name);
 }
 // Regression: use stored Gen IV stages once. Simple doubles speed and one
 // Intimidate cancels the Attack gained from one Dragon Dance.
 const fish=ssUnit(340,83,{ability:'单纯',iv:Array(6).fill(15)});
 const cat=ssFoe(battles[25].team.find(t=>t.id===405));
 const plain=ssHit(fish,{...cat,on:false},89);
 const danced=ssHit({...fish,boost:[0,1,0,0,0,1]},cat,89);
 if(danced.as!==plain.as*2||danced.lo!==plain.lo||danced.hi!==plain.hi)
  throw Error('Check Gen IV Simple, speed and Intimidate');
 // The interactive stage view and the HTML pages must group the same one-time events.
 for(const g of stageChoices){
  if(g.ids.length!==(g.quiz?quizSpecies.length:g.partners?5:3)||g.rows.some(e=>e.place!==g.rows[0].place||e.before!==g.rows[0].before))
   throw Error('Check exclusive event #'+g.script);
 }
 if(events.some(e=>(e.method==='问答'||e.gift&&/选/.test(e.choice))&&!stageChoiceFor.has(e)))
  throw Error('Unmapped exclusive event');
 function pickGroup(g){
  const e=g.rows[0];
  const options=g.quiz?jump('../quiz/','选择目标，查询答案 ›'):g.partners?
   rows(g.ids,id=>{
    const {lead,item}=partnerRewards.get(id);
    return `<div>${name(lead)}首发 → ${mon(id)}　${itemIcon(item,20)}${esc(item)}</div>`;
   }):g.ids.map(id=>mon(id)).join('　/　');
  return `<article><b>${g.title}</b>　${tag(g.ids.length+' 选 1')}
   <p>${place(e.place)}　${g.note}</p>${options}
   <div><small>${jump('../../#sources/qq/4','1.0 原文件')} · ${zoneRef(e)}</small></div></article>`;
 }
 const rank=stageBook.map(s=>byCheckpoint(s.no));
 // Compare the first-obtainable calculation against every previous checkpoint, before any UI filters.
 const seenRegular=new Set();
 for(const [i,r] of rank.entries()){
  const no=i+1,current=stageNewMons(r,no),prev=rank[i-1];
  for(const [id,records] of r.mons){
   const now=records.some(e=>e.before===no&&!specialMon(e));
   if(current.ordinary.has(id)!==(now&&!prev?.regular.has(id))||
      current.repeats.has(id)!==(now&&!!prev?.regular.has(id))||
      current.special.has(id)!==records.some(e=>e.before===no&&specialMon(e)&&!stageChoiceFor.has(e)))
    throw Error('Check new stage species #'+id+' at '+no);
  }
  for(const [id,records] of current.ordinary){
   if(seenRegular.has(id)||records.some(e=>specialMon(e)||e.before!==no))throw Error('Repeated regular species #'+id);
   seenRegular.add(id);
  }
  for(const [id,path] of r.regular){
   if(specialMon(path.source)||path.first!==(prev?.regular.get(id)?.first||no))
    throw Error('Check first regular stage #'+id+' at '+no);
  }
  if(current.groups.length!==stageChoices.filter(g=>g.rows[0].before===no).length)
   throw Error('Missing choice group at '+no);
 }
 if(roadsByName.size!==47||places.filter(p=>/^\d+号道路$/.test(p.name)).some(p=>!roadsByName.has(p.name)))
  throw Error('Check road coverage');
 for(const r of roadBook){
  if(!byPlace[roadTitle(r)]||!r.trace.length||!stageOf(r.stage)||r.visits.some(([n])=>n<=r.stage||!stageOf(n))||
     roadMethods(r).some(([n])=>n<r.stage))throw Error('Road checkpoint '+r.n);
 }
 const earliestMethod=(n,how)=>roadMethods(roadsByName.get(n+'号道路')).find(([,methods])=>methods.split('、').includes(how))?.[0];
 for(const [n,how,stage] of [[46,'步行',1],[46,'头锤',7],[32,'步行',1],[32,'冲浪',6],[42,'破旧钓竿',2],[42,'好钓竿',3],[42,'步行',4],[44,'好钓竿',4],[44,'步行',6],[45,'步行',5],[45,'冲浪',6],[8,'步行',10],[18,'步行',12],[21,'步行',16],[28,'步行',19]]){
  if(earliestMethod(n,how)!==stage)throw Error('Encounter progression '+n+how);
 }
 if(!rank[0].regular.has(403)||!rank[0].regular.has(172)||!rank[4].regular.has(227)||
    !events.some(e=>e.place==='46号道路'&&e.held?.includes(27)&&e.before===1))
  throw Error('Check first access at 46 and 45');
 // The page, dex and training guide must agree at every checkpoint.
 for(const s of stageBook){
  const cap=Math.max(...battles[s.battle].team.map(m=>m.lv));
  for(const p of dex){
   const path=pathFor(p.id,s.no),ready=!!path&&path.first<=s.no;
   if(ready!==rank[s.no-1].earliest.has(p.id))throw Error('Guide availability '+s.no+'/'+p.id);
   if(!ready)continue;
   const form=trainForm(path,cap);
   for(const v of movesAt(form.id,s.no,cap,form.lv)){
    const ok=v.site
     ?v.site.before&&v.site.before<=s.no&&compat[form.id].some(code=>machines[code]===v.m.id)
     :v.lv<=cap&&learnset[v.from||form.id].some(([lv,mid])=>mid===v.m.id&&lv===v.lv);
    if(!ok)throw Error('Guide move '+s.no+'/'+p.id+'/'+v.m.name);
   }
  }
 }
 if(trainingRoles(94).join()!=='过渡,终端,轮椅'||trainingRoles(470).includes('轮椅')||
   !buildExtras(340).some(e=>e.egg===339&&e.m.name==='龙之舞')||
   !movesAt(405,7,47,30).some(v=>v.from===403&&v.m.name==='伏特替换'))
   throw Error('Check role filters, egg moves and earlier evolutions');
 const azalea=stageNewMons(rank[5],6);
 if(!azalea.repeats.has(7)||!azalea.repeats.has(195)||!azalea.ordinary.has(114)||
    !stageNewMons(rank[4],5).groups.some(g=>g.quiz&&g.ids.includes(114))||
    rank[4].regular.has(114)||rank[4].regular.has(465)||!rank[5].regular.has(465)||
    rank[4].regular.has(113)||rank[5].regular.has(113))
  throw Error('Check surfing, evolution, held items and Blackthorn quiz separation');
 function stageMons(r,no){
  const current=stageNewMons(r,no),earlier=stageMonList(r.mons,e=>e.before<no);
  const list=(map,repeated=false)=>'<ul>'+rows([...map],([id,records])=>{
   const e=records[0],path=r.regular.get(id);
   const previous=repeated?'<br>'+jump('../stage-'+path.first+'/',esc(firstMonRoute(path))):'';
   return `<li>${mon(id)}　<small>${place(e.place)} · ${esc(e.how||e.method)}${e.documented?'':' · 推定'}${records.some(e=>e.shiny)?' · '+shineLink(shinyFor(id)):''}${previous}</small></li>`;
  })+'</ul>';
  const special=part=>rows(part.groups,pickGroup)+(part.special.size?'<h3>定点与固定闪光 · '+part.special.size+' 种</h3>'+list(part.special):'');
  const specials=special(current);
  return panel('常规新增 · '+current.ordinary.size+' 种',
   (current.ordinary.size?list(current.ordinary):'<p>本段暂无常规新增。</p>')+
   (current.repeats.size?panel('此前可得，本段另有途径 · '+current.repeats.size+' 种',list(current.repeats,true)):''),
   no>1&&current.ordinary.size<12&&!!current.ordinary.size)+
   (specials?panel('本段特殊获取 · 限选 '+current.groups.length+' 组 · 定点与固定闪光 '+current.special.size+' 种',specials,true):'')+
   (earlier.ordinary.size?panel('此前常规获取 · '+earlier.ordinary.size+' 种',list(earlier.ordinary)):'')+
   (earlier.groups.length||earlier.special.size?panel('此前特殊获取',special(earlier)):'');
 }
 const key=parts=>`data-key="${esc(norm(parts.join(' ')))}"`;
 // 定点战以明确的异色分支计数。同一事件的不同等级保留在一张卡里。
 if(shinyGroups.length!==38||shinyGroups.filter(g=>g.e.lead).length!==22||
    shinyGroups.filter(shinySix).length!==8||
    shinyGroups.some(g=>!g.e.shiny.offset||!g.e.script||g.e.method==='问答')||
    shinyFor(248)?.id!==246||shinyFor(248).e.shiny.iv||shinyFor(426).e.shiny.level!==70||
    shinyFor(482)||shinyFor(87)||shinyFor(130).rows.length!==2)
  throw Error('Check fixed shiny event coverage and IVs');
 for(const g of shinyGroups)if(!hasSprite(g.id))throw Error('Missing shiny sprite #'+g.id);
 const shineLink=g=>jump('../shiny/#s'+g.id,'定点闪光 · '+name(g.id)+' · '+shinyIV(g.e));
 page('shiny','定点闪光','guide/shiny',`<p>${shinyGroups.length} 种。指定队首取首只可战的宝可梦。进度待核的事件列在最后。</p>
  <p>${jump('../quiz/','烟墨异色问答 · '+quizSpecies.length+' 选 1 ↗')}</p><div class="grid">`+
  rows(shinyGroups,g=>{
   const {e,id}=g;
   const evidence=g.rows.map(v=>zoneRef(v)+' · 偏移 '+v.shiny.offset).join(' / ');
   const iv=e.shiny.iv?' · 交换表 #'+e.shiny.trade:'';
   return `<article id="s${id}" ${key(shinyTerms(g))}><b>${mon(id)}　${shinyLevel(g)}</b>　${tag(shinyIV(e))}
    <p>${place(e.place)} · ${e.before?jump('../stage-'+e.before+'/',stageOf(e.before).name+'战前')+(e.documented?'':'（推定）'):'进度待核'}</p>
    <p>${e.lead?'首只可战为 '+shinyLead(e)+' 时必闪':shinyKind(e)}　${esc(shinyNote(g))}</p>
    ${id===246?'<p>幼基拉斯'+shinyPath(id)+'</p>':''}
    <small>${jump('../../#sources/qq/4','原文件')} · 地图 ${e.shiny.map} · ${evidence}${iv}</small></article>`;
  })+'</div><p>定点战个体随机。交换与托付按原文件的个体值表核对。'+jump('../../#guide/shiny','分支与个体值说明 ↗')+'</p>',
   '搜进化形、地点、队首或 6V');
 page('spotlight','在绝银里翻身的宝可梦','spotlight',
  '<p>第四世代与 1.0 的基础数值由表格对比得出，战术为本站分析。</p>'+
  rows(spotlights31,([id,topic,title,analysis])=>{
   const p=dex[id-1],c=changeFor(p),author=designNotes[id];
   return `<article ${key([id,p.name,p.alias,topic,title,analysis,...p.abilities])}><h2>${mon(id)} · ${title}</h2>
    <p>${topic} · ${p.abilities.join(' / ')} · 总和 ${sum(c.old.stats)} → ${sum(p.stats)}</p>${stats(p.stats)}
    <p><b>本站分析</b>　${analysis}</p>${author?'<p>作者说明摘要　'+author[1]+' '+source(src.first,'原帖')+'</p>':''}
    ${jump('../../#dex/pokemon/'+id,'查培养与来源 ›')}</article>`;
  }),'搜玩法、特性或精灵名');
 page('skills','招式与机器','skills','<p>按原文件学习表查询，机器与定点教学单独列出。'+source(sourceScript,'读取脚本')+'</p>'+
  rows(skills,m=>{
   const {level,egg,tutor}=howLearn(m.id);
   const ways=supplyRows(m.name).filter(e=>e.machine);
   const code=machineTitle(m.name);
   const lists=[['升级',level.map(v=>name(v.id)+' Lv.'+v.lv)],['遗传',egg.map(name)],['教学标记',tutor.map(name)],['机器兼容',code?machineUsers(code).map(p=>p.name):[]]];
   return `<article id="m${m.id}" ${key([m.name,m.alias,m.type,pad(m.id),code,m.en])}><b>${jump(pathMove(m.id),[code,m.name].filter(Boolean).join(' '))}</b> · ${m.type} · ${m.category}
    <p>威力 ${m.power??'—'}　命中 ${m.accuracy??'—'}　PP ${m.pp}</p>
    ${rows(ways,e=>`<p>${place(e.place)}　${e.machine}　${e.before?'第 '+e.before+' 段推定':'进度待核'} · ${esc(e.note)}　${stockCost(e,m.name)} · ${esc(zoneRef(e))}</p>`)}
    ${panel('学习条件',rows(lists,([t,a])=>a.length?'<p><b>'+t+'</b>　'+a.join('、')+'</p>':'')+'<small>教学标记仅对应常规兼容表，另查特殊脚本。</small>')}
    ${jump('../../#skills/move/'+m.id,'查队内适配与来源 ›')}</article>`;
  }),'搜招式、属性或 TM 编号');
 const op=`<div class="also">${jump('battles/','关键对战')}${jump('items/','道具获取')}${jump('changes/','种族值改动')}${jump('quiz/','烟墨异色问答')}</div><p>${jump('spotlight/','改版特色专题')}　${jump('skills/','招式与机器')}</p><p>${jump('shiny/','定点闪光 · 38 种与获取条件 →')}</p><p>选下一场挑战，直接查看对手阵容、道具和四个招式。</p>`;
 page('','阶段备战','stages',op+rows(journeys,(j,i)=>`<h2>${j}</h2><div class="grid">${rows(stageList(i),s=>`<a class="row" href="stage-${s.no}/" ${key([s.town,s.label,s.name,...stageFights(s).map(b=>b.name)])}><strong><small>${pad(s.no,2)}</small>　${s.name}</strong><span>${s.town}　›</span></a>`)}</div>`),'搜对手、城镇或道馆');
 const itemText=(n,t=false)=>gearURL(n,t)?jump(gearURL(n,t),esc(n)):esc(n);
 function team(b){
  return rows(boardGroups(b),g=>`<h3>${b.team.some(m=>m.rom!==g.id)?esc(battleTrainers[g.id]||b.name)+' · ':''}训练家 #${g.id}</h3><div class="grid">${rows(g.indices,i=>{
   const m=b.team[i],u=ssFoe(m),d=ssDex(u),raw=ssMon(u).rawStats;
   const moves=Array.from({length:4},(_,i)=>m.moveIds[i]?jump(pathMove(m.moveIds[i]),skills[m.moveIds[i]-1].name):'空位');
   return `<article><strong>${mon(m.id,memberName(m))}　Lv.${m.lv}</strong>　${tag(d.types.join(' / '))}
   <p>特性　${esc(u.ability)}${m.ability?'':'（推算）'}<br>道具　${itemIcon(u.item)}${itemText(romItems[u.item]||'无道具')}</p>
   <div class="moves">${rows(moves,n=>`<b>${n}</b>`)}</div>
   <small>推算面板 · ${ssNLabel[u.nature]} · 个体 ${u.iv[0]}</small>${stats(ssStats.map(k=>raw[k]))}
   <small>种族值</small>${stats(d.stats)}${m.conflict?`<p>${esc(m.conflict)}</p>`:''}</article>`;
  })}</div>`);
 }
 const roadPanel=r=>`<p>${jump('../stage-'+r.stage+'/',roadWhen(r.stage))} · 按流程推定</p>
  <p>${r.tip}</p>${rows(r.visits,([n,t])=>`<p>${stageOf(n).name}前 · ${t}</p>`)}
  <small>${rows(roadMethods(r),([n,t])=>`第 ${n} 段 · ${t}<br>`)}</small>
  ${panel('地图连接与剧情依据',`<p>${r.proof}</p><small>${r.trace.join('<br>')}</small>
  <p>${jump('../../#sources/qq/4','1.0 原文件')}　${source(roadAuditURL,'核对脚本')}</p>`)}`;
 const roadBrief=no=>{
  const {first,later}=roadsAt(no);
  const part=list=>rows(list,([r,t])=>`<p>${place(roadTitle(r))}　${t}</p>`);
  return first.length+later.length?panel('本段道路 · 沿途与回访',part(first)+(later.length?'<b>回访与后续通路</b>'+part(later):'')+jump('../roads/','所有道路与依据 ›')):'';
 };
 page('roads','道路开放时间','roads',`<p>共 47 条道路。按常规流程推定，关都顺序可变。到达道路后，草地、钓点和水面各有条件。</p>${rows([...roadBook].sort((a,b)=>a.n-b.n),r=>`<article data-road="${r.n}" ${key([roadTitle(r),r.tip,r.proof,...r.visits.map(v=>v[1]),...roadMethods(r).map(v=>v[1])])}><h2>${place(roadTitle(r))}</h2>${roadPanel(r)}</article>`)}`,'查路号、城镇或条件');
 for(const s of stageBook){
  const fights=stageFights(s),r=rank[s.no-1],prev=rank[s.no-2];
  function available(k,title){
   const fresh=[],old=[];
   for(const [v,records] of r[k]){
    const label=bagIcon(v,24,k==='tutor')+esc([k==='tutor'?'':machineTitle(v),v].filter(Boolean).join(' '));
    const route=records[0],where=route.place,href=gearURL(v,k!=='gear');
    (prev&&prev[k].has(v)?old:fresh).push(`<li>${href?jump(href,label):label}　<small>${place(where)}${route.documented?'':' · 推定'}${route.choice?' · '+esc(route.choice):''}</small></li>`);
   }
   const list=(t,a)=>a.length?`<h3>${t} · ${a.length}</h3><ul>${a.join('')}</ul>`:'';
   return panel(title+' · '+r[k].size,list('本段新增',fresh)+list('此前可得',old));
  }
  const nav=chips(fights.map(b=>jump('#b'+b.id,b.name)));
  const card=b=>`<section id="b${b.id}"><h2>${jump(pathBattle(b.id),esc(b.name))}　${tag(b.badge)}</h2>
  <p>本站提醒 · ${name(keyThreat(b).mon.id)} · ${keyThreat(b).move.name}　${jump('../../#team/vs/'+b.id,'用我的队伍试算 ›')}</p>
  ${team(b)}<p><b>本站对策</b>　${esc(pveBattle[b.id][0])}</p><p>${esc(pveBattle[b.id][1])}</p>
  <small>出场依据　${b.sources.map(a=>source(a.url,a.label)).join('　')}</small></section>`;
  page('stage-'+s.no,s.name+'战前 · '+s.label,'stages/'+s.no,
   `<p>${journeys[s.part]} · ${s.label} · ${place(s.town)}</p>
   ${fights.length>1?nav:''}
   <p>${esc(s.path)}</p><p>${trailStops[s.no-1].map(p=>place(p.name)).join(' → ')}</p>${roadBrief(s.no)}
   ${fieldPicks[s.no]?panel('本段可抓与可培养 · 本站建议',rows(travelPicks(s,r).filter(v=>v.fresh&&fieldPicks[s.no].some(x=>x[0]===v.id)),v=>`<p><b>${mon(v.id)}</b> · ${place(v.path.source.place)}<br>${esc(v.reason)}</p>`)):''}
   ${panel('推荐伙伴 · 本站分析',rows(s.picks,([id,why,note])=>`<p><b>${mon(id)} · ${esc(why)}</b><br>${esc(note)}</p>`))}
   <p class="muted">常规新增按图鉴编号去重，此前可通过常规途径进化获得的也会排除（不限级推算）。问答、限选、定点与固定闪光单列，不影响常规首获。每种列一处地点。</p>
   ${stageMons(r,s.no)}${available('gear','道具')}${available('machines','技能机与秘传机')}${available('tutor','定点教学')}
   ${rows(fights,card)}
   <nav>${s.no>1?jump('../stage-'+(s.no-1)+'/','‹ 上一阶段'):''}${s.no<27?jump('../stage-'+(s.no+1)+'/','下一阶段 ›'):''}</nav>`);
 }
 const idsAt=p=>unique(wildIndex[p.id].flatMap(e=>e.pokemon));
 const spotsById=new Map(dex.map(p=>[p.id,[]]));
 for(const p of places)for(const id of idsAt(p))spotsById.get(id).push(p);
 page('atlas','精灵分布','atlas',`<p>输入精灵名反查地点，或按地点查看遭遇条件。　${jump('../roads/','道路开放时间 ›')}</p>`+
  rows(regions,(reg,i)=>`<h2>${reg}</h2><div class="grid">${rows(places.filter(p=>p.region===i),p=>{
   const ids=idsAt(p);
   return `<a class="row" href="../place-${p.id}/" ${key([p.name,...p.aliases,...ids.map(name)])}><strong>${p.name}</strong><span>${ids.length||'—'} 种 ›</span></a>`;
  })}</div>`),'搜精灵或地点，如咩利羊');
 for(const p of places){
  const records=eventsOf(p);
  const show=e=>{
   const trail=[zoneRef(e),e.before?stageOf(e.before).name+'前'+(e.documented?' · 流程记录':' · 推定'):'进度待核',e.gate,e.choice].filter(Boolean).map(esc).join(' · ');
   const names=rows(e.pokemon,id=>`<li>${mon(id)} <small>${slotInfo(e,id)}</small></li>`);
   return `<article><b>${esc(e.method||howFound(e))}</b>　${e.shiny?shineLink(shinyFor(e.pokemon[0]))+'　':''}${esc(e.note||'')}<p>${e.items.map(n=>bagIcon(n,24,e.machine==='定点教学')+itemText(n,!!e.machine)).join('、')}</p>${names?'<ul>'+names+'</ul>':''}
   <small>${trail}　${primaryRecord(e)?jump('../../#sources/qq/4','1.0 原文件'):source(e.url,'攻略原文')} ${source(e.support,'辅助资料')} ${source(e.routeURL,'实况')}</small></article>`;
  };
  page('place-'+p.id,p.name,'atlas/place/'+p.id,`<p>${esc(p.desc)}　${p.neighbors.map(place).join(' · ')}</p>
   ${roadsByName.has(p.name)?'<h2>怎么到这里</h2>'+roadPanel(roadsByName.get(p.name)):''}
   <h2>精灵分布 · ${idsAt(p).length} 种</h2>
   <p class="muted">百分比为对应条件下的基础槽位占比。问答及赠送等可能互斥。</p>
   ${rows(wildIndex[p.id],show)||'<p>尚无已收录的获取记录。</p>'}
   <h2>其他道具与事件</h2>${rows(records.filter(e=>!e.pokemon.length),show)||'<p>暂无记录。</p>'}`);
 }
 const guides=new Map(buildPlans.map(r=>[r[0],r]));
 for(const [id,[,,,ability,,names]] of guides){
  const moves=names.split(' ');
  const supported=k=>machines[k]?compat[id].includes(k):learnset[id].some(([,m])=>skills[m-1].name===k)||
    pveInherited(id).some(e=>e.m.name===k)||buildSpecialMoves.some(([pid,m])=>pid===id&&skills[m-1].name===k);
  if(!dex[id-1].abilities.includes(ability)||(buildGuides[id]&&moves.length!==4)||new Set(moves).size!==moves.length||moves.length>4||!moves.every(supported))
   throw Error('Check ability and moves for featured Pokémon #'+id);
 }
 if(![15,94,248,405].every(id=>guides.has(id))||!guides.get(94)[1].includes('通关轮椅')||
    pveRoleName(94)!=='过渡＋终端'||![92,93].every(id=>compat[id].includes('TM30')))
  throw Error('Check featured progression guides');
 const rowTitle=id=>guides.get(id)[2];
 const featured=tag=>chips(Array.from(guides.values()).filter(row=>row[1].split(' ').includes(tag)).map(([id])=>mon(id,name(id)+' · '+(buildGuides[id]?.label||rowTitle(id)))));
 function guide(id){
  const g=buildGuides[id]||{steps:[],route:'',swap:''};
  const plan=buildProfile(dex[id-1]);
  if(!plan.moves.length||!dex[id-1].abilities.includes(plan.ability))throw Error('Check PVE profile '+id);
  const how=v=>itemIcon(v.code)+v.m.name+' '+(v.source==='进化前'?v.how:v.source||v.code||'Lv.'+v.levels.join('/'));
  const labels=plan.moves.map(how).join(' ／ ');
  const route=pathFor(id);
  const origin=route?'<p>'+jump('../stage-'+route.first+'/',esc(firstMonRoute(route)))+'</p>':'<p>获取进度待核</p>';
  if(!guides.has(id))return origin+panel('本站分析 · '+plan.title,`<p>${plan.advice}</p><p>${plan.ability} · ${labels}</p>`);
  const timing=rows(pveRoles[id]||[],t=>t?'<p>'+t+'</p>':'');
  const [,tags,title,ability,advice,names,battle,tip]=guides.get(id);
  const lessons=buildSpecialMoves.filter(a=>a[0]===id&&!a[6]).map(([,mid,where,cost,bank,entry])=>`<p>${skills[mid-1].name} · ${place(where)} · ${cost}（脚本 #${bank} / ${entry}）</p>`).join('');
  const more=`${timing}<p>${advice}</p>${rows(g.steps,t=>'<p>'+t+'</p>')}<b>${labels}</b><p>${g.swap}</p>${lessons}
    <p>${battles[battle].name} · ${tip}</p><small>${g.proof||''} ${rows(g.refs||[],([url,t])=>source(url,t))} ${jump('../../#sources/qq/4','游戏原文件')}</small>`;
  return origin+`<p><b>${ability} · ${title}</b><br>${g.route}</p>`+panel('本站推荐 · '+(trainingRoles(id).join('＋')||tags.split(' ')[0]||'精选')+' · 配招与打法',more);
 }
 page('dex','改版图鉴','dex',`<h2>通关轮椅 · 本站推荐</h2>${featured('通关轮椅')}
  ${['过渡','过渡＋终端','终端'].map(t=>panel(t,chips(buildPlans.filter(([id])=>pveRoleTags(id).includes(t)).map(([id])=>mon(id))))).join('')}
  ${panel('灵活补位',featured('灵活补位'))}<p>默认形态 · 括号内为相对第四世代的种族值总和增减。${source(src.dex,'对照资料')}</p><div class="grid">`+
  rows(dex,p=>{
    const c=changeFor(p),spots=spotsById.get(p.id);
    return `<article id="p${p.id}" ${key([pad(p.id),p.name,p.alias,p.en,...p.types,...p.abilities,...(guides.has(p.id)?[buildGuides[p.id]?.keys||'',...pveRoleTags(p.id),...guides.get(p.id).slice(1,6)]:[])])}><small>#${pad(p.id)}</small>　<strong>${mon(p.id)}</strong>　${tag(p.types.join(' / '))}
    <p>${p.abilities.join(' / ')}　合计 ${sum(p.stats)}${c.stats?'（'+signed(c.net)+'）':''}</p>${stats(p.stats)}
    ${c.stats?'<small>原版</small>'+stats(c.old.stats):''}
    ${jump(pathMon(p.id),'查进化、配招与获取 ›')}${guide(p.id)}${shinyFor(p.id)?'<p>'+shineLink(shinyFor(p.id))+'</p>':''}<p>${spots.length?spots.map(a=>place(a.name)).join(' · '):'未收录直接获取地点'}</p>${jump('../../#dex/pokemon/'+p.id,'互动图鉴 ↗')}</article>`;
  })+'</div>','搜精灵、编号、特性或龙舞');
 entries({page,jump,source,rows,name,mon,place,chips,tag,panel,stats,key,team,guide,guides,shineLink,itemText});
}
