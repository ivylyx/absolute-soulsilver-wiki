'use strict';
// 站内只编辑草稿。玩家确认后才把标题和正文带到 GitHub 的新建议页面。
const feedbackSite='https://ivylyx.github.io/absolute-soulsilver-wiki/';
const feedbackIssues='https://github.com/ivylyx/absolute-soulsilver-wiki/issues';
const feedbackTopics={
 '功能建议':'希望在哪个环节增加什么功能？它能帮你解决什么问题？',
 '数据纠错':'哪条数据可能有误？请写出目前的内容、正确值和核实方法。',
 '页面问题':'使用什么设备？做了哪些操作，之后出现了什么情况？',
 '补充资料':'想补充哪条路线、对战或实况？有原始出处的话请附上链接。'
};
const feedbackDrafts=new Map();
function feedbackContext(direct){
 if(direct)return {label:'全站',hash:''};
 let label=pages[state.page][0],hash=activePageHash();
 if(detail.open){
  label+=' · '+$('.layerTitle',detail).textContent;
  if(/^#[a-z]+(?:\/[a-z0-9]+){1,5}$/i.test(location.hash))hash=location.hash;
 }else if(state.page==='stages'){
  const s=stageOf(stageProgress.current),b=stageFoe(s);
  label+=' · '+s.label+' · '+b.name+'（'+b.badge+'）';
  hash=stageFightHash(s,b);
 }else if(state.page==='battles'&&$$('.battleCard').length===1){
  const b=battles[$('.battleCard').dataset.battle];
  label+=' · '+b.name+' · '+b.badge;hash+='/battle/'+b.id;
 }else if(state.page==='team'||state.page==='calc'){
  const b=battles[state.page==='team'?ssTeam.battle:ssLab?.bid];
  if(b){label+=' · '+b.name+' · '+b.badge;hash+='/vs/'+b.id}
 }else if(state.page==='dex'&&location.hash==='#dex/builds')hash=location.hash;
 else if(state.page==='guide'&&state.guideView&&state.guideView!=='story')hash+='/'+state.guideView;
 return {label,hash};
}
function openFeedback(direct=false){
 const box=$('#feedbackBox');
 if(box.open)return;
 const context=feedbackContext(direct),draft=feedbackDrafts.get(context.hash);
 box.innerHTML=`<div class="feedbackHead"><h2 id="feedbackTitle">${ic('notebook-tabs',21)} 建议与纠错</h2><button class="icon" data-feedback-close aria-label="关闭建议窗口">${ic('x',21)}</button></div>
 <form id="feedbackForm" action="${feedbackIssues}/new" method="get" target="_blank" rel="noopener noreferrer">
 <label for="feedbackTopic">反馈类型</label>
 <select id="feedbackTopic">${Object.keys(feedbackTopics).map(n=>`<option>${n}</option>`).join('')}</select>
 <div class="feedbackCaption"><label for="feedbackText">反馈内容</label><span id="feedbackCount"></span></div>
 <textarea id="feedbackText" rows="5" maxlength="420" required></textarea>
 <label for="feedbackSource">参考链接 <small>选填</small></label>
 <input type="url" id="feedbackSource" inputmode="url" maxlength="250" placeholder="原始攻略、实况或数据出处" autocomplete="off">
 <label class="feedbackContext" ${context.hash?'':'hidden'}><input type="checkbox" id="feedbackInclude" checked><span>附上当前页面 <strong>${esc(context.label)}</strong></span></label>
 <p class="feedbackPrivacy">下一步会在 GitHub 打开草稿，登录并确认后才公开发布。请勿填写 QQ 号、联系方式或私人群文件。</p>
 <input type="hidden" name="title"><input type="hidden" name="body">
 <div class="feedbackActions"><button type="button" data-feedback-copy>${ic('copy',15)} 复制内容</button>
 <button type="submit">前往 GitHub 确认 ${ic('arrow-up-right',15)}</button></div>
 <div id="feedbackStatus" role="status"></div>
 <textarea id="feedbackManual" readonly aria-label="可手动复制的建议" hidden></textarea>
 <a class="feedbackList" href="${feedbackIssues}?q=is%3Aissue" target="_blank" rel="noopener noreferrer">查看已提交的建议与回复 ${ic('arrow-up-right',14)}</a>
 </form>`;
 const form=$('form',box),topic=$('#feedbackTopic'),text=$('#feedbackText'),source=$('#feedbackSource'),include=$('#feedbackInclude');
 const status=$('#feedbackStatus'),manual=$('#feedbackManual');
 if(draft){topic.value=draft.topic;text.value=draft.text;source.value=draft.source;include.checked=draft.include}
 const update=()=>{
  const message=text.value.trim(),link=source.value.trim();
  const label=context.hash&&include.checked?context.label:'全站';
  text.placeholder=feedbackTopics[topic.value];
  text.setCustomValidity(message?'':'请填写反馈内容。');
  source.setCustomValidity(link&&!/^https?:\/\//i.test(link)?'请输入以 https:// 或 http:// 开头的公开链接。':'');
  $('#feedbackCount').textContent=text.value.length+' / 420';
  const first=Array.from(message.split('\n')[0]||label).slice(0,42).join('');
  form.elements.namedItem('title').value='【'+topic.value+'】'+first;
  form.elements.namedItem('body').value=['绝对魂银 The End 1.0 · '+label,context.hash&&include.checked?feedbackSite+context.hash:'',message,link?'参考链接\n'+link:''].filter(Boolean).join('\n\n');
  status.textContent='';manual.hidden=true;
  feedbackDrafts.set(context.hash,{topic:topic.value,text:text.value,source:source.value,include:include.checked});
 };
 form.oninput=update;
 update();
 const copy=async()=>{
  update();if(!form.reportValidity())return;
  const value=form.elements.namedItem('title').value+'\n\n'+form.elements.namedItem('body').value;
  try{
   await navigator.clipboard.writeText(value);
   status.textContent='已复制，尚未发布。';
  }catch{
   manual.value=value;manual.hidden=false;manual.focus();manual.select();
   status.textContent='请手动复制下方内容，尚未发布。';
  }
 };
 $('[data-feedback-copy]',box).onclick=copy;
 form.onsubmit=e=>{
  update();if(!form.reportValidity()){e.preventDefault();return}
  const query=new URLSearchParams(new FormData(form)).toString();
  if(query.length>6000){
   e.preventDefault();status.textContent='内容较长，请先复制，再前往 GitHub 粘贴。';
   status.insertAdjacentHTML('beforeend',` <a href="${feedbackIssues}/new" target="_blank" rel="noopener noreferrer">打开空白草稿 ↗</a>`);
   return;
  }
  status.textContent='请在 GitHub 中检查草稿并确认发布。';
 };
 $('[data-feedback-close]',box).onclick=()=>box.close();
 box.onclick=e=>{if(e.target===box){
  const r=box.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
 }};
 box.onclose=()=>{
  if(direct&&location.hash==='#feedback')history.replaceState(null,'',activePageHash());
 };
 box.showModal();box.scrollTop=0;
}
