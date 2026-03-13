// ─── CONFIGURACIÓN DE RONDAS — MODO CLÁSICO ───────────────────────────
const ROUNDS = [
  { id: 'easy',    label: 'Easy Mode',    short: 'EASY',     duration: 60,  type: 'normal', hasReply: false },
  { id: 'hard',    label: 'Hard Mode',    short: 'HARD',     duration: 60,  type: 'normal', hasReply: false },
  { id: 'tema1',   label: 'Temática 1',   short: 'TEMÁT 1',  duration: 60,  type: 'normal', hasReply: false },
  { id: 'tema2',   label: 'Temática 2',   short: 'TEMÁT 2',  duration: 60,  type: 'normal', hasReply: false },
  { id: 'contra',  label: 'Contrapuestos',short: 'CONTRAP.', duration: 60,  type: 'normal', hasReply: false },
  { id: 'libres',  label: 'Min. Libres',  short: 'LIBRES',   duration: 60,  type: 'normal', hasReply: false },
  { id: 'cuatro',  label: '4×4',          short: '4×4',      duration: 120, type: 'normal', hasReply: false },
  { id: 'replica', label: 'Réplica',      short: 'RÉPLICA',  duration: 120, type: 'normal', hasReply: false },
];

localStorage.setItem('battleMode', 'classic');

// ─── ESTADO ──────────────────────────────────────────────────────────────
const mc1       = localStorage.getItem('mc1')     || 'MC 1';
const mc2       = localStorage.getItem('mc2')     || 'MC 2';
const numJudges = parseInt(localStorage.getItem('judges')) || 1;

let activeRound = 0;
let timers      = {};
let scores      = ROUNDS.map(() => ({ mc1: 0, mc2: 0 }));

// ─── INIT ─────────────────────────────────────────────────────────────────
document.getElementById('battleTitle').textContent = `${mc1} vs ${mc2}`;
buildNav();
buildAllRounds();
showRound(0);

// ─── NAV ──────────────────────────────────────────────────────────────────
function buildNav() {
  const nav = document.getElementById('roundsNav');
  ROUNDS.forEach((r, i) => {
    const btn = document.createElement('button');
    btn.className = 'rnav-btn';
    btn.textContent = r.short;
    btn.onclick = () => showRound(i);
    nav.appendChild(btn);
  });
}

