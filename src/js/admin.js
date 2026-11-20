// ========================================
// VoxelPrint — Admin Panel Module v2.0
// Full-featured dashboard with all tabs
// ========================================
import { CONFIG } from './products.js';

const ADMIN_AUTH_KEY = 'obj3d_admin_auth';
const KEYS = {
  orders:        'obj3d_admin_orders',
  demos:         'obj3d_admin_demos',
  registrations: 'obj3d_admin_registrations',
  tunnel:        'obj3d_admin_tunnel',
  pageviews:     'obj3d_admin_pageviews',
};

// ============================================================
// PAGE VIEW TRACKING — call on every page load from main.js
// ============================================================
export function trackPageView() {
  const entry = {
    page:      window.location.pathname || '/',
    timestamp: Date.now(),
    device:    /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
    referrer:  document.referrer || 'direct',
  };
  const views = getData('pageviews');
  views.push(entry);
  // Keep last 5000 entries
  if (views.length > 5000) views.splice(0, views.length - 5000);
  setData('pageviews', views);
}

// ============================================================
// HELPERS
// ============================================================
function getData(type) {
  try {
    return JSON.parse(localStorage.getItem(KEYS[type])) || [];
  } catch {
    return [];
  }
}

function setData(type, data) {
  localStorage.setItem(KEYS[type], JSON.stringify(data));
}

function formatDate(d) {
  if (!d) return '—';
  const date = new Date(typeof d === 'number' ? d : d);
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(d) {
  if (!d) return '—';
  const date = new Date(typeof d === 'number' ? d : d);
  if (isNaN(date)) return '—';
  return date.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatCurrency(n) {
  if (isNaN(n) || n == null) return '0,00€';
  return Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '€';
}

function el(id) { return document.getElementById(id); }

function showToast(msg, type = 'info') {
  const toast = el('admin-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `admin-toast ${type} show`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.classList.remove('show'); }, 3500);
}

// ============================================================
// INIT ADMIN — main entry point called from main.js
// ============================================================
export function initAdmin() {
  // Track this page view
  trackPageView();

  const loginEl   = el('admin-login');
  const shellEl   = el('admin-shell');
  const loginForm = el('admin-login-form');

  if (!loginEl || !shellEl || !loginForm) return;

  // Auto-login if already authenticated in session
  if (sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true') {
    showShell(loginEl, shellEl);
  }

  // Login form submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const pwd     = el('admin-password').value;
    const errorEl = el('login-error');

    if (pwd === CONFIG.adminPassword) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      showShell(loginEl, shellEl);
    } else {
      if (errorEl) errorEl.style.display = 'block';
      el('admin-password').style.borderColor = 'rgba(224,64,251,0.5)';
      setTimeout(() => { el('admin-password').style.borderColor = ''; }, 2000);
    }
  });

  // Logout
  el('admin-logout')?.addEventListener('click', () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    shellEl.classList.remove('visible');
    shellEl.style.display = 'none';
    loginEl.style.display = 'flex';
    showToast('Déconnexion réussie.', 'info');
  });

  // Mobile sidebar toggle
  el('sidebar-toggle')?.addEventListener('click', () => toggleSidebar(true));
  el('sidebar-overlay')?.addEventListener('click', () => toggleSidebar(false));

  // Tab navigation
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.dataset.tab;
      switchTab(tab);
      toggleSidebar(false);
    });
  });

  // Overview refresh button
  el('overview-refresh')?.addEventListener('click', loadAllData);
}

function toggleSidebar(open) {
  const sidebar  = el('admin-sidebar');
  const overlay  = el('sidebar-overlay');
  if (!sidebar) return;
  if (open) {
    sidebar.classList.add('open');
    overlay?.classList.add('show');
  } else {
    sidebar.classList.remove('open');
    overlay?.classList.remove('show');
  }
}

function showShell(loginEl, shellEl) {
  loginEl.style.display = 'none';
  shellEl.style.display = 'flex';
  shellEl.classList.add('visible');
  loadAllData();
  switchTab('overview');
}

