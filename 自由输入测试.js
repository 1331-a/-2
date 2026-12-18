'use strict';
// 运行 node 自由输入测试.js，测试样本在这里生成，页面与编码引擎不会加载此文件。
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {encrypt,decrypt,sceneCount,themes,detectScene,writingSignals,voices}=require('./短句原型');
const engine=fs.readFileSync(path.join(__dirname,'短句原型.js'),'utf8').replace(/\r\n/g,'\n');
const page=fs.readFileSync(path.join(__dirname,'短句实验.html'),'utf8').replace(/\r\n/g,'\n');
assert(page.includes(engine.trim()),'检查内嵌引擎与源码是否一致');
const independent=vm.runInNewContext(engine+'\nFlavorText.decrypt',{TextEncoder,TextDecoder});
let trials=0;
function verify(s,offset=0,opts={}){
  for(const portable of [true,false]){
    const r=encrypt(s,{portable,offset,...opts});
    assert.equal(r.ok,true);
    assert.equal(decrypt(r.text).plain,s);
    assert.equal(independent(r.text).plain,s);
    assert.equal(independent('\n '+r.text.replace(/。/g,'.\n').replace(/，/g,',')+' ').plain,s);
    assert.equal(independent(r.visible).ok,false);
    assert.equal(independent(r.text+'!').ok,false);
    assert.equal(independent(r.text.slice(1)).ok,false);
    assert.equal(independent(portable?r.text.replace(/AI1-./,'AI1-'):r.text.replace(/[\u{e0100}-\u{e01ef}]/u,'')).ok,false);
    trials++;
  }
}
assert(!encrypt('').ok);
assert(!decrypt('').ok);
for(const s of ['   ',' A\n \tB\n','\r\n','𠮷🙂👩🏽‍🎤','🏳️‍🌈 正则 .*+? () ','\u0000\ufeff\u200b\u{e0100}','\ud800','\udfff','0','<script>1</script>','李玟啊！\n2026/6/1,@_?','é e\u0301','🤯'.repeat(300),'甲'.repeat(10000)])verify(s);
let seed=8362921;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
const visible=new Set();
for(let i=0;i<1000;i++){
  const s=Array.from({length:1+random(57)},()=>String.fromCodePoint(random(0x110000))).join('');
  verify(s,i);
}
for(let i=0;i<16;i++){
 const p=String.fromCharCode(0x40+i);
 for(const theme of themes){
   verify(p,0,{theme});visible.add(encrypt(p,{theme}).visible);
 }
}
assert.equal(visible.size,sceneCount*16);
for(let i=0;i<65536;i+=256)verify(Array.from({length:256},(_,j)=>String.fromCharCode(i+j)).join(''));
const same=new Map();
for(let i=0;i<17;i++){
 const plain='自由输入，需要提醒'+i;
 const item=encrypt(plain);
 if(same.has(item.visible)){
   const prior=same.get(item.visible);
   assert.notEqual(prior.text,item.text);
   assert.notEqual(independent(prior.text).plain,independent(item.text).plain);
 }
 same.set(item.visible,item);
}
assert(same.size<17);
const review='仅用于设计评审与后续开发交接。本轮不改程序、不启动子代理。文中“拟定”“建议”属于待评审的技术选择，不能据此宣称功能已经交付。';
assert(!page.includes(review),'网页不能包含测试原话');
assert.equal(decrypt(review).kind,'plain');
assert.deepEqual(writingSignals(review).map(m=>m.label),['范围限定','并列约束','保留措辞','结论限定']);
assert(writingSignals(review).every(m=>review.includes(m.example)));
assert.equal(detectScene(review).theme,'设计评审');
assert(detectScene(review).matches.includes('开发交接'));
const near=detectScene(review).nearby;
assert(near.length>=2&&!near.includes('排查'));
for(let i=0;i<8;i++){
  assert.equal(encrypt(review,{offset:i}).theme,near[i%near.length]);
  assert(['确认','梳理','提问','起步'].includes(encrypt(review,{preferSimilar:false,offset:i}).theme));
  verify(review,i,{preferSimilar:true});verify(review,i,{preferSimilar:false});
}
for(const [s,theme] of [
 ['不改代码，只需要做设计评审。','设计评审'],
 ['请把这份方案评审稿交给研发，先不要改程序。','设计评审'],
 ['明天要做研发交接，接手人还不熟悉代码。','开发交接'],
 ['交付状态还未确定，请不要写成已经上线。','交付状态'],
 ['网站打开就报错了，帮我定位一下。','排查'],
 ['这个功能的验收标准和测试用例写好了吗？','验收测试'],
 ['周五的会挪到周四，时间还是两点。','改期'],
 ['周末想一起吃火锅吗？','约饭'],
 ['🦑 987 xz',null]
]){
  assert.equal(detectScene(s).theme,theme,s);verify(s);
}
const old='把具体时间发我，我帮你写一版可以直接发到群里的通知。改时间的消息里，建议把新安排放在最前面。\n〔AI1-umieCcaEnxqzKqIwIDE1OjIwIKPvnuWkF_D_H_DYPfDcCNln7mQ〕';
assert.equal(decrypt(old).plain,'周三的会挪到 15:20 可以吗？🐈');
assert.equal(decrypt(old.split('\n')[0]).kind,'stripped');
assert.equal(decrypt(old.slice(0,-2)).kind,'corrupt');
assert.equal(decrypt(encrypt(review).visible).kind,'stripped');
for(const theme of themes){
  const rendered=new Set();
  for(const {id:voice} of voices){
    const s='可以自己写的消息 🌤️\n  #07';
    for(const portable of [true,false]){
      const r=encrypt(s,{portable,theme,voice});
      assert.equal(r.ok,true);assert.equal(independent(r.text).plain,s);
      assert.equal(decrypt(r.visible).kind,'stripped');
      assert(!independent('改'+r.text).ok);
      assert(!independent(r.text.slice(1)).ok);
      rendered.add(r.visible);trials++;
    }
  }
  assert.equal(rendered.size,8);
}
const xq={voice:'xqc',readable:true};
const ask='帮我写一封请假邮件，明天下午 15:20 去看牙，不超过 100 字，别提姓名。';
const copies=new Set();
for(let offset=0;offset<4;offset++){
  const r=encrypt(ask,{...xq,offset});
  assert(!r.visible.includes(ask));
  for(const key of ['请假邮件','明天下午 15:20 去看牙','不超过 100 字','别提姓名'])assert(r.visible.includes(key));
  assert.equal(decrypt(r.visible).kind,'stripped');
  assert.equal(r.visible,encrypt(ask,{...xq,offset,preferSimilar:false}).visible);
  const packet=encrypt(ask,{...xq,offset,portable:true});
  assert(!packet.text.includes('15:20'));
  assert(packet.text.includes('Base64')&&packet.text.includes('UTF-8'));
  assert.equal(Buffer.from(packet.text.split('\n')[1],'base64').toString('utf8'),ask);
  assert.equal(decrypt(packet.text.replace(/\n./,'\n#')).ok,false);
  copies.add(r.visible);
}
assert.equal(copies.size,4);
assert(!encrypt(ask,{voice:'xqc'}).visible.includes('15:20'));
assert.equal(encrypt(ask,{...xq,visibleText:'自定义'}).visible,'自定义');
for(const {id:voice} of voices.filter(v=>v.id!=='xqc')){
  assert.equal(encrypt(ask,{voice,readable:true}).text,encrypt(ask,{voice}).text);
}
const quote='“别动，必须逐字保留。等一下。”';
assert(encrypt('请翻译'+quote,xq).visible.includes(quote));
const long='文'.repeat(25000)+'，不超过 30 字。';
assert(encrypt(long,xq).length<long.length+320);
const {entries}=require('./热梗题库');
assert.equal(new Set(entries.map(e=>e.code)).size,entries.length);
assert.equal(new Set(entries.map(e=>e.plain)).size,entries.length);
for(const entry of entries){
  const r=require('./短句原型').challengeCipher(entry);
  assert(!r.visible.includes('｜'));assert(!r.visible.includes(entry.plain));
  assert.equal(decrypt(r.text).plain,entry.plain);
  assert.equal(independent(r.text).plain,entry.plain);
  assert.equal(r.theme,detectScene(entry.context+'。'+entry.plain).theme);
  assert(entries.filter(e=>e.group===entry.group).length>=3);
  assert(entry.url.startsWith('https://'));trials++;
}
for(const theme of themes)for(let offset=0;offset<4;offset++){
  const r=encrypt('你好',{theme,voice:'xqc',offset});
  assert(r.visible.length>=170);assert(!r.visible.includes('undefined'));
  assert.equal(independent(r.text).plain,'你好');trials++;
}
const samples=[ask,review,'周三的会挪到 15:20 可以吗？🐈','明晚八点来我家吃火锅，别带饮料。',long,'\n \t','  a b\n语气自然\n ',
  'Write an email, do not use my name.',quote,'请解释一下\n```js\nconst a=2;\n```','🍵','\u{e0100}abc，别忘了','\u{e0110}','\udfff\u0000',
  encrypt(ask).text,encrypt(ask,xq).text,encrypt(ask,{...xq,portable:true}).text];
