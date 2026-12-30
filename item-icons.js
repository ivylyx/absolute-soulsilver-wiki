'use strict';
// 图集按游戏道具编号排布。网址里的 item/ 序号只用于查找获取记录。
const itemIconIds=new Map(Object.entries(romItems).filter(([,n])=>n).map(([id,n])=>[norm(n),+id]));
for(const [,,,name,id] of scriptItems)if((id>0&&id<328)||id>427)itemIconIds.set(norm(name),id);
for(const [name,id] of Object.entries({
 '向尾喵玩偶':64,'竞争背心':215,'火山巨石':458,'冰空花束':466,
 '树果种植器':470,'杰尼龟水壶':477,'绿色宝珠':532
}))itemIconIds.set(norm(name),id);
for(const code of Object.keys(machines)){
 const id=(code.startsWith('TM')?327:419)+Number(code.slice(2));
 itemIconIds.set(norm(code),id);
 itemIconIds.set(norm(skills[machines[code]-1].name),id);
}
const itemSymbols={'跑鞋':'route','全国图鉴':'book-marked','地图卡':'map','铃铛':'tag','狗粮':'backpack','五色哨子':'layers','玻璃哨':'layers','降努力值树果':'layers','进化石':'layers'};
const tutorNames=new Set(events.filter(e=>e.machine==='定点教学').flatMap(e=>e.items));
function itemIcon(value,size=24){
 if(!value)return '';
 const id=typeof value==='number'?value:itemIconIds.get(norm(value));
 if(!id||id>536||id===428||(id>=113&&id<=134))return '';
 const x=id%24/23*100,y=Math.floor(id/24)/22*100;
 return `<i class="itemIcon" aria-hidden="true" data-item-id="${id}" style="--itemSize:${size}px;background-position:${x}% ${y}%"></i>`;
}
function bagIcon(name,size=24,tutor=false){
 const icon=tutor?'':itemIcon(name,size);
 if(icon)return icon;
 const symbol=tutor||tutorNames.has(name)?'book-open':itemSymbols[name]||'backpack';
 return `<i aria-hidden="true" class="itemSymbol" style="--itemSize:${size}px">${ic(symbol,Math.min(24,size-4))}</i>`;
}