function switchTab(tab) {
  // Update nav items
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tab);
  });
  // Update panels
  document.querySelectorAll('.admin-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  const panelId = `panel-${tab}`;
  const panel   = el(panelId);
  if (panel) panel.classList.add('active');

  // Load tab data
  switch (tab) {
    case 'overview':  loadOverview();  break;
    case 'tunnel':    loadTunnel();    break;
    case 'orders':    loadOrders();    break;
    case 'demos':     loadDemos();     break;
    case 'emails':    loadEmails();    break;
    case 'traffic':   loadTraffic();   break;
    case 'settings':  loadSettings();  break;
  }
}

// ============================================================
// LOAD ALL DATA
// ============================================================
function loadAllData() {
  const orders  = getData('orders');
  const demos   = getData('demos');
  const emails  = getData('registrations');

  // Update sidebar badges
  const bO = el('badge-orders');
  const bD = el('badge-demos');
  const bE = el('badge-emails');
  if (bO) bO.textContent = orders.length;
  if (bD) bD.textContent = demos.length;
  if (bE) bE.textContent = emails.length;

  // Load active tab
  const activeTab = document.querySelector('.admin-nav-item.active')?.dataset.tab || 'overview';
  switchTab(activeTab);
}

// ============================================================
// TAB: OVERVIEW
// ============================================================
function loadOverview() {
  const orders   = getData('orders');
  const demos    = getData('demos');
  const emails   = getData('registrations');
  const pageviews = getData('pageviews');

  const revenue  = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const avgOrder = orders.length > 0 ? revenue / orders.length : 0;
  const convRate = pageviews.length > 0 ? ((orders.length / pageviews.length) * 100).toFixed(2) : '0.00';

  // KPI Row 1
  setText('kpi-revenue',   formatCurrency(revenue));
  setText('kpi-orders',    orders.length);
  setText('kpi-demos',     demos.length);
  setText('kpi-leads',     emails.length);

  // KPI Row 2
  setText('kpi-conv',      convRate + '%');
  setText('kpi-avg-order', formatCurrency(avgOrder));

  // Funnel visual
  renderFunnelVisual(orders, demos, emails, pageviews);

  // Product breakdown
  renderProductBreakdown(orders);

  // Recent activity
  renderRecentActivity();
}

function setText(id, val) {
  const e = el(id);
  if (e) e.textContent = val;
}

function renderFunnelVisual(orders, demos, emails, pageviews) {
  const container = el('funnel-visual');
  if (!container) return;

  const steps = [
    { name: 'Visiteurs',    count: pageviews.length,   icon: '👁️' },
    { name: 'Fiche produit', count: pageviews.filter(p => p.page && p.page.includes('product')).length, icon: '🛍️' },
    { name: 'Aperçu demandé', count: demos.length,     icon: '🔍' },
    { name: 'Commande',     count: orders.length,       icon: '📦' },
    { name: 'Paiement',     count: orders.filter(o => o.status === 'paid' || o.status === 'completed' || o.status === 'shipped').length, icon: '💰' },
  ];

  const maxCount = Math.max(...steps.map(s => s.count), 1);

  container.innerHTML = steps.map((step, i) => {
    const prev  = i > 0 ? steps[i - 1].count : step.count;
    const pct   = prev > 0 ? Math.round((step.count / prev) * 100) : 100;
    const isWarn = i > 0 && pct < 40;
    const barW  = Math.max(5, Math.round((step.count / maxCount) * 100));

    return `
      <div class="funnel-step">
        <div class="funnel-step-body">
          <div class="funnel-step-name">${step.icon} ${step.name}</div>
          <div class="funnel-step-count">${step.count.toLocaleString('fr-FR')}</div>
          <div class="funnel-step-conv ${isWarn ? 'warn' : ''}">
            ${i === 0 ? '100%' : (isWarn ? '⚠️ ' : '') + pct + '%'}
          </div>
        </div>
        <div class="funnel-bar-row"><div class="funnel-bar-fill" style="width:${barW}%"></div></div>
        ${i < steps.length - 1 ? '<div class="funnel-arrow"></div>' : ''}
      </div>
    `;
  }).join('');
}

