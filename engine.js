// ── VENUE DATA ──
const ZONES = {
  north:  { name:'North Stand',   cap:9000,  occ:0.72, x:160, y:20,  w:200, h:80  },
  south:  { name:'South Stand',   cap:9000,  occ:0.68, x:160, y:320, w:200, h:80  },
  east:   { name:'East Stand',    cap:7000,  occ:0.65, x:360, y:100, w:80,  h:200 },
  west:   { name:'West Stand',    cap:8000,  occ:0.70, x:80,  y:100, w:80,  h:200 },
  nw:     { name:'NW Concourse',  cap:800,   occ:0.55, x:80,  y:20,  w:80,  h:80, concourse:true },
  ne:     { name:'NE Concourse',  cap:800,   occ:0.52, x:360, y:20,  w:80,  h:80, concourse:true },
  sw:     { name:'SW Concourse',  cap:800,   occ:0.48, x:80,  y:320, w:80,  h:80, concourse:true },
  se:     { name:'SE Concourse',  cap:800,   occ:0.50, x:360, y:320, w:80,  h:80, concourse:true },
};
const STALLS = [
  { id:'F1', name:'North Snacks',   x:230, y:30,  waitTime:4,  maxWait:20, item:'Snacks'   },
  { id:'F2', name:'West Food Court',x:90,  y:185, waitTime:6,  maxWait:25, item:'Meals'    },
  { id:'F3', name:'East Beverages', x:375, y:185, waitTime:5,  maxWait:22, item:'Drinks'   },
  { id:'F4', name:'South Stall',    x:230, y:345, waitTime:4,  maxWait:18, item:'Snacks'   },
  { id:'F5', name:'NE Refreshments',x:375, y:40,  waitTime:3,  maxWait:15, item:'Beverages'},
  { id:'F6', name:'SW Quick Bites', x:90,  y:340, waitTime:3,  maxWait:15, item:'Snacks'   },
];
const RESTROOMS = [
  { id:'R1', name:'North Restroom', x:200, y:15,  waitTime:2 },
  { id:'R2', name:'West Restroom',  x:75,  y:165, waitTime:2 },
  { id:'R3', name:'East Restroom',  x:378, y:165, waitTime:2 },
  { id:'R4', name:'South Restroom', x:300, y:348, waitTime:2 },
];
const INVENTORY = [
  { name:'Vada Pav',   stock:200, unit:'pcs' },
  { name:'Cold Drink', stock:150, unit:'btls'},
  { name:'Popcorn',    stock:80,  unit:'pkts'},
  { name:'Water',      stock:300, unit:'btls'},
  { name:'Samosa',     stock:120, unit:'pcs' },
  { name:'Ice Cream',  stock:60,  unit:'cups'},
];
const AI_RECS_POOL = {
  innings_break:[
    { type:'critical', text:'INNINGS BREAK — 65% of fans heading to concourse. Open all 8 gates immediately. Estimated 18-min surge window.' },
    { type:'warn',     text:'Food stalls F2 and F3 projected to exceed 20-min wait. Recommend deploying 2 additional staff to each.' },
    { type:'warn',     text:'North Restroom approaching critical load. Redirect fans to South via Gate 7.' },
    { type:'info',     text:'Pre-emptive fan notification sent: "Order now to beat the innings break rush!"' },
  ],
  wicket:[
    { type:'info', text:'Wicket fall detected. Minor fan movement expected — monitor Gate 3 concourse over next 5 mins.' },
    { type:'info', text:'Demand spike predicted: Cold drinks +15% in next 10 minutes based on historical patterns.' },
  ],
  congestion:[
    { type:'warn',    text:'West Stand concourse at 87% capacity. Recommend opening Gate 1 auxiliary lane.' },
    { type:'critical',text:'NW Concourse critical. Deploy 2 stewards to manage flow. Fan app routing updated.' },
  ],
  heat:[
    { type:'warn', text:'Temperature at 38°C. Pushing hydration alerts to all fans. Medical team on standby.' },
  ],
  normal:[
    { type:'info', text:'All zones operating normally. Avg queue wait: 5 mins. No anomalies detected.' },
    { type:'info', text:'Gate entry throughput optimal. Pre-match ingress ahead of schedule.' },
  ],
};

// ── STATE ──
let S = {};
function initState() {
  S = {
    match: { innings:1, over:0, ball:0, runs:0, wickets:0, target:0,
             extras:0, lastBalls:[], status:'pre', batting:'MI', bowling:'CSK' },
    zones: JSON.parse(JSON.stringify(ZONES)),
    stalls: JSON.parse(JSON.stringify(STALLS)),
    restrooms: JSON.parse(JSON.stringify(RESTROOMS)),
    inventory: JSON.parse(JSON.stringify(INVENTORY)),
    weather: { temp:34, humidity:68, condition:'Sunny' },
    notifications: [],
    aiRecs: [],
    staffAlerts: [],
    staffTasks: [
      { id:1, text:'Brief all gate stewards', done:false },
      { id:2, text:'Check medical kits at all posts', done:false },
      { id:3, text:'Confirm food stall staffing', done:false },
      { id:4, text:'Test emergency PA system', done:false },
    ],
    orders: [],
    orderCounter:0,
    totalRevenue:0,
    currentRole:'fan',
    running:false,
    speed:1,
    inningsBreakShown:false,
  };
}

