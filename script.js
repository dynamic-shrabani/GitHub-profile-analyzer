const themeToggle = document.getElementById('themeToggle');
const sidebarToggle = document.getElementById('sidebarToggle');
const searchForm = document.getElementById('searchForm');
const usernameInput = document.getElementById('username');
const feedbackEl = document.getElementById('feedback');
const resultEl = document.getElementById('result');
const spinner = document.getElementById('spinner');
const refreshBtn = document.getElementById('refreshBtn');
const sidebar = document.querySelector('.sidebar');
let chartInstance;

const themeStorageKey = 'github-analyzer-theme';
const themePersistKey = 'github-analyzer-theme-persist';
const dashboardPreferencesKey = 'github-analyzer-dashboard-preferences';
const notificationStorageKey = 'github-analyzer-notifications';

let isInitialized = false;

let currentUser = null;
let currentRepos = [];
let currentLanguages = {};
let currentPage = 1;
const perPage = 6;
let currentSort = 'updated';

// Theme palettes per module
const moduleThemes = {
  overview: {
    bg: '#08102e',
    surface: 'rgba(10, 16, 46, 0.82)',
    accent: '#7c3aed',
    'accent-strong': '#8b5cf6',
    text: '#e9efff',
    'text-muted': '#9aa4c8',
    border: 'rgba(124,58,237,0.18)'
  },
  dashboard: {
    bg: '#08101f',
    surface: 'rgba(10, 18, 38, 0.82)',
    accent: '#82c7ff',
    'accent-strong': '#3b82f6',
    text: '#f8fbff',
    'text-muted': '#a3b9d9',
    border: 'rgba(130,199,255,0.16)'
  },
  profile: {
    bg: '#101922',
    surface: 'rgba(16, 25, 42, 0.84)',
    accent: '#f59e0b',
    'accent-strong': '#fbbf24',
    text: '#f8f5e8',
    'text-muted': '#d8c89f',
    border: 'rgba(245,158,11,0.16)'
  },
  gists: {
    bg: '#141b23',
    surface: 'rgba(20, 27, 35, 0.84)',
    accent: '#38bdf8',
    'accent-strong': '#0ea5e9',
    text: '#e8f6ff',
    'text-muted': '#9ccfe3',
    border: 'rgba(56,189,248,0.14)'
  },
  copilot: {
    bg: '#08130f',
    surface: 'rgba(10, 22, 18, 0.84)',
    accent: '#86efac',
    'accent-strong': '#22c55e',
    text: '#ecffed',
    'text-muted': '#b7e4c7',
    border: 'rgba(134,239,172,0.16)'
  },
  sponsors: {
    bg: '#190d17',
    surface: 'rgba(25, 13, 23, 0.84)',
    accent: '#fb7185',
    'accent-strong': '#f472b6',
    text: '#ffe9f0',
    'text-muted': '#f6cbd6',
    border: 'rgba(251,113,133,0.16)'
  },
  appearance: {
    bg: '#0f172a',
    surface: 'rgba(15, 23, 42, 0.82)',
    accent: '#a78bfa',
    'accent-strong': '#8b5cf6',
    text: '#ece9ff',
    'text-muted': '#c7c4e4',
    border: 'rgba(167,139,250,0.14)'
  },
  accessibility: {
    bg: '#14201e',
    surface: 'rgba(20, 32, 30, 0.82)',
    accent: '#facc15',
    'accent-strong': '#f59e0b',
    text: '#fbf7e8',
    'text-muted': '#d9c98f',
    border: 'rgba(250,204,21,0.14)'
  },
  featurePreview: {
    bg: '#121528',
    surface: 'rgba(18, 21, 40, 0.82)',
    accent: '#7dd3fc',
    'accent-strong': '#22d3ee',
    text: '#eff8ff',
    'text-muted': '#b4d9ed',
    border: 'rgba(125,211,252,0.14)'
  },
  settings: {
    bg: '#0d1320',
    surface: 'rgba(12, 19, 32, 0.84)',
    accent: '#f97316',
    'accent-strong': '#fb923c',
    text: '#f8eee5',
    'text-muted': '#d8b79b',
    border: 'rgba(249,115,22,0.16)'
  },
  repositories: {
    bg: '#071026',
    surface: 'rgba(8,20,40,0.76)',
    accent: '#a78bfa',
    'accent-strong': '#7c3aed',
    text: '#e6e6fa',
    'text-muted': '#a3a0c6',
    border: 'rgba(167,139,250,0.12)'
  },
  followers: {
    bg: '#02120a',
    surface: 'rgba(3,30,18,0.72)',
    accent: '#34d399',
    'accent-strong': '#10b981',
    text: '#e6fff3',
    'text-muted': '#98d4b6',
    border: 'rgba(16,185,129,0.12)'
  },
  following: {
    bg: '#1b0710',
    surface: 'rgba(30,12,22,0.74)',
    accent: '#fb7185',
    'accent-strong': '#f43f5e',
    text: '#ffeef0',
    'text-muted': '#f7c1ca',
    border: 'rgba(251,113,133,0.12)'
  },
  stars: {
    bg: '#11121a',
    surface: 'rgba(18,20,36,0.76)',
    accent: '#facc15',
    'accent-strong': '#f59e0b',
    text: '#fff8e6',
    'text-muted': '#f3e6b0',
    border: 'rgba(250,204,21,0.12)'
  },
  projects: {
    bg: '#081226',
    surface: 'rgba(6,18,34,0.74)',
    accent: '#60a5fa',
    'accent-strong': '#3b82f6',
    text: '#eaf6ff',
    'text-muted': '#9cc9ff',
    border: 'rgba(96,165,250,0.12)'
  },
  packages: {
    bg: '#24121f',
    surface: 'rgba(36,18,30,0.76)',
    accent: '#f472b6',
    'accent-strong': '#f43f8b',
    text: '#fff0f8',
    'text-muted': '#f7cfe0',
    border: 'rgba(244,114,182,0.12)'
  },
  insights: {
    bg: '#081029',
    surface: 'rgba(8,16,36,0.74)',
    accent: '#a3e635',
    'accent-strong': '#84cc16',
    text: '#f2ffde',
    'text-muted': '#cfeaa2',
    border: 'rgba(163,230,53,0.12)'
  }
};