function renderProductBreakdown(orders) {
  const container = el('product-breakdown');
  if (!container) return;

  const products = [
    { id: 'dual-text', name: '🔤 Dual Texte', color: 'var(--gradient-primary)' },
    { id: '3d-map',    name: '🗺️ Map Lieu',   color: 'var(--gradient-gold)' },
    { id: 'gpx-map',   name: '📍 Map GPX',    color: 'var(--gradient-green)' },
  ];

  const counts = {};
  products.forEach(p => { counts[p.id] = 0; });
  orders.forEach(o => {
    (o.items || []).forEach(item => {
      if (item.id && counts[item.id] !== undefined) {
        counts[item.id] += (item.quantity || 1);
      } else {
        // try to match by name
        products.forEach(p => {
          if ((item.name || '').toLowerCase().includes(p.id.replace('-', ' '))) {
            counts[p.id] += (item.quantity || 1);
          }
        });
      }
    });
  });

  const maxCount = Math.max(...Object.values(counts), 1);

  if (orders.length === 0) {
    container.innerHTML = '<p style="color:var(--color-text-muted);font-size:0.875rem;text-align:center;padding:2rem">Aucune donnée</p>';
    return;
  }

  container.innerHTML = products.map(p => `
    <div class="bar-row">
      <div class="bar-label-row">
        <span class="bar-label">${p.name}</span>
        <span class="bar-value">${counts[p.id]} cmd</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.round((counts[p.id] / maxCount) * 100)}%;background:${p.color}"></div>
      </div>
    </div>
  `).join('');
}