// ── SIMULATION ENGINE ──
let simTimer = null;

function toggleSimulation() {
  if (S.status === 'done') { resetSimulation(); return; }
  S.running = !S.running;
  document.getElementById('btn-playpause').textContent = S.running ? '⏸ Pause' : '▶ Resume';
  if (S.running) {
    if (S.match.status === 'pre') { S.match.status = 'live'; updateStatusBadge(); }
    scheduleTick();
  } else {
    clearTimeout(simTimer);
  }
}

function scheduleTick() {
  if (!S.running) return;
  simTimer = setTimeout(() => { tick(); scheduleTick(); }, 2500 / S.speed);
}

function resetSimulation() {
  clearTimeout(simTimer);
  initState();
  renderAll();
  document.getElementById('btn-playpause').textContent = '▶ Start Match';
  log('Simulation reset', 'info');
}

function setSpeed(n, el) {
  S.speed = n;
  document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

function tick() {
  advanceBall();
  fluctuateCrowd();
  updateQueueTimes();
  ageTempEffects();
  processOrders();
  renderAll();
}

const BALL_OUTCOMES = [
  { r:'0', w:30 }, { r:'1', w:25 }, { r:'2', w:12 }, { r:'3', w:3 },
  { r:'4', w:12 }, { r:'6', w:6  }, { r:'W', w:7 },  { r:'wd', w:3 }, { r:'nb', w:2 }
];
function randomBall() {
  let total = BALL_OUTCOMES.reduce((a,b)=>a+b.w,0), r=Math.random()*total;
  for (let o of BALL_OUTCOMES) { r-=o.w; if(r<=0) return o.r; }
  return '0';
}

function advanceBall() {
  const m = S.match;
  const outcome = randomBall();
  const runs = outcome==='W'||outcome==='wd'||outcome==='nb'?0:parseInt(outcome)||0;
  m.runs += runs; m.extras += (outcome==='wd'||outcome==='nb')?1:0;

  if (outcome !== 'wd' && outcome !== 'nb') { m.ball++; }
  if (outcome === 'W') { m.wickets++; onWicket(); }
  if (outcome === '6') { onSix(); }
  if (outcome === '4') { onFour(); }

  m.lastBalls.push(outcome);
  if (m.lastBalls.length > 6) m.lastBalls = m.lastBalls.slice(-6);
  if (m.ball >= 6) { m.over++; m.ball=0; m.lastBalls=[]; }

  // Check innings end
  if (m.innings===1 && (m.over>=20 || m.wickets>=10)) {
    startInningsBreak();
  } else if (m.innings===2 && (m.over>=20 || m.wickets>=10 || (m.target>0&&m.runs>=m.target))) {
    endMatch();
  }
}

function fluctuateCrowd() {
  Object.values(S.zones).forEach(z => {
    const delta = (Math.random()-0.48)*0.015;
    z.occ = Math.min(1, Math.max(0.3, z.occ + delta));
  });
  checkCongestion();
}

function updateQueueTimes() {
  S.stalls.forEach(s => {
    const avgOcc = Object.values(S.zones).reduce((a,z)=>a+z.occ,0)/Object.keys(S.zones).length;
    const natural = 3 + avgOcc * 10;
    s.waitTime = Math.max(1, Math.min(s.maxWait, s.waitTime + (Math.random()-0.45)*1.5));
    s.waitTime = Math.round(s.waitTime);
  });
  S.restrooms.forEach(r => {
    r.waitTime = Math.max(1, Math.round(r.waitTime + (Math.random()-0.45)*1));
  });
}

function ageTempEffects() {
  S.weather.temp = Math.min(42, Math.max(30, S.weather.temp + (Math.random()-0.45)*0.3));
  if (S.weather.temp > 38 && Math.random() < 0.1) pushAIRec('heat');
}

function processOrders() {
  S.orders.forEach(o => {
    if (o.status==='new' && Math.random()<0.3) o.status='preparing';
    else if (o.status==='preparing' && Math.random()<0.25) o.status='done';
  });
  S.orders = S.orders.slice(-30);
}

function checkCongestion() {
  Object.entries(S.zones).forEach(([k,z]) => {
    if (z.occ > 0.88 && Math.random()<0.15) {
      pushAlert(`${z.name} is critically congested (${Math.round(z.occ*100)}% full)`, 'critical', z.name);
      pushAIRec('congestion');
    }
  });
}

// ── SPECIAL EVENTS ──
function startInningsBreak() {
  S.match.status = 'break';
  S.match.target = S.match.runs + 1;
  if (!S.match.inningsBreakShown) {
    S.match.inningsBreakShown = true;
    document.getElementById('innings-score-display').textContent =
      `${S.match.batting}: ${S.match.runs}/${S.match.wickets} (${S.match.over} overs) — Target: ${S.match.target}`;
    document.getElementById('innings-overlay').classList.remove('hidden');
    setTimeout(() => document.getElementById('innings-overlay').classList.add('hidden'), 4000);
  }
  // Spike all queues and crowd
  S.stalls.forEach(s => s.waitTime = Math.min(s.maxWait, s.waitTime * 2.5 + 8));
  S.restrooms.forEach(r => r.waitTime = Math.min(25, r.waitTime * 3 + 5));
  Object.values(S.zones).forEach(z => { if(z.concourse) z.occ=Math.min(1,z.occ+0.35); });
  pushAIRec('innings_break');
  pushNotif('🔔 Innings Break! Huge rush expected at all stalls. Order now to beat queues!', 'warn');
  pushAlert('Innings break crowd surge — all concourses under load', 'critical', 'All Zones');
  log('INNINGS BREAK — crowd surge simulated', 'danger');
  updateStatusBadge();

  // Switch to innings 2 after delay
  setTimeout(() => {
    S.match.innings=2; S.match.over=0; S.match.ball=0;
    S.match.wickets=0; S.match.runs=0; S.match.lastBalls=[];
    const tmp=S.match.batting; S.match.batting=S.match.bowling; S.match.bowling=tmp;
    S.match.status='live';
    updateStatusBadge();
    log('2nd innings started', 'info');
  }, 8000/S.speed);
}

function endMatch() {
  S.match.status='done'; S.running=false;
  clearTimeout(simTimer);
  document.getElementById('btn-playpause').textContent='▶ Start Match';
  const winner = S.match.runs >= S.match.target ? S.match.batting : S.match.bowling;
  pushNotif(`🏆 Match Over! ${winner} wins!`, 'success');
  log(`Match complete. Winner: ${winner}`, 'success');
  updateStatusBadge();
}

function onWicket() {
  pushNotif(`🎯 WICKET! ${S.match.batting} lose a wicket — fans buzzing!`, 'warn');
  pushAIRec('wicket');
  S.stalls.forEach(s => s.waitTime = Math.min(s.maxWait, s.waitTime + 2));
  log(`Wicket! ${S.match.batting} ${S.match.runs}/${S.match.wickets}`, 'warn');
}
function onSix() {
  pushNotif(`💥 SIX! Crowd goes WILD — concourse activity spiking!`, 'success');
  log(`SIX! Crowd energy surge`, 'success');
}
function onFour() { log(`FOUR! Crowd cheering`, 'info'); }

// Jump-to buttons
function jumpToInningsBreak() {
  S.match.runs=168; S.match.wickets=6; S.match.over=19; S.match.ball=5;
  if (!S.running) { S.running=true; scheduleTick(); }
  advanceBall();
}
function triggerWicket() { if(S.match.status!=='live'){alert('Start the match first!');return;} S.match.wickets++; onWicket(); renderAll(); }
function triggerSix()    { if(S.match.status!=='live'){alert('Start the match first!');return;} S.match.runs+=6; onSix(); renderAll(); }
function triggerEmergency() {
  pushAlert('MEDICAL EMERGENCY reported — Section D, Row 14', 'critical', 'East Stand');
  pushAIRec('heat');
  pushNotif('🚨 Emergency services dispatched to East Stand Section D', 'danger');
  log('EMERGENCY triggered — medical team dispatched', 'danger');
  renderAll();
}

// ── PUSH HELPERS ──
function pushNotif(msg, type='info') {
  S.notifications.unshift({ msg, type, time: matchTime() });
  S.notifications = S.notifications.slice(0, 12);
}
function pushAlert(msg, type='warning', zone='') {
  S.staffAlerts.unshift({ msg, type, zone, time: matchTime() });
  S.staffAlerts = S.staffAlerts.slice(0, 15);
}
function pushAIRec(category) {
  const pool = AI_RECS_POOL[category] || AI_RECS_POOL.normal;
  const rec = pool[Math.floor(Math.random()*pool.length)];
  S.aiRecs.unshift({ ...rec, time: matchTime() });
  S.aiRecs = S.aiRecs.slice(0, 10);
}

function updateStatusBadge() {
  const el = document.getElementById('match-status-badge');
  const map = { pre:'Pre-Match pre', live:'LIVE live', break:'BREAK break', done:'Full Time done' };
  const [txt, cls] = (map[S.match.status]||'Pre-Match pre').split(' ');
  el.textContent=txt; el.className='status-badge '+cls;
  const mgr = document.getElementById('manager-match-state');
  if(mgr){mgr.textContent=txt; mgr.className='card-badge status-badge '+cls;}
}
function matchTime() {
  const t = new Date(); return t.getHours()+':'+String(t.getMinutes()).padStart(2,'0')+':'+String(t.getSeconds()).padStart(2,'0');
}
