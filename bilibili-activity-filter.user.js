// ==UserScript==
// @name               🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手
// @name:zh-CN         🏀B站｜哔哩哔哩｜bilibili 投稿活动筛选助手
// @namespace          https://github.com/zengCodes/bilibili-activity-filter
// @version            1.3.0
// @author             zengCodes
// @description        B站｜哔哩哔哩｜活动中心｜投稿活动筛选【⚡实时数据】自动拉取B站全部投稿活动（当前170+），上新了刷新就能看到；【🎯智能匹配】填入你的视频类型，每个活动自动算匹配度，⭐高度匹配排前面、绿框高亮；【🧰多维筛选】分类/截止时间/奖励类型一键过滤，关键词搜索、多种排序、收藏和临期红标；【✅一键即用】装完打开活动中心列表页自动出现工具栏，仅该页生效，不碰账号、不收集任何数据
// @description:zh-CN  B站｜哔哩哔哩｜活动中心｜投稿活动筛选【⚡实时数据】自动拉取B站全部投稿活动（当前170+），上新了刷新就能看到；【🎯智能匹配】填入你的视频类型，每个活动自动算匹配度，⭐高度匹配排前面、绿框高亮；【🧰多维筛选】分类/截止时间/奖励类型一键过滤，关键词搜索、多种排序、收藏和临期红标；【✅一键即用】装完打开活动中心列表页自动出现工具栏，仅该页生效，不碰账号、不收集任何数据
// @license            MIT
// @icon               data:image/png;base64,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
// @downloadURL        https://gh-proxy.com/https://raw.githubusercontent.com/zengCodes/bilibili-activity-filter/main/bilibili-activity-filter.user.js
// @updateURL          https://gh-proxy.com/https://raw.githubusercontent.com/zengCodes/bilibili-activity-filter/main/bilibili-activity-filter.user.js
// @match              https://www.bilibili.com/blackboard/era/reward-activity-list-page.html*
// @tag                B站增强
// @tag                B站活动
// @tag                投稿活动
// @tag                活动筛选
// @tag                UP主工具
// @tag                截止提醒
// @grant              none
// ==/UserScript==

