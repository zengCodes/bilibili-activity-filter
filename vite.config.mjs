/**
 * vite-plugin-monkey 构建配置：油猴脚本（user.src.js）的产物线
 *
 * - metadata 头由本配置统一管理，版本号取 package.json（单源），不再用构建占位符
 * - changelog.json 在构建期校验格式，坏格式宁可不构建也不能带病上线
 * - 产物默认落 dist/bilibili-activity-filter.user.js（不 minify，符合 Greasy Fork 规则），
 *   由 scripts/build.js 校验后复制到仓库根目录（@updateURL/@downloadURL 指向那里，必须入库）
 * - npm run dev 即油猴热更开发：安装 http://localhost:5173/__vite-plugin-monkey.install.user.js
 *   后保存文件自动热更新，metadata 变更自动弹安装页
 *
 * 扩展版与 Web 版产物线仍由 scripts/build.js 负责（复制 core.js、同步 manifest 版本）
 */
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

const readJson = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));

const pkg = readJson('./package.json');

// changelog.json 是脚本内更新提示卡的数据源（校验逻辑与原 scripts/build.js 一致）
const changelog = readJson('./changelog.json');
if (!Array.isArray(changelog)) throw new Error('changelog.json 顶层必须是数组');
const badEntry = changelog.find(c => !c || typeof c.version !== 'string'
  || !Array.isArray(c.notes) || c.notes.some(n => typeof n !== 'string')
  || (c.date !== undefined && typeof c.date !== 'string'));
if (badEntry) throw new Error(`changelog.json 条目格式不对（应为 { version, notes: string[], date? }），问题条目 version=${badEntry && badEntry.version}`);

// 元数据 @icon 用 icon128.png；user.src.js 里面板标题 logo 用 icon48.png（与扩展版共用同一张图）
const icon128 = `data:image/png;base64,${readFileSync(new URL('./extension/icons/icon128.png', import.meta.url)).toString('base64')}`;

// 更新源走 gh-proxy.com 镜像（AGENT.md 约束：不用裸 raw.githubusercontent（国内不通）、
// 不用 jsDelivr/ghfast（缓存太久），且两个 URL 必须指向根目录同一份文件，否则版本号对不上会反复提示更新）
const updateURL = 'https://gh-proxy.com/https://raw.githubusercontent.com/zengCodes/bilibili-activity-filter/main/bilibili-activity-filter.user.js';

export default defineConfig({
  // 油猴产物全部内联，不需要复制 public/（默认行为会把 Web 版资源重复拷进 dist）
  publicDir: false,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    monkey({
      entry: 'user.src.js',
      userscript: {
        // 标题 = emoji + 平台同义词用「｜」串起来 + 功能词，B站/哔哩哔哩/bilibili 三种搜索词都能命中；
        // 描述 = 平台关键词打头，【emoji+标签】分段，每段一句话，覆盖 数据/匹配/筛选/怎么用
        name: {
          '': '🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手',
          'zh-CN': '🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手',
        },
        description: {
          '': 'B站｜哔哩哔哩｜活动中心｜投稿活动筛选【⚡实时数据】自动拉取B站全部投稿活动（当前170+），上新了刷新就能看到；【🎯智能匹配】填入你的视频类型，每个活动自动算匹配度，⭐高度匹配排前面、绿框高亮；【🧰多维筛选】分类/截止时间/奖励类型一键过滤，关键词搜索、多种排序、收藏和临期红标；【✅一键即用】装完打开活动中心列表页自动出现工具栏，仅该页生效，不碰账号、不收集任何数据',
          'zh-CN': 'B站｜哔哩哔哩｜活动中心｜投稿活动筛选【⚡实时数据】自动拉取B站全部投稿活动（当前170+），上新了刷新就能看到；【🎯智能匹配】填入你的视频类型，每个活动自动算匹配度，⭐高度匹配排前面、绿框高亮；【🧰多维筛选】分类/截止时间/奖励类型一键过滤，关键词搜索、多种排序、收藏和临期红标；【✅一键即用】装完打开活动中心列表页自动出现工具栏，仅该页生效，不碰账号、不收集任何数据',
        },
        namespace: 'https://github.com/zengCodes/bilibili-activity-filter',
        author: 'zengCodes',
        match: ['https://www.bilibili.com/blackboard/era/reward-activity-list-page.html*'],
        grant: 'none',
        updateURL,
        downloadURL: updateURL,
        tag: ['B站增强', 'B站活动', '投稿活动', '活动筛选', 'UP主工具', '截止提醒'],
        license: 'MIT',
        icon: icon128,
      },
    }),
  ],
});
