const express = require('express');
const session = require('express-session');
const { Pool } = require('pg');

const app = express();
const port = 3000;

app.use(express.json());

app.use(session({
  secret: 'logitrans_secret',
  resave: false,
  saveUninitialized: false,
}));

function auth(req, res, next) {
  if (req.session.user) return next();
  return res.redirect('/login');
}

const pool = new Pool({
  user: 'admin',
  host: 'db',
  database: 'logitrans',
  password: 'admin123',
  port: 5432,
});

const USER = { username: 'admin', password: '123456' };

// ─── SHARED HEAD ────────────────────────────────────────────────────────────────
const sharedHead = `
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:       #060a12;
    --surface:  #0d1526;
    --glass:    rgba(255,255,255,0.04);
    --border:   rgba(255,255,255,0.07);
    --amber:    #f59e0b;
    --amber-dim:#b45309;
    --cyan:     #22d3ee;
    --red:      #f43f5e;
    --green:    #4ade80;
    --text:     #929dac;
    --muted:    #64748b;
    --font-display: 'Bebas Neue', sans-serif;
    --font-mono:    'DM Mono', monospace;
    --font-body:    'DM Sans', sans-serif;
  }

  html, body { height: 100%; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    background-image:
      radial-gradient(ellipse 80% 50% at 50% -20%, rgba(245,158,11,0.08) 0%, transparent 70%),
      repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(255,255,255,0.015) 60px),
      repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(255,255,255,0.015) 60px);
    min-height: 100vh;
  }

  /* ── NAV ── */
  .nav {
    position: sticky; top: 0; z-index: 100;
    background: rgba(6,10,18,0.85);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    padding: 0 32px;
    display: flex; align-items: center; justify-content: space-between;
    height: 64px;
  }
  .nav-brand {
    display: flex; align-items: center; gap: 10px;
    font-family: var(--font-display);
    font-size: 26px;
    letter-spacing: 2px;
    color: var(--amber);
  }
  .nav-brand .dot { color: var(--cyan); }
  .nav-links { display: flex; align-items: center; gap: 4px; }
  .nav-links a {
    color: var(--muted);
    text-decoration: none;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.5px;
    padding: 8px 16px;
    border-radius: 6px;
    transition: all 0.2s;
    text-transform: uppercase;
  }
  .nav-links a:hover { color: var(--text); background: var(--glass); }
  .nav-links a.active { color: var(--amber); }
  .nav-links a.danger { color: var(--red); }
  .nav-links a.danger:hover { background: rgba(244,63,94,0.1); }

  /* ── CARDS ── */
  .card {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 28px;
    transition: border-color 0.3s, transform 0.3s;
    position: relative; overflow: hidden;
  }
  .card::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(245,158,11,0.03) 0%, transparent 60%);
    pointer-events: none;
  }
  .card:hover { border-color: rgba(245,158,11,0.2); transform: translateY(-2px); }

  /* ── INPUTS ── */
  input, select {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    font-family: var(--font-body);
    font-size: 14px;
    padding: 12px 16px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  input:focus, select:focus {
    border-color: var(--amber);
    box-shadow: 0 0 0 3px rgba(245,158,11,0.12);
  }
  input::placeholder { color: var(--muted); }
  select option { background: var(--surface); }

  label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 6px;
  }
  .field { margin-bottom: 18px; }

  /* ── BUTTONS ── */
  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 13px 28px;
    border: none; border-radius: 8px; cursor: pointer;
    font-family: var(--font-body); font-size: 14px; font-weight: 600;
    letter-spacing: 0.5px;
    transition: all 0.2s;
    text-decoration: none;
  }
  .btn-primary {
    background: var(--amber); color: #0a0a0a;
    box-shadow: 0 0 24px rgba(245,158,11,0.3);
  }
  .btn-primary:hover {
    background: #fbbf24;
    box-shadow: 0 0 36px rgba(245,158,11,0.5);
    transform: translateY(-1px);
  }
  .btn-primary:active { transform: scale(0.98); }
  .btn-ghost {
    background: var(--glass); color: var(--text);
    border: 1px solid var(--border);
  }
  .btn-ghost:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.15); }

  /* ── BADGE ── */
  .badge {
    display: inline-block;
    padding: 3px 10px; border-radius: 99px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.5px;
  }
  .badge-green  { background: rgba(74,222,128,0.12); color: var(--green); }
  .badge-amber  { background: rgba(245,158,11,0.12); color: var(--amber); }
  .badge-cyan   { background: rgba(34,211,238,0.12); color: var(--cyan); }
  .badge-red    { background: rgba(244,63,94,0.12); color: var(--red); }

  /* ── TOAST ── */
  #toast {
    position: fixed; bottom: 32px; right: 32px;
    background: var(--surface); border: 1px solid var(--green);
    color: var(--green); padding: 14px 24px; border-radius: 10px;
    font-size: 14px; font-weight: 500;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    transform: translateY(100px); opacity: 0;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    z-index: 9999;
  }
  #toast.show { transform: translateY(0); opacity: 1; }

  /* ── ANIMATIONS ── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse-amber {
    0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
    50%       { box-shadow: 0 0 0 6px rgba(245,158,11,0.1); }
  }
  .fade-up { animation: fadeUp 0.5s ease both; }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }
  .delay-3 { animation-delay: 0.24s; }
  .delay-4 { animation-delay: 0.32s; }
  .delay-5 { animation-delay: 0.40s; }

  /* ── TABLE ── */
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th {
    text-align: left; padding: 12px 16px;
    font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
    color: var(--muted); border-bottom: 1px solid var(--border);
  }
  td { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.04); }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(255,255,255,0.02); }
  .mono { font-family: var(--font-mono); font-size: 12px; }
</style>
`;

