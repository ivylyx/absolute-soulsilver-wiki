'use strict';
// 1.0 数值层。第四世代计算只读本站构造的数据，不向外部服务发送阵容。
const ssTypes={一般:'Normal',格斗:'Fighting',飞行:'Flying',毒:'Poison',地面:'Ground',岩石:'Rock',虫:'Bug',幽灵:'Ghost',钢:'Steel',火:'Fire',水:'Water',草:'Grass',电:'Electric',超能力:'Psychic',冰:'Ice',龙:'Dragon',恶:'Dark','???':'???'};
const ssTypeNames=Object.keys(ssTypes).slice(0,-1);
const ssZhType=n=>ssTypeNames.find(k=>ssTypes[k]===n)||'???';
const ssStats=['hp','atk','def','spa','spd','spe'];
const ssNature='Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
const ssNLabel='勤奋 怕寂寞 勇敢 固执 顽皮 大胆 坦率 悠闲 淘气 乐天 胆小 急躁 认真 爽朗 天真 内敛 慢吞吞 冷静 害羞 马虎 温和 温顺 自大 慎重 浮躁'.split(' ');
const ssWeather={'':'无天气',Sun:'晴天',Rain:'下雨',Sand:'沙暴',Hail:'冰雹'};
const ssStatuses={'':'正常',brn:'灼伤',par:'麻痹',slp:'睡眠',psn:'中毒',tox:'剧毒',frz:'冰冻'};
const ssStageWeather={降雨:'Rain',日照:'Sun',扬沙:'Sand',降雪:'Hail'};
const ssDex=u=>dexForms[u.id]?.find(f=>f.form===u.form)||dex[u.id-1];
const ssName=u=>ssDex(u).name;
const ssMoves=u=>ssDex(u).learnset||learnset[u.id]||[];
const ssCompat=u=>ssDex(u).compat||compat[u.id]||[];
const ssTable=values=>Object.fromEntries(ssStats.map((k,i)=>[k,values[i]]));
const ssClamp=(x,a,b,alt=a)=>Number.isFinite(+x)&&x!==''?Math.min(b,Math.max(a,Math.floor(+x))):alt;
const ssId=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const ssLookup=data=>({get:k=>data[k]});
const ssGen=(()=>{
 const chart={},order={};
 for(const [cn,en] of Object.entries(ssTypes)){
  chart[ssId(en)]={effectiveness:Object.fromEntries(Object.entries(ssTypes).map(([k,v])=>[v,romChart[cn]?.[k]??1]))};
  order[en]=unique([...(romTypeOrder[cn]||[]),...ssTypeNames]).map(t=>ssTypes[t]);
 }
 return {num:4,natures:ssLookup(ssBridge.natures),species:ssLookup({}),moves:ssLookup({}),items:ssLookup(ssBridge.berries),types:ssLookup(chart),typeOrder:order};
})();
function ssNatureText(i){
 const n=ssBridge.natures[ssNature[i].toLowerCase()];
 return ssNLabel[i]+(n.plus===n.minus?' · 均衡':' · +'+axes[ssStats.indexOf(n.plus)]+' −'+axes[ssStats.indexOf(n.minus)]);
}
function ssAutoMoves(u){
 const options=unique(ssMoves(u).filter(([l])=>l<=u.lv).map(([,id])=>id).reverse());
 const moves=options.slice(0,4);
 // 默认展示最近四招，避免全为变化招式时没有起手招。
 if(moves.every(id=>skills[id-1].category==='变化')){
  const hit=options.find(id=>skills[id-1].power);
  if(hit)moves.splice(3,1,hit);
 }
 return moves;
}
function ssUnit(id,lv=50,custom={}){
 const u={id,form:0,lv,hp:0,ability:'',item:0,nature:12,iv:Array(6).fill(31),ev:Array(6).fill(0),boost:Array(6).fill(0),status:'',gender:'M',happy:255,...custom};
 const data=ssDex(u);
 if(!data.abilities.includes(u.ability))u.ability=data.abilities[0];
 u.on=custom.on??['威吓','慢启动','下载'].includes(u.ability);
 u.moves=custom.moves||ssAutoMoves(u);
 return u;
}
function ssFoe(m){
 const raw=foeData[m.rom]?.[m.slot-1];
 const variant=dexForms[m.id]?.find(f=>f.form===m.formId);
 const slots=variant?.abilities||romAbilities[m.id]||dex[m.id-1].abilities;
 const slot=slots[(raw?.ability||1)-1]||slots[0];
 const ability=m.ability&&ssBridge.abilities[m.ability]?m.ability:slot;
 return ssUnit(m.id,m.lv,{form:m.formId||0,moves:(m.moveIds||[]).filter(Boolean),ability,item:m.itemId||0,nature:raw?.nature??12,iv:Array(6).fill(raw?.iv??31),rom:m.rom,slot:m.slot,observed:!!m.ability,conflict:!!(m.ability&&ability!==slot)});
}
function ssMon(u){
 const data=ssDex(u);
 const ability=u.ability==='下载'&&!u.on?'':ssBridge.abilities[u.ability];
 const species={name:u.id===487&&u.form===1?'Giratina-Origin':dex[u.id-1].en,types:data.types.map(t=>ssTypes[t]),baseStats:ssTable(data.stats),weightkg:u.id===487&&u.form===1?650:(romWeights[u.id]??0)};
 // 第四世代的单纯仍然记作一级。库已在伤害公式中折算双攻、双防，
 // 通用速度函数直接使用 boosts.spe，因此只在计算副本上处理速度。
 const boosts=ssTable(u.boost);
 if(ability==='Simple')boosts.spe=Math.max(-6,Math.min(6,2*boosts.spe));
 return new SS4.Pokemon(ssGen,species.name,{level:u.lv,ability,abilityOn:!!u.on,gender:u.gender,nature:ssNature[u.nature],ivs:ssTable(u.iv),evs:ssTable(u.ev),boosts,status:u.status,curHP:u.hp||undefined,item:ssBridge.items[u.item],overrides:species});
}
function ssField(opts={}){
 return new SS4.Field({weather:opts.weather||undefined,gameType:opts.doubles?'Doubles':'Singles',isGravity:!!opts.gravity,
  attackerSide:{isHelpingHand:!!opts.help,isTailwind:!!opts.tailA},
  defenderSide:{isReflect:!!opts.reflect,isLightScreen:!!opts.light,isTailwind:!!opts.tailD,isSwitching:opts.switching?'out':undefined}});
}
const ssFactor=(t,ts)=>ts.reduce((m,d)=>m*(romChart[t]?.[d]??1),1);
function ssDefense(type,u){
 const a=u.ability,s=ssDex(u);
 if(({地面:['飘浮'],水:['储水','干燥皮肤'],电:['蓄电','电气引擎'],火:['引火']})[type]?.includes(a)&&!(type==='地面'&&ssBridge.items[u.item]==='Iron Ball'))return 0;
 const ts=s.types.filter(k=>!(k==='飞行'&&type==='地面'&&ssBridge.items[u.item]==='Iron Ball'&&ssBridge.abilities[a]!=='Klutz'));
 let v=ssFactor(type,ts);
 if(a==='神奇守护'&&ts.reduce((r,k)=>r*({0:0,0.5:0.5,2:2}[romChart[type]?.[k]]??1),1)<=1)return 0;
 if(a==='厚脂肪'&&['火','冰'].includes(type)||a==='耐热'&&type==='火')v/=2;
 if(a==='干燥皮肤'&&type==='火')v*=1.25;
 return v;
}
function ssWeatherFor(a,d){
 if([a,d].some(u=>['Air Lock','Cloud Nine'].includes(ssBridge.abilities[u.ability])))return '';
 const pair=[a,d].sort((x,y)=>ssMon(y).rawStats.spe-ssMon(x).rawStats.spe);
 return ssStageWeather[pair[1].ability]||ssStageWeather[pair[0].ability]||'';
}
const ssUnsupported={251:'依赖所有可参战队员',12:'一击必杀',32:'一击必杀',68:'依赖本回合受到的伤害',90:'一击必杀',117:'需记录前两回合伤害',149:'随机固定伤害',217:'随机伤害或回复',222:'取决于随机震级',243:'依赖本回合受到的伤害',255:'需要蓄力层数',329:'一击必杀',368:'依赖本回合受到的伤害',376:'依赖剩余 PP'};
function ssMove(m,att,def,u,opts={}){
 const meta=ssBridge.moves[m.id]||{},fx=romEffects[m.id]||{},flags={...meta.flags};
 for(const k of ['contact','sound','punch'])if(fx[k]!=null)flags[k]=+fx[k];
 const name=meta.name||m.en;
 const target=({'对方全体':'allAdjacentFoes','周围所有宝可梦':'allAdjacent'})[m.target]||'any';
 let type=ssTypes[m.type],power=m.power||0;
 if(m.id===237){const v=SS4.Stats.getHiddenPower(ssGen,att.ivs);type=v.type;power=v.power}
 if(m.id===216||m.id===218)power=Math.max(1,Math.floor((m.id===216?u.happy:255-u.happy)*2/5));
 const multi=fx.effect===29?[2,5]:meta.multihit;
 const hits=Array.isArray(multi)?ssClamp(opts.hits,2,5,att.ability==='Skill Link'?5:3):multi||1;
 return new SS4.Move(ssGen,name,{isCrit:!!opts.crit,ability:att.ability,item:att.item,hits,
  overrides:{name,id:ssId(name),category:m.category==='物理'?'Physical':m.category==='特殊'?'Special':'Status',basePower:power,type,flags,target,recoil:({48:[1,4],198:[1,3],262:[1,3],253:[1,3],269:[1,2]})[fx.effect],hasCrashDamage:fx.effect===45,multihit:multi,priority:m.priority}});
}
function ssHits(damage,hp){
 const rows=typeof damage==='number'?[[damage]]:Array.isArray(damage[0])?damage:[damage];
 let p=new Map([[0,1]]);
 for(const row of rows){
  const q=new Map();
  for(const [x,n] of p)for(const y of row)q.set(x+y,(q.get(x+y)||0)+n);
  p=q;
 }
 let total=0,ko=0;
 for(const [x,n] of p){total+=n;if(x>=hp)ko+=n}
 return {lo:Math.min(...p.keys()),hi:Math.max(...p.keys()),ko:ko/total,rolls:rows};
}
function ssHit(a,d,id,opts={}){
 const m=skills[id-1],att=ssMon(a),def=ssMon(d),field=ssField(opts);
 if(!m)return {skip:'未选招式'};
 const move=ssMove(m,att,def,a,opts);
 const info={id,m,hp:def.curHP(),max:def.maxHP(),hits:move.hits,power:move.bp,type:ssZhType(move.type)};
 if(m.category==='变化')return {...info,skip:'变化招式，暂无直接伤害估算'};
 if(id===138&&d.status!=='slp'||id===173&&a.status!=='slp')return {...info,skip:id===138?'食梦要求目标处于睡眠状态':'打鼾要求使用者处于睡眠状态'};
 if(ssUnsupported[id])return {...info,skip:ssUnsupported[id]+'，不估算'};
 if([67,447].includes(id)&&!def.weightkg)return {...info,skip:'体重数据待核'};
 if(id===363&&!ssBridge.berries[ssId(att.item||'')])return {...info,skip:'自然之恩需携带对应树果'};
 if(id===374&&!att.item)return {...info,skip:'投掷需携带道具'};
 // 跨世代的 checkIntimidate 对单纯先扣两级，再由 DPP 加倍，会重复计算。
 // 单纯遇威吓时在本次副本处理一级，保持双方原始记录不变。
 for(const [src,dst] of [[att,def],[def,att]]){
  if(src.ability==='Intimidate'&&src.abilityOn&&dst.ability==='Simple'){
   dst.boosts.atk=Math.max(-6,dst.boosts.atk-1);
   src.abilityOn=false;
  }
 }
 const result=SS4.calculateDPP(ssGen,att,def,move,field);
 let damage=result.damage;
 const type=ssZhType(move.type);
 const chart=ssFactor(type,ssDex(d).types);
 const immune=def.hasAbility('Wonder Guard')&&att.ability!=='Mold Breaker';
 if(id===162||id===283){
  if(chart===0&&att.ability!=='Scrappy'||immune)damage=0;
  else damage=id===162?Math.max(1,Math.floor(def.curHP()/2)):Math.max(0,def.curHP()-att.curHP());
 }
 if(id===206&&Array.isArray(damage))damage=damage.map(v=>Math.min(v,info.hp-1));
 const band=ssHits(damage,info.hp);
 const sash=band.hi>=info.hp&&info.hp===info.max&&def.item==='Focus Sash';
 const note=[];
 if(id===206)note.push('点到为止会给对方留下至少 1 HP。');
 if(sash){note.push('按第四世代满血气势披带计算，致命攻击保留 1 HP。上方为减免前的伤害。');band.ko=0}
 if(result.rawDesc?.defenderAbility&&!band.hi)note.push('对方的'+d.ability+'可挡下此招。');
 if((id===216||id===218))note.push('亲密度按 '+a.happy+' 计算。');
 if(id===371&&att.stats.spe===def.stats.spe)note.push('同速时按后手计算。');
 if([205,210,301,372,386,387].includes(id))note.push('连用与受伤等额外触发按本回合未发生处理。');
 if(ssBridge.items[d.item]==='Focus Band')note.push('未计入气势头带的概率保命。');
 if(ssBridge.items[a.item]==='Quick Claw'||ssBridge.items[d.item]==='Quick Claw')note.push('速度未计入先制之爪的随机触发。');
 return {...info,...band,type,power:result.rawDesc?.moveBP??move.bp,as:att.stats.spe,ds:def.stats.spe,sash,note:note.join(''),crit:!!result.rawDesc?.isCritical};
}
const ssPct=x=>x>0&&x<0.0005?'<0.1%':x<1&&x>=0.9995?'>99.9%':(Math.round(x*1000)/10)+'%';
const ssRange=h=>h.lo===h.hi?String(h.lo):h.lo+'–'+h.hi;
const ssPercent=h=>h.lo===h.hi?ssPct(h.lo/h.max):ssPct(h.lo/h.max)+'–'+ssPct(h.hi/h.max);
const ssModelSources=()=>`<details class="ssMethod"><summary>计算依据与适用范围</summary>
 <p>${gameMark()}　种族值、属性、特性槽、升级招式、威力和敌方队伍优先读取 1.0。${esc(mechanicsMethod.note)}</p>
 <p>${esc(foeMethod.note)} 实况明确显示的特性优先于推算。玩家默认个体 31、努力 0、性格认真，默认招式从升级表选取，均可调整。</p>
 <p>本站用 ${external('https://github.com/smogon/damage-calc/blob/master/calc/src/mechanics/gen4.ts','Smogon 第四世代公式')}（@smogon/calc 0.12.0 · <a href="./vendor/LICENSE-smogon.txt" target="_blank" rel="noopener">MIT</a>）估算命中后的直接伤害。按改版表顺序逐项取整。1.3 倍参与伤害，不单独触发效果绝佳判定。招式接触等标记优先按文件，特性和道具的具体作用大多沿用第四世代规则。</p>
 <p>按${external('https://bulbapedia.bulbagarden.net/wiki/Simple_(Ability)#Generation_IV','第四世代单纯规则')}，能力等级填画面显示的变化。一次龙之舞填物攻、速度各 +1，试算按各 +2 处理。</p>
 <p>按当前状态单回合估算。未模拟命中、AI 换人、回合末伤害、场地陷阱、额外反击及全部改版特例。多段招式按选定次数全中计算。双打按多目标在场处理。旧译名仅辅助定位。</p>
 <div class="chips">${[...foeMethod.sources,...mechanicsMethod.sources,['满血气带与保留 1 HP','https://github.com/pret/pokeheartgold/blob/master/src/battle/battle_controller_player.c#L2840-L2865'],['第四世代气势披带','https://bulbapedia.bulbagarden.net/wiki/Focus_Sash#Generation_IV']].map(([title,url])=>external(url,title)).join('')}</div></details>`;