for(const s of samples){
  for(const portable of [true,false])for(let offset=0;offset<4;offset++){
    const r=encrypt(s,{...xq,portable,offset});
    assert.equal(independent(r.text).plain,s);
    assert.equal(independent(' \n'+r.text+'\n').plain,s);
    assert.equal(independent(r.text).visible,r.visible);
    assert(!independent('更改'+r.text).ok);assert(!independent(r.text.slice(0,-1)).ok);
    if(!portable)assert.equal(r.text.replace(/[\u{e0100}-\u{e01ef}]/gu,''),r.visible);
    else if(!/[\ud800-\udfff]/u.test(s))assert.equal(r.text.split('\n')[1],Buffer.from(s,'utf8').toString('base64'));
    trials++;
  }
}
for(const visibleText of ['晚安','嗯','🍕','👨‍👩‍👧‍👧','  a b\n这是一段可见文字🔔\n ','注意，别改。','<b>不解析</b>','〔AI1-hello〕','〔AI2-abc〕','e\u0301🏳️‍🌈','一'.repeat(10000)]){
  for(const portable of [false,true]){
    const r=encrypt(review,{visibleText,portable});
    assert.equal(r.visible,visibleText);
    assert.equal(independent(r.text).plain,review);
    assert.equal(independent(r.text).visible,visibleText);
    assert(!independent('z'+r.text).ok);
    assert(!independent(r.text.slice(0,-2)).ok||/\s{2}$/u.test(visibleText));
    if(!portable)assert.equal(r.text.replace(/[\u{e0100}-\u{e01ef}]/gu,''),visibleText);
    trials++;
  }
}
for(const visibleText of ['',' \n','\u200b','含保留字符\u{e0100}'])assert(!encrypt(review,{visibleText}).ok);
const first=encrypt('第一条',{visibleText:'收到。'}),second=encrypt('第二条',{visibleText:'收到。'});
assert.notEqual(first.text,second.text);
assert.equal(independent(first.text).plain,'第一条');assert.equal(independent(second.text).plain,'第二条');
console.log('通过 '+trials+' 次往返验证，覆盖 '+visible.size+' 种可见正文及全部 UTF-16 单元。');
