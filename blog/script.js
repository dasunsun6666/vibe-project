/* ── State ── */
let articles = [];
let currentView = 'home';

/* ── DOM refs ── */
const $ = (id) => document.getElementById(id);
const views = {
  home:   $('view-home'),
  detail: $('view-detail'),
  about:  $('view-about'),
};
const articleListEl = $('article-list');
const detailTitle   = $('detail-title');
const detailMeta    = $('detail-meta');
const detailContent = $('detail-content');
const backBtn       = $('back-btn');
const menuToggle    = $('menuToggle');
const navLinksEl    = $('navLinks');

/* ── Mobile menu toggle ── */
menuToggle.addEventListener('click', () => {
  navLinksEl.classList.toggle('open');
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
  });
});

/* ── Navigation ── */
const navAnchors = document.querySelectorAll('[data-nav]');

function switchView(name) {
  Object.keys(views).forEach((k) => {
    views[k].classList.toggle('hidden', k !== name);
  });
  navAnchors.forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
  currentView = name;
}

navAnchors.forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = e.currentTarget.dataset.nav;
    if (target === 'home' || target === 'articles') {
      switchView('home');
      window.location.hash = '';
    } else if (target === 'about') {
      switchView('about');
      window.location.hash = '#about';
    }
  });
});

/* ── Load articles ── */
async function loadArticles() {
  articleListEl.innerHTML = '<div class="loading-state">加载中\u2026</div>';
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    articles = await res.json();
    renderArticleList();
  } catch (err) {
    articleListEl.innerHTML = '<div class="error-state">加载文章失败：' + err.message + '</div>';
  }
}

function renderArticleList() {
  if (!articles.length) {
    articleListEl.innerHTML = '<div class="empty-state">暂无文章</div>';
    return;
  }
  articleListEl.innerHTML = articles
    .map((a) => {
      const date = a.date.replace(/-/g, '/');
      return [
        '<article class="article-card">',
        '  <div class="meta">' + date + '</div>',
        '  <h2><a href="#" class="article-title-link" data-id="' + a.id + '">' + escapeHtml(a.title) + '</a></h2>',
        '  <p class="summary">' + escapeHtml(a.summary) + '</p>',
        '  <button class="read-more" data-id="' + a.id + '">阅读全文 \u2192</button>',
        '</article>'
      ].join('\n');
    })
    .join('\n');

  document.querySelectorAll('.article-title-link, .read-more').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const id = parseInt(e.currentTarget.dataset.id, 10);
      showArticle(id);
    });
  });
}

/* ── Show article detail ── */
function showArticle(id) {
  const article = articles.find((a) => a.id === id);
  if (!article) return;

  detailMeta.textContent  = article.date.replace(/-/g, '/');
  detailTitle.textContent = article.title;
  detailContent.innerHTML = article.content;

  switchView('detail');
  window.location.hash = '#article-' + id;
}

backBtn.addEventListener('click', () => {
  switchView('home');
  window.location.hash = '';
});

/* ── Hash routing ── */
function handleHash() {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith('article-')) {
    const id = parseInt(hash.replace('article-', ''), 10);
    if (articles.length) {
      const exists = articles.some((a) => a.id === id);
      if (exists) showArticle(id);
    } else {
      const timer = setInterval(() => {
        if (articles.length) {
          clearInterval(timer);
          const exists = articles.some((a) => a.id === id);
          if (exists) showArticle(id);
        }
      }, 100);
    }
  } else if (hash === 'about') {
    switchView('about');
  } else {
    switchView('home');
  }
}

window.addEventListener('hashchange', handleHash);

/* ── Helpers ── */
function escapeHtml(str) {
  var d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* ── Init ── */
loadArticles().then(() => {
  handleHash();
});