function applyModuleTheme(module) {
  const theme = moduleThemes[module] || moduleThemes.overview;
  // add transition helper class
  document.documentElement.classList.add('theme-transition');
  // set variables
  document.documentElement.style.setProperty('--bg', theme.bg);
  document.documentElement.style.setProperty('--surface', theme.surface);
  document.documentElement.style.setProperty('--accent', theme.accent);
  document.documentElement.style.setProperty('--accent-strong', theme['accent-strong']);
  document.documentElement.style.setProperty('--text', theme.text);
  document.documentElement.style.setProperty('--text-muted', theme['text-muted']);
  document.documentElement.style.setProperty('--border', theme.border);
  // remove transition helper after animation
  setTimeout(() => document.documentElement.classList.remove('theme-transition'), 600);
}

function applyTheme(theme) {
  if (theme === 'system') {
    theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggle) themeToggle.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const nextTheme = current === 'light' ? 'dark' : 'light';
  applyTheme(nextTheme);
  if (localStorage.getItem(themePersistKey) === 'true') {
    localStorage.setItem(themeStorageKey, nextTheme);
  } else {
    localStorage.removeItem(themeStorageKey);
  }
}

function showFeedback(message, type = 'info') {
  feedbackEl.textContent = message;
  feedbackEl.style.color = type === 'error' ? '#f97316' : 'var(--accent-strong)';
}

function clearFeedback() {
  feedbackEl.textContent = '';
}

function animateResult() {
  if (!resultEl) return;
  resultEl.style.opacity = '0';
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      resultEl.style.opacity = '1';
    });
  });
}

function showSpinner(show = true) {
  if (!spinner) return;
  spinner.setAttribute('aria-hidden', show ? 'false' : 'true');
}

