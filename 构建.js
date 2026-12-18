'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').trim();
let s=read('短句实验.html');
function replace(a,b,content){
  const at=s.indexOf(a),end=s.indexOf(b,at+a.length);
  if(at<0||end<0)throw Error('找不到打包标记 '+a);
  s=s.slice(0,at+a.length)+'\n'+content+'\n'+s.slice(end);
}
replace('<script>','</script>',read('短句原型.js'));
replace('<!-- 挑战起 -->','<!-- 挑战止 -->',read('猜梗页面.html'));
replace('/* 挑战起 */','/* 挑战止 */',read('猜梗样式.css'));
replace('<!-- 玩法起 -->','<!-- 玩法止 -->','<script>\n'+read('热梗题库.js')+'\n'+read('猜梗挑战.js')+'\n</script>');
for(const f of ['短句实验.html','site/index.html'])fs.writeFileSync(path.join(__dirname,f),s+'\n');
