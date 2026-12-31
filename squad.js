'use strict';
// 阵容与试算分开保存。只有在编辑器中确认才写入阵容。
const ssTeamKey='ss-party-v1';
const ssCopy=x=>JSON.parse(JSON.stringify(x));
function ssLoad(){
 const arr=read(ssTeamKey,[]);
 if(!Array.isArray(arr))return [];
 return arr.slice(0,6).filter(u=>u&&Number.isInteger(u.id)&&dex[u.id-1]&&Array.isArray(u.moves)&&u.moves.length<=4&&u.moves.every(i=>Number.isInteger(i)&&skills[i-1])&&['iv','ev','boost'].every(k=>Array.isArray(u[k])&&u[k].length===6&&u[k].every(Number.isInteger))&&ssNature[u.nature]&&Number.isInteger(u.nature)&&Number.isInteger(u.item)&&Number.isInteger(u.lv)&&u.lv>=1&&u.lv<=100).map(u=>ssUnit(u.id,u.lv,{...u,status:Object.hasOwn(ssStatuses,u.status)?u.status:'',form:+u.form||0,hp:+u.hp||0,happy:ssClamp(u.happy,0,255,255)}));
}
let ssParty=ssLoad(),ssSaved=true;
const ssStartBattle=()=>stageFoe(playerStage(),null).id;
const ssTeam={battle:ssStartBattle(),enemy:0,sub:'match',weather:'auto'};
const ssEditor=$('#ssEditor');
let ssDraft=null;
function ssCommit(){
 if(ssLab?.at>=0&&JSON.stringify(ssLab.a)!==JSON.stringify(ssParty[ssLab.at]))ssLab.at=-1;
 try{localStorage.setItem(ssTeamKey,JSON.stringify(ssParty));ssSaved=true}catch{ssSaved=false}
 if(state.page==='team')drawTeam();
 if(state.page==='home'&&!runState.wiki&&$('.homeParty'))$('.homeParty').outerHTML=runTeam();
 if(state.page==='stages'&&$('.stageApproach')){
  $('.quickTeam')?.remove();
  $('.stageApproach').insertAdjacentHTML('afterbegin',teamReadout(stageFoe(stageOf(stageProgress.current))));
 }
 refreshPartyViews();
 if(state.page==='calc')drawCalc();
 if($('#ssPartyActions'))$('#ssPartyActions').outerHTML=ssPartyActions(+$('#ssPartyActions').dataset.mon);
}
function ssLinks(){
 return `<div class="ssNav">${['team','calc','collection'].map(k=>`<a href="#${k==='calc'&&state.page==='team'?'calc/fight/'+ssTeam.battle+'/'+ssTeam.enemy+'/0':k}" ${k===state.page?'aria-current="page"':''}>${ic(pages[k][1],16)} ${pages[k][0]}</a>`).join('')}</div>`;
}
const ssSelect=(key,opts,current,label,attr='')=>`<select data-ss-select="${key}" aria-label="${label}" ${attr}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
const ssOptDict=d=>Object.entries(d);
const ssItemName=u=>romItems[u.item]||'无道具';
const ssWho=u=>`${ssName(u)} · Lv.${u.lv}`;
const ssTags=u=>ssDex(u).types.map(pill).join(' ');
const ssMax=b=>Math.max(...b.team.map(m=>m.lv));
const ssDefaultLevel=()=>ssMax(state.page==='stages'?stageFoe(stageOf(stageProgress.current)):battles[ssTeam.battle]);
function ssChooseBattle(battle,key){
 return `<select aria-label="选择挑战对手" data-ss-select="${key}">${stageBook.map(s=>{
  const entries=battles.filter(b=>stageMatchesBattle(s,b));
  return `<optgroup label="${s.label} · ${s.town}">${entries.map(b=>`<option value="${b.id}" ${battle===b.id?'selected':''}>${b.name} · ${b.badge}</option>`).join('')}</optgroup>`;
 }).join('')}</select>`;
}
function ssPartyActions(id){
 const n=ssParty.findIndex(u=>u.id===id),full=ssParty.length===6;
 return `<div id="ssPartyActions" data-mon="${id}">
 <button data-ss-join="${id}">${ic(n>=0?'check':'plus',15)} ${n>=0?'编辑队员':full?'替换队员':'加入队伍'}</button>
 <a href="#team">我的队伍 ${ssParty.length}/6</a><a href="#calc/unit/${id}">伤害试算 ${ic('arrow-right',14)}</a>${!ssSaved?'<small>暂未保存，请检查浏览器存储</small>':''}</div>`;
}
function ssTeamLinks(b){
 return `<div class="ssBattleActions"><a href="#team/vs/${b.id}">${ic('panels-top-left',15)} 用我的队伍备战</a><a href="#calc/vs/${b.id}/0">${ic('zap',15)} 试算伤害</a></div>`;
}
function ssOpenEditor(opts){
 ssDraft={from:'team',at:ssParty.length,level:ssDefaultLevel(),...opts};
 if(ssDraft.unit)ssDraft.unit=ssCopy(ssDraft.unit);
 if(!ssEditor.open)ssEditor.showModal();
 if(ssDraft.replace)ssReplace();
 else if(ssDraft.unit)ssEdit();
 else ssPick();
}
function ssEditLayout(title,body,footer='',back=false){
 ssEditor.innerHTML=`<div class="ssEdHead">${back?`<button class="icon" aria-label="上一步" data-ss-ret>${ic('arrow-left')}</button>`:''}<b>${title}</b><button class="icon" data-ss-close aria-label="取消编辑">${ic('x',21)}</button></div>
 <div class="ssEdBody">${body}</div>${footer?'<div class="ssEdFoot">'+footer+'</div>':''}`;
 ssEditor.scrollTop=0;
 $('.ssEdHead b',ssEditor).tabIndex=-1;
 $('.ssEdHead b',ssEditor).focus({preventScroll:true});
}
function ssReplace(){
 ssEditLayout('选择要替换的队员',`<p>队伍已满。选定位置后，保存才会替换。</p>${ssParty.map((u,i)=>`<button class="ssFound" data-ss-replace="${i}">${sprite(u.id,45)}${ssWho(u)} ${ic('chevron-right')}</button>`).join('')}`);
}
function ssPick(){
 const d=ssDraft,b=battles[ssTeam.battle],s=stageIndexForBattle(b);
 ssEditLayout('选择宝可梦',`${searchBox('ssFind','搜名称、编号、特性或形态')}<div class="ssPool">
 <label><input type="checkbox" id="ssNow"> 只看${s.name}前可培养</label><small id="ssFoundCount"></small></div><div id="ssFound"></div>`,'',!!d.unit);
 const routes=byCheckpoint(s.no),q=$('#ssFind');
 const update=()=>{
  const term=norm(q.value);
  let matches=dex.filter(p=>(!$('#ssNow').checked||routes.paths.has(p.id))&&matchDex(p,term));
  if(term)matches.sort((a,b)=>Number(b.id===+term||b.name===term)-Number(a.id===+term||a.name===term));
  $('#ssFoundCount').textContent=matches.length+' 种';
  $('#ssFound').innerHTML=matches.map(p=>{
   const r=routes.paths.get(p.id);
   const f=term&&![p.name,p.alias,p.en,pad(p.id),...p.abilities].some(v=>norm(v).includes(term))?matchedForms(p.id,term)[0]:null;
   return `<button class="ssFound" data-ss-pick="${p.id}" data-form-id="${f?.form||0}">${sprite(p.id,49)}
   <span><b>${f?.name||p.name}</b>　<small>#${pad(p.id)}</small><small>${r?(r.chain.length?dex[r.origin-1].name+'进化':routes.mons.get(p.id)?.[0]?.place||'有来源'):'当前阶段未收录'}</small></span>${(f?.types||p.types).map(pill).join('')}${ic('chevron-right',14)}</button>`;
  }).join('')||empty('没有匹配的宝可梦，试试编号或关闭阶段筛选。');
 };
 q.oninput=update;$('#ssNow').onchange=update;update();q.focus({preventScroll:true});
}
function ssRecipe(u,id){
 const lv=ssMoves(u).filter(([,m])=>m===id).map(([l])=>l).sort((a,b)=>a-b)[0];
 const k=ssCompat(u).find(k=>machines[k]===id);
 if(lv&&lv<=u.lv)return 'Lv.'+lv;
 if(k)return k;
 const kept=pveInherited(u.id).find(e=>e.m.id===id);
 if(kept)return kept.how;
 const extra=buildExtras(u.id).find(e=>e.m.id===id);
 if(extra)return extra.egg?dex[extra.egg-1].name+'遗传':'教学 · '+extra.place;
 if(!lv&&!u.form&&lessonData.egg[u.id]?.includes(id))return '遗传表 · 需孵化';
 if(!lv&&!u.form&&lessonData.tutor[u.id]?.includes(id))return '常规教学标记 · 需核 NPC';
 return lv?'Lv.'+lv+' · 未到等级':'其他途径 · 待核';
}
const ssMoveLabel=(u,id)=>skills[id-1].name+' · '+ssRecipe(u,id);
function ssMoveOptions(u){
 const levels=unique(ssMoves(u).map(([,id])=>id));
 const tms=ssCompat(u).map(k=>machines[k]).filter(id=>!levels.includes(id));
 const extras=unique([...buildExtras(u.id).map(e=>e.m.id),...pveInherited(u.id).map(e=>e.m.id),...(u.form?[]:[...(lessonData.egg[u.id]||[]),...lessonData.tutor[u.id]])]).filter(i=>!levels.includes(i)&&!tms.includes(i));
 const list=(arr,name)=>arr.length?`<optgroup label="${name}">${arr.map(id=>`<option value="${id}">${ssMoveLabel(u,id)}</option>`).join('')}</optgroup>`:'';
 return '<option value="">空位</option>'+list(levels,'升级与初始招式')+list(tms,'可学的技能机和秘传机')+list(extras,'遗传、教学标记与进化前招式')+list(skills.map(m=>m.id).filter(i=>!levels.includes(i)&&!tms.includes(i)&&!extras.includes(i)),'自由试算 · 学习途径未核实');
}
const ssHeldOpts=()=>{
 const favorite=[287,220,297,270,275,268,234,273,213,230,236,241,248,249,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,43];
 const keys=unique([...favorite,...Object.keys(ssBridge.items).map(Number).filter(id=>id>=149||[112,135,136,213].includes(id))]);
 return [[0,'无携带物'],...keys.filter(i=>romItems[i]).map(i=>[i,romItems[i]])];
};
const ssEdSelect=(k,arr,v,label)=>`<label>${k==='item'?itemIcon(v,20):''}${label}${ssSelect('edit-'+k,arr,v,label)}</label>`;
const ssNumber=(k,v,label,lo=0,hi=255)=>`<input aria-label="${label}" type="number" inputmode="numeric" min="${lo}" max="${hi}" step="1" value="${v}" data-ss-number="${k}">`;
function ssEdit(keep=false){
 ssDraft.removing=false;
 const d=ssDraft,u=d.unit,player=d.from==='team',m=ssMon(u),form=dexForms[u.id],data=ssDex(u),y=ssEditor.scrollTop;
 const open=!!(keep&&$('#ssFine')?.open),canChange=player&&d.at<ssParty.length;
 const moves=ssMoveOptions(u);
 const held=ssHeldOpts();if(u.item&&!held.some(([n])=>n===u.item))held.push([u.item,ssItemName(u)]);
 ssEditLayout(player?(canChange?'编辑第 '+(d.at+1)+' 位队员':'加入我的队伍'):'调整试算参数',`
 <div class="ssEdMon">${sprite(u.id,64)}<div><strong>${ssName(u)}</strong> ${ssTags(u)}<small>${data.stats.join(' / ')} · 1.0 种族值</small></div><button class="link" data-ss-repick>换一只</button></div>
 <div class="ssEdGrid">
 ${form?ssEdSelect('form',[[0,dex[u.id-1].name],...form.map(f=>[f.form,f.name])],u.form,'形态'):''}
 <label>等级${ssNumber('lv',u.lv,'等级',1,100)}</label>
 ${ssEdSelect('ability',unique(data.abilities).map(n=>[n,n]),u.ability,'特性')}
 ${ssEdSelect('item',held,u.item,'携带物')+ssEdSelect('nature',ssNature.map((n,i)=>[i,ssNatureText(i)]),u.nature,'性格')}
 ${player?'':ssEdSelect('status',ssOptDict(ssStatuses),u.status,'异常状态')+`<label>当前 HP（0 为满血）${ssNumber('hp',u.hp,'当前 HP',0,m.maxHP())}</label>`}
 </div>
 ${['威吓','慢启动','轻装','正电','负电','引火','下载'].includes(u.ability)?`<label class="ssCheck"><input type="checkbox" id="ssOn" ${u.on?'checked':''}> 按「${u.ability}」已发动计算</label>`:''}
 <div class="ssEdTitle"><b>招式</b><button class="link" data-ss-auto>按当前等级重配</button></div>
 <div class="ssEdGrid ssMoveGrid">${[0,1,2,3].map(i=>`<select aria-label="招式 ${i+1}" data-ss-move="${i}">${moves}</select>`).join('')}</div>
 ${d.teaching?`<p class="ssEdHint">${d.teaching}</p>`:''}<small id="ssEdTip"></small>
 <details id="ssFine" ${open?'open':''}><summary>个体值、努力值${player?'':'与能力等级'}　<span id="ssUsed"></span></summary>
 <div class="ssTable ${player?'':'ssWithBoost'}"><b>能力</b><b>个体</b><b>努力</b>${player?'':'<b>增减</b>'}<b>实值</b>
 ${axes.map((a,i)=>`<span>${a}</span>${ssNumber('iv'+i,u.iv[i],a+'个体值',0,31)}${ssNumber('ev'+i,u.ev[i],a+'努力值')}${player?'':i?ssSelect('boost'+i,Array.from({length:13},(_,j)=>[j-6,(j>6?'+':'')+(j-6)]),u.boost[i],a+'能力等级'):'<span>—</span>'}<b data-actual="${i}"></b>`).join('')}</div>
 <div class="ssEdGrid"><label>亲密度${ssNumber('happy',u.happy,'亲密度')}</label>${ssEdSelect('gender',[['M','雄性'],['F','雌性'],['N','无性别']],u.gender,'性别')}</div>
 <small>实值不计能力等级、特性或道具。每项努力值最多 255，合计最多 510。每 4 点计一档。</small></details>
 <p class="ssEdHint">${u.rom?'带入训练家 #'+u.rom+' 第 '+u.slot+' 位。更改仅用于本次试算。':'初始按等级选最近招式。默认个体 31、努力 0、性格认真，可按游戏面板调整。'}${player?' 配招可用性需核对来源，队伍只保存在本浏览器。':''}</p>
 ${canChange?`<div class="ssEdTitle">${d.at?'<button class="link" data-ss-lead>保存并设为首位</button>':'<span></span>'}<button class="ssRemove" data-ss-remove>移出队伍</button></div>`:''}`,
 `<span id="ssEditNote" role="status"></span><button data-ss-save class="ssPrimary">${player?'保存队员':'应用到试算'}</button>`);
 $$('[data-ss-move]',ssEditor).forEach((sel,i)=>sel.value=u.moves[i]||'');
 if(keep)ssEditor.scrollTop=y;
 ssEdRefresh();
}
function ssEdRefresh(){
 const u=ssDraft.unit,used=sum(u.ev),m=ssMon(u),ids=u.moves.filter(Boolean);
 const hp=$('[data-ss-number="hp"]');if(hp){hp.max=m.maxHP();u.hp=ssClamp(hp.value,0,m.maxHP())}
 let error='';
 if(!ids.length)error='至少选择一个招式';
 if(new Set(ids).size!==ids.length&&!u.rom)error='招式不能重复';
 if(used>510)error='努力值总和超过 510';
 if($$('[data-ss-number]',ssEditor).some(el=>!el.value||!el.checkValidity()))error='请检查数值范围';
 const tip=ids.filter(id=>/未到等级|待核/.test(ssRecipe(u,id)));
 $('#ssEdTip').textContent=tip.length?'请核对 '+tip.map(id=>skills[id-1].name).join('、')+' 的学习条件。允许保留用于试算。':'升级表与机器兼容性取自 1.0，具体取得时机另查。';
 $('#ssUsed').textContent=used+' / 510';
 for(const el of $$('[data-actual]',ssEditor))el.textContent=m.rawStats[ssStats[+el.dataset.actual]];

 $('#ssEditNote').textContent=error||'HP '+m.maxHP()+' · 速度 '+m.rawStats.spe;
 $('[data-ss-save]').disabled=!!error;
 if($('[data-ss-lead]'))$('[data-ss-lead]').disabled=!!error;
}
function ssPickMon(id,form=0){
 const d=ssDraft;
 d.unit=ssUnit(id,d.level,{form});d.auto=true;
 ssEdit();
}
function ssSaveEdited(lead=false){
 const d=ssDraft,u=d.unit;
 u.moves=u.moves.filter(Boolean);
 ssEditor.close();
 if(d.from==='team'){
  ssParty[d.at]=u;
  if(lead)ssParty.unshift(ssParty.splice(d.at,1)[0]);
  ssCommit();
 }else ssSetCalcUnit(d.from,u,true);
}
ssEditor.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.ssNumber;
 if(!k)return;
 const u=ssDraft.unit,v=ssClamp(el.value,+el.min,+el.max);
 if(/^(ev|iv)/.test(k))u[k.slice(0,2)][+k[2]]=v;
 else u[k]=v;
 if(k==='lv'&&ssDraft.auto){
  u.moves=ssAutoMoves(u);$$('[data-ss-move]').forEach((sel,i)=>sel.value=u.moves[i]||'');
 }
 ssEdRefresh();
});
ssEditor.addEventListener('change',e=>{
 const el=e.target,{ssSelect:k,ssMove:index,ssNumber:num}=el.dataset,u=ssDraft.unit;
 if(!u||!$('#ssEdTip',ssEditor))return;
 if(num==='lv'&&el.checkValidity()&&el.value){
  const list=ssMoveOptions(u);$$('[data-ss-move]',ssEditor).forEach((sel,i)=>{sel.innerHTML=list;sel.value=u.moves[i]||''});
 }
 if(el.id==='ssOn')u.on=el.checked;
 if(index!=null){u.moves[+index]=+el.value;ssDraft.auto=false}
 if(k?.startsWith('boost'))u.boost[+k.slice(5)]=+el.value;
 if(k?.startsWith('edit-')){
  const field=k.slice(5);
  u[field]=['item','nature','form'].includes(field)?+el.value:el.value;
  if(field==='form'){u.ability=ssDex(u).abilities[0];u.moves=ssAutoMoves(u);u.hp=0;ssDraft.auto=true}
  if(['ability','form'].includes(field)){u.on=['威吓','慢启动','下载'].includes(u.ability);ssEdit(true);return}
 }
 ssEdRefresh();
});
ssEditor.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(e.target===ssEditor){const r=ssEditor.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)ssEditor.close()}
 if(!b)return;
 const t=b.dataset,d=ssDraft;
 if('ssClose'in t)ssEditor.close();
 if('ssRet'in t)ssEdit();
 if('ssRepick'in t){d.level=d.unit.lv;ssPick()}
 if(t.ssPick)ssPickMon(+t.ssPick,+t.formId);
 if(t.ssReplace){d.at=+t.ssReplace;d.replace=false;ssEdit()}
 if('ssSave'in t||'ssLead'in t)ssSaveEdited('ssLead'in t);
 if('ssRemove'in t){
  if(!d.removing){d.removing=true;b.textContent='确认移出 '+ssName(ssParty[d.at])}
  else{ssParty.splice(d.at,1);ssEditor.close();ssCommit()}
 }
 if('ssAuto'in t){d.unit.moves=ssAutoMoves(d.unit);d.auto=true;ssEdit(true)}
});
function ssJoin(id,route=null,level=ssDefaultLevel()){
 const at=ssParty.findIndex(u=>u.id===id);
 const unit=at<0?ssUnit(id,Math.max(level,route?.need||1),route?{ability:pveChosenAbility(id)}:{}):ssParty[at];
 if(route&&at<0&&!unit.moves.includes(route.move))unit.moves=[route.move,...unit.moves].slice(0,4);
 ssOpenEditor({unit,at:at<0?ssParty.length:at,level:unit.lv,replace:at<0&&ssParty.length>=6,auto:at<0&&!route});
}
