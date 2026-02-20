/* ── DATA ─────────────────────────────────────────────────── */

const STOCKS = [
  { sym: 'AAPL', name: 'Apple Inc.',       price: 189.34, change: 2.47,  pct: 1.32,  mktCap: '2.94T', vol: '58.3M' },
  { sym: 'MSFT', name: 'Microsoft Corp.',  price: 378.85, change: 4.12,  pct: 1.10,  mktCap: '2.81T', vol: '21.7M' },
  { sym: 'NVDA', name: 'NVIDIA Corp.',     price: 498.20, change: 14.65, pct: 3.03,  mktCap: '1.23T', vol: '43.2M' },
  { sym: 'GOOGL', name: 'Alphabet Inc.',   price: 140.93, change: -1.22, pct: -0.86, mktCap: '1.78T', vol: '24.1M' },
  { sym: 'AMZN', name: 'Amazon.com Inc.',  price: 178.25, change: 2.95,  pct: 1.68,  mktCap: '1.85T', vol: '35.6M' },
  { sym: 'META', name: 'Meta Platforms',   price: 484.10, change: 7.30,  pct: 1.53,  mktCap: '1.24T', vol: '18.9M' },
  { sym: 'TSLA', name: 'Tesla Inc.',       price: 247.68, change: -5.42, pct: -2.14, mktCap: '790B',  vol: '112M'  },
  { sym: 'JPM',  name: 'JPMorgan Chase',   price: 196.40, change: 1.10,  pct: 0.56,  mktCap: '568B',  vol: '9.8M'  },
];

const INDICES = [
  { sym: 'S&P 500', price: 4783.45, change:  18.23, pct:  0.38 },
  { sym: 'NASDAQ',  price: 15011.35, change:  92.10, pct:  0.62 },
  { sym: 'DOW',     price: 37440.20, change: -44.80, pct: -0.12 },
  { sym: 'VIX',     price: 14.32,   change:  -0.85, pct: -5.60 },
];

const TICKER_TAPE = [
  ...STOCKS,
  { sym: 'BTC-USD', name: 'Bitcoin',     price: 43210.50, change: 1200.30, pct:  2.86 },
  { sym: 'ETH-USD', name: 'Ethereum',    price: 2245.80,  change:  -45.20, pct: -1.97 },
  { sym: 'SPY',     name: 'SPDR S&P500', price: 478.20,   change:    1.85, pct:  0.39 },
  { sym: 'QQQ',     name: 'Invesco QQQ', price: 399.55,   change:    3.20, pct:  0.81 },
];

const ALLOCATION = [
  { label: 'Technology',  pct: 68, color: '#00e5a0' },
  { label: 'Finance',     pct: 14, color: '#f5c842' },
  { label: 'Consumer',    pct: 10, color: '#4d9fff' },
  { label: 'Other',       pct:  8, color: '#a065ff' },
];

const MOVERS = [
  { sym: 'NVDA', chg: 3.03,  dir: 'up' },
  { sym: 'TSLA', chg: -2.14, dir: 'down' },
  { sym: 'META', chg: 1.53,  dir: 'up' },
  { sym: 'AMZN', chg: 1.68,  dir: 'up' },
  { sym: 'GOOGL',chg: -0.86, dir: 'down' },
];

const TRADES = [
  { type: 'buy',  sym: 'AAPL', qty: 10,  price: 188.90, time: '10:42 AM' },
  { type: 'sell', sym: 'TSLA', qty: 5,   price: 252.10, time: '09:15 AM' },
  { type: 'buy',  sym: 'NVDA', qty: 3,   price: 491.50, time: 'Yesterday' },
  { type: 'buy',  sym: 'MSFT', qty: 8,   price: 375.20, time: 'Yesterday' },
  { type: 'sell', sym: 'META', qty: 12,  price: 476.80, time: '2 days ago' },
];