function buildRepoCard(repo) {
  return `
    <article class="repo-card">
      <div>
        <h3><a href="${repo.html_url}" target="_blank" rel="noreferrer">${repo.name}</a></h3>
        <p>${repo.description || 'No description available.'}</p>
      </div>
      <div class="repo-meta">
        <span>⭐ ${repo.stargazers_count}</span>
        <span>🍴 ${repo.forks_count}</span>
        <span>👀 ${repo.watchers_count}</span>
        <span class="lang-pill">${repo.language || 'Unknown'}</span>
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char];
  });
}

function createChart(languageStats) {
  const canvas = document.getElementById('langChart');
  const labels = Object.keys(languageStats);
  const values = Object.values(languageStats);

  if (!canvas) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: [
          '#60a5fa', '#a855f7', '#34d399', '#f97316', '#facc15', '#38bdf8', '#fb7185'
        ],
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

function createRepoStarsChart(repos) {
  const canvas = document.getElementById('repoStarsChart');
  if (!canvas) return;
  // top 8 repos by stars
  const sorted = [...repos].sort((a,b)=>b.stargazers_count - a.stargazers_count).slice(0,8);
  const labels = sorted.map(r=>r.name);
  const values = sorted.map(r=>r.stargazers_count);
  if (chartInstance && chartInstance.id === 'repoStars') { chartInstance.destroy(); }
  // make a local chart instance for repo stars
  const ctx = canvas.getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets:[{ label: 'Stars', data: values, backgroundColor: 'rgba(96,165,250,0.9)'}] },
    options: { responsive:true, maintainAspectRatio:false }
  });
}

function renderAchievements(user, repos) {
  const badges = [];
  const totalStars = repos.reduce((s,r)=>s + (r.stargazers_count||0),0);
  const totalForks = repos.reduce((s,r)=>s + (r.forks_count||0),0);
  if (user.followers >= 1000) badges.push({label:'Popular Developer', desc:'1k+ followers'});
  if (user.public_repos >= 50) badges.push({label:'Open-source Veteran', desc:'50+ repos'});
  if (totalStars >= 500) badges.push({label:'Star Magnet', desc:`${totalStars} total stars`} );
  if (totalForks >= 200) badges.push({label:'Forked', desc:`${totalForks} total forks`} );
  if (repos.some(r=>r.fork)) badges.push({label:'Fork Contributor', desc:'Has forked repos'});

  const container = document.getElementById('achievementBadges');
  if (!container) return;
  container.innerHTML = badges.length ? badges.map(b=>`<span class="achievement">${b.label}<small>${b.desc}</small></span>`).join('') : '<p class="muted">No achievements yet</p>';
  // fill repo analytics values
const totalStarsEl = document.getElementById('total-stars');
const totalForksEl = document.getElementById('total-forks');
const avgStarsEl = document.getElementById('avg-stars');

if (totalStarsEl) totalStarsEl.textContent = totalStars;
if (totalForksEl) totalForksEl.textContent = totalForks;
if (avgStarsEl) {
    avgStarsEl.textContent =
        Math.round((totalStars / Math.max(1, repos.length)) * 10) / 10;
}
}
function normalizeLanguages(repos) {
  return repos.reduce((acc, repo) => {
    if (!repo.language) return acc;
    acc[repo.language] = (acc[repo.language] || 0) + 1;
    return acc;
  }, {});
}

 function updateSidebarMetrics(user) {
    const reposEl = document.getElementById('m-repos');
    const followersEl = document.getElementById('m-followers');
    const followingEl = document.getElementById('m-following');

    if (reposEl) reposEl.textContent = user.public_repos;
    if (followersEl) followersEl.textContent = user.followers;
    if (followingEl) followingEl.textContent = user.following;
}

function getDashboardPreferences() {
  return JSON.parse(localStorage.getItem(dashboardPreferencesKey) || '{}');
}

function getNotificationSettings() {
  return JSON.parse(localStorage.getItem(notificationStorageKey) || '{}');
}

function notifyBrowserUser(message) {
  const settings = getNotificationSettings();
  if (!settings.browser || !('Notification' in window)) return;
  if (Notification.permission === 'default') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') new Notification(message);
    });
  } else if (Notification.permission === 'granted') {
    new Notification(message);
  }
}

function notifyAnalysisComplete() {
  const settings = getNotificationSettings();
  if (settings.analysis) notifyBrowserUser('Profile analysis completed.');
}

function notifyDownloadComplete() {
  const settings = getNotificationSettings();
  if (settings.download) notifyBrowserUser('PDF export complete.');
}

function applyDashboardPreferences() {
  const prefs = getDashboardPreferences();
  document.body.classList.toggle('compact-dashboard', !!prefs.compactCards);
}

function renderReposPage(page = 1) {
  currentPage = page;
  const start = (page - 1) * perPage;
  const pageRepos = currentRepos.slice(start, start + perPage);

  const repoHtml = pageRepos.map(buildRepoCard).join('');
  const repoListCard = document.querySelector('.repo-list-card');
  if (repoListCard) {
    const grid = repoListCard.querySelector('.repo-grid');
    if (grid) grid.innerHTML = repoHtml;
  }

  // update pagination
  const totalPages = Math.max(1, Math.ceil(currentRepos.length / perPage));
  const pagContainer = document.querySelector('.pagination');
  if (pagContainer) {
    pagContainer.innerHTML = `
      <button class="page-btn prev-btn" ${page<=1? 'disabled':''}>Prev</button>
      <div class="muted">Page ${page} / ${totalPages}</div>
      <button class="page-btn next-btn" ${page>=totalPages? 'disabled':''}>Next</button>
    `;
    const prevBtn = pagContainer.querySelector('.prev-btn');
    const nextBtn = pagContainer.querySelector('.next-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => renderReposPage(page - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderReposPage(page + 1));
  }
}

async function getProfile(event) {
  if (event && event.preventDefault) event.preventDefault();
  
  if (!usernameInput) {
    showFeedback('Username input field not found.', 'error');
    return;
  }
  
  const username = usernameInput.value.trim();

  if (!username) {
    showFeedback('Enter a GitHub username to search.', 'error');
    return;
  }

  clearFeedback();
  showSpinner(true);
  
  if (!resultEl) {
    console.error('Result element not found.');
    return;
  }
  
  resultEl.innerHTML = '';

  try {
    const [userResponse, repoResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=200&sort=${currentSort}`)
    ]);

    if (!userResponse.ok) throw new Error('GitHub user not found.');

    const user = await userResponse.json();
    localStorage.setItem("currentGitHubUser",JSON.stringify(user));
    const repos = await repoResponse.json();

    if (!Array.isArray(repos)) throw new Error(repos.message || 'Unable to load repositories.');

    currentUser = user;
    currentRepos = repos;
    currentLanguages = normalizeLanguages(repos);

     updateSidebarMetrics(user);
    const prefs = getDashboardPreferences();
    const showHeatmap = prefs.showHeatmap !== false;
    const showAnalytics = prefs.enableRepoAnalyticsSummary !== false;
    // choose a deterministic theme based on username so each search changes colors
    const themeKeys = Object.keys(moduleThemes);
    const hash = username.split('').reduce((s,ch)=>s + ch.charCodeAt(0), 0);
    const selected = themeKeys[hash % themeKeys.length];
    applyModuleTheme(selected);
    // set sidebar active to overview
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const overviewBtn = document.querySelector('.nav-item[data-module="overview"]');
    if (overviewBtn) overviewBtn.classList.add('active');

    // build main UI (wrap in pdfContent for portfolio export)
    resultEl.innerHTML = `
      <div id="pdfContent">
        <section class="profile-card glass-card">
          <img class="avatar" src="${user.avatar_url}"crossorigin="anonymous" alt="${user.login} avatar">
          <p>TEST IMAGE</p>
          <div class="profile-details">
            <h2>${user.name || user.login}</h2>
            <p>${user.bio || 'A GitHub user with open-source contributions.'}</p>
            <div class="profile-badges">
              <div class="badge">${user.public_repos} Repos</div>
              <div class="badge">${user.followers} Followers</div>
              <div class="badge">${user.following} Following</div>
            </div>
            <div class="profile-actions">
              <a href="${user.html_url}" target="_blank" rel="noreferrer">View Profile</a>
              <button class="download-btn" type="button" id="downloadBtn">Export Portfolio (PDF)</button>
            </div>
          </div>
        </section>

        <section class="glass-card">
          <h2>Achievements</h2>
          <div id="achievementBadges" class="achievement-badges"></div>
        </section>

        ${showHeatmap ? `
        <section class="glass-card heatmap-card">
          <h2>Contribution Heatmap</h2>
          <div class="heatmap"><img id="contribsImg" alt="contributions heatmap"></div>
        </section>
        ` : ''}

        <section class="repo-list-card glass-card">
          <div class="repo-list-header">
            <h2>Repositories</h2>
            <p>${repos.length} repositories loaded. Use search and sort to explore.</p>
          </div>
          <div class="repo-controls">
            <input id="repoFilter" class="repo-filter" type="search" placeholder="Filter repositories...">
            <select id="sortSelect" class="sort-select">
              <option value="updated">Recently updated</option>
              <option value="stars">Most stars</option>
              <option value="forks">Most forks</option>
            </select>
          </div>
          <div class="repo-grid">${repos.slice(0, perPage).map(buildRepoCard).join('')}</div>
          <div class="pagination"></div>
        </section>

        <section class="chart-card glass-card">
          <div class="chart-header">
            <h2>Language Analytics</h2>
            <p>Most used languages across the loaded repository set.</p>
          </div>
          <div class="chart-wrapper">
            <canvas id="langChart"></canvas>
          </div>
          <div class="profile-badges">
            ${Object.entries(currentLanguages).slice(0,5).map(([l,c]) => `<span class="badge">${l}: ${c}</span>`).join(' ')}
          </div>
        </section>

        ${showAnalytics ? `
        <section class="glass-card repo-analytics">
          <h2>Repository Analytics</h2>
          <div class="analytics-grid">
            <div class="metric">
              <div class="metric-value" id="total-stars">—</div>
              <div class="metric-label">Total Stars</div>
            </div>
            <div class="metric">
              <div class="metric-value" id="total-forks">—</div>
              <div class="metric-label">Total Forks</div>
            </div>
            <div class="metric">
              <div class="metric-value" id="avg-stars">—</div>
              <div class="metric-label">Avg Stars</div>
            </div>
          </div>
          <div style="margin-top:16px"><canvas id="repoStarsChart"></canvas></div>
        </section>
        ` : `
        <section class="glass-card">
          <h2>Repository Analytics</h2>
          <p class="muted">Enable repository analytics summary in settings to view totals and charts.</p>
        </section>
        `}
      </div>`;

    // bind controls
    document.getElementById('repoFilter').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      currentRepos = repos.filter(r => (r.name + ' ' + (r.description||'') + ' ' + (r.language||'')).toLowerCase().includes(q));
      renderReposPage(1);
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === 'stars') currentRepos.sort((a,b) => b.stargazers_count - a.stargazers_count);
      else if (v === 'forks') currentRepos.sort((a,b) => b.forks_count - a.forks_count);
      else currentRepos.sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at));
      renderReposPage(1);
    });

    document.getElementById('downloadBtn').addEventListener('click', downloadPDF);
    // load contributions heatmap image
    const contribs = document.getElementById('contribsImg');
    if (contribs) contribs.src = `https://github.com/users/${user.login}/contributions`;

    // render achievements
    renderAchievements(user, repos);

    createChart(currentLanguages);
    createRepoStarsChart(repos);
    renderReposPage(1);
    showFeedback('Profile loaded successfully.', 'info');
  } catch (error) {
    resultEl.innerHTML = '';
    showFeedback(error.message || 'Unexpected error', 'error');
  } finally {
    showSpinner(false);
  }
}

