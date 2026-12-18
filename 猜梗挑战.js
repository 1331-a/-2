(()=>{
'use strict';
const {entries,ranks}=MemeBook;
const $=id=>document.getElementById(id);
const byId=new Map(entries.map(x=>[x.id,x]));
const key='aiwei.game.v1.';
const memory=new Map();
function read(k){
  try{return localStorage.getItem(key+k)??memory.get(k)}
  catch{$('noStore').hidden=false;return memory.get(k)}
}
function write(k,v){
  memory.set(k,v);
  try{localStorage.setItem(key+k,v)}
  catch{$('noStore').hidden=false}
}
function result(entry){
  const raw=read('answer.'+entry.id);
  if(!raw)return null;
  const [chosen,stamp,...ids]=raw.split('.');
  if(!byId.has(chosen))return null;
  // 旧记录只存了选择和时间，回看时不能随机补出当时的干扰项。
  const complete=ids.length===3&&new Set(ids).size===3&&ids.includes(entry.id)&&
    ids.includes(chosen)&&ids.every(id=>byId.has(id));
  const offered=complete?ids:[...new Set([entry.id,chosen])];
  return {correct:chosen===entry.id,chosen,stamp:Number(stamp)||0,offered,legacy:!complete};
}
function node(tag,cls,label){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(label!==undefined)el.textContent=label;
  return el;
}
function button(label,cls,action){
  const el=node('button',cls,label);
  el.type='button';el.onclick=action;return el;
}
function tier(n){return node('span','tier t'+n,ranks[n])}
function mix(list){
  const pool=list.slice();
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool;
}
function stats(){
  const savedAt=new Map(),missedAt=new Map(),left=[];
  let rightCount=0;
  for(const e of entries){
    const r=result(e);
    if(!r){left.push(e);continue}
    if(r.correct)rightCount++;
    for(const id of r.offered){
      if(r.correct||id===r.chosen)savedAt.set(id,Math.min(savedAt.get(id)??Infinity,r.stamp));
      else missedAt.set(id,Math.max(missedAt.get(id)??0,r.stamp));
    }
  }
  // 每句只收藏一次，其他题里得到的句子也从「错过的」中移除。
  for(const id of savedAt.keys())missedAt.delete(id);
  const recent=map=>[...map.keys()].sort((a,b)=>map.get(b)-map.get(a)).map(id=>byId.get(id));
  const saved=recent(savedAt),missed=recent(missedAt);
  $('ns').textContent=saved.length;$('nm').textContent=missed.length;
  return {saved,missed,left,rightCount};
}
function copyValue(value,label){
  navigator.clipboard?.writeText(value).then(()=>notice(label+'已复制'),()=>prompt('请复制'+label,value));
  if(!navigator.clipboard)prompt('请复制'+label,value);
}
let timer;
function notice(text){
  clearTimeout(timer);$('notice').hidden=false;$('notice').textContent=text;
  timer=setTimeout(()=>$('notice').hidden=true,2400);
}
const wall=$('quoteWall'),viewer=$('wallViewer');
const effects=['青色墨点','蓝色拖影','紫色星芒','金色流光'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected=new Set(),paused=false,wallFrame,wallHintTimer;
function paintWall(){
  cancelAnimationFrame(wallFrame);
  wall.replaceChildren();
  wall.hidden=!selected.size;
  if(!selected.size)return;
  // 在旋转前的坐标系中计算视口范围。每行复制一份，平移恰好一份的宽度后无缝循环。
  const plane=node('div','wallTilt'),quotes=[...selected].map(id=>byId.get(id));
  wall.append(plane);
  const w=wall.clientWidth,h=wall.clientHeight,angle=16*Math.PI/180;
  const span=w*Math.cos(angle)+h*Math.sin(angle)+4;
  const extent=h*Math.cos(angle)+w*Math.sin(angle);
  const step=Math.min(128,Math.max(82,w*.087));
  const edge=Math.ceil(extent/2/step);
  const middle=Math.max(0,Math.floor((h*Math.cos(angle)-step)/(2*step)));
  const lanes=middle*2+1,perLane=Math.ceil(quotes.length/lanes);
  plane.style.transform='rotate(-'+angle+'rad)';
  const samples=quotes.map(e=>node('span','wallWord fx'+e.rank,e.plain));
  plane.append(...samples);
  const widths=samples.map(item=>parseFloat(getComputedStyle(item).width));
  plane.replaceChildren();
  if(!w||!h||widths.some(width=>!Number.isFinite(width)||width<=0))return;
  for(let i=-edge;i<=edge;i++){
    const track=node('div','wallTrack'),strip=node('div','wallStrip');
    const start=(((i+middle)%lanes+lanes)%lanes)*perLane;
    let width=0,j=0;
    do{
      const idx=(start+j%perLane)%quotes.length;
      strip.append(samples[idx].cloneNode(true));
      width+=widths[idx];j++;
    }while(width<span+12||j%perLane);
    const seconds=width/(22+(i+edge)%3*3);
    track.style.left=-span/2+'px';
    track.style.top=i*step+'px';
    track.style.animationDuration=seconds+'s';
    track.style.animationDelay=-seconds*((.38+(i+edge)*.618034)%1)+'s';
    track.append(strip,strip.cloneNode(true));
    plane.append(track);
  }
}
function updateMotion(){
  const pref=read('wallMotion');
  paused=pref===undefined?reduced.matches:pref==='paused';
  wall.classList.toggle('still',paused);
  for(const btn of document.querySelectorAll('.motionSwitch')){
    btn.textContent=paused?'播放':'暂停';
    btn.setAttribute('aria-label',paused?'播放背景动画':'暂停背景动画');
  }
}
function refreshWall(feedback){
  const owned=new Set(stats().saved.map(e=>e.id));
  selected=new Set((read('wall')||'').split('.').filter(id=>owned.has(id)));
  if(!selected.size&&viewer.open)viewer.close();
  $('wallActions').hidden=!selected.size;
  $('wallCount').textContent=selected.size?'已选 '+selected.size+' 句':'';
  clearTimeout(wallHintTimer);
  const hint=selected.size?'全站显示，点击「已加入」可移出。':'点卡片上的「加入背景」，可以多选。';
  $('wallHint').textContent=feedback||hint;
  if(feedback)wallHintTimer=setTimeout(()=>$('wallHint').textContent=hint,2200);
  for(const btn of $('records').querySelectorAll('.wallPick'))markPick(btn);
  updateMotion();paintWall();
}
function markPick(btn){
  const e=byId.get(btn.dataset.id),active=selected.has(e.id);
  btn.setAttribute('aria-pressed',String(active));
  btn.textContent=active?'✓ 已加入':'＋ 加入背景';
  btn.title=(active?'移出背景':'加入背景')+' · '+effects[e.rank];
  btn.setAttribute('aria-label',btn.title+' · '+e.plain);
}
function changeWall(id){
  const ids=new Set((read('wall')||'').split('.').filter(id=>byId.has(id)));
  if(!id)ids.clear();
  else if(ids.has(id))ids.delete(id);
  else ids.add(id);
  write('wall',[...ids].join('.'));
  refreshWall(!id?'背景已清空，收藏已保留。':ids.has(id)?'已加入背景 · '+effects[byId.get(id).rank]:'已移出背景，收藏已保留。');
}
$('clearWall').onclick=()=>changeWall();
$('previewWall').onclick=()=>viewer.showModal();
$('exitView').onclick=()=>viewer.close();
for(const btn of document.querySelectorAll('.motionSwitch')){
  btn.onclick=()=>{write('wallMotion',paused?'playing':'paused');updateMotion()};
}
reduced.addEventListener('change',updateMotion);
window.addEventListener('resize',()=>{
  if(!selected.size)return;
  cancelAnimationFrame(wallFrame);
  wallFrame=requestAnimationFrame(paintWall);
});
function card(e,collectible=false){
  const box=node('article','gCard'),info=node('div','gInfo'),row=node('div','shareRow');
  info.append(tier(e.rank),node('span','','2026 年 '+e.month+' 月 · '+FlavorText.challengeCipher(e).theme));
  if(collectible){
    const toggle=button('','wallPick',()=>changeWall(e.id));
    toggle.dataset.id=e.id;
    markPick(toggle);info.append(toggle);
  }
  const credit=node('a','credit','出处 · '+e.credit+' ↗');
  credit.href=e.url;credit.target='_blank';credit.rel='noopener noreferrer';
  const base=location.protocol.startsWith('http')?location.origin+location.pathname:'https://aiwei-lab.shipstatic.com/';
  row.append(node('code','',e.code),button('复制礼包码','giftCopy',()=>copyValue(e.code,'礼包码')),
    button('分享这题','giftLink',()=>copyValue(base+'#gift='+e.code,'挑战链接')));
  box.append(info,node('h3','',e.plain),node('p','',e.source),credit,row);
  return box;
}
function panel(title,detail,label,hash){
  const el=node('div','gEnd'),link=node('a','buttonLink action',label);
  link.href=hash;
  el.append(node('h2','',title),node('p','gSmall',detail),link);return el;
}
function shelf(section){
  const {saved,missed}=stats();
  const known=section==='saved',all=known?saved:missed;
  $('wallTools').hidden=!known||!saved.length;
  const items=all.filter(e=>!$('tierFilter').value||e.rank===Number($('tierFilter').value));
  $('shelfTitle').textContent=(known?'我的收藏':'错过的')+' · '+all.length+' 句';
  $('shelfInfo').textContent=known?'答对收下全部三句，答错只收你选的那句。重复的句子只收藏一次。':'这里展示答错时没拿到的句子。原题不能重答，以后在其他题里拿到的句子会移入收藏。';
  const list=$('records');list.replaceChildren();
  if(!items.length){
    if(!all.length)list.append(panel(known?'还没有收藏':'暂时没有错过的句子',known?'答完第一题，就能收下至少一句。':'答错时，没选中且还没收藏的句子会留在这里。','去挑战','#play'));
    else list.append(node('p','gSmall','这个品质还没有记录。'));
    return;
  }
  for(const e of items)list.append(card(e,known));
}
let current=null,section='write',gift='',choices=[],round=0;
function pick(){
  const {left}=stats();
  const previous=byId.get(read('pending'));
  if(previous&&!result(previous))return previous;
  const picked=mix(left)[0];
  if(picked)write('pending',picked.id);
  return picked;
}
function navigate(hash){
  if(location.hash===hash)render();
  else location.hash=hash;
}
function next(){
  current=null;
  if(location.hash!=='#play')navigate('#play');
  else render();
  $('gTop').scrollIntoView({block:'start'});
}
function showRound(entry){
  const {left,saved,missed,rightCount}=stats();
  const board=$('stage').querySelector('.gBoard');
  $('stage').querySelector('.gEnd')?.remove();
  board.hidden=!entry;
  if(!entry){
    $('stage').append(panel('本期 '+entries.length+' 题已完成','答对 '+rightCount+' 题，收藏 '+saved.length+' 句，错过 '+missed.length+' 句。','查看收藏','#saved'));
    return;
  }
  const state=result(entry);
  if(state)choices=state.offered.map(id=>byId.get(id));
  if(entry!==current||!choices.length){
    if(!state){
      const pool=entries.filter(other=>other.group===entry.group&&other!==entry);
      choices=mix([entry,...mix(pool).slice(0,2)]);
    }
    current=entry;
    round=entries.length-left.length+Number(!state);
  }
  const cipher=FlavorText.challengeCipher(entry);
  const answer=FlavorText.decrypt(cipher.text);
  if(!answer.ok||answer.plain!==entry.plain)throw Error('题目回读失败');
  $('roundNo').textContent=gift?'好友分享 · '+entry.code:'第 '+round+' / '+entries.length+' 题';
  $('roundType').textContent=state?'本题已结束':'三选一';
  $('gScene').textContent='场景 · '+cipher.theme;
  $('remaining').textContent='剩余 '+left.length+' 题';
  $('progressFill').style.width=(100*(entries.length-left.length)/entries.length)+'%';
  $('gQuestion').textContent=cipher.text;
  $('answers').replaceChildren();$('outcome').replaceChildren();
  $('qTitle').textContent=state?'本题答案':'猜猜原句是哪一句？';
  $('reminder').hidden=!!state;
  choices.forEach((choice,i)=>{
    const btn=button('','answer',()=>submit(entry,choice));
    const right=choice.plain===answer.plain,picked=state?.chosen===choice.id;
    const body=node('span','answerBody');
    body.append(node('span','answerText',choice.plain));
    btn.append(node('b','',state&&right?'✓':picked?'×':'ABC'[i]),body,tier(choice.rank));
    if(state){
      btn.disabled=true;btn.classList.add(right?'yes':picked?'no':'dim');
      const label=state.correct||picked?'已收藏':saved.includes(choice)?'已在收藏中':'错过了';
      body.append(node('small','pickLabel',(picked?'你选的 · ':'')+label));
    }
    $('answers').append(btn);
  });
  if(state){
    const message=state.legacy?'旧版记录仅保留原句和你的选择。':
      state.correct?'答对了，三句都已收藏！':'答错了，只收下你选的那句。';
    const status=node('strong',state.correct?'':'miss',message);
    status.id='resultLabel';
    const go=button(left.length?'下一题 →':'查看本期结果 →','action',next);
    go.id='nextRound';$('outcome').append(status,card(entry),go);
  }
}
async function submit(e,choice){
  if(current!==e||section!=='play')return;
  const offered=choices.map(item=>item.id);
  for(const btn of $('answers').children)btn.disabled=true;
  const save=()=>{
    // 同一题只写一次。分享码、刷新、历史记录和第二个标签页都读取相同结果。
    if(!result(e))write('answer.'+e.id,[choice.id,Date.now(),...offered].join('.'));
  };
  try{
    if(navigator.locks)await navigator.locks.request(key+e.id,save);
    else save();
  }catch{save()}
  if(current!==e||section!=='play')return;
  showRound(e);
  $('resultLabel').scrollIntoView({block:'nearest'});
}
function showGift(open){
  $('giftForm').hidden=!open;$('openGift').setAttribute('aria-expanded',String(open));
  $('giftError').hidden=true;
  if(open)$('giftCode').focus({preventScroll:true});
}
function invalid(){
  $('giftError').hidden=false;
  $('giftError').textContent='没有找到这个礼包码。请核对 GW- 后的四位字符。';
}
function codeEntry(s){
  const match=/^(?:https?:\/\/[^#\s]+#gift=)?GW-([A-Z0-9]{4})$/i.exec(s.trim());
  return match&&byId.get(match[1].toUpperCase());
}
function render(){
  if(viewer.open)viewer.close();
  const route=location.hash.slice(1);
  gift=route.startsWith('gift=')?route.slice(5):'';
  const oldSection=section;
  section=route.startsWith('gift=')?'play':['play','saved','missed'].includes(route)?route:'write';
  const game=section!=='write';
  $('game').hidden=!game;$('writer').hidden=game;
  for(const [id,selected] of [['navPlay',game],['navWrite',!game],['playTab',section==='play'],['savedTab',section==='saved'],['missedTab',section==='missed']]){
    if(selected)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  if(!game)return;
  showGift(false);
  $('stage').hidden=section!=='play';$('shelf').hidden=section==='play';
  if(section!=='play'){
    if(oldSection!==section)$('tierFilter').value='';
    shelf(section);return;
  }
  const requested=codeEntry(gift);
  if(route.startsWith('gift=')&&!requested){
    gift='';showGift(true);invalid();
  }
  showRound(requested||pick());
}
$('openGift').onclick=()=>showGift($('giftForm').hidden);
$('giftForm').onsubmit=e=>{
  e.preventDefault();
  const requested=codeEntry($('giftCode').value);
  if(!requested){invalid();return}
  $('giftCode').value='';navigate('#gift='+requested.code);
};
ranks.forEach((rank,i)=>{
  $('tierFilter').add(new Option(rank,String(i)));$('legend').append(tier(i));
});
$('tierFilter').onchange=()=>shelf(section);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
window.addEventListener('storage',e=>{
  if(e.key===key+'wallMotion'){updateMotion();return}
  if(e.key===key+'wall'){refreshWall();return}
  if(e.key===null){memory.clear();refreshWall();render();return}
  if(e.key?.startsWith(key+'answer.')&&read('wall'))refreshWall();
  if(section==='write'||!e.key?.startsWith(key+'answer.'))return;
  if(section!=='play')shelf(section);
  else if(current)showRound(current);
});
window.addEventListener('pageshow',e=>{if(e.persisted){refreshWall();render()}});
refreshWall();
render();
})();
