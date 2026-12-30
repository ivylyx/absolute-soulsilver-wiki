'use strict';
// 只认标了具体脚本偏移的分支。说明文字可能在普通战里提到异色，不能用来判定。
const shinySource='https://github.com/PokeAPI/sprites/tree/98a4cf94388cbe17071e060640be8a217a1c7a93/sprites/pokemon/versions/generation-iv/heartgold-soulsilver/shiny';
const shinyKind=e=>e.lead?.length?'指定队首':e.shiny.iv?'交换与托付':'定点必闪';
const shinySix=g=>g.e.shiny.iv?.length===6&&g.e.shiny.iv.every(v=>v===31);
function shinyIV(e){
 const v=e.shiny.iv;
 if(!v)return '个体随机';
 const n=v.filter(x=>x===31).length;
 return n===6?'固定 6V':n+'V · '+v.map((x,i)=>x===31?'':axes[i]+' '+x).filter(Boolean).join('、');
}
const shinyLead=e=>(e.lead||[]).map(i=>dex[i-1].name).join('或');
const shinyBadge=e=>e.shiny?`<a class="shinyMark" href="#guide/shiny/${e.pokemon[0]}">${ic('sparkles',14)} ${e.lead?shinyLead(e)+'领队必闪':'固定闪光'} · ${shinyIV(e)}</a>`:'';
const shinyImage=(id,size)=>`<img class="shinySprite" width="${size}" height="${size}" alt="" loading="lazy" src="./assets/shiny/${id}.png">`;
function shinyDescendants(id){
 const ids=[id];
 for(let i=0;i<ids.length;i++)for(const ev of evolutions){
  if(ev.from===ids[i]&&!ids.includes(ev.to))ids.push(ev.to);
 }
 return ids;
}
// 暴鲤龙的两个等级共用一张卡，保留各自入口。烟墨问答始终作为单独的一次选择。
const shinyGroups=(()=>{
 const groups=new Map();
 for(const e of inOrder(events.filter(e=>e.shiny))){
  const id=e.pokemon[0],k=[id,e.place,e.script,shinyKind(e)].join('/');
  if(!groups.has(k))groups.set(k,{id,e,rows:[],family:shinyDescendants(id)});
  groups.get(k).rows.push(e);
 }
 return [...groups.values()];
})();
const shinyFor=id=>shinyGroups.find(g=>g.id===id)||shinyGroups.find(g=>g.family.includes(id));
function shinyLevel(g){
 return g.e.shiny.level?'Lv. '+g.rows.map(e=>e.shiny.level).sort((a,b)=>a-b).join(' / '):'随交换等级';
}
function shinyNote(g){
 const e=g.e;
 if(g.id===239)return '在东侧民宅用雌性哈克龙交换，电击怪携带气势头带。与屋内的异色问答分开计算。';
 if(g.id===116)return '地下 1 层，在水道旁与墨海马互动。';
 if(g.id===331)return '在百货大楼 5 层左侧交出百变怪。换来的刺球仙人掌携带幸运蛋。';
 if(g.id===130)return '二周目到湖中触发。等级随事件分支变化。';
 const text=e.note.replace(/首只可战宝可梦为.+?时，必定遇到异色个体。/,'')
  .replace(/换得的宝可梦与交出的宝可梦等级相同。/,'')
  .replace(/(?:异色 · )?Lv\. ?\d+/,'').replace(/异色 · /,'')
  .replace(/ ·  · /g,' · ').replace(/ · 　/g,'　').replace(/ · $/,'').trim();
 return text+(g.id===426?'　普通分支为 Lv. 65。':'')+(g.id===492?'　与满金百货黑带共用标记 1000，影响待核。':'');
}
function shinyPath(id){
 if(id!==246)return '';
 return [246,247].map(from=>{
  const step=evolutions.find(e=>e.from===from&&e.to===from+1);
  return ' → Lv.'+step.param+' '+dex[step.to-1].name;
 }).join('');
}
function shinyTerms(g){
 const {e,family}=g;
 return [e.place,...byPlace[e.place].aliases,shinyKind(e),shinyIV(e),shinyLead(e),e.note,e.gate,
  ...family.flatMap(i=>[dex[i-1].name,dex[i-1].alias,dex[i-1].en,pad(i)]),g.id===246?'老班 班吉拉 闪班':''];
}
function shinyMatch(g,q){
 return !q||shinyTerms(g).some(v=>norm(v).includes(roadKey(q)));
}
function shinyTip(id){
 const g=shinyFor(id);
 if(!g)return '';
 const {e}=g;
 const text=(id!==g.id?'进化前 · ':'')+dex[g.id-1].name+' · '+e.place;
 const rule=e.lead?shinyLead(e)+'领队必闪':g.id===246?'柳伯战后 17:00–19:59':shinyLevel(g);
 return `<a class="shinyTip" href="#guide/shiny/${g.id}">${shinyImage(g.id,52)}<span><b>${ic('sparkles',14)} 定点闪光</b>　${text}<small>${rule} · ${shinyIV(e)}</small></span>${ic('chevron-right',16)}</a>`;
}
function shinyProof(g){
 const {e}=g;
 const script=g.rows.map(r=>'入口 '+r.entry+' · 偏移 '+r.shiny.offset).join(' / ');
 const more=g.id===130?'，另有入口 20、27 的 Lv.48 分支。':g.id===493?'。地下大厅另有 #53、#55 的同种分支。':'。';
 const iv=e.shiny.iv?`<div>交换表 #${e.shiny.trade}　${e.shiny.iv.map((v,i)=>axes[i]+' '+v).join(' / ')}</div>`:'';
 const info=e.support?ref({...e,url:e.support}):e.routeURL?external(e.routeURL,'图文参考'):'';
 return `<details class="shinyProof"><summary>来源 · 地图 ${e.shiny.map} / 脚本 #${e.script}</summary>
 <div>${script}${more}${g.id===246?'入口 5 记录训练家 #63 的战斗和奖励，入口 8 检查徽章、标记 1196 和时段。':''}</div>${iv}${gameMark()}　${info}</details>`;
}
function shinyCard(g){
 const {id,e}=g;
 const path=shinyPath(id),level=shinyLevel(g);
 const loc=shinyNote(g);
 return `<article class="card shinyCard" data-shiny="${id}">
  <div class="shinyHead"><button class="shinyMon" data-detail="pokemon/${id}">${shinyImage(id,76)}
   <span><strong>${dex[id-1].name}</strong><small>${level} · ${e.method==='赠送'?'托付':e.method}</small></span></button>
   <span class="shinyFlag">${ic('sparkles',15)} ${shinyIV(e)}</span></div>
  <div class="shinyWhere">${locLink(e.place)} ${progressTag(e)}</div>
  ${e.lead?`<div class="shinyLead">首只可战 <b>${e.lead.map(i=>pLink(i)).join(' 或 ')}</b></div>`:''}
  ${loc?`<p>${loc}</p>`:''}
  ${path?`<div class="shinyPath">幼基拉斯${path}</div>`:''}
  ${shinyProof(g)}
 </article>`;
}
function drawShiny(tabs,id){
 const count=fn=>unique(shinyGroups.filter(fn).map(g=>g.id)).length;
 const all=count(()=>true),six=count(shinySix);
 const chips=[['','全部',all],...['定点必闪','指定队首','交换与托付'].map(t=>[t,t,count(g=>shinyKind(g.e)===t)]),['6v','固定 6V',six]];
 const leads=unique(shinyGroups.flatMap(g=>g.e.lead||[])).sort((a,b)=>a-b);
 const filters=pick('shinyWhen',['全部进度',...journeys,'进度待核'])+
  pick('shinyWho',['全部队首',...leads.map(i=>dex[i-1].name)])+'<button id="shinyReset" class="link">重置</button>';
 pageBase('搜精灵、进化形、地点或条件',filters);
 main.insertAdjacentHTML('afterbegin',tabs);
 $('.filter').classList.add('shinyFilter');
 $('.filter').insertAdjacentHTML('afterbegin',`<div class="shinyTabs">${chips.map(([v,n,c])=>`<button data-shiny-filter="${v}" aria-pressed="${!v}">${n} <b>${c}</b></button>`).join('')}</div>`);
 $('#results').insertAdjacentHTML('beforebegin',`<div class="shinyInfo">
 <span>指定队首看第一只可战的宝可梦。进度待核的事件排在最后。</span>
 <a href="#guide/quiz">烟墨异色问答 · ${quizSpecies.length} 选 1 ↗</a></div>`);
 $('#results').insertAdjacentHTML('afterend',`<details class="card shinyBasis"><summary>如何核对闪光与个体值</summary>
 <p>${gameMark()}　${external(src.release,'作者发布帖')}。每张卡可展开查看地图、脚本入口和偏移，进度另按通关记录推定。交换时等级跟随交出的宝可梦。异色图取自 ${external(shinySource,'PokéAPI · 心金魂银')}。</p>
 <p>定点战读取 a/0/1/2 的指令 589，异色参数为 1 才收录。1.0 的 overlay 2 在 0x02246DAC 传入个体参数 32，ARM9 在 0x0206DA08 分流到随机生成。38 号道路的幼基拉斯沿用这条路径。${external('https://github.com/pret/pokeheartgold/blob/master/src/pokemon.c#L218','个体生成结构')}</p>
 <p>交换与托付按 a/1/1/2 核对训练家 ID、性格值及六项个体，六项全为 31 才标 6V。${external('https://github.com/pret/pokeheartgold/blob/master/src/npc_trade.c#L207-L212','交换个体字段')}</p>
 <p>亚克诺姆和白海狮的两个队首分支都没有设置必闪。<a href="#checks">查看脚本差异 →</a></p>
 <p>另有两处交换未确认可触发，未计入清单。西尔佛公司用佛烈托斯换铁哑铃（#834 入口 5，交换表 12），停电时的发电厂用三地鼠换无畏小子（#196 入口 6，交换表 8）。后者与若叶镇共用完成标记。</p></details>`);
 let mode='';
 const input=$('#q'),when=$('#shinyWhen'),who=$('#shinyWho');
 const run=()=>{
  const q=norm(input.value);
  const hits=shinyGroups.filter(g=>{
   if(mode==='6v'?!shinySix(g):mode&&shinyKind(g.e)!==mode)return false;
   if(when.value&&(g.e.before?journeys[stageOf(g.e.before).part]:'进度待核')!==when.value)return false;
   if(who.value&&!(g.e.lead||[]).some(i=>dex[i-1].name===who.value))return false;
   return shinyMatch(g,q);
  });
  $('#total').textContent='共 '+hits.length+' 种';
  $('#results').innerHTML=hits.length?[...journeys,'进度待核'].map((label,i)=>{
   const rows=hits.filter(g=>g.e.before?stageOf(g.e.before).part===i:i===3);
   return rows.length?`<h2 class="shinyTitle">${label} <small>${rows.length} 种</small></h2><div class="shinyGrid">${rows.map(shinyCard).join('')}</div>`:'';
  }).join(''):empty('没有匹配的定点闪光。可重置筛选，或到烟墨问答查限选结果。');
  $$('[data-shiny-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shinyFilter===mode));
 };
 input.value=dex[id-1]?.name||'';
 const clearTarget=()=>{
  if(location.hash.startsWith('#guide/shiny/')){
   history.replaceState(null,'','#guide/shiny');
   state.guideView='shiny/';
  }
 };
 input.oninput=()=>{clearTarget();run()};
 when.onchange=run;
 who.onchange=()=>{if(who.value)mode='指定队首';run()};
 $$('[data-shiny-filter]').forEach(b=>b.onclick=()=>{
  mode=b.dataset.shinyFilter;
  if(mode!=='指定队首')who.value='';
  run();
 });
 $('#shinyReset').onclick=()=>{clearTarget();input.value=when.value=who.value=mode='';run()};
 run();
}
