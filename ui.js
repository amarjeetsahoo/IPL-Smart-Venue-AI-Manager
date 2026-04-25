// ── CANVAS: STADIUM MAP ──
function densityColor(occ) {
  if (occ < 0.60) return '#22c55e';
  if (occ < 0.75) return '#eab308';
  if (occ < 0.88) return '#f97316';
  return '#ef4444';
}
function densityAlpha(occ) { return 0.35 + occ * 0.55; }

function drawStadiumCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W/2, cy = H/2;

  // Background
  ctx.fillStyle = '#080818';
  ctx.fillRect(0,0,W,H);

  // Outer stadium ring
  ctx.beginPath(); ctx.ellipse(cx,cy,230,190,0,0,Math.PI*2);
  ctx.fillStyle='#10103a'; ctx.fill();
  ctx.strokeStyle='#2a2a5a'; ctx.lineWidth=2; ctx.stroke();

  // Draw each zone
  Object.entries(S.zones).forEach(([key,z]) => {
    const color = densityColor(z.occ);
    const alpha = densityAlpha(z.occ);
    ctx.fillStyle = color.replace('#','rgba(').replace(/(..)(..)(..)/, (_,r,g,b) =>
      `${parseInt(r,16)},${parseInt(g,16)},${parseInt(b,16)},${alpha})`);
    // rebuild clean
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(z.x, z.y, z.w, z.h, 8);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Zone label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(z.name.split(' ')[0], z.x + z.w/2, z.y + z.h/2 - 4);
    ctx.font = '8px JetBrains Mono';
    ctx.fillStyle = color;
    ctx.fillText(Math.round(z.occ*100)+'%', z.x + z.w/2, z.y + z.h/2 + 8);
  });

  // Cricket field (green oval)
  ctx.beginPath(); ctx.ellipse(cx,cy,115,95,0,0,Math.PI*2);
  ctx.fillStyle='#1a4d2e'; ctx.fill();
  ctx.strokeStyle='#2d6a4f'; ctx.lineWidth=2; ctx.stroke();

  // 30-yard circle
  ctx.beginPath(); ctx.ellipse(cx,cy,70,58,0,0,Math.PI*2);
  ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
  ctx.stroke(); ctx.setLineDash([]);

  // Pitch
  ctx.fillStyle='#c8a951'; ctx.beginPath();
  ctx.roundRect(cx-9,cy-35,18,70,3); ctx.fill();

  // Crease lines
  ctx.strokeStyle='#fff'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(cx-9,cy-25); ctx.lineTo(cx+9,cy-25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx-9,cy+25); ctx.lineTo(cx+9,cy+25); ctx.stroke();

  // Food stalls
  S.stalls.forEach(s => {
    const c = densityColor(s.waitTime/s.maxWait);
    ctx.fillStyle=c; ctx.globalAlpha=0.9;
    ctx.beginPath(); ctx.arc(s.x,s.y,7,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1; ctx.strokeStyle='#fff'; ctx.lineWidth=1;
    ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 7px Inter'; ctx.textAlign='center';
    ctx.fillText(s.id,s.x,s.y+2.5);
    // Wait time label
    ctx.fillStyle=c; ctx.font='7px Inter';
    ctx.fillText(s.waitTime+'m',s.x,s.y+16);
  });

  // Restrooms
  S.restrooms.forEach(r => {
    ctx.fillStyle='#3b82f6'; ctx.globalAlpha=0.8;
    ctx.fillRect(r.x-5,r.y-5,10,10);
    ctx.globalAlpha=1; ctx.strokeStyle='#93c5fd'; ctx.lineWidth=1; ctx.strokeRect(r.x-5,r.y-5,10,10);
    ctx.fillStyle='#fff'; ctx.font='6px Inter'; ctx.textAlign='center';
    ctx.fillText('WC',r.x,r.y+2);
  });

  // Stadium label
  ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.font='bold 10px Inter'; ctx.textAlign='center';
  ctx.fillText('WANKHEDE STADIUM',cx,cy);
  ctx.fillStyle='rgba(245,197,24,0.6)'; ctx.font='8px Inter';
  ctx.fillText('Mumbai · Capacity 33,000',cx,cy+13);
}

// ── RENDER ALL VIEWS ──
function renderAll() {
  drawStadiumCanvas('stadium-canvas');
  drawStadiumCanvas('heatmap-canvas');
  updateTicker();
  updateFanView();
  updateVendorView();
  updateStaffView();
  updateManagerView();
}