/* ── STATE ───────────────────────────────────────────────── */
let activeStock = STOCKS[0];
let activeTimeframe = '1D';
let activeChartType = 'line';
let chartData = [];

/* ── HELPERS ─────────────────────────────────────────────── */
const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtPrice = n => '$' + fmt(n, 2);
const fmtChg  = (n, showPlus = true) => (n > 0 && showPlus ? '+' : '') + fmt(n, 2);
const fmtPct  = (n, showPlus = true) => (n > 0 && showPlus ? '+' : '') + fmt(n, 2) + '%';
const cls     = n => n >= 0 ? 'up' : 'down';

/* ── LIVE CLOCK ──────────────────────────────────────────── */
function updateClock() {
  const now = new Date();
  const t = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const d = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('liveClock').textContent = `${d}  ${t}`;
}
setInterval(updateClock, 1000);
updateClock();

/* Market open: Mon-Fri 9:30 AM – 4:00 PM ET */
function isMarketOpen() {
  const now = new Date();
  const day = now.getDay();
  const h = now.getHours(), m = now.getMinutes();
  const mins = h * 60 + m;
  return day >= 1 && day <= 5 && mins >= 570 && mins < 960;
}
function updateMarketStatus() {
  const el = document.getElementById('marketStatus');
  const dot = document.querySelector('.dot');
  if (!isMarketOpen()) {
    el.textContent = 'MARKET CLOSED';
    dot.style.background = '#ff4d6d';
    dot.style.boxShadow = '0 0 6px #ff4d6d';
    document.querySelector('.market-pill').style.borderColor = 'rgba(255,77,109,0.25)';
    document.querySelector('.market-pill').style.background = 'rgba(255,77,109,0.08)';
    document.querySelector('.market-pill').style.color = '#ff4d6d';
  }
}
updateMarketStatus();

/* ── TICKER TAPE ─────────────────────────────────────────── */
function buildTickerTape() {
  const track = document.getElementById('tickerTrack');
  const items = [...TICKER_TAPE, ...TICKER_TAPE]; // duplicate for loop
  track.innerHTML = items.map(s => `
    <div class="tt-item">
      <span class="sym">${s.sym}</span>
      <span class="val">${fmtPrice(s.price)}</span>
      <span class="chg ${cls(s.change)}">${fmtPct(s.pct)}</span>
    </div>
  `).join('');
}
buildTickerTape();

/* ── WATCHLIST ───────────────────────────────────────────── */
function buildWatchlist() {
  const ul = document.getElementById('watchlist');
  ul.innerHTML = STOCKS.map((s, i) => `
    <li class="${i === 0 ? 'active' : ''}" data-idx="${i}">
      <div class="wl-left">
        <span class="sym">${s.sym}</span>
        <span class="name">${s.name}</span>
      </div>
      <div class="wl-right">
        <span class="price">${fmtPrice(s.price)}</span>
        <span class="chg ${cls(s.change)}">${fmtPct(s.pct)}</span>
      </div>
    </li>
  `).join('');

  ul.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      ul.querySelectorAll('li').forEach(l => l.classList.remove('active'));
      li.classList.add('active');
      activeStock = STOCKS[+li.dataset.idx];
      updateHero();
      regenerateChartData();
      drawChart();
      updateStats();
    });
  });
}
buildWatchlist();

/* ── INDICES ─────────────────────────────────────────────── */
function buildIndices() {
  const ul = document.getElementById('indicesList');
  ul.innerHTML = INDICES.map(s => `
    <li>
      <div class="wl-left">
        <span class="sym">${s.sym}</span>
      </div>
      <div class="wl-right">
        <span class="price">${fmt(s.price)}</span>
        <span class="chg ${cls(s.change)}">${fmtPct(s.pct)}</span>
      </div>
    </li>
  `).join('');
}
buildIndices();

