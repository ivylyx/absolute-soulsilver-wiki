'use strict';
// 数字由本站的 1.0 表读取。说明按效果号查找，实况确认与推算分开显示。
const boardRepo='https://github.com/pret/pokeheartgold/blob/master/';
const boardItemId=Object.fromEntries(Object.keys(boardHeld).map(id=>[romItems[id],+id]));
const boardItemPath=id=>items.includes(romItems[id])?'item/'+items.indexOf(romItems[id]):'held/'+id;
function boardItemText(id){
 const [,effect,param]=boardHeld[id];
 return boardHeldNotes[effect].replace('{p}',param);
}
const boardMoveSet=new Set(battles.flatMap(b=>b.team.flatMap(m=>m.moveIds)).filter(Boolean));
function boardItemEstimate(u,stats){
 const [,effect,param]=boardHeld[u.item],hp=stats.hp;
 let mark='';
 if(effect===1||effect===13)mark=`HP ≤ ${Math.floor(hp/2)} 时触发，最多回复 ${effect===1?param:Math.max(1,Math.floor(hp*param/100))} HP`;
 if([36,38,39].includes(effect))mark=`HP ≤ ${Math.floor(hp*(u.ability==='贪吃鬼'?2:1)/param)} 时触发`;
 if(effect===69||effect===109&&ssDex(u).types.includes('毒'))mark=`每回合最多回复 ${Math.max(1,Math.floor(hp/16))} HP`;
 if(effect===98)mark=u.ability==='魔法防守'?'魔法防守通常可免除宝珠扣血':`每次触发损失 ${Math.max(1,Math.floor(hp/10))} HP`;
 if(effect===115)mark=`围巾生效时速度 ${Math.floor(stats.spe*1.5)}`;
 if(effect===56){
  const moves=unique(u.moves.filter(id=>romEffects[id].kingsRock).map(id=>skills[id-1].name));
  mark=moves.length?moves.join('、')+'有王者之证触发标记':'本组配招未见相应标记';
 }
 return mark?`<div class="itemEstimate">本站推算 · ${mark}</div>`:'';
}
const boardMoveText=id=>{
 const r=romEffects[id];
 if(!r||!boardMoveSet.has(id)||!Object.hasOwn(boardMoveNotes,r.effect))return '';
 const raw=boardMoveNotes[r.effect];
 // 如暴风与打雷共用效果号，只解读已能从效果表判断的部分。
 if(r.effect===152&&r.chance>0)return raw+'，'+r.chance+'% 麻痹';
 const fixed=raw.replace('{c}',r.chance===100?'':r.chance+'% ');
 return !raw.includes('{c}')&&r.chance&&r.chance<100?fixed+'，附加判定表值 '+r.chance+'%':fixed;
};
function boardItemDetail(id){
 if(!boardHeld[id])return '';
 const [row,effect,param]=boardHeld[id];
 return `<div class="ruleReadout"><b>携带效果</b>　${boardItemText(id)}
 <div class="sub">${gameMark()} · 道具 #${id} · 效果 ${effect} · 参数 ${param}<br>本站按第四世代规则解释　${external(boardRepo+'files/itemtool/itemdata/item_data.csv#L'+(row+2),'道具对照')}　${external(boardRepo+'src/battle/overlay_12_0224E4FC.c','对战处理')}</div></div>`+
 relatedBattles(b=>b.team.some(m=>m.itemId===id),'携带这件道具的对手');
}
function boardMoveDetail(s){
 const r=romEffects[s.id],note=boardMoveText(s.id);
 if(!note)return '';
 return `<div class="ruleReadout"><b>招式效果</b>　${note}。<div>${boardTraits(s)} · 优先度 ${r.priority>0?'+':''}${r.priority}</div>
 <div class="sub">${gameMark()} · 效果 ${r.effect}　${external(boardRepo+'include/constants/move_effects.h','效果对照')}<br>本站按第四世代规则解释，概率为招式表基础值。</div></div>`;
}
function boardTraits(s){
 const f=romEffects[s.id];
 return [s.target,f.contact&&'接触',f.punch&&'拳类',f.sound&&'声音'].filter(Boolean).join(' · ');
}
function boardSheetMove(id,index,u,bid,i){
 if(!id)return `<div class="sheetEmpty">第 ${index+1} 槽 · 空位</div>`;
 const s=skills[id-1],fx=romEffects[id];
 const hp=id===237?SS4.Stats.getHiddenPower(ssGen,ssMon(u).ivs):null;
 const type=hp?ssZhType(hp.type):s.type;
 const power=hp?hp.power:s.power||(s.category==='变化'?'—':[38,40,87,88,189].includes(fx.effect)?'特殊':'可变');
 const canTry=s.category!=='变化'&&!ssUnsupported[id];
 const name=`<button class="link" data-detail="move/${id}">${s.name}</button>`;
 const priority=fx.priority===0?'':' · 优先度 '+(fx.priority>0?'+':'')+fx.priority;
 return `<div class="sheetMove" data-move-slot="${index+1}">
 <div class="sheetMoveHead"><span>${name}${pill(type)}<small>${s.category}</small></span><b>${power}</b><b>${s.accuracy?s.accuracy+'%':'—'}</b><b>${s.pp}</b></div>
 <div class="sheetMoveInfo"><span>${boardTraits(s)}${priority} · ${boardMoveText(id)}${hp?'（推算）':''}</span>${canTry?`<a href="#calc/from/${bid}/${i}/${id}" aria-label="用${s.name}试算对手的伤害">试算 ${ic('arrow-right',12)}</a>`:''}</div></div>`;
}
function boardProfile(b,i){
 const m=b.team[i],u=ssFoe(m),d=ssDex(u),raw=ssMon(u).rawStats;
 const n=ssBridge.natures[ssNature[u.nature].toLowerCase()];
 const sign=k=>n.plus===n.minus?'':n.plus===k?'up':n.minus===k?'down':'';
 const source=m.abilitySource==='form'?'形态唯一':m.ability?'实况或攻略':'推算';
 return `<div class="sheetContent">
 <div class="sheetNumbers">
 <div><small>能力</small>${axes.map((v,j)=>`<small class="${sign(ssStats[j])}">${v}</small>`).join('')}</div>
 <div><span>面板</span>${ssStats.map(k=>`<b class="${sign(k)}">${raw[k]}</b>`).join('')}</div>
 <div><span>种族值</span>${d.stats.map(v=>`<span>${v}</span>`).join('')}</div></div>
 <div class="sheetFacts"><strong>${ssNatureText(u.nature)}</strong><span>种族值合计 ${sum(d.stats)}</span></div>
 <div class="sheetHint">面板按 Lv.${m.lv}、各项个体 ${u.iv[0]}、努力 0 和推算性格计算，未计道具、特性和场地。</div>
 <div class="sheetEffect"><b>特性 · ${u.ability}</b><small>${source}</small>　${boardAbilityNotes[u.ability]}</div>
 <div class="sheetEffect"><button class="link" data-detail="${boardItemPath(u.item)}">道具 · ${itemIcon(u.item)}${ssItemName(u)} ${ic('chevron-right',12)}</button>　${boardItemText(u.item)}${boardItemEstimate(u,raw)}</div>
 <div class="sheetMoveHead sheetLegend"><span>招式 · 属性 · 分类</span><span>威力</span><span>命中</span><span>PP</span></div>
 ${m.moveIds.map((id,j)=>boardSheetMove(id,j,u,b.id,i)).join('')}
 <div class="sheetHint">参数按 1.0 招式表，概率为基础值。道具、特性与效果说明按第四世代规则整理。</div>
 <div class="sheetLinks">${gameMark()}<button data-detail="evidence/1" class="link">计算与效果依据</button><button data-detail="pokemon/${m.id}" class="link">查看图鉴 ${ic('arrow-right',13)}</button></div>
 </div>`;
}
function boardProfileEvidence(){
 const paths=[['能力值计算','src/pokemon.c#L314-L388'],['训练家建队','src/trainer_data.c#L134-L456'],['招式数据结构','include/move.h'],['招式效果号','include/constants/move_effects.h'],['招式效果脚本','files/battledata/script/effect_script'],['道具参数','files/itemtool/itemdata/item_data.csv'],['携带效果号','include/constants/items.h'],['特性与道具触发','src/battle/overlay_12_0224E4FC.c'],['招式结算','src/battle/battle_controller_player.c'],['觉醒力量','src/battle/battle_command.c#L3674-L3691']];
 return `<p>${gameMark()}　训练家与队伍取自 a/0/5/5、a/0/5/6，形态种族值来自 a/0/0/2，招式和携带道具的数值分别来自 a/0/1/1 和 a/0/1/7。招式按原槽展示，保留重复和空位。</p>
 <p>${foeMethod.note} 觉醒力量按个体值推算。面板速度不含讲究围巾等对战修正。</p>
 <p>中文效果说明由本站依据效果号、公开程序与第四世代规则整理。表内几率未计天恩等修正。特殊机制未逐项实机验证。</p>
 <div class="battleSources">${paths.map(([n,path])=>external((path.endsWith('effect_script')?boardRepo.replace('/blob/','/tree/'):boardRepo)+path,'pret · '+n)).join('')}${external('https://github.com/smogon/damage-calc','Smogon · 能力与伤害计算')}</div>`;
}
function boardFold(b,i,stats){
 const m=b.team[i];
 return `<details class="combatSheet" data-profile="${b.id}/${i}">
 <summary aria-label="${memberName(m)}的能力、招式和道具详情">
 <span class="sheetQuick"><span>推算</span>${ssStats.map((k,j)=>`<span>${axes[j]}<b>${stats[k]}</b></span>`).join('')}</span>
 <span class="sheetAction"><span>数据</span>${ic('chevron-down',13)}</span></summary></details>`;
}
const boardAllButton=()=>`<button class="allProfiles" data-all-profiles aria-expanded="false">全部展开 ${ic('chevron-down',14)}</button>`;
function setBoardFold(fold,open){
 const name=fold.closest('.battleMon').querySelector('[data-open-profile]');
 name.setAttribute('aria-expanded',open);
 name.title=(open?'收起':'展开')+name.textContent+'的对战数据';
 fold.querySelector('.sheetAction>span').textContent=open?'收起':'数据';
 if(open&&!fold.querySelector('.sheetContent')){
  const [bid,i]=fold.dataset.profile.split('/').map(Number);
  const b=battles[bid],m=b.team[i];
  fold.insertAdjacentHTML('beforeend',boardProfile(b,i));
  if(fold.closest('.stageRoster')){
   fold.querySelector('.sheetContent').insertAdjacentHTML('beforeend',`<div class="sheetLinks">${rawLink(m.rom,'训练家 #'+m.rom+' · 队位 '+m.slot)}${m.configOnly?'仅配置':seenAt(b,m)}</div>`);
  }
 }
 fold.open=open;
}
function syncBoardFolds(root){
 const all=$('[data-all-profiles]',root);
 if(!all)return;
 const open=!$('.combatSheet:not([open])',root);
 all.setAttribute('aria-expanded',open);
 all.innerHTML=(open?'全部收起 ':'全部展开 ')+ic('chevron-down',14);
}
document.addEventListener('click',e=>{
 const control=e.target.closest('[data-all-profiles],.combatSheet>summary,[data-open-profile]');
 if(!control)return;
 const root=control.closest('.battleCard,.block,.stageRoster');
 if(!root)return;
 e.preventDefault();
 if(control.hasAttribute('data-all-profiles')){
  const open=control.getAttribute('aria-expanded')!=='true';
  $$('.combatSheet',root).forEach(el=>setBoardFold(el,open));
 }else{
  const card=control.closest('.battleMon'),el=$('.combatSheet',card);
  setBoardFold(el,!el.open);
  if(el.open){
   const dialog=card.closest('dialog'),limit=dialog?dialog.getBoundingClientRect().bottom:innerHeight;
   if(card.getBoundingClientRect().bottom>limit){
    const top=dialog?$('.dialogbar',dialog).getBoundingClientRect().bottom:card.closest('.stageRoster')?$('#stageTabs').offsetHeight:0;
    (dialog||window).scrollBy(0,card.getBoundingClientRect().top-top-8);
   }
  }
 }
 syncBoardFolds(root);
});
