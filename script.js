/**
 * CanMyPCRun — script.js
 * Handles routing, game page generation, compatibility checking, FPS estimation
 */

// ---- State ----
let DB = null;
let currentGame = null;

// ---- CPU/GPU tier labels ----
const CPU_LABELS = { 1: 'i3 / Ryzen 3', 2: 'i5 / Ryzen 5', 3: 'i7 / Ryzen 7', 4: 'i9 / Ryzen 9' };
const GPU_LABELS = { 1: 'GTX 1050 Ti class', 2: 'GTX 1660 class', 3: 'RTX 3070 class', 4: 'RTX 4080 class' };
const GPU_ICONS  = { 1: '🟡', 2: '🟠', 3: '🔵', 4: '🟣' };

// ---- Load DB ----
async function loadDB() {
  if (DB) return DB;
  const res = await fetch('games.json');
  DB = await res.json();
  return DB;
}

// ---- Router: parse URL slug ----
function getSlug() {
  // Supports both ?game=slug and path-based /can-i-run-slug
  const params = new URLSearchParams(window.location.search);
  if (params.get('game')) return params.get('game');

  const path = window.location.pathname;
  const match = path.match(/\/can-i-run-(.+)/);
  if (match) return match[1];

  return null;
}

// ---- Main init ----
async function init() {
  const db = await loadDB();
  const slug = getSlug();

  if (slug) {
    const game = db.games.find(g => g.slug === slug || g.id === slug);
    if (game) {
      renderGamePage(game, db);
    } else {
      renderNotFound();
    }
  } else {
    renderIndex(db);
  }
}

// ============================================================
// INDEX PAGE
// ============================================================
function renderIndex(db) {
  document.title = 'Can My PC Run This Game? — Check System Requirements';
  setMetaDescription('Check if your PC can run the latest games. Enter your CPU, GPU, and RAM specs to get an instant compatibility check for 20+ popular games including GTA V, Fortnite, Elden Ring and more.');

  const root = document.getElementById('root');
  root.innerHTML = `
    <!-- Ad: Leaderboard Top -->
    <div class="ad-banner leaderboard container" style="margin-top:1rem;">
      <!-- Google AdSense: ca-pub-XXXXXXXX | Slot: XXXXXXXXXX | 728x90 Leaderboard -->
      <span>Advertisement · 728×90</span>
    </div>

    <section class="hero">
      <div class="container">
        <div class="hero-eyebrow">🎮 Free PC Compatibility Checker</div>
        <h1>Can My PC Run <span class="highlight">This Game?</span></h1>
        <p class="hero-sub">Instantly check if your PC meets minimum or recommended requirements for the most popular games on the market.</p>

        <div class="search-wrap">
          <span class="search-icon">🔍</span>
          <input type="text" id="searchInput" placeholder="Search for a game..." autocomplete="off" oninput="filterGames(this.value)" />
        </div>
      </div>
    </section>

    <section class="games-section">
      <div class="container">
        <div class="stats-bar">
          <div class="stat-item"><div class="stat-num">${db.games.length}</div><div class="stat-desc">Games Tracked</div></div>
          <div class="stat-item"><div class="stat-num">Free</div><div class="stat-desc">Always</div></div>
          <div class="stat-item"><div class="stat-num">Instant</div><div class="stat-desc">Results</div></div>
          <div class="stat-item"><div class="stat-num">2025</div><div class="stat-desc">Updated</div></div>
        </div>

        <div class="section-header">
          <div class="section-label">All Games</div>
          <div class="section-title">Pick a game to check</div>
        </div>

        <div class="games-grid" id="gamesGrid">
          ${db.games.map(g => `
            <a href="?game=${g.slug}" class="game-card" data-name="${g.name.toLowerCase()} ${g.fullName.toLowerCase()} ${g.genre.toLowerCase()}">
              <div class="card-cover">
                ${g.coverImage
                  ? `<img src="${g.coverImage}" alt="${g.name} cover art" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                     <div class="card-cover-fallback" style="display:none">${g.icon}</div>`
                  : `<div class="card-cover-fallback">${g.icon}</div>`}
                <span class="card-genre-pill">${g.genre}</span>
              </div>
              <div class="card-body">
                <div class="card-body-left">
                  <div class="card-name">${g.name}</div>
                  <div class="card-genre">${g.genre}</div>
                </div>
                <div class="card-badge">${g.year}</div>
              </div>
            </a>
          `).join('')}
        </div>

        <!-- Ad: Rectangle Mid -->
        <div class="ad-banner rectangle" style="margin-top:2rem;">
          <!-- Google AdSense: ca-pub-XXXXXXXX | Slot: XXXXXXXXXX | 300x250 Rectangle -->
          <span>Advertisement · 300×250</span>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <p class="footer-text">
          © 2025 CanMyPCRun · Requirements sourced from official publishers · 
          <a href="#">Privacy Policy</a> · <a href="#">About</a>
        </p>
      </div>
    </footer>
  `;
}

