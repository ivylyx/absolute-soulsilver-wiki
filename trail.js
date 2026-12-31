'use strict';
// These are story stops in itinerary order, not an assertion of direct map edges.
const trailStops=[
 '若叶镇 29号道路 吉花市 30号道路 31号道路 桔梗市 喇叭芽之塔 桔梗市',
 '桔梗市 黑暗穴 36号道路 37号道路 圆朱市 烧焦塔 圆朱市',
 '圆朱市 38号道路 39号道路 浅葱灯塔 浅葱市',
 '浅葱市 圆朱市 研钵山 卡吉镇 44号道路 冰雪通路 卡吉镇',
 '44号道路 冰雪通路 烟墨市',
 '烟墨市 龙穴 圆朱市 阿露福遗迹 连接洞穴 桧皮镇 呆呆兽之井 连接洞穴 桧皮镇',
 '桧皮镇 桐树林 34号道路 满金市',
 '桔梗市 湛蓝市 狩猎地带 湛蓝市',
 '若叶镇 27号道路 都城瀑布 26号道路 冠军之路 宝可梦联盟',
 '愤怒之湖 枯叶市 12号道路 发电厂 华蓝市 月见山 枯叶市',
 '发电厂 月见山 华蓝市','12号道路 13号道路 14号道路 15号道路 浅红市',
 '月见山 3号道路 尼比市','尼比市 玉虹市','常磐森林 真新镇 满金市','满金市 金黄市',
 '红莲镇 双子岛','双子岛 常磐市','真新镇 阿露福遗迹','宝可梦联盟','白银山 28号道路',
 '湛蓝市 漩涡列岛','常磐市','玉虹市 满金市','白银山','白银山','白银山'
].map(row=>row.split(' ').map(name=>byPlace[name]));
function firstStop(p){
 const route=roadsByName.get(p.name);
 if(route)return route.stage;
 const it=trailStops.findIndex(line=>line.includes(p));
 const evidence=travelLists[p.id].map(t=>t.before).filter(Boolean);
 if(it>=0)evidence.push(it+1);
 return evidence.length?Math.min(...evidence):0;
}
function returnTrips(no){
 const out=new Map();
 const add=(p,text,pinned=false)=>{
  text=text.replace(/。$/,'');
  if(!out.has(p))out.set(p,{p,notes:[],pinned:false});
  const trip=out.get(p);
  if(pinned)trip.pinned=true;
  if(!trip.notes.includes(text))trip.notes.push(text);
 };
 for(const [r,text] of roadsAt(no).later)add(byPlace[roadTitle(r)],text);
 for(const p of places){
  const {due}=fieldStats(p,no);
  if(due.length)add(p,'清单待办 · '+due.slice(0,3).map(t=>t.title).join('、')+(due.length>3?'等 '+due.length+' 项':''),true);
  if(!firstStop(p)||firstStop(p)>=no)continue;
  const events=eventsOf(p).filter(e=>primaryRecord(e)&&!e.detached&&e.before===no);
  for(const e of events.filter(e=>e.shiny))add(p,'固定闪光 · '+e.pokemon.map(i=>dex[i-1].name).join('、'));
  const water=unique(events.filter(e=>e.slots&&/冲浪|钓|水面/.test(e.how)).map(e=>e.how));
  if(water.length)add(p,'新增遇敌区域 · '+water.join('、'));
  const gear=unique(events.filter(e=>e.machine&&e.machine!=='定点教学').flatMap(e=>e.items));
  if(gear.length)add(p,'可取机器 · '+gear.slice(0,3).join('、')+(gear.length>3?'等 '+gear.length+' 台':''));
 }
 return [...out.values()].sort((a,b)=>Number(b.pinned)-Number(a.pinned));
}
function trailInfo(no){
 const s=stageOf(no),book=prepFor(no),line=trailStops[no-1],visits=returnTrips(no);
 const picks=travelPicks(s,book).filter(x=>!specialMon(x.path.source));
 const gear=[...machineFocus(book,no).slice(0,5),...[...book.gear].filter(([n,rows])=>rows.every(e=>e.before===no)&&/钓竿|学习装置|讲究|披带|心之鳞片|吃剩的东西|幸运蛋|不变之石|生命宝珠|银色之羽/.test(n))];
 return {s,line,visits,picks,gear,focus:byPlace[s.town]};
}
const mapTrail={tab:'line',spot:null};
function tripRows(visits){
 return visits.map(({p,notes,pinned})=>`<div class="trailVisit"><div>${locLink(p.name)} <button class="link" data-detail="list/${p.id}">${pinned?'待办':'清单'} ›</button></div><small>${notes.join('。')}</small></div>`).join('');
}
function trailPanel(data){
 const {s,line,visits,picks,gear}=data,tab=mapTrail.tab;
 const stop=(p,i)=>`<button data-trail-point="${p.id}" aria-pressed="${p===mapTrail.spot}"><i>${i+1}</i>${p.name}</button>`;
 const chosen=mapTrail.spot||data.focus;
 const links=unique(s.episodes).map(i=>external(story[i-1].url,'第 '+i+' 集')).join(' ');
 return `<div class="trailHead"><strong>${s.name}前${s.no!==runState.no?' · 预览':''}</strong>${stageLink(s.no,'阶段备战')}</div>
 <div class="trailTabs">${[['line','路线'],['visit','回访 '+visits.length],['find','沿途收获']].map(([k,t])=>`<button data-trail-tab="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>
 ${tab==='line'?`<div class="trailStops">${line.map(stop).join('')}</div><div class="trailFocus">${ic('map-pin',15)}${chosen.name} <button class="link" data-detail="place/${chosen.id}">查分布</button><button class="link" data-detail="list/${chosen.id}">探索清单</button></div>
 <details><summary>路线说明与流程出处</summary><p>${s.path}</p><small>节点按剧情列出，途中可能需要绕路。淡色点在本段尚无开放依据。${gameMark()} · ${links}</small></details>`:
 tab==='visit'?`<div class="trailScroll">${tripRows(visits)||'本段暂无新增回访。可在地点清单标记想去的地方。'}</div><a href="#explore">我的探索清单 ›</a>`:
 `<div class="trailScroll">${picks.map(({id,path,reason})=>`<div class="trailVisit"><div>${pLink(id)} ${locLink(path.source.place)}</div><small>${path.chain.length?'从'+dex[path.origin-1].name+'培养 · ':''}${reason}</small></div>`).join('')}
 ${gear.map(([name,[e]])=>`<div class="trailVisit">${itemLink(name)} · ${locLink(e.place)}</div>`).join('')}
 ${stageCautions(s.no)||''}${!gear.length&&!picks.length?'可在备战中查看累计资源。':''}</div>`}`;
}
function syncTrail(){
 const host=$('#mapTrail');if(!host)return;
 const shown=!runState.wiki&&state.limit>0&&!state.query&&!state.method&&state.kind<0;
 state.trail=shown?trailInfo(state.limit):null;
 host.hidden=!shown;
 host.innerHTML=shown?trailPanel(state.trail):'';
}
function trailMark(el,p,match){
 const data=state.trail;
 el.classList.remove('trailMuted','trailOn','trailHot','trailSpot');
 if(!data||!state.layers[p.type])return;
 const {s,line,focus,visits,picks,gear}=data;
 const highlight=mapTrail.tab==='visit'?visits.some(t=>t.p===p):mapTrail.tab==='find'?
  picks.some(v=>v.path.source.place===p.name)||gear.some(([,r])=>r[0].place===p.name):line.includes(p);
 const target=mapTrail.tab==='line'&&(mapTrail.spot||focus)===p;
 el.hidden=false;
 el.classList.toggle('trailMuted',!(firstStop(p)&&firstStop(p)<=s.no)&&!match&&!highlight);
 el.classList.toggle('trailOn',highlight);
 el.classList.toggle('trailSpot',target);
 if(highlight&&mapTrail.tab!=='line')el.classList.add('trailHot');
}
function placeTrail(p){
 const rows=eventsOf(p).filter(primaryRecord);
 if(runState.wiki){
  const ids=unique(rows.map(e=>e.mapId??e.ground).filter(k=>k!=null)),scripts=unique(rows.map(e=>e.script).filter(Boolean));
  return ids.length||scripts.length?`<details class="fold"><summary>原文件索引 · ${ids.length} 张地图 · ${scripts.length} 组脚本</summary>
  ${ids.length?'地图编号　'+ids.join('、'):''}${scripts.length?'<p>事件脚本　'+scripts.join('、')+'</p>':''}${gameMark()} · 对应条目可查具体表号和入口</details>`:'';
 }
 const no=runContext(),at=firstStop(p),later=at>no;
 const current=rows.filter(e=>e.before===no&&!e.detached);
 const picks=travelPicks(stageOf(no),prepFor(no)).filter(v=>v.path.source.place===p.name);
 const gear=unique(current.filter(e=>!e.held).flatMap(e=>e.items));
 const tip=returnTrips(no).find(t=>t.p===p);
 return `<div class="guideNote"><b>${stageOf(no).name}前 · ${later?'后续地点':at?'沿途提示':'开放时间待核'}</b>
 ${later?stageLink(at,'查看首次记录的阶段'):''}${tip?'<p>'+tip.notes.join('。')+'</p>':''}
 ${picks.map(t=>`<p>${pLink(t.id)} ${t.reason}</p>`).join('')}
 ${gear.length?`<p>本段可取　${gear.slice(0,5).map(n=>itemLink(n)).join(' ')}${gear.length>5?'等 '+gear.length+' 项':''}</p>`:''}
 <button class="link" data-detail="list/${p.id}">查看地点清单 ›</button></div>`;
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-trail-tab],[data-trail-point]');if(!btn)return;
 if(btn.dataset.trailTab){
  mapTrail.tab=btn.dataset.trailTab;mapTrail.spot=null;syncTrail();updateLayers();return;
 }
 const p=places[+btn.dataset.trailPoint];mapTrail.spot=p;
 state.region=p.region;state.layers[p.type]=true;zoomReset();drawRegion();
 $('#view').scrollIntoView({block:'nearest'});
});
