// B站活动筛选助手 —— 油猴脚本入口（vite-plugin-monkey 构建）
// metadata 头由 vite.config.mjs 统一管理：版本号单源 package.json，更新源走 gh-proxy.com 镜像
// （AGENT.md 约束：不用裸 raw.githubusercontent、不用 jsDelivr，updateURL/downloadURL 必须同址）
// 开发：npm run dev 安装 dev 版后保存自动热更新；发布：npm run build 产出根目录 bilibili-activity-filter.user.js
import './core.js';
import changelog from './changelog.json';
import logoUrl from './extension/icons/icon48.png?inline';
(function () {
  'use strict';

  // 版本与更新日志：vite.config.mjs 构建期校验 changelog.json 格式，这里取最近 5 条，
  // 供脚本内「已更新」提示卡与工具栏版本号使用；版本号单源 package.json，经 __APP_VERSION__ 注入
  const META = { version: __APP_VERSION__, changelog: changelog.slice(0, 5) };

  // 标题 logo：与扩展版面板标题（extension/content.js 引用 icons/icon48.png）共用同一张图，
  // ?inline 强制内联为 data URI（油猴脚本引用不了扩展内部资源，只能内联）
  const LOGO_HTML = `<img src="${logoUrl}" class="baf-title-logo" alt="logo">`;

  // ========== 注入样式 ==========
  const style = document.createElement('style');
  style.textContent = `
    /* 主题变量：.baf-dark（由 JS 检测页面背景亮度/系统偏好后挂载）覆盖为深色 */
    :root {
      --baf-panel-w: 380px;
      --baf-top-offset: 0px; /* 由 JS 按页面顶栏实测高度设置，避免遮挡右上角用户信息 */
      --baf-bg: #fff;
      --baf-bg-subtle: #f4f5f7;
      --baf-bg-accent: #fff5f7;
      --baf-accent-border: #ffd6e0;
      --baf-bg-warning: #fffbe6;
      --baf-bg-match-high: linear-gradient(135deg, #f6ffed 0%, #fff 60%);
      --baf-text-main: #18191c;
      --baf-text-sub: #61666d;
      --baf-text-faint: #9499a0;
      --baf-text-warning: #ad8b00;
      --baf-border: #e3e5e7;
      --baf-brand: #fb7299;
      --baf-contrast: #fff;
      --baf-scrollbar: rgba(0,0,0,0.18);
    }
    .baf-dark {
      --baf-bg: #1e1e20;
      --baf-bg-subtle: #2a2a2d;
      --baf-bg-accent: #2a1f24;
      --baf-accent-border: #3a3a3f;
      --baf-bg-warning: #322a12;
      --baf-bg-match-high: #16251a;
      --baf-text-main: #e8e8ea;
      --baf-text-sub: #a8a8b0;
      --baf-text-faint: #70707a;
      --baf-text-warning: #d9b13b;
      --baf-border: #3a3a3f;
      --baf-scrollbar: rgba(255,255,255,0.22);
    }
    .bili-activity-filter-toolbar {
      position: sticky; top: 0; z-index: 1000; background: var(--baf-bg);
      border-bottom: 2px solid #fb7299; padding: 12px 20px; margin-bottom: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      /* B站页面 html { font-size: 100px }（rem 方案），必须在容器显式声明基础字号，
         否则未声明字号的流内子元素会继承 100px，line-height:normal 撑出百像素行盒 */
      font-size: 13px; line-height: 1.5;
    }
    .baf-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
    .baf-title { font-size: 15px; font-weight: 700; color: #fb7299; display: flex; align-items: center; gap: 6px; }
    .baf-title-logo { width: 24px; height: 24px; border-radius: 50%; box-shadow: 0 1px 4px rgba(0,0,0,0.15); flex: none; }
    .baf-header-actions { display: flex; gap: 6px; flex-shrink: 0; }
    .baf-icon-btn {
      width: 26px; height: 26px; border: 1px solid var(--baf-border); background: var(--baf-bg);
      border-radius: 6px; font-size: 14px; line-height: 1; color: var(--baf-text-sub);
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      padding: 0; transition: all 0.15s;
    }
    .baf-icon-btn:hover { border-color: #fb7299; color: #fb7299; }
    .baf-stats { font-size: 12px; color: var(--baf-text-sub); margin-bottom: 8px; }
    .baf-stats strong { color: #fb7299; font-size: 14px; }
    .baf-filter-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
    .baf-filter-label { font-size: 12px; color: var(--baf-text-faint); font-weight: 600; min-width: 50px; flex-shrink: 0; }
    /* flex:1 + basis 0 让按钮组贴着 label 占满右侧剩余宽、永不整体掉行，超出由内部 wrap 逐个换行 */
    .baf-filter-btns { display: flex; flex-wrap: wrap; gap: 6px; flex: 1; min-width: 0; }
    .baf-filter-btn {
      padding: 3px 10px; border: 1px solid var(--baf-border); border-radius: 12px; background: var(--baf-bg);
      font-size: 12px; color: var(--baf-text-sub); cursor: pointer; transition: all 0.15s; user-select: none;
    }
    .baf-filter-btn:hover { border-color: #fb7299; color: #fb7299; }
    .baf-filter-btn.active { background: #fb7299; border-color: #fb7299; color: var(--baf-contrast); }
    /* 折叠摘要行：常驻显示当前筛选状态与两个操作按钮，筛选行默认展开（对齐 Web 版演示页） */
    .baf-filter-summary { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .baf-filter-summary-text { flex: 1; min-width: 0; font-size: 12px; color: var(--baf-text-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .baf-filter-summary-text strong { color: #fb7299; font-weight: 600; }
    .baf-filter-summary-actions { display: flex; gap: 6px; align-items: center; flex-shrink: 0; }
    .baf-chip-btn {
      padding: 3px 10px; border: 1px solid var(--baf-border); border-radius: 12px; background: var(--baf-bg);
      font-size: 12px; color: var(--baf-text-sub); cursor: pointer; transition: all 0.15s; user-select: none; white-space: nowrap;
    }
    .baf-chip-btn:hover { border-color: #fb7299; color: #fb7299; }
    .baf-chip-btn.active { background: #faad14; border-color: #faad14; color: var(--baf-contrast); }
    .baf-chip-btn .baf-toggle-arrow { display: inline-block; transition: transform 0.2s; }
    .baf-chip-btn.open .baf-toggle-arrow { transform: rotate(180deg); }
    .baf-filter-expandable { display: none; }
    .baf-filter-expandable.open { display: block; }
    .baf-search-row { display: flex; gap: 8px; align-items: center; }
    .baf-search-input { flex: 1; padding: 6px 12px; border: 1px solid var(--baf-border); border-radius: 6px; font-size: 13px; outline: none; }
    .baf-search-input:focus { border-color: #fb7299; }
    .baf-select { padding: 6px 10px; border: 1px solid var(--baf-border); border-radius: 6px; font-size: 12px; background: var(--baf-bg); cursor: pointer; outline: none; }
    .baf-video-type-input { width: 200px; padding: 6px 10px; border: 1px solid var(--baf-accent-border); border-radius: 6px; font-size: 12px; outline: none; background: var(--baf-bg-accent); }
    .baf-video-type-input:focus { border-color: #fb7299; }
    .baf-loading { text-align: center; padding: 40px; color: var(--baf-text-faint); font-size: 14px; }
    .baf-loading-spinner {
      display: inline-block; width: 24px; height: 24px; border: 3px solid #f0f0f0;
      border-top-color: #fb7299; border-radius: 50%; animation: baf-spin 0.8s linear infinite; margin-bottom: 8px;
    }
    @keyframes baf-spin { to { transform: rotate(360deg); } }
    .baf-hide-original .list-scroll-box { display: none !important; }
    .baf-activity-list {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      /* 行高强制按内容计算：容器块向尺寸确定（停靠面板 flex:1）+卡片 overflow:hidden 时，
         auto 行会被压成等分填充、容器误判无溢出，卡片内容全被裁掉 */
      grid-auto-rows: max-content;
      gap: 12px; padding: 0 20px 20px;
      /* 同工具栏：显式声明基础字号，切断 B站 html font-size:100px 的继承污染 */
      font-size: 13px; line-height: 1.5;
    }
    .baf-activity-item {
      background: var(--baf-bg); border-radius: 8px; padding: 14px; cursor: pointer; transition: all 0.2s;
      border: 1px solid var(--baf-border); position: relative; overflow: hidden;
      /* 白卡片贴白页面需要淡阴影拉开层次 */
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    }
    .baf-cat-badge {
      position: absolute; top: 8px; left: 8px; width: 28px; height: 28px; border-radius: 6px;
      display: flex; align-items: center; justify-content: center; font-size: 16px; z-index: 5;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }
    .baf-activity-item:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); border-color: #fb7299; }
    .baf-activity-item-title { font-size: 14px; font-weight: 600; color: var(--baf-text-main); margin-bottom: 6px; line-height: 1.4; padding-left: 36px; }
    .baf-activity-item-cats { display: flex; gap: 4px; margin-bottom: 6px; flex-wrap: wrap; }
    .baf-cat-tag { padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 600; }
    .baf-activity-item-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
    .baf-activity-item-tag { padding: 1px 6px; background: var(--baf-bg-subtle); border-radius: 3px; font-size: 10px; color: var(--baf-text-sub); }
    .baf-activity-item-info { font-size: 11px; color: var(--baf-text-faint); line-height: 1.6; }
    .baf-activity-item-reward { margin-top: 8px; padding: 6px 8px; background: var(--baf-bg-warning); border-radius: 4px; font-size: 11px; color: var(--baf-text-warning); }
    .baf-activity-item-footer { margin-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; }
    .baf-days-urgent { color: #ff4d4f; font-weight: 600; }
    .baf-days-normal { color: #52c41a; }
    .baf-days-long { color: #1890ff; }
    .baf-badge { padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 600; color: var(--baf-contrast); }
    .baf-badge-match { background: #52c41a; }
    .baf-badge-mid { background: #1890ff; }
    .baf-badge-low { background: var(--baf-text-faint); }
    .baf-high-match { border: 2px solid #52c41a !important; background: var(--baf-bg-match-high) !important; }
    .baf-activity-item.is-fav { border-color: #faad14 !important; }
    .baf-fav-btn {
      position: absolute; top: 8px; right: 8px; width: 26px; height: 26px; border: none; background: transparent;
      font-size: 16px; cursor: pointer; z-index: 12; line-height: 1; padding: 0;
      opacity: 0.45; transition: all 0.15s; filter: grayscale(1);
    }
    .baf-fav-btn:hover { opacity: 1; transform: scale(1.15); }
    .baf-fav-btn.active { opacity: 1; filter: none; }
    /* 包裹层用类而非 inline style：保证字号/行高随容器，不会被B站 100px 字体污染；
       padding-left 与标题的 36px 对齐，给左上角 absolute 的分类图标徽章让位，避免同排重叠 */
    .baf-ending-wrap { margin-bottom: 6px; padding-left: 36px; }
    .baf-ending-badge {
      display: inline-block; padding: 2px 8px; border-radius: 10px;
      background: #ff4d4f; color: #fff; font-size: 10px; font-weight: 600;
    }
    /* 匹配度徽章包裹层（同理） */
    .baf-match-wrap { margin-top: 6px; }
    .baf-empty { text-align: center; padding: 60px 20px; color: var(--baf-text-faint); grid-column: 1 / -1; }

    /* ========== 右侧停靠面板模式（dock） ========== */
    /* 面板打开时收窄页面内容区（原列表保留可浏览） */
    body.baf-panel-open { padding-right: var(--baf-panel-w); }
    #baf-panel {
      position: fixed; top: var(--baf-top-offset, 0px); right: 0; bottom: 0; width: var(--baf-panel-w); max-width: 100vw;
      z-index: 9999; background: var(--baf-bg-subtle);
      box-shadow: -6px 0 24px rgba(0,0,0,0.15);
      display: flex; flex-direction: column;
      /* B站页面 html { font-size: 100px }（rem 方案），面板必须显式声明基础字号 */
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      font-size: 13px; line-height: 1.5;
    }
    body:not(.baf-panel-open) #baf-panel { display: none; }
    /* 面板内工具栏：固定头部，不再 sticky，去掉页内留白 */
    #baf-panel .bili-activity-filter-toolbar {
      position: static; padding: 12px 14px; margin-bottom: 0; box-shadow: none;
      flex-shrink: 0; border-bottom: 1px solid var(--baf-border);
    }
    #baf-panel .baf-title { font-size: 14px; }
    #baf-panel .baf-stats { font-size: 11px; margin-bottom: 8px; }
    #baf-panel .baf-filter-row { margin-bottom: 6px; }
    #baf-panel .baf-filter-label { min-width: 34px; font-size: 11px; }
    #baf-panel .baf-filter-btn { padding: 2px 9px; font-size: 11px; }
    #baf-panel .baf-filter-summary-text { font-size: 11px; }
    #baf-panel .baf-chip-btn { padding: 2px 9px; font-size: 11px; }
    /* 窄面板下的输入区：搜索独占一行，类型与排序并排补位换行 */
    #baf-panel .baf-search-row { flex-wrap: wrap; }
    #baf-panel .baf-search-input { flex: 1 1 100%; font-size: 12px; }
    #baf-panel .baf-video-type-input { width: auto; flex: 1 1 150px; font-size: 11px; }
    #baf-panel .baf-select { flex: 1 1 130px; font-size: 11px; }
    /* 面板内列表：单列卡片、内部滚动，占满剩余高度 */
    #baf-panel .baf-activity-list {
      flex: 1; min-height: 0; overflow-y: auto;
      grid-template-columns: 1fr; gap: 10px; padding: 12px 14px;
    }
    /* 面板内滚动条：细条圆角、半透明灰、悬停变品牌粉；只作用于插件容器，不污染B站整站 */
    #baf-panel .baf-activity-list { scrollbar-width: thin; scrollbar-color: var(--baf-scrollbar) transparent; }
    #baf-panel .baf-activity-list::-webkit-scrollbar { width: 6px; }
    #baf-panel .baf-activity-list::-webkit-scrollbar-track { background: transparent; }
    #baf-panel .baf-activity-list::-webkit-scrollbar-thumb { background: var(--baf-scrollbar); border-radius: 3px; }
    #baf-panel .baf-activity-list::-webkit-scrollbar-thumb:hover { background: var(--baf-brand); }
    #baf-panel .baf-activity-item { padding: 12px; }
    #baf-panel .baf-activity-item:hover { transform: none; }
    #baf-panel .baf-empty { padding: 40px 16px; }
    /* 收起面板后的右缘悬浮竖条 */
    #baf-fab {
      display: none; position: fixed; right: 0; top: 50%; transform: translateY(-50%);
      writing-mode: vertical-rl; letter-spacing: 3px; padding: 16px 8px;
      border: none; border-radius: 8px 0 0 8px;
      background: #fb7299; color: #fff; font-size: 13px; font-weight: 600;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      cursor: pointer; z-index: 9998;
      box-shadow: -2px 2px 10px rgba(0,0,0,0.2);
    }
    body.baf-fab-show #baf-fab { display: block; }
    #baf-fab:hover { background: #f55d8a; }

    /* 轻提示：B站页面 html 字号是 100px，必须显式声明字号行高 */
    .baf-toast {
      position: fixed; left: 50%; bottom: 40px; transform: translate(-50%, 8px);
      max-width: 420px; padding: 9px 16px; border-radius: 8px;
      background: var(--baf-text-main); color: var(--baf-bg);
      font-size: 13px; line-height: 1.5;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      box-shadow: 0 6px 20px rgba(0,0,0,0.18);
      opacity: 0; pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
      z-index: 2147483000;
    }
    .baf-toast.show { opacity: 1; transform: translate(-50%, 0); }
    .baf-toast-error { background: #ff4d4f; color: #fff; }
    /* 更新提示卡：升级后右下角出现，点「知道了」才落版本基线 */
    .baf-update-notice {
      position: fixed; right: 16px; bottom: 16px; z-index: 2147483000;
      max-width: 320px; padding: 12px 14px; border-radius: 8px;
      background: var(--baf-bg); border: 1px solid var(--baf-accent-border);
      box-shadow: 0 6px 20px rgba(0,0,0,0.15);
      /* 同 toast：显式声明字号行高，切断 B站 html font-size:100px 的继承污染 */
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      font-size: 12px; line-height: 1.6; color: var(--baf-text-main);
    }
    .baf-un-title { font-size: 13px; font-weight: 600; color: var(--baf-brand); margin-bottom: 4px; }
    .baf-un-date { font-size: 11px; color: var(--baf-text-faint); margin-bottom: 4px; }
    .baf-update-notice ul { margin: 0 0 10px; padding-left: 18px; }
    .baf-update-notice li { margin-bottom: 2px; }
    .baf-un-btn {
      padding: 3px 16px; border: 1px solid var(--baf-border); border-radius: 6px;
      background: var(--baf-bg); color: var(--baf-text-sub); font-size: 12px;
      font-family: inherit; cursor: pointer; transition: all 0.15s;
    }
    .baf-un-btn:hover { border-color: #fb7299; color: #fb7299; }
    /* 工具栏标题旁的当前版本号 */
    .baf-ver { font-size: 11px; font-weight: 400; color: var(--baf-text-faint); }
  `;
  document.head.appendChild(style);

  // ========== 状态 ==========
  let activities = [];
  let settings = {
    videoType: '',
    favorites: [],
    panelDocked: false,   // 是否停靠到页面右侧（dock 模式）
    panelHidden: false,   // dock 模式下面板是否被收起（收起后显示悬浮竖条）
    filtersExpanded: true, // 筛选条件行是否展开（默认展开，对齐 Web 版演示页）
    filtersExpandedTouched: false, // 用户是否主动点过折叠按钮；旧存档没有此标记，其 false 只是旧默认值
    filters: {
      categories: [], // 分类多选，空数组表示全部
      time: 'all',
      reward: 'all',
      difficulty: 'all',
      search: '',
      sort: 'days-asc',
      onlyFav: false // 只看收藏
    }
  };

  const STORAGE_KEY = 'baf_settings';

  // ========== 工具函数（来自 BAFCore 三端共享，见根目录 core.js） ==========
  const { esc, isSafeHttpUrl, debounce, daysLeft, formatDate, calcMatch, getMatchLevel, getMatchText, getCategoryIcon, fetchRawActivities, browserFetchOne, transformActivities } = BAFCore;

  // ========== 收藏 ==========
  let favMap = new Map(); // id -> {id, title, url, endDate}，数据源 settings.favorites（localStorage）

  function refreshFavMap() {
    favMap = new Map((settings.favorites || []).map(f => [f.id, f]));
  }

  function toggleFav(id) {
    const prev = Array.isArray(settings.favorites) ? settings.favorites : [];
    let next;
    if (prev.some(f => f.id === id)) {
      next = prev.filter(f => f.id !== id);
    } else {
      const a = activities.find(x => x.id === id);
      if (!a) return;
      next = prev.concat([{ id: a.id, title: a.title, url: a.url, endDate: a.endDate }]);
    }

    // 先乐观更新，点击有即时反馈
    settings.favorites = next;
    refreshFavMap();
    renderActivityList();

    // 写失败就等于没收藏：把星标退回去并提示，别让界面撒谎
    if (!saveSettings()) {
      settings.favorites = prev;
      refreshFavMap();
      renderActivityList();
      showToast('收藏保存失败：本地存储不可写', 'error');
    }
  }

  // ========== 轻提示 ==========
  let toastTimer = null;
  function showToast(text, type) {
    if (!document.body) return;
    let el = document.getElementById('baf-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'baf-toast';
      document.body.appendChild(el);
    }
    el.className = 'baf-toast show' + (type === 'error' ? ' baf-toast-error' : '');
    el.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'baf-toast'; }, 3200);
  }

  // ========== 更新提示 ==========
  // 升级后右下角弹一次更新内容；点「知道了」才落版本基线，没点的话下次打开还会弹（保证感知到）。
  // 基线与设置分开存：首次安装先记基线，否则之后第一次升级会被当成首装而漏提示。
  function saveVersionMarker() {
    try { localStorage.setItem('baf_last_version', META.version); } catch (e) { /* 存不上就下次再提示 */ }
  }

  function checkUpdateNotice() {
    if (!META.version || !document.body) return;
    let last = null;
    try { last = localStorage.getItem('baf_last_version'); } catch (e) { /* 忽略 */ }
    if (last === null) return saveVersionMarker();
    if (last === META.version) return;
    const entry = (META.changelog || []).find(c => c && c.version === META.version);
    const notes = entry && Array.isArray(entry.notes) ? entry.notes.filter(n => typeof n === 'string') : [];
    // 当前版本没写 changelog（如纯修更新源）就静默记基线，不弹空卡打扰
    if (!notes.length) return saveVersionMarker();
    renderUpdateNotice(notes, entry.date);
  }

  function renderUpdateNotice(notes, date) {
    if (document.getElementById('baf-update-notice')) return;
    const box = document.createElement('div');
    box.id = 'baf-update-notice';
    box.className = 'baf-update-notice';
    box.innerHTML = `
      <div class="baf-un-title">✨ 已更新到 v${esc(META.version)}</div>
      ${date ? `<div class="baf-un-date">${esc(String(date))}</div>` : ''}
      <ul>${notes.slice(0, 4).map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      <button type="button" class="baf-un-btn">知道了</button>
    `;
    box.querySelector('.baf-un-btn').addEventListener('click', () => {
      box.remove();
      saveVersionMarker();
    });
    document.body.appendChild(box);
  }

  // ========== 暗色模式检测 ==========
  // B站页面深色模式是站点自身实现的（不跟随系统），所以跟随页面实际背景：
  // 从 body → html 找第一个非透明背景色判定亮度；都没有时按浏览器默认白画布处理，
  // 仅当页面显式声明 color-scheme: dark 才用暗色（不退回系统偏好，避免白页面配黑 UI）。
  // 注意：rgba(0,0,0,0) 是"未声明背景"而非黑色，不能按亮度 0 误判成暗色。
  function applyDarkMode() {
    let dark = false;
    try {
      let lum = null;
      for (const el of [document.body, document.documentElement]) {
        if (!el) continue;
        const bg = getComputedStyle(el).backgroundColor;
        const m = bg && bg.match(/rgba?\(([^)]+)\)/);
        if (!m) continue;
        const p = m[1].split(',').map(s => parseFloat(s));
        if (p.length < 3) continue;
        if (p.length >= 4 && p[3] === 0) continue; // 全透明，继续向上找
        lum = p[0] * 0.299 + p[1] * 0.587 + p[2] * 0.114;
        break;
      }
      if (lum !== null) {
        dark = lum < 128; // 页面有明确背景 → 跟随页面
      } else {
        // 页面未声明背景：浏览器默认以白色画布渲染，UI 也用浅色；
        // 仅当页面显式声明 color-scheme: dark 时才用暗色。
        // 不能退回系统偏好，否则系统深色 + 浅色页面会再次出现"黑块贴白纸"
        const scheme = String(getComputedStyle(document.documentElement).colorScheme || '').toLowerCase();
        dark = scheme.includes('dark');
      }
    } catch (e) { /* 忽略 */ }
    document.documentElement.classList.toggle('baf-dark', dark);
  }

  // 分类筛选从单选迁到多选：旧存档存的是 category 字符串，统一收敛成 categories 数组
  function normalizeFilters(raw) {
    const filters = { categories: [], time: 'all', reward: 'all', difficulty: 'all', search: '', sort: 'days-asc', onlyFav: false, ...(raw || {}) };
    if (!Array.isArray(filters.categories)) {
      filters.categories = filters.category && filters.category !== 'all' ? [filters.category] : [];
    }
    delete filters.category;
    return filters;
  }

  function loadSettings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        settings = { ...settings, ...parsed };
        // 旧版本存档可能缺字段：先铺默认值再覆盖，保证高亮恢复与实际筛选一致
        settings.filters = normalizeFilters(settings.filters);
        // 旧版默认收起，存档里的 false 分不清是默认值还是用户主动收起；
        // 没有 touched 标记就按新默认展开，避免老用户升级后仍是收起状态
        if (!(parsed && parsed.filtersExpandedTouched)) settings.filtersExpanded = true;
        if (!settings.favorites) settings.favorites = [];
      }
    } catch (e) { console.warn('读取设置失败', e); }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch (e) {
      console.warn('保存设置失败', e);
      return false;
    }
  }

  // ========== 数据加载 ==========
  async function fetchActivities() {
    const items = await fetchRawActivities(browserFetchOne);
    return transformActivities(items);
  }


  // ========== 筛选逻辑 ==========
  function filterActivities() {
    let list = [...activities];
    const f = settings.filters;

    // 分类多选：命中任一已选分类即可（并集）
    if (f.categories.length) {
      list = list.filter(a => (a.categories || [a.category]).some(c => f.categories.includes(c)));
    }

    if (f.time !== 'all') {
      list = list.filter(a => {
        const days = daysLeft(a.endDate);
        if (f.time === 'week') return days >= 0 && days <= 7;
        if (f.time === 'month') return days >= 0 && days <= 30;
        if (f.time === 'long') return days > 30;
        return true;
      });
    }

    if (f.reward !== 'all') {
      list = list.filter(a => a.rewardType === f.reward);
    }

    // 只看收藏：星标列表即时生效，取消收藏的卡片会随筛选消失
    if (f.onlyFav) {
      list = list.filter(a => favMap.has(a.id));
    }

    if (f.search) {
      const kw = f.search.toLowerCase();
      list = list.filter(a =>
        (a.title || '').toLowerCase().includes(kw) ||
        (a.tags || []).some(t => t.toLowerCase().includes(kw)) ||
        (a.desc || '').toLowerCase().includes(kw)
      );
    }

    list = list.filter(a => daysLeft(a.endDate) >= -1);

    if (f.sort === 'days-asc') {
      list.sort((a, b) => daysLeft(a.endDate) - daysLeft(b.endDate));
    } else if (f.sort === 'days-desc') {
      list.sort((a, b) => daysLeft(b.endDate) - daysLeft(a.endDate));
    } else if (f.sort === 'match-desc') {
      // 预计算匹配度，避免排序比较器中每个元素重复计算正则
      const matchCache = new Map(list.map(a => [a.id, calcMatch(a, settings.videoType) || 0]));
      list.sort((a, b) => (matchCache.get(b.id) || 0) - (matchCache.get(a.id) || 0));
    } else if (f.sort === 'fav-first') {
      list.sort((a, b) => (favMap.has(b.id) ? 1 : 0) - (favMap.has(a.id) ? 1 : 0) || daysLeft(a.endDate) - daysLeft(b.endDate));
    }

    return list;
  }

  // 摘要行：筛选行收起后仍能一眼看到当前生效的条件（对齐 Web 版 filterSummaryText）
  function renderFilterSummary() {
    const el = document.getElementById('baf-filter-summary-text');
    if (!el) return;
    const f = settings.filters;
    // 时间枚举来自固定映射表，无需转义；分类/搜索来自用户输入，必须 esc
    const timeText = { week: '本周截止', month: '本月截止', long: '长期' }[f.time];
    const parts = [];
    if (f.categories.length) parts.push(`分类:<strong>${esc(f.categories.join('、'))}</strong>`);
    if (timeText) parts.push(`时间:<strong>${timeText}</strong>`);
    if (f.reward !== 'all') parts.push(`奖励:<strong>${esc(f.reward)}</strong>`);
    if (f.search) parts.push(`搜索:<strong>${esc(f.search)}</strong>`);
    if (f.onlyFav) parts.push('<strong>只看收藏</strong>');
    el.innerHTML = parts.length ? parts.join(' · ') : '未添加筛选';
  }

  // ========== 渲染 ==========
  function getAllCategories() {
    const set = new Set();
    activities.forEach(a => (a.categories || [a.category]).forEach(c => set.add(c)));
    return Array.from(set);
  }

  function findActivityContainer() {
    const listView = document.querySelector('.list-view');
    if (listView) return listView;
    const selectors = ['.activity-list', '[class*="activity-list"]', '[class*="ActivityList"]', '.list-container', '#app'];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function renderToolbar() {
    if (document.getElementById('baf-toolbar')) return;

    const categories = getAllCategories();
    const toolbar = document.createElement('div');
    toolbar.id = 'baf-toolbar';
    toolbar.className = 'bili-activity-filter-toolbar';

    toolbar.innerHTML = `
      <div class="baf-header">
        <div class="baf-title">${LOGO_HTML} B站活动筛选助手${META.version ? `<span class="baf-ver">v${esc(META.version)}</span>` : ''}</div>
        <div class="baf-header-actions">
          <button type="button" class="baf-icon-btn" id="baf-dock-btn" title="停靠到页面右侧">⇥</button>
          <button type="button" class="baf-icon-btn" id="baf-undock-btn" title="恢复页面内显示">⇤</button>
          <button type="button" class="baf-icon-btn" id="baf-close-btn" title="收起面板">✕</button>
        </div>
      </div>
      <div class="baf-stats">
        共 <strong id="baf-total">0</strong> 个活动 |
        进行中 <strong id="baf-active">0</strong> |
        本周截止 <strong id="baf-ending">0</strong> |
        筛选结果 <strong id="baf-result">0</strong>
      </div>
      <div class="baf-filter-summary">
        <span class="baf-filter-summary-text" id="baf-filter-summary-text">未添加筛选</span>
        <div class="baf-filter-summary-actions">
          <button type="button" class="baf-chip-btn ${settings.filters.onlyFav ? 'active' : ''}" id="baf-fav-toggle" title="只看收藏的活动">${settings.filters.onlyFav ? '⭐ 只看收藏' : '☆ 只看收藏'}</button>
          <button type="button" class="baf-chip-btn ${settings.filtersExpanded ? 'open' : ''}" id="baf-filter-toggle" aria-expanded="${settings.filtersExpanded ? 'true' : 'false'}">筛选条件 <span class="baf-toggle-arrow">▾</span></button>
        </div>
      </div>
      <div class="baf-filter-expandable ${settings.filtersExpanded ? 'open' : ''}" id="baf-filter-expandable">
        <div class="baf-filter-row">
          <span class="baf-filter-label" title="可多选，点「全部」清空">分类</span>
          <div class="baf-filter-btns" id="baf-cat-btns">
            <span class="baf-filter-btn ${!settings.filters.categories.length ? 'active' : ''}" data-cat="all">全部</span>
            ${categories.map(c => `<span class="baf-filter-btn ${settings.filters.categories.includes(c) ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</span>`).join('')}
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">时间</span>
          <div class="baf-filter-btns" id="baf-time-btns">
            <span class="baf-filter-btn ${settings.filters.time === 'all' ? 'active' : ''}" data-time="all">全部</span>
            <span class="baf-filter-btn ${settings.filters.time === 'week' ? 'active' : ''}" data-time="week">本周截止</span>
            <span class="baf-filter-btn ${settings.filters.time === 'month' ? 'active' : ''}" data-time="month">本月截止</span>
            <span class="baf-filter-btn ${settings.filters.time === 'long' ? 'active' : ''}" data-time="long">长期</span>
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">奖励</span>
          <div class="baf-filter-btns" id="baf-reward-btns">
            <span class="baf-filter-btn ${settings.filters.reward === 'all' ? 'active' : ''}" data-reward="all">全部</span>
            <span class="baf-filter-btn ${settings.filters.reward === '现金瓜分' ? 'active' : ''}" data-reward="现金瓜分">现金瓜分</span>
            <span class="baf-filter-btn ${settings.filters.reward === '固定奖金' ? 'active' : ''}" data-reward="固定奖金">固定奖金</span>
            <span class="baf-filter-btn ${settings.filters.reward === '流量扶持' ? 'active' : ''}" data-reward="流量扶持">流量扶持</span>
            <span class="baf-filter-btn ${settings.filters.reward === '游戏道具' ? 'active' : ''}" data-reward="游戏道具">游戏道具</span>
            <span class="baf-filter-btn ${settings.filters.reward === '周边抽奖' ? 'active' : ''}" data-reward="周边抽奖">周边抽奖</span>
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">收藏</span>
          <div class="baf-filter-btns" id="baf-fav-btns">
            <span class="baf-filter-btn ${!settings.filters.onlyFav ? 'active' : ''}" data-only-fav="0">全部</span>
            <span class="baf-filter-btn ${settings.filters.onlyFav ? 'active' : ''}" data-only-fav="1">⭐ 只看收藏</span>
          </div>
        </div>
      </div>
      <div class="baf-search-row">
        <input type="text" class="baf-search-input" id="baf-search" placeholder="搜索活动名称、标签..." value="${esc(settings.filters.search || '')}" />
        <input type="text" class="baf-video-type-input" id="baf-video-type" placeholder="我的视频类型（如：影视解说）" value="${esc(settings.videoType || '')}" />
        <select class="baf-select" id="baf-sort">
          <option value="days-asc" ${settings.filters.sort === 'days-asc' ? 'selected' : ''}>截止时间（近→远）</option>
          <option value="fav-first" ${settings.filters.sort === 'fav-first' ? 'selected' : ''}>收藏优先</option>
          <option value="days-desc" ${settings.filters.sort === 'days-desc' ? 'selected' : ''}>截止时间（远→近）</option>
          <option value="match-desc" ${settings.filters.sort === 'match-desc' ? 'selected' : ''}>匹配度（高→低）</option>
        </select>
      </div>
    `;

    const container = findActivityContainer();
    if (container) {
      container.insertBefore(toolbar, container.firstChild);
    } else {
      document.body.appendChild(toolbar);
    }

    bindToolbarEvents();
  }

  function renderActivityList() {
    renderFilterSummary();
    let listContainer = document.getElementById('baf-activity-list');
    if (!listContainer) {
      listContainer = document.createElement('div');
      listContainer.id = 'baf-activity-list';
      listContainer.className = 'baf-activity-list';
      const toolbar = document.getElementById('baf-toolbar');
      if (toolbar && toolbar.parentNode) {
        toolbar.parentNode.insertBefore(listContainer, toolbar.nextSibling);
      }
    }

    const list = filterActivities();

    document.getElementById('baf-total').textContent = activities.length;
    document.getElementById('baf-active').textContent = activities.filter(a => daysLeft(a.endDate) >= 0).length;
    document.getElementById('baf-ending').textContent = activities.filter(a => { const d = daysLeft(a.endDate); return d >= 0 && d <= 7; }).length;
    document.getElementById('baf-result').textContent = list.length;

    if (list.length === 0) {
      listContainer.innerHTML = '<div class="baf-empty">🔍 没有找到符合条件的活动，试试调整筛选条件</div>';
      return;
    }

    const catColors = {
      '综合': '#e6f7ff,#1890ff', '游戏': '#f0f5ff,#2f54eb', '影视': '#fff7e6,#fa8c16',
      '音乐': '#f9f0ff,#722ed1', '知识': '#e6fffb,#13c2c2', '动画': '#fff0f6,#eb2f96',
      '美食': '#fcffe6,#a0d911', '亲子': '#fcffe6,#a0d911', '科技': '#f0f0f0,#595959',
      '生活': '#f6ffed,#52c41a', '鬼畜': '#fff1f0,#f5222d'
    };

    listContainer.innerHTML = list.map(a => {
      const days = daysLeft(a.endDate);
      const match = calcMatch(a, settings.videoType);
      const matchLevel = getMatchLevel(match);
      const isHighMatch = matchLevel === 'high';
      const isEndingSoon = days >= 0 && days <= 7;
      const isFav = favMap.has(a.id);
      const daysClass = days <= 7 ? 'baf-days-urgent' : days <= 30 ? 'baf-days-normal' : 'baf-days-long';
      const daysText = days < 0 ? '已结束' : days === 0 ? '今天截止' : `剩余${days}天`;
      const catIcon = getCategoryIcon(a.category, a.tags);
      const matchBadge = match === null ? '' : matchLevel === 'high'
        ? `<span class="baf-badge baf-badge-match" style="display:inline-block;">⭐ 高度匹配 ${match}%</span>`
        : matchLevel === 'medium'
          ? `<span class="baf-badge baf-badge-mid" style="display:inline-block;">🔹 中度匹配 ${match}%</span>`
          : `<span class="baf-badge baf-badge-low" style="display:inline-block;">匹配度 ${match}%</span>`;

      return `
        <div class="baf-activity-item ${isHighMatch ? 'baf-high-match' : ''} ${isFav ? 'is-fav' : ''}" data-url="${esc(a.url)}" data-id="${Number(a.id) || 0}">
          <button class="baf-fav-btn ${isFav ? 'active' : ''}" title="${isFav ? '取消收藏' : '收藏此活动'}">${isFav ? '⭐' : '☆'}</button>
          ${isEndingSoon ? `<div class="baf-ending-wrap"><span class="baf-ending-badge">⏰ ${days === 0 ? '今天截止' : `${days}天后截止`}</span></div>` : ''}
          <div class="baf-cat-badge" style="background:${catIcon.bg};color:${catIcon.color};" title="${esc(catIcon.label)}">${catIcon.icon}</div>
          <div class="baf-activity-item-title">${esc(a.title)}</div>
          <div class="baf-activity-item-cats">
            ${(a.categories || [a.category]).map(c => {
        const colors = (catColors[c] || '#f0f0f0,#595959').split(',');
        return `<span class="baf-cat-tag" style="background:${colors[0]};color:${colors[1]};">${esc(c)}</span>`;
      }).join('')}
          </div>
          <div class="baf-activity-item-tags">
            ${(a.tags || []).slice(0, 4).map(t => `<span class="baf-activity-item-tag">${esc(t)}</span>`).join('')}
          </div>
          <div class="baf-activity-item-info">
            📅 ${formatDate(a.startDate)} - ${formatDate(a.endDate)}<br>
            🏷️ ${esc(a.submitTag)}<br>
            📂 ${esc(a.submitZone)}
          </div>
          <div class="baf-activity-item-reward">💰 ${esc(a.rewardType)}：${esc(a.rewardDesc)}</div>
          ${matchBadge ? `<div class="baf-match-wrap">${matchBadge}</div>` : ''}
          <div class="baf-activity-item-footer">
            <span class="${daysClass}">${daysText}</span>
            ${isSafeHttpUrl(a.url) ? '<span style="color:#fb7299;">点击投稿 →</span>' : ''}
          </div>
        </div>
      `;
    }).join('');

    listContainer.querySelectorAll('.baf-activity-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.classList && e.target.classList.contains('baf-fav-btn')) {
          e.stopPropagation();
          toggleFav(Number(item.dataset.id));
          return;
        }
        const url = item.dataset.url;
        if (isSafeHttpUrl(url)) window.open(url, '_blank');
      });
    });
  }

  // ========== 顶栏避让 ==========
  // 右侧面板是 fixed 定位，若从 top:0 开始会盖住B站顶栏右侧的头像/大会员/消息。
  // 实测页面顶栏高度写入 CSS 变量；找不到时保持 0（退回原行为）。
  function updateTopOffset() {
    let offset = 0;
    const consider = (el) => {
      if (!el) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (r.top > 4 || r.height < 40 || r.height > 120) return;
      if (r.width < window.innerWidth * 0.6) return;
      offset = Math.max(offset, r.bottom);
    };
    // B站新版 / 旧版顶栏的常见选择器
    for (const sel of [
      '.bili-header__bar',
      '.bili-header-bar',
      '#bili-header .nav-bar',
      '.bili-header-container .bili-header-bar'
    ]) {
      consider(document.querySelector(sel));
    }
    // 兜底：扫描名字里带 header / nav 的顶部条
    if (!offset) {
      document.querySelectorAll('header, [class*="header"], [id*="header"], [class*="nav-bar"], [id*="nav"]')
        .forEach(consider);
    }
    // 再兜底：扫描 body 下前两层的宽幅顶部横条（不依赖 class 命名）
    if (!offset) {
      document.querySelectorAll('body > *, body > * > *').forEach(consider);
    }
    document.documentElement.style.setProperty('--baf-top-offset', Math.round(offset) + 'px');
  }

  // ========== 布局切换（页面内 / 右侧停靠） ==========
  // 停靠模式：工具栏+列表搬进 fixed 右侧面板，body 加 padding-right 收窄页面；
  // 同时不再隐藏B站原列表（baf-hide-original），左边照常浏览、右边筛选。
  function applyLayout() {
    updateTopOffset();
    const toolbar = document.getElementById('baf-toolbar');
    const list = document.getElementById('baf-activity-list');
    if (!toolbar || !list) return;

    const dockedOpen = !!settings.panelDocked && !settings.panelHidden;

    // 头部按钮按模式显隐：⇥ 仅页面内模式显示；⇤ / ✕ 仅停靠模式显示
    const dockBtn = document.getElementById('baf-dock-btn');
    const undockBtn = document.getElementById('baf-undock-btn');
    const closeBtn = document.getElementById('baf-close-btn');
    if (dockBtn) dockBtn.style.display = settings.panelDocked ? 'none' : '';
    if (undockBtn) undockBtn.style.display = settings.panelDocked ? '' : 'none';
    if (closeBtn) closeBtn.style.display = settings.panelDocked ? '' : 'none';

    if (settings.panelDocked) {
      let panel = document.getElementById('baf-panel');
      if (!panel) {
        panel = document.createElement('div');
        panel.id = 'baf-panel';
        panel.className = 'baf-panel';
        document.body.appendChild(panel);
      }
      panel.appendChild(toolbar);
      panel.appendChild(list);
      document.body.classList.remove('baf-hide-original');
    } else {
      const panel = document.getElementById('baf-panel');
      if (panel) panel.remove();
      const container = findActivityContainer();
      if (container) container.insertBefore(toolbar, container.firstChild);
      else document.body.appendChild(toolbar);
      toolbar.parentNode.insertBefore(list, toolbar.nextSibling);
      document.body.classList.add('baf-hide-original');
    }

    document.body.classList.toggle('baf-panel-open', dockedOpen);
    renderFab();
  }

  // 收起面板后的右侧悬浮竖条：点击重新展开
  function renderFab() {
    let fab = document.getElementById('baf-fab');
    if (!fab) {
      fab = document.createElement('button');
      fab.type = 'button';
      fab.id = 'baf-fab';
      fab.className = 'baf-fab';
      fab.title = '打开活动筛选面板';
      fab.textContent = '筛选助手';
      fab.addEventListener('click', () => {
        settings.panelHidden = false;
        saveSettings();
        applyLayout();
      });
      document.body.appendChild(fab);
    }
    document.body.classList.toggle('baf-fab-show', !!settings.panelDocked && !!settings.panelHidden);
  }

  // ========== 事件绑定 ==========
  const debouncedRender = debounce(() => renderActivityList());

  function bindToolbarEvents() {
    // 分类多选：点分类切换选中，点「全部」清空；不重渲染工具栏，避免页面内输入焦点丢失
    const catBtns = Array.from(document.querySelectorAll('#baf-cat-btns .baf-filter-btn'));
    const syncCatUI = () => {
      catBtns.forEach(b => {
        const cat = b.dataset.cat;
        b.classList.toggle('active', cat === 'all' ? !settings.filters.categories.length : settings.filters.categories.includes(cat));
      });
    };
    catBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        if (cat === 'all') {
          settings.filters.categories = [];
        } else if (settings.filters.categories.includes(cat)) {
          settings.filters.categories = settings.filters.categories.filter(c => c !== cat);
        } else {
          settings.filters.categories = settings.filters.categories.concat(cat);
        }
        syncCatUI();
        saveSettings();
        renderActivityList();
      });
    });

    document.querySelectorAll('#baf-time-btns .baf-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#baf-time-btns .baf-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.filters.time = btn.dataset.time;
        saveSettings();
        renderActivityList();
      });
    });

    document.querySelectorAll('#baf-reward-btns .baf-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#baf-reward-btns .baf-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.filters.reward = btn.dataset.reward;
        saveSettings();
        renderActivityList();
      });
    });

    document.getElementById('baf-search').addEventListener('input', (e) => {
      settings.filters.search = e.target.value;
      debouncedRender();
    });

    document.getElementById('baf-video-type').addEventListener('input', (e) => {
      settings.videoType = e.target.value;
      saveSettings();
      debouncedRender();
    });

    document.getElementById('baf-sort').addEventListener('change', (e) => {
      settings.filters.sort = e.target.value;
      saveSettings();
      renderActivityList();
    });

    // 只看收藏：摘要行快捷芯片 + 筛选行按钮，两处状态双向同步；取消收藏的卡片会随筛选消失
    const favToggle = document.getElementById('baf-fav-toggle');
    const favBtns = Array.from(document.querySelectorAll('#baf-fav-btns .baf-filter-btn'));
    const syncFavUI = () => {
      favToggle.classList.toggle('active', settings.filters.onlyFav);
      favToggle.textContent = settings.filters.onlyFav ? '⭐ 只看收藏' : '☆ 只看收藏';
      favBtns.forEach(b => b.classList.toggle('active', b.dataset.onlyFav === (settings.filters.onlyFav ? '1' : '0')));
    };
    favToggle.addEventListener('click', () => {
      settings.filters.onlyFav = !settings.filters.onlyFav;
      syncFavUI();
      saveSettings();
      renderActivityList();
    });
    favBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        settings.filters.onlyFav = btn.dataset.onlyFav === '1';
        syncFavUI();
        saveSettings();
        renderActivityList();
      });
    });

    // 筛选条件折叠/展开：记忆状态，默认展开（对齐 Web 版演示页）
    const filterToggle = document.getElementById('baf-filter-toggle');
    const expandable = document.getElementById('baf-filter-expandable');
    filterToggle.addEventListener('click', () => {
      settings.filtersExpanded = !settings.filtersExpanded;
      settings.filtersExpandedTouched = true;
      expandable.classList.toggle('open', settings.filtersExpanded);
      filterToggle.classList.toggle('open', settings.filtersExpanded);
      filterToggle.setAttribute('aria-expanded', String(settings.filtersExpanded));
      saveSettings();
    });

    // 布局开关：停靠到右侧 / 恢复页面内 / 收起面板
    document.getElementById('baf-dock-btn').addEventListener('click', () => {
      settings.panelDocked = true;
      settings.panelHidden = false;
      saveSettings();
      applyLayout();
    });
    document.getElementById('baf-undock-btn').addEventListener('click', () => {
      settings.panelDocked = false;
      settings.panelHidden = false;
      saveSettings();
      applyLayout();
    });
    document.getElementById('baf-close-btn').addEventListener('click', () => {
      settings.panelHidden = true;
      saveSettings();
      applyLayout();
    });
  }

  // ========== 初始化 ==========
  async function init() {
    console.log('[B站活动筛选助手] 正在初始化...');
    loadSettings();
    refreshFavMap();
    applyDarkMode();
    checkUpdateNotice();
    const themeObserver = new MutationObserver(applyDarkMode);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // 窗口尺寸变化时重新测量顶栏高度，保持面板不遮挡顶部信息
    window.addEventListener('resize', debounce(updateTopOffset, 150));

    const loading = document.createElement('div');
    loading.id = 'baf-loading';
    loading.className = 'baf-loading';
    loading.innerHTML = '<div class="baf-loading-spinner"></div><div>正在加载活动数据...</div>';
    document.body.appendChild(loading);

    try {
      activities = await fetchActivities();
    } catch (err) {
      console.error('[B站活动筛选助手] 数据加载失败:', err);
      if (loading.parentNode) loading.parentNode.removeChild(loading);
      const errEl = document.createElement('div');
      errEl.className = 'baf-loading';
      errEl.innerHTML = '⚠️ 活动数据加载失败，请刷新页面重试';
      document.body.appendChild(errEl);
      return;
    }

    if (loading.parentNode) loading.parentNode.removeChild(loading);

    if (activities.length === 0) {
      const errEl = document.createElement('div');
      errEl.className = 'baf-loading';
      errEl.innerHTML = '⚠️ 未获取到活动数据，请刷新页面重试';
      document.body.appendChild(errEl);
      return;
    }

    console.log(`[B站活动筛选助手] 加载到 ${activities.length} 个活动`);

    renderToolbar();
    renderActivityList();
    applyLayout();
  }

  // 等待页面加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 1500);
  }
})();