// ─── ROUTES ─────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.redirect('/login'));

app.get('/login', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
<title>LogiTrans — Acceso</title>
${sharedHead}
<style>
  .login-wrap {
    min-height: 100vh;
    display: flex; align-items: center; justify-content: center;
  }
  .login-card {
    width: 400px;
    animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both;
  }
  .login-header {
    text-align: center; margin-bottom: 40px;
  }
  .brand-big {
    font-family: var(--font-display);
    font-size: 52px; letter-spacing: 4px;
    color: var(--amber);
    line-height: 1;
  }
  .brand-sub {
    font-size: 12px; letter-spacing: 3px; text-transform: uppercase;
    color: var(--muted); margin-top: 6px;
  }
  .separator {
    width: 40px; height: 2px;
    background: linear-gradient(90deg, var(--amber), transparent);
    margin: 20px auto;
  }
  .error-msg {
    color: var(--red); font-size: 13px;
    text-align: center; margin-top: 12px;
    min-height: 20px;
  }
</style>
</head>
<body>
<div class="login-wrap">
  <div class="login-card">
    <div class="login-header">
      <div class="brand-big">LOGITRANS</div>
      <div class="brand-sub">Sistema de Gestión Logística</div>
      <div class="separator"></div>
    </div>
    <div class="card">
      <div class="field">
        <label>Usuario</label>
        <input id="u" type="text" placeholder="Ingrese su usuario" autocomplete="username">
      </div>
      <div class="field">
        <label>Contraseña</label>
        <input id="p" type="password" placeholder="••••••••" autocomplete="current-password">
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:8px;" onclick="login()">
        Ingresar al sistema
      </button>
      <div class="error-msg" id="err"></div>
    </div>
  </div>
</div>
<script>
  document.addEventListener('keydown', e => { if(e.key==='Enter') login(); });
  async function login(){
    const btn = document.querySelector('.btn-primary');
    btn.textContent = 'Verificando...'; btn.disabled = true;
    try {
      const res = await fetch('/login', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({username:u.value, password:p.value})
      });
      if(res.redirected) { location = res.url; return; }
      const txt = await res.text();
      if(txt==='Error'){
        document.getElementById('err').textContent = '⚠ Credenciales incorrectas';
        p.value='';
      }
    } finally {
      btn.textContent = 'Ingresar al sistema'; btn.disabled = false;
    }
  }