function downloadPDF() {
  const element = document.getElementById('pdfContent');
  if (!element) return;
  html2pdf().set({ margin: 0.4, filename: 'github-profile-report.pdf',html2canvas:{
    useCORS: true,
    allowTaint: true,
    scale:2,
  } })
  .from(element)
  .save().then(() => {
    notifyDownloadComplete();
  });
}

searchForm.addEventListener('submit', getProfile);
themeToggle.addEventListener('click', toggleTheme);
if (refreshBtn) refreshBtn.addEventListener('click', () => { if (usernameInput.value) getProfile(); });

const persistedTheme = localStorage.getItem(themeStorageKey);
if (persistedTheme) {
  applyTheme(persistedTheme);
} else {
  const defaultTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(defaultTheme);
}
applyDashboardPreferences();

// Navigation & module handling
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      navItems.forEach(i => i.classList.remove('active'));
      btn.classList.add('active');
      const module = btn.dataset.module;
      switchModule(module);
    });
  });
}

async function switchModule(module) {
  if (!currentUser) { showFeedback('Load a profile first (use search).', 'error'); return; }
  clearFeedback();
  applyModuleTheme(module);
  // lightweight client-side switches
  if (module === 'overview' || module === 'dashboard') {
    await renderOverview();
  } else if (module === 'profile') {
    renderProfile();
  } else if (module === 'repositories') {
    renderReposOnly();
  } else if (module === 'followers') {
    await renderFollowers();
  } else if (module === 'following') {
    await renderFollowing();
  } else if (module === 'stars') {
    await renderStars();
  } else if (module === 'gists') {
    await renderGists();
  } else if (module === 'copilot') {
    renderCopilot();
  } else if (module === 'sponsors') {
    renderSponsors();
  } else if (module === 'appearance') {
    renderAppearance();
  } else if (module === 'accessibility') {
    renderAccessibility();
  } else if (module === 'featurePreview') {
    renderFeaturePreview();
  } else if (module === 'settings') {
    window.location.href = 'settings.html';
    return;
  } else {
    // placeholders for other modules
    resultEl.innerHTML = `
      <section class="glass-card">
        <h3>${module.replace(/([A-Z])/g, ' $1')}</h3>
        <p class="muted">This section is styled and ready. Content will be added soon.</p>
      </section>
    `;
  }
  animateResult();
}

