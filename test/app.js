const FALLBACK = {
  maintenanceEnd: "2026-12-28T00:00:00+08:00",
  links: [
    { name: "Whaleisland", url: "https://codegin.top", domain: "codegin.top", icon: "W", favicon: "./assets/favicons/whaleisland.webp", color: "#1f2937", summary: "独立创作者项目总站，汇聚工具、游戏与人工智能。", description: "Whaleisland 是名为独立创作者的项目总站，集中展示实用工具、浏览器小游戏与个人博客，这里可以看到 Gin 和 cat 的最新作品，以及各个在线产品的入口与开发状态。" },
    { name: "Gin 的博客", url: "https://blog.codegin.top", domain: "blog.codegin.top", icon: "G", favicon: "./assets/favicons/codegin.webp", color: "#d97757", summary: "原 codegin.top 的新域名，写下一点思考。", description: "Gin 的个人博客，原 codegin.top 已迁移至 blog.codegin.top。记录技术实践、独立产品开发与个人思考，内容聚焦全栈开发、金融数据与产品设计。" },
    { name: "自选行情", url: "https://cash.codegin.top", domain: "cash.codegin.top", icon: "C", favicon: "./assets/favicons/cashcodegin.webp", color: "#374151", summary: "实时行情与盘面数据看板。", description: "自选行情是 Gin 主导开发的实时股票行情网站，提供个股走势、板块异动与多周期趋势对比，帮助快速掌握市场动态。" },
    { name: "小游戏", url: "https://game.codegin.top", domain: "game.codegin.top", icon: "G", favicon: "./assets/favicons/gamecodegin.webp", color: "#7c3aed", summary: "浏览器即开即玩的轻量小游戏合集。", description: "小游戏网站汇集面向浏览器即开即玩的轻量小游戏，注重手感反馈、极简规则与零门槛的碎片化娱乐体验。" },
    { name: "MDN Web Docs", url: "https://developer.mozilla.org", domain: "developer.mozilla.org", icon: "M", favicon: "./assets/favicons/mdn.webp", color: "#111827", summary: "Web 技术权威文档，查 API 的第一站。", description: "MDN Web Docs 是 Mozilla 维护的 Web 技术权威文档库，涵盖 HTML、CSS、JavaScript、Web API 等全部前端核心技术。每个条目都有语法说明、示例和浏览器兼容性数据。" },
    { name: "Can I use", url: "https://caniuse.com", domain: "caniuse.com", icon: "CI", favicon: "./assets/favicons/caniuse.webp", color: "#00a3e0", summary: "浏览器兼容性查询，写新特性前先查一下。", description: "Can I use 是查询浏览器兼容性的必备工具。输入任意 CSS 属性或 Web API，就能看到各大浏览器各版本的支持情况、全球使用率和已知问题，省掉大量兼容性排查的时间。" },
    { name: "Web.dev", url: "https://web.dev", domain: "web.dev", icon: "W", favicon: "./assets/favicons/webdev.webp", color: "#2563eb", summary: "来自 Chrome 团队的 Web 性能与最佳实践指南。", description: "Web.dev 由 Chrome 团队维护，专注 Web 性能、可访问性、PWA 与最佳实践。文章短小实用，既有可运行的示例和性能评分工具 Lighthouse 的使用指南，还有丰富的实践案例。" },
    { name: "CSS-Tricks", url: "https://css-tricks.com", domain: "css-tricks.com", icon: "✳", favicon: "./assets/favicons/csstricks.webp", color: "#e85d2a", summary: "CSS 技巧与布局灵感，长文合集值得读。", description: "CSS-Tricks 是前端圈最经典的 CSS 社区之一，从 Flexbox、Grid 到现代容器查询都有深入的长文教程。网站还有大量布局片段和实战技巧，遇到样式难题时来这里翻一翻。" },
    { name: "Figma", url: "https://www.figma.com", domain: "figma.com", icon: "F", favicon: "./assets/favicons/figma.webp", color: "#f24e1e", summary: "界面设计与协作工具，前端与设计师协作的桥梁。", description: "Figma 是当下流行的界面设计与协作工具，基于浏览器运行，支持多人实时编辑、组件化设计和自动布局。从原型到交付，它几乎包办了产品设计的全流程。" },
    { name: "GitHub", url: "https://github.com", domain: "github.com", icon: "GH", favicon: "./assets/favicons/github.webp", color: "#24292f", summary: "代码托管与开源社区，同时也是我的灵感来源。", description: "GitHub 是全球最大的代码托管与开源协作平台。除了托管仓库，它还是我发现开源项目、阅读优秀源码、参与社区讨论的地方。对我来说，它既是工具，也是持续学习的技术图书馆。" },
    { name: "Invalid Date", url: "https://invaliddate.org", domain: "invaliddate.org", icon: "ID", favicon: "./assets/favicons/invaliddate.webp", color: "#8b5cf6", summary: "关于设计与独立创作的中文播客。", description: "Invalid Date 是一档关于设计与独立创作的中文播客，由几位设计师和创作者主持。节目分享设计方法、独立工作方式与创作中的真实困境，语气轻松但观点扎实，适合通勤或做家务时收听。" },
    { name: "少数派", url: "https://sspai.com", domain: "sspai.com", icon: "π", favicon: "./assets/favicons/sspai.webp", color: "#e63329", summary: "高效工作、品质生活的数字生活方式指南。", description: "少数派是一个聚焦高效工作与品质生活的数字内容平台，涵盖效率工具、软件测评、生活方式与科技资讯。文章质量普遍较高，尤其适合想提升工作流、发现好用工具的人。" }
  ]
};