/* ── HERO ────────────────────────────────────────────────── */
function updateHero() {
  const s = activeStock;
  document.getElementById('heroTicker').textContent = s.sym;
  document.getElementById('heroName').textContent = s.name;
  document.getElementById('heroPrice').textContent = fmtPrice(s.price);

  const amt = document.getElementById('heroChangeAmt');
  const pct = document.getElementById('heroChangePct');
  amt.textContent = fmtChg(s.change);
  pct.textContent = `(${fmtPct(s.pct)})`;
  [amt, pct].forEach(el => {
    el.className = cls(s.change);
  });
}
updateHero();

/* ── STATS ───────────────────────────────────────────────── */
function updateStats() {
  const s = activeStock;
  const prices = chartData.map(d => d.close);
  const high = Math.max(...prices);
  const low  = Math.min(...prices);
  document.getElementById('statOpen').textContent  = fmtPrice(chartData[0]?.close || s.price * 0.99);
  document.getElementById('statHigh').textContent  = fmtPrice(high);
  document.getElementById('statLow').textContent   = fmtPrice(low);
  document.getElementById('statClose').textContent = fmtPrice(s.price);
  document.getElementById('statVol').textContent   = s.vol;
  document.getElementById('statMktCap').textContent = s.mktCap;
}

/* ── CHART DATA GENERATOR ────────────────────────────────── */
function generatePriceSeries(basePrice, points, volatility = 0.012) {
  const data = [];
  let price = basePrice * (1 - (Math.random() * 0.04 + 0.01));
  const now = Date.now();
  const intervals = { '1D': 5 * 60e3, '1W': 30 * 60e3, '1M': 4 * 60 * 60e3, '3M': 12 * 60 * 60e3, '1Y': 24 * 60 * 60e3 };
  const interval = intervals[activeTimeframe] || 5 * 60e3;

  for (let i = 0; i < points; i++) {
    const t = new Date(now - (points - i) * interval);
    const trend = (Math.random() - 0.47) * volatility;
    price = Math.max(price * (1 + trend), basePrice * 0.7);
    const open  = price;
    const close = price * (1 + (Math.random() - 0.5) * 0.006);
    const high  = Math.max(open, close) * (1 + Math.random() * 0.004);
    const low   = Math.min(open, close) * (1 - Math.random() * 0.004);
    data.push({ t, open, close, high, low, price: close });
    price = close;
  }

  // Nudge last point to match current price
  const scale = activeStock.price / data[data.length - 1].close;
  return data.map(d => ({
    ...d,
    open: d.open * scale, close: d.close * scale,
    high: d.high * scale, low: d.low * scale, price: d.close * scale
  }));
}

function regenerateChartData() {
  const counts = { '1D': 78, '1W': 84, '1M': 90, '3M': 90, '1Y': 252 };
  const vols   = { '1D': 0.008, '1W': 0.012, '1M': 0.018, '3M': 0.022, '1Y': 0.028 };
  chartData = generatePriceSeries(activeStock.price, counts[activeTimeframe] || 78, vols[activeTimeframe] || 0.01);
  updateStats();
}
regenerateChartData();

/* ── CHART ───────────────────────────────────────────────── */
const canvas  = document.getElementById('stockChart');
const ctx     = canvas.getContext('2d');
const tooltip = document.getElementById('chartTooltip');
let hoverIdx  = -1;

function resizeCanvas() {
  const wrap = canvas.parentElement;
  canvas.width  = wrap.clientWidth;
  canvas.height = wrap.clientHeight;
  drawChart();
}

