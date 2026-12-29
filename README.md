# 绝对魂银 The End 1.0 非官方资料站

[分布地图](https://ivylyx.github.io/absolute-soulsilver-wiki/) · [高清像素地图](https://ivylyx.github.io/absolute-soulsilver-wiki/#original) · [改版图鉴](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex) · [关键对战](https://ivylyx.github.io/absolute-soulsilver-wiki/#battles) · [资料来源](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources)

## 查询方式

- 地图可按地点查宝可梦，输入宝可梦名字也能反查地点。图标代表该地的一种宝可梦，放大可查看更多图标。点开地点，按获取条件查看记录。已收录 67 个地点的 307 种宝可梦，包含定点、赠送及交换。没有可靠依据的遭遇概率不作推测。
- 改版图鉴默认展示 127 种有种族值变化的宝可梦。特性与属性按第四世代的普通特性和默认形态对照，统一特性译名并忽略排列次序。点击「全部图鉴」浏览 493 种宝可梦。
- 关键对战列出 25 场已确认的出场记录、对手招式与应对建议。城都八馆可逐只跳转到出场视频。已观察到的出场顺序和招式不代表所有战况。
- 按 `/` 搜索全站。流程、招式、道具和资料来源收进「更多」。进度、明暗模式和地图偏好保存在本地浏览器。

## 来源与用途

- 改版数据优先采用 fevwind 在 The End 1.0 文件夹的作者原表。另列[作者公开帖](https://tieba.baidu.com/p/4171429632)和[君祭转载](https://www.pmxsd.com/thread-448370-1-1.html)。原版数据来自 [PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) 和 [@pkmn/dex 0.11.3](https://www.npmjs.com/package/@pkmn/dex/v/0.11.3)。原版升级学习表与进化资料仅供参考。
- 城都道馆两套实况的成员与等级相符。[刨根问底的70君](https://www.bilibili.com/video/BV11b41187DT/)明确标注 1.0，[摸鱼咕咕怪](https://www.bilibili.com/video/BV1fr4y1q7ym/)标注 The End。其他对战由沁竹成书的实况与玩家图文补充，分集、时间点和原文见 [data/battles.js](data/battles.js)。应对建议由本站整理。
- 分布来源包括[绝对魂银吧分布帖](https://tieba.baidu.com/p/5216688388)、[定点帖](https://tieba.baidu.com/p/5205994536)、群内记录与公开攻略。群文件无公开下载链接，站内注明文件名、位置和日期。部分网页需登录或验证。
- [游戏地图拼图](https://github.com/stef-timmermans/poke-router-hgss/blob/main/src/images/jhoto-kanto-map.png)按 70 君 1.0 飞翔画面对位，精灵球和宝可梦标记由本站叠加。原始实况截图和视频时间点保留供对照。绘制地图只示意地理位置。站点查询功能参考[水银百科](https://sum-light.github.io/azoth-wiki/locations/atlas/)。
- 城都十城全景取自 Poképédia，关都十城提供原站跳转。详见[逐图原页面及上传者](data/towns.js)、[版权说明](https://www.pokepedia.fr/Pok%C3%A9p%C3%A9dia:Copyrights)与[百科默认许可](https://creativecommons.org/licenses/by-nc-sa/3.0/)。原版地形供参照，改版事件以 1.0 实况为准。
- 宝可梦像素图来自 [PokéAPI sprites](https://github.com/PokeAPI/sprites)，训练家形象来自 [Pokémon Showdown](https://play.pokemonshowdown.com/sprites/trainers/)，界面图标见 [Lucide 许可](assets/LUCIDE-LICENSE.txt)。游戏相关形象与原作资料归相应权利人所有。本站不提供游戏本体。

## 维护

静态站点，可直接打开 `index.html` 或在项目目录运行 `python3 -m http.server 8000` 预览。GitHub Pages 从 `main` 分支根目录部署，无需构建。

地点及相邻关系在 `data/places.js`，道路折线在 `data/paths.js`，飞翔坐标在 `data/frames.js`。分布、道具和事件在 `data/events.js`，通过全国编号和地名关联。`data/dex.js` 与 `data/gen4.js` 分别记录改版和原版。调整地点、对战顺序时应保留已发布的详情链接。若发现错误或需要补充署名，可[提交反馈](https://github.com/ivylyx/absolute-soulsilver-wiki/issues/new)。