function renderRecentActivity() {
  const container = el('recent-activity');
  if (!container) return;

  const tunnel = getData('tunnel');
  const orders = getData('orders');
  const emails = getData('registrations');

  // Build unified activity feed
  const feed = [];

  tunnel.slice(-10).forEach(ev => {
    feed.push({
      ts:    new Date(ev.date || ev.timestamp || Date.now()).getTime(),
      icon:  getEventIcon(ev.type),
      title: getEventLabel(ev.type),
      desc:  ev.email ? `📧 ${ev.email}` : (ev.description || ''),
    });
  });

  orders.slice(-3).forEach(o => {
    if (!tunnel.find(t => t.type === 'order_placed' && t.email === o.customer?.email)) {
      feed.push({
        ts:    new Date(o.date || Date.now()).getTime(),
        icon:  '📦',
        title: 'Nouvelle commande',
        desc:  `${o.customer?.firstName || ''} ${o.customer?.lastName || ''} — ${formatCurrency(o.total)}`,
      });
    }
  });

  emails.slice(-3).forEach(r => {
    if (!tunnel.find(t => t.type === 'registration' && t.email === r.email)) {
      feed.push({
        ts:    new Date(r.date || r.timestamp || Date.now()).getTime(),
        icon:  '📧',
        title: 'Inscription email',
        desc:  r.email || '',
      });
    }
  });

  feed.sort((a, b) => b.ts - a.ts);
  const latest = feed.slice(0, 5);

  if (latest.length === 0) {
    container.innerHTML = '<div class="activity-empty">🕊️<br>Aucune activité récente</div>';
    return;
  }

  container.innerHTML = latest.map(item => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-content">
        <div class="activity-title">${item.icon} ${item.title}</div>
        <div class="activity-time">${item.desc}</div>
        <div class="activity-time text-muted">${formatDateTime(item.ts)}</div>
      </div>
    </div>
  `).join('');
}

// ============================================================
// TAB: TUNNEL DE VENTE
// ============================================================
function loadTunnel() {
  const tunnel   = getData('tunnel');
  const orders   = getData('orders');
  const demos    = getData('demos');
  const emails   = getData('registrations');
  const pageviews = getData('pageviews');

  // Funnel steps cards
  const steps = [
    { num: 1, label: 'Visiteurs',      key: 'pageview',       count: pageviews.length,       color: '#2eccd6' },
    { num: 2, label: 'Fiche produit',  key: 'product_view',   count: pageviews.filter(p => p.page?.includes('product')).length, color: '#1a7abf' },
    { num: 3, label: 'Aperçu demandé', key: 'demo_request',   count: demos.length,           color: '#e040fb' },
    { num: 4, label: 'Commande',       key: 'order_placed',   count: orders.length,          color: '#f5a623' },
    { num: 5, label: 'Paiement reçu',  key: 'payment',        count: orders.filter(o => ['paid','shipped','completed'].includes(o.status)).length, color: '#00e676' },
  ];

  const cardsContainer = el('tunnel-step-cards');
  if (cardsContainer) {
    cardsContainer.innerHTML = steps.map((step, i) => {
      const prevCount = i === 0 ? step.count : steps[i - 1].count;
      const convPct   = prevCount > 0 ? Math.round((step.count / prevCount) * 100) : 100;
      const dropPct   = 100 - convPct;
      const isWarn    = i > 0 && dropPct > 60;

      return `
        <div class="tunnel-card ${isWarn ? 'warn-card' : ''}">
          <div class="tunnel-card-header">
            <div class="tunnel-step-info">
              <div class="tunnel-step-num">${step.num}</div>
              <div class="tunnel-step-label">${step.label}</div>
            </div>
            ${isWarn ? `<span class="status-badge badge-pending">⚠️ Chute importante</span>` : ''}
          </div>
          <div class="tunnel-meta">
            <div class="tunnel-meta-item">
              <div class="tunnel-meta-value" style="color:${step.color}">${step.count.toLocaleString('fr-FR')}</div>
              <div class="tunnel-meta-label">Utilisateurs</div>
            </div>
            <div class="tunnel-meta-item">
              <div class="tunnel-meta-value" style="color:${step.color}">${i === 0 ? '100%' : convPct + '%'}</div>
              <div class="tunnel-meta-label">Taux conv.</div>
            </div>
            <div class="tunnel-meta-item">
              <div class="tunnel-meta-value" style="color:${step.color}">${i === 0 ? '—' : (prevCount - step.count).toLocaleString('fr-FR')}</div>
              <div class="tunnel-meta-label">Abandons</div>
            </div>
          </div>
          ${isWarn ? `
            <div class="drop-warn">
              ⚠️ ${dropPct}% des utilisateurs abandonnent à cette étape — optimisation recommandée
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // Timeline
  renderTunnelTimeline(tunnel);

  // Filters
  el('tunnel-type-filter')?.addEventListener('change', () => applyTunnelFilter(tunnel));
  el('tunnel-date-filter')?.addEventListener('change', () => applyTunnelFilter(tunnel));
  el('tunnel-filter-reset')?.addEventListener('click', () => {
    const typeF = el('tunnel-type-filter');
    const dateF = el('tunnel-date-filter');
    if (typeF) typeF.value = '';
    if (dateF) dateF.value = '';
    renderTunnelTimeline(tunnel);
  });
}

function applyTunnelFilter(allTunnel) {
  const type = el('tunnel-type-filter')?.value;
  const date = el('tunnel-date-filter')?.value;

  let filtered = [...allTunnel];
  if (type) filtered = filtered.filter(ev => ev.type === type);
  if (date) {
    const target = new Date(date);
    filtered = filtered.filter(ev => {
      const d = new Date(ev.date || ev.timestamp || 0);
      return d.toDateString() === target.toDateString();
    });
  }
  renderTunnelTimeline(filtered);
}

function renderTunnelTimeline(events) {
  const container = el('tunnel-timeline');
  if (!container) return;

  const sorted = [...events].reverse().slice(0, 50);

  if (sorted.length === 0) {
    container.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--color-text-muted)">Aucun événement trouvé</p>';
    return;
  }

  container.innerHTML = sorted.map(ev => `
    <div class="timeline-item">
      <div class="timeline-icon">${getEventIcon(ev.type)}</div>
      <div class="timeline-body">
        <div class="timeline-title">${getEventLabel(ev.type)}</div>
        <div class="timeline-desc">${ev.description || ev.email || '—'}</div>
        <div class="timeline-meta">
          ${ev.email ? `<span>📧 ${ev.email}</span>` : ''}
          <span>🕐 ${formatDateTime(ev.date || ev.timestamp)}</span>
          ${ev.page ? `<span>📄 ${ev.page}</span>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// ============================================================
// TAB: COMMANDES
// ============================================================
function loadOrders() {
  const orders    = getData('orders');
  const tbody     = el('orders-tbody');
  const emptyEl   = el('orders-empty');
  const filterSel = el('orders-status-filter');

  if (!tbody) return;

  const renderOrders = (list) => {
    if (list.length === 0) {
      tbody.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'flex';
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';

    tbody.innerHTML = [...list].reverse().map((order, idx) => {
      const statusBadge = getOrderBadge(order.status);
      const items       = (order.items || []).map(i => `${i.icon || ''} ${i.name} ×${i.quantity || 1}`).join('<br>');
      const canShip     = ['pending', 'paid'].includes(order.status);

      return `
        <tr>
          <td><strong style="color:var(--color-accent-cyan);font-family:monospace">${order.id || '#' + (idx + 1)}</strong></td>
          <td>${formatDate(order.date)}</td>
          <td>
            <strong>${order.customer?.firstName || ''} ${order.customer?.lastName || ''}</strong><br>
            <small style="color:var(--color-text-muted)">${order.customer?.email || '—'}</small>
          </td>
          <td style="font-size:0.78rem">${items || '—'}</td>
          <td><strong>${formatCurrency(order.total)}</strong></td>
          <td>${statusBadge}</td>
          <td>
            ${canShip ? `<button class="btn btn-secondary btn-xs" data-ship="${order.id}">🚚 Expédier</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    // Ship action
    tbody.querySelectorAll('[data-ship]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ship;
        markOrderShipped(id);
      });
    });
  };

  renderOrders(orders);

  filterSel?.addEventListener('change', () => {
    const val = filterSel.value;
    const filtered = val ? orders.filter(o => o.status === val) : orders;
    renderOrders(filtered);
  });
}

function markOrderShipped(orderId) {
  const orders = getData('orders');
  const idx    = orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  orders[idx].status = 'shipped';
  setData('orders', orders);
  showToast(`✅ Commande ${orderId} marquée comme expédiée`, 'success');
  loadOrders();
}

// ============================================================
// TAB: APERÇUS / DEVIS
// ============================================================
function loadDemos() {
  const demos   = getData('demos');
  const tbody   = el('demos-tbody');
  const emptyEl = el('demos-empty');

  if (!tbody) return;

  const renderDemos = (list) => {
    if (list.length === 0) {
      tbody.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'flex';
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';

    tbody.innerHTML = [...list].reverse().map((demo, idx) => {
      const isPending = !demo.status || demo.status === 'pending';
      const details   = formatDemoDetails(demo.details);

      return `
        <tr>
          <td>${formatDate(demo.date || demo.timestamp)}</td>
          <td><span class="status-badge badge-new">${demo.productName || demo.product || '—'}</span></td>
          <td style="color:var(--color-text-primary)">${demo.email || '—'}</td>
          <td style="font-size:0.78rem;max-width:220px">${details}</td>
          <td>
            <span class="status-badge ${isPending ? 'badge-pending' : 'badge-treated'}">
              ${isPending ? 'En attente' : 'Traité'}
            </span>
          </td>
          <td>
            ${isPending ? `<button class="btn btn-ghost btn-xs" data-treat="${idx}">✅ Traité</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    // Mark treated
    tbody.querySelectorAll('[data-treat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const realIdx = demos.length - 1 - parseInt(btn.dataset.treat);
        if (demos[realIdx]) {
          demos[realIdx].status = 'treated';
          setData('demos', demos);
          showToast('✅ Demande marquée comme traitée', 'success');
          loadDemos();
        }
      });
    });
  };

  const productFilter = el('demos-product-filter');
  const statusFilter  = el('demos-status-filter');

  const applyFilter = () => {
    const pv = productFilter?.value || '';
    const sv = statusFilter?.value  || '';
    let filtered = [...demos];
    if (pv) filtered = filtered.filter(d => (d.product || d.productName || '').toLowerCase().includes(pv));
    if (sv) filtered = filtered.filter(d => sv === 'treated' ? d.status === 'treated' : (!d.status || d.status === 'pending'));
    renderDemos(filtered);
  };

  renderDemos(demos);
  productFilter?.addEventListener('change', applyFilter);
  statusFilter?.addEventListener('change', applyFilter);
}

// ============================================================
// TAB: LEADS & EMAILS
// ============================================================
function loadEmails() {
  const emails  = getData('registrations');
  const tbody   = el('emails-tbody');
  const emptyEl = el('emails-empty');

  if (!tbody) return;

  if (emails.length === 0) {
    tbody.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'flex';
  } else {
    if (emptyEl) emptyEl.style.display = 'none';
    tbody.innerHTML = [...emails].reverse().map(reg => `
      <tr>
        <td style="color:var(--color-text-primary)">${reg.email || '—'}</td>
        <td>${formatDate(reg.date || reg.timestamp)}</td>
        <td><span class="status-badge badge-new">${reg.source || 'Newsletter'}</span></td>
        <td><code style="color:var(--color-accent-green);font-size:0.78rem">${reg.code || reg.discountCode || 'N/A'}</code></td>
        <td><span class="status-badge badge-paid">Actif</span></td>
      </tr>
    `).join('');
  }

  // CSV export
  el('export-emails-csv')?.addEventListener('click', () => exportCSV(emails, 'leads', ['email','date','source','code']));
}

// ============================================================
// TAB: TRAFIC
// ============================================================
function loadTraffic() {
  const pageviews = getData('pageviews');

  // KPI
  const uniquePages = [...new Set(pageviews.map(p => p.page))];
  const today       = new Date().toDateString();
  const todayViews  = pageviews.filter(p => new Date(p.timestamp).toDateString() === today);

  setText('traffic-total',  pageviews.length);
  setText('traffic-pages',  uniquePages.length);
  setText('traffic-today',  todayViews.length);

  // Top pages
  const pageCounts = {};
  const pageDevices = {};
  pageviews.forEach(p => {
    const page = p.page || '/';
    pageCounts[page]  = (pageCounts[page]  || 0) + 1;
    if (!pageDevices[page]) pageDevices[page] = { mobile: 0, desktop: 0 };
    pageDevices[page][p.device === 'mobile' ? 'mobile' : 'desktop']++;
  });

  const topPages = Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const tpTable = el('traffic-pages-table');
  if (tpTable) {
    if (topPages.length === 0) {
      tpTable.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--color-text-muted);padding:1.5rem">Aucune donnée</td></tr>';
    } else {
      tpTable.innerHTML = topPages.map(([page, count]) => {
        const d = pageDevices[page] || {};
        const topDevice = (d.mobile || 0) >= (d.desktop || 0) ? '📱' : '💻';
        return `
          <tr>
            <td><code style="color:var(--color-accent-cyan);font-size:0.75rem">${page}</code></td>
            <td><strong>${count}</strong></td>
            <td>${topDevice}</td>
          </tr>
        `;
      }).join('');
    }
  }

  // Devices donut
  const mobileCount  = pageviews.filter(p => p.device === 'mobile').length;
  const desktopCount = pageviews.length - mobileCount;
  const mobilePct    = pageviews.length > 0 ? Math.round((mobileCount / pageviews.length) * 100) : 0;
  const desktopPct   = 100 - mobilePct;

  setText('donut-mobile-pct',    mobilePct + '%');
  setText('donut-mobile-label',  mobilePct + '% (' + mobileCount + ')');
  setText('donut-desktop-label', desktopPct + '% (' + desktopCount + ')');

  // SVG donut arcs
  const mobileArc  = el('donut-mobile-arc');
  const desktopArc = el('donut-desktop-arc');
  if (mobileArc && desktopArc) {
    const circumference = 100;
    const mobileDash    = mobilePct;
    const desktopDash   = desktopPct;
    setTimeout(() => {
      mobileArc.setAttribute('stroke-dasharray',  `${mobileDash} ${circumference - mobileDash}`);
      mobileArc.setAttribute('stroke-dashoffset', '25');
      desktopArc.setAttribute('stroke-dasharray',  `${desktopDash} ${circumference - desktopDash}`);
      desktopArc.setAttribute('stroke-dashoffset', `${25 - mobileDash}`);
    }, 100);
  }

  // Referrers
  const refCounts = {};
  pageviews.forEach(p => {
    let ref = p.referrer || 'direct';
    try {
      if (ref && ref !== 'direct') {
        const u = new URL(ref);
        ref = u.hostname;
      }
    } catch { ref = 'direct'; }
    refCounts[ref] = (refCounts[ref] || 0) + 1;
  });

  const refTable = el('referrers-table');
  if (refTable) {
    const refs = Object.entries(refCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    if (refs.length === 0) {
      refTable.innerHTML = '<tr><td colspan="2" style="text-align:center;color:var(--color-text-muted);padding:1.5rem">Aucun référent</td></tr>';
    } else {
      refTable.innerHTML = refs.map(([ref, count]) => `
        <tr>
          <td>${ref === 'direct' ? '🏠 Accès direct' : `🔗 ${ref}`}</td>
          <td><strong>${count}</strong></td>
        </tr>
      `).join('');
    }
  }

  // Weekly sparkline (last 7 days)
  const sparklineEl  = el('weekly-sparkline');
  const labelsEl     = el('weekly-labels');

  if (sparklineEl) {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toDateString();
      const count  = pageviews.filter(p => new Date(p.timestamp).toDateString() === dayStr).length;
      days.push({ label: d.toLocaleDateString('fr-FR', { weekday: 'short' }), count });
    }
    const maxDay = Math.max(...days.map(d => d.count), 1);

    sparklineEl.innerHTML = days.map(d => {
      const h = Math.max(5, Math.round((d.count / maxDay) * 100));
      return `<div class="sparkline-bar" style="height:${h}%" title="${d.count} vues"></div>`;
    }).join('');

    if (labelsEl) {
      labelsEl.innerHTML = days.map(d =>
        `<span class="sparkline-label">${d.label}</span>`
      ).join('');
    }
  }
}

// ============================================================
// TAB: PARAMÈTRES
// ============================================================
function loadSettings() {
  // Site info (read-only from CONFIG)
  const siteNameEl    = el('info-sitename');
  const emailEl       = el('info-email');
  const discountEl    = el('info-discount');

  if (siteNameEl) siteNameEl.value   = CONFIG.siteName    || 'VoxelPrint';
  if (emailEl)    emailEl.value      = 'contact@voxel3d.fr';
  if (discountEl) discountEl.value   = (CONFIG.discountPercent || 10) + '%';

  // Change password
  el('change-password-btn')?.addEventListener('click', () => {
    const current  = el('current-password')?.value;
    const newPwd   = el('new-password')?.value;
    const confirm  = el('confirm-password')?.value;

    if (!current || current !== CONFIG.adminPassword) {
      showToast('❌ Mot de passe actuel incorrect', 'error');
      return;
    }
    if (!newPwd || newPwd.length < 6) {
      showToast('❌ Nouveau mot de passe trop court (min. 6 caractères)', 'error');
      return;
    }
    if (newPwd !== confirm) {
      showToast('❌ Les mots de passe ne correspondent pas', 'error');
      return;
    }
    // Note: For a real app this would call an API; here we update CONFIG in memory
    CONFIG.adminPassword = newPwd;
    showToast('✅ Mot de passe mis à jour (session courante)', 'success');
    el('current-password').value = '';
    el('new-password').value = '';
    el('confirm-password').value = '';
  });

  // Export all JSON
  el('export-json-btn')?.addEventListener('click', () => {
    const data = {};
    Object.keys(KEYS).forEach(k => { data[k] = getData(k); });
    data.exportedAt = new Date().toISOString();
    downloadJSON(data, 'voxelprint_export.json');
    showToast('✅ Export JSON téléchargé', 'success');
  });

  el('export-orders-csv-btn')?.addEventListener('click', () => {
    exportCSV(getData('orders'), 'commandes', ['id','date','customer.email','total','status']);
  });

  el('export-leads-csv-btn')?.addEventListener('click', () => {
    exportCSV(getData('registrations'), 'leads', ['email','date','source','code']);
  });

  // Danger zone — per-key clear
  document.querySelectorAll('[data-clear]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.clear;
      if (confirm(`Supprimer les données "${key}" ? Cette action est irréversible.`)) {
        setData(key, []);
        showToast(`🗑️ Données "${key}" supprimées`, 'info');
      }
    });
  });

  // Clear all
  el('clear-all-btn')?.addEventListener('click', () => {
    if (confirm('ATTENTION : Supprimer TOUTES les données VoxelPrint du localStorage ? Cette action est irréversible.')) {
      if (confirm('Êtes-vous vraiment sûr ? Il n\'y a pas de retour en arrière possible.')) {
        Object.values(KEYS).forEach(k => localStorage.removeItem(k));
        showToast('💥 Toutes les données ont été supprimées', 'info');
      }
    }
  });
}

// ============================================================
// EXPORT HELPERS
// ============================================================
function exportCSV(data, filename, fields) {
  if (!data || data.length === 0) {
    showToast('⚠️ Aucune donnée à exporter', 'info');
    return;
  }

  const getVal = (obj, field) => {
    const parts = field.split('.');
    let val = obj;
    for (const p of parts) { val = val?.[p]; }
    if (val === undefined || val === null) return '';
    if (val instanceof Date) return val.toISOString();
    return String(val).replace(/"/g, '""');
  };

  const header = fields.join(',');
  const rows   = data.map(row =>
    fields.map(f => `"${getVal(row, f)}"`).join(',')
  );
  const csv    = [header, ...rows].join('\n');
  const blob   = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url    = URL.createObjectURL(blob);
  const link   = document.createElement('a');
  link.href    = url;
  link.download = `voxelprint_${filename}_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`✅ CSV exporté (${data.length} entrées)`, 'success');
}

function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ============================================================
// LOOKUP HELPERS
// ============================================================
function getEventIcon(type) {
  const map = {
    demo_request:     '🔍',
    order_placed:     '🛒',
    payment_received: '💰',
    reservation:      '📋',
    registration:     '📧',
    pageview:         '👁️',
    product_view:     '🛍️',
  };
  return map[type] || '📌';
}

function getEventLabel(type) {
  const map = {
    demo_request:     'Demande d\'aperçu',
    order_placed:     'Nouvelle commande',
    payment_received: 'Paiement reçu',
    reservation:      'Réservation',
    registration:     'Inscription email',
    pageview:         'Page visitée',
    product_view:     'Fiche produit vue',
  };
  return map[type] || type;
}

function getOrderBadge(status) {
  const map = {
    paid:      '<span class="status-badge badge-paid">Payé</span>',
    pending:   '<span class="status-badge badge-pending">En attente</span>',
    shipped:   '<span class="status-badge badge-shipped">Expédié</span>',
    cancelled: '<span class="status-badge badge-cancelled">Annulé</span>',
    completed: '<span class="status-badge badge-paid">Terminé</span>',
    reserved:  '<span class="status-badge badge-new">Réservé</span>',
  };
  return map[status] || `<span class="status-badge badge-pending">${status || '—'}</span>`;
}

function formatDemoDetails(details) {
  if (!details) return '<span style="color:var(--color-text-muted)">N/A</span>';
  const parts = [];
  if (details.text1)    parts.push(`Texte 1: <strong>"${details.text1}"</strong>`);
  if (details.text2)    parts.push(`Texte 2: <strong>"${details.text2}"</strong>`);
  if (details.location) parts.push(`Lieu: <strong>"${details.location}"</strong>`);
  if (details.fileName) parts.push(`Fichier: <strong>${details.fileName}</strong>`);
  if (details.notes)    parts.push(`Notes: ${details.notes}`);
  return parts.join('<br>') || '<span style="color:var(--color-text-muted)">N/A</span>';
}