function drawChart() {
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!chartData.length) return;

  const PAD = { top: 20, right: 60, bottom: 32, left: 12 };
  const cW = W - PAD.left - PAD.right;
  const cH = H - PAD.top - PAD.bottom;

  const prices = chartData.flatMap(d => [d.high, d.low]);
  let minP = Math.min(...prices);
  let maxP = Math.max(...prices);
  const pad = (maxP - minP) * 0.1;
  minP -= pad; maxP += pad;
  const rng = maxP - minP;

  const xOf = i => PAD.left + (i / (chartData.length - 1)) * cW;
  const yOf = p => PAD.top + cH - ((p - minP) / rng) * cH;

  const isUp = chartData[chartData.length - 1].close >= chartData[0].close;
  const mainColor = isUp ? '#00e5a0' : '#ff4d6d';

  if (activeChartType === 'line') {
    drawLineChart(ctx, chartData, xOf, yOf, mainColor, W, H, PAD, cH);
  } else {
    drawCandleChart(ctx, chartData, xOf, yOf, cW);
  }

  drawAxes(ctx, chartData, minP, maxP, xOf, yOf, W, H, PAD, cW, cH, rng);

  if (hoverIdx >= 0 && hoverIdx < chartData.length) {
    drawCrosshair(ctx, hoverIdx, xOf, yOf, H, PAD, chartData);
  }
}

function drawLineChart(ctx, data, xOf, yOf, color, W, H, PAD, cH) {
  // Gradient fill
  const grad = ctx.createLinearGradient(0, PAD.top, 0, PAD.top + cH);
  grad.addColorStop(0, color.replace(')', ', 0.18)').replace('rgb', 'rgba').replace('#00e5a0','rgba(0,229,160,0.18)').replace('#ff4d6d','rgba(255,77,109,0.18)'));
  grad.addColorStop(1, 'rgba(7,9,13,0)');

  ctx.beginPath();
  ctx.moveTo(xOf(0), yOf(data[0].close));
  for (let i = 1; i < data.length; i++) ctx.lineTo(xOf(i), yOf(data[i].close));
  ctx.lineTo(xOf(data.length - 1), H - PAD.bottom);
  ctx.lineTo(xOf(0), H - PAD.bottom);
  ctx.closePath();
  ctx.fillStyle = color === '#00e5a0' ? 'rgba(0,229,160,0.08)' : 'rgba(255,77,109,0.08)';
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(xOf(0), yOf(data[0].close));
  for (let i = 1; i < data.length; i++) ctx.lineTo(xOf(i), yOf(data[i].close));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Dot at latest
  const lx = xOf(data.length - 1), ly = yOf(data[data.length - 1].close);
  ctx.beginPath();
  ctx.arc(lx, ly, 4, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawCandleChart(ctx, data, xOf, yOf, cW) {
  const cw = Math.max(2, (cW / data.length) * 0.6);

  data.forEach((d, i) => {
    const x = xOf(i);
    const isUp = d.close >= d.open;
    const color = isUp ? '#00e5a0' : '#ff4d6d';

    // Wick
    ctx.beginPath();
    ctx.moveTo(x, yOf(d.high));
    ctx.lineTo(x, yOf(d.low));
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Body
    const y1 = yOf(Math.max(d.open, d.close));
    const y2 = yOf(Math.min(d.open, d.close));
    const bh = Math.max(y2 - y1, 1);
    ctx.fillStyle = color;
    ctx.globalAlpha = isUp ? 0.9 : 0.8;
    ctx.fillRect(x - cw / 2, y1, cw, bh);
    ctx.globalAlpha = 1;
  });
}

function drawAxes(ctx, data, minP, maxP, xOf, yOf, W, H, PAD, cW, cH, rng) {
  const steps = 5;
  ctx.font = '10px Space Mono, monospace';
  ctx.fillStyle = '#4a6678';
  ctx.textAlign = 'left';

  for (let i = 0; i <= steps; i++) {
    const price = minP + (rng / steps) * i;
    const y = yOf(price);

    // Grid line
    ctx.beginPath();
    ctx.moveTo(PAD.left, y);
    ctx.lineTo(W - PAD.right, y);
    ctx.strokeStyle = 'rgba(30,39,51,0.8)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Price label
    ctx.fillText('$' + price.toFixed(2), W - PAD.right + 6, y + 3.5);
  }

  // X-axis date labels
  const labelEvery = Math.floor(data.length / 6);
  ctx.textAlign = 'center';
  data.forEach((d, i) => {
    if (i % labelEvery === 0) {
      let label;
      if (activeTimeframe === '1D') label = d.t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      else if (activeTimeframe === '1Y') label = d.t.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      else label = d.t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      ctx.fillText(label, xOf(i), H - PAD.bottom + 16);
    }
  });
}

function drawCrosshair(ctx, idx, xOf, yOf, H, PAD, data) {
  const x = xOf(idx), y = yOf(data[idx].close);

  ctx.beginPath();
  ctx.moveTo(x, PAD.top); ctx.lineTo(x, H - PAD.bottom);
  ctx.strokeStyle = 'rgba(0,229,160,0.3)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(PAD.left, y); ctx.lineTo(canvas.width - PAD.right, y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#00e5a0';
  ctx.shadowColor = '#00e5a0'; ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* ── CHART INTERACTION ───────────────────────────────────── */
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const PAD_LEFT = 12, PAD_RIGHT = 60;
  const cW = canvas.width - PAD_LEFT - PAD_RIGHT;
  const rawIdx = Math.round(((mx - PAD_LEFT) / cW) * (chartData.length - 1));
  hoverIdx = Math.max(0, Math.min(chartData.length - 1, rawIdx));

  const d = chartData[hoverIdx];
  if (d) {
    let label;
    if (activeTimeframe === '1D') label = d.t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    else label = d.t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    document.getElementById('ttDate').textContent  = label;
    document.getElementById('ttPrice').textContent = fmtPrice(d.close);

    const tw = 120, th = 48;
    let tx = e.clientX - rect.left + 12;
    let ty = e.clientY - rect.top - th - 8;
    if (tx + tw > canvas.width) tx = e.clientX - rect.left - tw - 12;
    if (ty < 0) ty = e.clientY - rect.top + 12;

    tooltip.style.display = 'flex';
    tooltip.style.left = tx + 'px';
    tooltip.style.top  = ty + 'px';
  }
  drawChart();
});

canvas.addEventListener('mouseleave', () => {
  hoverIdx = -1;
  tooltip.style.display = 'none';
  drawChart();
});

/* ── TIMEFRAME BUTTONS ───────────────────────────────────── */
document.querySelectorAll('.tf').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tf').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTimeframe = btn.dataset.tf;
    regenerateChartData();
    drawChart();
  });
});

