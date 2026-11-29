# B站活动筛选工具

一个B站投稿活动筛选工具，**实时获取**B站活动中心最新活动数据，帮助你快速找到适合自己视频类型的活动，不错过流量和奖金。

## 功能特性

- **实时数据获取**：通过后端代理自动从B站API获取最新活动（173+活动），无需手动维护
- **1小时智能缓存**：减少API调用，首次加载后秒开
- **多维度筛选**：按分类、剩余时间、奖励类型、参赛门槛筛选
- **关键词搜索**：搜索活动名称、标签、描述
- **智能匹配**：输入你的视频类型，自动计算每个活动的匹配度
- **多种排序**：按截止时间、匹配度、奖励丰厚程度排序
- **活动详情**：点击卡片查看投稿指引、奖励说明、适合的视频类型
- **即将截止提醒**：剩余7天内的活动自动标记"即将截止"
- **右侧停靠面板（扩展 / 油猴脚本）**：把工具栏和活动列表停靠到页面右侧，保留B站原列表，左边浏览右边筛选；收起后悬浮按钮唤回，布局自动记忆并避开B站顶栏
- **分类自适应**：接口只给标签不给分类，内置规则表推断分类；新领域活动成批出现时按标签聚类自动生成分类按钮
- **离线fallback**：后端未启动时自动使用本地缓存数据

## 快速开始

### 方式一：启动后端（推荐，实时数据）

```bash
# 安装依赖
npm install

# 启动服务
npm start
```

启动后访问：**http://localhost:3000**

### 方式二：纯前端（离线数据）

直接用浏览器打开 `public/index.html`，使用本地缓存的40个活动数据。

## 使用方法

1. 启动后端后访问 http://localhost:3000
2. 页面自动从B站获取最新活动数据（约173个）
3. 在"我的视频类型"输入框中输入你的视频主题（如：影视解说、生活vlog、美食制作）
4. 使用筛选面板缩小范围，绿色边框 = 高度匹配的活动
5. 点击活动卡片查看详细投稿指引
6. 点击"前往活动页面"跳转到B站活动页投稿
7. 点击右上角"🔄 刷新数据"可强制从B站重新获取最新活动

## 文件结构

```
bilibili-activity-filter/
├── core.js                            # ★ 三端共享核心逻辑（抓取/推断/匹配/工具函数，单一数据源）
├── user.src.js                        # 油猴脚本入口（vite-plugin-monkey 构建，metadata 在 vite.config.mjs）
├── vite.config.mjs                    # 油猴构建配置（metadata 头、changelog 校验、版本注入）
├── public/                            # Web版前端（仅此目录对外静态暴露）
│   ├── index.html                     # 前端页面（包含CSS和JS）
│   ├── core.js                        # 构建产物（npm run build 从根目录复制）
│   ├── data.js                        # 离线fallback数据（npm run update-data 自动生成）
│   ├── logo.png / store-logo-300.png  # 图标资源
├── extension/                         # Chrome扩展源码（MV3，纯源码）
│   ├── manifest.json / background.js / content.js / content.css / popup.html / popup.js
├── dist-extension/                    # 扩展构建产物（npm run build 装配：edge://extensions 加载调试、pack 打 zip 都用它）
├── scripts/                           # 构建与数据脚本
│   ├── build.js                       # vite build 后处理：装配 dist-extension/ + 同步 public/core.js + 校验油猴产物落盘
│   ├── pack.js                        # 从 dist-extension/ 打 chrome/edge 两个 zip（自动清理旧版本包）
│   └── update-data.js                 # 抓取B站最新活动 → 生成 public/data.js
├── dist/                              # vite build 中间产物（gitignore，油猴脚本校验后复制到根目录）
├── debug/                             # 本地回归页
│   └── panel-repro.html               # 复刻B站环境，验证停靠面板卡片高度与滚动
├── bilibili-activity-filter.user.js   # 油猴脚本（构建产物，勿直接编辑；@updateURL 指向它）
├── server.js                          # Node.js后端代理服务
├── package.json                       # 依赖配置
└── README.md                          # 说明文档
```