function filterGames(query) {
  const q = query.toLowerCase().trim();
  document.querySelectorAll('.game-card[data-name]').forEach(card => {
    const name = card.dataset.name;
    card.classList.toggle('hidden', q.length > 0 && !name.includes(q));
  });
}

// ============================================================
// GAME PAGE
// ============================================================
function renderGamePage(game, db) {
  currentGame = game;
  document.title = `Can My PC Run ${game.fullName}? — System Requirements & Compatibility Check`;
  setMetaDescription(`Check if your PC can run ${game.fullName}. See minimum and recommended system requirements for CPU, GPU, RAM and storage. Get an instant compatibility result.`);
  addCanonicalLink(`/can-i-run-${game.slug}`);

  // Structured data (JSON-LD for SEO)
  injectStructuredData({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Can My PC Run ${game.fullName}?`,
    description: `Minimum and recommended system requirements for ${game.fullName}. ${game.description}`,
    url: `https://canmypcrun.app/can-i-run-${game.slug}`,
  });

  const root = document.getElementById('root');
  root.innerHTML = `
    <!-- Ad: Leaderboard Top -->
    <div class="ad-banner leaderboard container" style="margin-top:1rem;">
      <!-- Google AdSense: ca-pub-XXXXXXXX | Slot: XXXXXXXXXX | 728x90 -->
      <span>Advertisement · 728×90</span>
    </div>

    <!-- Game Hero -->
    <section class="game-hero">
      ${game.coverImage ? `<div class="game-hero-banner"><img src="${game.coverImage}" alt="${game.fullName} cover" onerror="this.parentElement.style.display='none'"></div>` : ''}
      <div class="container">
        <div class="game-hero-inner">
          <div class="game-icon-large">${game.icon}</div>
          <div class="game-hero-meta">
            <div class="game-breadcrumb"><a href="/">Home</a> › <a href="/">Games</a> › ${game.fullName}</div>
            <h1>Can My PC Run ${game.fullName}?</h1>
            <div class="game-tags">
              <span class="tag">${game.genre}</span>
              <span class="tag">${game.developer}</span>
              <span class="tag">${game.year}</span>
              <span class="tag">${game.minimum.os}</span>
            </div>
            <p class="game-desc">${game.description}</p>
          </div>
        </div>
      </div>
    </section>

    <div class="container">

      <!-- Compatibility Checker -->
      <section class="checker-section" id="checkerSection">
        <div class="checker-title">Compatibility Checker</div>
        <div class="specs-row">
          <div class="spec-box">
            <label>Your RAM</label>
            <select id="ram">
              <option value="4">4 GB</option>
              <option value="8">8 GB</option>
              <option value="12">12 GB</option>
              <option value="16" selected>16 GB</option>
              <option value="32">32 GB</option>
              <option value="64">64 GB</option>
            </select>
          </div>
          <div class="spec-box">
            <label>Your CPU</label>
            <select id="cpu">
              <option value="1">Intel Core i3 / Ryzen 3</option>
              <option value="2" selected>Intel Core i5 / Ryzen 5</option>
              <option value="3">Intel Core i7 / Ryzen 7</option>
              <option value="4">Intel Core i9 / Ryzen 9</option>
            </select>
          </div>
          <div class="spec-box">
            <label>Your GPU</label>
            <select id="gpu">
              <option value="1">GTX 1050 Ti / RX 570 (Entry)</option>
              <option value="2" selected>GTX 1660 / RX 5600 (Mid)</option>
              <option value="3">RTX 3070 / RX 6700 (High)</option>
              <option value="4">RTX 4080 / RX 7900 (Ultra)</option>
            </select>
          </div>
        </div>
        <button class="check-btn" onclick="runCompatCheck()">⚡ Check Compatibility Now</button>
        <div class="result-box" id="resultBox"></div>
      </section>

      <!-- Ad: In-content -->
      <div class="ad-banner rectangle" style="margin-bottom:2rem;">
        <!-- Google AdSense: ca-pub-XXXXXXXX | Slot: XXXXXXXXXX | 300x250 -->
        <span>Advertisement · 300×250</span>
      </div>

      <!-- FPS Estimator -->
      <section class="fps-section" id="fpsSection">
        <div class="checker-title">FPS Estimator</div>
        <p style="font-size:0.82rem;color:var(--text-2);margin-bottom:0.25rem;">Select your specs above and run the check to see estimated FPS at different quality settings.</p>
        <div class="fps-grid" id="fpsGrid">
          ${renderFpsPlaceholders()}
        </div>
      </section>

      <!-- Requirements -->
      <section class="requirements-section">
        <div class="section-header">
          <div class="section-label">Official Requirements</div>
          <div class="section-title">${game.fullName} System Requirements</div>
        </div>
        <div class="req-grid">
          ${renderReqCard('Minimum Requirements', game.minimum, 'min')}
          ${renderReqCard('Recommended Requirements', game.recommended, 'rec')}
        </div>
      </section>

      <!-- Upgrade Suggestions (shown dynamically) -->
      <section class="upgrades-section hidden" id="upgradesSection">
        <div class="upgrades-title">💡 Upgrade Suggestions</div>
        <div class="upgrades-sub">Your current specs don't fully meet requirements. Here are our recommended upgrades to enjoy ${game.name} at its best:</div>
        <div class="upgrade-cards" id="upgradeCards"></div>
      </section>

      <!-- Other Games -->
      <section style="margin-bottom:3rem;">
        <div class="section-header">
          <div class="section-label">Browse More</div>
          <div class="section-title">Check Other Games</div>
        </div>
        <div class="games-grid">
          ${db.games.filter(g => g.id !== game.id).slice(0, 8).map(g => `
            <a href="?game=${g.slug}" class="game-card">
              <div class="card-cover">
                ${g.coverImage
                  ? `<img src="${g.coverImage}" alt="${g.name} cover art" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                     <div class="card-cover-fallback" style="display:none">${g.icon}</div>`
                  : `<div class="card-cover-fallback">${g.icon}</div>`}
                <span class="card-genre-pill">${g.genre}</span>
              </div>
              <div class="card-body">
                <div class="card-body-left">
                  <div class="card-name">${g.name}</div>
                  <div class="card-genre">${g.genre}</div>
                </div>
              </div>
            </a>
          `).join('')}
        </div>
      </section>

    </div><!-- /container -->

    <footer class="footer">
      <div class="container">
        <p class="footer-text">
          © 2025 CanMyPCRun · Requirements sourced from official publishers · 
          <a href="/">Home</a> · <a href="#">Privacy Policy</a>
        </p>
      </div>
    </footer>
  `;
}