</script>
</body>
</html>`);
});

app.post('/login', (req, res) => {
  if (req.body.username === USER.username && req.body.password === USER.password) {
    req.session.user = true;
    return res.redirect('/dashboard');
  }
  res.send("Error");
});

app.get('/logout', (req, res) => req.session.destroy(() => res.redirect('/login')));

// ─── DASHBOARD ───────────────────────────────────────────────────────────────────
app.get('/dashboard', auth, async (req, res) => {
  const data   = await pool.query('SELECT * FROM ventas ORDER BY id DESC');
  const rows   = data.rows;
  const total  = rows.length;
  const ingresos = rows.reduce((a, v) => a + (v.precio * v.cantidad), 0);
  const entregados = rows.filter(v => v.estado_envio === 'Entregado').length;
  const pendientes = rows.filter(v => v.estado_envio === 'Pendiente').length;

  const last5 = rows.slice(0, 5);

  // Agrupar ventas por producto para el chart
  const byProduct = {};
  rows.forEach(v => {
    byProduct[v.producto] = (byProduct[v.producto] || 0) + Number(v.cantidad);
  });
  const chartLabels = Object.keys(byProduct).slice(0, 10);
  const chartData   = chartLabels.map(k => byProduct[k]);

  const badgeClass = (estado) => {
    if(estado === 'Entregado') return 'badge-green';
    if(estado === 'En tránsito') return 'badge-cyan';
    return 'badge-amber';
  };

  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
<title>LogiTrans — Dashboard</title>
${sharedHead}
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<style>
  .page { padding: 32px; max-width: 1400px; margin: 0 auto; }
  .page-title {
    font-family: var(--font-display);
    font-size: 36px; letter-spacing: 2px;
    color: var(--text); margin-bottom: 4px;
  }
  .page-sub { color: var(--muted); font-size: 13px; margin-bottom: 32px; }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px; margin-bottom: 28px;
  }
  .kpi-card { padding: 24px; }
  .kpi-label {
    font-size: 11px; letter-spacing: 1px; text-transform: uppercase;
    color: var(--muted); margin-bottom: 12px;
    display: flex; align-items: center; gap: 6px;
  }
  .kpi-value {
    font-family: var(--font-display);
    font-size: 44px; letter-spacing: 1px;
    line-height: 1;
  }
  .kpi-value.amber { color: var(--amber); }
  .kpi-value.cyan  { color: var(--cyan); }
  .kpi-value.green { color: var(--green); }
  .kpi-value.red   { color: var(--red); }

  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 20px;
  }
  .section-title {
    font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase;
    color: var(--muted); margin-bottom: 20px;
    display: flex; align-items: center; gap: 8px;
  }
  .section-title::after {
    content: ''; flex: 1; height: 1px; background: var(--border);
  }
  .chart-wrap { height: 260px; position: relative; }

  .status-list { display: flex; flex-direction: column; gap: 14px; }
  .status-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px; border-radius: 10px;
    background: rgba(255,255,255,0.02);
    border: 1px solid var(--border);
  }
  .status-item-left { display: flex; flex-direction: column; gap: 3px; }
  .status-item-name { font-size: 13px; font-weight: 500; }
  .status-item-meta { font-size: 11px; color: var(--muted); font-family: var(--font-mono); }
</style>
</head>
<body>

<nav class="nav">
  <div class="nav-brand">LOGI<span class="dot">.</span>TRANS</div>
  <div class="nav-links">
    <a href="/dashboard" class="active">Dashboard</a>
    <a href="/pos">POS</a>
    <a href="/ventas">Ventas</a>
    <a href="/logout" class="danger">Salir</a>
  </div>
</nav>

<div class="page">
  <div class="page-title fade-up">Panel de Control</div>
  <div class="page-sub fade-up delay-1">Resumen operativo en tiempo real</div>

  <div class="kpi-grid">
    <div class="card kpi-card fade-up delay-1">
      <div class="kpi-label">📦 Total ventas</div>
      <div class="kpi-value amber">${total}</div>
    </div>
    <div class="card kpi-card fade-up delay-2">
      <div class="kpi-label">💰 Ingresos totales</div>
      <div class="kpi-value cyan">$${ingresos.toLocaleString()}</div>
    </div>
    <div class="card kpi-card fade-up delay-3">
      <div class="kpi-label">✅ Entregados</div>
      <div class="kpi-value green">${entregados}</div>
    </div>
    <div class="card kpi-card fade-up delay-4">
      <div class="kpi-label">⏳ Pendientes</div>
      <div class="kpi-value red">${pendientes}</div>
    </div>
  </div>

  <div class="bottom-grid">
    <div class="card fade-up delay-3">
      <div class="section-title">Unidades por producto</div>
      <div class="chart-wrap">
        <canvas id="chart"></canvas>
      </div>
    </div>

    <div class="card fade-up delay-4">
      <div class="section-title">Últimos envíos</div>
      <div class="status-list">
        ${last5.map(v => `
        <div class="status-item">
          <div class="status-item-left">
            <span class="status-item-name">${v.producto}</span>
            <span class="status-item-meta">${v.remitente || '—'} → ${v.destinatario || '—'}</span>
          </div>
          <span class="badge ${badgeClass(v.estado_envio)}">${v.estado_envio}</span>
        </div>`).join('')}
        ${last5.length === 0 ? '<p style="color:var(--muted);text-align:center;font-size:13px;">Sin registros aún</p>' : ''}
      </div>
    </div>
  </div>
</div>

<script>
Chart.defaults.color = '#64748b';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
new Chart(document.getElementById('chart'), {
  type: 'bar',
  data: {
    labels: ${JSON.stringify(chartLabels)},
    datasets: [{
      label: 'Unidades',
      data: ${JSON.stringify(chartData)},
      backgroundColor: 'rgba(245,158,11,0.7)',
      borderColor: 'rgba(245,158,11,1)',
      borderWidth: 1,
      borderRadius: 6,
      borderSkipped: false,
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { family: 'DM Mono', size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { family: 'DM Mono', size: 11 } } }
    }
  }
});
</script>
</body>
</html>`);
});

