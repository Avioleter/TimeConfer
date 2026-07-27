import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/* ─── Helpers ─── */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

const COLOR_MAP = {
  '#4C6EF5': { bg: 'linear-gradient(135deg, #5B6BC9, #7B83D9)', label: '蓝', text: '#fff' },
  '#15AABF': { bg: 'linear-gradient(135deg, #0E8A9B, #2BBECF)', label: '青', text: '#fff' },
  '#40C057': { bg: 'linear-gradient(135deg, #2FA347, #51D664)', label: '绿', text: '#fff' },
  '#FAB005': { bg: 'linear-gradient(135deg, #D49604, #FCC419)', label: '琥珀', text: '#2A1810' },
  '#FD7E14': { bg: 'linear-gradient(135deg, #E0630C, #FF922B)', label: '珊瑚', text: '#fff' },
  '#FA5252': { bg: 'linear-gradient(135deg, #D43A3A, #FF6B6B)', label: '红', text: '#fff' },
  '#BE4BDB': { bg: 'linear-gradient(135deg, #9C36B5, #DA77F2)', label: '紫', text: '#fff' },
  '#868E96': { bg: 'linear-gradient(135deg, #6C757D, #ADB5BD)', label: '灰', text: '#fff' },
  '#8B1538': { bg: 'linear-gradient(135deg, #8B1538, #C42A5C)', label: '酒红', text: '#fff' },
};
const COLOR_KEYS = Object.keys(COLOR_MAP);

/* ─── Daily Quotes ─── */
const QUOTES = [
  '每一个完成的小任务，都在雕刻未来的你。',
  '水滴石穿，不是水的力量，是重复的力量。',
  '把今天过成你想要的样子，哪怕只是接近。',
  '自律不是约束，是给未来的自己让路。',
  '别急着赶路，每一步都算数。',
  '你不需要很厉害才能开始，但需要开始才能很厉害。',
  '今天的努力，是对明天的温柔。',
  '静下心来做一件事，就是最好的修行。',
  '完成比完美重要，打卡比焦虑有效。',
  '时间不会辜负认真生活的人。',
  '种一棵树最好的时间是十年前，其次是现在。',
  '每一份坚持，都是未来惊喜的铺垫。',
  '做好手头的事，其他交给时间。',
  '你是自己日程的主人，不是奴隶。',
  '日拱一卒，功不唐捐。',
  '别想太多，先把眼前这件事做好。',
  '生活不必完美，但要认真。',
  '每天进步一点点，时间会替你说话。',
  '行动是治愈焦虑的良药。',
  '与其等待灵感，不如开始行动。',
  '你是谁，取决于你每天在做什么。',
  '把平凡的事做好，就是不平凡。',
  '没有白走的路，每一步都通向更好的自己。',
  '专注当下，是最好的投资。',
  '不要等到准备好了再出发，路上自然会成长。',
  '一个人可以走得快，但坚持才能走得远。',
  '真正的自由，来自于自律。',
  '先完成，再完美。',
  '每一天都是新的开始，别让昨天的遗憾延续到今天。',
  '真正的成长，发生在你不想做但依然去做的时候。',
  '你的时间花在哪，你的未来就在哪。',
];
function getDailyQuote() {
  const d = new Date();
  const dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}

/* ─── Default: empty template ─── */
function getDefaultSchedules() {
  return [
    { day_type: 'normal', name: '工作日', items: [] },
    { day_type: 'weekend', name: '周末', items: [] },
  ];
}

function getDefaultCompletions() {
  return { normal: [], weekend: [] };
}

/* ─── Storage ─── */
const DATA_VERSION = 3;

function loadSchedules() {
  try {
    const v = localStorage.getItem('dataVersion');
    if (Number(v) !== DATA_VERSION) { clearAllData(); return getDefaultSchedules(); }
    const raw = localStorage.getItem('schedules');
    if (!raw) return getDefaultSchedules();
    const s = JSON.parse(raw);
    if (!Array.isArray(s) || s.length === 0) return getDefaultSchedules();
    return s;
  } catch { clearAllData(); return getDefaultSchedules(); }
}
function saveSchedules(s) {
  localStorage.setItem('dataVersion', String(DATA_VERSION));
  localStorage.setItem('schedules', JSON.stringify(s));
}
function loadCompletions() {
  try {
    const raw = localStorage.getItem('completions');
    if (!raw) return getDefaultCompletions();
    const c = JSON.parse(raw);
    if (!c || typeof c !== 'object' || Array.isArray(c)) return getDefaultCompletions();
    return c;
  } catch { return getDefaultCompletions(); }
}
function saveCompletions(c) { localStorage.setItem('completions', JSON.stringify(c)); }

function clearAllData() {
  localStorage.removeItem('schedules');
  localStorage.removeItem('completions');
  localStorage.setItem('dataVersion', String(DATA_VERSION));
}

