// Executed in the same read-only data context as quick.cjs.
const primarySite='https://soulsilver-wiki.netlify.app/';
const siteName='绝对魂银 The End 1.0';
// Publication date of the current guide content, independent of rebuilds.
const guideUpdated='2026-12-31';
function pageTitle(label){
 const suffix='｜'+siteName;
 const fits=text=>Array.from(text+suffix).length<=32;
 if(fits(label))return label+suffix;
 const compact=label.replace(' · ','·').replace(/第 (\d+) 馆/g,'第$1馆')
  .replace(/的学习方式与数据$/,'学习条件');
 if(fits(compact))return compact+suffix;
 return compact.replace(/阵容与打法$/,'阵容').replace('战前攻略·','备战·')+suffix;
}
const hubs={
 '':['阶段备战与通关攻略','从城都开局到白银山决战，按 27 个阶段查流程、常规新增精灵、互斥赠送、技能机与对手配置。'],
 dex:['改版图鉴','按图鉴编号、特性和名称查询 493 种宝可梦的种族值、进化、获取和培养建议。'],
 changes:['种族值、属性与特性改动','对照第四世代与 The End 1.0 的宝可梦基础数据，查看六项种族值、属性及特性变化。'],
 atlas:['地图与精灵分布','按地点查询城都和关都的野生宝可梦、出现时段、遭遇方式和道具。'],
 roads:['道路开放时间','47 条道路的入口、剧情限制、冲浪和钓鱼回访条件，附地图连接与脚本核对记录。'],
 shiny:['定点闪光与交换','38 组固定异色事件，包含队首要求、出现位置、等级和固定个体值。'],
 quiz:['烟墨市异色问答','在烟墨镇东侧民宅参加一次性异色问答。按目标精灵反查脚本选项次序，含跳过颜色题的路线。'],
 spotlight:['改版特色与冷门精灵','从适应力大针蜂、单纯鲶鱼王到晴天搭档，查改动数据与本站实战分析。'],
 skills:['招式与技能机','检索 467 个招式的威力、命中、PP、学习等级和遗传、教学、机器兼容条件。'],
 items:['道具获取与进化','按名称查拾取、商店、剧情赠送、野生携带和进化用途，价格与获取条件分开核对。'],
 battles:['关键对战阵容','按流程查找 50 场对战的对手、等级、携带道具、特性、配招和应对建议。']
};
function searchMeta(route,title,info){
 const [kind,raw]=route.split('-'), id=+raw;
 let [label,blurb]=hubs[route]||[];
 let parent=info?.parent;
 if(kind==='stage'){
  const s=stageOf(id);
  label=s.name+'战前攻略 · '+s.label;
  blurb=s.town+'，'+journeys[s.part]+'第 '+id+' 段。'+s.path;
  parent='';
 }else if(kind==='place'){
  const p=places[id];
  label=p.name+'精灵分布与道具';
  blurb=regions[p.region]+' · '+p.name+'。'+p.desc+' 查看野生遭遇、事件与相邻地点。';
  parent='atlas';
 }else if(info){label=info.label;blurb=info.blurb}
 if(!label||!blurb)throw Error('Missing search copy '+route);
 const self=primarySite+'fast/'+(route?route+'/':'');
 const heading=pageTitle(label);
 const description=siteName+' · '+blurb.replace(/\s+/g,' ').trim();
 const trail=[[siteName,primarySite]];
 if(parent!==undefined)trail.push([hubs[parent][0],primarySite+'fast/'+(parent?parent+'/':'')]);
 trail.push([label,self]);
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':info?'WebPage':'CollectionPage','@id':self+'#page',name:heading,description,url:self,inLanguage:'zh-CN',isPartOf:{'@id':primarySite+'#website'},breadcrumb:{'@id':self+'#trail'}},
  {'@type':'BreadcrumbList','@id':self+'#trail',itemListElement:trail.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
 ]};
 const meta='<title>'+esc(heading)+'</title><meta name="dateUpdate" content="'+guideUpdated+'"><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+self+'">'+
 '<meta property="og:title" content="'+esc(heading)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+self+'"><meta property="og:type" content="website">'+
 '<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>';
 const prefix=route?'../../':'../';
 const crumbs=trail.slice(0,-1).map(([name,url])=>'<a href="'+prefix+url.slice(primarySite.length)+'">'+esc(name)+'</a>').join(' <span>›</span> ');
 return {meta,crumbs};
}
const pathMon=id=>'../pokemon-'+id+'/';
const pathMove=id=>'../move-'+id+'/';
const pathGear=id=>'../item-'+id+'/';
const pathBattle=id=>'../battle-'+id+'/';
const gearNames=visibleItems.filter(n=>itemRefs(n).some(e=>!e.machine));
const gearIDs=new Map(gearNames.map(n=>[n,items.indexOf(n)]));
const pageMoves=new Map(skills.map(m=>[m.name,m.id]));
function gearURL(n,asMove=false){
 if(!asMove&&gearIDs.has(n))return pathGear(gearIDs.get(n));
 if(pageMoves.has(n))return pathMove(pageMoves.get(n));
 return '';
}
