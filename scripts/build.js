/**
 * 构建后处理脚本（零依赖）：vite build 之后运行
 *
 * 三段式产线（参考 sniffer-panel）：源码 → 构建产物目录 → 商店包
 * 1. 复制 core.js → public/core.js（Web版）
 * 2. 装配 dist-extension/（扩展构建产物目录，可直接 edge://extensions 加载调试）：
 *    - 递归复制 extension/ 全部源码（manifest.json、background.js、content.js、
 *      content.css、popup.html、popup.js、_locales/、icons/）
 *    - 写入 core.js（manifest 的 content_scripts 引用它）
 *    - manifest.json 的 version 注入 package.json 版本（商店更新包以此校验，漂移会被拒收）
 *    extension/ 保持纯源码，不再混入任何副本
 * 3. 校验 dist/ 油猴脚本后复制到仓库根目录——它是 @updateURL/@downloadURL 的目标文件，
 *    必须入库；校验不过就拒发布，宁可不构建也不能带病上线
 *
 * 完整构建：npm run build（= vite build && node scripts/build.js）
 * 打商店包：npm run pack（= 本脚本之后由 scripts/pack.js 从 dist-extension/ 打 zip）
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const version = pkg.version;

const core = fs.readFileSync(path.join(root, 'core.js'), 'utf8');

// 1. 同步到 Web 版
fs.writeFileSync(path.join(root, 'public', 'core.js'), core);

// 2. 装配扩展产物目录 dist-extension/（每次全量重建，源码目录有脏东西不会带进包里）
const extSrc = path.join(root, 'extension');
const extOut = path.join(root, 'dist-extension');
fs.rmSync(extOut, { recursive: true, force: true });
fs.cpSync(extSrc, extOut, { recursive: true });
fs.writeFileSync(path.join(extOut, 'core.js'), core);

const extManifestPath = path.join(extOut, 'manifest.json');
const extManifest = fs.readFileSync(extManifestPath, 'utf8');
if (!/"version"\s*:/.test(extManifest)) {
  throw new Error('manifest.json 缺少 version 字段');
}
fs.writeFileSync(extManifestPath, extManifest.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`));

// 标题 logo 内联为 data URI：不依赖 web_accessible_resources，页面 CSP/扩展上下文失效时也不会裂图
const extContentPath = path.join(extOut, 'content.js');
const extContent = fs.readFileSync(extContentPath, 'utf8');
if (!extContent.includes('__BAF_LOGO_48__')) {
  throw new Error('content.js 缺少 __BAF_LOGO_48__ 占位符');
}
const logo48 = fs.readFileSync(path.join(root, 'extension/icons/icon48.png')).toString('base64');
fs.writeFileSync(extContentPath, extContent.replace('__BAF_LOGO_48__', `data:image/png;base64,${logo48}`));

// 3. 油猴脚本落盘校验：vite-plugin-monkey 产物先落 dist/，全部校验通过才覆盖根目录的更新源文件
const distUserPath = path.join(root, 'dist', 'bilibili-activity-filter.user.js');
if (!fs.existsSync(distUserPath)) {
  throw new Error('dist/bilibili-activity-filter.user.js 不存在，请先运行 vite build（npm run build 已包含）');
}
const user = fs.readFileSync(distUserPath, 'utf8');

// 解析 ==UserScript== 头部为 { key: [value, ...] }，注释对齐空白不参与校验
const header = user.match(/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/);
const meta = {};
if (header) {
  for (const line of header[1].split('\n')) {
    const m = line.match(/^\s*\/\/\s*@([^\s]+)\s*(.*?)\s*$/);
    if (m) (meta[m[1]] = meta[m[1]] || []).push(m[2]);
  }
}
const metaValue = (key) => (meta[key] || [])[0];

// AGENT.md 约束：更新源必须走 gh-proxy.com 镜像（不用裸 raw（国内不通）、不用 jsDelivr/ghfast（缓存太久）），
// 且两个 URL 必须指向根目录同一份文件，否则版本号对不上会反复提示更新
const updateURL = 'https://gh-proxy.com/https://raw.githubusercontent.com/zengCodes/bilibili-activity-filter/main/bilibili-activity-filter.user.js';

const fail = (msg) => { throw new Error(`油猴脚本校验失败，拒发布：${msg}`); };
if (!header) fail('缺少 ==UserScript== 头部');
if (metaValue('version') !== version) fail(`@version 应为 ${version}，实际「${metaValue('version')}」`);
if (metaValue('name') !== '🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手') fail(`@name 与预期不符，实际「${metaValue('name')}」`);
if (!metaValue('name:zh-CN')) fail('缺少 @name:zh-CN');
if (!metaValue('description:zh-CN')) fail('缺少 @description:zh-CN');
if (metaValue('updateURL') !== updateURL) fail(`@updateURL 应为 gh-proxy 镜像地址，实际「${metaValue('updateURL')}」`);
if (metaValue('downloadURL') !== updateURL) fail(`@downloadURL 必须与 @updateURL 同址（gh-proxy 镜像），实际「${metaValue('downloadURL')}」`);
if (metaValue('match') !== 'https://www.bilibili.com/blackboard/era/reward-activity-list-page.html*') fail(`@match 与预期不符，实际「${metaValue('match')}」`);
if (metaValue('grant') !== 'none') fail(`@grant 应为 none，实际「${metaValue('grant')}」`);
if ((meta.tag || []).length !== 6) fail(`@tag 应为 6 条，实际 ${(meta.tag || []).length} 条`);
// BAF_META：版本号注入成功（changelog 由 vite.config.mjs 构建期校验）；BAF_LOGO：icon48.png 已内联为 data URI
// （产物中 LOGO_HTML 模板保留变量引用，data URI 在变量定义处内联，故按「@icon 之外还有一处 data URI」判断）
if (!new RegExp(`version:\\s*"${version.replace(/\./g, '\\.')}"`).test(user)) fail(`BAF_META 中未找到版本号 ${version}`);
if (!user.includes('class="baf-title-logo"') || (user.match(/data:image\/png;base64/g) || []).length < 2) {
  fail('BAF_LOGO 的 icon48 data URI 未内联（@icon 头部之外应另有一处 data URI）');
}
for (const p of ['__BAF_CORE__', '__BAF_META__', '__BAF_LOGO__']) {
  if (user.includes(p)) fail(`残留构建占位符 ${p}`);
}

fs.writeFileSync(path.join(root, 'bilibili-activity-filter.user.js'), user);

console.log(`构建完成: public/core.js, dist-extension/(v${version}), bilibili-activity-filter.user.js(v${version}, vite-plugin-monkey 产物校验通过已落盘)`);
