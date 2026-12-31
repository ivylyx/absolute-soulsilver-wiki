# 绝对魂银 The End 1.0 非官方资料站

[站长的话 · 我为什么做这个网站](https://soulsilver-wiki.netlify.app/about/)

**[在线速查](https://soulsilver-wiki.netlify.app/fast/)**　[备用速查](https://soulsilver-wiki.pages.dev/fast/)　[精灵分布](https://soulsilver-wiki.netlify.app/fast/atlas/)　[改版图鉴](https://soulsilver-wiki.netlify.app/fast/dex/)

**互动版**　[Cloudflare](https://soulsilver-wiki.pages.dev/) · [Netlify](https://soulsilver-wiki.netlify.app/) · [GitHub Pages](https://ivylyx.github.io/absolute-soulsilver-wiki/)

互动版加载时，首页可直接进入在线速查。速查页正文由相同版本的数据预先生成，不依赖外部脚本或图片。阶段、对手和地点可以逐页打开。Cloudflare 和 Netlify 直接在首页响应中提供互动版样式、程序及资料，加载图片前即可操作。页脚的「切换线路」可打开另一站的对应页面。地图、图鉴和阶段备战的详情链接会保留，各站点的队伍和进度分别保存在当前浏览器。

[阶段备战](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/1) · [分布地图](https://ivylyx.github.io/absolute-soulsilver-wiki/#atlas) · [高清像素地图](https://ivylyx.github.io/absolute-soulsilver-wiki/#original) · [改版图鉴](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex) · [关键对战](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles) · [训练家配置](https://ivylyx.github.io/absolute-soulsilver-wiki/#trainers) · [数据核对](https://ivylyx.github.io/absolute-soulsilver-wiki/#checks) · [资料来源](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources)

## 独立速查页与搜索

[耿鬼进化与获取](https://soulsilver-wiki.netlify.app/fast/pokemon-94/) · [鲶鱼王配招](https://soulsilver-wiki.netlify.app/fast/pokemon-340/) · [地震 TM26](https://soulsilver-wiki.netlify.app/fast/move-89/) · [异色问答](https://soulsilver-wiki.netlify.app/fast/quiz/) · [种族值变动](https://soulsilver-wiki.netlify.app/fast/changes/) · [关键对战](https://soulsilver-wiki.netlify.app/fast/battles/) · [道具](https://soulsilver-wiki.netlify.app/fast/items/)

第 32 版为 493 种宝可梦、467 个招式、303 个道具条目和 50 场关键战斗生成独立页面。精灵、招式、地图和道具沿用互动版编号体系，道具网址使用站内永久编号。技能机并入对应招式，同名的道具和招式分开查。速查页可以直接分享，点「互动版」会打开对应的工具。

## 地图、对战与长期探索

[攻略地图](https://soulsilver-wiki.netlify.app/#atlas) · [招式](https://soulsilver-wiki.netlify.app/#skills) · [改版特色](https://soulsilver-wiki.netlify.app/#spotlight) · [收集与追踪](https://soulsilver-wiki.netlify.app/#collection)

- 攻略地图随当前阶段定位。可点选剧情节点、查询本段回访与沿途收获。剧情节点之间可能有绕行，地图开放时间仍按本站路线推定。Wiki 地图可查看关联的地图编号和脚本入口。
- 50 场关键对战按原始队位标出重点威胁。录入队伍后可对照伤害、速度、反击、共同弱点和补员路线。单次对位不预测 AI 的行动，也不模拟连续换人或双打集火。
- 全站搜索在攻略模式优先显示本段内容，精确查询可以直达后续条目。Wiki 保留完整结果。专题收录 12 只宝可梦的实战分析，作者公开说明按原资料另列。
- 追踪目标保存在当前浏览器。普通图鉴、38 组定点异色、50 场强敌和阶段通过分别记账。地点补漏按可核实的常规直接来源列出，不能把不同地点的缺口相加当成缺少的种类总数。
- [招式在线速查](https://soulsilver-wiki.netlify.app/fast/skills/) 和 [专题在线速查](https://soulsilver-wiki.netlify.app/fast/spotlight/) 可在慢速网络上直接阅读。

### 学习与价格数据

`scripts/lessons.py` 从版本校验通过的本地文件读取 198 组遗传表（`a/2/2/9`）、默认形态的常规教学标记（`fielddata/wazaoshie/waza_oshie.bin` 和 overlay 1）、道具基价（`a/0/1/7`）和 38 条机器兑换或购买分支（`a/0/1/2`）。常规教学标记不能证明某个特殊 NPC 一定接收该精灵。脚本商人按对应扣款分支标注，基价只作柜台参考。

满金游戏厅的睡觉和喷射火焰检查 4,000 代币，扣除指令分别为 6,000、10,000。冰冻光束两处均为 4,000。原文件检查和实机结果分开标注。`scripts/audit_rom.py` 会重新读取以上表格并核对网站数据，发布包不包含游戏文件。

## 攻略与 Wiki

[冒险首页](https://soulsilver-wiki.netlify.app/#home) · [阿笔战前](https://soulsilver-wiki.netlify.app/#stages/6) · [耿鬼](https://soulsilver-wiki.netlify.app/#dex/pokemon/94)

- 在顶部设置当前进度。浏览其他阶段只会预览，点击「设为当前」会切换进度。标记当前段通过后进度前移，撤销刚通过的一段可以退回。旧用户首次使用时沿用上次浏览的阶段作为起点。
- 攻略按进度显示下一战、能获取和培养的伙伴、重要道具和回访。战前可以直接核对对方的阵容和自己队伍的对位。Wiki 默认按完整图鉴、地图与对战资料查找。精灵详情内也可切换视图。
- 获取、进化和限选使用同一组数据。常规首获按不限练级的进化路线排除重复，特殊定点和问答单列。培养建议另外按本段主战最高等级作参考，列出进化前可保留的招式、升级招式和已开放的机器。等级仅供规划。部分遗传与教学路线单列，未覆盖全部组合。
- 等级、特性、进化、技能机和对手配置优先查 The End 1.0 原文件。通关顺序结合剧情与实况推定。过渡、终端、轮椅及配招属于本站分析，作者资料另列。构建在线速查时逐段检查 493 种精灵的可得判定和推荐招式来源。

## 道路开放时间

[按攻略阶段安排行程](https://soulsilver-wiki.netlify.app/#roads/guide) · [按路号查 Wiki](https://soulsilver-wiki.netlify.app/#roads/wiki) · [在线速查](https://soulsilver-wiki.netlify.app/fast/roads/)

收录 47 条编号道路。每条路分别记录入口、各遇敌方式、回访和剧情限制。阶段以本站的通关路线为准，关都道馆顺序可变。攻略安排不能证明其他路线一定走不通。攻略中的回访不重复计入常规新增。

[核对程序](scripts/road_access.py) 使用与 [1.0 数据审计](scripts/audit_rom.py) 相同的版本校验。安装 Python 的 `ndspy` 后执行 `python3 scripts/road_access.py PATH.nds`，可在本机重查 [道路表](data/roads.js)。加 `--write` 可重建道路表。请自行使用合法持有的 [1.0 原文件](https://soulsilver-wiki.netlify.app/#sources/qq/4)。仓库不提供游戏文件。

- 程序从 ARM9 地图头读取矩阵、事件和脚本索引。用 `a/0/4/1`、`a/0/6/5` 检查室外相邻格，用 `a/0/3/2` 的出口编号定位另一侧实际坐标。每段展示一组连接样例。
- 对照 `a/0/1/2` 中的剧情变量、徽章与标志读写，检查重点路段的拦路物件和踩点。草地及岸边格数从入口边界算起，固定物件位置，不执行动态脚本。另对 22、45、46 号道路检查单向落差。地图连接与阶段归属分别核对，后者结合剧情人工判读。
- 例如 46 号道路南段经 29 号道路进入，北侧高地另走 45 号道路。44 号道路岸钓早于岛上草地。28 号道路的西侧关卡在大木博士发放攀岩时放行，高台连战仍按实况安排。

## 定点闪光

[定点闪光清单](https://soulsilver-wiki.netlify.app/#guide/shiny) · [在线速查](https://soulsilver-wiki.netlify.app/fast/shiny/) · [班吉拉的闪光获取路线](https://ivylyx.github.io/absolute-soulsilver-wiki/#guide/shiny/248)

按地图事件和 1.0 脚本的实际分支收录 38 种，含 6 种直接必闪、22 种指定首只可战精灵、10 种交换或托付。8 种交换或托付的个体值为固定 6V。烟墨问答单列。按「定点闪光」筛选阶段与分布地图，在图鉴搜索进化后的名称也能追溯到原始事件。闪光图取自 [PokéAPI 心金魂银异色图](https://github.com/PokeAPI/sprites/tree/98a4cf94388cbe17071e060640be8a217a1c7a93/sprites/pokemon/versions/generation-iv/heartgold-soulsilver/shiny)。

在 [事件数据](data/events.js) 中，`shiny` 只标记具体的异色分支。`map` 指地图编号，`offset` 是脚本成员内的十进制偏移，`level` 为等级（0 表示按交换对象），`trade` 指交换表行号，`iv` 按 HP、物攻、物防、特攻、特防、速度排列。指定队首由 `lead` 给出。野生战指令 589 的异色参数与个体参数分开处理，前者为 1 时，1.0 的 overlay 2 在 0x02246DAC 传入 32，ARM9 在 0x0206DA08 进入随机分支。[生成逻辑对照](https://github.com/pret/pokeheartgold/blob/master/src/pokemon.c#L218) · [交换字段对照](https://github.com/pret/pokeheartgold/blob/master/src/npc_trade.c#L207-L212)

## 在阶段页查看对手

进入[阶段备战](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/27)，在「阵容」里直接查看每只对手的等级、属性、特性、携带道具、四个招式槽和六项能力。点名字或「数据」就地展开种族值、性格、招式参数和效果，亦可「全部展开」。队位、形态、等级、道具和招式按 1.0 游戏文件列出。面板和性格为推算值，无法直接确认的特性另作标注。

[首轮联盟](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/9/vs/19)可按对手切换，队伍对比、伤害计算和战术建议跟随所选场次。[舞场连战](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/6/vs/16)按战次列出，[基地双打](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/15)按训练家分组。手机端用顶部固定栏切换阵容、对策、可得精灵、道具与技能机。

## 提建议和纠错

从阶段页「提建议」、顶部「更多」或页脚打开[建议与纠错](https://ivylyx.github.io/absolute-soulsilver-wiki/#feedback)。可选填公开的原始出处，取消勾选即可省略当前页面。草稿仅在当前页面内存中暂存，刷新后清空。可以复制内容，也可以前往 GitHub 登录，核对后公开提交。请勿填写个人信息或分享私人群文件。[查看已有建议和回复](https://github.com/ivylyx/absolute-soulsilver-wiki/issues?q=is%3Aissue)。

## 用自己的队伍备战

从顶部「更多」打开这三项工具。队伍和收集记录保存在当前浏览器，切换设备或清除网站数据后不会自动恢复。

- [我的队伍](https://ivylyx.github.io/absolute-soulsilver-wiki/#team) 可从图鉴添加最多六只，填写等级、特性、道具、配招和能力值。选择 50 场关键战之一，比较双方速度和伤害，找出共同弱点、首发人选和需要保留的队员。补员及技能机建议结合阶段和本版可学习范围。试试[对阵小茜](https://ivylyx.github.io/absolute-soulsilver-wiki/#team/vs/6)。
- [伤害计算](https://ivylyx.github.io/absolute-soulsilver-wiki/#calc/vs/0/0) 可从关键战或训练家配置带入对手，切换攻守，调整天气、能力等级和当前 HP。结果以命中为前提，试算不会覆盖已保存的队伍。无法可靠计算的招式另作提示。工具不模拟 AI、换人或整场战斗。
- [收集成就](https://ivylyx.github.io/absolute-soulsilver-wiki/#collection) 可查 493 种宝可梦、292 项道具和 100 台学习器的缺口，并单独查看传说和幻之宝可梦。24 台学习器的获取阶段仍待核实。导入探索清单时先确认实际所得，互斥选项分别记录。15 项成就由本站设定。

### 数据与估算的边界

优先采用 [The End 1.0 原文件](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources/qq/4) 中的种族值、招式、属性相克和训练家配置。相克表中，幽灵和恶攻击钢均为 1 倍，钢攻击格斗、毒攻击水均为 1.3 倍。训练家性格和特性槽按建队规则推算，首发、补强等建议由本站分析。可在[资料来源](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources)查看依据。

数值表见 [data/mechanics.js](data/mechanics.js)，737 支队伍的 2,722 个队位见 [data/foes.js](data/foes.js)。伤害计算在浏览器内完成，使用适配本版的 [Smogon 第四世代计算逻辑](https://github.com/smogon/damage-calc/blob/master/calc/src/mechanics/gen4.ts)（@smogon/calc 0.12.0，[MIT 许可](vendor/LICENSE-smogon.txt)）。部分道具、特性和特殊招式仍按第四世代规则估算。

### 逐只查看对手的能力、招式和道具

在[关键对战](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles)点精灵名或「数据」，也可以「全部展开」。卡片对照该形态的六项种族值与本场推算面板，说明特性、道具及四个招式槽。点攻击招式旁的「试算」会让该对手使用这一招，自己的队员作为守方。没有保存队伍时会使用示例队员。

50 场对战涉及 190 种招式、36 种携带物和 56 种特性。数值优先取自 The End 1.0。效果说明按招式或携带效果号与公开程序整理，详见[计算与效果依据](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles/evidence/1)。基础概率未计天恩等修正，特殊效果仍需实测。

## 探索和备战

- [探索清单与回访](https://ivylyx.github.io/absolute-soulsilver-wiki/#explore) 覆盖地图上的 95 个地点。标记到过或完成一项后，推进阶段即可查看本次新开放的项目。也可以单独收藏要回访的事件。每个地点的同种野外宝可梦合并计数，互斥奖励和烟墨问答只计一次，点开可记下自己的选择。完整探索包括进度待核的线索。
- [过渡](https://soulsilver-wiki.netlify.app/#dex/builds/mid)看入队成本与第一招的等级，[终端](https://soulsilver-wiki.netlify.app/#dex/builds/end)看联盟、关都和强敌战的实际用途。[两者兼顾](https://soulsilver-wiki.netlify.app/#dex/builds/both)包括伦琴猫。定位与对局步骤为本站分析。未入选的形态也列出按学习表筛选的培养取舍。
- 50 场关键战在阶段页和对战详情共用建议。点开推荐队员的对位可比较整队的受伤、反击和速度，再把同一组参数带进计算器。对位假设我方与本场最高等级持平、个体 15、努力 0、无道具、性格无修正。入场天气只计这一对，未模拟换人、强化过程或双打集火。公式及推算来源见站内计算器。
- [通关轮椅](https://soulsilver-wiki.netlify.app/#dex/builds/easy) 包括[飘浮耿鬼](https://soulsilver-wiki.netlify.app/#dex/pokemon/94)、纯朴沼王、龙舞鲶鱼王、日照熔岩蜗牛和叶绿素巨蔓藤。叶伊布列在「灵活补位」，也可在[晴天队](https://soulsilver-wiki.netlify.app/#dex/builds/sun)里查到。分类、过渡招式与对战建议均为本站分析。
- [鲶鱼王](https://soulsilver-wiki.netlify.app/#dex/pokemon/340) 的龙之舞以泥泥鳅遗传记录为准。核对了 a/2/2/9、蛋组与暴鲤龙的升级表，遗传机制参考 [pret](https://github.com/pret/pokeheartgold/blob/master/src/get_egg.c#L358-L425)。定点教学另按脚本的物种判定及材料核实，只列已核实的组合。
- [改版特色与培养推荐](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex/builds) 收录 58 只精选和全 493 只的培养卡。可按阶段、前期、特性、低成本等筛选。以[哈克龙](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex/pokemon/148)为例，作者资料标注文档行号和公开链接，实际数值按 1.0 对照，配招和对手选择为本站判断。
- [强敌对策](https://ivylyx.github.io/absolute-soulsilver-wiki/#stages/1) 以 50 场配置与出场记录为基础，提供常规、限级、战斗中不用药、不用传说与幻兽、低成本五种单选玩法。限级采用本场对方最高等级，低成本方案省去技能机、进化道具和交换，仍需练级。出招和换人建议没有模拟伤害或 AI。
- [行前提醒](https://ivylyx.github.io/absolute-soulsilver-wiki/#alerts) 汇总 28 项互斥选择、错过风险、时段、队首条件与疑似异常。标注脚本成员、入口及十进制偏移，可从地点、精灵、道具或阶段进入。共用事件标记可能被其他剧情重置，实际影响需要存档测试。
- 清单、备战进度与偏好只存于当前浏览器。网站不读取或修改游戏存档。资料来源和视频链接指向原站。

## 查询方式

- 阶段备战按城都、关都及后续强敌分为 27 段，收录 82 条对策建议。可得精灵默认显示本段新增。常规来源含野外、非限选赠送、普通交换和化石复活。按图鉴编号排除所有此前阶段常规能直接取得或进化得到的种类，不限等级。换地点、时段或方式的记录在「本段全部途径」中查看。
- 特殊获取单列定点、固定闪光与 7 组限选（含烟墨 189 选 1），不影响常规首获或其进化形态。获取时点分流程记录与路线推定。进度待核不计入任何阶段。互动页与在线速查共用判定函数，构建时逐段对照上一段累计结果。
- 地图可按地点查分布，或按宝可梦反查地点。90 个地点收录 391 种可直接遇到或获得的宝可梦，包含赠送、交换和定点等。百分比为对应遇敌条件下的基础槽位权重，不代表每走一步的遇敌率。
- 图鉴对照第四世代默认形态。493 种里，219 种调整了种族值，260 种调整了特性，5 种调整了属性。分类有重叠，合计 353 种发生至少一项变化。
- [关键对战](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles) 列出 50 场对战、268 个队位。选择对手即可查看全队的等级、属性、特性、携带物和四个招式槽。双打按训练家分组，五位舞女按场次分组，组内按原始队位排列。空槽和重复招式照原文件保留。
- 打开[小赤的完整阵容](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles/battle/24)可查推算性格、个体值和面板速度。点击队位核对训练家记录，点击「试算」带入对应的宝可梦。训练家页另可查 737 支非空队伍，含剧情对手、同伴和可能未启用的配置。出现条件及先后顺序需结合脚本与实况。
- [烟墨异色问答](https://ivylyx.github.io/absolute-soulsilver-wiki/#guide/quiz)按 1.0 脚本提供 2,737 条答题路径，可反查 189 种异色宝可梦。问答后进入野生战，建议先存档并准备精灵球。
- 按 `/` 搜索全站。进度、明暗模式和地图偏好保存在本地浏览器。

## 实用入口

- [阿速战前分布](https://ivylyx.github.io/absolute-soulsilver-wiki/#atlas/before/1) 只列该阶段或此前有记录的直接获取途径。地图和图鉴共用本次浏览时选择的进度，随时可切回全部。选择「阶段备战 → 可得精灵 → 培养路线」查进化。
- [烟墨市的伊布](https://ivylyx.github.io/absolute-soulsilver-wiki/#atlas/place/6/133) 可从地图先搜精灵、再选地点。弹窗置顶获取条件，右上角复制链接会保留目标精灵。[查伊布的全部答题路径](https://ivylyx.github.io/absolute-soulsilver-wiki/#guide/quiz/133)。
- [改版图鉴](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex) 选「+ 对比」后再搜第二只，可同时查看两种宝可梦的默认形态。全站搜索支持 TM、HM、编号、常见道具旧称、特殊形态及训练家编号。输入「训练家 155」可直接找到对应队伍。
- 手机上可双指缩放地图，轻触密集点位后选择地点。详情顶部可跳到获取途径、招式等章节。使用左上角返回箭头可回到上一条记录。

## 来源与用途

- 优先使用 [fevwind 上传的 The End 1.0 游戏文件](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources/qq/4)。群文件无公开直链，站内列出文件名、日期、所在目录与 SHA-256，并链接[作者版本发布帖](https://tieba.baidu.com/p/5199329935)。用 [pret 的心金魂银工程](https://github.com/pret/pokeheartgold)核对数据结构和指令含义。游戏数据与早期文档冲突时，采用对应版本的游戏表或脚本，差异及疑似问题在核对页列出。
- 基础数值、进化、升级招式、学习器、训练家队伍和遭遇表直接读取。带有具体脚本编号的记录可按入口复查。通关路线参考实况，「路线推定」不保证所有存档均已解锁。对策由本站整理。分析脚本发现的异常尚待实机验证。
- 招式名称与版本背景另参考[作者公开帖](https://tieba.baidu.com/p/4171429632)和[君祭转载](https://www.pmxsd.com/thread-448370-1-1.html)。原版对照取自 [PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) 和 [@pkmn/dex 0.11.3](https://www.npmjs.com/package/@pkmn/dex/v/0.11.3)。
- 城都道馆两套实况的成员与等级相符。[刨根问底的70君](https://www.bilibili.com/video/BV11b41187DT/)明确标注 1.0，[摸鱼咕咕怪](https://www.bilibili.com/video/BV1fr4y1q7ym/)标注 The End。其他对战由沁竹成书的实况与玩家图文补充，分集、时间点和原文见 [data/battles.js](data/battles.js)。应对建议由本站整理。
- 分布补充线索包括[绝对魂银吧分布帖](https://tieba.baidu.com/p/5216688388)、[定点帖](https://tieba.baidu.com/p/5205994536)、群内记录与公开攻略。群文件无公开下载链接，站内注明文件名、位置和日期。部分网页需登录或验证。
- [游戏地图拼图](https://github.com/stef-timmermans/poke-router-hgss/blob/main/src/images/jhoto-kanto-map.png)按 70 君 1.0 飞翔画面对位，精灵球和宝可梦标记由本站叠加。原始实况截图和视频时间点保留供对照。绘制地图只示意地理位置。站点查询功能参考[水银百科](https://sum-light.github.io/azoth-wiki/locations/atlas/)。
- 城都十城全景取自 Poképédia，关都十城提供原站跳转。详见[逐图原页面及上传者](data/towns.js)、[版权说明](https://www.pokepedia.fr/Pok%C3%A9p%C3%A9dia:Copyrights)与[百科默认许可](https://creativecommons.org/licenses/by-nc-sa/3.0/)。原版地形供参照，改版事件以 1.0 实况为准。
- 道具、技能机和秘传机的图标取自 [The End 1.0 原文件](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources/qq/4) 的 `a/0/1/8`。按解压后 ARM9 的 `0xFF914 + 道具编号 × 8` 读取图形与调色板索引，[pret 的道具表](https://github.com/pret/pokeheartgold/blob/master/src/item.c#L131) 仅作格式参考。24 × 24 像素图标按编号每行 24 个排布，保留空号。定点教学、未明确编号的剧情物品和合集使用分类符号。
- 宝可梦像素图来自 [PokéAPI sprites](https://github.com/PokeAPI/sprites)，训练家形象来自 [Pokémon Showdown](https://play.pokemonshowdown.com/sprites/trainers/)，界面图标见 [Lucide 许可](assets/LUCIDE-LICENSE.txt)。游戏相关形象与原作资料归相应权利人所有。本站不提供游戏本体。

## 维护

在项目目录运行 `python3 -m http.server 8000` 预览。GitHub Pages 从 `main` 分支根目录部署，无需构建。

地点及相邻关系在 `data/places.js`，道路折线在 `data/paths.js`，飞翔坐标在 `data/frames.js`。野外表在 `data/encounters.js`，道具和事件在 `data/events.js`，通过全国编号和地名关联。阶段路线在 `data/stages.js`，训练家与地图引用在 `data/trainers.js`。`data/dex.js` 与 `data/gen4.js` 分别记录改版和原版。调整地点、对战顺序时应保留已发布的详情链接。若发现错误或需要补充署名，可[提交反馈](https://github.com/ivylyx/absolute-soulsilver-wiki/issues/new)。

## 更新在线站点

GitHub Pages 从 main 分支更新。另两个站点使用直接上传。构建需要 Python 3 和 Node.js 18 或更新版本，使用 npm ci 安装锁定版本的 esbuild。运行 `python3 scripts/build_web.py ../site-deploy`，目标须为源码目录以外的空目录或新目录。将生成目录完整发布到 Netlify 的 `soulsilver-wiki` 项目。构建会检查链接、规范网址、独立标题和描述、结构化数据与目录覆盖，生成 [XML 站点地图](https://soulsilver-wiki.netlify.app/sitemap.xml)、robots.txt 和公开的 IndexNow 验证文件。只提交主站的规范网址。验证文件仅供搜索平台核对公开网址的归属，不含账号凭据。

Cloudflare Pages 控制台使用 `python3 scripts/mirror.py ../site-deploy ../mirror.zip` 生成的压缩包。备用站保留互动版、阶段、地点和全部速查目录，新详情链接指向主站。发布后核对首页、地图、候选对手和页脚的线路链接，再检查 /fast/ 和 /fast/stage-9/#b19 在禁用脚本时是否可读。


## 网页 27 的原文件核对

[核对结果和差异](https://soulsilver-wiki.netlify.app/#checks) · [原文件版本与出处](https://soulsilver-wiki.netlify.app/#sources/qq/4) · [作者发布帖](https://tieba.baidu.com/p/5199329935)

1.0 的数值和脚本优先。阶段资源必须有游戏表或事件依据。地图脚本中的发放项、特殊商店的货表、教学和地面道具分开存储。同城同名不足以确定来源。阶段编号、剧情回访顺序和实战建议仍属于流程记录或本站判断。未定位到地图入口的记录留在待核区。

- 本次从同一版本重读 493 种宝可梦、12 个形态、467 个招式、246 条进化、100 台学习器、737 支队伍、1,530 行遭遇和 223 处地面物品。另逐分支核对烟墨问答的 2,737 条路径。
- 50 场关键对战的 268 个队位按训练家编号和原队位核对。六项训练按实际对手的努力值产出合计。性格、个体和伤害仍有推算成分。
- 定点教学核对招式检查、招式写入和教学调用。商店从地图入口追到共用脚本 2052 与 ARM9 的货表指针 0x10EF70。训练、图鉴、道具、阶段与在线速查共享同一批记录。
- 普通色精灵公开图有 7 张的用色与默认形态原文件调色板未完全匹配，已在资料来源列出。底图与视频截图继续标注原出处。
- 本地可以在 Python 3 和 Node.js 环境复核下列数值。工具先检查文件版本，再对照页面加载后的图鉴、学习表、进化、招式、相克、训练家、地面道具、商店、携带物与教学参数。脚本指令的静态检查只证明参数存在，不证明整个分支可达。问答路径与野外槽位的全量复核另行完成，不包含在这个命令里。

```sh
python3 -m pip install ndspy==4.2.0
python3 scripts/audit_rom.py /path/to/local-file.nds
```

仓库和线上构建不包含游戏文件。构建在线速查时另检查每条阶段资源的出处、技能机编号、教学招式和备战队位。