async function renderOverview(){
  const user = currentUser;
  console.log(currentUser);
  const repos = currentRepos;
  currentLanguages = normalizeLanguages(repos);
  updateSidebarMetrics(user);
  applyDashboardPreferences();
  const prefs = getDashboardPreferences();
  const showHeatmap = prefs.showHeatmap !== false;
  const showAnalytics = prefs.enableRepoAnalyticsSummary !== false;

  resultEl.innerHTML = `
    <div id="pdfContent">
      <section class="profile-card glass-card">
        <img class="avatar" src="${user.avatar_url}" alt="${user.login} avatar">
        <div class="profile-details">
          <h2>${escapeHtml(user.name || user.login)}</h2>
          <p>${escapeHtml(user.bio || 'A GitHub user with open-source contributions.')}</p>
          <div class="profile-badges">
            <div class="badge">${user.public_repos} Repos</div>
            <div class="badge">${user.followers} Followers</div>
            <div class="badge">${user.following} Following</div>
          </div>
          <div class="profile-actions">
            <a href="${user.html_url}" target="_blank" rel="noreferrer">View Profile</a>
            <button class="download-btn" type="button" id="downloadBtn">Export Portfolio (PDF)</button>
          </div>
        </div>
      </section>

      <section class="glass-card">
        <h2>Achievements</h2>
        <div id="achievementBadges" class="achievement-badges"></div>
      </section>

      ${showHeatmap ? `
      <section class="glass-card heatmap-card">
        <h2>Contribution Heatmap</h2>
        <div class="heatmap"><img id="contribsImg" alt="contributions heatmap"></div>
      </section>
      ` : ''}

      <section class="repo-list-card glass-card">
        <div class="repo-list-header">
          <h2>Repositories</h2>
          <p>${repos.length} repositories loaded.</p>
        </div>
        <div class="repo-controls">
          <input id="repoFilter" class="repo-filter" type="search" placeholder="Filter repositories...">
          <select id="sortSelect" class="sort-select">
            <option value="updated">Recently updated</option>
            <option value="stars">Most stars</option>
            <option value="forks">Most forks</option>
          </select>
        </div>
        <div class="repo-grid">${repos.slice(0, perPage).map(buildRepoCard).join('')}</div>
        <div class="pagination"></div>
      </section>

      ${showAnalytics ? renderTopReposSection(repos) : ''}

      <section class="chart-card glass-card">
        <div class="chart-header">
          <h2>Language Analytics</h2>
          <p>Most used languages across the loaded repository set.</p>
        </div>
        <div class="chart-wrapper">
          <canvas id="langChart"></canvas>
        </div>
        <div class="profile-badges">
          ${Object.entries(currentLanguages).slice(0,5).map(([l,c]) => `<span class="badge">${escapeHtml(l)}: ${c}</span>`).join(' ')}
        </div>
      </section>

      ${showAnalytics ? `
      <section class="glass-card repo-analytics">
        <h2>Repository Analytics</h2>
        <div class="analytics-grid">
          <div class="metric">
            <div class="metric-value" id="total-stars">—</div>
            <div class="metric-label">Total Stars</div>
          </div>
          <div class="metric">
            <div class="metric-value" id="total-forks">—</div>
            <div class="metric-label">Total Forks</div>
          </div>
          <div class="metric">
            <div class="metric-value" id="avg-stars">—</div>
            <div class="metric-label">Avg Stars</div>
          </div>
        </div>
        <div style="margin-top:16px"><canvas id="repoStarsChart"></canvas></div>
      </section>
      ` : `
      <section class="glass-card">
        <h2>Repository Analytics</h2>
        <p class="muted">Enable repository analytics summary in settings to view totals and charts.</p>
      </section>
      `}
    </div>`;

  document.getElementById('repoFilter').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    currentRepos = repos.filter(r => (r.name + ' ' + (r.description||'') + ' ' + (r.language||'')).toLowerCase().includes(q));
    renderReposPage(1);
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    const v = e.target.value;
    if (v === 'stars') currentRepos.sort((a,b) => b.stargazers_count - a.stargazers_count);
    else if (v === 'forks') currentRepos.sort((a,b) => b.forks_count - a.forks_count);
    else currentRepos.sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at));
    renderReposPage(1);
  });

  document.getElementById('downloadBtn').addEventListener('click', downloadPDF);
  const contribs = document.getElementById('contribsImg');
  if (contribs) contribs.src = `https://github.com/users/${user.login}/contributions`;
  renderAchievements(user, repos);
  createChart(currentLanguages);
  createRepoStarsChart(repos);
  renderReposPage(1);
}