## 开发说明

三端（Web版 / Chrome扩展 / 油猴脚本）共享同一份核心逻辑 `core.js`，避免复制粘贴导致行为漂移：

```bash
npm run dev          # 油猴脚本热更开发：Tampermonkey 安装 http://localhost:5173/__vite-plugin-monkey.install.user.js
                     # 之后改 user.src.js / core.js 保存即自动热更新（metadata 变更会自动弹安装页）
npm run build        # vite build 生成油猴脚本 + 同步 core.js 到 public/、extension/ + 产物校验落盘到根目录
npm run dev:web      # 启动 Web 版后端服务（同 npm start）
npm run update-data  # 抓取B站最新活动，更新离线fallback数据（发布/提交前运行）
npm run pack         # 从 dist-extension/ 打 chrome/edge 两个 zip（自动清理旧版本包，zip 不入库）
npm start            # 启动服务（prestart 自动先 build）
```

- 油猴脚本 metadata（@match/@updateURL/@tag 等）统一在 `vite.config.mjs` 管理，版本号单源 `package.json`；
  更新源走 gh-proxy.com 镜像（不用裸 raw、不用 jsDelivr，updateURL/downloadURL 必须同址），`scripts/build.js`
  落盘时会逐项校验，不符直接拒发布。
- dev 模式是向目标页面注入 localhost 模块实现热更，若 B 站页面 CSP 拦截注入，浏览器需装 Disable-CSP 类扩展（只影响开发，不影响 build 产物）。

修改代码顺序：根目录 `core.js` / `user.src.js` / `server.js` / `public/index.html` / `extension/*` 都是源文件；`public/core.js`、`extension/core.js`、`bilibili-activity-filter.user.js`、`public/data.js` 是构建产物，不要直接编辑。

## 后端API

| 接口 | 说明 |
|------|------|
| `GET /api/activities` | 获取活动列表（带1小时缓存） |
| `GET /api/refresh` | 清除缓存，下次请求重新获取 |
| `GET /` | 静态文件服务（前端页面） |

### 数据来源

B站活动API：`https://api.bilibili.com/x/activity_components/video_activity/hot_activity`

后端自动分页获取全部活动（每页50条，共4页），并进行数据清洗和格式转换：
- Unix时间戳 → 可读日期
- 标签 → 按规则表推断分类（未命中的做标签聚类自适应）、奖励类型、参赛门槛
- 活动名称 → 自动推断适合的视频类型

## 筛选技巧

### 新手/小UP主推荐
- 筛选"参赛门槛 = 低"，优先选择投稿即参与的活动
- 选择"现金瓜分"类型，有播放量就有机会分到奖金
- 关注"流量扶持"活动，获得曝光推荐

### 内容质量高的UP主
- 选择"固定奖金"类型活动，奖金更丰厚
- 参与长期活动（>30天），有充足时间打磨内容
- 关注竞争烈度"低"的活动，更容易获奖

### 快速投稿
- 按"截止时间（近→远）"排序，优先处理即将截止的活动
- 筛选"本周截止"，抓住最后的投稿机会

## 技术栈

- **前端**：纯 HTML + CSS + JavaScript，零依赖
- **后端**：Node.js + Express，代理B站API解决CORS跨域
- **缓存**：内存缓存，默认1小时
- **响应式设计**：支持移动端

## 常见问题

**Q: 为什么显示"离线数据"？**
A: 后端服务未启动。运行 `npm start` 启动后刷新页面即可获取实时数据。

**Q: 如何修改缓存时间？**
A: 编辑 `server.js` 中的 `CACHE_DURATION` 变量，单位毫秒。

**Q: 端口被占用怎么办？**
A: 启动时指定端口：`PORT=8080 npm start`

**Q: 活动数据多久更新一次？**
A: 后端缓存1小时，点击"刷新数据"按钮可强制更新。B站活动中心本身每天都可能有新活动。
