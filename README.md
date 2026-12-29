# 绝对魂银 The End 1.0 非官方资料站

[地区地图](https://ivylyx.github.io/absolute-soulsilver-wiki/) · [1.0 实况地图](https://ivylyx.github.io/absolute-soulsilver-wiki/#original) · [图鉴](https://ivylyx.github.io/absolute-soulsilver-wiki/#dex) · [资料来源](https://ivylyx.github.io/absolute-soulsilver-wiki/#sources)

本项目是中文玩家资料索引。地图、图鉴、招式、道具与流程提示可相互跳转，按 `/` 可搜索全站。进度、明暗主题和地图偏好只存于当前浏览器。

## 来源与用途

- 作者 fevwind 的 1.0 文件夹原表用于核对改版数据，另列[作者的公开帖](https://tieba.baidu.com/p/4171429632)和[君祭的转载](https://www.pmxsd.com/thread-448370-1-1.html)。原版对照数据来自 [PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) 和 [@pkmn/dex](https://github.com/pkmn/ps)。未对照 1.0 实机的第四世代学习表与进化资料仅供参考。
- 游戏原图取自[刨根问底的70君的 The End 1.0 实况](https://www.bilibili.com/video/BV11b41187DT/)，四幅飞翔画面分别附分集和时间点。地点实景附原文、作者及图片链接，见 [data/scenes.js](data/scenes.js)。
- 分布和事件由[绝对魂银吧](https://tieba.baidu.com/p/5216688388)、群内记录、图文攻略和公开视频交叉整理，尚未覆盖全部可能性。群文件不提供外部下载，站内列出文件名及日期。部分网页需登录或验证。
- 宝可梦像素图见 [PokéAPI sprites](https://github.com/PokeAPI/sprites)，界面图标见 [Lucide 许可](assets/LUCIDE-LICENSE.txt)。宝可梦相关形象与原作资料归相应权利人所有。本站不提供游戏本体。
- 参考[水银百科的地点查询](https://sum-light.github.io/azoth-wiki/locations/atlas/)。绘制地图只示意地理位置，飞翔画面的红框与人物代表实况当时的状态。

## 维护

静态站点，可直接打开 `index.html` 或在项目目录运行 `python3 -m http.server 8000` 预览。GitHub Pages 从 `main` 分支根目录部署。网站没有服务端，也无需构建。

地点与相邻关系在 `data/places.js`，道路折线在 `data/paths.js`，飞翔界面的坐标在 `data/frames.js`。调整地点顺序时需同步调整飞翔坐标与地点链接。分布、道具和事件在 `data/events.js`，用全国编号和地名关联。新增资料请写明原文 URL、适用版本、日期或分集。有修订或署名问题可[提交反馈](https://github.com/ivylyx/absolute-soulsilver-wiki/issues/new)。