// ---- Requirements card ----
function renderReqCard(title, reqs, type) {
  return `
    <div class="req-card">
      <div class="req-card-header">
        <div class="req-card-title">${title}</div>
        <span class="req-badge ${type}">${type === 'min' ? 'Minimum' : 'Recommended'}</span>
      </div>
      <div class="req-row"><span class="req-key">OS</span><span class="req-val">${reqs.os}</span></div>
      <div class="req-row"><span class="req-key">RAM</span><span class="req-val">${reqs.ram_gb} GB</span></div>
      <div class="req-row"><span class="req-key">CPU</span><span class="req-val">${reqs.cpu}</span></div>
      <div class="req-row"><span class="req-key">GPU</span><span class="req-val">${reqs.gpu}</span></div>
      <div class="req-row"><span class="req-key">Storage</span><span class="req-val">${reqs.storage_gb} GB</span></div>
    </div>
  `;
}

// ---- FPS placeholders ----
function renderFpsPlaceholders() {
  return ['Low', 'Medium', 'High / Ultra'].map(s => `
    <div class="fps-card">
      <div class="fps-setting">${s} Settings</div>
      <div class="fps-value fps-unknown">—</div>
      <div class="fps-label">Run check above</div>
    </div>
  `).join('');
}

// ============================================================
// COMPATIBILITY CHECK
// ============================================================
function runCompatCheck() {
  const game = currentGame;
  if (!game) return;

  const ram = parseInt(document.getElementById('ram').value);
  const cpu = parseInt(document.getElementById('cpu').value);
  const gpu = parseInt(document.getElementById('gpu').value);

  const ramMinOk = ram >= game.minimum.ram_gb;
  const cpuMinOk = cpu >= game.minimum.cpu_tier;
  const gpuMinOk = gpu >= game.minimum.gpu_tier;

  const ramRecOk = ram >= game.recommended.ram_gb;
  const cpuRecOk = cpu >= game.recommended.cpu_tier;
  const gpuRecOk = gpu >= game.recommended.gpu_tier;

  const meetsMin = ramMinOk && cpuMinOk && gpuMinOk;
  const meetsRec = ramRecOk && cpuRecOk && gpuRecOk;

  const type = meetsRec ? 'compatible' : meetsMin ? 'upgrade' : 'incompatible';

  // Result labels
  const resultConfig = {
    compatible: {
      badge: '✓ COMPATIBLE',
      title: 'Your PC can run this game!',
      sub: `Your specs meet or exceed the recommended requirements for ${game.fullName}.`,
    },
    upgrade: {
      badge: '▲ RUNS WITH LIMITS',
      title: 'Your PC meets minimum specs',
      sub: `You can play ${game.name} but may need to lower settings for smooth performance.`,
    },
    incompatible: {
      badge: '✕ NOT COMPATIBLE',
      title: `Your PC can't run ${game.name}`,
      sub: `Your current specs fall below the minimum system requirements.`,
    },
  };

  const cfg = resultConfig[type];

  // Spec rows
  const specRows = [
    { key: 'RAM', userVal: `${ram} GB`, minOk: ramMinOk, recOk: ramRecOk, minReq: `${game.minimum.ram_gb} GB`, recReq: `${game.recommended.ram_gb} GB` },
    { key: 'CPU', userVal: CPU_LABELS[cpu], minOk: cpuMinOk, recOk: cpuRecOk, minReq: `Tier ${game.minimum.cpu_tier}+`, recReq: `Tier ${game.recommended.cpu_tier}+` },
    { key: 'GPU', userVal: GPU_LABELS[gpu], minOk: gpuMinOk, recOk: gpuRecOk, minReq: `Tier ${game.minimum.gpu_tier}+`, recReq: `Tier ${game.recommended.gpu_tier}+` },
  ];

  const specHtml = specRows.map(r => {
    const cls = r.recOk ? 'sc-ok' : r.minOk ? 'sc-warn' : 'sc-fail';
    const status = r.recOk ? '✓ Great' : r.minOk ? '▲ Minimum' : '✕ Below Min';
    return `
      <div class="spec-check">
        <div class="sc-label">${r.key}</div>
        <div class="sc-status ${cls}">${status}</div>
        <div class="sc-detail">${r.userVal}</div>
      </div>
    `;
  }).join('');

  // Tip
  let tip = '';
  if (type === 'incompatible') {
    const missing = [];
    if (!ramMinOk) missing.push(`<strong>RAM</strong> (need ${game.minimum.ram_gb} GB+)`);
    if (!cpuMinOk) missing.push(`<strong>CPU</strong> (need ${game.minimum.cpu_tier === 2 ? 'i5/Ryzen 5' : 'i7/Ryzen 7'}+)`);
    if (!gpuMinOk) missing.push(`<strong>GPU</strong> (need ${GPU_LABELS[game.minimum.gpu_tier]}+)`);
    tip = `You need to upgrade: ${missing.join(', ')}.`;
  } else if (type === 'upgrade') {
    const slow = [];
    if (!ramRecOk) slow.push(`<strong>more RAM</strong> (${game.recommended.ram_gb} GB recommended)`);
    if (!cpuRecOk) slow.push(`a <strong>faster CPU</strong>`);
    if (!gpuRecOk) slow.push(`a <strong>better GPU</strong>`);
    tip = slow.length ? `For best performance, consider upgrading: ${slow.join(', ')}.` : 'You\'re close to recommended specs — enjoy the game!';
  } else {
    tip = `You're well set up for <strong>${game.fullName}</strong>. Expect smooth gameplay at high or ultra settings.`;
  }

  // Render result
  const box = document.getElementById('resultBox');
  box.className = `result-box show ${type}`;
  box.innerHTML = `
    <div class="result-header">
      <span class="result-badge">${cfg.badge}</span>
      <div>
        <div class="result-title">${cfg.title}</div>
        <div class="result-sub">${cfg.sub}</div>
      </div>
    </div>
    <div class="spec-check-grid">${specHtml}</div>
    <div class="result-tip">${tip}</div>
  `;

  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Update FPS
  updateFPS(ram, cpu, gpu, game);

  // Show upgrade suggestions if needed
  if (type !== 'compatible') {
    showUpgrades(ram, cpu, gpu, game);
  } else {
    document.getElementById('upgradesSection').classList.add('hidden');
  }
}