/* ── CHART TYPE BUTTONS ──────────────────────────────────── */
document.querySelectorAll('.ct').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ct').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeChartType = btn.dataset.ct;
    drawChart();
  });
});

/* ── DONUT CHART ─────────────────────────────────────────── */
function drawDonut() {
  const c = document.getElementById('donutChart');
  const ctx2 = c.getContext('2d');
  const cx = c.width / 2, cy = c.height / 2;
  const r = 52, innerR = 35;
  let startAngle = -Math.PI / 2;

  ctx2.clearRect(0, 0, c.width, c.height);

  ALLOCATION.forEach(seg => {
    const slice = (seg.pct / 100) * 2 * Math.PI;
    ctx2.beginPath();
    ctx2.moveTo(cx, cy);
    ctx2.arc(cx, cy, r, startAngle, startAngle + slice);
    ctx2.closePath();
    ctx2.fillStyle = seg.color;
    ctx2.shadowColor = seg.color;
    ctx2.shadowBlur = 4;
    ctx2.fill();
    ctx2.shadowBlur = 0;
    startAngle += slice;
  });

  // Inner cutout
  ctx2.beginPath();
  ctx2.arc(cx, cy, innerR, 0, 2 * Math.PI);
  ctx2.fillStyle = '#0d1118';
  ctx2.fill();

  // Gap rings
  startAngle = -Math.PI / 2;
  ALLOCATION.forEach(seg => {
    const slice = (seg.pct / 100) * 2 * Math.PI;
    ctx2.beginPath();
    ctx2.moveTo(cx + Math.cos(startAngle) * innerR, cy + Math.sin(startAngle) * innerR);
    ctx2.lineTo(cx + Math.cos(startAngle) * r, cy + Math.sin(startAngle) * r);
    ctx2.strokeStyle = '#0d1118';
    ctx2.lineWidth = 2;
    ctx2.stroke();
    startAngle += slice;
  });

  // Legend
  const leg = document.getElementById('donutLegend');
  leg.innerHTML = ALLOCATION.map(seg => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${seg.color}"></div>
      <span>${seg.label}</span>
      <span>${seg.pct}%</span>
    </div>
  `).join('');
}
drawDonut();

/* ── TOP MOVERS ──────────────────────────────────────────── */
function buildMovers() {
  const ul = document.getElementById('moversList');
  const maxAbs = Math.max(...MOVERS.map(m => Math.abs(m.chg)));
  ul.innerHTML = MOVERS.map(m => `
    <li>
      <span class="mover-sym">${m.sym}</span>
      <div class="mover-bar-wrap">
        <div class="mover-bar" style="width:${(Math.abs(m.chg) / maxAbs) * 100}%; background:${m.dir === 'up' ? 'var(--up)' : 'var(--down)'}"></div>
      </div>
      <span class="mover-chg ${m.dir}">${fmtPct(m.chg)}</span>
    </li>
  `).join('');
}
buildMovers();

/* ── RECENT TRADES ───────────────────────────────────────── */
function buildTrades() {
  const ul = document.getElementById('tradesList');
  ul.innerHTML = TRADES.map(t => `
    <li>
      <span class="trade-badge ${t.type}">${t.type.toUpperCase()}</span>
      <span class="trade-sym" style="margin-left:10px">${t.sym}</span>
      <span class="trade-info" style="margin-left:8px">${t.qty} sh</span>
      <span class="trade-amt" style="margin-left:auto">${fmtPrice(t.price * t.qty)}</span>
    </li>
  `).join('');
}
buildTrades();

/* ── RESIZE HANDLER ──────────────────────────────────────── */
const ro = new ResizeObserver(() => resizeCanvas());
ro.observe(canvas.parentElement);

/* ── LIVE PRICE SIMULATION ───────────────────────────────── */
function simulatePrices() {
  STOCKS.forEach(s => {
    const drift = (Math.random() - 0.495) * 0.003;
    s.price = +(s.price * (1 + drift)).toFixed(2);
    s.change = +(s.change + (Math.random() - 0.5) * 0.1).toFixed(2);
    s.pct = +((s.change / (s.price - s.change)) * 100).toFixed(2);
  });

  buildWatchlist();
  if (activeStock) {
    activeStock = STOCKS.find(s => s.sym === activeStock.sym) || STOCKS[0];
    updateHero();
  }

  // Extend chart data with a new point
  if (chartData.length && activeTimeframe === '1D') {
    const last = chartData[chartData.length - 1];
    const newPrice = activeStock.price;
    chartData.push({
      t: new Date(),
      open: last.close,
      close: newPrice,
      high: Math.max(last.close, newPrice) * (1 + Math.random() * 0.001),
      low:  Math.min(last.close, newPrice) * (1 - Math.random() * 0.001),
      price: newPrice
    });
    if (chartData.length > 200) chartData.shift();
    updateStats();
    drawChart();
  }

  // Fluctuate portfolio value
  const base = 124830.5;
  const v = base + (Math.random() - 0.48) * 200;
  document.getElementById('portfolioValue').textContent = fmtPrice(v);
}

setInterval(simulatePrices, 2500);

/* ── INIT CHART ──────────────────────────────────────────── */
setTimeout(resizeCanvas, 50);