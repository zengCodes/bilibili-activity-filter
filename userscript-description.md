<!--
图片存在本仓库 screenshots/ 目录，这里用的是 jsDelivr CDN 地址。
为什么不用 GitHub 原生地址：raw.githubusercontent.com 在国内经常解析不了，用户看不到图。
如果哪天 jsDelivr 也打不开，换成镜像即可（实测可用）：
https://ghfast.top/https://raw.githubusercontent.com/zengCodes/bilibili-activity-filter/main/screenshots/01-overview.png
换图后 jsDelivr 有缓存延迟，可以加 ?v=2 这类参数强制刷新。
-->

# 🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手

**打开B站活动中心列表页，页面顶部自动多出一排筛选按钮：170 多个投稿活动按分类、截止时间、奖励一键筛，还能按你的视频类型算匹配度、排前面。**

不用再一屏一屏往下翻，也不用点进十几个活动才发现「仅限游戏区」。

## 适用网站

只在B站活动中心列表页生效，不影响B站其他页面，关掉脚本随时恢复：

`https://www.bilibili.com/blackboard/era/reward-activity-list-page.html`

不碰你的账号，不会自动投稿，也不收集任何数据。

![装上之后页面顶部多出来的筛选工具栏](https://testingcf.jsdelivr.net/gh/zengCodes/bilibili-activity-filter@main/screenshots/01-overview.png)

## 能做什么

- **实时数据**：每次打开都重新拉一遍B站最新活动，上新了刷新就能看到
- **多维筛选**：分类（游戏 / 动画 / 美食 / 知识…）、时间（本周截止 / 本月截止 / 长期）、奖励（现金瓜分 / 固定奖金 / 流量扶持…），点一下就切
- **关键词搜索**：活动名称、标签、描述都能搜，多个词用逗号或空格隔开
- **匹配度排序**：填入你的视频类型（如「影视解说」），每个活动自动算匹配度，50 分以上绿框标出、排到前面
- **收藏与临期提醒**：卡片右上角「☆」收藏；7 天内截止的活动挂红色「⏰ 还剩 N 天」
- **右侧停靠**：一键把工具挪到页面右边，左边看原列表、右边筛选，收起后能唤回
- **小贴心**：夜间模式自动跟随B站配色，上次的筛选条件下次自动恢复

![填了视频类型之后，匹配度高的活动排在前面并标绿](https://testingcf.jsdelivr.net/gh/zengCodes/bilibili-activity-filter@main/screenshots/02-match.png)

![右侧停靠模式，原列表和筛选面板各占一边](https://testingcf.jsdelivr.net/gh/zengCodes/bilibili-activity-filter@main/screenshots/03-docked.png)

## 怎么装、怎么用

1. 装一个用户脚本管理器（脚本猫 / Tampermonkey 都行），点页面上的安装按钮（脚本猫「安装脚本」、Greasy Fork「安装此脚本」）确认
2. 打开B站活动中心列表页，顶部出现「🏀 B站活动筛选助手」即装好了（页面已开着就刷新一次）
3. 直接点分类 / 时间 / 奖励按钮筛；想更准就在「我的视频类型」填上你做的内容类型，⭐ 高匹配的先投

以后有新版本，管理器自动提示，不用手动重装。

## 常见问题

**工具栏没出现？** 先确认在活动列表页（别的页面脚本不跑），再看装完有没有刷新、管理器里脚本开着没有。都对还没有，就是B站改版了，评论区说一声。

**数据加载失败？** 多半是网络或接口抽风，刷新重试；连着失败评论区反馈。

**分类不准？** B站接口只给标签不给分区，分类是按标题猜的，个别会错，用关键词搜更靠谱。

**收藏会丢吗？** 存在浏览器本地；清浏览器数据、换设备不会跟着走。

## 其他

想用扩展形式的话，Edge 加载项商店有同名扩展：[Edge 加载项商店 · B站活动筛选助手](https://microsoftedge.microsoft.com/addons/detail/cgecpefaijldaikaepdebafgghoaljle)

有问题评论区留言，带上**当前页面地址、你做的视频类型、截图**，定位快很多。

MIT License
