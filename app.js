'use strict';
// 线上链接沿用当前站点和部署目录，不携带预览参数。
const publicSiteBase=location.protocol==='https:'?new URL('./',location.href).href:'https://ivylyx.github.io/absolute-soulsilver-wiki/';
const $ = (q, root=document)=>root.querySelector(q);
const $$ = (q, root=document)=>[...root.querySelectorAll(q)];
const ic=(name,size=18)=>`<svg class="ic" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.circle}</svg>`;
const ball=(size=18)=>`<svg class="ic" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="3.3"/><path d="M2.5 12h6.2m6.6 0h6.2"/></svg>`;
const pad=(n,d=3)=>String(n).padStart(d,'0');
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().trim().replace(/[\s#·-]/g,'');
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const unique=a=>[...new Set(a)];
function read(key,d){try{return JSON.parse(localStorage.getItem(key))??d}catch{return d}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
const external=(url,text)=>`<a class="external" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}${ic('arrow-up-right',14)}</a>`;
const regions=['城都','关都'], kinds=['城镇','道路','特殊地点'];
const pages={
  spotlight:['改版特色','sparkles','SPOTLIGHT','改版里的新玩法与作者留下的设计说明。'],
  home:['冒险手册','book-open','ADVENTURE','跟着主线走，找伙伴，准备下一场对战。'],
  team:['我的队伍','panels-top-left','MY PARTY','选定对手，用自己的六只宝可梦检查弱点、对位和战前补强。'],
  calc:['伤害计算','zap','DAMAGE CALCULATOR','按 The End 1.0 的数值与属性相克，估算双方的伤害和速度。'],
  collection:['收集成就','star','COLLECTION','记录已拥有的宝可梦、道具和技能机，追踪未完成的目标。'],
  alerts:['行前提醒','flag','FIELD NOTES','出发前，查一查容易错过的选择、回访条件和疑似异常。'],
  explore:['探索清单','book-marked','EXPLORATION LOG','勾选完成的项目，按进度安排下一次回访。'],
  roads:['道路开放时间','map','ROUTE ACCESS','查入口、草丛和水域分别何时能到，或按当前进度安排回访。'],
  atlas:['精灵分布','map','ENCOUNTER MAP','点击地图查看当地宝可梦，或按名字反查获取地点。'],
  dex:['改版图鉴','ball','POKÉDEX','对照第四世代原版，查看种族值、特性与属性的变化。'],
  stages:['阶段备战','swords','BATTLE GUIDE','选定下一场挑战，查找战前能获得的伙伴、道具和技能机。'],
  battles:['关键对战','swords','TRAINER BATTLES','查看对手阵容、关键招式和应对思路，回看实况中的战斗。'],
  skills:['招式一览','zap','MOVES','对照第四世代招式，查看 The End 1.0 游戏文件中的数值调整。'],
  items:['道具查询','backpack','ITEMS','查找关键道具、招式学习器和进化道具的获取方式。'],
  guide:['流程攻略','book-open','WALKTHROUGH','从若叶镇到白银山，按实况进度查找剧情和对战提示。'],
  checks:['文件核对','book-open','DATA CHECKS','查看 1.0 配置里的疑似异常、实机核对方法和资料修订。'],
  trainers:['训练家队伍','swords','TRAINER INDEX','按游戏内编号检索每支队伍，逐格查看招式和携带物。'],
  sources:['资料来源','link','REFERENCES','查看资料原文、版本说明和数据的适用范围。']
};
const src={
  pre:'https://www.pmxsd.com/thread-448370-1-1.html',first:'https://tieba.baidu.com/p/4171429632',
  release:'https://tieba.baidu.com/p/5199329935',bug:'https://tieba.baidu.com/p/5236139467',
  wild:'https://tieba.baidu.com/p/5216688388',fixed:'https://tieba.baidu.com/p/5205994536',
  poke:'https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/',dex:'https://github.com/pkmn/ps',
  sprite:'https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-iv',
  walk:'https://www.andlaou.com/archives/62343',video:'https://www.bilibili.com/video/BV11b41187DT/',
  map:'https://bulbapedia.bulbagarden.net/wiki/'
};
const csv=(name,label)=>external(src.poke+name+'.csv',label);
function ref(e){
 const v=e.url;
 if(v.startsWith('qq:'))return qqLink(v.slice(3))+(v==='qq:wild'?' '+external(src.wild,'相关分布帖'):'');
 if(v.includes('5743048745'))return external(v,'贴吧攻略');
 const label=v.includes('tieba')?(v===src.fixed?'贴吧定点帖':'贴吧分布帖'):v.includes('jingyan')?'百度经验':v.includes('andlaou')?'老友网图文':v.includes('bilibili')?'实况视频':'玩家攻略';
 return external(v,label)+(e.note?.startsWith('取得当地徽章')?' '+external(src.fixed,'领取条件'):'');
}
const byPlace=Object.fromEntries(places.map((p,i)=>[p.name,Object.assign(p,{id:i})]));
const eventsOf=p=>events.filter(e=>e.place===p.name);
const types=unique(dex.flatMap(p=>p.types));
const colors={'一般':'#848997','火':'#e97442','水':'#4589d7','草':'#559f54','超能力':'#d15291','电':'#bf9317','格斗':'#b45546','飞行':'#7d8bc4','岩石':'#a48b54','地面':'#b37e47','龙':'#6a5acb','幽灵':'#6c619b','恶':'#675b66','钢':'#627f98','虫':'#889e34','冰':'#42a6b7','毒':'#a564b7'};
const pill=n=>`<span class="pill" style="--tint:${colors[n]||'#778397'}">${n}</span>`;
// 独立原图与合图的画布均为 80 × 80。手机版缩略图直接缩放原图，避免背景定位取整。
const singleSprites={397:'./assets/staravia.png'};
const sprite=(id,w=66)=>singleSprites[id]
 ?`<img aria-hidden="true" alt="" draggable="false" class="sprite singleSprite" style="--w:${w}px" src="${singleSprites[id]}">`
 :`<span aria-hidden="true" class="sprite" style="--w:${w}px;background-position:${(id-1)%25/24*100}% ${Math.floor((id-1)/25)/19*100}%"></span>`;

const thumb=p=>state.original?mapThumb(p):`<img class="thumb" src="./assets/thumb-${p.thumb}.png" alt="">`;
const pLink=id=>`<button data-detail="pokemon/${id}" class="monlink">${sprite(id,38)}${dex[id-1].name}</button>`;
const locLink=n=>byPlace[n]?`<button data-detail="place/${byPlace[n].id}" class="link">${ic('map-pin',14)}${n}</button>`:'';
const empty=(msg='没有找到相关结果，试试其他关键词。')=>`<div class="empty">${ic('search',23)}${msg}</div>`;
const searchBox=(id,placeholder)=>`<label class="field">${ic('search')}<input id="${id}" placeholder="${placeholder}" aria-label="${placeholder}" type="search" autocomplete="off" spellcheck="false"></label>`;
const pick=(id,arr)=>`<select id="${id}" aria-label="${arr[0]}">${arr.map((s,i)=>`<option value="${i?s:''}">${s}</option>`).join('')}</select>`;
const layerNames=['城镇','道路','特殊地点','地点名称','连接路线'];
const state={limit:0,method:'',overlay:read('ss-monmarks',true),original:read('ss-original',false),page:'',region:0,query:'',kind:-1,zoom:1,x:0,y:0,layers:[true,true,true,true,true],done:read('guide-progress',[])};
const main=$('#main'),detail=$('#details'),search=$('#search');
const themes=()=>document.documentElement.dataset.theme==='dark';
function header(){
 document.body.classList.toggle('wikiReading',runState.wiki);
 const major=runState.wiki?['dex','atlas','battles']:['home','atlas','team'];
 const labels=runState.wiki?{dex:'图鉴',atlas:'地图',battles:'对战'}:{home:'冒险',atlas:'地图',team:'队伍'};
 const entry=k=>{
  const [n,i]=pages[k];return `<a href="#${k}" ${state.page===k||k==='home'&&state.page==='stages'?'aria-current="page"':''}>${i==='ball'?ball():ic(i)}${labels[k]||n}</a>`;
 };
 $('#top').innerHTML=`<div class="wrap head">
 <a href="#home" class="brand"><img src="./assets/ball.svg" alt="" width="40" height="40"><div>绝对魂银<small>THE END 1.0</small></div></a>
 <nav aria-label="主要导航">${major.map(entry).join('')}<details id="more"><summary class="${major.includes(state.page)||!runState.wiki&&state.page==='stages'?'':'selected'}">更多${ic('chevron-down',15)}</summary><div>${['stages','dex','team','calc','explore','collection','battles','guide','skills','items','spotlight','alerts','sources'].filter(k=>!major.includes(k)).map(entry).join('')}<a href="./about/" data-about>${ic('scroll-text',17)}站长的话</a><a href="#feedback" data-feedback>${ic('notebook-tabs',17)}建议与纠错</a></div></details></nav>
 <div class="right"><button class="global" data-action="search" aria-label="全站搜索">${ic('search')}<span>全站搜索</span><kbd>/</kbd></button>
 <button class="theme" aria-label="切换明暗主题" title="切换明暗主题" data-action="theme">${ic(themes()?'sun':'moon',20)}</button></div></div>${runBar()}`;
}
function render(){
 if(location.hash==='#feedback'){
  if(!state.page){history.replaceState(null,'','#atlas');render();history.replaceState(null,'','#feedback')}
  openFeedback(true);
  return;
 }
 if($('#feedbackBox')?.open)$('#feedbackBox').close();
 let [tab,kind,id,sub,focus]=location.hash.slice(1).split('/');
 const focusedId=tab==='stages'?focus:sub;
 const last=stageProgress.current,lastFoe=stageProgress.fight,lastTab=stageProgress.tab;
 let stage;
 if(tab==='stages'){
   stage=prepHash(kind,id,sub);kind=id;id=sub;
   if(!location.hash.startsWith('#stages/'+stage.no))history.replaceState(null,'','#stages/'+stage.no);
 }
 if(tab==='original'||tab==='illustrated'){
   const original=tab==='original';
   if(state.original!==original){state.page='';state.original=original;write('ss-original',original)}
   tab='atlas';
 }
 if(!tab)tab='home';
 if(!Object.hasOwn(pages,tab))tab='atlas';
 if(state.page!==tab){
  if(tab==='dex'||tab==='atlas')state.limit=guideLimit();
  if(tab==='atlas'){
   mapTrail.spot=null;mapTrail.tab='line';
   if(state.trackRegion!=null){state.region=state.trackRegion;state.limit=0;delete state.trackRegion}
   else if(!runState.wiki&&!state.query)state.region=byPlace[playerStage().town].region;
  }
  travel.at=0;
  if(tab==='team'&&!kind&&!runState.wiki)ssChangeBattle(ssStartBattle());
 }
 if(tab!=='explore'&&kind!=='list')travel.at=0;
 state.catchId=kind==='place'&&wildIndex[+id]?.some(e=>e.pokemon.includes(+focusedId))?+focusedId:0;
 const sharedMap=tab==='atlas'&&kind==='before'&&stageOf(+id);
 if(sharedMap&&(state.page!=='atlas'||state.limit!==sharedMap.no)){
  state.limit=sharedMap.no;state.method='';state.kind=-1;state.query='';state.region=byPlace[sharedMap.town].region;mapTrail.spot=null;
  state.layers=state.layers.map(()=>true);state.page='';
 }
 if(['team','calc'].includes(tab)&&ssRoute(tab,kind,+id,+sub,+focus)){
  state.page='';kind='';history.replaceState(null,'','#'+tab);
 }
 const diff=state.page!==tab||tab==='roads'&&(!kind||['guide','wiki'].includes(kind))&&!detail.open||!!stage&&(last!==stage.no||lastFoe!==stageProgress.fight||lastTab!==stageProgress.tab);
 const guideView=tab==='guide'?(kind==='shiny'?'shiny/'+(id||''):['training','quiz'].includes(kind)?kind:'story'):'';
 if(diff||tab==='guide'&&!detail.open&&(!kind||['quiz','training','shiny'].includes(kind))&&state.guideView!==guideView){
   state.guideView=guideView;
   state.page=tab;document.body.dataset.page=tab;document.body.classList.remove('zoomview');
   header();
   const [t,,k,d]=tab==='home'&&runState.wiki?['资料索引','','THE END 1.0  /  WIKI','查改版数据、训练家队伍和获取条件。']:pages[tab];document.title=tab==='home'?'绝对魂银 The End 1.0 攻略站｜精灵分布、改版图鉴与道馆对战':(stage?stage.name+'战前 · ':'')+t+' · 绝对魂银 The End 1.0';
   $('#title').textContent=t;$('#kicker').textContent=k;$('#tagline').textContent=d;
   $('.resumeGuide')?.remove();if(tab==='atlas')$('.intro').insertAdjacentHTML('beforeend',resumeGuide());
   ({home:drawHome,spotlight:drawSpotlight,team:drawTeam,calc:drawCalc,collection:drawCollection,alerts:drawCautions,explore:drawJournal,atlas:drawAtlas,roads:drawRoads,dex:drawDex,stages:drawStages,battles:drawBattles,skills:drawMoves,items:drawItems,guide:drawGuide,sources:drawSources,checks:drawChecks,trainers:drawTrainers})[tab]();
   if(tab==='collection')main.insertAdjacentHTML('afterbegin',ssLinks());
   window.scrollTo(0,0);
 }
 if(tab==='dex'&&(!kind||kind==='builds'))$('#buildEntry')?.setPanel(kind==='builds',id);
 if(search.open)search.close();
 if(tab==='guide'&&kind==='quiz'&&$('#a0')&&!detail.open){
  if(dex[+id-1]){$('#q').value=dex[+id-1].name;$('#q').oninput()}
  else if(state.quizEntry&&state.quizEntry!==id){$('#q').value='';$('#q').oninput()}
  state.quizEntry=id;
 }
 if(kind&&/^\d+$/.test(id)&&showDetail(kind,+id))return;
 if(detail.open)detail.close();
 if(history.state?.lookup && returningToLookup)globalSearch(history.state.lookup);
 returningToLookup=false;
}
const activePageHash=()=>'#'+state.page+(state.page==='stages'?'/'+stageProgress.current:'');
let returningToLookup=false;
function openEntry(path){
 const wasSearch=search.open;
 if(wasSearch){
  history.replaceState({...history.state,lookup:$('#everything').value},'',location.href);
  search.close();
 }
 if(path.startsWith('place/')){
  const placeId=+path.split('/')[1];
  const species=detail.open&&location.hash.match(/\/pokemon\/(\d+)$/);
  const target=species?+species[1]:!detail.open&&state.page==='atlas'&&!wasSearch?state.exact?.id:0;
  if(target&&wildIndex[placeId]?.some(e=>e.pokemon.includes(target)))path+='/'+target;
 }
 const hash=activePageHash()+'/'+path;
 if(location.hash===hash)return;
 if(detail.open)stashDetail();
 const base=history.state?.base||(detail.open?activePageHash():location.hash||'#home');
 history.pushState({layer:true,base,lookupParent:wasSearch,term:wasSearch?$('#everything').value:'',depth:(history.state?.depth||0)+1},'',hash);
 render();
}
function closeEntry(navigate=false){
 if(!detail.open)return;
 const h=history.state;
 detail.close();
 if(!navigate&&h?.depth&&h.depth<history.length&&h.depth>1){history.go(-h.depth);return}
 history.replaceState(null,'',h?.base||activePageHash());
}
function zoomReset(){state.zoom=1;state.x=state.y=0}
const mapSource='https://github.com/stef-timmermans/poke-router-hgss/blob/main/src/images/jhoto-kanto-map.png';
const townLicense='https://creativecommons.org/licenses/by-nc-sa/3.0/';
const wildIndex=places.map(p=>eventsOf(p).filter(e=>e.pokemon.length));
const wildIds=arr=>unique(arr.flatMap(e=>e.pokemon));
const methodGroup={野外:'野外',水域:'水域',捕虫:'野外',定点:'定点',赠送:'领取',交换:'领取',问答:'问答',化石:'领取'};
const matchesMonMethod=(e,filter)=>filter==='定点闪光'?!!e.shiny:methodGroup[e.method]===filter;
const previewIds={0:155,1:151,2:133,3:255,4:7,6:447,7:214,8:246,9:213,11:7,13:158,15:280,16:132,18:37,19:241,20:431,23:390,25:258,26:227,27:172,28:245,30:92,31:371,32:244,33:250,34:123,36:4,37:130,38:215,39:148,40:493,41:131,42:79,43:1,44:249,46:39,47:146,54:379,57:485,65:431,69:319,70:113,71:416,78:369,80:63,82:162,83:370,85:25,86:488,88:150,89:377,90:145,91:144,93:491};
// 从优先点开始避让相邻图标。所有地点仍可用右侧列表或地图点位查询。
const priorities=[[0,44,33,37,39,2,47,34,20,31,8,41,28,26,9,18,3,43,15,36,6,4,25,13,30],[85,88,90,91,93,57,70,86,83,65,54,71,78,80,82,69,89]];
function mapAddress(){
 const base=location.hash.match(/^#(original|illustrated)(?:\/|$)/)?.[0].split('/')[0]||'#atlas';
 return base+(state.limit?'/before/'+state.limit:'');
}
function drawAtlas(){
 main.innerHTML=`<section id="mapTrail" class="card" hidden></section><div class="layout">
 <section class="card mapbox ${state.original?'original':''}"><div class="maphead">
 <div class="tabs" id="regions">${regions.map((n,i)=>`<button data-region="${i}" aria-pressed="${i===state.region}">${n}地区</button>`).join('')}</div>
 <div class="tools"><button class="switch" data-action="mode" aria-pressed="${state.original}">${ic('map',16)}${state.original?'绘制地图':'高清原图'}</button><button data-action="layers" aria-label="地图图层" aria-expanded="false" aria-controls="layers" class="layer-toggle">${ic('layers',17)}图层${ic('chevron-down',14)}</button><div class="line"></div><button class="icon" title="展开地图" aria-label="展开地图" data-action="expand">${ic('maximize',18)}</button>
 <div id="layers" hidden>${layerNames.map((n,i)=>`<label ${state.original&&i>=3?'hidden':''}><input type="checkbox" data-layer="${i}" ${state.layers[i]?'checked':''}>${n}</label>`).join('')}</div></div></div>
 <div class="viewport" id="view"><div id="stage"></div>
 <div class="zoom">${[['plus','放大'],['minus','缩小'],['locate','还原视图']].map(([v,n])=>`<button data-action="${v}" title="${n}" aria-label="${n}">${ic(v,18)}</button>`).join('')}</div>
 </div>
 <div class="legend"><label class="showSprites"><input type="checkbox" id="overlay" ${state.overlay?'checked':''}><i></i>精灵分布</label><div id="mapKey"></div></div>
 </section>
 <section class="card directory"><div class="dirhead"><h2>${ball(20)}地点与分布</h2>${journalLink()}<span id="count"></span></div>
 ${searchBox('locq','搜精灵、地点、道具或 TM 编号')}
 <div class="mapProgress">${mapLimitSelect()}</div>
 <a class="roadEntry" href="#roads">${ic('flag',16)} 道路何时开放？<span>按路号或阶段查 ›</span></a>
 <div id="kinds"><select aria-label="地点类型" id="locKind">${['全部地点',...kinds].map((n,i)=>`<option value="${i-1}" ${state.kind===i-1?'selected':''}>${n}</option>`).join('')}</select>
 <select aria-label="获取方式" id="method">${['全部方式','野外','水域','定点','定点闪光','领取','问答'].map((n,i)=>`<option value="${i?n:''}" ${state.method===n?'selected':''}>${n==='领取'?'领取与交换':n==='水域'?'水域与钓鱼':n==='野外'?'野外与捕虫':n}</option>`).join('')}</select></div>
 <div id="list"></div></section></div>
 <div class="mapnote">${ic('info',15)}<span>${state.original?`底图取自 ${external(mapSource,'HGSS 像素拼图')}，按 1.0 飞翔实况对位。`:'绘制地图按原版地理示意。'}图标代表该地的一种宝可梦，点击可查全部记录与条件。未收录的地点仍可能有其他遭遇。 <a href="#sources">资料来源 ↗</a></span></div>
 ${spotlights()}
 <a href="./about/" class="letterEntry">
 <span><small>站长的话</small><b>我为什么做这个网站</b></span>
 <span class="letterPreview">我的童年没有主机，只有一台配置很低的安卓手机和不怎么稳定的乡下带宽</span>
 ${ic('arrow-right',21)}</a>`;
 let input=$('#locq');input.value=state.query;
 $('#mapLimit').onchange=e=>{state.limit=+e.target.value;mapTrail.spot=null;history.replaceState(null,'',mapAddress());zoomReset();
  if(state.limit&&!state.query&&!runState.wiki){state.region=byPlace[stageOf(state.limit).town].region;drawRegion()}
  else{listPlaces(true);applyTransform()}};
 input.oninput=()=>{state.query=input.value;zoomReset();listPlaces(true);applyTransform()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#list [data-direct],#list .placeRow')?.click()};
 $('#layers').onchange=e=>{state.layers[e.target.dataset.layer]=e.target.checked;updateLayers()};
 $('#overlay').onchange=e=>{state.overlay=e.target.checked;write('ss-monmarks',state.overlay);positionMarkers()};
 $('#locKind').onchange=e=>{state.kind=+e.target.value;listPlaces(true)};
 $('#method').onchange=e=>{state.method=e.target.value;listPlaces(true)};
 zoomReset();drawRegion();mapGestures();
}
const isPlaceMatch=(p,q)=>{
 if(!q)return true;
 const key=roadKey(q);
 if(/^\d+号道路$/.test(key))return p.name===key;
 return [p.name,p.name.replace('号',''),...p.aliases].some(n=>norm(n).includes(key));
};
const frameUrl=f=>src.video+'?p='+f.p+'&t='+f.t;
const framePath=f=>'./assets/map/'+f.file+'.png';
function bestFrame(p){
 const [x]=flightXY[p.id];
 return p.region?(x<550?2:3):(x>422?1:0);
}
function worldPoint(p){
 const [x,y]=flightXY[p.id];
 return [(x-11)*1.49,(y-10)*1.49];
}
function mapThumb(p){
 const [x,y]=worldPoint(p);
 return `<span class="thumb realThumb" aria-hidden="true"><img loading="lazy" src="./assets/map/hgss.png" alt="" style="left:${50-x*100/86}%;top:${50-y*150/86}%"></span>`;
}
function gameXY(p){
 const [x,y]=worldPoint(p);
 return [(x-400*state.region)/800,y/481];
}
function drawFrame(){
 const reg=state.region;
 $('#stage').innerHTML=`<div class="frame"><img draggable="false" class="shot" src="./assets/map/hgss.png" style="left:${-reg*50}%" alt="心金魂银 · ${regions[reg]}原版像素地图">
 ${places.filter(p=>p.region===reg).map(p=>{
 const [x,y]=gameXY(p);
 return `<button class="point pin${p.type} ${x<.15?'fromLeft':x>.85?'fromRight':''}" data-pin="${p.id}" data-detail="place/${p.id}" aria-label="${p.name}" style="left:${100*x}%;top:${100*y}%">${p.type===0||[37,46,93,94].includes(p.id)?'<i class="flyball"></i>':''}<b>${p.name}</b></button>`;
 }).join('')}</div>`;
 $('#mapKey').innerHTML=`<span class="hdtag">原版像素图</span><a class="external" href="./assets/map/${frames[reg?3:0].file}.png" target="_blank" rel="noopener">实况截图 ${ic('maximize',13)}</a>${external(frameUrl(frames[reg?3:0]),'1.0 原片')}`;
}
function townView(p){
 const t=towns.find(a=>a.place===p.name);
 if(!t)return '';
 if(!t.file)return `<div class="sceneCredit">${external(t.url,t.label)}<span>${t.author}</span></div>`;
 const url='./assets/towns/'+t.file;
 return `<figure><a href="${url}" target="_blank" rel="noopener" aria-label="打开${p.name}原尺寸全图"><img loading="lazy" src="${url}" alt="${t.label}"><span>${ic('maximize',15)}查看大图</span></a>
 <figcaption>${t.label} · 原版地形参考<br>${external(t.url,t.author)}　${external(townLicense,'百科许可')}</figcaption></figure>`;
}

function sceneOf(p){
 const shot=fieldShots.find(x=>x.id===p.id);
 const s=scenes.find(v=>v.place===p.name);
 const f=frames[bestFrame(p)],alt=bonus.filter(v=>v.places.includes(p.name)&&v.url!==s?.url);
 return `<details class="scene" ><summary>${towns.some(t=>t.place===p.name)?'城镇全景图与实况':'游戏画面与出处'} · ${p.name}</summary>${townView(p)}
   ${shot?`<div class="sceneCredit">${external(frameUrl(shot),'1.0 实况 · '+shot.desc)} ${external(framePath(shot),'截图')} <span>刨根问底的70君 · 第 ${shot.p} 集</span></div>`:''}
  <div class="sceneCredit">${external(frameUrl(f),f.n+' · 飞翔原片 '+Math.floor(f.t/60)+':'+pad(f.t%60,2))} ${external(framePath(f),'截图')}<span>刨根问底的70君 · 第 ${f.p} 集</span></div>
  ${s?`<div class="sceneCredit">${external(s.url,s.site==='哔哩哔哩'?'实况视频':'图文原作')} ${external(s.img,s.site==='哔哩哔哩'?'视频封面':'查看原图')}<span>${s.site} · ${s.author}</span></div><div class="sub">${s.note}</div>`:''}
  ${alt.slice(0,2).map(v=>`<div class="sceneCredit">${external(v.url,v.title)}<span>沁竹成书</span></div>`).join('')}
 </details>`;
}
function drawRegion(){
 let reg=state.region;
 $('.mapbox').classList.toggle('east',reg===1);
 $$('[data-region]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.region==reg));
 if(state.original){drawFrame();listPlaces();applyTransform();return}
 $('#mapKey').innerHTML=kinds.map((s,i)=>`<span><i class="mark m${i}"></i>${s}</span>`).join('');
 let pathsHTML=paths[reg].map((d,i)=>`<path d="${d}" ${i===paths[reg].length-1?'class="sea"':''}/>`).join('');
 $('#stage').innerHTML=`<img class="map" alt="${regions[reg]}地区地图" src="./assets/${reg?'kanto':'johto'}.png" draggable="false">
 <svg class="roads" viewBox="0 0 480 288" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
 <g stroke="#26364d" stroke-opacity=".72" stroke-width="5">${pathsHTML}</g><g stroke="#fffcdd" stroke-width="3.6">${pathsHTML}</g><g stroke="#ffb549" stroke-width="2.1">${pathsHTML}</g></svg>
 ${places.filter(p=>p.region===reg).map(p=>`<button class="point pin${p.type} ${p.x<43?'fromLeft':p.x>437?'fromRight':''} ${['圆朱市','桔梗市','满金市','红莲镇','常磐市','金黄市','浅红市','真新镇'].includes(p.name)?'south':''}" style="left:${p.x/4.8}%;top:${p.y/2.88}%" data-detail="place/${p.id}" data-pin="${p.id}" aria-label="${p.name}"><i class="mark m${p.type}"></i><b>${p.name}</b></button>`).join('')}`;
 listPlaces();applyTransform();
}
function encounterList(p){
 const q=norm(state.query),byName=!state.exact&&isPlaceMatch(p,q);
 const rows=wildIndex[p.id].filter(e=>(!state.limit||e.before>0&&e.before<=state.limit)&&(!state.method||matchesMonMethod(e,state.method)));
 const ids=wildIds(rows).filter(id=>{
  const m=dex[id-1];return byName||(state.exact?state.exact.id===id:[m.name,m.alias,m.en].some(n=>norm(n).includes(q))||q===pad(id));
 });
 const pick=state.trail?.picks.find(v=>v.path.source.place===p.name);
 const i=ids.indexOf(pick?.path.origin||previewIds[p.id]);
 if(i>0)ids.unshift(...ids.splice(i,1));
 return {p,ids,rows,match:(state.kind<0||p.type===state.kind)&&(!!ids.length||(!state.method&&byName&&(!state.limit||!!state.trail&&firstStop(p)>0&&firstStop(p)<=state.limit)))};
}
function updateLayers(){
 let s=$('#stage');
 s.classList.toggle('no-labels',!state.layers[3]);if($('.roads'))$('.roads').style.display=state.layers[4]?'':'none';
 $$('[data-pin]').forEach(el=>{
  const {p,match}=state.found[+el.dataset.pin];
  el.hidden=!state.layers[p.type]||!match;
  el.classList.toggle('hit',!!state.query&&match);
  trailMark(el,p,match);
 });
 positionMarkers();
}
function positionMarkers(){
 if(!state.found)return;
 const v=$('#view'),w=v.clientWidth,h=v.clientHeight,z=state.zoom;
 const narrow=w<520,sz=narrow?31:w<680?38:44;
 const query=norm(state.query),filtered=!!query||!!state.method||!!state.limit||state.kind!==-1;
 const pins=$$('[data-pin]:not([hidden])').map(el=>{
  const {p,ids}=state.found[+el.dataset.pin];
  const [fx,fy]=state.original?gameXY(p):[p.x/480,p.y/288];
  return {el,p,ids,x:fx*w*z,y:fy*h*z};
 });
 const priority=priorities[state.region];
 const rank=t=>t.el.classList.contains('trailSpot')?-3:t.el.classList.contains('trailOn')?-2:priority.includes(t.p.id)?priority.indexOf(t.p.id):100+t.p.id;
 const taken=[],zoomBox=$('.zoom').getBoundingClientRect();
 const area=v.getBoundingClientRect(),zoomPos={x:zoomBox.x-area.x+zoomBox.width/2,y:zoomBox.y-area.y+zoomBox.height/2};
 const cap=filtered?Infinity:Math.floor(Math.max(5,w/65)*z*z);
 const overlay=state.overlay;
 const tangle=(a,b,dx,dy)=>Math.abs(a.x-b.x)<dx&&Math.abs(a.y-b.y)<dy;
 let visible=new Set();
 for(const t of pins.sort((a,b)=>rank(a)-rank(b))){
  const {ids,p,el}=t;
  if(!overlay||!ids.length||taken.length>=cap)continue;
  if(!filtered&&z===1&&rank(t)>=100)continue;
  // 先尝试正上方。避开点位、地名和控件，必要时向旁侧伸出短引线。
  const shift=sz/2+(narrow?8:11),radius=sz/2;
  let pos;
  for(const [u,vv] of [[0,-1],[0,1],[-1,0],[1,0],[-.86,-.86],[.86,-.86],[-.86,.86],[.86,.86],[0,-1.52],[0,1.52]]){
   const a={x:t.x+shift*u,y:t.y+shift*vv};
   if(a.x<radius+2||a.x>w*z-radius-2||a.y<radius+2||a.y>h*z-radius-2)continue;
   if(taken.some(b=>Math.hypot(a.x-b.x,a.y-b.y)<sz+6))continue;
   if(pins.some(b=>b!==t&&Math.hypot(a.x-b.x,a.y-b.y)<radius+(narrow?6:10)))continue;
   if(!state.original&&!filtered&&state.layers[3]&&pins.some(b=>b.p.type===0&&b!==t&&
    tangle(a,{x:b.x,y:b.y+(b.el.classList.contains('south')?1:-1)*(narrow?16:22)},radius+(narrow?15:24),radius+9)))continue;
   if(z===1&&tangle(a,zoomPos,radius+zoomBox.width/2+4,radius+zoomBox.height/2+4))continue;
   pos=a;break;
  }
  if(!pos)continue;
  const above=pos.y<=t.y;
  visible.add(el);taken.push(pos);
  const id=ids[0],dx=pos.x-t.x,dy=pos.y-t.y;
  let label=$('.portrait',el);
  if(!label){label=document.createElement('span');label.className='portrait';el.append(label)}
  if(label.dataset.id!=id||label.style.width!==sz+"px"){label.dataset.id=id;label.innerHTML=sprite(id,sz+4);el.title=p.name+' · '+dex[id-1].name+(ids.length>1?' 等 '+ids.length+' 种':'')}
  el.style.setProperty('--tilt',Math.atan2(dy,dx)+'rad');
  el.style.setProperty('--reach',Math.hypot(dx,dy)+'px');
  label.style.cssText=`width:${sz}px;height:${sz}px;top:calc(50% + ${dy}px);left:calc(50% + ${dx}px)`;
  el.classList.toggle('below',!above);
 }
 $$('.portrait').forEach(node=>{if(!visible.has(node.parentNode)){node.parentNode.removeAttribute('title');node.remove()}});
}
function listPlaces(auto=false){
 syncTrail();
 const needle=norm(state.query);
 state.exact=needle&&dex.find(m=>[m.name,m.alias,m.en,pad(m.id)].some(n=>norm(n)===needle));
 state.found=places.map(encounterList);
 const all=state.found.filter(v=>v.match),matches=all.filter(v=>v.p.region===state.region);
 if(auto&&all.length&&!matches.length){state.region=1-state.region;zoomReset();drawRegion();return}
 const query=norm(state.query);
 const other=all.length-matches.length;
 const trailRank=p=>state.trail?(p===mapTrail.spot?-3:p===state.trail.focus?-2:state.trail.line.includes(p)?-1:0):0;
 matches.sort((u,v)=>state.exact?earliestSite(u)-earliestSite(v):trailRank(u.p)-trailRank(v.p)||Number(!!v.ids.length)-Number(!!u.ids.length));
 const cross=(query||state.method||state.limit)&&other?`<button class="crossRegion" data-cross="${1-state.region}">${regions[1-state.region]}也有 ${other} 处记录 ${ic('arrow-right',15)}</button>`:'';
 $('#count').textContent=matches.length+' 地点 · '+unique(matches.flatMap(v=>v.ids)).length+' 种';
 const alternatives=mapAlternatives(query);
 if(alternatives)$('#count').textContent=$('#mapLimit').value!=='0'?'其他线索':'相关结果';
 $('#list').innerHTML=(state.method==='定点闪光'?'<a class="callout" href="#guide/shiny">查全部定点闪光和队首条件 →</a>':'')+alternatives+cross+(matches.length?matches.map(({p,ids,rows})=>{
  const sub=state.exact&&ids.length===1?mapSiteHint(rows,state.exact.id):ids.length?`<span class="miniRoster">${ids.slice(0,4).map(id=>`<span title="${dex[id-1].name}">${sprite(id,39)}</span>`).join('')}${query&&ids.length===1?`<small>${dex[ids[0]-1].name} · ${unique(rows.filter(e=>e.pokemon.includes(ids[0])).map(e=>e.method)).join(' / ')}</small>`:''}</span>`:'<small>暂无分布记录</small>';
  return `<button class="placeRow" data-detail="place/${p.id}" data-row="${p.id}">${thumb(p)}<span class="speciesPreview"><strong>${p.name}</strong>${sub}</span>${!state.exact&&ids.length?`<span class="amount">${ids.length} 种</span>`:''}${ic('chevron-right',16)}</button>`;
 }).join(''):(alternatives?'':empty(state.limit?'这个阶段暂无匹配记录，可切换到全部进度。':'本地区暂无匹配的分布记录。'))+'<button class="clear" data-action="clear">重置筛选</button>');
 $('#list').scrollTop=0;
 updateLayers();
 const focus=(id,on)=>{
  $('[data-pin="'+id+'"]')?.classList.toggle('active',on);$('[data-row="'+id+'"]')?.classList.toggle('focusRow',on)};
 $$('[data-pin],[data-row]').forEach(el=>{
  const id=el.dataset.pin||el.dataset.row;
  el.onmouseenter=el.onfocus=()=>focus(id,true);
  el.onmouseleave=el.onblur=()=>focus(id,false);
 });
}
function distribution(p){
 const rows=wildIndex[p.id].filter(e=>state.page!=='atlas'||((!state.limit||e.before&&e.before<=state.limit)&&(state.method!=='定点闪光'||e.shiny)));
 if(!rows.length)return '<div class="sub">'+(state.page==='atlas'&&state.limit?'当前阶段未列出此地的获取记录。':'尚无可核实的宝可梦分布记录。')+'</div>';
 const focused=state.catchId?[state.catchId]:state.page==='atlas'&&(norm(state.query)||state.method)?state.found?.[p.id]?.ids:[];
 const methods=unique(rows.filter(e=>!e.slots).map(e=>e.method));
 const hit=e=>focused?.length&&e.pokemon.some(id=>focused.includes(id))&&(state.page!=='atlas'||!state.method||matchesMonMethod(e,state.method));
 const grouped=methods.map(m=>({m,arr:rows.filter(e=>!e.slots&&e.method===m).sort((a,b)=>Number(!!hit(b))-Number(!!hit(a)))})).sort((a,b)=>Number(!!hit(b.arr[0]))-Number(!!hit(a.arr[0])));
 return section('宝可梦分布 · '+wildIds(rows).length+' 种',(state.page==='atlas'&&state.limit?'<div class="sub">仅显示'+stageOf(state.limit).name+'战前的直接获取途径。部分进度按路线推定。</div>':'')+wildGroup(rows.filter(e=>e.slots),e=>!!hit(e))+grouped.map(({m,arr})=>m==='问答'?`<details class="fold" ${arr.some(hit)?'open':''}><summary>烟墨异色问答 · ${wildIds(arr).length} 种</summary><p>Lv. 10 异色野生战，触发后需要捕捉。${gameMark()} · 脚本 #943</p><a class="link" href="#guide/quiz">按选项反查 →</a><div class="obtainIcons">${wildIds(arr).map(id=>`<button class="${focused?.includes(id)?'foundMon':''}" data-detail="pokemon/${id}">${sprite(id,52)}${dex[id-1].name}</button>`).join('')}</div></details>`:`<div class="obtain"><h4>${m==='领取'?'领取与交换':m} <small>${wildIds(arr).length} 种</small></h4>
 ${arr.map(e=>`<div class="obtainRow"><div class="obtainIcons">${e.pokemon.map(id=>`<button class="${hit(e)&&focused.includes(id)?'foundMon':''}" data-detail="pokemon/${id}">${e.shiny?shinyImage(id,58):sprite(id,58)}<span>${dex[id-1].name}</span></button>`).join('')}</div><div>${shinyBadge(e)} ${e.note}　${e.items.map(n=>itemLink(n,e.machine==='定点教学')).join(" ")} ${stageCitations(e)} ${progressTag(e)}</div></div>`).join('')}</div>`).join(''));
}

function applyTransform(){
 const {width,height}=$('#view').getBoundingClientRect();
 let m=(state.zoom-1)/2;
 state.x=Math.min(width*m,Math.max(-width*m,state.x));
 state.y=Math.min(height*m,Math.max(-height*m,state.y));
 $('#stage').style.transform=`translate(${state.x}px,${state.y}px) scale(${state.zoom})`;
 $('#stage').style.setProperty('--inv',1/state.zoom);
 $('#view').classList.toggle('can-pan',state.zoom>1);
 $('#view').classList.toggle('magnified',state.zoom>=1.36);
 $('[data-action="minus"]').disabled=state.zoom<=1;
 $('[data-action="plus"]').disabled=state.zoom>=4;
 if(state.markScale!==state.zoom||state.markWidth!==width){state.markScale=state.zoom;state.markWidth=width;positionMarkers()}
}
function zoomAt(factor,point={x:0,y:0}){
 let z0=state.zoom;
 state.zoom=Math.min(4,Math.max(1,z0*factor));
 for(let k of ['x','y'])state[k]=point[k]-(point[k]-state[k])*state.zoom/z0;
 applyTransform();
}
function mapGestures(){
 const v=$('#view');let pan=null,dragged=false;
 v.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const b=v.getBoundingClientRect();zoomAt(e.deltaY>0?1/1.25:1.25,{x:e.clientX-b.x-b.width/2,y:e.clientY-b.y-b.height/2})};
 v.onpointerdown=e=>{dragged=false;if(e.target.closest('.zoom')||state.zoom<=1)return;pan=[e.clientX,e.clientY,state.x,state.y]};
 v.onpointermove=e=>{
  if(!pan)return;let dx=e.clientX-pan[0],dy=e.clientY-pan[1];
  if(!dragged&&Math.hypot(dx,dy)<5)return;
  dragged=true;v.setPointerCapture(e.pointerId);state.x=pan[2]+dx;state.y=pan[3]+dy;applyTransform();
 };
 v.onpointerup=v.onpointercancel=()=>pan=null;
 v.addEventListener('click',e=>{if(dragged){e.stopPropagation();dragged=false}},true);
}
const qqFiles={
 author:['绝对魂银end数据.txt','2017-06-21','fevwind 上传的原表，含特性、种族值调整、进化条件和招式变更。'],
 wild:['全精灵捕捉地.txt','2017-07-29','玩家整理的捕捉、交换和定点提示。相应贴吧帖为关联阅读，未能核实全部楼层与群文件是否相同。'],
 quiz:['烟墨市定点闪(1).txt','2017-07-28','烟墨市异色问答的玩家记录。答案未经逐条实机验证，建议先存档。'],
 teach:['练努力值地点和学习技能地点.txt','2018-01-07','训练地点、教学费用与商店记录。未能确认首发作者，老友网图文仅供交叉参考。'],
 game:['绝对魂银the end.V1.0版本.rar','2022-02-18','fevwind 上传。游戏内数值、训练家、遇敌、物品脚本及学习器的优先依据。']
};
const qqLink=k=>`<a class="external" data-detail="qq/${Object.keys(qqFiles).indexOf(k)}" href="#sources/qq/${Object.keys(qqFiles).indexOf(k)}" title="${qqFiles[k][0]}">${k==='game'?'':'群文件 · '}${{game:'1.0 原文件',author:'作者数据',wild:'捕捉地',quiz:'定点闪',teach:'训练与教学'}[k]}${ic('link',13)}</a>`;
const dataNote=()=>`数据取自 ${gameMark()}。招式变更参考 ${qqLink('author')}，数值按原文件和第四世代数据对比。`;
const matchDex=(p,q)=>!q||[p.name,p.alias,p.en,pad(p.id),...p.abilities].some(v=>norm(v).includes(q))||matchedForms(p.id,q).length>0;
const matchMove=(m,q)=>!q||moveKeywords(m).some(v=>norm(v).includes(queryKey(q)));
const items=itemPermalinks,visibleItems=items.filter(n=>liveItemNames.has(n)&&!itemAliases[n]);
const itemIndex=new Map(items.map(n=>[n,events.filter(e=>e.items.includes(n))]));
const itemRefs=n=>itemIndex.get(itemAliases[n]||n)||[];
const itemSample=(n,rows,path)=>inOrder(rows).slice(0,3).map(e=>`<div class="row">${locLink(e.place)}${ref(e)}</div>`).join('')+(rows.length>3?`<button data-detail="${path}" class="link">查看全部 ${rows.length} 条</button>`:'');
function pageBase(label,filters,tip=''){
 main.innerHTML=`<section class="card filter"><div class="controls">${searchBox('q',label)}${filters}<span id="total"></span></div>${tip?'<div class="sub">'+tip+'</div>':''}</section><div id="results"></div>`;
}
function watch(fn){
 const run=()=>{let [arr,html]=fn(norm($('#q').value));$('#total').textContent='共 '+arr.length+' 条';$('#results').innerHTML=arr.length?html:empty()};
 $$('.filter input,.filter select').forEach(el=>el.oninput=run);run();
}
const choices=(id,items)=>pick(id,items);
const chooseType=()=>choices('typ',['全部属性',...types]);

const skillLink=m=>`<button class="link" data-detail="move/${m.id}">${m.name}</button>`;
const displayChange=m=>m.changes.map(v=>`${v.field} ${v.before??'可变'} → ${v.after??'可变'}`).join('　');
function drawMoves(){
 pageBase('搜招式、TM 或 HM 编号',pick('typ',['全部属性',...types,'???'])+pick('cat',['全部分类','物理','特殊','变化'])+pick('scope',['全部招式','1.0 有调整','有教学或购买记录','当前可取机器或教学','队内可用机器']),dataNote()+' '+csv('moves','原版招式')+' · <a href="#guide/training">定点教学</a>');
 watch(q=>{
 const t=$('#typ').value,k=$('#cat').value,n=$('#scope').selectedIndex;
 const arr=skills.filter(m=>matchMove(m,q)&&(!t||t===m.type)&&(!k||m.category===k)&&(!n||(n===1?m.adjusted:n===2?trainFor(m).length:n===3?supplyRows(m.name).some(e=>e.machine&&e.before&&e.before<=runState.no):prepFor(runState.no).machines.has(m.name)&&ssParty.some(u=>ssCompat(u).includes(moveNumber(m.name))))));
 if(!runState.wiki){
  const ready=m=>prepFor(runState.no).machines.has(m.name);
  arr.sort((a,b)=>Number(ready(b))-Number(ready(a)));
  return [arr,`<div class="lessonGrid">${arr.map(m=>`<button class="card lessonTile" data-detail="move/${m.id}"><b>${itemIcon(moveNumber(m.name))} ${m.name} ${pill(m.type)}</b><small>${m.category} · 威力 ${m.power??'—'} · 命中 ${m.accuracy??'—'}</small><span>${moveClue(m,runState.no)}</span></button>`).join('')}</div>`];
 }
 return [arr,`<div class="card scroll movesTable"><table><thead><tr><th>编号</th><th>招式</th><th>属性</th><th>分类</th><th>威力</th><th>命中</th><th>PP</th><th>1.0 调整</th></tr></thead><tbody>${arr.map(m=>`<tr data-detail="move/${m.id}"><td>#${pad(m.id)} ${itemIcon(moveNumber(m.name))}${machineTitle(m.name)}</td><td>${skillLink(m)}</td><td>${pill(m.type)}</td><td>${m.category}</td><td>${m.power??'—'}</td><td>${m.accuracy??'—'}</td><td>${m.pp}</td><td ${m.changes.length?'':'data-same'}>${displayChange(m)||'—'}</td></tr>`).join('')}</tbody></table></div>`]
 });
}
function drawItems(){
 pageBase('搜道具、地点、TM 或 HM 编号',pick('itemKind',['全部类别','道具','技能机','秘传机','定点教学'])+pick('area',['全部地区','城都','关都'])+pick('itemReady',['全部进度','战前可取','本段首获','进度待核']),
  `${gameMark()}　共 92 张技能机、8 张秘传机。点击光盘查看招式和可学习的宝可梦。书本表示定点教学。`);
 // 同一招式可以有教学和光盘两种来源。保持原有道具详情链接的序号不变。
 const catalog=[],other=[];
 for(const name of visibleItems){
  for(const kind of ['道具','定点教学']){
   const rows=itemRefs(name).filter(e=>kind==='道具'?!e.machine:e.machine===kind);
   if(rows.length){
    const group=kind==='道具'&&itemIconIds.has(norm(name))?catalog:other;
    group.push({name,kind,rows,path:'item/'+items.indexOf(name)});
   }
  }
 }
 for(const [code,id] of Object.entries(machines)){
  const name=skills[id-1].name,kind=code.startsWith('TM')?'技能机':'秘传机';
  const rows=itemRefs(name).filter(e=>e.machine&&e.machine!=='定点教学');
  catalog.push({name,code,kind,rows,path:'move/'+id});
 }
 catalog.push(...other);
 watch(q=>{
  const area=$('#area').value,kind=$('#itemKind').value;
  const arr=[];
  for(const entry of catalog){
   if(kind&&entry.kind!==kind)continue;
   const {name,code}=entry;
   const hit=code?machineMatches(name,q):norm(name).includes(queryKey(q));
   const rows=entry.rows.filter(e=>(!area||regions[byPlace[e.place].region]===area)&&(hit||isPlaceMatch(byPlace[e.place],q)||norm(e.note).includes(q)));
   const scope=$('#itemReady').selectedIndex;
   const first=inOrder(entry.rows.filter(primaryRecord))[0]?.before;
   if(scope===1&&(!first||first>runState.no)||scope===2&&first!==runState.no||scope===3&&first)continue;
   if(rows.length||(!area&&hit&&!entry.rows.length))arr.push({...entry,rows});
  }
  const rank=entry=>timeRank(inOrder(entry.rows.filter(primaryRecord))[0]?.before,runState.no);
  if(!runState.wiki)arr.sort((a,b)=>rank(b)-rank(a));
  return [arr,`<div class="itemgrid">${arr.map(({name,code,kind,rows,path})=>`<div class="card item">
   <button class="name" data-detail="${path}">${bagIcon(name,36,kind==='定点教学')}${code?'<small>'+code+'</small>':''}${name}${ic('chevron-right')}</button>
   ${!runState.wiki?'<small class="bagTime">'+timeLabel(inOrder(rows.filter(primaryRecord))[0]?.before,runState.no)+'</small>':''}
   ${rows.length?itemSample(name,rows,path):'<div class="sub">光盘获取地点待核</div>'}</div>`).join('')}</div>`];
 });
}
const trainFor=m=>itemRefs(m.name).filter(e=>e.machine&&e.shop);
const trainRow=([p,n,text,bank,entry,teams,e])=>{
 const chips=n.split(' ').map(v=>{
  const m=skills.find(a=>a.name===v);
  return m?(e?.machine==='技能机'?itemIcon(moveNumber(v)): '')+skillLink(m):'<b>'+esc(v)+'</b>';
 }).join('');
 const evidence=e?stageCitations(e):gameMark()+' <small>脚本 '+bank+' · 入口 '+entry+'</small>';
 return `<div class="record"><div class="chips">${locLink(p)} ${e?'<small>'+e.machine+'</small>':''} ${chips}</div>
 <p>${esc(text)} ${e?.gate?esc(e.gate):''}</p>
 ${teams.length?'<div class="chips">'+teams.map(id=>rawLink(id)).join('')+'</div>':''}
 <div class="sub">${evidence} ${e?progressTag(e):''}</div></div>`;
};
const quizRow=a=>`<div class="qrow">${pLink(a[5])}<span>${a.slice(0,5).join(' → ')}</span></div>`;
document.addEventListener('click',e=>{
 if(!e.target.matches('#moreQuiz'))return;
 const q=norm($('#q').value),n=$$('.qrow').length;
 const list=quiz.filter(a=>matchDex(dex[a[5]-1],q)&&a.slice(0,5).every((v,i)=>!$('#a'+i).value||$('#a'+i).value===v));
 e.target.insertAdjacentHTML('beforebegin',list.slice(n,n+100).map(quizRow).join(''));
 if(list.length<=n+100)e.target.remove();
});
const walkPage=[1,2,3,4,5,4,8,5,5,6,7,8,8,8,9,9,10,10,11,11,11,11,12,12,12,12];
function storyLinks(s){
 const n=walkPage[s.episode-1];
 return external(s.url,'70 君 · 第 '+s.episode+' 集')+(n?' '+external(src.walk+(n===1?'':n===12?'/12/':'/'+n),'图文攻略 '+n):'');
}
const storyItem=(s,check=false)=>`<article class="record storyrow"><div class="row"><h3><small>${pad(s.episode,2)}</small> ${s.title}</h3>${check?`<label class="done"><input type="checkbox" data-done="${s.episode}" ${state.done.includes(s.episode)?'checked':''}>完成</label>`:''}</div><p>${s.note}</p><div class="chips">${s.places.map(locLink).join('')}</div><div class="sub">${storyLinks(s)}</div></article>`;
function drawGuide(){
 const mode=location.hash.split('/')[1];
 let quizMode=mode==='quiz',trainMode=mode==='training',shinyMode=mode==='shiny';
 main.innerHTML=`<div class="guideTabs"><a href="#stages">阶段备战</a><a href="#roads/guide">道路开放</a><a class="${!trainMode&&!quizMode&&!shinyMode?'selected':''}" href="#guide">通关流程</a><a class="${shinyMode?'selected':''}" href="#guide/shiny">定点闪光</a><a class="${trainMode?'selected':''}" href="#guide/training">努力值与招式教学</a><a class="${quizMode?'selected':''}" href="#guide/quiz">烟墨异色问答</a></div>`;
 let tabs=main.innerHTML;
 if(shinyMode){
  document.title='定点闪光 · 绝对魂银 The End 1.0';
  $('#title').textContent='定点闪光';
  $('#kicker').textContent='SHINY ENCOUNTERS';
  $('#tagline').textContent='查定点战、交换和托付的闪光条件。也能用进化后的名字反查。';
  return drawShiny(tabs,+location.hash.split('/')[2]);
 }
 if(quizMode){
  pageBase('搜索宝可梦名称或编号',Array.from({length:5},(_,i)=>pick('a'+i,['第 '+(i+1)+' 项',...unique(quiz.map(a=>a[i]))])).join('')+'<button data-action="resetQuiz" class="link">重置</button>','按顺序选择答案，或输入想要的宝可梦反查答案。战斗后脚本会写入完成标记。答题前请先存档并备球，结果为 Lv. 10 异色野生战。答案顺序取自烟墨市东屋脚本 #943。数字为选项顺序，中文名称参考实况和群文件。遇到“跳过”直接进入下一题。 '+gameMark()+'　'+external('https://www.bilibili.com/video/BV11b41187DT/?p=11&t=1640','实况菜单')+'　'+qqLink('quiz'));
  main.insertAdjacentHTML('afterbegin',tabs+cautionStrip(cautions.filter(t=>t.id==='blackthorn-quiz')));
  watch(q=>{
   const arr=quiz.filter(a=>matchDex(dex[a[5]-1],q)&&a.slice(0,5).every((v,i)=>!$('#a'+i).value||$('#a'+i).value===v));
   return [arr,`<div class="sub quizCount">${unique(arr.map(a=>a[5])).length} 种结果 · ${arr.filter(a=>a[3]==='跳过').length} 组跳过颜色　${checkLink()}</div>`+'<div class="card listing">'+arr.slice(0,80).map(quizRow).join('')+(arr.length>80?'<button class="moreRes" id="moreQuiz">显示更多答案</button>':'')+'</div>']
  });return;
 }
 if(trainMode){
  pageBase('搜地点、招式、编号或材料',pick('tr',['所有项目','努力值训练','教学与购买']),'教学、商品与训练家按 '+gameMark()+' 核对。教学还要检查所选宝可梦能否学习。 <a href="#checks">查看核对结果</a>');
  main.insertAdjacentHTML('afterbegin',tabs);
  watch(q=>{let n=$('#tr').selectedIndex,arr=training.filter((t,i)=>(!n||(n===1?i<6:i>=6))&&(norm(t.slice(0,5).join('')+t[5].join(' ')+(t[6]?.machine||'')+(t[6]?.items.map(machineTitle).join('')||'')).includes(queryKey(q))||isPlaceMatch(byPlace[t[0]],q)));return [arr,'<div class="card listing">'+arr.map(trainRow).join('')+'</div>']});return;
 }
 pageBase('搜索地点、对手或章节',pick('chap',['全部流程','一周目','二周目','后续挑战','未完成'])+'<span id="progress"></span>','路线参考 70 君的 1.0 实况，部分地点及队伍提示由同期攻略补充。进度保存在此浏览器。');
 main.insertAdjacentHTML('afterbegin',tabs);
 watch(q=>{
  let n=$('#chap').selectedIndex;
  $('#progress').textContent='已完成 '+state.done.length+' / 39';
  let arr=story.filter(s=>(!n||(n===4?!state.done.includes(s.episode):(s.episode<=20?1:s.episode<=37?2:3)===n))&&norm([s.episode,s.title,...s.places,s.note].join(' ')).includes(q));
  return [arr,`<div class="card listing">${arr.map(s=>storyItem(s,true)).join('')}</div>`]
 });
}
function drawSources(){
 const group=(title,body)=>`<section class="card sourceGroup"><h2>${title}</h2>${body}</section>`;
 const row=(url,title,note)=>`<div class="record">${external(url,title)}<p>${note}</p><a class="address" href="${url}" target="_blank" rel="noopener noreferrer">${url}</a></div>`;
 const others=unique([...Object.keys(articles),...events.flatMap(e=>[e.url,e.support,e.routeURL].filter(Boolean))]).filter(u=>!u.includes('bilibili.com')&&u.startsWith('https:')&&![src.fixed,src.wild].includes(u));
 main.innerHTML=`<section class="card filter factIntro"><b>游戏内可读取的字段以 ${gameMark()} 为准</b>　有作者原话依据的设计说明会列出文档行号与公开出处。实况用于确认出场和流程。培养推荐、换人对策及回访时间由本站整理。<div><a href="#alerts">行前提醒 →</a>　${checkLink()}　<a href="#trainers">训练家配置 →</a></div></section>`+
 group('1.0 游戏文件与核对方法',gameSources(row)+row(src.release,'fevwind · 版本发布帖','版本背景。群内文件信息和公开出处分开列示。')+
 row('https://github.com/ivylyx/absolute-soulsilver-wiki/blob/main/scripts/audit_rom.py','本站核对工具 · 只读检查','可用同版本文件复核数值表、训练家、道具和教学参数。地图通行与剧情顺序另见攻略或实况。'))+
 group('绝对魂银 The End 1.0 · 版本与作者资料',
 row(src.release,'fevwind · 绝对魂银吧发布帖','本站为非官方整理，部分链接可能需要登录百度贴吧。')+
 row(src.first,'fevwind · The End 数据帖','链接由君祭的转载回溯，部分原帖可能需要登录或验证。')+
 row(src.pre,'神奇宝贝新生代 · 君祭转载 The End 资料','发布前的公开整理，数值有出入时本站优先采用 1.0 游戏文件。')+
 row(src.bug,'fevwind · 问题反馈与说明','可查看跑鞋、进化等规则的作者说明。'))+

 group('QQ 群文件 · The End 1.0',`<p>在 QQ 群文件中打开「绝对魂银The End 1.0」文件夹，可按下列文件名和日期查找。群内资料没有公开直链，以下链接指向站内来源信息。本站只整理游戏数据，不提供群文件下载。</p>`+
 Object.entries(qqFiles).map(([k,[name,date,desc]])=>`<div class="record"><b>${name}</b>　${qqLink(k)}<p>${date} · ${desc}</p></div>`).join(''))+
 group('捕捉、交换与定点记录',row(src.wild,'忘恩傅艺 · 全国图鉴分布','与群文件中的捕捉记录交叉整理。部分资料未标注小版本。普通遇敌优先采用游戏内分区表。')+row(src.fixed,'白希洛 · 定点精灵','赠送条件、交换与定点事件。')+row('https://tieba.baidu.com/p/5201805086','咸鱼comming · 龙系道馆固定闪各类组成链接','贴吧精品目录收录的问答汇总，配合群内记录回查。'))+
 group('个人队伍与伤害计算',`<button class="link" data-detail="evidence/1">对战数据、道具与招式效果依据 →</button><p>${gameMark()}　种族值、属性、相克表、配招和对手配置用于备战与伤害估算。队员搭配、首发和补强建议来自本站分析。训练家的性格和特性按本版建队规则推算。</p><div><a href="#team">我的队伍 →</a>　<a href="#calc">伤害计算 →</a></div>${ssModelSources()}`)+
 group('阶段备战的判定方法',`<p>各阶段以进入该场对战前为界。<a href="#roads">道路开放时间</a>结合 1.0 地图边界、出入口、地形与剧情脚本推定。到达入口后，草地、水面和特定事件还要分别判断。按 70 君与沁竹成书的实况及图文攻略整理，关都可调整顺序。${external('https://www.andlaou.com/archives/62343/12/','先挑战阿杏的路线')}。标注“路线推定”的项目依据可抵达地点、分布表、秘传机要求及攻略回访时间整理，商店上架时间、限时事件和支线条件可能另有要求。进度待核的记录不计入战前累计。</p>
 <p>「常规新增」按全国图鉴编号，把本段常规直接获取的精灵与所有此前阶段比对。此前能在野外捕捉、单独领取、普通交换、复活化石或经这些来源进化的，都从新增里排除。跨周目不重置，换地点、时段、钓竿和冲浪也不重复计算。可在「本段全部途径」查回这些记录。</p>
 <p>烟墨异色问答、互斥赠送、定点和固定闪光单列。每组限选只有一次机会，不会占用常规首获。例如烟墨问答能选蔓藤怪，之后学会冲浪，能到 44 号道路湖心草丛遇到它时才计入常规新增。</p>
 <p>进化按 1.0 进化表、升级招式和所需物品或队友的取得进度推算，不限培养等级。性别、亲密度、时段、招式回忆等仍须自行满足。未推算配种、外部交换或个人存档的实际选择。对策为本站分析。招式教学单列，技能机编号以游戏内对应表为准。</p>
 <details><summary>战前资源与原片时间点</summary>${events.flatMap(e=>[e.url,e.routeURL].filter(u=>u?.includes('bilibili')).map(u=>row(u,e.place+' · '+e.items.join('、'),e.note))).join('')}</details>`)+
 group('流程与视频',row(src.video,'刨根问底的70君 · The End 1.0 实况','流程页按 39 个分集索引。关都道馆的先后顺序可有差异。')+row('https://www.bilibili.com/video/BV1fr4y1q7ym/','摸鱼咕咕怪 · 一周目','城都道馆次序与联盟阶段参考。')+`<details><summary>沁竹成书 · 1.0 实况与神兽专题（${bonus.length} 集）</summary>${bonus.map(s=>row(s.url,s.title,'补充实况')).join('')}</details>`)+
 group('玩家攻略与转载出处',`<p>以下图文有些仅注明 The End，未逐项验证 1.0 实机数据。部分网页为转载或汇编，老友网的攻略未附首发链接，本站只标出实际查阅的页码。百度经验的文章注明谢绝转载，点击原图可前往作者的图源。</p>`+others.map(u=>row(u,u.includes('andlaou')?'老友网 · 2020-05-19 · 未署名图文整理 '+(u.split('62343')[1].split('/').join('')||1):articles[u]?articles[u].author+' · '+articles[u].title:u.includes('tieba')?'moneyqq9 · 绝对魂银吧 1.0 攻略':'玩家经验',(articles[u]?'百度经验标注原创 · 更新于 '+articles[u].date+' · ':'')+unique([...events.filter(e=>e.url===u).map(e=>e.place),...scenes.filter(s=>s.url===u).map(s=>s.place)]).join('、'))).join(''))+
 group('对战阵容与实况',`<p>队伍以 1.0 训练家配置为准，按实况或图文核对身份与出场。训练家编号可在对战详情中查阅。应对建议由本站整理。人物图取自 ${external(coachSource,'Pokémon Showdown 训练家图集')}，仅作身份识别。城都 8 馆的 31 个席位和等级均经 70 君 1.0 实况与摸鱼咕咕怪 The End 实况交叉核对。关都 8 馆的 48 个席位与等级以 70 君的实况为据。出场顺序会随战况变化。</p>`+battles.map(b=>`<div class="record"><b>${b.name} · ${b.badge}</b><div>${battleSources(b)}</div></div>`).join(''))+
 group('原版像素地图与城镇全景',row(mapSource,'stef-timmermans · poke-router-hgss','本站采用的心金魂银双地区像素拼图。按下方实况校准坐标，精灵球和分布图标为本站叠加。')+row('https://bulbapedia.bulbagarden.net/wiki/File:Johto-Kanto.png','MARXOR 与 Halcyon VI · 2009 年城都和关都拼图','Bulbapedia 收录的早期同类图。尚未确认与上述拼图的传承关系。')+`<p>原版地形供对照，剧情与人物位置以 The End 1.0 实机为准。城镇图由 Poképédia 用户上传，关都图片通过原站查看。${external('https://www.pokepedia.fr/Pok%C3%A9p%C3%A9dia:Copyrights','Poképédia 版权说明')} ${external(townLicense,'百科默认 CC BY-NC-SA 3.0')}。游戏图像权利归 Pokémon、Nintendo、Creatures、GAME FREAK 及相应权利人。</p><details><summary>城镇图出处与上传者</summary>${towns.map(v=>row(v.url,v.label,v.author)).join('')}</details>`)+
 group('游戏地图与实景',[...frames,...fieldShots].map(f=>row(frameUrl(f),(f.n||f.desc)+' · 第 '+f.p+' 集 '+Math.floor(f.t/60)+' 分 '+(f.t%60)+' 秒','刨根问底的70君 · 绝对魂银 The End 1.0 '+(f.n?'飞翔选点画面。':'城镇实况。'))).join('')+
 `<details><summary>地点画面与出处 · ${scenes.length} 处</summary>${scenes.map(v=>row(v.url,v.place+' · '+v.site+' · '+v.author,external(v.img,v.site==='哔哩哔哩'?'视频封面':'原图')+' '+v.note)).join('')}</details>`)+
 group('原版参照与图像',row('https://github.com/pret/pokeheartgold/tree/master/files/poketool','pret · 心金魂银原版数据','对照第四世代基础表、进化、招式与学习器标记。')+row('https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv','PokéAPI · 公开数据表','通行译名、第四世代属性、未调整种族值、原版招式与进化的历史对照。图鉴统计按默认形态，额外形态单列于详情。')+row('https://www.npmjs.com/package/@pkmn/dex/v/0.11.3','@pkmn/dex 0.11.3','按第四世代的 493 个默认形态交叉核对种族值、属性和普通特性。比较时统一译名并忽略特性排列顺序。原表个别增减箭头与数值不符，本站以数值计算差额。')+row(src.map+'Johto','Bulbapedia · 城都','地点、道路与相邻区域参考。')+row(src.map+'Kanto','Bulbapedia · 关都','地图为自行绘制的区域示意图，不表示改版的实际通行条件。')+row(src.sprite,'PokéAPI · 第四世代像素图','图鉴使用原版心金魂银公开像素图作识别参考。比对普通色调色板时，#134、157、161、172、210、413、421 的公开图有部分颜色不在 1.0 对应色表中。站头洛奇亚取自白金。宝可梦相关形象归原权利人所有。')+row('https://github.com/PokeAPI/sprites/blob/98a4cf94388cbe17071e060640be8a217a1c7a93/sprites/pokemon/versions/generation-iv/heartgold-soulsilver/397.png','姆克鸟 · 心金魂银原图','图鉴编号 397，普通色正面像素图。已核对 1.0 的普通色表。')+row('https://lucide.dev/','Lucide','界面图标，许可见站点 assets/LUCIDE-LICENSE.txt。')+row('https://sum-light.github.io/azoth-wiki/locations/atlas/','宝可梦水银百科 · 地点地图','地图查询功能的设计参考。'));
}
function section(n,body){
 return body?`<section class="block"><h3>${n}</h3>${body}</section>`:'';
}
const evolutionRow=e=>`<div class="evo">${pLink(e.from)}<span>${e.method}<br>${gameMark()+(e.unchanged?'':' · 改版调整')}</span>${ic('arrow-right',16)}${pLink(e.to)}</div>`;
const itemLink=(n,tutor=false)=>`<button class="link" data-detail="item/${items.indexOf(n)}">${bagIcon(n,24,tutor)}${n}</button>`;
function record(e,list='place',which){
 const condition=e.gate&&!e.note.includes(e.gate)?e.gate:'';
 return `<div class="record"><div class="chips">${list!=='place'?locLink(e.place):''}${list!=='pokemon'?e.pokemon.map(pLink).join(''):''}${list!=='item'?e.items.map(n=>itemLink(n,e.machine==='定点教学')).join(''):''}</div><p>${shinyBadge(e)} ${e.note} ${slotInfo(e,which)} ${condition}　${stageCitations(e,which)} ${progressTag(e)}</p></div>`;
}
function moveAcquisition(m){
 const code=moveNumber(m.name),rows=inOrder(itemRefs(m.name).filter(e=>e.machine));
 const render=e=>record(e,'item',m.name);
 const machines=rows.filter(e=>e.machine!=='定点教学').map(render).join('');
 const tutors=rows.filter(e=>e.machine==='定点教学').map(render).join('');
 return (code?section('入手提示 · '+code,machines||'<p class="sub">光盘获取地点待核</p>'):'')+section('教学地点 · 定点教学',tutors);
}
function showDetail(k,id){
 let title,body='',head='';
 if(k==='place'&&places[id]){
  const p=places[id],a=eventsOf(p),episodes=story.filter(s=>s.places.includes(p.name)),tutors=training.filter(t=>t[0]===p.name);
  title=p.name;head=`${thumb(p)}<div><div class="sub">${regions[p.region]}地区 · ${kinds[p.type]}</div><h2 id="dialogTitle">${title}</h2></div><button data-mapto="${p.id}" class="link">${ic('locate',16)}在地图中查看</button>`;
  body=placeAnswer(p)+placeTrail(p)+(runState.wiki?roadSummary(p):travelSummary(p)+placeCautions(p)+roadSummary(p))+`<p>${p.desc}</p><div class="chips">${p.neighbors.map(locLink).join('')}</div>
   <div class="sub">${p.name==='吉花市'?'本版地名「吉野市」。':''}相邻区域参考 ${external(src.map+(p.region?'Kanto':'Johto'),'原版地理')}，实际通行受剧情限制。</div>`+
   (p.name==='烟墨市'?'<a class="callout" href="#guide/quiz">反查异色问答的 '+quiz.length+' 组答案 →</a>':'')+
   sceneOf(p)+relatedBattles(b=>b.place===p.name,'当地对战')+distribution(p)+
   section('地图中的训练家配置',trainerPlaces(p))+
   section('道具与事件',recordsFold(a.filter(e=>!e.pokemon.length&&!(e.shop&&e.machine)&&!e.held).sort((x,y)=>Number(!x.before)-Number(!y.before)),e=>record(e),8))+
   section('野生携带',a.some(e=>e.held)?`<details class="fold"><summary>查看 ${a.filter(e=>e.held).length} 条可能的携带记录</summary>${a.filter(e=>e.held).map(e=>record(e)).join('')}</details>`:'')+
   section('训练与招式',tutors.map(trainRow).join(''))+
   section('流程提示',episodes.map(s=>storyItem(s)).join(''))+(runState.wiki?placeCautions(p)+travelSummary(p):'')+
   (!a.length&&!episodes.length&&!tutors.length?'<p class="sub">这里暂时只有地理资料。还没有可核实的改版记录。</p>':'');
 }else if(k==='warning'&&cautions[id]){
  title=cautions[id].title;body=warningDetail(cautions[id]);
 }else if(k==='list'&&places[id]){
  const p=places[id];title=p.name+' · 探索清单';
  head=`${thumb(p)}<div><div class="sub">${regions[p.region]}地区 · 探索清单</div><h2 id="dialogTitle">${p.name}</h2></div><button class="link" data-detail="place/${id}">地点资料 ${ic('chevron-right',14)}</button>`;
  body=journalPanel(p);
 }else if(k==='pokemon'&&dex[id-1]){
  const p=dex[id-1],a=events.filter(e=>e.pokemon.includes(id)),ev=evolutions.filter(e=>e.from===id||e.to===id),qa=quiz.filter(t=>t[5]===id);
  title=p.name;
  head=`${sprite(id,84)}<div><small>#${pad(id)}　${p.en}</small><h2 id="dialogTitle">${p.name} ${p.types.map(pill).join('')}</h2></div>`;
  body=pokemonBody(p,a,ev,qa);
 }else if(k==='trainer'&&partiesById.has(id)){
  title='训练家 #'+id;body=partyBody(partiesById.get(id));
 }else if(k==='battle'&&battles[id]){
  const b=battles[id];title=b.name;head=battleHead(b,true);body=(runState.wiki?'':battleFocus(b)+pveBrief(b))+battleBody(b);
 }else if(k==='held'&&boardHeld[id]&&!items.includes(romItems[id])){
  title=romItems[id];head=`${itemIcon(id,48)}<h2 id="dialogTitle">${title}</h2>`;body=boardItemDetail(id)+'<div class="sub">1.0 训练家队伍中有此道具，玩家获取途径待核实。</div>';
 }else if(k==='evidence'&&id===1){
  title='对战数据与计算依据';body=boardProfileEvidence();
 }else if(k==='move'&&skills[id-1]){
  const m=skills[id-1];title=m.name;head=`${itemIcon(moveNumber(m.name),48)}<h2 id="dialogTitle">${m.name}</h2><b class="tm-code">${machineTitle(m.name)}</b>`;
  body=(runState.wiki?'':moveAdvice(m))+`<div class="row">${pill(m.type)}${m.category}　威力 ${m.power??'—'}　命中 ${m.accuracy??'—'}　PP ${m.pp}</div><p class="sub">#${pad(id)}　${m.en} ${m.alias?' · 旧称 '+m.alias:''}</p>
  <p>${(m.adjusted?displayChange(m):'表内参数与原版一致')+'　'+(m.note||'')}　${gameMark()} ${m.nameSource?external(m.nameSource,'实况招式名'):''} ${csv('move_changelog','历史变更')}</p>`+

  boardMoveDetail(m)+(m.category!=='变化'?`<a class="ssTrial link" href="#calc/test/${id}">${ic('zap',15)} 试算这个招式的伤害 →</a>`:'')+collectionToggle('move',id)+contextCautions('items',m.name)+moveAcquisition(m)+
  buildExtraList(0,m.id)+tmDetail(m)+relatedBattles(b=>b.team.some(t=>t.moves.some(n=>n===m.name||n===m.alias||battleMoveIds[n]===m.id)),'配置或实况中有此招的对手')+moveRecords(m)+npcRecords(m);
 }else if(k==='item'&&items[id]){
  title=itemAliases[items[id]]||items[id];
  head=`${bagIcon(title,48,itemRefs(title).every(e=>e.machine==='定点教学'))}<h2 id="dialogTitle">${title}</h2>`;
  body=(runState.wiki?'':gearAdvice(title))+collectionToggle('item',items.indexOf(title))+boardItemDetail(boardItemId[title])+contextCautions('items',title)+section('获取记录',inOrder(itemRefs(title)).map(e=>record(e,'item',title)).join('')||'<p>此旧条目已重新核对。<a href="#guide/training">查最新教学与购买记录</a> · <a href="#checks">查看核对说明</a></p>')+
   section('相关进化',evoUses(title).map(evolutionRow).join(''))+
   section('对应招式',skills.filter(m=>m.name===title).map(skillLink).join(''));
 }else if(k==='qq'&&Object.values(qqFiles)[id]){
  const [n,d,description]=Object.values(qqFiles)[id];title=n;
  body=`<p>绝对魂银二群 → 群文件 → 绝对魂银The End 1.0 → ${n}</p><p>上传日期　${d}</p><p>${description}</p>${id===4?gameEvidence+checkLink():''}<p>该文件仅群内可见，暂无公开下载链接。</p><p>${[external(src.first,'作者公开数据帖')+' '+external(src.pre,'君祭转载'),external(src.wild,'公开分布帖'),external('https://tieba.baidu.com/p/5201805086','相关问答帖'),external(src.walk,'相关流程攻略'),external(src.release,'fevwind 版本发布帖')][id]}</p>`;
 }else return false;
 let readerRoute=['pokemon','move','place','battle'].includes(k)?k+'-'+id:'';
 if(k==='item'&&visibleItems.includes(title)){
  const move=skills.find(m=>m.name===title);
  if(itemRefs(title).some(e=>!e.machine))readerRoute='item-'+items.indexOf(title);
  else if(move)readerRoute='move-'+move.id;
 }
 const readerLink=readerRoute?
   '<a href="'+(location.hostname==='soulsilver-wiki.netlify.app'?'./':'https://soulsilver-wiki.netlify.app/')+'fast/'+readerRoute+'/">独立速查页 ↗</a>　':'';
 detail.innerHTML=`<div class="dialogbar">${history.state?.layer?'<button class="icon" data-action="back" aria-label="返回">'+ic('arrow-left')+'</button>':''}<span class="layerTitle">${title}</span><button class="icon" aria-label="复制链接" title="复制链接" data-copy-link>${ic('link',18)}</button><button data-action="close" class="icon" aria-label="关闭">${ic('x',21)}</button></div>
 <div class="inside">${['pokemon','place','battle','move','item'].includes(k)?viewSwitch(true):''}<div class="detailhead" autofocus tabindex="-1">${head||'<h2 id="dialogTitle">'+title+'</h2>'}</div>${body}
 <div class="sub bottom">${readerLink}<a href="#feedback" data-feedback>提建议或纠错</a>　数据按来源整理，部分记录仅注明 The End。 <a href="#sources">资料来源与版本说明 ↗</a></div></div>`;
 if(!detail.open)detail.showModal();
 if(k==='list')$('#taskSearch').value=travelUI.q;
 setupDetail(k,id);return true;
}
function resetFilters(){
  state.kind=-1;state.query='';state.method='';state.limit=guideLimit();$('#mapLimit').value=String(state.limit);history.replaceState(null,'',mapAddress());$('#locq').value='';$('#locKind').value=-1;$('#method').value='';listPlaces();
}
function expandMap(){
 let expanded=document.body.classList.toggle('zoomview'),btn=$('[data-action=expand]');
 btn.innerHTML=ic(expanded?'minimize':'maximize');btn.title=expanded?'收起地图':'展开地图';btn.setAttribute('aria-label',btn.title);
 applyTransform();
}
document.addEventListener('click',e=>{
 if(e.target===detail||e.target===search){
  let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target===detail?closeEntry():search.close();
  return;
 }
 if(!e.target.closest('#more summary')&&$('#more'))$('#more').open=false;
 if(!e.target.closest('.tools')&&$('#layers')){$('#layers').hidden=true;$('.layer-toggle').setAttribute('aria-expanded','false')}
 const b=e.target.closest('button,a,[data-detail]');if(!b)return;
 const d=b.dataset;
 if('feedback'in d){e.preventDefault();openFeedback();return}
 if(b.matches('.original .point')&&e.detail>0&&!e.target.closest('.portrait')){
  let closest=b,distance=Infinity;
  for(const el of $$('.point:not([hidden])')){
    const r=el.getBoundingClientRect(),dist=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);
    if(dist<distance){distance=dist;closest=el}
  }
  return openEntry(closest.dataset.detail)
 }
 if(d.detail){e.preventDefault();return openEntry(d.detail)}
 if(b.tagName==='A'&&b.getAttribute('href')?.startsWith('#')){
   if(search.open)search.close();
   if(detail.open)detail.close();
   if(location.hash===b.hash){render();window.scrollTo(0,0)}
 }

 if(d.track){
  const id=+d.track,p=byPlace[rowsWith(events,id)[0].place];closeEntry(true);
  if(state.page!=='atlas')state.trackRegion=p.region;
  state.region=p.region;state.limit=0;state.kind=-1;state.method='';state.layers=state.layers.map(()=>true);state.query=dex[id-1].name;state.overlay=true;
  if(state.page!=='atlas'){history.pushState(null,'','#atlas');render()}else{history.replaceState(null,'',mapAddress());drawAtlas()}
  $('#view').scrollIntoView({block:'center'});return;
 }
 if(d.mapto){
   let p=places[d.mapto];closeEntry(true);if(state.page!=='atlas')state.trackRegion=p.region;state.region=p.region;state.limit=0;state.query='';state.kind=-1;state.method='';state.layers[p.type]=true;
   if(state.page!=='atlas'){history.pushState(null,'','#atlas');render()}else{history.replaceState(null,'',mapAddress());drawAtlas()}
   state.zoom=1.6;const [xx,yy]=state.original?gameXY(p):[p.x/480,p.y/288];
   state.x=(.5-xx)*(state.original?$('.frame'):$('#view')).clientWidth*1.6;state.y=(.5-yy)*$('#view').clientHeight*1.6;applyTransform();
   $('[data-pin="'+p.id+'"]').classList.add('hit');$('#view').scrollIntoView({block:'center'});return;
 }
 if(d.episode){
  search.close();history.pushState(null,'','#guide');render();
  $('#q').value=story[+d.episode-1].title;$('#q').oninput();return;
 }
 if(d.cross!==undefined||d.region!==undefined){
  state.region=+(d.cross??d.region);zoomReset();
  if(d.region!==undefined&&!state.found.some(v=>v.p.region===state.region&&v.match)){
   state.kind=-1;state.method='';state.query='';$('#locq').value='';$('#locKind').value=-1;$('#method').value='';
  }

  drawRegion();return;
 }
 switch(d.action){
 case 'mode':
  state.original=!state.original;write('ss-original',state.original);
  history.replaceState(null,'',(state.original?'#original':'#illustrated')+(state.limit?'/before/'+state.limit:''));drawAtlas();
  if(document.body.classList.contains('zoomview')){const btn=$('[data-action=expand]');btn.innerHTML=ic('minimize');btn.title='收起地图';btn.setAttribute('aria-label',btn.title)}
  break;
 case 'clear':resetFilters();break;
 case 'search':globalSearch();break;
 case 'theme':document.documentElement.dataset.theme=themes()?'light':'dark';write('ss-night',themes()?1:0);header();break;
 case 'close':search.open?search.close():closeEntry();break;
 case 'back':returningToLookup=!!history.state?.lookupParent;history.back();break;
 case 'layers':$('#layers').hidden=!$('#layers').hidden;b.setAttribute('aria-expanded',!$('#layers').hidden);break;
 case 'expand':expandMap();break;
 case 'plus':zoomAt(1.4);break;
 case 'minus':zoomAt(1/1.4);break;
 case 'locate':zoomReset();applyTransform();break;
 case 'resetQuiz':history.replaceState(null,'','#guide/quiz');state.quizEntry=undefined;drawGuide();break;
 }
});
document.addEventListener('change',e=>{
 if(e.target.dataset.done){let i=+e.target.dataset.done;
 state.done=e.target.checked?unique([...state.done,i]):state.done.filter(n=>n!==i);
 write('guide-progress',state.done);$('#q').oninput()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!document.querySelector('dialog[open]')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,select,textarea')){e.preventDefault();globalSearch()}
 if(e.key==='Escape'&&!detail.open&&!search.open&&!$('#feedbackBox')?.open){
 if($('#more')?.open)$('#more').open=false;
 else if($('#layers')&&!$('#layers').hidden)$('.layer-toggle').click();
 else if(document.body.classList.contains('zoomview'))expandMap();
 }
});
detail.oncancel=e=>{e.preventDefault();closeEntry()};
window.addEventListener('hashchange',render);
window.addEventListener('resize',()=>{if($('#view'))applyTransform()});
