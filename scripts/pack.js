/**
 * 打包脚本：把构建产物目录 dist-extension/ 打成商店上传用的 zip
 *
 * - 打包源是 dist-extension/（scripts/build.js 装配的产物目录，可直接加载调试），
 *   不是 extension/ 源码目录——源码里的脏文件不会进包
 * - 条目路径强制正斜杠（manifest.json 引用的是 icons/icon16.png 这类正斜杠路径，
 *   Windows 右键压缩会产生反斜杠条目，商店解析时会丢图标/国际化文件而被拒）
 * - 文件名带版本号，双产物输出到项目根：
 *   bilibili-activity-filter-chrome-v{version}.zip / bilibili-activity-filter-edge-v{version}.zip
 *   （同一份扩展，仅按目标商店区分命名，Edge 商店上传用 edge 版）
 * - 打包前自动清理旧版本 zip（版本号 ≠ 当前的同前缀包），防止根目录积累
 * - 打包时逐条目自检，发现反斜杠则删除产物并以失败退出，坏包不会留下
 * - 两个 zip 都落盘后幂等补版本 tag v{version}（annotated）：只在该版本产物已提交时打，
 *   脚本市场的源码同步地址靠这个 tag 做 immutable 快照
 *
 * 前置：先运行 npm run build（本脚本只打包，不构建）
 * 运行：node scripts/pack.js（或 npm run pack）
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const archiver = require('archiver');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const extOut = path.join(root, 'dist-extension');
const manifestPath = path.join(extOut, 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  console.error('dist-extension/manifest.json 不存在，请先 npm run build 装配扩展产物');
  process.exitCode = 1;
  return;
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

// 版本一致性双保险：build.js 注入 dist-extension 版本，这里再拦一次（漏 build 直接打包会产出错版本）
if (manifest.version !== pkg.version) {
  console.error(`版本不一致: package.json=${pkg.version}, dist-extension/manifest.json=${manifest.version}，请先 npm run build`);
  process.exitCode = 1;
  return;
}

// 打包前清理旧版本 zip：同前缀、版本号不是当前的都算积压垃圾
const zipRe = /^bilibili-activity-filter-(chrome|edge)-v(.+)\.zip$/;
for (const f of fs.readdirSync(root)) {
  const m = zipRe.exec(f);
  if (m && m[2] !== pkg.version) {
    fs.rmSync(path.join(root, f), { force: true });
    console.log(`已清理旧版本包 ${f}`);
  }
}

// 两端共用同一份 MV3 扩展（Edge 兼容 Chrome 包格式），zip 内容一致，仅按目标商店区分文件名
const outNames = [
  `bilibili-activity-filter-chrome-v${pkg.version}.zip`,
  `bilibili-activity-filter-edge-v${pkg.version}.zip`,
];
const outPath = path.join(root, outNames[0]);
const fail = (msg) => {
  for (const n of outNames) fs.rmSync(path.join(root, n), { force: true }); // 半成品一律删除
  console.error(`打包失败: ${msg}`);
  process.exitCode = 1;
};

// 在仓库根目录执行 git；git 不可用等一律返回 null，不连累打包
const runGit = (args) => {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
};

// 幂等补发版 tag v{version}。只有根目录产物已提交（工作区对该文件无变更）才打，
// tag 必须指向包含本版本产物的 commit；未提交时只提示，commit 后重跑 npm run pack 自动补上
const createVersionTag = () => {
  const tagName = `v${pkg.version}`;
  if (runGit(['tag', '-l', tagName])) {
    console.log(`git tag ${tagName} 已存在，跳过`);
    return;
  }
  const dirty = runGit(['status', '--porcelain', '--', 'bilibili-activity-filter.user.js']);
  if (dirty === null) {
    console.log('[提示] git 不可用，跳过打 tag（不影响打包产物）');
    return;
  }
  if (dirty) {
    console.log(`[提示] bilibili-activity-filter.user.js 尚未提交，暂不打 ${tagName}；commit 后重跑 npm run pack 即自动补上`);
    return;
  }
  try {
    execFileSync('git', ['tag', '-a', tagName, '-m', `bilibili-activity-filter ${tagName}`], { cwd: root, stdio: 'inherit' });
    console.log(`已打 git tag: ${tagName} -> ${runGit(['rev-parse', '--short', 'HEAD'])}（推送：git push origin ${tagName}）`);
  } catch (error) {
    console.warn(`[提示] git tag 失败（不影响打包产物）: ${error instanceof Error ? error.message : error}`);
  }
};

const output = fs.createWriteStream(outPath);
const archive = archiver('zip', { zlib: { level: 9 } });

// 自检：逐条目记录反斜杠路径；archive 流式错误也归入失败
let badEntry = null;
archive.on('entry', (e) => {
  if (!badEntry && String(e.name).includes('\\')) badEntry = e.name;
});
archive.on('error', (err) => {
  if (!badEntry) badEntry = err.message;
});
archive.on('warning', (err) => {
  // ENOENT = 打包途中源文件消失，会产出缺文件的包，按失败处理；其余警告忽略
  if (err.code === 'ENOENT') fail(err.message);
});

output.on('close', () => {
  if (badEntry) return fail(badEntry.includes('\\') ? `发现反斜杠条目 ${badEntry}` : badEntry);
  fs.copyFileSync(outPath, path.join(root, outNames[1])); // Edge 版 = Chrome 版同内容复制
  console.log(`已生成 ${outNames[0]} 与 ${outNames[1]}（各 ${archive.pointer()} 字节，v${manifest.version}）`);
  createVersionTag();
});

archive.pipe(output);
// false = 不带 dist-extension/ 顶层目录，manifest.json 直接在 zip 根（商店要求）
archive.directory(extOut, false);
archive.finalize();