/* ─── Daily Log (for stats) ─── */
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function loadDailyLog() {
  try { const raw = localStorage.getItem('dailyLog'); return raw ? JSON.parse(raw) : {}; }
  catch { return {}; }
}
function saveDailyLog(log) { localStorage.setItem('dailyLog', JSON.stringify(log)); }
function recordDailySnapshot(schedules, completions) {
  const log = loadDailyLog();
  const today = getTodayKey();
  if (!log[today]) log[today] = {};
  schedules.forEach(s => {
    if (s.items.length === 0) return;
    log[today][s.day_type] = { done: (completions[s.day_type] || []).length, total: s.items.length };
  });
  const keys = Object.keys(log).sort();
  while (keys.length > 30) delete log[keys.shift()];
  saveDailyLog(log);
}
function clearTodayLog() {
  const log = loadDailyLog();
  delete log[getTodayKey()];
  saveDailyLog(log);
}

/* ─── Sub-components ─── */
function CheckBox({ checked, onChange, color }) {
  return (
    <button
      onClick={onChange} aria-checked={checked} role="checkbox"
      style={{
        width: 28, height: 28, borderRadius: 'var(--radius-full)',
        border: checked ? 'none' : '2px solid var(--ink-3)',
        background: checked ? (color || 'var(--wine-1)') : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', flexShrink: 0,
        transition: 'all var(--dur-fast) var(--ease-out)',
      }}
      onMouseEnter={(e) => { if (!checked) e.currentTarget.style.borderColor = 'var(--wine-1)'; }}
      onMouseLeave={(e) => { if (!checked) e.currentTarget.style.borderColor = 'var(--ink-3)'; }}
    >
      {checked && (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3.5 8.5l3 3 5.5-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </button>
  );
}

function Pill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: 'var(--tab-pad, var(--space-2) var(--space-5))', borderRadius: 'var(--radius-full)',
        border: 'none', fontSize: 'var(--tab-font, var(--text-sm))', fontWeight: 600,
        fontFamily: 'var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap',
        transition: 'all var(--dur-fast) var(--ease-out)',
        background: active ? 'var(--wine-1)' : 'transparent',
        color: active ? '#fff' : 'var(--ink-2)',
        boxShadow: active ? '0 4px 16px rgba(139,21,56,0.25)' : 'none',
      }}
      onMouseEnter={(e) => {
        if (!active) { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.color = 'var(--ink-0)'; }
      }}
      onMouseLeave={(e) => {
        if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--ink-2)'; }
      }}
    >{label}</button>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-5)', boxShadow: 'var(--card-shadow)',
      textAlign: 'center', cursor: 'default',
      transition: 'transform var(--dur-fast) ease, box-shadow var(--dur-fast) ease',
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)'; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--card-shadow)'; }}
    >
      <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: color || 'var(--ink-0)', marginBottom: 'var(--space-1)' }}>{value}</div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)', fontWeight: 500, letterSpacing: '0.05em' }}>{label}</div>
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}
    onClick={onClose}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(42,24,16,0.35)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }} />
      <div style={{
        position: 'relative', background: 'var(--surface-3)', borderRadius: 'var(--radius-xl)',
        boxShadow: '0 24px 80px rgba(42,24,16,0.18)', width: '100%', maxWidth: 480,
        maxHeight: '80vh', overflow: 'auto', animation: 'slideUp var(--dur-slow) var(--ease-out) both',
      }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ padding: 'var(--space-6) var(--space-8)', borderBottom: '1px solid var(--surface-1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--ink-0)' }}>{title}</h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--surface-1)', color: 'var(--ink-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, lineHeight: 1, transition: 'background var(--dur-fast) ease, color var(--dur-fast) ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--surface-1)'; e.currentTarget.style.color = 'var(--ink-2)'; }}
          >×</button>
        </div>
        <div className="modal-inner" style={{ padding: 'var(--space-6) var(--space-8)' }}>{children}</div>
      </div>
    </div>
  );
}