const state = { targetUrl: "", timer: null };

const byId = (id) => document.getElementById(id);

async function loadConfig() {
  try {
    const response = await fetch("config.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.links) || !data.maintenanceEnd) throw new Error("配置格式不正确");
    return data;
  } catch (error) {
    console.info("配置读取失败，使用内置配置：", error.message);
    return FALLBACK;
  }
}

function domainOf(item) {
  if (item.domain) return item.domain;
  try {
    return new URL(item.url).hostname;
  } catch (error) {
    return item.url;
  }
}

function renderLinks(links) {
  const container = byId("links");
  container.replaceChildren();

  links.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.setProperty("--accent", item.color || "#4b5563");

    const head = document.createElement("div");
    head.className = "card-head";

    const icon = document.createElement("span");
    icon.className = "card-icon";
    if (item.favicon) {
      const img = document.createElement("img");
      img.src = item.favicon;
      img.alt = "";
      icon.append(img);
    } else {
      icon.textContent = item.icon || item.name.slice(0, 1);
    }

    const heading = document.createElement("div");
    const name = document.createElement("h2");
    name.className = "card-name";
    name.textContent = item.name;
    const domain = document.createElement("p");
    domain.className = "card-domain";
    domain.textContent = domainOf(item);
    heading.append(name, domain);
    head.append(icon, heading);

    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = item.summary || "";

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = item.description || "";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const go = document.createElement("button");
    go.type = "button";
    go.className = "btn btn-primary";
    go.textContent = "立即跳转";
    go.addEventListener("click", () => startRedirect(item));

    const view = document.createElement("button");
    view.type = "button";
    view.className = "btn";
    view.textContent = "查看";
    view.addEventListener("click", () => {
      window.open(item.url, "_blank", "noopener,noreferrer");
    });

    actions.append(go, view);
    card.append(head, summary, desc, actions);
    container.append(card);
  });
}

function startMaintenanceCountdown(value) {
  const end = new Date(value).getTime();
  byId("maintenance").hidden = false;
  if (Number.isNaN(end)) {
    byId("maintenance").hidden = true;
    return;
  }

  byId("maintenanceTime").textContent = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(end));

  let timer = null;
  const tick = () => {
    const diff = end - Date.now();
    if (diff <= 0) {
      byId("maintenanceCountdown").textContent = "维护已完成，正在返回站点…";
      clearInterval(timer);
      setTimeout(() => location.replace("../index.html"), 1500);
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    byId("maintenanceCountdown").textContent =
      `剩余 ${days} 天 ${hours} 小时 ${minutes} 分 ${seconds} 秒`;
  };

  tick();
  timer = setInterval(tick, 1000);
}

function startRedirect(item) {
  clearInterval(state.timer);
  state.targetUrl = item.url;
  byId("redirectName").textContent = item.name;
  byId("redirectDomain").textContent = domainOf(item);
  byId("redirectSeconds").textContent = "5";
  byId("page").hidden = true;
  byId("redirect").hidden = false;

  let left = 5;
  state.timer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(state.timer);
      window.location.href = state.targetUrl;
      return;
    }
    byId("redirectSeconds").textContent = String(left);
  }, 1000);
}

byId("redirectNow").addEventListener("click", () => {
  clearInterval(state.timer);
  window.location.href = state.targetUrl;
});

byId("redirectCancel").addEventListener("click", () => {
  clearInterval(state.timer);
  byId("redirect").hidden = true;
  byId("page").hidden = false;
});

(async function init() {
  const config = await loadConfig();
  renderLinks(config.links);
  startMaintenanceCountdown(config.maintenanceEnd);
})();