function updateTicker() {
  const m = S.match;
  document.getElementById('ticker-teams').textContent = `${m.batting} vs ${m.bowling}`;
  document.getElementById('ticker-score').textContent =
    m.status==='pre' ? '— / —' : `${m.runs}/${m.wickets}`;
  document.getElementById('ticker-over').textContent =
    m.status==='pre' ? 'Ov —' : `Ov ${m.over}.${m.ball}`;
  document.getElementById('weather-temp').textContent = Math.round(S.weather.temp)+'°C';
  document.getElementById('weather-desc').textContent =
    S.weather.temp>38 ? '🌡️ Heat Alert' : S.weather.condition+' · Mumbai';
  document.getElementById('weather-icon').textContent = S.weather.temp>38 ? '🌡️' : '☀️';
}

function updateFanView() {
  const m = S.match;
  document.getElementById('fan-batting-team').textContent = m.batting;
  document.getElementById('fan-score').textContent = m.status==='pre'?'— / —':`${m.runs}/${m.wickets}`;
  document.getElementById('fan-overs').textContent = `Overs: ${m.over}.${m.ball}`;
  const balls = m.over*6 + m.ball || 1;
  const crr = m.status==='pre' ? '—' : (m.runs/balls*6).toFixed(1);
  document.getElementById('fan-crr').textContent = `CRR: ${crr}`;
  if (m.innings===2 && m.target>0) {
    const left = m.target - m.runs, ballsLeft = (20-m.over)*6 - m.ball;
    document.getElementById('fan-rrr').textContent = `RRR: ${ballsLeft>0?(left/ballsLeft*6).toFixed(1):'—'}`;
  } else { document.getElementById('fan-rrr').textContent = 'RRR: —'; }

  // Ball strip
  const strip = document.getElementById('last-ball-strip');
  strip.innerHTML = m.lastBalls.map(b => {
    const cls = b==='4'?'four':b==='6'?'six':b==='W'?'wicket':b==='wd'||b==='nb'?'wide':'dot';
    const lbl = b==='W'?'W':b==='wd'?'WD':b==='nb'?'NB':b;
    return `<div class="ball ${cls}">${lbl}</div>`;
  }).join('');

  document.getElementById('fan-fans-count').textContent =
    Math.round(Object.values(S.zones).reduce((a,z)=>a+z.occ*z.cap,0)).toLocaleString()+' fans';

  // Queue list
  const qEl = document.getElementById('fan-queues');
  const items = [...S.stalls.map(s=>({name:s.name,wait:s.waitTime,max:s.maxWait,emoji:'🍔'})),
                 ...S.restrooms.map(r=>({name:r.name,wait:r.waitTime,max:10,emoji:'🚻'}))];
  qEl.innerHTML = items.map(q => {
    const pct = Math.min(100, (q.wait/q.max)*100);
    const col = pct<50?'#22c55e':pct<75?'#eab308':'#ef4444';
    return `<div class="queue-item">
      <div class="queue-label">
        <span class="queue-name">${q.emoji} ${q.name}</span>
        <span class="queue-time" style="color:${col}">${q.wait} min</span>
      </div>
      <div class="queue-bar-bg">
        <div class="queue-bar-fill" style="width:${pct}%;background:${col}"></div>
      </div>
    </div>`;
  }).join('');

  // Notifications
  const nEl = document.getElementById('fan-notifications');
  nEl.innerHTML = S.notifications.slice(0,8).map(n =>
    `<div class="notif-item ${n.type}"><div>${n.msg}</div><div class="notif-time">${n.time}</div></div>`
  ).join('') || '<div style="color:#64748b;font-size:12px;padding:8px">No alerts yet. Start the simulation!</div>';
}