// ============================================================
// FPS ESTIMATION
// ============================================================
function updateFPS(ram, cpu, gpu, game) {
  // Simple model: base score from tier comparison to recommended
  const gpuRatio = gpu / game.recommended.gpu_tier;
  const cpuRatio = cpu / game.recommended.cpu_tier;
  const score = (gpuRatio * 0.7) + (cpuRatio * 0.3); // GPU-weighted

  // Base FPS targets per setting tier
  const baseFPS = {
    low:    Math.round(Math.min(144, 30 + score * 80)),
    medium: Math.round(Math.min(120, 20 + score * 55)),
    high:   Math.round(Math.min(90,  10 + score * 40)),
  };

  const fpsClass = (fps) => fps >= 60 ? 'fps-high' : fps >= 30 ? 'fps-mid' : 'fps-low';
  const fpsNote = (fps) => fps >= 60 ? 'Smooth' : fps >= 30 ? 'Playable' : 'Laggy';

  document.getElementById('fpsGrid').innerHTML = [
    { label: 'Low / Performance', fps: baseFPS.low },
    { label: 'Medium / Balanced', fps: baseFPS.medium },
    { label: 'High / Ultra', fps: baseFPS.high },
  ].map(({ label, fps }) => `
    <div class="fps-card">
      <div class="fps-setting">${label}</div>
      <div class="fps-value ${fpsClass(fps)}">${fps}</div>
      <div class="fps-label">${fpsNote(fps)} FPS (estimated)</div>
    </div>
  `).join('');
}