function renderTopReposSection(repos) {
  const topRepos = [...repos]
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
    .slice(0, 8);

  return `
    <section class="glass-card top-repos-card">
      <h2>Top Repositories by Stars</h2>
      <div class="table-scroll">
        <table class="top-repos-table">
          <thead>
            <tr>
              <th>Repository</th>
              <th>Description</th>
              <th>Stars</th>
              <th>Language</th>
            </tr>
          </thead>
          <tbody>
            ${topRepos.map(repo => `
              <tr>
                <td><strong>${escapeHtml(repo.name)}</strong></td>
                <td>${escapeHtml(repo.description || 'No description')}</td>
                <td>${escapeHtml(String(repo.stargazers_count || 0))}</td>
                <td>${escapeHtml(repo.language || 'Unknown')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderProfile() {
  const user = currentUser;
  const profileKey = `userProfile_${user.login}`;
  const storedProfile = JSON.parse(localStorage.getItem(profileKey) || '{}');
  const profileImage = storedProfile.avatar || user.avatar_url;
  const profileName = storedProfile.name || "";
  const profileBio = storedProfile.Bio || "";
  const profileLocation = storedProfile.location || "";
  const profileWebsite = storedProfile.website|| "";
  const profileEmail = storedProfile.email || "";
  const savedProfile = JSON.parse(localStorage.getItem(profileKey)|| '{}');
  const avatarImage = savedProfile.avatar || user.avatar_url;


  resultEl.innerHTML = `
    <section class="glass-card profile-manager">
      <div class="profile-manager-grid">
        <div>
          <div class="profile-avatar-preview"><img id="profilePreview" src="${profileImage}" alt="Profile image"></div>
          <button id="uploadBtn" class="upload-btn" type="button">Upload Image</button>
          <input id="profileImageInput" type="file" accept="image/*" hidden>
        </div>
        <div>
          <h2>Profile settings</h2>
          <form id="profileForm" class="profile-form">
            <label>Name<input id="profileName" name="profileName" type="text" value="${escapeHtml(profileName)}"></label>
            <label>Bio<textarea id="profileBio" name="profileBio">${escapeHtml(profileBio)}</textarea></label>
            <label>Email<input id="profileEmail" name="profileEmail" type="email" value="${escapeHtml(profileEmail)}"></label>
            <label>Location<input id="profileLocation" name="profileLocation" type="text" value="${escapeHtml(profileLocation)}"></label>
            <label>Website<input id="profileWebsite" name="profileWebsite" type="url" value="${escapeHtml(profileWebsite)}"></label>
            <button class="save-btn" type="submit">Save profile</button>
          </form>
        </div>
      </div>
    </section>
  `;

  const uploadInput = document.getElementById('profileImageInput');
  const uploadBtn = document.getElementById('uploadBtn');
  const previewImg = document.getElementById('profilePreview');
  const profileForm = document.getElementById('profileForm');

  if (uploadBtn && uploadInput) {
    uploadBtn.addEventListener('click', () => uploadInput.click());
  }

  if (uploadInput) {
    uploadInput.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (previewImg) previewImg.src = reader.result;
        const savedProfile = JSON.parse(localStorage.getItem(profileKey) || '{}');
        savedProfile.avatar = reader.result;
        localStorage.setItem(profileKey, JSON.stringify(savedProfile));
        showFeedback('Profile image saved locally.', 'info');
      };
      reader.readAsDataURL(file);
    });
  }

  if (profileForm) {
    profileForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const saved = JSON.parse(localStorage.getItem(profileKey) || '{}');
      saved.name = document.getElementById('profileName').value.trim();
      saved.bio = document.getElementById('profileBio').value.trim();
      saved.email = document.getElementById('profileEmail').value.trim();
      saved.location = document.getElementById('profileLocation').value.trim();
      saved.website = document.getElementById('profileWebsite').value.trim();
      localStorage.setItem(profileKey, JSON.stringify(saved));
      showFeedback('Profile settings saved locally.', 'info');
    });
  }
}