function EditForm({ item, onUpdate, onDelete, onClose }) {
  const [draft, setDraft] = useState({ ...item });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <Field label="任务名称">
        <input value={draft.task_name} onChange={(e) => { setDraft({ ...draft, task_name: e.target.value }); onUpdate('task_name', e.target.value); }} style={inputStyle} />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        <Field label="开始时间"><input type="time" value={draft.start_time} onChange={(e) => { setDraft({ ...draft, start_time: e.target.value }); onUpdate('start_time', e.target.value); }} style={inputStyle} /></Field>
        <Field label="结束时间"><input type="time" value={draft.end_time} onChange={(e) => { setDraft({ ...draft, end_time: e.target.value }); onUpdate('end_time', e.target.value); }} style={inputStyle} /></Field>
      </div>
      <Field label="优先级">
        <select value={draft.priority} onChange={(e) => { setDraft({ ...draft, priority: e.target.value }); onUpdate('priority', e.target.value); }} style={inputStyle}>
          <option value="must">必须</option>
          <option value="optional">可选</option>
        </select>
      </Field>
      <Field label="颜色">
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          {COLOR_KEYS.map(c => (
            <button key={c} onClick={() => { setDraft({ ...draft, color: c }); onUpdate('color', c); }}
              style={{
                width: 32, height: 32, borderRadius: '50%',
                background: COLOR_MAP[c]?.bg || c,
                border: draft.color === c ? '3px solid var(--ink-0)' : '3px solid transparent',
                cursor: 'pointer', transition: 'transform var(--dur-fast) ease',
                boxShadow: draft.color === c ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.15)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              aria-label={COLOR_MAP[c]?.label || '颜色'} title={COLOR_MAP[c]?.label || '颜色'}
            />
          ))}
        </div>
      </Field>
      <Field label="备注">
        <textarea value={draft.note || ''} onChange={(e) => { setDraft({ ...draft, note: e.target.value }); onUpdate('note', e.target.value); }} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
      </Field>
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
        <button onClick={onClose} style={{ ...modalBtnStyle, flex: 1, background: 'var(--surface-1)', color: 'var(--ink-1)' }}>完成</button>
        <button onClick={onDelete} style={{ ...modalBtnStyle, background: 'transparent', color: 'var(--wine-1)', border: '1.5px solid var(--wine-muted)' }}>删除</button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--ink-2)', marginBottom: 'var(--space-2)' }}>{label}</label>
      {children}
    </div>
  );
}

/* ─── Donut Chart ─── */
function DonutChart({ segments, centerText, subText, size = 180 }) {
  const cx = size / 2, cy = size / 2, r = size * 0.35, sw = size * 0.14;
  const totalVal = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const doneVal = segments[0]?.value ?? 0;
  const pct = totalVal > 0 ? doneVal / totalVal : 0;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
      {/* Background: full grey ring */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="#E8E0D5" strokeWidth={sw} strokeLinecap="butt" />
      {/* Foreground: wine arc grows with completion */}
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="var(--wine-1)" strokeWidth={sw} strokeLinecap="butt"
        strokeDasharray={`${dash} ${circ}`}
        style={{ transition: 'stroke-dasharray 0.5s var(--ease-out)' }}
      />
      <g style={{ transform: `rotate(90deg)`, transformOrigin: `${cx}px ${cy}px` }}>
        <text x={cx} y={cy - 2} textAnchor="middle" fontFamily="var(--font-serif)" fontSize={size * 0.16} fontWeight={700} fill="var(--ink-0)">{centerText}</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontFamily="var(--font-sans)" fontSize={size * 0.07} fill="var(--ink-3)">{subText}</text>
      </g>
    </svg>
  );
}

/* ─── Weekly Bars Chart ─── */
function WeeklyBars({ dailyLog, schedules }) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    days.push({ key, label: ['日','一','二','三','四','五','六'][d.getDay()], isToday: i === 0 });
  }
  return (
    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, padding: '0 var(--space-1)' }}>
      {days.map(day => {
        const dayData = dailyLog[day.key] || {};
        let bestPct = 0;
        Object.values(dayData).forEach(v => {
          if (v.total > 0) {
            const p = Math.round((v.done / v.total) * 100);
            if (p > bestPct) bestPct = p;
          }
        });
        const pct = bestPct;
        const isFull = pct === 100;
        return (
          <div key={day.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-1)', minWidth: 0 }}>
            <span style={{ fontSize: '10px', fontWeight: 600, color: pct > 0 ? (day.isToday ? 'var(--wine-1)' : 'var(--gold)') : 'var(--ink-3)', transition: 'color 0.3s' }}>
              {pct > 0 ? `${pct}%` : '-'}
            </span>
            <div style={{ width: '100%', maxWidth: 40, height: 80, background: 'var(--surface-1)', borderRadius: 'var(--radius-sm)', position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                height: pct > 0 ? `${pct}%` : '0%',
                background: isFull ? 'linear-gradient(180deg, #51D664, #2FA347)' : day.isToday ? 'linear-gradient(180deg, var(--wine-3), var(--wine-1))' : 'linear-gradient(180deg, var(--gold-light), var(--gold))',
                borderRadius: pct === 100 ? 'var(--radius-sm)' : 'var(--radius-sm) var(--radius-sm) 0 0',
                animation: 'barGrow 0.6s var(--ease-bounce) both',
                transition: 'height 0.5s var(--ease-out), background 0.3s ease',
              }} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: day.isToday ? 700 : 500, color: day.isToday ? 'var(--wine-1)' : 'var(--ink-2)' }}>{day.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Stats Panel ─── */
function StatsPanel({ dailyLog, schedules, mustDone, mustTotal, optDone, optTotal, totalDone, totalItems }) {
  let streak = 0;
  if (totalDone > 0) {
    const today = new Date();
    for (let i = 0; i <= 60; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const dd = dailyLog[key];
      if (!dd) break;
      let bestPct2 = 0;
      Object.values(dd).forEach(v => {
        if (v.total > 0) {
          const p = Math.round((v.done / v.total) * 100);
          if (p > bestPct2) bestPct2 = p;
        }
      });
      if (bestPct2 === 0) break;
      streak++;
    }
  }
  const totalPct = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;
  const segs = [
    { value: totalDone, color: 'var(--wine-1)', label: '已完成' },
    { value: totalItems - totalDone, color: '#E8E0D5', label: '待完成' },
  ].filter(s => s.value > 0);

  return (
    <div className="stats-grid">
      {/* Pie Chart Card */}
      <div style={{
        background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6) var(--space-5)',
        boxShadow: 'var(--card-shadow)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)',
      }}>
        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink-0)', alignSelf: 'flex-start' }}>完成情况</h4>
        <DonutChart segments={segs} centerText={`${totalPct}%`} subText="完成率" size={180} />
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
          {segs.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>{s.label} {s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Trend Card */}
      <div style={{
        background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6)',
        boxShadow: 'var(--card-shadow)',
        display: 'flex', flexDirection: 'column', gap: 'var(--space-4)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink-0)' }}>近 7 日趋势</h4>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
            padding: 'var(--space-1) var(--space-3)',
            background: streak > 0 ? 'rgba(47,163,71,0.08)' : 'transparent',
            borderRadius: 'var(--radius-full)',
          }}>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: streak > 0 ? '#2FA347' : 'var(--ink-3)' }}>
              {streak > 0 ? `🔥 连续 ${streak} 天` : '今天开始打卡吧'}
            </span>
          </div>
        </div>
        <WeeklyBars dailyLog={dailyLog} schedules={schedules} />
      </div>
    </div>
  );
}

