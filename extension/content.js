/**
 * B站活动筛选助手 - Content Script
 * 注入B站活动列表页面，提供筛选、排序、搜索、卡片增强功能
 */

(function () {
  'use strict';

  // ========== 状态 ==========
  let activities = [];
  let settings = {
    videoType: '',
    panelDocked: false,   // 是否停靠到页面右侧（dock 模式）
    panelHidden: false,   // dock 模式下面板是否被收起（收起后显示悬浮竖条）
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

  // ========== 工具函数（来自 BAFCore 三端共享，见根目录 core.js） ==========
  const { esc, isSafeHttpUrl, debounce, daysLeft, formatDate, calcMatch, getMatchLevel, getCategoryIcon, fetchRawActivities, browserFetchOne, transformActivities } = BAFCore;

  // ========== 收藏 ==========
  let favMap = new Map(); // id -> {id, title, url, endDate}，数据源 settings.savedActivities（chrome.storage.sync）

  function refreshFavMap() {
    favMap = new Map((settings.savedActivities || []).map(f => [f.id, f]));
  }

  // 扩展被更新/重载后，本页里旧的内容脚本会"失联"：DOM 还在、还能正常渲染，
  // 但所有 chrome.* 调用都会抛 "Extension context invalidated"。此时若只改内存、
  // 不校验落盘，就会出现"卡片星标亮着、弹窗里收藏空白"——用户看不到任何报错。
  function contextAlive() {
    try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; }
  }

  // 收藏落盘：Promise 化，便于失败回滚（原来 fire-and-forget 会静默丢数据）
  async function persistFavorites(list) {
    if (!contextAlive()) throw new Error('Extension context invalidated');
    await chrome.storage.sync.set({ savedActivities: list });
  }

  async function toggleFav(id) {
    const prev = Array.isArray(settings.savedActivities) ? settings.savedActivities : [];
    const exists = prev.some(f => f.id === id);
    let next;
    if (exists) {
      next = prev.filter(f => f.id !== id);
    } else {
      const a = activities.find(x => x.id === id);
      if (!a) return;
      next = prev.concat([{ id: a.id, title: a.title, url: a.url, endDate: a.endDate }]);
    }

    // 先乐观更新，点击有即时反馈
    settings.savedActivities = next;
    refreshFavMap();
    renderActivityList();

    try {
      await persistFavorites(next);
    } catch (err) {
      // 写失败就把星标退回去，别让界面撒谎
      settings.savedActivities = prev;
      refreshFavMap();
      renderActivityList();
      const invalidated = !contextAlive() || /context invalidated/i.test(err && err.message || '');
      if (invalidated) {
        notifyContextLost();
      } else if (/quota/i.test(err && err.message || '')) {
        showToast('收藏保存失败：同步存储空间已满', 'error');
      } else {
        showToast('收藏保存失败：' + ((err && err.message) || '未知错误'), 'error');
      }
      console.warn('[B站活动筛选助手] 收藏保存失败:', err);
    }
  }

  // ========== 轻提示 / 失联横幅 ==========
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

  let contextLostShown = false;
  function notifyContextLost() {
    if (contextLostShown || !document.body) return;
    contextLostShown = true;
    const bar = document.createElement('div');
    bar.className = 'baf-reload-bar';
    bar.innerHTML = '<span>扩展刚刚更新，当前页面的筛选与收藏都存不下来。刷新一下就好。</span><button type="button">刷新页面</button>';
    bar.querySelector('button').addEventListener('click', () => location.reload());
    document.body.appendChild(bar);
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

  // ========== 数据加载 ==========
  async function loadData() {
    try {
      // 从background获取设置
      const settingsResp = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      if (settingsResp.success && settingsResp.settings) {
        settings = { ...settings, ...settingsResp.settings };
        // 旧版本存档可能缺字段：先铺默认值再覆盖，保证高亮恢复与实际筛选一致
        settings.filters = normalizeFilters(settings.filters);
      }

      // 从background获取活动数据
      const resp = await chrome.runtime.sendMessage({ type: 'FETCH_ACTIVITIES' });
      if (resp.success) {
        activities = resp.data;
        if (resp.stale) console.warn('[B站活动筛选助手] 使用的是过期缓存数据');
        refreshFavMap();
        return true;
      }
      throw new Error(resp.error || '获取失败');
    } catch (err) {
      console.error('[B站活动筛选助手] 数据加载失败:', err);
      // fallback: 直接在页面上下文调用API（core.js 本地转换，与正常路径推断一致）
      try {
        activities = await fetchInPage();
        return true;
      } catch (e) {
        console.error('[B站活动筛选助手] fallback也失败:', e);
        return false;
      }
    }
  }

  // fallback: 在页面上下文中直接调用B站API并用 BAFCore 转换
  async function fetchInPage() {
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

    if (f.difficulty !== 'all') {
      list = list.filter(a => a.difficulty === f.difficulty);
    }

    if (f.search) {
      const kw = f.search.toLowerCase();
      list = list.filter(a =>
        a.title.toLowerCase().includes(kw) ||
        a.tags.some(t => t.toLowerCase().includes(kw)) ||
        a.desc.toLowerCase().includes(kw)
      );
    }

    list = list.filter(a => daysLeft(a.endDate) >= -1);

    // 排序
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

  // ========== 渲染 ==========
  function renderToolbar() {
    // 避免重复注入
    if (document.getElementById('baf-toolbar')) return;

    const toolbar = document.createElement('div');
    toolbar.id = 'baf-toolbar';
    toolbar.className = 'bili-activity-filter-toolbar';

    const categories = getAllCategories();

    toolbar.innerHTML = `
      <div class="baf-header">
        <div class="baf-title"><img src="__BAF_LOGO_48__" class="baf-title-logo" alt="logo"> B站活动筛选助手</div>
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
        </div>
      </div>
      <div class="baf-filter-row">
        <span class="baf-filter-label">收藏</span>
        <div class="baf-filter-btns" id="baf-fav-btns">
          <span class="baf-filter-btn ${!settings.filters.onlyFav ? 'active' : ''}" data-only-fav="0">全部</span>
          <span class="baf-filter-btn ${settings.filters.onlyFav ? 'active' : ''}" data-only-fav="1">⭐ 只看收藏</span>
        </div>
      </div>
      <div class="baf-search-row">
        <input type="text" class="baf-search-input" id="baf-search" placeholder="搜索活动名称、标签..." value="${esc(settings.filters.search || '')}" />
        <input type="text" class="baf-video-type-input" id="baf-video-type" placeholder="我的视频类型（如：影视解说）" value="${esc(settings.videoType || '')}" />
        <select class="baf-select" id="baf-sort">
          <option value="days-asc" ${settings.filters.sort === 'days-asc' ? 'selected' : ''}>截止时间（近→远）</option>
          <option value="days-desc" ${settings.filters.sort === 'days-desc' ? 'selected' : ''}>截止时间（远→近）</option>
          <option value="match-desc" ${settings.filters.sort === 'match-desc' ? 'selected' : ''}>匹配度（高→低）</option>
          <option value="fav-first" ${settings.filters.sort === 'fav-first' ? 'selected' : ''}>收藏优先</option>
        </select>
      </div>
    `;

    // 插入到页面内容区域
    const container = findActivityContainer();
    if (container) {
      // 插入到list-view内部的最前面
      container.insertBefore(toolbar, container.firstChild);
    } else {
      document.body.appendChild(toolbar);
    }

    bindToolbarEvents();
  }

  function getAllCategories() {
    const set = new Set();
    activities.forEach(a => (a.categories || [a.category]).forEach(c => set.add(c)));
    return Array.from(set);
  }

  function findActivityContainer() {
    // B站活动页面结构：.list-view > .list-scroll-box > .list-box > .activity-item
    const listView = document.querySelector('.list-view');
    if (listView) return listView;

    // fallback
    const selectors = [
      '.activity-list',
      '[class*="activity-list"]',
      '[class*="ActivityList"]',
      '.list-container',
      '#app'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function renderActivityList() {
    let listContainer = document.getElementById('baf-activity-list');
    if (!listContainer) {
      listContainer = document.createElement('div');
      listContainer.id = 'baf-activity-list';
      listContainer.className = 'baf-activity-list';
      const toolbar = document.getElementById('baf-toolbar');
      if (toolbar && toolbar.parentNode) {
        // 插入到工具栏之后
        toolbar.parentNode.insertBefore(listContainer, toolbar.nextSibling);
      }
    }

    const list = filterActivities();

    // 更新统计
    document.getElementById('baf-total').textContent = activities.length;
    document.getElementById('baf-active').textContent = activities.filter(a => daysLeft(a.endDate) >= 0).length;
    document.getElementById('baf-ending').textContent = activities.filter(a => { const d = daysLeft(a.endDate); return d >= 0 && d <= 7; }).length;
    document.getElementById('baf-result').textContent = list.length;

    if (list.length === 0) {
      listContainer.innerHTML = '<div class="baf-empty">🔍 没有找到符合条件的活动，试试调整筛选条件</div>';
      return;
    }

    listContainer.innerHTML = list.map(a => {
      const days = daysLeft(a.endDate);
      const match = calcMatch(a, settings.videoType);
      const matchLevel = getMatchLevel(match);
      const isHighMatch = matchLevel === 'high';
      const isEndingSoon = days >= 0 && days <= 7;
      const isFav = favMap.has(a.id);
      const daysClass = days <= 7 ? 'baf-days-urgent' : days <= 30 ? 'baf-days-normal' : 'baf-days-long';
      const daysText = days < 0 ? '已结束' : days === 0 ? '今天截止' : `剩余${days}天`;

      // 分类图标徽章（取主分类）
      const catIcon = getCategoryIcon(a.category, a.tags);

      const catColors = {
        '综合': '#e6f7ff,#1890ff', '游戏': '#f0f5ff,#2f54eb', '影视': '#fff7e6,#fa8c16',
        '音乐': '#f9f0ff,#722ed1', '知识': '#e6fffb,#13c2c2', '动画': '#fff0f6,#eb2f96',
        '美食': '#fcffe6,#a0d911', '亲子': '#fcffe6,#a0d911', '科技': '#f0f0f0,#595959',
        '鬼畜': '#fff1f0,#f5222d'
      };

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
            ${a.tags.slice(0, 4).map(t => `<span class="baf-activity-item-tag">${esc(t)}</span>`).join('')}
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

    // 绑定点击事件（星标按钮切换收藏，其余区域打开活动页）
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
  function bindToolbarEvents() {
    // 分类多选（并集）：点分类切换选中，点「全部」清空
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

    // 时间筛选
    document.querySelectorAll('#baf-time-btns .baf-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#baf-time-btns .baf-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.filters.time = btn.dataset.time;
        saveSettings();
        renderActivityList();
      });
    });

    // 奖励筛选
    document.querySelectorAll('#baf-reward-btns .baf-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#baf-reward-btns .baf-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.filters.reward = btn.dataset.reward;
        saveSettings();
        renderActivityList();
      });
    });

    // 收藏筛选：只显示已星标的活动
    document.querySelectorAll('#baf-fav-btns .baf-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#baf-fav-btns .baf-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.filters.onlyFav = btn.dataset.onlyFav === '1';
        saveSettings();
        renderActivityList();
      });
    });

    // 搜索（防抖）
    const debouncedRender = debounce(() => renderActivityList());
    document.getElementById('baf-search').addEventListener('input', (e) => {
      settings.filters.search = e.target.value;
      debouncedRender();
    });

    // 视频类型（防抖）
    document.getElementById('baf-video-type').addEventListener('input', (e) => {
      settings.videoType = e.target.value;
      saveSettings();
      debouncedRender();
    });

    // 排序
    document.getElementById('baf-sort').addEventListener('change', (e) => {
      settings.filters.sort = e.target.value;
      saveSettings();
      renderActivityList();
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

  function saveSettings() {
    if (!contextAlive()) { notifyContextLost(); return; }
    try {
      const p = chrome.runtime.sendMessage({ type: 'SAVE_SETTINGS', payload: settings });
      if (p && p.catch) p.catch(() => notifyContextLost());
    } catch (e) {
      notifyContextLost();
    }
  }

  // ========== 初始化 ==========
  async function init() {
    console.log('[B站活动筛选助手] 正在初始化...');

    // 暗色模式：跟随页面背景；B站切换主题时（html/body class 变化）自动重新检测
    applyDarkMode();
    const themeObserver = new MutationObserver(applyDarkMode);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // 收藏以存储为准：其他标签页/弹窗改动后，本页星标与"收藏优先"排序跟着刷新
    if (contextAlive() && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync' || !changes.savedActivities) return;
        const next = changes.savedActivities.newValue || [];
        if (JSON.stringify(next) === JSON.stringify(settings.savedActivities || [])) return;
        settings.savedActivities = next;
        refreshFavMap();
        if (activities.length) renderActivityList();
      });
    }

    // 窗口尺寸变化时重新测量顶栏高度，保持面板不遮挡顶部信息
    window.addEventListener('resize', debounce(updateTopOffset, 150));

    // 显示加载状态
    const loading = document.createElement('div');
    loading.id = 'baf-loading';
    loading.className = 'baf-loading';
    loading.innerHTML = '<div class="baf-loading-spinner"></div><div>正在加载活动数据...</div>';
    document.body.appendChild(loading);

    const success = await loadData();

    // 移除加载状态
    if (loading.parentNode) loading.parentNode.removeChild(loading);

    if (!success || activities.length === 0) {
      const err = document.createElement('div');
      err.className = 'baf-loading';
      err.innerHTML = '⚠️ 活动数据加载失败，请刷新页面重试';
      document.body.appendChild(err);
      return;
    }

    console.log(`[B站活动筛选助手] 加载到 ${activities.length} 个活动`);

    // 渲染工具栏和活动列表，并按持久化的布局模式（页面内/右侧停靠）摆放
    renderToolbar();
    renderActivityList();
    applyLayout();
  }

  // 等待页面加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // SPA页面可能需要延迟
    setTimeout(init, 1500);
  }
})();