async function renderGists() {
  showSpinner(true);
  try {
    const res = await fetch(`https://api.github.com/users/${currentUser.login}/gists?per_page=20`);
    const gists = await res.json();
    if (!Array.isArray(gists)) throw new Error('Unable to load gists');
    resultEl.innerHTML = `
      <section class="glass-card">
        <h2>Gists (${gists.length})</h2>
        <div class="repo-grid">
          ${gists.map(g => `
            <article class="repo-card">
              <h3><a href="${g.html_url}" target="_blank" rel="noreferrer">${escapeHtml(g.description || g.id)}</a></h3>
              <p>${escapeHtml(g.public ? 'Public gist' : 'Secret gist')}</p>
              <div class="repo-meta"><span>Files: ${Object.keys(g.files).length}</span></div>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  } catch (err) {
    showFeedback(err.message || 'Error loading gists', 'error');
  } finally {
    showSpinner(false);
  }
}

function renderCopilot() {
  resultEl.innerHTML = `
    <section class="glass-card">
      <h2>Copilot Insights</h2>
      <p class="muted">AI-assisted development recommendations and repository ideas.</p>
      <div class="repo-grid">
        <article class="repo-card"><h3>Learning Path</h3><p>Receive tailored topics based on your GitHub activity.</p></article>
        <article class="repo-card"><h3>Project Suggestions</h3><p>Suggested repositories to showcase in your portfolio.</p></article>
        <article class="repo-card"><h3>Skill Gap Report</h3><p>Identify areas to improve for interviews and placements.</p></article>
      </div>
    </section>
  `;
}

function renderSponsors() {
  resultEl.innerHTML = `
    <section class="glass-card">
      <h2>Sponsors</h2>
      <p class="muted">Highlight sponsorships and open source support opportunities.</p>
      <div class="repo-grid">
        <article class="repo-card"><h3>Support Open Source</h3><p>Encourage sponsors, backers, and recruiter visibility.</p></article>
        <article class="repo-card"><h3>Community Contributions</h3><p>Showcase community recognition and impact.</p></article>
      </div>
    </section>
  `;
}