function showRound(idx) {
  activeRound = idx;
  document.querySelectorAll('.round-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.rnav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`panel-${idx}`).classList.add('active');
  document.querySelectorAll('.rnav-btn')[idx].classList.add('active');
}

// ─── BUILD ROUNDS ─────────────────────────────────────────────────────────
function buildAllRounds() {
  const container = document.getElementById('roundsContent');
  ROUNDS.forEach((r, i) => {
    const panel = document.createElement('div');
    panel.className = 'round-panel';
    panel.id = `panel-${i}`;
    panel.innerHTML = buildNormalPanel(r, i);
    container.appendChild(panel);
  });
}

// ─── PANEL NORMAL ─────────────────────────────────────────────────────────
function buildNormalPanel(r, i) {
  const timerHTML = r.duration ? `
    <div class="round-timer-area">
      <div class="round-timer" id="timer-${i}">${r.duration}</div>
      <button class="btn-timer" id="timerBtn-${i}" onclick="toggleTimer(${i},${r.duration})">▶ START</button>
    </div>` : '';

  return `
    <div class="round-panel-header">
      <h2>${r.label.toUpperCase()}</h2>
      ${timerHTML}
    </div>
    <div class="score-bar-area">
      <div class="bar-mc">
        <div class="bar-mc-name">${mc1}</div>
        <div class="bar-track"><div class="bar-fill1" id="bar1-${i}"></div></div>
      </div>
      <div class="bar-center" id="barScore-${i}">0 – 0</div>
      <div class="bar-mc mc2-bar">
        <div class="bar-mc-name" style="text-align:right">${mc2}</div>
        <div class="bar-track"><div class="bar-fill2" id="bar2-${i}"></div></div>
      </div>
    </div>
    <div class="mc-tables">
      ${buildMcTable(mc1,'mc1',i,'1',r.hasReply)}
      ${buildMcTable(mc2,'mc2',i,'2',r.hasReply)}
    </div>`;
}

// ─── MC TABLE ─────────────────────────────────────────────────────────────
function buildMcTable(name, mcKey, roundIdx, colorNum, hasReply=false) {
  const uid = `${roundIdx}-${mcKey}`;
  let judgeHeaders = '';
  for (let j=1; j<=numJudges; j++) judgeHeaders += `<th>J${j}</th>`;
  if (numJudges > 1) judgeHeaders += `<th>∑</th>`;
  if (hasReply)      judgeHeaders += `<th title="¿Contesta?">↩</th>`;

  return `
    <div class="mc-table-card">
      <div class="mc-table-head mc${colorNum}-head">
        <span class="mc-table-name">${name}</span>
        <span class="mc-table-total" id="total-${uid}">0</span>
      </div>
      <table class="pattern-table">
        <thead><tr><th>#</th>${judgeHeaders}<th></th></tr></thead>
        <tbody id="tbody-${uid}">${buildPatternRow(uid,1,hasReply)}</tbody>
      </table>
      <button class="btn-add-pattern" onclick="addPattern('${uid}',${hasReply})">+ AÑADIR PATRÓN</button>
    </div>`;
}

function buildPatternRow(uid, num, hasReply=false) {
  let inputs = '';
  for (let j=1; j<=numJudges; j++) {
    inputs += `<td><input type="number" min="0" max="100" class="score-input"
      id="inp-${uid}-${num}-j${j}" oninput="updateTableScore('${uid}')" placeholder="0"></td>`;
  }
  const sumCell   = numJudges>1 ? `<td class="row-sum" id="rowsum-${uid}-${num}">0</td>` : '';
  const replyCell = hasReply
    ? `<td class="reply-cell"><label class="reply-check" title="¿Contesta?">
        <input type="checkbox" id="reply-${uid}-${num}">
        <span class="reply-box">↩</span></label></td>`
    : '';
  return `
    <tr id="row-${uid}-${num}">
      <td class="pattern-num">${num}</td>
      ${inputs}${sumCell}${replyCell}
      <td><button class="btn-remove-pattern" onclick="removePattern('${uid}',${num},${hasReply})" title="Quitar">✕</button></td>
    </tr>`;
}

// ─── SCORE UPDATES ────────────────────────────────────────────────────────
function updateTableScore(uid) {
  const tbody = document.getElementById(`tbody-${uid}`);
  if (!tbody) return;
  let total = 0;
  tbody.querySelectorAll('tr[id^="row-"]').forEach(row => {
    const num = row.id.split('-').pop();
    let rowSum = 0;
    for (let j=1; j<=numJudges; j++) {
      const inp = document.getElementById(`inp-${uid}-${num}-j${j}`);
      if (inp) rowSum += Number(inp.value)||0;
    }
    total += rowSum;
    const sc = document.getElementById(`rowsum-${uid}-${num}`); if (sc) sc.textContent=rowSum;
  });
  const totalEl = document.getElementById(`total-${uid}`); if (totalEl) totalEl.textContent=total;

  const roundIdx = parseInt(uid.split('-')[0]);
  const ismc1 = uid.includes('-mc1');
  const other = ismc1 ? 'mc2' : 'mc1';
  const otherUid = uid.replace(ismc1?'-mc1':'-mc2',`-${other}`);
  const otherTotal = parseInt(document.getElementById(`total-${otherUid}`)?.textContent)||0;
  const s1 = ismc1 ? total : otherTotal;
  const s2 = ismc1 ? otherTotal : total;
  updateBar(`${roundIdx}`, s1, s2);
  scores[roundIdx] = { mc1:s1, mc2:s2 };
  updateHeaderScores();
  markNavDone(roundIdx);
}

function updateBar(id, s1, s2) {
  const t = s1+s2||1;
  const b1  = document.getElementById(`bar1-${id}`);
  const b2  = document.getElementById(`bar2-${id}`);
  const bsc = document.getElementById(`barScore-${id}`);
  if (b1)  b1.style.width  = (s1/t*100)+'%';
  if (b2)  b2.style.width  = (s2/t*100)+'%';
  if (bsc) bsc.textContent = `${s1} – ${s2}`;
}

function updateHeaderScores() {
  let t1=0, t2=0;
  scores.forEach(r=>{ t1+=r.mc1||0; t2+=r.mc2||0; });
  document.getElementById('headerScore1').textContent = t1;
  document.getElementById('headerScore2').textContent = t2;
}

function markNavDone(idx) {
  const btn = document.querySelectorAll('.rnav-btn')[idx];
  if (btn && !btn.classList.contains('active')) btn.classList.add('done');
}

// ─── ADD / REMOVE ─────────────────────────────────────────────────────────
function addPattern(uid, hasReply=false) {
  const tbody = document.getElementById(`tbody-${uid}`);
  const next  = tbody.querySelectorAll('tr[id^="row-"]').length + 1;
  tbody.insertAdjacentHTML('beforeend', buildPatternRow(uid, next, hasReply));
  document.getElementById(`inp-${uid}-${next}-j1`).focus();
}

function removePattern(uid, num, hasReply=false) {
  const tbody = document.getElementById(`tbody-${uid}`);
  if (!tbody) return;
  if (tbody.querySelectorAll('tr[id^="row-"]').length <= 1) return;
  document.getElementById(`row-${uid}-${num}`)?.remove();
  tbody.querySelectorAll('tr[id^="row-"]').forEach((r,idx)=>{
    const nn=idx+1, old=r.id.split('-').pop();
    r.id=`row-${uid}-${nn}`;
    const nc=r.querySelector('.pattern-num'); if(nc) nc.textContent=nn;
    for(let j=1;j<=numJudges;j++){
      const inp=document.getElementById(`inp-${uid}-${old}-j${j}`); if(inp) inp.id=`inp-${uid}-${nn}-j${j}`;
    }
    const sc=document.getElementById(`rowsum-${uid}-${old}`); if(sc) sc.id=`rowsum-${uid}-${nn}`;
    const ri=document.getElementById(`reply-${uid}-${old}`);  if(ri) ri.id=`reply-${uid}-${nn}`;
    const rb=r.querySelector('.btn-remove-pattern');
    if(rb) rb.setAttribute('onclick',`removePattern('${uid}',${nn},${hasReply})`);
  });
  updateTableScore(uid);
}

// ─── TIMER ────────────────────────────────────────────────────────────────
function toggleTimer(key, duration) {
  if (!timers[key]) timers[key]={ time:duration, interval:null, running:false };
  const t=timers[key];
  const el=document.getElementById(`timer-${key}`);
  const bn=document.getElementById(`timerBtn-${key}`);
  if (t.running) {
    clearInterval(t.interval); t.running=false;
    bn.textContent='▶ REANUDAR'; bn.classList.remove('running');
  } else if (t.time<=0) {
    t.time=duration; el.textContent=duration; el.className='round-timer';
    bn.textContent='▶ START'; bn.classList.remove('running');
  } else {
    t.running=true; bn.textContent='⏸ PAUSAR'; bn.classList.add('running');
    t.interval=setInterval(()=>{
      t.time--;
      el.textContent=t.time;
      el.className='round-timer'+(t.time<=10?' danger':t.time<=20?' warning':'');
      if(t.time<=0){ clearInterval(t.interval); t.running=false; bn.textContent='↺ RESET'; bn.classList.remove('running'); }
    },1000);
  }
}

// ─── FINISH ───────────────────────────────────────────────────────────────
function finishBattle() {
  localStorage.setItem('battleMode', 'classic');
  localStorage.setItem('battleRounds', JSON.stringify(
    scores.map((r,i)=>({ label:ROUNDS[i].label, score1:r.mc1||0, score2:r.mc2||0 }))
  ));
  location.href = 'resultado.html';
}