// ─── POS ─────────────────────────────────────────────────────────────────────────
app.get('/pos', auth, (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
<title>LogiTrans — POS</title>
${sharedHead}
<style>
  .page { padding: 40px 32px; max-width: 640px; margin: 0 auto; }
  .page-title {
    font-family: var(--font-display);
    font-size: 36px; letter-spacing: 2px; margin-bottom: 4px;
  }
  .page-sub { color: var(--muted); font-size: 13px; margin-bottom: 32px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
  .full { grid-column: 1 / -1; }
  .form-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
</style>
</head>
<body>

<nav class="nav">
  <div class="nav-brand">LOGI<span class="dot">.</span>TRANS</div>
  <div class="nav-links">
    <a href="/dashboard">Dashboard</a>
    <a href="/pos" class="active">POS</a>
    <a href="/ventas">Ventas</a>
    <a href="/logout" class="danger">Salir</a>
  </div>
</nav>

<div class="page">
  <div class="page-title fade-up">Punto de Venta</div>
  <div class="page-sub fade-up delay-1">Registrar nuevo envío o transacción</div>

  <div class="card fade-up delay-2">
    <div style="margin-bottom:24px;">
      <div class="section-title" style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);margin-bottom:0;display:flex;align-items:center;gap:8px;">
        Información del producto
        <span style="flex:1;height:1px;background:var(--border);display:block;"></span>
      </div>
    </div>

    <div class="two-col">
      <div class="field full">
        <label>Producto</label>
        <input id="producto" placeholder="Nombre del producto o paquete">
      </div>
      <div class="field">
        <label>Cantidad</label>
        <input id="cantidad" type="number" placeholder="0" min="1">
      </div>
      <div class="field">
        <label>Precio unitario ($)</label>
        <input id="precio" type="number" placeholder="0.00" step="0.01">
      </div>
      <div class="field">
        <label>Remitente</label>
        <input id="remitente" placeholder="Nombre o empresa">
      </div>
      <div class="field">
        <label>Destinatario</label>
        <input id="destinatario" placeholder="Nombre o empresa">
      </div>
      <div class="field full">
        <label>Estado del envío</label>
        <select id="estado">
          <option value="Pendiente">⏳ Pendiente</option>
          <option value="En tránsito">🚚 En tránsito</option>
          <option value="Entregado">✅ Entregado</option>
        </select>
      </div>
    </div>

    <div class="form-footer">
      <a href="/dashboard" class="btn btn-ghost">Cancelar</a>
      <button class="btn btn-primary" id="saveBtn" onclick="save()">
        Guardar registro
      </button>
    </div>
  </div>
</div>

<div id="toast">✓ Venta registrada correctamente</div>

<script>
async function save(){
  const btn = document.getElementById('saveBtn');
  const fields = ['producto','cantidad','precio','remitente','destinatario'];
  for(const f of fields){
    if(!document.getElementById(f).value){
      document.getElementById(f).focus();
      document.getElementById(f).style.borderColor = 'var(--red)';
      setTimeout(()=>document.getElementById(f).style.borderColor='', 1500);
      return;
    }
  }

  btn.textContent = 'Guardando...'; btn.disabled = true;
  await fetch('/venta', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      producto:    producto.value,
      cantidad:    cantidad.value,
      precio:      precio.value,
      remitente:   remitente.value,
      destinatario:destinatario.value,
      estado_envio:estado.value
    })
  });

  ['producto','cantidad','precio','remitente','destinatario'].forEach(id=>document.getElementById(id).value='');
  estado.value = 'Pendiente';

  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'), 3000);

  btn.textContent = 'Guardar registro'; btn.disabled = false;
}
</script>
</body>
</html>`);
});

// ─── INSERT ───────────────────────────────────────────────────────────────────────
app.post('/venta', auth, async (req, res) => {
  const v = req.body;
  await pool.query(
    `INSERT INTO ventas(producto,cantidad,precio,remitente,destinatario,estado_envio)
     VALUES($1,$2,$3,$4,$5,$6)`,
    [v.producto, v.cantidad, v.precio, v.remitente, v.destinatario, v.estado_envio]
  );
  res.send("ok");
});

// ─── TABLA VENTAS ─────────────────────────────────────────────────────────────────
app.get('/ventas', auth, async (req, res) => {
  const r = await pool.query('SELECT * FROM ventas ORDER BY id DESC');
  const rows = r.rows;

  const badgeClass = (estado) => {
    if(estado === 'Entregado') return 'badge-green';
    if(estado === 'En tránsito') return 'badge-cyan';
    return 'badge-amber';
  };

  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
<title>LogiTrans — Ventas</title>
${sharedHead}
<style>
  .page { padding: 32px; max-width: 1200px; margin: 0 auto; }
  .page-header {
    display: flex; align-items: flex-end; justify-content: space-between;
    margin-bottom: 28px;
  }
  .page-title {
    font-family: var(--font-display);
    font-size: 36px; letter-spacing: 2px;
  }
  .page-sub { color: var(--muted); font-size: 13px; margin-top: 2px; }
  .table-wrap { overflow-x: auto; }
  .count-chip {
    background: rgba(245,158,11,0.1);
    color: var(--amber);
    font-size: 12px; font-weight: 600;
    padding: 4px 12px; border-radius: 99px;
    margin-left: 8px;
    font-family: var(--font-mono);
  }
</style>
</head>
<body>

<nav class="nav">
  <div class="nav-brand">LOGI<span class="dot">.</span>TRANS</div>
  <div class="nav-links">
    <a href="/dashboard">Dashboard</a>
    <a href="/pos">POS</a>
    <a href="/ventas" class="active">Ventas</a>
    <a href="/logout" class="danger">Salir</a>
  </div>
</nav>

<div class="page">
  <div class="page-header fade-up">
    <div>
      <div class="page-title">
        Historial de Ventas
        <span class="count-chip">${rows.length}</span>
      </div>
      <div class="page-sub">Todas las transacciones registradas</div>
    </div>
    <a href="/pos" class="btn btn-primary">+ Nueva venta</a>
  </div>

  <div class="card fade-up delay-2">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio</th>
            <th>Total</th>
            <th>Remitente</th>
            <th>Destinatario</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(v => `
          <tr>
            <td class="mono" style="color:var(--muted)">${v.id}</td>
            <td style="font-weight:500">${v.producto}</td>
            <td class="mono">${v.cantidad}</td>
            <td class="mono">$${Number(v.precio).toFixed(2)}</td>
            <td class="mono" style="color:var(--amber)">$${(v.precio * v.cantidad).toFixed(2)}</td>
            <td style="color:var(--muted)">${v.remitente || '—'}</td>
            <td style="color:var(--muted)">${v.destinatario || '—'}</td>
            <td><span class="badge ${badgeClass(v.estado_envio)}">${v.estado_envio}</span></td>
          </tr>`).join('')}
          ${rows.length === 0 ? `
          <tr>
            <td colspan="8" style="text-align:center;color:var(--muted);padding:48px;">
              No hay ventas registradas aún.
              <a href="/pos" style="color:var(--amber);text-decoration:none;margin-left:8px;">+ Crear primera venta</a>
            </td>
          </tr>` : ''}
        </tbody>
      </table>
    </div>
  </div>
</div>

</body>
</html>`);
});

app.listen(port, () => console.log(`LogiTrans running on port ${port}`));