/* ─── Particle System ─── */
function Particles({ particles }) {
  return particles.map(p => (
    <div key={p.id} style={{
      position: 'fixed', left: p.x - p.size / 2, top: p.y - p.size / 2,
      width: p.size, height: p.size, borderRadius: '50%',
      background: p.color,
      '--px': `${Math.cos(p.angle) * p.distance}px`,
      '--py': `${Math.sin(p.angle) * p.distance}px`,
      animation: `particleFly ${p.duration}ms ease-out forwards`,
      pointerEvents: 'none', zIndex: 9999,
    }} />
  ));
}


/* ─── Confetti Celebration ─── */
function Confetti({ active }) {
  const [pieces, setPieces] = useState([]);
  useEffect(() => {
    if (!active) return;
    const colors = ['#8B1538', '#C9A96E', '#E8D5A3', '#4C6EF5', '#40C057', '#FD7E14', '#BE4BDB', '#15AABF', '#FAB005', '#FA5252'];
    const batch = [];
    for (let i = 0; i < 70; i++) {
      batch.push({
        id: i,
        x: 2 + Math.random() * 96,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.8,
        duration: 2.5 + Math.random() * 3.5,
        size: 5 + Math.random() * 10,
        rotation: Math.random() * 360,
        type: Math.random() > 0.35 ? 'rect' : 'circle',
      });
    }
    setPieces(batch);
    const timer = setTimeout(() => setPieces([]), 6000);
    return () => clearTimeout(timer);
  }, [active]);
  if (pieces.length === 0) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998, overflow: 'hidden' }}>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.x}%`, top: -20,
          width: p.type === 'rect' ? p.size * 0.55 : p.size,
          height: p.size,
          borderRadius: p.type === 'rect' ? 2 : '50%',
          background: p.color,
          animation: `confettiFall ${p.duration}s ease-in ${p.delay}s forwards`,
          transform: `rotate(${p.rotation}deg)`,
        }} />
      ))}
    </div>
  );
}

/* ─── Rating Badge ─── */
function RatingBadge({ mustDone, mustTotal, optDone, optTotal, totalDone, totalTotal }) {
  if (totalTotal === 0) return null;
  const mustPct = mustTotal > 0 ? mustDone / mustTotal : 0;
  const totalPct = totalDone / totalTotal;
  let r;
  if (mustPct === 1 && totalPct >= 0.8)  r = { icon: '🥇', label: '完美', c: '#C9A96E', bg: 'rgba(201,169,110,0.2)', b: '#C9A96E' };
  else if (mustPct === 1)                 r = { icon: '🥈', label: '卓越', c: '#ADB5BD', bg: 'rgba(173,181,189,0.18)', b: '#ADB5BD' };
  else if (mustPct >= 0.8)                r = { icon: '🥉', label: '优秀', c: '#CD7F32', bg: 'rgba(205,127,50,0.2)', b: '#CD7F32' };
  else if (totalPct >= 0.5)               r = { icon: '🌱', label: '努力', c: '#40C057', bg: 'rgba(64,192,87,0.15)', b: '#40C057' };
  else                                     r = { icon: '💤', label: '摸鱼', c: 'rgba(255,255,255,0.6)', bg: 'rgba(255,255,255,0.08)', b: 'rgba(255,255,255,0.15)' };
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)',
      padding: 'var(--space-1) var(--space-4)',
      background: r.bg, borderRadius: 'var(--radius-full)',
      border: `1.5px solid ${r.b}`,
      cursor: 'default', animation: 'scaleIn 0.5s var(--ease-bounce) both',
    }}>
      <span style={{ fontSize: 18, lineHeight: 1 }}>{r.icon}</span>
      <span style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xs)', fontWeight: 700, color: r.c, letterSpacing: '0.04em' }}>{r.label}</span>
    </div>
  );
}

/* ─── Main Dashboard ─── */
export default function Dashboard() {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || '';
  const [schedules, setSchedules] = useState(loadSchedules);
  const [completions, setCompletions] = useState(loadCompletions);
  const [currentType, setCurrentType] = useState(() => {
    const s = loadSchedules();
    return s.length > 0 ? s[0].day_type : 'normal';
  });
  const [editingId, setEditingId] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [dailyLog, setDailyLog] = useState(loadDailyLog);
  const [particles, setParticles] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);

  const schedule = useMemo(() => schedules.find(s => s.day_type === currentType), [schedules, currentType]);
  const items = schedule?.items || [];

  /* --- computed --- */
  const done = completions[currentType] || [];
  const progress = items.length > 0 ? Math.round((done.length / items.length) * 100) : 0;
  const mustItems = items.filter(i => i.priority === 'must');
  const mustDone = mustItems.filter(i => done.includes(i.id)).length;
  const optItems = items.filter(i => i.priority !== 'must');
  const optDone = optItems.filter(i => done.includes(i.id)).length;

  /* --- time helpers --- */
  const currentTimeVal = new Date().getHours() * 60 + new Date().getMinutes();
  function timeVal(t) {
    try {
      if (!t || typeof t !== 'string' || !t.includes(':')) return 0;
      const [h, m] = t.split(':').map(Number);
      if (isNaN(h) || isNaN(m)) return 0;
      return h * 60 + m;
    } catch { return 0; }
  }
  function isCurrentSlot(item) {
    return currentTimeVal >= timeVal(item.start_time) && currentTimeVal < timeVal(item.end_time);
  }

  const sortedItems = useMemo(() => [...items].sort((a, b) => timeVal(a.start_time) - timeVal(b.start_time)), [items]);
  const morning = sortedItems.filter(i => timeVal(i.start_time) < 720);
  const afternoon = sortedItems.filter(i => timeVal(i.start_time) >= 720 && timeVal(i.start_time) < 1080);
  const evening = sortedItems.filter(i => timeVal(i.start_time) >= 1080);

  /* --- daily log snapshot (record on every toggle) --- */
  useEffect(() => {
    const log = recordDailySnapshot(schedules, completions);
    setDailyLog(loadDailyLog());
  }, [completions]);

  /* --- confetti trigger (all tasks done) --- */
  useEffect(() => {
    if (items.length > 0 && done.length === items.length) {
      setShowConfetti(true);
    } else {
      setShowConfetti(false);
    }
  }, [done.length, items.length]);

  /* --- particle spawner --- */
  const spawnParticles = useCallback((x, y, color) => {
    const batch = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.6;
      batch.push({
        id: uid(), x, y, color,
        angle, distance: 28 + Math.random() * 50,
        size: 3.5 + Math.random() * 5,
        duration: 500 + Math.random() * 300,
      });
    }
    setParticles(prev => [...prev, ...batch]);
    setTimeout(() => { setParticles(prev => prev.filter(p => !batch.some(b => b.id === p.id))); }, 900);
  }, []);

  /* --- actions --- */
  function toggleTask(itemId, event) {
    const wasChecked = done.includes(itemId);
    setCompletions(prev => {
      const list = [...(prev[currentType] || [])];
      const i = list.indexOf(itemId);
      if (i >= 0) list.splice(i, 1); else list.push(itemId);
      const next = { ...prev, [currentType]: list };
      saveCompletions(next);
      return next;
    });
    if (!wasChecked && event) {
      const item = items.find(it => it.id === itemId);
      spawnParticles(event.clientX, event.clientY, item?.color || '#8B1538');
    }
  }

  function addItem() {
    setSchedules(prev => {
      const next = prev.map(s => s.day_type === currentType ? {
        ...s, items: [...s.items, { id: uid(), task_name: '新任务', start_time: '12:00', end_time: '13:00', color: '#8B1538', priority: 'optional', note: '' }]
      } : s);
      saveSchedules(next);
      return next;
    });
  }

  function updateScheduleItem(itemId, field, val) {
    setSchedules(prev => {
      const next = prev.map(s => s.day_type === currentType ? {
        ...s, items: s.items.map(it => it.id === itemId ? { ...it, [field]: val } : it)
      } : s);
      saveSchedules(next);
      return next;
    });
  }

  function deleteItem(itemId) {
    setSchedules(prev => {
      const next = prev.map(s => s.day_type === currentType ? {
        ...s, items: s.items.filter(it => it.id !== itemId)
      } : s);
      saveSchedules(next);
      return next;
    });
    setCompletions(prev => {
      const list = (prev[currentType] || []).filter(id => id !== itemId);
      const next = { ...prev, [currentType]: list };
      saveCompletions(next);
      return next;
    });
    setEditingId(null);
  }

  function resetDay() {
    setCompletions(prev => {
      const next = { ...prev, [currentType]: [] };
      saveCompletions(next);
      return next;
    });
    clearTodayLog();
    setDailyLog(loadDailyLog());
  }

  function resetAll() {
    if (window.confirm('确定要恢复默认日程吗？所有自定义修改将丢失。')) {
      const def = getDefaultSchedules();
      setSchedules(def); saveSchedules(def);
      setCompletions(getDefaultCompletions()); saveCompletions(getDefaultCompletions());
      setShowReset(false);
    }
  }

  /* --- editing target (find by ID) --- */
  const editingItem = editingId ? items.find(it => it.id === editingId) : null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-0)', paddingBottom: 'var(--space-16)', position: 'relative' }}>

      {/* Dynamic Background Orbs */}
      <div className="bg-orb" style={{ width: 360, height: 360, top: '5%', left: '2%', background: 'radial-gradient(circle, rgba(201,169,110,0.35), rgba(201,169,110,0.1) 40%, transparent 70%)', animation: 'floatOrb1 22s ease-in-out infinite' }} />
      <div className="bg-orb" style={{ width: 280, height: 280, top: '35%', right: '1%', background: 'radial-gradient(circle, rgba(139,21,56,0.22), rgba(139,21,56,0.06) 40%, transparent 70%)', animation: 'floatOrb2 18s ease-in-out infinite' }} />
      <div className="bg-orb" style={{ width: 220, height: 220, top: '60%', left: '12%', background: 'radial-gradient(circle, rgba(64,192,87,0.18), rgba(64,192,87,0.05) 40%, transparent 70%)', animation: 'floatOrb3 20s ease-in-out infinite' }} />
      <div className="bg-orb" style={{ width: 200, height: 200, top: '12%', right: '18%', background: 'radial-gradient(circle, rgba(190,75,219,0.15), rgba(190,75,219,0.04) 40%, transparent 70%)', animation: 'floatOrb2 24s ease-in-out infinite reverse' }} />
      <div className="bg-orb" style={{ width: 160, height: 160, top: '72%', right: '22%', background: 'radial-gradient(circle, rgba(21,170,191,0.15), rgba(21,170,191,0.04) 40%, transparent 70%)', animation: 'floatOrb1 26s ease-in-out infinite reverse' }} />

      {/* Header */}
      <header style={{ background: 'var(--wine-1)', color: '#fff', padding: 'var(--space-6) var(--space-4)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '10%', width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1320, margin: '0 auto', position: 'relative', zIndex: 1, padding: '0 var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <button onClick={() => navigate('/')}
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', borderRadius: 'var(--radius-full)', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background var(--dur-fast) ease' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button onClick={() => navigate('/setup')} style={{ ...headerBtnStyle, background: 'rgba(255,255,255,0.2)' }}>⚙ 配置</button>
              <button onClick={() => setShowHelp(true)} style={headerBtnStyle}>?</button>
              <button onClick={() => setShowReset(true)} style={headerBtnStyle}>重置</button>
            </div>
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-3xl)', fontWeight: 700, marginBottom: 'var(--space-1)', letterSpacing: '-0.01em' }}>
            {userName ? `${userName} 的日程` : '今日日程'}
          </h1>
          <p style={{ opacity: 0.75, fontSize: 'var(--text-sm)', fontWeight: 300 }}>
            {new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <p style={{
            opacity: 0.55, fontSize: 'var(--text-xs)', fontWeight: 300, marginTop: 'var(--space-2)',
            fontStyle: 'italic', animation: 'quoteIn 0.8s var(--ease-out) both',
            maxWidth: 520, lineHeight: 'var(--leading-relaxed)',
          }}>
            "{getDailyQuote()}"
          </p>
          <div style={{ marginTop: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <span style={{ fontSize: 'var(--text-sm)', opacity: 0.85, fontWeight: 500 }}>今日进度 {progress}%</span>
                {items.length > 0 && <RatingBadge mustDone={mustDone} mustTotal={mustItems.length} optDone={optDone} optTotal={optItems.length} totalDone={done.length} totalTotal={items.length} />}
              </div>
              <span style={{ fontSize: 'var(--text-xs)', opacity: 0.6 }}>{done.length}/{items.length} 完成</span>
            </div>
            <div style={{ height: 6, borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #fff, var(--gold-light))', borderRadius: 'var(--radius-full)', transition: 'width var(--dur-slow) var(--ease-out)' }} />
            </div>
          </div>
        </div>
      </header>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-4) var(--space-4)' }}>
        <div className="pill-bar pill-scroll">
          {schedules.map(s => (
            <Pill key={s.day_type} label={s.name} active={currentType === s.day_type} onClick={() => setCurrentType(s.day_type)} />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 var(--space-4)' }}>

        {/* Summary Cards */}
        <div className="summary-grid">
          <SummaryCard label="总任务" value={items.length} />
          <SummaryCard label="已完成" value={done.length} color="var(--wine-1)" />
          <SummaryCard label="必须项" value={`${mustDone}/${mustItems.length}`} />
          <SummaryCard label="可选项" value={`${optDone}/${optItems.length}`} />
        </div>

        {/* Stats Panel — donut chart + weekly trend */}
        {items.length > 0 && (
          <StatsPanel dailyLog={dailyLog} schedules={schedules}
            mustDone={mustDone} mustTotal={mustItems.length}
            optDone={optDone} optTotal={optItems.length}
            totalDone={done.length} totalItems={items.length}
          />
        )}

        {/* Empty state */}
        {items.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-16) var(--space-8)' }}>
            <div style={{ fontSize: 48, marginBottom: 'var(--space-4)', opacity: 0.6 }}>📋</div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--ink-1)', marginBottom: 'var(--space-2)' }}>还没有任务</h3>
            <p style={{ color: 'var(--ink-3)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>点击下方按钮添加第一项任务，或前往配置页全面设置</p>
            <div style={{ display: 'flex', gap: 'var(--space-4)', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={addItem} style={{ padding: 'var(--space-3) var(--space-6)', background: 'var(--wine-1)', color: '#fff', border: 'none', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-base)', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 16px rgba(139,21,56,0.2)', transition: 'all var(--dur-fast) ease' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                + 快速添加任务
              </button>
              <button onClick={() => navigate('/setup')} style={{ padding: 'var(--space-3) var(--space-6)', background: 'transparent', color: 'var(--wine-1)', border: '1.5px solid var(--wine-muted)', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-base)', fontWeight: 600, cursor: 'pointer', transition: 'all var(--dur-fast) ease' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-ghost)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                前往完整配置
              </button>
            </div>
          </div>
        )}

        {/* Timeline */}
        {items.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--ink-0)' }}>{schedule?.name || '日程'}</h2>
              <button onClick={addItem}
                style={{ padding: 'var(--space-2) var(--space-5)', background: 'var(--wine-1)', color: '#fff', border: 'none', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all var(--dur-fast) ease', boxShadow: '0 4px 16px rgba(139,21,56,0.2)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                + 添加任务
              </button>
            </div>
            {morning.length > 0 && <TimeSection title="上午" icon="sun" items={morning} done={done} onToggle={toggleTask} onEdit={setEditingId} isCurrentSlot={isCurrentSlot} />}
            {afternoon.length > 0 && <TimeSection title="下午" icon="sunset" items={afternoon} done={done} onToggle={toggleTask} onEdit={setEditingId} isCurrentSlot={isCurrentSlot} />}
            {evening.length > 0 && <TimeSection title="晚上" icon="moon" items={evening} done={done} onToggle={toggleTask} onEdit={setEditingId} isCurrentSlot={isCurrentSlot} />}
          </div>
        )}
      </div>

      {/* Help Modal */}
      {showHelp && (
        <Modal onClose={() => setShowHelp(false)} title="使用说明">
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <li><strong>切换日程</strong>：顶部胶囊按钮切换不同日程类型</li>
            <li><strong>打卡签到</strong>：点击任务左侧圆圈标记完成</li>
            <li><strong>编辑任务</strong>：点击任务卡片右侧 ✎ 修改</li>
            <li><strong>添加任务</strong>：右上角「+ 添加任务」按钮</li>
            <li><strong>全局配置</strong>：点顶部「⚙ 配置」进入完整设置，可增减日程类型和任务</li>
            <li><strong>重置进度</strong>：点顶部「重置」→「重置今日进度」</li>
            <li><strong>数据存储</strong>：所有数据保存在浏览器本地</li>
          </ul>
        </Modal>
      )}

      {/* Reset Modal */}
      {showReset && (
        <Modal onClose={() => setShowReset(false)} title="重置选项">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <button onClick={() => { resetDay(); setShowReset(false); }} style={{ ...modalBtnStyle, background: 'var(--surface-1)', color: 'var(--ink-1)' }}>重置今日进度</button>
            <button onClick={resetAll} style={{ ...modalBtnStyle, background: 'var(--wine-1)', color: '#fff', border: 'none' }}>恢复默认日程</button>
          </div>
        </Modal>
      )}

      {/* Edit Modal — ID-based lookup */}
      {editingItem && (
        <Modal onClose={() => setEditingId(null)} title="编辑任务">
          <EditForm
            item={editingItem}
            onUpdate={(field, val) => updateScheduleItem(editingItem.id, field, val)}
            onDelete={() => deleteItem(editingItem.id)}
            onClose={() => setEditingId(null)}
          />
        </Modal>
      )}

      {/* Particle overlay */}
      <Particles particles={particles} />
      {/* Confetti celebration */}
      <Confetti active={showConfetti} />
    </div>
  );
}

/* ─── TimeSection ─── */
function TimeSection({ title, icon, items, done, onToggle, onEdit, isCurrentSlot }) {
  const iconSvg = {
    sun: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>,
    sunset: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 18a5 5 0 00-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="16 5 12 9 8 5"/></svg>,
    moon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
  };

  return (
    <div style={{ marginBottom: 'var(--space-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', paddingLeft: 'var(--space-2)' }}>
        <span style={{ color: 'var(--wine-1)', display: 'flex' }}>{iconSvg[icon]}</span>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink-1)' }}>{title}</h3>
        <div style={{ flex: 1, height: 1, background: 'var(--surface-1)', marginLeft: 'var(--space-3)' }} />
      </div>
      <div className="task-grid">
        {items.map(item => {
          const completed = done.includes(item.id);
          const current = isCurrentSlot(item);
          const colorStyle = COLOR_MAP[item.color] || COLOR_MAP['#868E96'];
          return (
            <div key={item.id}
              style={{
                background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)',
                boxShadow: current ? '0 0 0 2px var(--wine-1), var(--card-shadow)' : 'var(--card-shadow)',
                padding: 'var(--space-5)', position: 'relative', overflow: 'hidden',
                transition: 'all var(--dur-fast) var(--ease-out)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = current ? '0 0 0 2px var(--wine-1), var(--card-shadow)' : 'var(--card-shadow)'; }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: colorStyle.bg, borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', opacity: completed ? 0.3 : 1, transition: 'opacity var(--dur-fast) ease' }} />
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)', marginTop: 2 }}>
                <CheckBox checked={completed} onChange={(e) => onToggle(item.id, e)} color={item.color} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                    <span style={{ fontWeight: 600, fontSize: 'var(--text-base)', color: completed ? 'var(--ink-3)' : 'var(--ink-0)', textDecoration: completed ? 'line-through' : 'none', transition: 'color var(--dur-fast) ease' }}>{item.task_name}</span>
                    {item.priority === 'must' && <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--wine-1)', background: 'var(--wine-ghost)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>必须</span>}
                    {current && <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: '#fff', background: 'var(--wine-1)', padding: '2px 10px', borderRadius: 'var(--radius-full)' }}>进行中</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--ink-3)', fontVariantNumeric: 'tabular-nums' }}>{item.start_time} - {item.end_time}</span>
                    {item.note && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)', fontStyle: 'italic' }}>{item.note}</span>}
                  </div>
                </div>
                <button onClick={() => onEdit(item.id)}
                  style={{ background: 'none', border: 'none', color: 'var(--ink-3)', cursor: 'pointer', padding: 'var(--space-1)', borderRadius: 'var(--radius-sm)', transition: 'color var(--dur-fast) ease, background var(--dur-fast) ease', flexShrink: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--wine-1)'; e.currentTarget.style.background = 'var(--wine-ghost)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--ink-3)'; e.currentTarget.style.background = 'transparent'; }}
                  aria-label="编辑">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Shared styles ─── */
const headerBtnStyle = {
  padding: 'var(--space-2) var(--space-4)',
  background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none',
  borderRadius: 'var(--radius-full)', fontSize: 'var(--text-xs)',
  fontWeight: 600, cursor: 'pointer', transition: 'background var(--dur-fast) ease',
};

const inputStyle = {
  width: '100%', padding: 'var(--space-3) var(--space-4)',
  border: '1.5px solid var(--surface-0)', borderRadius: 'var(--radius-md)',
  background: 'var(--surface-1)', fontSize: 'var(--text-base)',
  color: 'var(--ink-0)', fontFamily: 'var(--font-sans)',
  outline: 'none', transition: 'border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease',
};

const modalBtnStyle = {
  padding: 'var(--space-3) var(--space-5)',
  borderRadius: 'var(--radius-full)', border: 'none',
  fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer',
  transition: 'all var(--dur-fast) ease',
};