function renderAppearance() {
  resultEl.innerHTML = `
    <section class="glass-card">
      <h2>Appearance</h2>
      <p class="muted">Preview your dashboard theme, layout, and UI branding.</p>
      <div class="repo-grid">
        <article class="repo-card"><h3>Theme Settings</h3><p>Use the Light / Dark toggle in the header.</p></article>
        <article class="repo-card"><h3>Visual polish</h3><p>Glassmorphism, gradients, and smooth animations.</p></article>
      </div>
    </section>
  `;
}

function renderAccessibility() {
  resultEl.innerHTML = `
    <section class="glass-card">
      <h2>Accessibility</h2>
      <p class="muted">Manage readability, contrast, and accessible UX.</p>
      <div class="repo-grid">
        <article class="repo-card"><h3>High Contrast</h3><p>Colors and spacing designed for clarity.</p></article>
        <article class="repo-card"><h3>Keyboard Ready</h3><p>All controls are easy to tab and trigger.</p></article>
      </div>
    </section>
  `;
}

function renderFeaturePreview() {
  resultEl.innerHTML = `
    <section class="glass-card">
      <h2>Feature Preview</h2>
      <p class="muted">Preview upcoming dashboard features and roadmaps.</p>
      <div class="repo-grid">
        <article class="repo-card"><h3>Portfolio Export</h3><p>Export to PDF with charts and professional layout.</p></article>
        <article class="repo-card"><h3>Recruiter Mode</h3><p>Metrics and badges designed for placement interviews.</p></article>
      </div>
    </section>
  `;
}

function renderReposOnly() {
  if (!currentRepos) return;
  const repos = currentRepos;
  resultEl.innerHTML = `
    <section class="repo-list-card glass-card">
      <div class="repo-list-header"><h2>Repositories</h2><p>${repos.length} repositories</p></div>
      <div class="repo-controls"><input id="repoFilter" class="repo-filter" type="search" placeholder="Filter repositories..."></div>
      <div class="repo-grid">${repos.slice(0, perPage).map(buildRepoCard).join('')}</div>
      <div class="pagination"></div>
    </section>
  `;
  document.getElementById('repoFilter').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    currentRepos = repos.filter(r => (r.name + ' ' + (r.description||'') + ' ' + (r.language||'')).toLowerCase().includes(q));
    renderReposPage(1);
  });
  renderReposPage(1);
}

async function renderFollowers() {
  showSpinner(true);
  try {
    const res = await fetch(currentUser.followers_url);
    const followers = await res.json();
    if (!Array.isArray(followers)) throw new Error('Unable to load followers');
    resultEl.innerHTML = `<section class="glass-card"><h2>Followers (${followers.length})</h2><div class="repo-grid">${followers.map(f=>`<div class="repo-card"><h3><a href="${f.html_url}" target="_blank">${f.login}</a></h3><p>Profile</p></div>`).join('')}</div></section>`;
  } catch (err) {
    showFeedback(err.message || 'Error loading followers', 'error');
  } finally { showSpinner(false); }
}

async function renderFollowing() {
  showSpinner(true);
  try {
    const res = await fetch(`https://api.github.com/users/${currentUser.login}/following`);
    const following = await res.json();
    if (!Array.isArray(following)) throw new Error('Unable to load following');
    resultEl.innerHTML = `
      <section class="glass-card">
        <h2>Following (${following.length})</h2>
        <div class="repo-grid">
          ${following.map(f => `
            <div class="repo-card">
              <h3><a href="${f.html_url}" target="_blank">${f.login}</a></h3>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  } catch (err) {
    showFeedback(err.message || 'Error loading following', 'error');
  } finally { showSpinner(false); }
}

async function renderStars() {
  showSpinner(true);
  try {
    const res = await fetch(`https://api.github.com/users/${currentUser.login}/starred`);
    const starred = await res.json();
    if (!Array.isArray(starred)) throw new Error('Unable to load starred repos');
    resultEl.innerHTML = `
      <section class="repo-list-card glass-card">
        <h2>Starred (${starred.length})</h2>
        <div class="repo-grid">${starred.map(buildRepoCard).join('')}</div>
      </section>
    `;
  } catch (err) {
    showFeedback(err.message || 'Error loading starred', 'error');
  } finally { showSpinner(false); }
}

// Initialize nav listeners if sidebar exists
function handleCreateRepo(event) {
  event.preventDefault();
  const name = document.getElementById('repoName')?.value.trim();
  const description = document.getElementById('repoDesc')?.value.trim();
  if (!name) {
    showFeedback('Please enter a repository name.', 'error');
    return;
  }
  const url = `https://github.com/new?name=${encodeURIComponent(name)}&description=${encodeURIComponent(description || '')}`;
  window.open(url, '_blank');
  showFeedback('Opening GitHub create repo flow in a new tab.', 'info');
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  const createRepoForm = document.getElementById('createRepoForm');
  if (createRepoForm) createRepoForm.addEventListener('submit', handleCreateRepo);
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  }
  isInitialized = true;
});