// ============================================================
// AFFILIATE UPGRADES
// ============================================================
async function showUpgrades(ram, cpu, gpu, game) {
  const db = await loadDB();
  const affil = db.affiliates;
  const section = document.getElementById('upgradesSection');
  const cards = document.getElementById('upgradeCards');

  const suggestions = [];

  if (ram < game.recommended.ram_gb) {
    affil.ram.forEach(item => {
      suggestions.push({ icon: '💾', category: 'RAM', ...item });
    });
  }

  if (gpu < game.recommended.gpu_tier) {
    affil.gpu.slice(0, 2).forEach(item => {
      suggestions.push({ icon: '🎮', category: 'GPU', ...item });
    });
  }

  if (suggestions.length === 0) {
    // suggest SSD if storage might be an issue
    affil.ssd.slice(0, 1).forEach(item => {
      suggestions.push({ icon: '💿', category: 'SSD', ...item });
    });
  }

  cards.innerHTML = suggestions.map(s => `
    <a href="${s.url}" class="upgrade-card" target="_blank" rel="noopener sponsored" data-category="${s.category}">
      <div class="upgrade-icon">${s.icon}</div>
      <div class="upgrade-info">
        <div class="upgrade-label">${s.label}</div>
        <div class="upgrade-price">${s.price}</div>
        <div class="upgrade-tag">${s.tag}</div>
      </div>
      <div class="upgrade-arrow">→</div>
    </a>
  `).join('');

  section.classList.remove('hidden');
}

// ============================================================
// NOT FOUND
// ============================================================
function renderNotFound() {
  document.title = 'Game Not Found — CanMyPCRun';
  const root = document.getElementById('root');
  root.innerHTML = `
    <div class="container">
      <div class="not-found">
        <div style="font-size:4rem;margin-bottom:1rem;">🕹️</div>
        <h2>Game Not Found</h2>
        <p>We don't have this game in our database yet. Try searching for another.</p>
        <a href="/" class="btn-back">← Back to All Games</a>
      </div>
    </div>
  `;
}

// ============================================================
// SEO HELPERS
// ============================================================
function setMetaDescription(desc) {
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'description';
    document.head.appendChild(meta);
  }
  meta.content = desc;
}

function addCanonicalLink(path) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = `https://canmypcrun.app${path}`;
}

function injectStructuredData(data) {
  let script = document.getElementById('structured-data');
  if (!script) {
    script = document.createElement('script');
    script.id = 'structured-data';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

// ---- Boot ----
document.addEventListener('DOMContentLoaded', init);