function updateVendorView() {
  // Orders
  const oEl = document.getElementById('vendor-orders');
  oEl.innerHTML = S.orders.slice(0,20).map(o =>
    `<div class="order-entry ${o.status}">
      <div class="order-entry-left">
        <span class="order-seat">Seat ${o.seat}</span>
        <span class="order-item-name">${o.emoji} ${o.item}</span>
      </div>
      <span class="order-status-chip ${o.status}">${o.status.toUpperCase()}</span>
    </div>`
  ).join('') || '<div style="color:#64748b;font-size:12px;padding:12px">No orders yet.</div>';
  document.getElementById('vendor-order-count').textContent = S.orders.filter(o=>o.status!=='done').length+' active';

  // Demand bars
  const avgOcc = Object.values(S.zones).reduce((a,z)=>a+z.occ,0)/Object.keys(S.zones).length;
  const items = ['Vada Pav','Cold Drink','Popcorn','Water','Samosa'];
  document.getElementById('demand-bars').innerHTML = items.map((it,i) => {
    const pct = Math.min(100, Math.round((0.4+avgOcc*0.6+(i%2)*0.1)*100));
    return `<div class="demand-row">
      <div class="demand-label"><span>${it}</span><span>${pct}%</span></div>
      <div class="demand-bar-bg"><div class="demand-bar-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');

  // Inventory
  document.getElementById('inventory-list').innerHTML = S.inventory.map(inv => {
    const pct = inv.stock/300, lvl = pct>0.5?'ok':pct>0.2?'med':'low';
    return `<div class="inv-row"><span class="inv-name">${inv.name}</span>
      <span class="inv-level ${lvl}">${inv.stock} ${inv.unit}</span></div>`;
  }).join('');

  // KPIs
  const done = S.orders.filter(o=>o.status==='done').length;
  const rev = S.totalRevenue;
  document.getElementById('vendor-kpis').innerHTML = [
    {v:S.orders.length,l:'Total Orders'},{v:done,l:'Delivered'},
    {v:'₹'+rev,l:'Revenue'},{v:Math.round(avgOcc*100)+'%',l:'Zone Load'}
  ].map(k=>`<div class="kpi-mini"><div class="kpi-mini-val">${k.v}</div><div class="kpi-mini-lab">${k.l}</div></div>`).join('');
}

function updateStaffView() {
  const alerts = S.staffAlerts;
  document.getElementById('alert-count-badge').textContent = alerts.length+' alerts';
  document.getElementById('staff-alerts').innerHTML = alerts.slice(0,10).map(a =>
    `<div class="alert-item ${a.type}">
      <span class="alert-icon">${a.type==='critical'?'🚨':a.type==='warning'?'⚠️':'ℹ️'}</span>
      <div class="alert-body">
        <div class="alert-title">${a.msg}</div>
        <div class="alert-sub">${a.zone}</div>
        <div class="alert-time">${a.time}</div>
      </div>
    </div>`
  ).join('') || '<div style="color:#64748b;font-size:12px;padding:12px">No alerts. All zones normal.</div>';

  document.getElementById('staff-tasks').innerHTML = S.staffTasks.map(t =>
    `<div class="task-item ${t.done?'done':''}">
      <div class="task-check ${t.done?'checked':''}" onclick="toggleTask(${t.id})"></div>
      <span>${t.text}</span>
    </div>`
  ).join('');

  document.getElementById('staff-zone-bars').innerHTML = Object.values(S.zones).map(z => {
    const pct = Math.round(z.occ*100);
    const col = densityColor(z.occ);
    return `<div class="queue-item">
      <div class="queue-label">
        <span class="queue-name">${z.name}</span>
        <span class="queue-time" style="color:${col}">${pct}%</span>
      </div>
      <div class="queue-bar-bg">
        <div class="queue-bar-fill" style="width:${pct}%;background:${col}"></div>
      </div>
    </div>`;
  }).join('');
}

function updateManagerView() {
  const m = S.match;
  const allOcc = Object.values(S.zones);
  const avgWait = Math.round(S.stalls.reduce((a,s)=>a+s.waitTime,0)/S.stalls.length);
  const congested = allOcc.filter(z=>z.occ>0.88).length;

  document.getElementById('kpi-fans').textContent =
    Math.round(allOcc.reduce((a,z)=>a+z.occ*z.cap,0)).toLocaleString();
  document.getElementById('kpi-avgwait').textContent = avgWait+' min';
  document.getElementById('kpi-orders').textContent = S.orders.length;
  document.getElementById('kpi-alerts').textContent = S.staffAlerts.length;
  document.getElementById('kpi-congested').textContent = congested;
  document.getElementById('kpi-revenue').textContent = '₹'+S.totalRevenue.toLocaleString();

  document.getElementById('ai-recommendations').innerHTML = S.aiRecs.slice(0,6).map(r =>
    `<div class="ai-rec-item ${r.type}">
      <div class="ai-rec-label">🤖 AI · ${r.time}</div>
      <div class="ai-rec-text">${r.text}</div>
    </div>`
  ).join('') || '<div style="color:#64748b;font-size:12px;padding:8px">AI monitoring... Start match for recommendations.</div>';

  document.getElementById('dispatch-panel').innerHTML = Object.values(S.zones).filter(z=>z.occ>0.7).slice(0,5).map(z =>
    `<div class="dispatch-row">
      <span class="dispatch-zone">📍 ${z.name} — ${Math.round(z.occ*100)}%</span>
      <button class="dispatch-btn" onclick="dispatchZone('${z.name}')">Deploy Staff</button>
    </div>`
  ).join('') || '<div style="color:#64748b;font-size:12px">No high-load zones currently.</div>';
}

// ── USER ACTIONS ──
const EMOJIS = {'Vada Pav':'🫓','Cold Drink':'🥤','Popcorn':'🍿','Water':'💧','Samosa':'🔺','Ice Cream':'🍦'};
const PRICES = {'Vada Pav':40,'Cold Drink':60,'Popcorn':80,'Water':20,'Samosa':35,'Ice Cream':90};

function placeOrder(item, price) {
  if (S.match.status==='pre') { showToast('⚡ Match hasn\'t started yet!'); return; }
  S.orderCounter++;
  const seat = 'B-'+(10+Math.floor(Math.random()*40));
  S.orders.unshift({ id:S.orderCounter, item, price, emoji:EMOJIS[item]||'🍔', seat, status:'new' });
  S.totalRevenue += price;
  S.inventory.forEach(inv => { if(inv.name===item && inv.stock>0) inv.stock--; });
  const wait = S.stalls[Math.floor(Math.random()*S.stalls.length)].waitTime;
  showToast(`✅ ${EMOJIS[item]||''} ${item} ordered! Est. delivery: ${wait} min`);
  pushNotif(`Your ${item} is being prepared — est. ${wait} min`, 'success');
  log(`Order #${S.orderCounter}: ${item} from Seat ${seat}`, 'success');
  renderAll();
}

function showToast(msg) {
  const t = document.getElementById('order-toast');
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3000);
}

function broadcastMessage() {
  const msg = document.getElementById('broadcast-msg').value.trim();
  const zone = document.getElementById('broadcast-zone').value;
  if (!msg) return;
  const target = zone==='all'?'All Fans':`${zone.charAt(0).toUpperCase()+zone.slice(1)} Stand fans`;
  pushNotif(`📢 [Broadcast to ${target}]: ${msg}`, 'info');
  log(`Broadcast → ${target}: "${msg}"`, 'info');
  document.getElementById('broadcast-msg').value='';
  renderAll();
}

function dispatchMedical() {
  pushAlert('Medical team dispatched to reported location', 'warning', 'Medical');
  log('Medical team dispatched', 'warn'); renderAll();
}
function dispatchSecurity() {
  pushAlert('Security reinforcements deployed', 'warning', 'Security');
  log('Security deployed', 'warn'); renderAll();
}
function triggerEvacuation() {
  if (!confirm('⚠️ Trigger full evacuation alert?')) return;
  pushAlert('EVACUATION ALERT — All zones. Please exit calmly via nearest gate.', 'critical', 'STADIUM-WIDE');
  pushNotif('🚒 EVACUATION: Please exit the stadium calmly via the nearest gate.', 'danger');
  log('EVACUATION ALERT triggered', 'danger'); renderAll();
}
function dispatchZone(zone) {
  pushAlert(`Staff dispatched to ${zone}`, 'info', zone);
  S.staffTasks.push({ id: Date.now(), text:`Manage crowd at ${zone}`, done:false });
  log(`Staff dispatched to ${zone}`, 'info'); renderAll();
}
function toggleTask(id) {
  const t = S.staffTasks.find(t=>t.id===id);
  if(t) { t.done=!t.done; renderAll(); }
}

// ── ROLE SWITCHING ──
function switchRole(role) {
  S.currentRole = role;
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.classList.add('hidden');
  });
  const view = document.getElementById('view-' + role);
  view.classList.remove('hidden');
  view.classList.add('active');
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-role="${role}"]`).classList.add('active');
  renderAll();
  log(`Switched to ${role} view`, 'info');
}

// ── ACTIVITY LOG ──
function log(msg, type='info') {
  const el = document.getElementById('log-entries');
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  entry.innerHTML = `<span class="log-ts">[${matchTime()}]</span><span class="log-msg">${msg}</span>`;
  el.prepend(entry);
  if(el.children.length > 50) el.lastChild.remove();
}
function clearLog() { document.getElementById('log-entries').innerHTML=''; }

// ── INIT ──
window.addEventListener('DOMContentLoaded', () => {
  initState();
  renderAll();
  updateStatusBadge();
  log('IPL Venue AI Manager loaded — Wankhede Stadium', 'info');
  log('Click ▶ Start Match to begin simulation', 'info');
  // Seed initial AI rec
  S.aiRecs.push(AI_RECS_POOL.normal[0]);
  updateManagerView();
});
