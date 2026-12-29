'use strict';
// 预警的展示时机采用本站流程推定。脚本、实况及操作建议分别展示。
const warningStops={'larvitar-dusk':[5],'magma-stone':[10],'gible-trade':[7],'friday-lapras':[7],'lunar-wing':[19,22],'darkrai-capture':[19],'lake-flags':[23]};
const alertDates=t=>unique([t.before,...Object.values(t.at||{}),...(warningStops[t.id]||[])].filter(Boolean));
const alertKeys=cautions.map(t=>norm([t.title,t.kind,t.fact,t.advice,t.evidence,t.uncertain,...t.places,...t.mons.map(id=>dex[id-1].name),...t.items].join(' ')));
const alertMatches=(t,q)=>!q||alertKeys[cautions.indexOf(t)].includes(roadKey(queryKey(q)));
function cautionLine(t,short=false){
 return `<button class="cautionLine" data-detail="warning/${cautions.indexOf(t)}"><span class="warnKind">${t.kind}</span>
 <span>${short?'':'<small>'+t.places.join(' · ')+'</small>'}${t.title}${t.uncertain?'<small class="needsTest">影响待实测</small>':''}</span>${ic('chevron-right',16)}</button>`;
}
function cautionStrip(rows,where=''){
 if(!rows.length)return '';
 const extras=rows.length-1;
 if(!extras)return `<aside class="cautionStrip">${cautionLine(rows[0],true)}</aside>`;
 return `<details class="cautionStrip"><summary>${ic('info',17)}<span>${where||'注意'} · ${rows[0].title}</span><small>共 ${rows.length} 项</small>${ic('chevron-down',15)}</summary><div>${rows.map(t=>cautionLine(t,true)).join('')}<a href="#alerts">全部行前提醒 ${ic('arrow-right',14)}</a></div></details>`;
}
function stageCautions(no){
 const town=stageOf(no).town;
 const order=t=>(t.places.includes(town)?0:10)+(['一次性','异常'].includes(t.kind)?0:2)+(t.before===no?0:1);
 const rows=cautions.filter(t=>alertDates(t).includes(no)).sort((a,b)=>order(a)-order(b));
 return rows.length?`<div class="preflight">${cautionStrip(rows,'行前提醒')}</div>`:'';
}
function placeCautions(p,n,local=false){
 const rows=cautions.filter(t=>t.places.includes(p.name));
 const earliest=t=>t.at?.[p.name]??(t.id==='magma-stone'&&p.name==='43号道路'?10:t.id==='gible-trade'&&p.name==='满金市'?7:t.before);
 return cautionStrip(local&&travelUI.scope==='now'?rows.filter(t=>earliest(t)<=n):rows,'到访提醒');
}
const contextCautions=(key,value)=>cautionStrip(cautions.filter(t=>t[key].includes(value)),'相关提醒');
function warningDetail(t){
 const more=t.id==='blackthorn-quiz'?'<a class="callout" href="#guide/quiz">查询异色问答的选项顺序 →</a>':'';
 const stops=t.places.map(n=>byPlace[n]).filter(Boolean);
 return `<div class="warningText">
 <div class="warnAt">${t.places.map(locLink).join('　')}</div>
 <div class="warnAdvice"><b>${ic('flag',16)} 本站建议</b><p>${t.advice}</p></div>
 ${t.uncertain?'<p class="warnUnproven"><b>待实机验证</b>　'+t.uncertain+'</p>':''}${more}
 ${section('1.0 游戏原文件',`<p>${t.fact}</p><div class="warnEvidence">${gameMark()} · a/0/1/2<br>${t.evidence}${t.url?' '+external(t.url,'实况片段'):''}</div>`)}
 ${section('关联精灵与道具',`<div class="chips">${t.mons.map(pLink).join('')}${t.items.map(n=>n==='逆鳞'?skillLink(skills.find(m=>m.name===n)):items.includes(n)?itemLink(n):'<span>'+esc(n)+'</span>').join('')}</div>`)}
 ${section('建议查看时机',`<div class="chips">${alertDates(t).sort((a,b)=>a-b).map(n=>stageLink(n,stageOf(n).name+'前')).join('')}</div>
 <p class="sub">阶段按本站流程安排，获取时间还受剧情和任务条件限制。</p>
 <div class="chips">${stops.map(p=>`<button data-detail="list/${p.id}" class="link">${ic('book-marked',15)} ${p.name}清单</button>`).join('')}</div>`)}
 <a class="callout" href="#alerts">浏览全部 ${cautions.length} 项行前提醒 →</a></div>`;
}
function drawCautions(){
 const n=playerStage()?.no||1;
 const options=['所有类型',...unique(cautions.map(t=>t.kind))];
 const times=`<select id="alertWhen" aria-label="按阶段筛选"><option value="0">全部阶段</option>
 ${stageBook.filter(s=>cautions.some(t=>alertDates(t).includes(s.no))).map(s=>`<option value="${s.no}">${s.label} · ${s.name}前</option>`).join('')}</select>`;
 pageBase('搜地点、精灵、道具或标记',pick('alertType',options)+times,`${gameMark()}　阶段为本站建议查看的时间。脚本共用标记只提示风险，影响待实测。 <a href="#checks">文件核对 →</a>　<a href="#explore">探索与回访 →</a>`);
 if(cautions.some(t=>alertDates(t).includes(n)))$('#alertWhen').insertAdjacentHTML('afterend',`<button class="link" id="alertHere">${ic('flag',15)} ${stageOf(n).name}前</button>`);
 watch(q=>{
  const kind=options[$('#alertType').selectedIndex],when=+$('#alertWhen').value;
  const list=cautions.filter(t=>(kind===options[0]||t.kind===kind)&&(!when||alertDates(t).includes(when))&&alertMatches(t,q)).sort((a,b)=>a.before-b.before);
  let last=0;
  return [list,`<div class="alertGrid">${list.map(t=>{
   const no=when||t.before,s=stageOf(no);
   const header=last===no?'':`<h2>${s.label}　${stageLink(no,s.name+'前')}</h2>`;
   last=no;
   return header+`<div class="card alertCard">${cautionLine(t)}<p><b>本站建议</b>　${t.advice}</p></div>`;
  }).join('')}</div>`];
 });
 if($('#alertHere'))$('#alertHere').onclick=()=>{$('#alertWhen').value=n;$('#alertWhen').oninput()};
}