(function() {
	"use strict";
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
	__commonJSMin(((exports, module) => {
		(function(global) {
			"use strict";
			const API_URL = "https://api.bilibili.com/x/activity_components/video_activity/hot_activity";
			const PAGE_SIZE = 50;
			const WEB_LOCATION = "888.139379";
			const CATEGORY_RULES = [
				{
					name: "游戏",
					patterns: [
						"游戏",
						"手游",
						"端游",
						"攻略",
						"FPS",
						"射击",
						"MOBA",
						"原神",
						"崩坏",
						"星穹",
						"鸣潮",
						"永劫",
						"阴阳师",
						"蛋仔",
						"暗区",
						"三角洲",
						"火影",
						"逆水寒",
						"异环",
						"重返未来",
						"游戏王",
						"P5X",
						"物华弥新",
						"遗忘之海",
						"蔚蓝档案",
						"无限暖暖",
						"APEX",
						"LOL",
						"光遇",
						"战双",
						"绝区零",
						"明日方舟",
						"第五人格",
						"和平精英",
						"王者荣耀",
						"无畏契约",
						"瓦罗兰特"
					]
				},
				{
					name: "动画",
					patterns: [
						"动画",
						"番剧",
						"国创",
						"动漫",
						"鬼畜",
						"黄绿合战",
						"同人",
						"Bonly",
						"cosplay",
						"绘画",
						"手书",
						"up动画",
						"动画剧场",
						"手搓动画",
						"3d动画",
						"MAD",
						"AMV",
						"EVA",
						"RE0",
						"re0",
						"凡人修仙",
						"雪王动画",
						"动漫二创",
						"二创"
					]
				},
				{
					name: "影视",
					patterns: [
						"影视",
						"电影",
						"电视剧",
						"漫威",
						"复联",
						"解说",
						"盘点",
						"短片",
						"AI影视",
						"影视解说"
					]
				},
				{
					name: "音乐",
					patterns: [
						"音乐",
						"MV",
						"原创音乐",
						"唱歌",
						"编曲",
						"Vsinger",
						"洛天依",
						"宅舞",
						"舞蹈",
						"直拍",
						"饭拍",
						"演唱会",
						"live现场",
						"音乐现场",
						"音乐MV",
						"音mad",
						"鬼畜调教"
					]
				},
				{
					name: "知识",
					patterns: [
						"知识",
						"科普",
						"科学",
						"历史",
						"人文",
						"诺贝尔",
						"长视频",
						"公考",
						"国考",
						"考研",
						"校园学习",
						"百日招聘",
						"校企合作",
						"招聘"
					]
				},
				{
					name: "美食",
					patterns: [
						"美食",
						"料理",
						"做饭",
						"烘焙",
						"探店"
					]
				},
				{
					name: "亲子",
					patterns: [
						"亲子",
						"家庭",
						"育儿",
						"宝宝"
					]
				},
				{
					name: "科技",
					patterns: [
						"科技",
						"数码",
						"测评",
						"汽车",
						"方程豹",
						"海尔",
						"品牌合作"
					]
				},
				{
					name: "综合",
					patterns: [
						"vlog",
						"生活",
						"日常",
						"旅行",
						"跨文化",
						"外国人",
						"播客",
						"单口",
						"开麦",
						"手工",
						"DIY",
						"赛车",
						"体育",
						"赛事",
						"直播",
						"切片",
						"主播",
						"二次元"
					]
				}
			];
			const FALLBACK_CATEGORY = "综合";
			const DYNAMIC_CATEGORY_THRESHOLD = 3;
			const CLUSTER_TAG_BLOCKLIST = /扶持|激励|奖|投稿|征稿|抽奖|福利|有偿|^综合$/;
			function esc(s) {
				return String(s ?? "").replace(/[&<>"']/g, (c) => ({
					"&": "&amp;",
					"<": "&lt;",
					">": "&gt;",
					"\"": "&quot;",
					"'": "&#39;"
				})[c]);
			}
			function isSafeHttpUrl(u) {
				return typeof u === "string" && /^https:\/\//i.test(u);
			}
			function today() {
				return new Date();
			}
			function debounce(fn, delay = 300) {
				let timer = null;
				return (...args) => {
					clearTimeout(timer);
					timer = setTimeout(() => fn(...args), delay);
				};
			}
			function daysLeft(endDate) {
				const end = new Date(endDate);
				return Math.ceil((end - today()) / 864e5);
			}
			function formatDate(dateStr) {
				if (!dateStr) return "";
				const d = new Date(dateStr);
				return `${d.getMonth() + 1}月${d.getDate()}日`;
			}
			function formatDateShort(dateStr) {
				if (!dateStr) return "";
				const d = new Date(dateStr);
				return `${d.getMonth() + 1}/${d.getDate()}`;
			}
			function formatTimestamp(ts) {
				const d = new Date(ts * 1e3);
				return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
			}
			function calcMatch(activity, userInput) {
				if (!userInput || !userInput.trim()) return null;
				const keywords = userInput.toLowerCase().trim().split(/[\s,，、/]+/).filter((k) => k.length >= 1);
				let score = 0;
				let maxScore = 0;
				const title = (activity.title || "").toLowerCase();
				const tags = (activity.tags || []).map((t) => t.toLowerCase());
				const suitable = (activity.suitableFor || []).map((s) => s.toLowerCase());
				const desc = (activity.desc || "").toLowerCase();
				keywords.forEach((kw) => {
					maxScore += 29;
					if (title.includes(kw)) score += 10;
					if (tags.some((t) => t.includes(kw) || kw.includes(t))) score += 7;
					if (suitable.some((s) => s.includes(kw) || kw.includes(s))) score += 8;
					if (desc.includes(kw)) score += 4;
				});
				return maxScore > 0 ? Math.min(100, Math.round(score / maxScore * 100)) : 0;
			}
			function getMatchLevel(score) {
				if (score === null) return null;
				if (score >= 50) return "high";
				if (score >= 25) return "medium";
				return "low";
			}
			function getMatchText(score) {
				if (score === null) return "";
				if (score >= 50) return `⭐ 高度匹配 ${score}%`;
				if (score >= 25) return `🔹 中度匹配 ${score}%`;
				return `匹配度 ${score}%`;
			}
			function getCategoryIcon(category, tags) {
				const tagText = (tags || []).join("").toLowerCase();
				if (/鬼畜|黄绿合战|音mad|鬼畜调教|鸡你太美|唱跳|rap|篮球/.test(tagText) || category === "鬼畜") return {
					icon: "🏀",
					label: "鸡你太美",
					bg: "#fff1f0",
					color: "#f5222d"
				};
				return {
					"游戏": {
						icon: "🎮",
						label: "游戏",
						bg: "#f0f5ff",
						color: "#2f54eb"
					},
					"动画": {
						icon: "🎬",
						label: "动画",
						bg: "#fff0f6",
						color: "#eb2f96"
					},
					"影视": {
						icon: "🎥",
						label: "影视",
						bg: "#fff7e6",
						color: "#fa8c16"
					},
					"音乐": {
						icon: "🎵",
						label: "音乐",
						bg: "#f9f0ff",
						color: "#722ed1"
					},
					"知识": {
						icon: "📚",
						label: "知识",
						bg: "#e6fffb",
						color: "#13c2c2"
					},
					"美食": {
						icon: "🍜",
						label: "美食",
						bg: "#fcffe6",
						color: "#a0d911"
					},
					"亲子": {
						icon: "👨‍👩‍👧",
						label: "亲子",
						bg: "#fcffe6",
						color: "#a0d911"
					},
					"科技": {
						icon: "💻",
						label: "科技",
						bg: "#f0f0f0",
						color: "#595959"
					},
					"综合": {
						icon: "✨",
						label: "综合",
						bg: "#e6f7ff",
						color: "#1890ff"
					}
				}[category] || {
					icon: "📌",
					label: category,
					bg: "#f0f0f0",
					color: "#595959"
				};
			}
			function getRewardWeight(activity) {
				return {
					"固定奖金": 5,
					"现金瓜分": 4,
					"混合": 3,
					"流量扶持": 2,
					"游戏道具": 1,
					"周边抽奖": 1
				}[activity.rewardType] || 0;
			}
			async function fetchRawActivities(fetchOne) {
				const first = await fetchOne(1);
				if (first.code !== 0) throw new Error(first.message || "API错误");
				const total = first.data?.page?.total || 0;
				const totalPages = Math.ceil(total / PAGE_SIZE);
				let items = [...first.data?.list || []];
				if (totalPages > 1) {
					const promises = [];
					for (let pn = 2; pn <= totalPages; pn++) promises.push(fetchOne(pn));
					(await Promise.all(promises)).forEach((p) => {
						if (p.code === 0 && p.data?.list) items = items.concat(p.data.list);
					});
				}
				return items;
			}
			async function nodeFetchOne(pn) {
				const url = `${API_URL}?pn=${pn}&ps=${PAGE_SIZE}&web_location=${WEB_LOCATION}`;
				const resp = await fetch(url, {
					headers: {
						"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
						"Referer": "https://www.bilibili.com/"
					},
					signal: AbortSignal.timeout(1e4)
				});
				if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
				return resp.json();
			}
			function browserFetchOne(pn) {
				const url = `${API_URL}?pn=${pn}&ps=${PAGE_SIZE}&web_location=${WEB_LOCATION}`;
				return fetch(url, { credentials: "include" }).then((r) => r.json());
			}
			function transformActivities(items) {
				const list = items.map((item, index) => transformActivity(item, index));
				refineDynamicCategories(list);
				return list;
			}
			function refineDynamicCategories(list) {
				const unmatched = list.filter((a) => a._unclassified);
				if (unmatched.length === 0) return list;
				const freq = new Map();
				unmatched.forEach((a) => (a.tags || []).forEach((t) => {
					const key = String(t).trim();
					if (!key || CLUSTER_TAG_BLOCKLIST.test(key)) return;
					freq.set(key, (freq.get(key) || 0) + 1);
				}));
				const dynamicCats = new Map(Array.from(freq.entries()).filter(([, n]) => n >= DYNAMIC_CATEGORY_THRESHOLD).sort((x, y) => y[1] - x[1]));
				unmatched.forEach((a) => {
					const hits = (a.tags || []).map((t) => String(t).trim()).filter((t) => dynamicCats.has(t)).sort((x, y) => dynamicCats.get(y) - dynamicCats.get(x));
					a.categories = hits.length ? hits : [FALLBACK_CATEGORY];
					a.category = a.categories[0];
					const text = ((a.tags || []).join("") + a.title).toLowerCase();
					a.submitZone = inferSubmitZone(a.category);
					a.difficulty = inferDifficulty(text, a.category);
					a.competition = inferCompetition(a.category, a.tags);
					a.suitableFor = inferSuitableFor(text, a.category);
					delete a._unclassified;
				});
				list.forEach((a) => {
					if ("_unclassified" in a) delete a._unclassified;
				});
			}
			function transformActivity(item, index) {
				const labels = item.hot_labels || [];
				const name = item.name || "";
				const text = (labels.join("") + name).toLowerCase();
				const ruleCats = inferCategories(text);
				const categories = ruleCats.length ? ruleCats : [FALLBACK_CATEGORY];
				const primaryCategory = categories[0];
				return {
					id: item.id || index + 1,
					title: name,
					category: primaryCategory,
					categories,
					_unclassified: ruleCats.length === 0,
					tags: labels,
					startDate: item.stime ? formatTimestamp(item.stime) : "",
					endDate: item.etime ? formatTimestamp(item.etime) : "",
					rewardType: inferRewardType(text),
					rewardDesc: labels.filter((l) => /奖金|瓜分|奖励|激励|扶持|周边|抽奖|材料|道具/.test(l)).join("、") || "详见活动页面",
					submitZone: inferSubmitZone(primaryCategory),
					submitTag: `#${name.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "") || "活动"}#`,
					url: item.act_url || "",
					cover: item.cover || "",
					difficulty: inferDifficulty(text, primaryCategory),
					competition: inferCompetition(primaryCategory, labels),
					suitableFor: inferSuitableFor(text, primaryCategory),
					desc: `${name}活动，${labels.join("、")}。详见活动页面。`,
					_stime: item.stime,
					_etime: item.etime
				};
			}
			function inferCategories(text) {
				const t = String(text || "").toLowerCase();
				const cats = [];
				for (const rule of CATEGORY_RULES) if (rule.patterns.some((p) => t.includes(p.toLowerCase()))) cats.push(rule.name);
				return cats;
			}
			function inferRewardType(text) {
				if (/瓜分/.test(text)) return "现金瓜分";
				if (/奖金|奖金池|万奖金/.test(text)) return "固定奖金";
				if (/流量扶持|流量激励|曝光/.test(text)) return "流量扶持";
				if (/道具|材料|战力|星声|游戏内/.test(text)) return "游戏道具";
				if (/周边|抽奖|贝壳金/.test(text)) return "周边抽奖";
				return "混合";
			}
			function inferDifficulty(text, category) {
				if (/宅舞|舞蹈|cosplay|绘画|手书|同人|调教|编曲|原创音乐|鬼畜|调音/.test(text)) return "高";
				if (/品牌合作|海尔|方程豹|高能净界/.test(text)) return "高";
				if (category === "游戏") return "中";
				if (/征稿|有奖|激励|瓜分|扶持/.test(text)) return "低";
				return "低";
			}
			function inferCompetition(category, labels) {
				if (category === "游戏" && /原神|崩坏|星穹|鸣潮|永劫|蛋仔/.test(labels.join(""))) return "高";
				if (category === "游戏") return "中";
				if (category === "综合") return "中";
				return "低";
			}
			function inferSubmitZone(category) {
				return {
					"游戏": "游戏区",
					"影视": "影视区",
					"音乐": "音乐区",
					"知识": "知识区",
					"动画": "动画区",
					"美食": "美食区",
					"亲子": "生活区",
					"科技": "科技区",
					"综合": "生活区/综合",
					"鬼畜": "鬼畜区"
				}[category] || "生活区";
			}
			function inferSuitableFor(text, category) {
				const result = [];
				if (/解说|吐槽|盘点|混剪|剪辑/.test(text)) result.push("解说", "剪辑", "混剪", "盘点");
				if (/攻略/.test(text)) result.push("攻略");
				if (/vlog|日常|生活|旅行/.test(text)) result.push("vlog", "生活", "日常", "旅行");
				if (/美食|料理|做饭|烘焙|探店/.test(text)) result.push("美食", "做饭", "探店");
				if (/音乐|MV|唱歌|原创/.test(text)) result.push("音乐", "唱歌", "MV");
				if (/舞蹈|宅舞|直拍|饭拍/.test(text)) result.push("舞蹈", "直拍");
				if (/科普|知识|科学|历史|人文|诺贝尔/.test(text)) result.push("科普", "知识", "历史");
				if (/手工|DIY|折纸|粘土/.test(text)) result.push("手工", "DIY", "教程");
				if (/播客|单口|开麦|聊天/.test(text)) result.push("播客", "单口", "聊天", "分享");
				if (/cosplay|绘画|同人|手书/.test(text)) result.push("cosplay", "绘画", "同人");
				if (/鬼畜|调音/.test(text)) result.push("鬼畜", "调音");
				if (/赛车|体育|赛事/.test(text)) result.push("赛车", "体育", "赛事");
				if (/亲子|家庭|育儿/.test(text)) result.push("亲子", "家庭", "育儿");
				if (/影视|电影|电视剧|漫威/.test(text)) result.push("影视", "电影", "电视剧");
				if (category === "游戏") result.push("游戏", "解说");
				if (/二创|同人/.test(text)) result.push("二创");
				return [...new Set(result)];
			}
			const BAFCore = {
				API_URL,
				PAGE_SIZE,
				WEB_LOCATION,
				CATEGORY_RULES,
				FALLBACK_CATEGORY,
				DYNAMIC_CATEGORY_THRESHOLD,
				CLUSTER_TAG_BLOCKLIST,
				esc,
				isSafeHttpUrl,
				today,
				debounce,
				daysLeft,
				formatDate,
				formatDateShort,
				formatTimestamp,
				calcMatch,
				getMatchLevel,
				getMatchText,
				getCategoryIcon,
				getRewardWeight,
				fetchRawActivities,
				nodeFetchOne,
				browserFetchOne,
				transformActivities,
				transformActivity,
				refineDynamicCategories,
				inferCategories,
				inferRewardType,
				inferDifficulty,
				inferCompetition,
				inferSubmitZone,
				inferSuitableFor
			};
			global.BAFCore = BAFCore;
			if (typeof module !== "undefined" && module.exports) module.exports = BAFCore;
		})(typeof window !== "undefined" ? window : globalThis);
	}))();
	var changelog_default = [
		{
			"version": "1.3.0",
			"notes": ["分类筛选支持多选，可同时选动画、影视等多个分类，点「全部」清空"]
		},
		{
			"version": "1.2.6",
			"notes": ["筛选条件默认展开，打开面板就能看到分类/时间/奖励"]
		},
		{
			"version": "1.2.5",
			"notes": ["筛选条件新增「只看收藏」，与分类/时间/奖励并列", "面板标题 logo 改为内联图片，修复偶发不显示"]
		},
		{
			"version": "1.2.3",
			"notes": [
				"收藏保存失败时自动回滚，星标不再「假亮」",
				"筛选条件跨页面实时同步",
				"筛选区布局重排，停靠面板下不再错位"
			]
		},
		{
			"version": "1.2.0",
			"notes": ["新增右侧停靠面板：边看原列表边筛选，收起后可从右缘唤回", "分类支持自动聚类：B站新开领域的活动成批出现时会自己长出分类按钮"]
		}
	];
	var icon48_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAeOSURBVGhD7ZlfbFPXHcf72Mc+Tn1AfSNSlSYx0NLWG9m6drST2qgpAg0GqGOEDJWmxImvEyf+A86/OjjBIYxk9k0cOw6OE4cJiaBUDSKFhImqo1Wgq0AIQZNRVrqhqkmFer7TOdfXvvfcP84S4vZhP+nzkOvj8/v8zjn3+N6Txx77f2gDLvFx2MVSFfViKVziE3zbn0TgoFgAmygQe/gT2EXA3gcIaRz9QJ1MBKiPgNRHrhFntBl10WK+r7wFG2VbSCA1oWuopdIy5vIM5wDQIEGc0XnSGA3AJf6Mz7FqQWyhKlITmkdNGGby39pD+OzdDtytOaErj4Yo0ChBGqMLcMXcdGD4fI8siK13M7GFbjLxHPJ01N/bVoGyst9he/lOfCuEDeXhigLuGIO4Y/NwRXfzuVccdNRhS4svQf7DKj+Tlxnafwg3nL142BAxlGd4YoA3BuKNBXiHZQWdUlITFo3kb9lPYELoRI/QBkHwZti/v0ZVwN69VarPKd11bRh3BjHb2IOH7mhGHt5B4NAgyOHByRXtXEzeFp7k5e/be5ESjsAn+DRSMna7B+XlOzIFVFc3aNoo8TgOY9gZwJxHZPI4TInTIm7ClVjeDU5s4bhSfsEeYuJ8ciOqqhzYs+cAmw3+MzMGnO24740AvjiDNMWn/+ebGwdDglL+q9oetAvNmmSrBZ2RW94w0DQENA+BNA8d5x0NAwf/UqaUf1gb1sg7HNqkjwq5b19dEx74oqwANJ8EaRmq4l01wdZ9dXqPT6/5WaFbk0TikM61R4XU90ee40weLbSAkwtoy3E/sO2S220u27t0EuSHSVc3k2e0JkDeHzbeXqUtU/sL+8AegstxWNN5Ppjz9Wfk0ZYAaUsYzwKpCTfz8vKP1F+FgKbz1abX6VfJSwyDtA3HeXcW7DFBR54y48j/MppwH9PI4/1huowWNNsqqRU3GsnTx4N/1J3QJFhtZrw9GnmGnxaR2KYqADWi20iePts8qAtrElC83lbNtVwot2CH4EWyr0LThnKrqV9XHu1JkPYRUVUAqQ1fM5KXn+d7fI2qBK0tAczOfp75e2TkNG5cv44bF3djIrFLwduYOHsaExPncOHCDJLJU5nvTKYqgetW9HS+p+7b4zKUZwX4h7/JLKP0K6CpPH2WnztXDme9O5OEys/OzqK09NeM8fFxsLh3lEllmHewy7TtmjVrGH19UVy+/PdM27m/varue+ItoH1IV55xJAn4kwVSAXbxqVzyaMsmoqN642Mfk6LSstTAwIBUwL/+rC7g7tLaZvqeel26FvEby1MCw6VyAaWm8pTjTWqpm68D5HvmkEgkmNDi4qIk9eU7y2+rZLjBRH4ECCSlFx9SK24zladvUgMOdednrcBVvyShjH+f1IpQvjJoS/uhfK7zndPVxvIdlKQgFSCI+0zl6Stg7yGpU5qo2gqUpWmpAO6GgfthYK5aK6HkToXUjnK7Wt1PhRX4jGufqjORpzMw4paX0G5TecqRDqnTMUVSmbCOLOUTK/CxAuVnS+lnsNVYvmMU6JQLoIdOZvL0HdbTD1z9FRDXSdzDJZ62AkM/B/qsagatwFS6zVL6ORYxkR/N3gNwiAWm8vIL+JkKaVR3KpJusQLnuVHnxXkupduZ9XNxh7l85yhI58hm+XfgiZzy9PSgszMr2Z1GmZRC5XhhHnkWzPqhy8dEHkdTQFcqe7JH6iLzpvLyscepA+pEPF9YgTM6y0fmVLoN/z0lH+3KKU+OphYQSGVPLEjDgMjLX9rXhGB5JYJvZenetg/3pl7WJuX51ApMWoEPFVzRacfxn8svIVRRieD2dxDcIXGptl098kFawOhkRp4VUB/ZzI88lS8oKNSwYd0zuDbxvCb5Srlz8UW8tKlIky+444BKnhUQHNunKoC9jTmjC8plQ0ec70xZxOiJ5zQSy+X8yY2sTz5PpgCFPIJjwPHUU6oCaJDGaFy55s0KkPnj9pIVzQYd9YN7LZp+VQX8/oBKnnSNTfPuLOCKFitv2KUUIEML+SD6HBavvqiR1IOOeC7x1ypj+CduY7b97ezId40Bx1JlvHsmiDsWWE4BSra+UYx253p0ebXs3FKiac/j2FOEB5MW4M5t6Znpzi5g+lkgacMPXWMp3lkV9B8NxB1boAetwS3LK2AlnO8tAWYswIz0CM7iu3j6mgU/TD37KSY3mR8zwhNz01Pi4JY/aRKsJu7+C1lpk/gi8iR4Z00Qz2Aq3wUsTtHR3wV8xyun42tfZiZwaYP+2ZAcdFttLvvDPJ9ktSh75ZmsnF4RimUksc74RpZjU8kLHXyi1cJdWZSVuxLn7GncBq4oCpgukR6lzWLt2kI3n2i12FmmKEDefeQl83W6BrobZQqw5P4/Wj4LKCqUl1B6+Shl5aKUy+jCOulEwizyWQAl3lysljaAzFjO8K66ke8C6CzcOyv/DuhDZizf5NyB5Mh3AZQNlkKM+vVngo78kuVp/BgFyNBtle5MXUIREq3F42TGspH3yxlr1z5dSotYKusL17e8aX2lb+svXo2++9rWczzbf/nboTetv+l7oWSjn/+uOU9LJ3A68V+nF3g4idVIqgAAAABJRU5ErkJggg==";
	(function() {
		"use strict";
		const META = {
			version: "1.3.0",
			changelog: changelog_default.slice(0, 5)
		};
		const LOGO_HTML = `<img src="${icon48_default}" class="baf-title-logo" alt="logo">`;
		const style = document.createElement("style");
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
		let activities = [];
		let settings = {
			videoType: "",
			favorites: [],
			panelDocked: false,
			panelHidden: false,
			filtersExpanded: true,
			filtersExpandedTouched: false,
			filters: {
				categories: [],
				time: "all",
				reward: "all",
				difficulty: "all",
				search: "",
				sort: "days-asc",
				onlyFav: false
			}
		};
		const STORAGE_KEY = "baf_settings";
		const { esc, isSafeHttpUrl, debounce, daysLeft, formatDate, calcMatch, getMatchLevel, getMatchText, getCategoryIcon, fetchRawActivities, browserFetchOne, transformActivities } = BAFCore;
		let favMap = new Map();
		function refreshFavMap() {
			favMap = new Map((settings.favorites || []).map((f) => [f.id, f]));
		}
		function toggleFav(id) {
			const prev = Array.isArray(settings.favorites) ? settings.favorites : [];
			let next;
			if (prev.some((f) => f.id === id)) next = prev.filter((f) => f.id !== id);
			else {
				const a = activities.find((x) => x.id === id);
				if (!a) return;
				next = prev.concat([{
					id: a.id,
					title: a.title,
					url: a.url,
					endDate: a.endDate
				}]);
			}
			settings.favorites = next;
			refreshFavMap();
			renderActivityList();
			if (!saveSettings()) {
				settings.favorites = prev;
				refreshFavMap();
				renderActivityList();
				showToast("收藏保存失败：本地存储不可写", "error");
			}
		}
		let toastTimer = null;
		function showToast(text, type) {
			if (!document.body) return;
			let el = document.getElementById("baf-toast");
			if (!el) {
				el = document.createElement("div");
				el.id = "baf-toast";
				document.body.appendChild(el);
			}
			el.className = "baf-toast show" + (type === "error" ? " baf-toast-error" : "");
			el.textContent = text;
			clearTimeout(toastTimer);
			toastTimer = setTimeout(() => {
				el.className = "baf-toast";
			}, 3200);
		}
		function saveVersionMarker() {
			try {
				localStorage.setItem("baf_last_version", META.version);
			} catch (e) {}
		}
		function checkUpdateNotice() {
			if (!META.version || !document.body) return;
			let last = null;
			try {
				last = localStorage.getItem("baf_last_version");
			} catch (e) {}
			if (last === null) return saveVersionMarker();
			if (last === META.version) return;
			const entry = (META.changelog || []).find((c) => c && c.version === META.version);
			const notes = entry && Array.isArray(entry.notes) ? entry.notes.filter((n) => typeof n === "string") : [];
			if (!notes.length) return saveVersionMarker();
			renderUpdateNotice(notes, entry.date);
		}
		function renderUpdateNotice(notes, date) {
			if (document.getElementById("baf-update-notice")) return;
			const box = document.createElement("div");
			box.id = "baf-update-notice";
			box.className = "baf-update-notice";
			box.innerHTML = `
      <div class="baf-un-title">✨ 已更新到 v${esc(META.version)}</div>
      ${date ? `<div class="baf-un-date">${esc(String(date))}</div>` : ""}
      <ul>${notes.slice(0, 4).map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      <button type="button" class="baf-un-btn">知道了</button>
    `;
			box.querySelector(".baf-un-btn").addEventListener("click", () => {
				box.remove();
				saveVersionMarker();
			});
			document.body.appendChild(box);
		}
		function applyDarkMode() {
			let dark = false;
			try {
				let lum = null;
				for (const el of [document.body, document.documentElement]) {
					if (!el) continue;
					const bg = getComputedStyle(el).backgroundColor;
					const m = bg && bg.match(/rgba?\(([^)]+)\)/);
					if (!m) continue;
					const p = m[1].split(",").map((s) => parseFloat(s));
					if (p.length < 3) continue;
					if (p.length >= 4 && p[3] === 0) continue;
					lum = p[0] * .299 + p[1] * .587 + p[2] * .114;
					break;
				}
				if (lum !== null) dark = lum < 128;
				else dark = String(getComputedStyle(document.documentElement).colorScheme || "").toLowerCase().includes("dark");
			} catch (e) {}
			document.documentElement.classList.toggle("baf-dark", dark);
		}
		function normalizeFilters(raw) {
			const filters = {
				categories: [],
				time: "all",
				reward: "all",
				difficulty: "all",
				search: "",
				sort: "days-asc",
				onlyFav: false,
				...raw || {}
			};
			if (!Array.isArray(filters.categories)) filters.categories = filters.category && filters.category !== "all" ? [filters.category] : [];
			delete filters.category;
			return filters;
		}
		function loadSettings() {
			try {
				const saved = localStorage.getItem(STORAGE_KEY);
				if (saved) {
					const parsed = JSON.parse(saved);
					settings = {
						...settings,
						...parsed
					};
					settings.filters = normalizeFilters(settings.filters);
					if (!(parsed && parsed.filtersExpandedTouched)) settings.filtersExpanded = true;
					if (!settings.favorites) settings.favorites = [];
				}
			} catch (e) {
				console.warn("读取设置失败", e);
			}
		}
		function saveSettings() {
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
				return true;
			} catch (e) {
				console.warn("保存设置失败", e);
				return false;
			}
		}
		async function fetchActivities() {
			const items = await fetchRawActivities(browserFetchOne);
			return transformActivities(items);
		}
		function filterActivities() {
			let list = [...activities];
			const f = settings.filters;
			if (f.categories.length) list = list.filter((a) => (a.categories || [a.category]).some((c) => f.categories.includes(c)));
			if (f.time !== "all") list = list.filter((a) => {
				const days = daysLeft(a.endDate);
				if (f.time === "week") return days >= 0 && days <= 7;
				if (f.time === "month") return days >= 0 && days <= 30;
				if (f.time === "long") return days > 30;
				return true;
			});
			if (f.reward !== "all") list = list.filter((a) => a.rewardType === f.reward);
			if (f.onlyFav) list = list.filter((a) => favMap.has(a.id));
			if (f.search) {
				const kw = f.search.toLowerCase();
				list = list.filter((a) => (a.title || "").toLowerCase().includes(kw) || (a.tags || []).some((t) => t.toLowerCase().includes(kw)) || (a.desc || "").toLowerCase().includes(kw));
			}
			list = list.filter((a) => daysLeft(a.endDate) >= -1);
			if (f.sort === "days-asc") list.sort((a, b) => daysLeft(a.endDate) - daysLeft(b.endDate));
			else if (f.sort === "days-desc") list.sort((a, b) => daysLeft(b.endDate) - daysLeft(a.endDate));
			else if (f.sort === "match-desc") {
				const matchCache = new Map(list.map((a) => [a.id, calcMatch(a, settings.videoType) || 0]));
				list.sort((a, b) => (matchCache.get(b.id) || 0) - (matchCache.get(a.id) || 0));
			} else if (f.sort === "fav-first") list.sort((a, b) => (favMap.has(b.id) ? 1 : 0) - (favMap.has(a.id) ? 1 : 0) || daysLeft(a.endDate) - daysLeft(b.endDate));
			return list;
		}
		function renderFilterSummary() {
			const el = document.getElementById("baf-filter-summary-text");
			if (!el) return;
			const f = settings.filters;
			const timeText = {
				week: "本周截止",
				month: "本月截止",
				long: "长期"
			}[f.time];
			const parts = [];
			if (f.categories.length) parts.push(`分类:<strong>${esc(f.categories.join("、"))}</strong>`);
			if (timeText) parts.push(`时间:<strong>${timeText}</strong>`);
			if (f.reward !== "all") parts.push(`奖励:<strong>${esc(f.reward)}</strong>`);
			if (f.search) parts.push(`搜索:<strong>${esc(f.search)}</strong>`);
			if (f.onlyFav) parts.push("<strong>只看收藏</strong>");
			el.innerHTML = parts.length ? parts.join(" · ") : "未添加筛选";
		}
		function getAllCategories() {
			const set = new Set();
			activities.forEach((a) => (a.categories || [a.category]).forEach((c) => set.add(c)));
			return Array.from(set);
		}
		function findActivityContainer() {
			const listView = document.querySelector(".list-view");
			if (listView) return listView;
			for (const sel of [
				".activity-list",
				"[class*=\"activity-list\"]",
				"[class*=\"ActivityList\"]",
				".list-container",
				"#app"
			]) {
				const el = document.querySelector(sel);
				if (el) return el;
			}
			return null;
		}
		function renderToolbar() {
			if (document.getElementById("baf-toolbar")) return;
			const categories = getAllCategories();
			const toolbar = document.createElement("div");
			toolbar.id = "baf-toolbar";
			toolbar.className = "bili-activity-filter-toolbar";
			toolbar.innerHTML = `
      <div class="baf-header">
        <div class="baf-title">${LOGO_HTML} B站活动筛选助手${META.version ? `<span class="baf-ver">v${esc(META.version)}</span>` : ""}</div>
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
          <button type="button" class="baf-chip-btn ${settings.filters.onlyFav ? "active" : ""}" id="baf-fav-toggle" title="只看收藏的活动">${settings.filters.onlyFav ? "⭐ 只看收藏" : "☆ 只看收藏"}</button>
          <button type="button" class="baf-chip-btn ${settings.filtersExpanded ? "open" : ""}" id="baf-filter-toggle" aria-expanded="${settings.filtersExpanded ? "true" : "false"}">筛选条件 <span class="baf-toggle-arrow">▾</span></button>
        </div>
      </div>
      <div class="baf-filter-expandable ${settings.filtersExpanded ? "open" : ""}" id="baf-filter-expandable">
        <div class="baf-filter-row">
          <span class="baf-filter-label" title="可多选，点「全部」清空">分类</span>
          <div class="baf-filter-btns" id="baf-cat-btns">
            <span class="baf-filter-btn ${!settings.filters.categories.length ? "active" : ""}" data-cat="all">全部</span>
            ${categories.map((c) => `<span class="baf-filter-btn ${settings.filters.categories.includes(c) ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</span>`).join("")}
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">时间</span>
          <div class="baf-filter-btns" id="baf-time-btns">
            <span class="baf-filter-btn ${settings.filters.time === "all" ? "active" : ""}" data-time="all">全部</span>
            <span class="baf-filter-btn ${settings.filters.time === "week" ? "active" : ""}" data-time="week">本周截止</span>
            <span class="baf-filter-btn ${settings.filters.time === "month" ? "active" : ""}" data-time="month">本月截止</span>
            <span class="baf-filter-btn ${settings.filters.time === "long" ? "active" : ""}" data-time="long">长期</span>
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">奖励</span>
          <div class="baf-filter-btns" id="baf-reward-btns">
            <span class="baf-filter-btn ${settings.filters.reward === "all" ? "active" : ""}" data-reward="all">全部</span>
            <span class="baf-filter-btn ${settings.filters.reward === "现金瓜分" ? "active" : ""}" data-reward="现金瓜分">现金瓜分</span>
            <span class="baf-filter-btn ${settings.filters.reward === "固定奖金" ? "active" : ""}" data-reward="固定奖金">固定奖金</span>
            <span class="baf-filter-btn ${settings.filters.reward === "流量扶持" ? "active" : ""}" data-reward="流量扶持">流量扶持</span>
            <span class="baf-filter-btn ${settings.filters.reward === "游戏道具" ? "active" : ""}" data-reward="游戏道具">游戏道具</span>
            <span class="baf-filter-btn ${settings.filters.reward === "周边抽奖" ? "active" : ""}" data-reward="周边抽奖">周边抽奖</span>
          </div>
        </div>
        <div class="baf-filter-row">
          <span class="baf-filter-label">收藏</span>
          <div class="baf-filter-btns" id="baf-fav-btns">
            <span class="baf-filter-btn ${!settings.filters.onlyFav ? "active" : ""}" data-only-fav="0">全部</span>
            <span class="baf-filter-btn ${settings.filters.onlyFav ? "active" : ""}" data-only-fav="1">⭐ 只看收藏</span>
          </div>
        </div>
      </div>
      <div class="baf-search-row">
        <input type="text" class="baf-search-input" id="baf-search" placeholder="搜索活动名称、标签..." value="${esc(settings.filters.search || "")}" />
        <input type="text" class="baf-video-type-input" id="baf-video-type" placeholder="我的视频类型（如：影视解说）" value="${esc(settings.videoType || "")}" />
        <select class="baf-select" id="baf-sort">
          <option value="days-asc" ${settings.filters.sort === "days-asc" ? "selected" : ""}>截止时间（近→远）</option>
          <option value="fav-first" ${settings.filters.sort === "fav-first" ? "selected" : ""}>收藏优先</option>
          <option value="days-desc" ${settings.filters.sort === "days-desc" ? "selected" : ""}>截止时间（远→近）</option>
          <option value="match-desc" ${settings.filters.sort === "match-desc" ? "selected" : ""}>匹配度（高→低）</option>
        </select>
      </div>
    `;
			const container = findActivityContainer();
			if (container) container.insertBefore(toolbar, container.firstChild);
			else document.body.appendChild(toolbar);
			bindToolbarEvents();
		}
		function renderActivityList() {
			renderFilterSummary();
			let listContainer = document.getElementById("baf-activity-list");
			if (!listContainer) {
				listContainer = document.createElement("div");
				listContainer.id = "baf-activity-list";
				listContainer.className = "baf-activity-list";
				const toolbar = document.getElementById("baf-toolbar");
				if (toolbar && toolbar.parentNode) toolbar.parentNode.insertBefore(listContainer, toolbar.nextSibling);
			}
			const list = filterActivities();
			document.getElementById("baf-total").textContent = activities.length;
			document.getElementById("baf-active").textContent = activities.filter((a) => daysLeft(a.endDate) >= 0).length;
			document.getElementById("baf-ending").textContent = activities.filter((a) => {
				const d = daysLeft(a.endDate);
				return d >= 0 && d <= 7;
			}).length;
			document.getElementById("baf-result").textContent = list.length;
			if (list.length === 0) {
				listContainer.innerHTML = "<div class=\"baf-empty\">🔍 没有找到符合条件的活动，试试调整筛选条件</div>";
				return;
			}
			const catColors = {
				"综合": "#e6f7ff,#1890ff",
				"游戏": "#f0f5ff,#2f54eb",
				"影视": "#fff7e6,#fa8c16",
				"音乐": "#f9f0ff,#722ed1",
				"知识": "#e6fffb,#13c2c2",
				"动画": "#fff0f6,#eb2f96",
				"美食": "#fcffe6,#a0d911",
				"亲子": "#fcffe6,#a0d911",
				"科技": "#f0f0f0,#595959",
				"生活": "#f6ffed,#52c41a",
				"鬼畜": "#fff1f0,#f5222d"
			};
			listContainer.innerHTML = list.map((a) => {
				const days = daysLeft(a.endDate);
				const match = calcMatch(a, settings.videoType);
				const matchLevel = getMatchLevel(match);
				const isHighMatch = matchLevel === "high";
				const isEndingSoon = days >= 0 && days <= 7;
				const isFav = favMap.has(a.id);
				const daysClass = days <= 7 ? "baf-days-urgent" : days <= 30 ? "baf-days-normal" : "baf-days-long";
				const daysText = days < 0 ? "已结束" : days === 0 ? "今天截止" : `剩余${days}天`;
				const catIcon = getCategoryIcon(a.category, a.tags);
				const matchBadge = match === null ? "" : matchLevel === "high" ? `<span class="baf-badge baf-badge-match" style="display:inline-block;">⭐ 高度匹配 ${match}%</span>` : matchLevel === "medium" ? `<span class="baf-badge baf-badge-mid" style="display:inline-block;">🔹 中度匹配 ${match}%</span>` : `<span class="baf-badge baf-badge-low" style="display:inline-block;">匹配度 ${match}%</span>`;
				return `
        <div class="baf-activity-item ${isHighMatch ? "baf-high-match" : ""} ${isFav ? "is-fav" : ""}" data-url="${esc(a.url)}" data-id="${Number(a.id) || 0}">
          <button class="baf-fav-btn ${isFav ? "active" : ""}" title="${isFav ? "取消收藏" : "收藏此活动"}">${isFav ? "⭐" : "☆"}</button>
          ${isEndingSoon ? `<div class="baf-ending-wrap"><span class="baf-ending-badge">⏰ ${days === 0 ? "今天截止" : `${days}天后截止`}</span></div>` : ""}
          <div class="baf-cat-badge" style="background:${catIcon.bg};color:${catIcon.color};" title="${esc(catIcon.label)}">${catIcon.icon}</div>
          <div class="baf-activity-item-title">${esc(a.title)}</div>
          <div class="baf-activity-item-cats">
            ${(a.categories || [a.category]).map((c) => {
					const colors = (catColors[c] || "#f0f0f0,#595959").split(",");
					return `<span class="baf-cat-tag" style="background:${colors[0]};color:${colors[1]};">${esc(c)}</span>`;
				}).join("")}
          </div>
          <div class="baf-activity-item-tags">
            ${(a.tags || []).slice(0, 4).map((t) => `<span class="baf-activity-item-tag">${esc(t)}</span>`).join("")}
          </div>
          <div class="baf-activity-item-info">
            📅 ${formatDate(a.startDate)} - ${formatDate(a.endDate)}<br>
            🏷️ ${esc(a.submitTag)}<br>
            📂 ${esc(a.submitZone)}
          </div>
          <div class="baf-activity-item-reward">💰 ${esc(a.rewardType)}：${esc(a.rewardDesc)}</div>
          ${matchBadge ? `<div class="baf-match-wrap">${matchBadge}</div>` : ""}
          <div class="baf-activity-item-footer">
            <span class="${daysClass}">${daysText}</span>
            ${isSafeHttpUrl(a.url) ? "<span style=\"color:#fb7299;\">点击投稿 →</span>" : ""}
          </div>
        </div>
      `;
			}).join("");
			listContainer.querySelectorAll(".baf-activity-item").forEach((item) => {
				item.addEventListener("click", (e) => {
					if (e.target.classList && e.target.classList.contains("baf-fav-btn")) {
						e.stopPropagation();
						toggleFav(Number(item.dataset.id));
						return;
					}
					const url = item.dataset.url;
					if (isSafeHttpUrl(url)) window.open(url, "_blank");
				});
			});
		}
		function updateTopOffset() {
			let offset = 0;
			const consider = (el) => {
				if (!el) return;
				const cs = getComputedStyle(el);
				if (cs.display === "none" || cs.visibility === "hidden") return;
				const r = el.getBoundingClientRect();
				if (r.top > 4 || r.height < 40 || r.height > 120) return;
				if (r.width < window.innerWidth * .6) return;
				offset = Math.max(offset, r.bottom);
			};
			for (const sel of [
				".bili-header__bar",
				".bili-header-bar",
				"#bili-header .nav-bar",
				".bili-header-container .bili-header-bar"
			]) consider(document.querySelector(sel));
			if (!offset) document.querySelectorAll("header, [class*=\"header\"], [id*=\"header\"], [class*=\"nav-bar\"], [id*=\"nav\"]").forEach(consider);
			if (!offset) document.querySelectorAll("body > *, body > * > *").forEach(consider);
			document.documentElement.style.setProperty("--baf-top-offset", Math.round(offset) + "px");
		}
		function applyLayout() {
			updateTopOffset();
			const toolbar = document.getElementById("baf-toolbar");
			const list = document.getElementById("baf-activity-list");
			if (!toolbar || !list) return;
			const dockedOpen = !!settings.panelDocked && !settings.panelHidden;
			const dockBtn = document.getElementById("baf-dock-btn");
			const undockBtn = document.getElementById("baf-undock-btn");
			const closeBtn = document.getElementById("baf-close-btn");
			if (dockBtn) dockBtn.style.display = settings.panelDocked ? "none" : "";
			if (undockBtn) undockBtn.style.display = settings.panelDocked ? "" : "none";
			if (closeBtn) closeBtn.style.display = settings.panelDocked ? "" : "none";
			if (settings.panelDocked) {
				let panel = document.getElementById("baf-panel");
				if (!panel) {
					panel = document.createElement("div");
					panel.id = "baf-panel";
					panel.className = "baf-panel";
					document.body.appendChild(panel);
				}
				panel.appendChild(toolbar);
				panel.appendChild(list);
				document.body.classList.remove("baf-hide-original");
			} else {
				const panel = document.getElementById("baf-panel");
				if (panel) panel.remove();
				const container = findActivityContainer();
				if (container) container.insertBefore(toolbar, container.firstChild);
				else document.body.appendChild(toolbar);
				toolbar.parentNode.insertBefore(list, toolbar.nextSibling);
				document.body.classList.add("baf-hide-original");
			}
			document.body.classList.toggle("baf-panel-open", dockedOpen);
			renderFab();
		}
		function renderFab() {
			let fab = document.getElementById("baf-fab");
			if (!fab) {
				fab = document.createElement("button");
				fab.type = "button";
				fab.id = "baf-fab";
				fab.className = "baf-fab";
				fab.title = "打开活动筛选面板";
				fab.textContent = "筛选助手";
				fab.addEventListener("click", () => {
					settings.panelHidden = false;
					saveSettings();
					applyLayout();
				});
				document.body.appendChild(fab);
			}
			document.body.classList.toggle("baf-fab-show", !!settings.panelDocked && !!settings.panelHidden);
		}
		const debouncedRender = debounce(() => renderActivityList());
		function bindToolbarEvents() {
			const catBtns = Array.from(document.querySelectorAll("#baf-cat-btns .baf-filter-btn"));
			const syncCatUI = () => {
				catBtns.forEach((b) => {
					const cat = b.dataset.cat;
					b.classList.toggle("active", cat === "all" ? !settings.filters.categories.length : settings.filters.categories.includes(cat));
				});
			};
			catBtns.forEach((btn) => {
				btn.addEventListener("click", () => {
					const cat = btn.dataset.cat;
					if (cat === "all") settings.filters.categories = [];
					else if (settings.filters.categories.includes(cat)) settings.filters.categories = settings.filters.categories.filter((c) => c !== cat);
					else settings.filters.categories = settings.filters.categories.concat(cat);
					syncCatUI();
					saveSettings();
					renderActivityList();
				});
			});
			document.querySelectorAll("#baf-time-btns .baf-filter-btn").forEach((btn) => {
				btn.addEventListener("click", () => {
					document.querySelectorAll("#baf-time-btns .baf-filter-btn").forEach((b) => b.classList.remove("active"));
					btn.classList.add("active");
					settings.filters.time = btn.dataset.time;
					saveSettings();
					renderActivityList();
				});
			});
			document.querySelectorAll("#baf-reward-btns .baf-filter-btn").forEach((btn) => {
				btn.addEventListener("click", () => {
					document.querySelectorAll("#baf-reward-btns .baf-filter-btn").forEach((b) => b.classList.remove("active"));
					btn.classList.add("active");
					settings.filters.reward = btn.dataset.reward;
					saveSettings();
					renderActivityList();
				});
			});
			document.getElementById("baf-search").addEventListener("input", (e) => {
				settings.filters.search = e.target.value;
				debouncedRender();
			});
			document.getElementById("baf-video-type").addEventListener("input", (e) => {
				settings.videoType = e.target.value;
				saveSettings();
				debouncedRender();
			});
			document.getElementById("baf-sort").addEventListener("change", (e) => {
				settings.filters.sort = e.target.value;
				saveSettings();
				renderActivityList();
			});
			const favToggle = document.getElementById("baf-fav-toggle");
			const favBtns = Array.from(document.querySelectorAll("#baf-fav-btns .baf-filter-btn"));
			const syncFavUI = () => {
				favToggle.classList.toggle("active", settings.filters.onlyFav);
				favToggle.textContent = settings.filters.onlyFav ? "⭐ 只看收藏" : "☆ 只看收藏";
				favBtns.forEach((b) => b.classList.toggle("active", b.dataset.onlyFav === (settings.filters.onlyFav ? "1" : "0")));
			};
			favToggle.addEventListener("click", () => {
				settings.filters.onlyFav = !settings.filters.onlyFav;
				syncFavUI();
				saveSettings();
				renderActivityList();
			});
			favBtns.forEach((btn) => {
				btn.addEventListener("click", () => {
					settings.filters.onlyFav = btn.dataset.onlyFav === "1";
					syncFavUI();
					saveSettings();
					renderActivityList();
				});
			});
			const filterToggle = document.getElementById("baf-filter-toggle");
			const expandable = document.getElementById("baf-filter-expandable");
			filterToggle.addEventListener("click", () => {
				settings.filtersExpanded = !settings.filtersExpanded;
				settings.filtersExpandedTouched = true;
				expandable.classList.toggle("open", settings.filtersExpanded);
				filterToggle.classList.toggle("open", settings.filtersExpanded);
				filterToggle.setAttribute("aria-expanded", String(settings.filtersExpanded));
				saveSettings();
			});
			document.getElementById("baf-dock-btn").addEventListener("click", () => {
				settings.panelDocked = true;
				settings.panelHidden = false;
				saveSettings();
				applyLayout();
			});
			document.getElementById("baf-undock-btn").addEventListener("click", () => {
				settings.panelDocked = false;
				settings.panelHidden = false;
				saveSettings();
				applyLayout();
			});
			document.getElementById("baf-close-btn").addEventListener("click", () => {
				settings.panelHidden = true;
				saveSettings();
				applyLayout();
			});
		}
		async function init() {
			console.log("[B站活动筛选助手] 正在初始化...");
			loadSettings();
			refreshFavMap();
			applyDarkMode();
			checkUpdateNotice();
			const themeObserver = new MutationObserver(applyDarkMode);
			themeObserver.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ["class"]
			});
			if (document.body) themeObserver.observe(document.body, {
				attributes: true,
				attributeFilter: ["class"]
			});
			window.addEventListener("resize", debounce(updateTopOffset, 150));
			const loading = document.createElement("div");
			loading.id = "baf-loading";
			loading.className = "baf-loading";
			loading.innerHTML = "<div class=\"baf-loading-spinner\"></div><div>正在加载活动数据...</div>";
			document.body.appendChild(loading);
			try {
				activities = await fetchActivities();
			} catch (err) {
				console.error("[B站活动筛选助手] 数据加载失败:", err);
				if (loading.parentNode) loading.parentNode.removeChild(loading);
				const errEl = document.createElement("div");
				errEl.className = "baf-loading";
				errEl.innerHTML = "⚠️ 活动数据加载失败，请刷新页面重试";
				document.body.appendChild(errEl);
				return;
			}
			if (loading.parentNode) loading.parentNode.removeChild(loading);
			if (activities.length === 0) {
				const errEl = document.createElement("div");
				errEl.className = "baf-loading";
				errEl.innerHTML = "⚠️ 未获取到活动数据，请刷新页面重试";
				document.body.appendChild(errEl);
				return;
			}
			console.log(`[B站活动筛选助手] 加载到 ${activities.length} 个活动`);
			renderToolbar();
			renderActivityList();
			applyLayout();
		}
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
		else setTimeout(init, 1500);
	})();
})();
