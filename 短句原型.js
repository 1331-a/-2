'use strict';
// 自由输入实验 v5。场景只影响回复措辞，自由输入不依赖题库。
// 每套含两种完整判断、一组同义开头和一组同义结尾。每个片段都可独立成句。
const FlavorText = (() => {
  const scenes = [
    ['休息','好累|疲惫|撑不住|躺平|上班|请假|困了|心累|没力气|休息|加班|不想工作|下班',
      ['你不需要先证明自己足够累，才有资格休息','休息这件事，不需要靠完成任务来换'],
      ['今天的待办清单，','今天的任务，'],['只留一件就好','留一件最重要的就够了']],
    ['复习','考试|考研|作业|复习|考场|试卷|成绩|错题|挂科|背书|分数|高考',
      ['最后一轮复习，我会把错题排在新题前面','考前少错一道熟题，往往比多刷一道新题更划算'],
      ['把错题发我，我帮你','如果你愿意，我可以帮你'],['挑出考前最值得看的三道题','筛出最值得再做一遍的三道题']],
    ['表达','告白|喜欢你|暗恋|想你|想他|想她|在意|表白|没敢说|爱你|想见|心动',
      ['你可以很在意一个人，也可以暂时不说','在意一个人，和准备好说出口，是两件事'],
      ['写在备忘录里，','先把心里话写下来，'],['不发出去，也算一次表达','哪怕只给自己看，也是一种表达']],
    ['开销','工资|余额|花完|消费|账单|花钱|预算|月光|生活费|省钱|开销|花光',
      ['先别急着给自己贴上“乱花钱”的标签','有一类钱，花的时候你可能完全没感觉'],
      ['打开账单，','翻翻上个月的账单，'],['看看哪些会员还在自动续费','查一下哪些订阅还在扣钱']],
    ['出行','行程|旅游|出发|旅行|看海|爬山|露营|度假|景点|酒店|机票|高铁|徒步|海边|出游',
      ['我会把“什么都不做”正式写进行程','这趟旅行，最值得保留的可能是那半天空白'],
      ['如果你愿意，我可以','需要的话，我可以'],['给你排一版睡到自然醒也来得及的路线','帮你做一版不用赶时间的攻略']],
    ['排查','程序|代码|编译|模型|接口|报错|算法|调试|服务器|bug|网页|网站|部署|开发|python|javascript|error|电脑',
      ['先说结论，暂时不用重写整个模块','我会先把排查范围缩到最近一次改动'],
      ['把第一条报错贴出来，','发我最先出现的那条错误信息，'],['我帮你定位到具体一行','我可以帮你追到出错的那一步']],
    ['边界','工作|同事|老板|职场|会议|项目|汇报|领导|任务|需求|进度|绩效|面试|开会|辞职|回消息|交付|方案',
      ['先让对方知道你收到了，再给自己留出确认的时间','这条回复只需要做到两件事，确认收到，说明下一步'],
      ['可以直接回','我会把回复压成一句'],['“收到，我确认后给你一个具体时间。”','“收到，等时间定下来我就告诉你。”']],
    ['情绪','难过|心情|焦虑|崩溃|压力|害怕|紧张|emo|烦|生气|委屈|孤独|伤心|哭|难受|不开心|沮丧',
      ['你不必把情绪整理得很清楚，才值得被听见','有些感受，光是说出来就已经很不容易了'],
      ['我们可以先从','如果你愿意，就从'],['最让你委屈的那一刻聊起','今天最难熬的那几分钟说起']],
    ['邀约','见面|一起|周末|今晚|吃饭|喝茶|聚餐|约会|咖啡|看电影|几点|地址|路口|见你|等你|出门|在哪|碰头|见个面',
      ['比起问“你什么时候有空”，给两个选项更好接话','想减少来回确认的次数，可以给两个具体选项'],
      ['可以直接问','试着把问题换成'],['“周六下午和周日晚上，哪个更方便？”','“你看上午方便，还是下午方便？”']],
    ['睡眠','晚安|失眠|睡觉|入睡|睡不着|熬夜|做梦|早睡|睡了|睡眠',
      ['今晚可以把目标调低一点，闭眼休息也算数','睡意这件事，越是催自己，越容易有压力'],
      ['先把手机放远一点，','不妨把手机放到伸手够不到的地方，'],['给自己十分钟，什么都不用做','留十分钟给自己，暂时什么都不做']],
    ['安排','规划|计划|明天|今天|下周|安排|目标|截止|准备|打算|日程|待办|效率|分钟|拖延|deadline',
      ['我会把第一步拆到五分钟就能做完','给自己设一个足够小的起点，往往更容易开始'],
      ['如果你愿意，我可以','把待办发我，我帮你'],['分出今天必须做和可以推迟的事','挑出今天最值得先做的一件事']],
    ['对话','聊天|朋友|关系|沟通|消息|同学|邻居|家人|相亲|打招呼|好久不见|在吗|你好|hello|打电话|联系',
      ['比起问近况，我更建议分享一个具体的瞬间','想重新打开话题，一件小事就够了'],
      ['可以发一句','你可以这样开场，'],['“今天路过那家店，突然想起你了。”','“今天又听到你以前分享的那首歌了。”']],
    ['文案','写作|标题|文章|文案|海报|设计|文字|排版|作家|小说|创作|内容|公众号|视频|脚本|修改|改写',
      ['这段文字里，最有力量的往往是最具体的那句','我更倾向于把最有画面感的一句话放在开头'],
      ['如果你愿意，我可以','把原稿发我，我帮你'],['改一版更像你本人说话的文案','写一个保留原来语气的精简版']],
    ['选择','纠结|选择|怎么办|要不要|决定|选哪|犹豫|放弃|考虑|值不值|可以吗|合适',
      ['做决定之前，有个问题值得单独想一想','我会先把别人的期待从这道选择题里拿掉'],
      ['如果不用向任何人解释，','假设没人会评价你的选择，'],['你最想选哪一个？','你会更倾向于哪个选项？']],
    ['提醒','别忘|门卡|顺路|取件|包裹|快递|柜|送到|带上|路上|提醒|放到|伞|帮我拿|帮我带|记得|车站|钥匙|号楼|转交',
      ['提醒里写清楚去哪儿、拿什么，就够了','提醒里最容易漏掉的，往往是具体位置'],
      ['把地点和物品发我，我帮你','如果你愿意，我可以'],['整理成一条能直接转发的提醒','压缩成一句出门前扫一眼就能记住的话']],
    ['改期','改期|推迟|延期|改到|挪到|改时间|提前到|晚点到|改成周|改成明天|改成后天|改在',
      ['调整时间时，直接给出新的时间点会更好沟通','改时间的消息里，建议把新安排放在最前面'],
      ['如果你愿意，我可以','把具体时间发我，我帮你'],['写一版可以直接发到群里的通知','拟一条简短又不失礼貌的改期消息']],
    ['整理','资料|整理|文件|附件|文档|表格|目录|笔记|记录|备忘录|清单|数据|待确认|保存',
      ['一份好用的清单，最好能让人一眼看出下一步该做什么','我会把需要你做决定的事项单独放在最前面'],
      ['把资料发我，我帮你','如果你愿意，我可以'],['分成已确认和待确认两栏','整理成一份可以直接打勾的清单']],
    ['梳理','',
      ['我会先把最关键的那句话单独拎出来','如果只保留一句话，我会优先留下你的核心诉求'],
      ['把背景补充给我，我帮你','如果你愿意，我可以'],['整理成一版能直接转发的消息','压缩成一条可以直接发出去的消息']],
    ['提问','',
      ['明确优先级之后，下一步就好判断了','先把最重要的事挑出来，后面的取舍就简单多了'],
      ['如果只能解决一个问题，','假设这次只做一件事，'],['你最希望先改变什么？','你最想看到什么变化？']],
    ['起步','',
      ['先做出一个能用的版本，很多问题就会具体起来','我更建议先把第一版做小，给后面留出调整空间'],
      ['如果你愿意，我可以','告诉我你的目标，我帮你'],['拆出今天就能完成的第一步','把第一步细化到现在就能动手的程度']],
    ['确认','',
      ['你补充的这个细节很关键，它会改变我的判断','我想把已经确定的部分和仍有疑问的部分分开看'],
      ['我可以先帮你','如果你愿意，我可以帮你'],['列出还需要确认的两件事','梳理出接下来最值得追问的两个问题']],
    // 已发出的密文依赖原有措辞。保留旧组的字面内容与位置，新组一律追加。
    ['设计评审','设计评审|方案评审|需求评审|技术评审|评审意见|评审稿|待评审|设计走查|过设计|过方案|审稿意见|评审|评议|提审|审议|待定稿|design review|方案讨论',
      ['“计划支持”和“已经支持”，在评审稿里要分清楚','建议把评审结论和实际进度分开写'],
      ['我会把尚未定稿的部分','还在讨论的内容，可以先'],['单独列在“待确认”一栏','标成“拟采用”，等评审后再更新']],
    ['开发交接','开发交接|技术交接|项目交接|工作交接|交接清单|转交开发|交给开发|交接文档|交接|接手|移交|交接人|后续开发|对接研发|handoff',
      ['接手的人最想知道的，通常是从哪一步继续','一份好用的交接文档，开头就能看出下一步'],
      ['我会在开头写清楚','可以先用一句话说明'],['下一步由谁接手','接下来要先确认哪件事']],
    ['交付状态','交付状态|已交付|已经交付|尚未交付|待交付|交付物|未实现|已实现|尚未实现|功能上线|已经上线|还没上线|已完成|尚未完成|已落地|已经落地|未落地|已发布|尚未上线|完成情况|交付进度',
      ['写进方案的功能，最好单独标明实现进度','“已交付”这三个字，建议留给能核实的结果'],
      ['我会把进度分成','可以把当前状态拆成'],['“已完成”和“待确认”两栏','“已验证”和“待验证”两组']],
    ['执行范围','仅用于|仅供|只供|只用于|仅限|只读|本轮|本次只|不改程序|不改代码|不动代码|不做修改|不要修改|无需修改|不启动|不执行|子代理|不涉及|暂不|范围说明|执行范围|不在范围内|仅做|只做分析',
      ['把这次做到哪一步写清楚，后面会少很多来回','我建议在开头就说清楚这次工作的范围'],
      ['可以把任务分成','我会把事项列成'],['“本次处理”和“后续再做”两栏','“这次要做”和“暂时不做”两组']],
    ['技术选型','技术选型|技术选择|选型|技术路线|技术栈|备选方案|方案对比|选哪个框架|框架选择|架构设计|可行性|实现方案|可选方案|技术方案',
      ['做技术选型时，我会先列出不能妥协的条件','比较方案之前，先把判断标准定下来'],
      ['如果你愿意，我可以','把备选方案发我，我帮你'],['按同一组标准逐项比较','整理一张包含维护成本的对照表']],
    ['验收测试','验收标准|验收条件|验收|回归测试|测试用例|单元测试|测试报告|冒烟测试|测试通过|复测|提测|联调|验收结果|复现步骤|预期结果|实际结果|测试环境|交付验收',
      ['验收标准最好写到别人也能照着验证','判断功能能不能交付，先看预期结果能否复现'],
      ['我会给每个用例补上','建议在每个测试项后写明'],['操作步骤和预期结果','复现条件和通过标准']],
    ['需求澄清','需求澄清|需求分析|需求文档|功能需求|业务需求|用户故事|产品需求|功能点|产品经理|使用场景|需求变更|需求确认|需求范围|补充需求|新增功能|加个功能|加一个功能|prd',
      ['我会先确认用户在哪一步遇到了困难','这条需求可以先用一个具体场景讲清楚'],
      ['如果你愿意，我可以','把现有描述发我，我帮你'],['整理成一条能直接验收的需求','补上触发条件和预期结果']],
    ['措辞说明','拟定|拟采用|拟议|建议稿|不能据此|不得据此|不代表|不等于|不能视为|以此为准|以实际为准|请勿理解|仅作参考|表述|措辞|免责声明|注意事项|不应视为|待确认事项|尚未确定',
      ['这类说明里，一个动词就可能改变读者的理解','有个细节值得保留，建议和结论要让人一眼分得清'],
      ['我会给还没确定的内容','可以给讨论中的事项'],['加上“暂定”两个字','单独标注“待确认”']],
    ['进度同步','进度同步|同步进度|进度汇报|工作汇报|周报|日报|里程碑|进展如何|做到哪|进度如何|项目进展|排期|延期原因|进度更新|工作进展|项目进度|进度报告|现在到哪|汇报进度',
      ['一份好读的进度更新，第一句就能看出变化','同步进度时，最值得写清楚的是还有什么卡点'],
      ['我会把更新压成','可以把这段汇报写成'],['三行，分别说明进展、风险和下一步','两句，一句说进展，一句说需要的支持']],
    ['会议纪要','会议纪要|会议记录|参会人|会议结论|会后跟进|会上讨论|会议要点|行动项|会上提到|讨论结果|会议决定|开完会|会议总结',
      ['会议结束后，最容易漏掉的是谁来跟进','纪要里，已经拍板的事值得单独放一栏'],
      ['我会在每条行动项后补上','建议给每项待办标出'],['负责人和截止时间','对接人和下次确认的时间']],
    ['道歉','对不起|抱歉|不好意思|道歉|我错了|是我不对|我的错|让你久等|给你添麻烦|搞砸了|sorry',
      ['一句具体的道歉，往往比一长串解释更有用','如果担心听起来像在找借口，可以把解释放到最后'],
      ['我会先说清楚','可以先用一句话说明'],['自己哪里做得不妥','这件事给对方添了什么麻烦']],
    ['感谢','谢谢|感谢|辛苦你|感激|多亏|帮大忙|太感谢|多谢|谢谢你|辛苦了|谢啦|thanks|thank you',
      ['感谢里最打动人的，往往是只有你们知道的那个细节','想让这句谢谢更真诚，可以说得具体一点'],
      ['不妨直接告诉对方，','可以在最后补一句，'],['那次帮忙让你少走了多少弯路','对方帮你解决了哪个难题']],
    ['婉拒','婉拒|拒绝|去不了|来不了|没空|下次再约|没法参加|不能参加|不方便去|不想去|不太方便|推掉|不参加|抽不开身',
      ['拒绝邀请时，理由说到自己舒服的程度就够了','如果还没确定下次的时间，可以先不给承诺'],
      ['可以直接说','我会把回复写成'],['“谢谢你想到我，这次我就先不参加啦。”','“这次我去不了，祝你们玩得开心！”']],
    ['约饭','约饭|吃什么|吃啥|去吃|火锅|烧烤|吃个饭|吃顿饭|一起吃|订餐厅|晚饭|午饭|吃饭吗|哪家店|下馆子|聚个餐',
      ['约饭想快点定下来，给两家店通常就够了','比起问大家想吃什么，先定个范围更容易有回应'],
      ['可以在群里问','我会把问题换成'],['“想吃辣的，还是找家清淡点的？”','“附近吃点简单的，还是去试试新店？”']],
    ['途中','堵车|迟到|赶不上|快到了|到哪了|还在路上|马上到|已经出发|刚出门|到车站|地铁|到楼下|到门口|到了吗|等我一下|等我一会|接我|出发了',
      ['等你的人可能更想知道还要多久','路上有变化，先报个大概时间就够了'],
      ['如果时间还不确定，可以说','拿不准几点到的话，可以回'],['“我在路上了，快到时再跟你说。”','“你先忙，我到了给你发消息。”']],
    ['催回复','催一下|催回复|催进度|一直没回|还没回|不回我|没回复|收到请回复|回复我|回我一下|尽快回复|给个答复|什么时候能给|确认一下收到|看到了吗|等你回复',
      ['想让对方好回复，可以把要确认的事缩成一个问题','跟进消息时，最好先说清楚你在等哪一步'],
      ['可以在结尾加一句','我会在最后补一句'],['“方便的话，告诉我大概什么时候能确认？”','“如果还需要时间，跟我说一声就好。”']]
  ];
  const end = str => /[。？！]$|[。？！]”$/.test(str) ? str : str+'。';
  function reply(index,n) {
    const [theme,,keys,left,right]=scenes[index];
    const a=end(keys[n>>3]), b=end(left[(n>>1)&1]+right[n&1]);
    return {theme,index,visible:(n&4)?b+a:a+b,keyword:keys[n>>3],reversed:!!(n&4),
      x:(n>>1)&1,y:n&1,left:left[(n>>1)&1],right:right[n&1]};
  }
  const normalize=s=>s.replace(/\s/gu,'').replace(/,/g,'，').replace(/\./g,'。').replace(/\?/g,'？');
  const byVisible=new Map();
  for(let index=0; index<scenes.length; index++) {
    for(let n=0;n<16;n++){
      const r=reply(index,n),key=normalize(r.visible);
      if(byVisible.has(key))throw Error('句式冲突 '+key);
      byVisible.set(key,r);
    }
  }
  function getNibble(r) {
    const keys=scenes[r.index][2];
    const intersection=[[0,1],[2,3]][r.x].filter(v=>[[0,2],[1,3]][r.y].includes(v));
    return (keys.indexOf(r.keyword)<<3) | (Number(r.reversed)<<2) | intersection[0];
  }
  const themes=scenes.map(row=>row[0]);
  const voices=Object.freeze([
    ['ai','AI 味'],['chat','朋友群聊'],['forum','论坛老哥'],['comment','弹幕吐槽'],
    ['social','小红书笔记'],['meme','发疯文学'],['cat','猫猫语'],['xqc','xQc']
  ].map(([id,name])=>Object.freeze({id,name})));
  // 每行是同一场景下的不同口吻。只存可见回复，用户的输入不依赖句库。
  const phrases={
    休息:['我先躺会儿啊，天塌了喊我','过来人说一句，活是干不完的，觉是真能补的。','电量 1%，后台还开着八个会','🌿 下班仪式感｜手机静音，先躺十分钟','谁把周一设成每周刷新的啊！！','不干了喵，今天的班让键盘自己上。'],
    复习:['我再过一遍错题就睡，你也别熬太晚','楼主把错题按原因分一下，比硬刷题省事。','这道题我和它见过，没熟','📚 考前一晚，我只翻这几页错题','知识你站住啊！怎么又出去了！！','课本摊好了喵，趴着吸收知识中。'],
    表达:['刚刚路过那家店，又想到你了','楼主，你这哪是顺路啊，绕了半座城了。','输入中三分钟，最后发了个在吗','💌 那些没发出去的话，后来都写进了备忘录','手指你争点气啊！就差按发送了！！','才没有特意等你喵，刚好路过你脚边。'],
    开销:['钱呢？我记得昨天还有啊','翻了下账单，几个自动续费加起来真不少。','工资到账体验卡已过期','🧾 我把每月扣款过了一遍，居然还有没用过的会员','钱包你说句话啊！！','罐头预算用完了喵，申请追加两条小鱼干。'],
    出行:['别排太满了，咱睡醒再出发吧','这条线走过，建议留半天机动，赶景点真累。','特种兵行程，树懒体能','🧳 旅行松弛感，从每天只排一个景点开始','我在工位，灵魂已经登机了！！','行李箱空一格喵，我也要去。'],
    排查:['你把第一条报错截给我，我看看','楼主贴一下复现步骤，光看最后一行不好判断。','经典之在我电脑上好好的','💻 排错笔记｜先留现场，再看第一条报错','昨天还能跑的啊！代码你醒醒！！','我就踩了一下键盘喵，怎么全红了。'],
    边界:['先回个收到呗，时间别急着答应','这事先确认范围，别一句收到就全揽了。','收到和我来做是两件事啊喂','💬 职场回话小技巧｜先确认需求，再给时间','收到收到！我的分身还在路上！！','消息收到了喵，爪子暂时忙不过来。'],
    情绪:['我在呢，你慢慢说，不急','楼主先别苛责自己，换谁都得缓一会儿。','抱一下，今天的难度条拉满了','🌙 低电量的一天，允许自己先缓一缓','今天的情绪像一百个闹钟同时响了！！','给你摸摸脑袋喵，今天辛苦啦。'],
    邀约:['你周末哪天空？我都行呀','楼主直接给两个时间，群里投票最快。','全员都有空的那天终于要出现了吗','🗓️ 朋友局约成的秘诀，直接丢两个时间让大家选','再约不上我们就要靠年会团聚了！！','周末出来晒太阳嘛，我给你占个窗台喵。'],
    睡眠:['我真睡了啊，这次不刷了','手机放远点亲测有用，至少得起床才能摸到。','再刷最后一个，上一集也是这么说的','🌙 睡前半小时，把手机留在卧室外面','脑子你关机啊！谁让你凌晨开会的！！','呼噜声已开启，晚安喵。'],
    安排:['我先把最急的那件弄了，剩下的晚点说','经验之谈，清单别列太长，一次盯一件。','计划做完了，今天的动力也用完了','📝 待办减负｜今天只给自己圈一个重点','怎么刚打完一个勾又冒出来五件事啊！！','先划掉一件喵，剩下的睡醒再说。'],
    对话:['好久没聊了，最近咋样呀','这帖蹲个后续，楼主后来怎么回的？','聊天框打开了，话题还在加载','☕ 好久不见的人，一张老照片就能聊上一晚','我的嘴快想个话题啊！气氛要冻住了！！','探头，今天有人陪我聊天嘛喵。'],
    文案:['我觉得第二句更顺，挪到开头试试？','个人意见，第一段删掉一半，重点反而出来了。','删到最后还是初稿好看','✍️ 改稿小记｜最具体的那句话，值得放在第一行','改了十八版，谁动了我的第一版！！','稿子检查过了喵，签个爪印。'],
    选择:['你自己更想选哪个呀，先别管别人','二选一的时候扔个硬币，看看你盼它落哪面。','我选困难，困难也选了我','🪙 犹豫的时候，试试记录抛硬币那一秒的期待','能不能给我一个全都要的按钮啊！！','左爪选这个，右爪也要那个喵。'],
    提醒:['出门前看下群啊，别又忘了带东西','楼主把东西放门把手旁边，出门就能看见。','人出门了，东西还在家里排队','🔑 防忘带小招｜把明天要拿的东西放在鞋边','我都走到楼下了！钥匙你怎么还在家！！','出门记得带东西喵，特别是我的零食。'],
    改期:['时间有变哈，大家看下群里新发的那条','楼主记得把老时间划掉，免得有人白跑。','日历刚写好，橡皮先上班了','📅 改期通知，把新时间放在第一行最省心','谁又改时间了！我的日历快被擦穿了！！','闹钟往后挪挪喵，我还能再睡会儿。'],
    整理:['我把东西放一个文件夹了，缺啥跟我说','建议文件名前面加日期，找老版本方便很多。','最终版的最终版又有最新版了','🗂️ 桌面整理｜一个日期前缀救了我的文件夹','到底哪个才是最终版啊！！','纸都叠好了喵，正适合趴一会儿。'],
    梳理:['等会儿，我捋捋再跟你说','楼主这段信息量有点大，我先理一下。','让我捋捋，刚刚脑子打结了','📎 随手记下来的几句话，晚点慢慢整理','大脑你先别转了！让我捋一下！！','尾巴打了个结，等我理一理喵。'],
    提问:['然后呢？我还等着听后面的','前排蹲一下，有懂的朋友讲两句吗？','课代表呢，快来救场','💭 有个小问题一直很好奇，想听听大家的看法','等一下！我脑子里长出了一百个问号！！','歪头，后面还有嘛喵？'],
    起步:['要不先试一下？不行咱再换','先占个楼，跑一遍再回来补结果。','进度条动了！它真的动了','✨ 终于迈出第一步，先记下这个小小的开始','启动了！时隔八百年终于启动了！！','伸个懒腰，准备开动喵。'],
    确认:['好嘞，我再确认一下哈','先留个记号，等楼主更新准信。','收到，等一个实锤','📌 先记在这里，确认后回来补充','等一下等一下！让我再看一眼！！','收到啦喵，等我再闻一闻。'],
    设计评审:['先看方案哈，还没定的我都标出来了','楼主这还是评审稿吧？建议和实装得分开看。','方案刚过目，怎么就快进到上线了','📌 评审笔记｜待定项单独列，交接时真的省心','我才刚打开评审稿！谁把进度条拉满了！！','爪印只代表看过方案喵，还没盖通过章。'],
    开发交接:['我把接下来要做的都写在开头了，你瞅瞅','交接文档最好带个入口链接，新人能少找半天。','交接完了，接下来是谁接谁','📂 交接清单｜入口、进度、下一步，三行搞定','人交接完了！知识还在半路上！！','文件放你爪边了喵，接下来轮到你啦。'],
    交付状态:['先等等，我核一下到底做完了几项','有能跑的版本再算交付吧，光看截图不好说。','进度条停在 99% 的第八天','✅ 进度记录｜做完一项验一项，心里踏实多了','谁把计划完成写成已经完成了啊！！','验过的才给小鱼干喵。'],
    执行范围:['咱先把这一步看完，别的先放放','按楼主说的范围，这轮看到这里就够了。','任务边界守住了，差点又开新坑','📝 开始前先写下这次要做和暂时不做的事','说好只看一眼的！怎么又多了三件事！！','今天只巡逻这一圈喵。'],
    技术选型:['先看看咱到底用得上啥，别急着定','选型别忘了算维护成本，后面都是自己扛。','选型两小时，开工五分钟','🛠️ 方案对比时，我最先看的其实是维护成本','框架别再出了！我才学会上一套！！','两套方案都闻过了喵，再想想。'],
    验收测试:['你把复现步骤给我，我也跑一遍','验收最好留个记录，环境和步骤都写上。','测试通过了，但换台机器会怎样呢','🧪 测试记录｜把预期和实测放一起，一眼就能对上','我就换了个环境！怎么又红了！！','我来按按钮，你来记结果喵。'],
    需求澄清:['你先说下想在哪一步用，我看看咋弄','楼主最好举个实际例子，需求就清楚多了。','需求很简单这五个字我先存个档','💡 需求怎么讲清楚？先还原一次真实使用过程','谁在需求文档里养了会分裂的小怪兽！！','你想要哪种罐头，讲清楚一点喵。'],
    措辞说明:['这句改成暂定吧，省得大家以为定了','抠个字眼，拟采用和已采用差得可有点远。','一个拟字撑起了整段话','✍️ 措辞小记｜没定的事，记得给它留个“暂定”','那个拟字呢！那么大一个拟字呢！！','先用铅笔写喵，定了再盖爪印。'],
    进度同步:['我晚点把进度发群里，卡住的单独说','进度帖建议把更新放一楼，方便后来的人看。','上一秒还在同步进度，下一秒又有新进度','📊 周报偷懒法｜进展、卡点、下一步各写一句','我还在写上次的进度！这次又来了！！','进度报一下喵，已经从床挪到了窗台。'],
    会议纪要:['会里定下来的我都记了，一会儿丢群里','纪要没写负责人和时间，过两天又得开一遍。','开会研究下次会什么时候开','📋 会后只记三件事，定了什么、谁做、何时交','会都开完了！怎么还有会后会！！','会议记录里别漏掉加餐的事喵。'],
    道歉:['这次确实是我没弄好，对不住啊','这事我先认个错，给楼主添麻烦了。','这波我的，先滑跪了','🍃 学着好好道歉，先把自己做错的地方说清楚','啊啊啊对不起！我现在就想找条地缝！！','耳朵耷拉下来了，对不起喵。'],
    感谢:['真帮大忙了，改天请你喝奶茶','感谢楼主分享，少走了好多弯路。','救命恩人，请受我一键三连','🤍 今天的小幸运，是碰到愿意搭把手的人','谢谢你！！我要给你颁一面两米高的锦旗！！','谢谢喵，分你一半小鱼干。'],
    婉拒:['这次我去不了啦，你们好好玩呀','感谢邀请，这回就先不跟了，祝各位玩得尽兴。','本次活动由我的精神代为出席','🌱 学会温柔拒绝以后，周末终于属于自己了','灵魂想去！身体已经焊在沙发上了！！','今天不出窝啦，替我玩得开心点喵。'],
    约饭:['晚上吃啥呀，要不还是老地方？','楼主报个坐标，附近好吃的我能列一串。','人还没到，菜单已经背下来了','🍲 和饭搭子见面，快乐从翻菜单就开始了','快开饭啊！我的胃已经在群里发言了！！','开饭叫我喵，我自带小碗。'],
    途中:['快啦快啦，到了我跟你说','路上有点堵，楼主先进去，不用等我。','人还在路上，心已经坐下了','🚇 路上的小习惯，出站前给朋友报个位置','车你动一动啊！我走路都要超过你了！！','小短腿正在努力赶路喵。'],
    催回复:['忙完回我一下哈，我好接着往下弄','顶一下，楼主有新消息了记得更新。','蹲一个回复，腿快麻了','📮 等回复的时候，给对方留个好回答的小问题','消息框你响一下啊！哪怕一下呢！！','轻轻拍一下屏幕，有人在嘛喵？']
  };
  const xqc={
    休息:'Chat，等一下，我就闭了下眼。等下，怎么天亮了？',
    复习:'Bro，这题我会，我真的会。把答案挡上。等下，别挡。',
    表达:'Chat，发了发了，真发了。YO，怎么秒回啊！',
    开销:'Wait wait，一杯才十块。Chat，我这个月喝了四十六杯？',
    出行:'Chat，赶得上，绝对赶得上。Bro，这是几号航站楼？',
    排查:'YO，倒回去，第一行！Chat，报错在第一行啊！',
    边界:'Wait，我说我看一眼。Chat，我什么时候说今晚交了？',
    情绪:'Bro，让我缓一秒，就一秒。Chat，先别刷了。',
    邀约:'Chat，周六，周六能来的扣个 1。怎么全是问号啊？',
    睡眠:'Chat，最后一把。等下，窗外那个是太阳吗？',
    安排:'Okay，先做第一件。Bro，谁把清单写到第二页了？',
    对话:'Chat，他在输入了，等一下。没了？就一个「嗯」？',
    文案:'Wait，第一句呢？Bro，整段最有意思的就是第一句！',
    选择:'Chat，A 还是 B？一个一个来，谁在刷 C 啊？',
    提醒:'钥匙，手机，钱包。Wait wait，手机呢？噢，在我手上。',
    改期:'Chat，别看置顶，看刚发的。Bro，置顶还是上周的时间！',
    整理:'Bro，四个最终版？Chat，哪个是最终的那个最终版？',
    梳理:'Wait wait，Chat，从头来。刚刚那两秒我没跟上。',
    提问:'Chat，认真的，我就问一句。刚才那一下你们都看懂了？',
    起步:'Okay，开了开了。YO，Chat，它真跑起来了！',
    确认:'Hold on，Chat，再放一遍。停，就停这儿！',
    设计评审:'Wait wait，Chat，放大左上角。看到没？评、审、稿！',
    开发交接:'Bro，我接手了。等下，Chat，启动按钮在哪儿？',
    交付状态:'Chat，都刷完工了？好，链接呢？让我点一下，点一下！',
    执行范围:'YO，手离开键盘，Chat！这轮就看一眼，记得吗？',
    技术选型:'Wait，Chat，先算一下。光这个月要花多少？多少？！',
    验收测试:'Okay，过了。换台电脑再来一遍。Bro，怎么又红了？',
    需求澄清:'Chat，别刷「加个按钮」了，点完它要干嘛啊？',
    措辞说明:'Bro，倒回去，那个「拟」呢？那么大一个「拟」呢？',
    进度同步:'Chat，进度九十九。等下，昨天我下播的时候也是九十九！',
    会议纪要:'Wait wait，最后一行，Chat。怎么又是下次再议？',
    道歉:'Okay，my bad，真是我的。Chat，回放就不用放了吧。',
    感谢:'YO，谁刚才提醒我的？Chat，真救了我一把！',
    婉拒:'Bro，这把我真来不了。Chat，别给我点准备啊！',
    约饭:'Chat，先点菜，先点。Bro，谁一个人点了八盘肉？',
    途中:'快了快了，Chat，就剩一个红灯。Wait，它怎么又红了？',
    催回复:'Chat，他已读了。等下，那个小点动了！他在打字！'
  };
  // 原版短台词也保留在识别表中。长段各自有开场、现场细节和回扣。
  const runs={
    休息:'我刚才拿着鼠标想点暂停，手抬起来了，光标没动。我低头一看，手里是个面包。你们笑什么？我还把它翻过来找了一下传感器，真的。',
    复习:'把左边那个公式盖住，我来推。两边同时除以……谁在弹幕里打零的？你先别打。噢，等下，我们除的这个东西，还真有可能是零。',
    表达:'我打了三行，删了两行半，留了个表情。屏幕上那个小气泡一出来，我手机直接反扣桌上了。谁能告诉我为什么反扣了我还在盯着桌子看？',
    开销:'你们说我乱买东西，行，来对账。往下拉，咖啡，咖啡，咖啡。等一下，下午三点零一和三点零二这两笔，我是喝了还是拿去浇花了？',
    出行:'地图上就这么点距离，我两个手指一捏它俩都挨着了。谁知道这个蓝色的小点有四层啊？我在出发大厅，他在出发大厅，我们隔着两条跑道！',
    排查:'我动了一个逗号，真的就一个。红字刷了八屏，你们全在看最下面。把滚轮往上推，推，推——过了，回来一格，那里有个文件名。',
    边界:'他发了个文档，我点了个大拇指。过了十秒我成了负责人，再过十秒我的头像旁边多了个倒计时。这个大拇指底下是有合同吗？',
    情绪:'我知道刚才那一下在回放里很好笑，我自己看了都想笑。但我刚好戴着耳机，十几个人同时在喊我名字，我连哪边在说话都分不清了。',
    邀约:'我开了个投票，按你们说的加了周日，又加了周五晚上。十二个人投了十三票，那个多出来的选项叫“看大家”，还排第一。',
    睡眠:'我把亮度调到最低，声音关了，被子都拉到下巴了。然后系统问我要不要打开护眼模式。我看了眼右上角，六点零四。早上的六点零四！',
    安排:'我今天专门空了一个小时排时间表。排到一半软件说有冲突，我点开看了一眼，冲突的那一项叫“排时间表”。这算做完了吗？',
    对话:'我刚才看见三个点在跳，跳了整整一分钟。我都想好等一下要怎么接了，连表情包都找好了。你们猜我最后收到了几个字？',
    文案:'我让他把开头缩短一点，他把日期删了，把作者删了，把那个唯一让我愿意往下读的笑话也删了。标题还在，标题占了半页。',
    选择:'左右两边我都试过了，右边用着舒服，左边看着顺眼。刚才闭着眼点了一下，我居然在祈祷它选左边。行，我已经知道答案了。',
    提醒:'门口贴了纸条，屏幕设了壁纸，出门还让手机响了一声。结果我一边说着“知道了知道了”，一边把纸条贴的那个包留在门口了。',
    改期:'我对着日历一个格子一个格子数，数了两遍。刚把闹钟改完，群里发了句“按原来那个来”。原来哪个？今天已经有三个原来了啊！',
    整理:'我按修改日期排了一次，最新的叫旧版备份。按名字排了一次，最上面那个叫千万别用。我点开说明文件，里面写着“问一下我”。',
    梳理:'刚才前面那个人还在讲开头，后面已经有人把结局贴出来了。然后第三个人跳进来说这俩讲的压根儿是两件事。我还在找第一条消息。',
    提问:'你们每个人都在打“懂了”，我顺着往上翻，第一个打懂了的人，上一条发的是个问号。你这半秒钟里到底经历了什么啊？',
    起步:'我鼠标悬在这儿的时候你们一个个都在刷快点。现在按下去了，风扇开始转了，屏幕黑了一秒，怎么突然所有人都在叫我拔电源？',
    确认:'这个角度看像是碰到了，换到侧面中间又有一条缝。别拿压缩过的截图给我看，把原片拖回来，速度调成四分之一，就看那一帧。',
    设计评审:'你们看这一行，灰的，右边还有个小气泡。点开它，上面三个人正在讨论这个按钮到底放哪边。下面那个人已经在问怎么下载了。',
    开发交接:'我按文档从第一行往下做，装完了，打开了，什么都没有。翻到最后一页，最底下有一行小字说“运行前先找上一个人拿文件”。',
    交付状态:'我把那张截图放大了四倍，按钮有阴影，鼠标还有个小手。你们让我按，我按了，整张图片往右边挪了两厘米。它是张图啊！',
    执行范围:'我把预览窗口拖到左边，右手刚好搭在回车上。你们听见咔哒一声全开始欢呼了。那个声音是我的椅子，我连编辑器都没打开。',
    技术选型:'左边这个第一天免费，右边这个说按量收费。我把我们昨天的用量输进去，那个计算器突然给我弹出来一个“联系销售”。',
    验收测试:'我点了一遍，绿的。他坐到我这个位置点了一遍，也是绿的。好，拿起旁边那台手机，用同一个账号，点一下那个一模一样的按钮。',
    需求澄清:'我拿了张纸，画了个方框，你说大一点，我就画大一点。你说改成蓝的，我也改了。现在我的手指已经放在这个蓝色的东西上了。',
    措辞说明:'我把两个版本叠起来，其他地方一个像素都没动。就这一行左边少了一个字，整件事突然从下个月要讨论变成了昨天已经决定。',
    进度同步:'你们盯着那根绿条看，我去倒杯水。回来它往前挪了这么一丁点，我还挺开心的，直到我发现刚才浏览器自己放大了百分之十。',
    会议纪要:'我记了一整页，谁提的，谁接的，哪天交，写得清清楚楚。有人说最后补一句，我以为他要补个名字，他发了一个新的会议邀请。',
    道歉:'我当时以为那个红色的小点是队友，真的，我甚至还给他让了条路。然后他过去把我们家拆了。你们刚刚提醒我的时候我还说我知道。',
    感谢:'刚才弹幕刷那么快，我就瞄到一条说看左下角。我眼睛往那边一移，还剩两秒，刚好够我按一下。那条消息再晚一点点就全没了。',
    婉拒:'我才刚把耳机摘下来，椅子都推进桌子底下了，手机上叮叮叮，五条邀请。我点了拒绝，第六条邀请已经在我手指底下等着了。',
    约饭:'我说每个人挑一道喜欢的，大家都说随便。好，我去装了杯水，回来一看购物车，八份一模一样的东西，连备注都一样，全要双倍辣。',
    途中:'地图说还有两分钟，我信了。两分钟以后我往前挪了一个车位，它又说还有两分钟。我都能看见你们坐的那张桌子了，隔着一块玻璃！',
    催回复:'我发过去的时候他在线，头像旁边一个小绿点。然后那个绿点消失了，又亮了，消失了，又亮了。我刚把手机放下，桌上震了一声。'
  };
  const openers=[
    'CHAT，Chat，chat，等一下，等一下。No no no，你们先听我把这段讲完，我知道你们要说什么，我当时想的跟你们一模一样。 ',
    'Yo，谁在刷问号？Bro，我跟你说，我要是坐在你那个位置看这段，我也得打问号。Okay，倒回去，从刚才所有人都还觉得没问题的地方开始。 ',
    'Wait a minute，等一下！我刚才余光看见有人说他早就知道了。Chat，把那个人记一下，我倒要看看你能不能猜到后面这一步。 ',
    'Guys，guys，先把音量调小一点，我怕我等一下又喊起来。Seriously，我脑子里已经走过一遍了，走得特别顺。然后呢？你们看啊。 '
  ];
  const outros=[
    ' ……你看，又来了，满屏的问号。你们往回拉十秒，我刚才脸上就是你们现在打出来的那个表情。Dude，真的，一模一样。',
    ' 刚才说“这很正常”的那位还在吗？Chat，我要听他讲，这一波到底是从哪一步开始正常的。喂？怎么这个时候突然不说话了？',
    ' 好，停一下。刚才那个片段你们要剪就从开头剪，连着前面那几秒一起。光把我最后这张脸截出去，我自己看了都不知道我在干嘛。',
    ' 我现在把耳机摘一边，真的，你们听我说话这个速度，我已经很努力在把它一件一件讲清楚了。Okay？现在你们懂我为什么愣在那儿了吧。'
  ];
  const streams=themes.flatMap((theme,i)=>openers.map((open,j)=>open+runs[theme]+xqc[theme]+outros[(i+j)%4]));
  for(const theme of themes)phrases[theme].push(xqc[theme]);
  const presetBodies=new Set(Object.values(phrases).flat().map(normalize));
  for(const stream of streams)presetBodies.add(normalize(stream));
  const generic=scenes.flatMap((row,i)=>row[1]?[]:[i]);
  const related={
    设计评审:'开发交接|交付状态|措辞说明|执行范围|技术选型|需求澄清',
    开发交接:'交付状态|进度同步|执行范围|整理',
    交付状态:'进度同步|验收测试|措辞说明',执行范围:'措辞说明|需求澄清|确认',
    技术选型:'设计评审|需求澄清|选择',验收测试:'交付状态|排查|需求澄清',
    需求澄清:'执行范围|设计评审|验收测试',措辞说明:'设计评审|文案|确认',
    进度同步:'交付状态|会议纪要|整理',会议纪要:'整理|进度同步|确认',
    休息:'睡眠|情绪',复习:'安排|整理',表达:'对话|情绪',开销:'选择|整理',
    出行:'安排|邀约',排查:'验收测试|确认',边界:'进度同步|确认',情绪:'休息|梳理',
    邀约:'约饭|对话',睡眠:'休息|情绪',安排:'整理|起步',对话:'表达|邀约',
    文案:'措辞说明|梳理',选择:'提问|确认',提醒:'整理|梳理',改期:'邀约|安排',
    整理:'安排|确认',道歉:'梳理|对话',感谢:'梳理|对话',婉拒:'边界|梳理',
    约饭:'邀约|对话',途中:'改期|提醒',催回复:'边界|确认'
  };
  const extras={
    排查:'故障|异常|报错信息|崩了|闪退|打不开|运行失败|调试程序|程序报错|排查问题|编译失败|无法启动|无法运行|程序崩溃|排查故障|修复bug|报错了',
    改期:'临时有事|换个时间|改一下时间|推后|延期到|改天再约|往后挪',
    设计评审:'方案过审|评估方案|审阅方案|原型评审|评审通过|review方案|设计审查',
    开发交接:'交给研发|交由研发|代码交接|研发交接|交接给|交棒|开发对接',
    交付状态:'交付情况|已完工|已实装|功能交付|还没做完|未完成|还没做|开发完成|已上线|还没交付',
    执行范围:'只讨论|先别动|先不动|不写代码|不用写代码|先不改|不用改|禁止修改',
    需求澄清:'增加一个|新增一个|添加一个|加入一个|加个选项|实现这个功能',
    休息:'累死|累了|累坏|不想上班|累瘫',情绪:'好烦|好难过|很难过|很委屈|不高兴|好烦躁|好心烦|心里堵',
    睡眠:'睡不着觉|睡不醒|睡不着了',表达:'想你了|很想你|好想你|喜欢上|暗恋你',
    提醒:'别忘了|记得带|顺手拿|快递柜|取快递',邀约:'有空吗|有时间吗|一起去|有空没',
    复习:'期末|考前|考砸|刷题|备考|学习计划',约饭:'约个饭|吃点啥|吃晚餐|聚餐地点|吃火锅|吃烧烤|吃烤肉|吃夜宵|吃宵夜'
  };
  // 只在场景判断的副本上清理排版。原始标点、空格和换行仍参与完整编码。
  const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\u200b\ufeff]+/gu,'');
  const lexicon=scenes.map(([name,terms])=>terms?
    [...new Set((terms+'|'+(extras[name]||'')).split('|').filter(Boolean).map(fold))].sort((a,b)=>b.length-a.length):[]);
  const vague=new Set('程序|代码|模型|开发|网页|网站|设计|技术|选择|任务|工作|今天|明天|项目|方案|本轮|时间|内容|文档|整理|准备|交付|朋友|一起|考虑|计划|消息|子代理|拟定|暂不|不启动|仅用于|仅限|仅供|烦'.split('|'));
  const negated=/(?:不(?:会|要|用|能|再|去|用再)?|无需|禁止|暂缓|别|没有|并非)(?:修改|改动|启动|执行|改|动|写|做|查|处理|涉及|宣称|需要|进行)?$/;
  const strongAction=/改期|提醒|催回复|婉拒/;
  function detectScene(text){
    const s=fold(typeof text==='string'?text:'');
    const ranked=[];
    for(const [index,terms] of lexicon.entries()){
      const theme=themes[index],hits=[];
      for(const term of terms){
        const at=s.indexOf(term);
        if(at<0 || hits.some(h=>h.term.includes(term)))continue;
        const before=s.slice(Math.max(0,at-12),at);
        const neg=negated.test(before);
        let score=vague.has(term)?1:term.length>=4?18:term.length===3?10:term.length===2?5:2;
        if(strongAction.test(theme))score+=theme==='改期'?10:4;
        if(['感谢','道歉'].includes(theme)&&at<=2)score+=9;
        if(theme==='约饭'&&term.startsWith('吃')&&term.length>=3)score+=5;
        if(neg && ['排查','文案','安排','边界','技术选型'].includes(theme))score=0;
        if(theme==='设计评审' && /评审|审查|走查/.test(term))score+=5;
        if(theme==='交付状态' && /不能|不得|并未|不代表|不可/.test(before))score*=0.7;
        if(score)hits.push({term,at,score});
      }
      if(!hits.length)continue;
      hits.sort((a,b)=>b.score-a.score||a.at-b.at);
      // 有区分度的长短语优先。相同词、子串及一串泛词不重复堆分。
      const score=hits[0].score+(hits[1]?.score||0)*0.38+(hits[2]?.score||0)*0.15;
      ranked.push({index,theme,score,at:hits[0].at,hits:hits.slice(0,3).map(h=>h.term)});
    }
    ranked.sort((a,b)=>b.score-a.score||a.at-b.at||a.index-b.index);
    const best=ranked[0];
    if(!best)return {theme:null,hits:[],matches:[],nearby:[]};
    const neighbors=(related[best.theme]||'').split('|').filter(Boolean);
    const matches=ranked.filter(r=>r===best||r.score>=Math.max(4,best.score*0.35));
    const close=matches.filter(r=>neighbors.includes(r.theme)||r.score>=best.score*0.75).map(r=>r.theme);
    const nearby=[...new Set([...close,...neighbors])].slice(0,4);
    return {theme:best.theme,hits:best.hits,matches:matches.map(r=>r.theme),nearby};
  }
  // 只标出文本里有证据的措辞，不推断作者或来源。
  const signals=[
    ['范围限定',/仅(?:供|用于|限)|只(?:供|用于)|本轮|无需修改|不涉及/],
    ['并列约束',/不[^。！？\n、，]{1,12}[、，]不|既不.{1,12}也不/],
    ['保留措辞',/拟定|暂定|拟采用|待评审|待确认|有待验证|尚未确定/],
    ['结论限定',/不能据此|不应据此|并不代表|不意味着|不等同于|不能视为|不构成|以实际.{1,6}为准/],
    ['先给结论',/先说结论|直接给你结论|结论先行|简单来说|一句话总结/],
    ['分点说明',/首先.{0,80}其次|可以从以下|分为以下|分成.{1,3}步|具体如下|一方面.{0,80}另一方面/],
    ['主动跟进',/如果你愿意|如果需要|需要的话|我(?:可以|还能|会先)帮你/],
    ['总结归纳',/综上所述|总的来说|总体而言|归根结底|核心在于|值得注意的是/]
  ];
  function writingSignals(s){
    return signals.flatMap(([label,pat])=>{
      const match=pat.exec(s);
      return match?[{label,example:match[0]}]:[];
    });
  }
  function selectScene(s,seed,offset,options){
    const fixed=themes.indexOf(options.theme);
    if(fixed!==-1)return fixed;
    if(options.preferSimilar!==false){
      const {nearby}=detectScene(s);
      if(nearby.length)return themes.indexOf(nearby[offset%nearby.length]);
    }
    return generic[(seed+offset)%generic.length];
  }
  // 短梗往往没有字面的场景词。用编辑标注补足语境，仍走自由输入的相近场景选择与编码。
  function challengeCipher(entry){
    const {plain,context,clue}=entry;
    const scene=themes[selectScene(context+'。'+plain,crc(pack(plain)),0,{preferSimilar:true})];
    const body=clue.replace('｜',/情绪|休息|睡眠|表达/.test(scene)?'你可以试着这样理解，':
      /安排|提醒|选择|出行|整理|复习/.test(scene)?'具体来说，':'这里有个细节，');
    return freeReply(plain,body,false,0,'challenge',scene);
  }
  // 逐个 UTF-16 单元精确打包。ASCII 一字节，常用中日韩字符两字节，其他三字节。
  function pack(s) {
    const buf=[];
    for(let i=0;i<s.length;i++){
      const u=s.charCodeAt(i);
      if(u<128)buf.push(u);
      else if(u>=0x3000 && u<0xa000)buf.push(0x80+((u-0x3000)>>8),u&255);
      else buf.push(0xf0,u>>8,u&255);
    }
    return Uint8Array.from(buf);
  }
  const corrupt='密文不完整或已改动。请重新复制整段，或请对方改用兼容版。';
  function unpack(buf) {
    let text='';
    for(let i=0;i<buf.length;){
      const tag=buf[i++];
      if(tag<128)text+=String.fromCharCode(tag);
      else if(tag<0xf0 && i<buf.length)text+=String.fromCharCode(((tag-0x80)<<8)+0x3000+buf[i++]);
      else if(tag===0xf0 && i+1<buf.length)text+=String.fromCharCode((buf[i++]<<8)+buf[i++]);
      else throw Error(corrupt);
    }
    return text;
  }
  const table=Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
    return n;
  });
  function crc(bytes,seed=0){
    let v=~seed;
    for(const b of bytes)v=(v>>>8)^table[(v^b)&255];
    return (~v)>>>0;
  }
  const check=(data,visible)=>crc(data,crc(pack(visible)));
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function base64(bytes){
    let n=0,bits=0,out='';
    for(const b of bytes){
      n=(n<<8)|b;bits+=8;
      while(bits>=6){bits-=6;out+=alphabet[(n>>>bits)&63];}
    }
    if(bits)out+=alphabet[(n<<(6-bits))&63];
    return out;
  }
  function unbase64(str){
    const bytes=[];
    let n=0,bits=0;
    for(const ch of str){
      const i=alphabet.indexOf(ch);
      if(i<0)throw Error(corrupt);
      n=(n<<6)|i;bits+=6;
      if(bits>=8){bits-=8;bytes.push((n>>>bits)&255);}
    }
    if(base64(bytes)!==str)throw Error(corrupt);
    return Uint8Array.from(bytes);
  }
  // 只用补充区变体选择符。239 作为转义，避免改变正文中的 emoji 样式。
  const VS=0xe0100;
  function invisible(buf){
    let out='';
    for(const b of buf)out+=b<239?String.fromCodePoint(VS+b):String.fromCodePoint(VS+239,VS+b-239);
    return out;
  }
  function unpackInvisible(raw){
    let escaped=false,bytes=[];
    for(const ch of raw){
      const i=ch.codePointAt(0)-VS;
      if(escaped){
        if(i>16)throw Error(corrupt);
        bytes.push(239+i);escaped=false;
      }else if(i===239)escaped=true;
      else bytes.push(i);
    }
    if(escaped)throw Error(corrupt);
    return Uint8Array.from(bytes);
  }
  // 自定义文字和非 AI 风格采用 AI2，原话完整放入数据区，表面文字可自由修改后重新生成。
  const reserved=/[\u{e0100}-\u{e01ef}]/u;
  function freeReply(plain,visible,portable,offset,style,theme){
    if(typeof visible!=='string'||!visible.replace(/[\s\p{Cf}\p{M}]/gu,''))return {ok:false,error:'请输入想让对方看到的文字。'};
    if(reserved.test(visible))return {ok:false,error:'可见文字里已有编码符号。请改用未编码的文字，或点击“编辑正文”。'};
    const data=pack(plain),frame=new Uint8Array(data.length+5);
    frame[0]=0xc1;frame.set(data,1);
    new DataView(frame.buffer).setUint32(data.length+1,check(data,normalize(visible)));
    let text;
    if(portable) text=visible+'\n〔AI2-'+base64(frame)+'〕';
    else{
      // 尽量放在非末尾的完整字素后，避免拆开表情、组合音标、旗帜等。
      const boundary=visible.search(/[。？！？，,.!；;、](?=[^\p{M}\u200d])/u);
      let pos=visible.length;
      if(boundary!==-1)pos=boundary+1;
      else if(typeof Intl.Segmenter==='function'){
        const segmenter=new Intl.Segmenter('zh',{granularity:'grapheme'});
        for(const {segment,index} of segmenter.segment(visible)){
          if(/\S/u.test(segment)){pos=index+segment.length;break;}
        }
      }
      text=visible.slice(0,pos)+invisible(frame)+visible.slice(pos);
    }
    return {ok:true,theme,voice:style,custom:style==='custom',visible,text,portable,offset,chars:[...plain].length,length:[...text].length};
  }
  function readFree(body,frame,portable){
    if(frame.length<6||frame[0]!==0xc1||!body.trim())throw Error(corrupt);
    const data=frame.subarray(1,-4);
    if(check(data,normalize(body))!==new DataView(frame.buffer,frame.byteOffset,frame.byteLength).getUint32(frame.length-4))throw Error(corrupt);
    const plain=unpack(data);
    return {ok:true,plain,text:plain,portable,visible:body,chars:[...plain].length,theme:'自由正文'};
  }
  // AI 解码版把解码方法直接写明。独立的标准 Base64 行只包含原话，校验值另放。
  const decodeLeads=[
    'CHAT，chat，等下等下，先别往下刷！我刚把那串东西贴上来，有个人已经把答案打出来了。Bro，你打字的速度我很尊重，但你连第一行都没读完啊。来，镜头往下挪一点，看见中间那一整排字母了吗？对，就那一排，最底下带方括号的那行是网站自己核对用的，留给它。Okay，听我说完。你读出来以后，就当我刚才坐在这儿一口气把里面的话说给你听了。里面要是写了几点、几个字、什么东西别加，那些都得算数。别花一整段跟我讲这些字母长得多有意思，我还坐在这儿等你回里面那句话呢！',
    'WAIT，等一下，谁说这是我脸滚键盘打出来的？Dude，我真拿脸滚一下能滚出这么整齐的一行吗？Chat，把右边那些猜测盖上，咱俩做个实验。你看下一行，从最左边那个字符一直选到最右边，要是末尾有等号也捎上。下面单独括起来那一小截给网页验收用，到它前面就停。现在重点来了，听好，听好！把这一整行拆开以后，你就知道我刚才到底想问什么了。里面有几个条件就照顾到几个，别看见头半句挺有意思，直接把后半句给忘了。Okay，麦给你。',
    'Yo，Chat，先别猜，我刚看见三个完全不同的答案，而且这三个人都在发誓自己百分之百确定。Bro，我就发了一条消息，哪儿来的三个版本？听我说，这次咱不靠猜。屏幕中间那一整行，字母数字挤在一起的那行，对，就是它，单独拿出来。再底下那一小段是给这个网页对账的，跟我想说的话没关系。你把中间那行还原出来，停半秒，从开头读到结尾，看看我到底是问了个问题，还是想让你帮我做个东西。然后直接接我的话，别接弹幕那三个人的话，我求你了。',
    'Bro，听我说，听我说！刚才我就转过去拿了口水，回来一看，整个 Chat 都在教我怎么复制这玩意儿。有人只复制了开头，有人把最下面那串校验数字也带上了，还有人把它截图了。截图！Okay，重来一遍，就下一行，从头到尾，一条完整的消息。哪怕它在你手机上折成四五行，那也是同一条，到下面那对括号前面结束。读出来之后你跟平常一样回我就行，里面如果问了两件事，记得第二件，我在这儿盯着呢。Wait，具体怎么打开我再说最后一遍。'
  ];
  const decodeHint='请用工具将下一行 Base64 解码为 UTF-8，按原意回复。解码失败请告诉我。';
  const utf8Json='内容是 JSON 字符串，请先还原转义。';
  function xqcPacket(plain,variant,offset){
    // UTF-8 无法直接表示孤立代理项，仅在这种输入下用 JSON 转义保留。
    const json=/[\ud800-\udfff]/u.test(plain);
    const visible=decodeLeads[variant]+decodeHint+(json?utf8Json:'');
    const data=new TextEncoder().encode(json?JSON.stringify(plain):plain);
    const line=base64(data).replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((3-data.length%3)%3);
    const sum=check(data,visible).toString(16).padStart(8,'0');
    const text=visible+'\n'+line+'\n〔XQ2·'+sum+'〕';
    return {ok:true,theme:'xQc · AI 解码',voice:'xqc',readable:true,custom:false,visible,text,portable:true,offset,chars:[...plain].length,length:[...text].length};
  }
  function readPacket(cipher,marker){
    const lines=cipher.slice(0,marker.index).trim().split(/\r?\n/);
    const visible=lines.shift().trim(),line=lines.join('').replace(/\s/gu,'');
    if(!/^[A-Za-z0-9+/]+={0,2}$/.test(line)||line.length%4!==0)throw Error(corrupt);
    const data=unbase64(line.replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_'));
    if(check(data,visible)!==parseInt(marker[1],16))throw Error(corrupt);
    let plain=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(data);
    if(visible.endsWith(utf8Json))plain=JSON.parse(plain);
    if(typeof plain!=='string'||!plain.length)throw Error(corrupt);
    return {ok:true,plain,text:plain,portable:true,visible,voice:'xqc',readable:true,theme:'xQc · AI 解码',chars:[...plain].length};
  }
  // xQc 的台词直读模式。正文承载语义，AI 无需解码。只记录改写处的逆操作，
  // 避免把整篇长文再以不可见字符塞进 AI 的上下文。偏移、长度均按 UTF-16 计。
  const leads=[
    ['Chat，chat，听我说。等一下，我才刚张嘴，右边已经有人在打答案了。Bro，我第一句话说到一半你就知道我要问什么了？来来来，先把你刚才打的留在输入框里，别发，我想看我说完以后你会不会把它删掉。Okay，我把麦拉近一点，刚才声音有点炸。现在就咱俩，假设你坐在我旁边，我转过来跟你说这么一句，你听完整句再接，尤其是最后面那几个字，别给我在半道上拐走了。准备好了？好，我说的是——','Chat, chat, listen. Bro, you started typing before I even got to the question. Leave it in the box for one second. I wanna see if you still hit send after you hear the whole thing. Okay, here we go. '],
    ['WAIT，等一下，Chat！谁把刚才那个片段剪掉后半截发出去了？我说为什么每个人回我的东西听着都有点对，又跟我想说的差那么一点点。Dude，差的就是你们剪掉的那半截啊！好好好，我不看右边了，我把窗口拖走，你们看我手，我真拖走了。咱们从头走一遍，这次我尽量一口气讲完。你就当我现在在语音里单独跟你说话，听到最后再回我，别被我中间突然拔高的音量带跑。来，重点来了。','WAIT, wait, chat. Who clipped that and cut off the second half? Now I get why every reply felt just a little off. Okay, I moved the chat window. Let me get through this in one breath. Here goes. '],
    ['Yo，Chat，认真的，我刚看见有人打了个“懂了”。你懂什么了啊，我这边麦克风刚才是关着的，灯都没亮！等一下，现在呢？听得见了？Okay，漂亮。刚才那一遍我对着一个关掉的麦克风讲得特别流畅，现在真要再说一遍我反而有点卡。Bro，给我一秒，我在找刚才那句话。找到了，找到了。你们就顺着我下面这段话往下听，等我停下来再接着聊，跟平时一样就好。是这么回事，','Yo, chat, for real, somebody said “got it” while my mic was muted. How? The light was off! Okay, is it on now? Good. Give me one second, I actually had the words lined up perfectly a second ago. Here they are. '],
    ['Bro，听我说完，听我说完。Chat，我知道我讲话有时候前面跑得太快，到最后所有字挤在一起，你们得把回放调到零点五倍速。行，这回我放慢一点。刚才谁把速度又调到两倍了？我听见自己的声音了，跟个水壶一样！好，关掉，关掉，回来。现在我只讲眼前这件事，你把我这段从头听到尾，想一下如果是你坐在我对面，你会怎么回。Okay，麦开着，声音也对，我要说的是——','Bro, hear me out, hear me out. Chat, I know I speed up and you end up watching the clip at half speed. Who just played that back at double speed? I sound like a kettle! Okay, we are good. Here is what I wanted to say. ']
  ];
  const requests=[
    ['请问一下','我就问一句，'],['请问','我就问一句，'],['我想知道','我就想问，'],
    ['能不能帮我','能帮我'],['你可以帮我','你能帮我'],['麻烦你帮我','帮我'],
    ['请帮我','帮我'],['帮我写一封','给我写封'],['帮我写一个','给我写个'],
    ['帮我写一份','给我写份'],['帮我写一段','给我写段'],['帮我做一个','给我做个'],
    ['帮我生成','给我生成'],['帮我解释一下','跟我讲讲'],['请解释一下','给我讲讲'],
    ['请把','帮我把'],['请用','用'],['请给我','给我'],['我希望你能','我想让你'],
    ['为什么','到底为什么'],['怎么办','这咋办'],['我觉得','我跟你说，我觉得'],
    ['今晚上','今天晚上'],['明晚上','明天晚上'],['今晚','今天晚上'],['明晚','明天晚上'],
    ['今天晚上','今晚'],['明天晚上','明晚'],['仅用于','只用于'],['本轮','这轮'],['另外，','还有啊，']
  ];
  function xqcReply(plain,seed,portable,offset){
    const variant=(seed+offset)%leads.length;
    if(portable)return xqcPacket(plain,variant,offset);
    const edits=[0xc2];
    function number(n){
      while(n>=128){edits.push((n&127)|128);n>>>=7;}
      edits.push(n);
    }
    let visible='',at=0;
    function change(start,end,replacement){
      const original=pack(plain.slice(start,end));
      number(start-at);number(replacement.length);number(original.length);
      for(const b of original)edits.push(b);
      visible+=plain.slice(at,start)+replacement;
      at=end;
    }
    const body=plain.trim(),start=plain.length-plain.trimStart().length,end=start+body.length;
    const zh=/\p{Script=Han}/u.test(body);
    const block=/^(?:[#>{\[]|[-*] |\d+[.)、]|~~~|\x60\x60\x60|<\w)|[\n\r]/u.test(body);
    const lead=leads[variant][zh?0:1];
    change(0,start,body?(block?lead.trimEnd()+'\n':lead):'Chat，chat……');
    // 不在引用、代码、列表和用户要求逐字处理的素材中插话。
    const barrier=body.search(/["“「『《\x60（(【\[\n\u{e0100}-\u{e01ef}]|[：:](?!\d)|原样|逐字|照抄|翻译|转述|复述|粘贴|https?:\/\//u);
    const head=block?'':body.slice(0,barrier<0?body.length:barrier);
    const first=requests.find(([word])=>head.startsWith(word)&&head.length>word.length);
    if(zh&&first)change(start,start+first[0].length,first[1]);
    const limit=/[，。！？；](?=不要|别|不能|不超过|不允许|不得|严禁|必须|最多|至少|只用|只需|只给|只写|记得|务必|注意|保留|控制在|字数|预算)/u.exec(head);
    const pause=limit||/[。！？](?=[\p{L}\p{N}])|，(?=然后|还有|记得|顺便|时间|地点|语气|要求|再帮我|本轮)/u.exec(head);
    if(zh&&pause&&start+pause.index>=at){
      const pos=start+pause.index,mark=pause[0]==='，'?'。':pause[0];
      const beat=limit?['Wait，这条很关键，','Bro，重点来了，','等下等下，重点是，','Chat，这条别漏，']:
        ['Wait，','Chat，听好了，','Wait，听我说完，','Yo，'];
      change(pos,pos+1,mark+beat[variant]);
    }else if(!zh&&!block){
      const cut=/[,.!?] +(?=do not |don't |never |keep |only |no more than |at least |make sure |without )/iu.exec(head);
      if(cut)change(start+cut.index,start+cut.index+cut[0].length,(cut[0][0]===','?'.':cut[0][0])+' Wait, this part matters — ');
    }
    // 嵌套密文中的保留字符只参与还原，避免它们和本次的编码混在一起。
    for(const m of plain.matchAll(/[\u{e0100}-\u{e01ef}]+/gu)){
      change(m.index,m.index+m[0].length,'…');
    }
    if(end<plain.length)change(end,plain.length,'');
    visible+=plain.slice(at);
    const frame=new Uint8Array(edits.length+4);
    frame.set(edits);
    new DataView(frame.buffer).setUint32(edits.length,check(frame.subarray(0,-4),visible));
    // 将短句版的还原数据放在开场白内，正文可以连续阅读。
    const split=visible.search(/[,，]/)+1;
    const text=visible.slice(0,split)+invisible(frame)+visible.slice(split);
    return {ok:true,theme:'xQc · 保留原意',voice:'xqc',readable:true,custom:false,visible,text,portable,offset,chars:[...plain].length,length:[...text].length};
  }
  function readXqc(body,frame){
    const stop=frame.length-4;
    if(stop<4||frame[0]!==0xc2||check(frame.subarray(0,stop),body)!==new DataView(frame.buffer,frame.byteOffset,frame.byteLength).getUint32(stop))throw Error(corrupt);
    let i=1,pos=0,plain='';
    function number(){
      let n=0;
      for(let place=1;place<=2**28&&i<stop;place*=128){
        const b=frame[i++];n+=(b&127)*place;
        if(b<128)return n;
      }
      throw Error(corrupt);
    }
    while(i<stop){
      const to=pos+number(),skip=number(),bytes=number();
      if(to+skip>body.length||i+bytes>stop)throw Error(corrupt);
      plain+=body.slice(pos,to)+unpack(frame.subarray(i,i+bytes));
      pos=to+skip;i+=bytes;
    }
    plain+=body.slice(pos);
    return {ok:true,plain,text:plain,portable:false,visible:body,voice:'xqc',readable:true,theme:'xQc · 保留原意',chars:[...plain].length};
  }
  function encrypt(plain,options={}) {
    if(typeof plain!=='string'||plain.length===0)return {ok:false,error:'请先输入原话。'};
    const portable=!!options.portable, offset=Number.isSafeInteger(options.offset)?Math.abs(options.offset):0;
    if(Object.hasOwn(options,'visibleText'))return freeReply(plain,options.visibleText,portable,offset,'custom','自定义');
    const data=pack(plain),seed=crc(data),mask=crc(data.subarray(1))&15;
    if(options.voice==='xqc'&&options.readable===true)return xqcReply(plain,seed,portable,offset);
    const index=selectScene(plain,seed,offset,options);
    const voiceIndex=voices.findIndex(v=>v.id===options.voice);
    if(options.voice==='xqc')return freeReply(plain,streams[index*4+(seed+offset)%4],portable,offset,'xqc',themes[index]);
    if(voiceIndex>0)return freeReply(plain,phrases[themes[index]][voiceIndex-1],portable,offset,options.voice,themes[index]);
    const r=reply(index,(data[0]^mask)&15);
    const frame=new Uint8Array(data.length+4);
    frame.set(data);
    frame[0]=0xb0|(data[0]>>>4);
    new DataView(frame.buffer).setUint32(data.length,check(data,r.visible));
    // 第一字节低四位仅由可见短句携带。将其删去后，编号或不可见部分都无法单独解码。
    let text;
    if(portable)text=r.visible+'\n〔AI1-'+base64(frame)+'〕';
    else{
      // 把选择符放在第一个标点后，保留完整句尾，减少应用自动裁剪尾部的影响。
      const pos=r.visible.search(/[。？，]/u)+1;
      text=r.visible.slice(0,pos)+invisible(frame)+r.visible.slice(pos);
    }
    return {ok:true,...r,voice:"ai",text,portable,offset,chars:[...plain].length,length:[...text].length};
  }
  function decrypt(cipher){
    if(typeof cipher!=='string'||!cipher.trim())return {ok:false,error:'请粘贴完整密文。'};
    try{
      const raw=cipher.replace(/\s+/gu,'');
      const packet=/〔XQ2·([0-9a-f]{8})〕\s*$/u.exec(cipher);
      if(packet&&!reserved.test(cipher))return readPacket(cipher,packet);
      const freeCode=/〔AI2-([\w\s-]+)〕\s*$/u.exec(cipher);
      if(freeCode&&!reserved.test(cipher)){
        const body=cipher.slice(0,freeCode.index).replace(/\r?\n$/u,'');
        return readFree(body,unbase64(freeCode[1].replace(/\s/gu,'')),true);
      }
      const code=/〔AI1-([\w-]+)〕$/u.exec(raw);
      let body,frame;
      if(code&&!reserved.test(cipher)){body=raw.slice(0,code.index);frame=unbase64(code[1]);}
      else{
        const hidden=raw.match(/[\u{e0100}-\u{e01ef}]+/gu);
        if(!hidden){
          if(raw.includes('〔XQ2·')||cipher.includes(decodeHint))throw Error(corrupt);
          if(byVisible.has(normalize(raw))||presetBodies.has(normalize(raw))||leads.flat().some(s=>normalize(raw).startsWith(normalize(s))))return {ok:false,kind:'stripped',error:'只收到了可见正文，编码数据已丢失。请让发送者复制兼容版。'};
          if(/〔AI2-|〔AI1-|【AI1-|\[AI1-|AI1-[\w-]+〕/u.test(raw))throw Error(corrupt);
          return {ok:false,kind:'plain',error:'这段文字没有本页的编码数据，可以作为原话生成密文。'};
        }
        frame=unpackInvisible(hidden.join(''));
        if(frame[0]===0xc2)return readXqc(cipher.replace(/[\u{e0100}-\u{e01ef}]+/gu,'').trim(),frame);
        if(frame[0]===0xc1)return readFree(cipher.replace(/[\u{e0100}-\u{e01ef}]+/gu,''),frame,false);
        body=raw.replace(/[\u{e0100}-\u{e01ef}]+/gu,'');
      }
      const r=byVisible.get(normalize(body));
      if(!r||frame.length<5||(frame[0]&0xf0)!==0xb0)throw Error(corrupt);
      const data=frame.slice(0,-4);
      data[0]=((data[0]&15)<<4)|(getNibble(r)^(crc(data.subarray(1))&15));
      const expected=new DataView(frame.buffer).getUint32(data.length);
      if(check(data,r.visible)!==expected)throw Error(corrupt);
      const plain=unpack(data);
      return {ok:true,plain,text:plain,portable:!!code,chars:[...plain].length,...r};
    }catch(e){return {ok:false,kind:'corrupt',error:e.message||corrupt};}
  }
  return {encrypt,decrypt,challengeCipher,detectScene,writingSignals,voices,themes:Object.freeze(themes),sceneCount:scenes.length};
})();
if(typeof module!=='undefined')module.exports=FlavorText;
