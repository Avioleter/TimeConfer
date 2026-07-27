import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

/* ─── Awcy 默认配置 ─── */
function getAwcyDefaultConfig() {
  function id() { return uid(); }
  return [
    {
      day_type: 'duty', name: '值班日',
      items: [
        { id: id(), task_name: '论文 · 修改打磨', start_time: '10:00', end_time: '12:30', color: '#8B1538', priority: 'must', note: '上午黄金专注' },
        { id: id(), task_name: '值班 · 驻守', start_time: '13:30', end_time: '17:00', color: '#4C6EF5', priority: 'must', note: '内嵌实习+碎片学习+看书' },
        { id: id(), task_name: '线上实习', start_time: '13:30', end_time: '16:00', color: '#15AABF', priority: 'must', note: '嵌入值班中完成' },
        { id: id(), task_name: '健身 · 户外运动', start_time: '18:00', end_time: '19:00', color: '#40C057', priority: 'must', note: '跑步/骑行' },
        { id: id(), task_name: '部门管理（隔天）', start_time: '20:00', end_time: '21:30', color: '#FAB005', priority: 'optional', note: '财务+建设，隔天集中处理' },
        { id: id(), task_name: 'Agent 开发学习', start_time: '16:00', end_time: '17:00', color: '#BE4BDB', priority: 'optional', note: '值班碎片时间' },
        { id: id(), task_name: 'OPC · 项目孵化', start_time: '17:00', end_time: '18:00', color: '#FD7E14', priority: 'optional', note: '个人技术项目' },
        { id: id(), task_name: '看书 · 睡前沉浸', start_time: '21:30', end_time: '23:00', color: '#868E96', priority: 'optional', note: '深度阅读' },
      ]
    },
    {
      day_type: 'normal', name: '非值班日',
      items: [
        { id: id(), task_name: '论文 · 修改打磨', start_time: '10:00', end_time: '12:30', color: '#8B1538', priority: 'must', note: '上午黄金专注' },
        { id: id(), task_name: '线上实习', start_time: '13:30', end_time: '16:00', color: '#15AABF', priority: 'must', note: '' },
        { id: id(), task_name: 'Agent 开发学习', start_time: '16:00', end_time: '18:00', color: '#BE4BDB', priority: 'optional', note: '系统学习 2h' },
        { id: id(), task_name: '健身 · 户外运动', start_time: '18:00', end_time: '19:00', color: '#40C057', priority: 'must', note: '跑步/骑行' },
        { id: id(), task_name: '部门管理（隔天）', start_time: '20:00', end_time: '21:30', color: '#FAB005', priority: 'optional', note: '财务+建设，隔天集中处理' },
        { id: id(), task_name: 'OPC · 项目孵化', start_time: '16:00', end_time: '18:00', color: '#FD7E14', priority: 'optional', note: '与 Agent 学习交替/并行' },
        { id: id(), task_name: '看书 · 睡前沉浸', start_time: '21:30', end_time: '23:00', color: '#868E96', priority: 'optional', note: '深度阅读' },
      ]
    },
    {
      day_type: 'weekend', name: '周末',
      items: [
        { id: id(), task_name: '论文 · 修改打磨', start_time: '10:00', end_time: '13:00', color: '#8B1538', priority: 'must', note: '周末加码 3h' },
        { id: id(), task_name: 'Agent 开发学习', start_time: '14:00', end_time: '15:30', color: '#BE4BDB', priority: 'optional', note: '系统课程 1.5h' },
        { id: id(), task_name: 'OPC · 项目孵化', start_time: '15:30', end_time: '17:30', color: '#FD7E14', priority: 'optional', note: '集中开发 2h' },
        { id: id(), task_name: '健身 · 户外运动', start_time: '18:00', end_time: '19:00', color: '#40C057', priority: 'must', note: '跑步/骑行' },
        { id: id(), task_name: '看书 · 睡前沉浸', start_time: '21:00', end_time: '23:00', color: '#868E96', priority: 'optional', note: '周末长阅读' },
      ]
    },
  ];
}

const COLOR_MAP = {
  '#4C6EF5': { bg: 'linear-gradient(135deg, #5B6BC9, #7B83D9)', label: '蓝' },
  '#15AABF': { bg: 'linear-gradient(135deg, #0E8A9B, #2BBECF)', label: '青' },
  '#40C057': { bg: 'linear-gradient(135deg, #2FA347, #51D664)', label: '绿' },
  '#FAB005': { bg: 'linear-gradient(135deg, #D49604, #FCC419)', label: '琥珀' },
  '#FD7E14': { bg: 'linear-gradient(135deg, #E0630C, #FF922B)', label: '珊瑚' },
  '#FA5252': { bg: 'linear-gradient(135deg, #D43A3A, #FF6B6B)', label: '红' },
  '#BE4BDB': { bg: 'linear-gradient(135deg, #9C36B5, #DA77F2)', label: '紫' },
  '#868E96': { bg: 'linear-gradient(135deg, #6C757D, #ADB5BD)', label: '灰' },
  '#8B1538': { bg: 'linear-gradient(135deg, #8B1538, #C42A5C)', label: '酒红' },
};
const COLOR_KEYS = Object.keys(COLOR_MAP);

/* ─── Storage ─── */
function loadSchedules() {
  try {
    const raw = localStorage.getItem('schedules');
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!Array.isArray(s) || s.length === 0) return null;
    return s;
  } catch { return null; }
}
function saveSchedules(s) {
  localStorage.setItem('dataVersion', '3');
  localStorage.setItem('schedules', JSON.stringify(s));
}

export default function Setup() {
  const navigate = useNavigate();
  const existing = loadSchedules();
  const initialSchedules = existing || [
    { day_type: 'normal', name: '工作日', items: [] },
    { day_type: 'weekend', name: '周末', items: [] },
  ];
  const [schedules, setSchedules] = useState(initialSchedules);
  const [activeTab, setActiveTab] = useState(0);
  const [editingTaskIdx, setEditingTaskIdx] = useState(null);
  const [saved, setSaved] = useState(false);
  const [showDefaultConfirm, setShowDefaultConfirm] = useState(false);

  function applyDefaultConfig() {
    setSchedules(getAwcyDefaultConfig());
    setActiveTab(0);
    setShowDefaultConfirm(false);
  }

  const current = schedules[activeTab] || schedules[0];
  const items = current?.items || [];

  function updateSchedule(field, val) {
    setSchedules(prev => prev.map((s, i) => i === activeTab ? { ...s, [field]: val } : s));
  }

  function addDayType() {
    const newType = { day_type: uid(), name: '新日程', items: [] };
    setSchedules(prev => [...prev, newType]);
    setActiveTab(schedules.length);
  }

  function deleteDayType(idx) {
    if (schedules.length <= 1) { alert('至少保留一个日程类型'); return; }
    setSchedules(prev => prev.filter((_, i) => i !== idx));
    if (activeTab >= idx) setActiveTab(Math.max(0, activeTab - 1));
  }

  function addTask() {
    setSchedules(prev => prev.map((s, i) => i === activeTab ? {
      ...s, items: [...s.items, { id: uid(), task_name: '新任务', start_time: '12:00', end_time: '13:00', color: '#8B1538', priority: 'optional', note: '' }]
    } : s));
  }

  function updateTask(idx, field, val) {
    setSchedules(prev => prev.map((s, si) => si === activeTab ? {
      ...s, items: s.items.map((it, ii) => ii === idx ? { ...it, [field]: val } : it)
    } : s));
  }

  function deleteTask(idx) {
    setSchedules(prev => prev.map((s, si) => si === activeTab ? {
      ...s, items: s.items.filter((_, ii) => ii !== idx)
    } : s));
    setEditingTaskIdx(null);
  }

  function handleSave() {
    // Ensure each schedule has unique day_type
    const cleaned = schedules.map(s => ({
      ...s,
      day_type: s.day_type || uid(),
      items: (s.items || []).map(it => ({
        ...it,
        id: it.id || uid(),
      })),
    }));
    saveSchedules(cleaned);
    // Also reset completions for any removed day types
    try {
      const comp = JSON.parse(localStorage.getItem('completions') || '{}');
      const validTypes = new Set(cleaned.map(s => s.day_type));
      const filtered = {};
      for (const [k, v] of Object.entries(comp)) {
        if (validTypes.has(k)) filtered[k] = v;
      }
      localStorage.setItem('completions', JSON.stringify(filtered));
    } catch {}
    setSaved(true);
    setTimeout(() => navigate('/dashboard'), 600);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-0)', paddingBottom: 'var(--space-16)' }}>
      {/* Header */}
      <header style={{ background: 'var(--wine-1)', color: '#fff', padding: 'var(--space-6) var(--space-4)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1320, margin: '0 auto', position: 'relative', zIndex: 1, padding: '0 var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-2)', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <button onClick={() => navigate('/dashboard')}
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 'none', borderRadius: 'var(--radius-full)', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background var(--dur-fast) ease' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <div>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 700, letterSpacing: '-0.01em' }}>日程配置</h1>
                <p style={{ opacity: 0.7, fontSize: 'var(--text-xs)', fontWeight: 300 }}>自定义你的日程类型和任务安排</p>
              </div>
            </div>
            <button onClick={() => setShowDefaultConfirm(true)}
              style={{
                padding: 'var(--space-2) var(--space-5)', background: 'rgba(201,169,110,0.2)',
                color: '#F5E6C8', border: '1.5px solid rgba(201,169,110,0.4)',
                borderRadius: 'var(--radius-full)', fontSize: 'var(--text-sm)', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap',
                transition: 'all var(--dur-fast) ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(201,169,110,0.35)'; e.currentTarget.style.borderColor = 'rgba(201,169,110,0.7)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(201,169,110,0.2)'; e.currentTarget.style.borderColor = 'rgba(201,169,110,0.4)'; }}
            >
              <span className="hide-mobile-emoji" style={{ marginRight: 4 }}>📋</span> 一键默认配置
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1320, margin: '0 auto', padding: 'var(--space-4)' }}>

        {/* Day Type Tabs */}
        <div className="setup-tabs-row" style={{ display: 'flex', alignItems: 'center', gap: 'var(--tab-gap, var(--space-2))', marginBottom: 'var(--space-8)', flexWrap: 'wrap' }}>
          {schedules.map((s, idx) => (
            <div key={s.day_type} style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => setActiveTab(idx)}
                className="setup-tab-pill"
                style={{
                  padding: 'var(--tab-pad, var(--space-2) var(--space-5))', borderRadius: 'var(--radius-full)',
                  border: 'none', fontSize: 'var(--tab-font, var(--text-sm))', fontWeight: 600,
                  fontFamily: 'var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap',
                  transition: 'all var(--dur-fast) var(--ease-out)',
                  background: activeTab === idx ? 'var(--wine-1)' : 'var(--surface-1)',
                  color: activeTab === idx ? '#fff' : 'var(--ink-2)',
                  boxShadow: activeTab === idx ? '0 4px 16px rgba(139,21,56,0.25)' : 'none',
                }}
              >{s.name}</button>
              {schedules.length > 1 && (
                <button onClick={() => deleteDayType(idx)}
                  style={{ background: 'none', border: 'none', color: 'var(--ink-3)', cursor: 'pointer', fontSize: 14, padding: 'var(--space-1)', marginLeft: '-2px', transition: 'color var(--dur-fast) ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--wine-1)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--ink-3)'}
                  title="删除此日程类型"
                >×</button>
              )}
            </div>
          ))}
          <button onClick={addDayType}
            className="setup-tab-pill"
            style={{
              padding: 'var(--tab-pad, var(--space-2) var(--space-5))', borderRadius: 'var(--radius-full)',
              border: '1.5px dashed var(--ink-3)', background: 'transparent',
              fontSize: 'var(--tab-font, var(--text-sm))', fontWeight: 600, fontFamily: 'var(--font-sans)',
              cursor: 'pointer', color: 'var(--ink-3)', whiteSpace: 'nowrap',
              transition: 'all var(--dur-fast) ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--wine-1)'; e.currentTarget.style.color = 'var(--wine-1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--ink-3)'; e.currentTarget.style.color = 'var(--ink-3)'; }}
          ><span className="show-desktop">+ 添加日程类型</span><span className="show-mobile">+ 添加</span></button>
        </div>

        {/* Current Schedule Config */}
        <div className="setup-card" style={{ background: 'var(--card-bg)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--card-shadow)', padding: 'var(--space-8)', marginBottom: 'var(--space-8)' }}>
          {/* Schedule name */}
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <label style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--ink-2)', marginBottom: 'var(--space-2)' }}>日程名称</label>
            <input
              value={current.name}
              onChange={(e) => updateSchedule('name', e.target.value)}
              style={inputStyle}
              placeholder="例如：工作日、周末、值班日"
            />
          </div>

          {/* Tasks list */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--ink-0)' }}>任务列表（{items.length}）</h3>
            <button onClick={addTask}
              style={{ padding: 'var(--space-2) var(--space-5)', background: 'var(--wine-1)', color: '#fff', border: 'none', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all var(--dur-fast) ease', boxShadow: '0 4px 16px rgba(139,21,56,0.2)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              + 添加任务
            </button>
          </div>

          {items.length === 0 && (
            <div style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--ink-3)' }}>
              <p style={{ fontSize: 'var(--text-sm)' }}>还没有任务，点击「+ 添加任务」开始</p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {items.map((item, idx) => {
              const colorStyle = COLOR_MAP[item.color] || COLOR_MAP['#868E96'];
              const isEditing = editingTaskIdx === idx;
              return (
                <div key={item.id} style={{
                  background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden', transition: 'all var(--dur-fast) ease',
                  boxShadow: isEditing ? '0 4px 24px rgba(139,21,56,0.12)' : 'none',
                }}>
                  {/* Task header bar */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                    padding: 'var(--space-4) var(--space-5)',
                    borderLeft: `4px solid ${item.color}`,
                    cursor: 'pointer',
                    transition: 'background var(--dur-fast) ease',
                  }}
                  onClick={() => setEditingTaskIdx(isEditing ? null : idx)}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--surface-1)'}
                  >
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: colorStyle.bg, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-base)', color: 'var(--ink-0)' }}>{item.task_name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)', marginTop: 2 }}>
                        {item.start_time} - {item.end_time}
                        {item.priority === 'must' && ' · 必须'}
                        {item.note ? ` · ${item.note}` : ''}
                      </div>
                    </div>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-3)" strokeWidth="3" strokeLinecap="round"
                      style={{ transform: isEditing ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform var(--dur-fast) ease' }}>
                      <path d="M6 9l6 6 6-6"/>
                    </svg>
                  </div>

                  {/* Expanded edit form */}
                  {isEditing && (
                    <div style={{ padding: 'var(--space-5)', borderTop: '1px solid var(--surface-0)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                      <div>
                        <label style={labelStyle}>任务名称</label>
                        <input value={item.task_name} onChange={(e) => updateTask(idx, 'task_name', e.target.value)} style={inputStyle} />
                      </div>
                      <div className="setup-task-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                        <div>
                          <label style={labelStyle}>开始时间</label>
                          <input type="time" value={item.start_time} onChange={(e) => updateTask(idx, 'start_time', e.target.value)} style={inputStyle} />
                        </div>
                        <div>
                          <label style={labelStyle}>结束时间</label>
                          <input type="time" value={item.end_time} onChange={(e) => updateTask(idx, 'end_time', e.target.value)} style={inputStyle} />
                        </div>
                      </div>
                      <div className="setup-task-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                        <div>
                          <label style={labelStyle}>优先级</label>
                          <select value={item.priority} onChange={(e) => updateTask(idx, 'priority', e.target.value)} style={inputStyle}>
                            <option value="must">必须</option>
                            <option value="optional">可选</option>
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>颜色</label>
                          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', paddingTop: 4 }}>
                            {COLOR_KEYS.map(c => (
                              <button key={c} onClick={() => updateTask(idx, 'color', c)}
                                style={{
                                  width: 28, height: 28, borderRadius: '50%',
                                  background: COLOR_MAP[c]?.bg || c,
                                  border: item.color === c ? '3px solid var(--ink-0)' : '3px solid transparent',
                                  cursor: 'pointer', transition: 'transform var(--dur-fast) ease',
                                  boxShadow: item.color === c ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <label style={labelStyle}>备注</label>
                        <input value={item.note || ''} onChange={(e) => updateTask(idx, 'note', e.target.value)} style={inputStyle} placeholder="可选备注" />
                      </div>
                      <button onClick={() => deleteTask(idx)}
                        style={{ alignSelf: 'flex-start', padding: 'var(--space-2) var(--space-4)', background: 'transparent', color: 'var(--wine-1)', border: '1px solid var(--wine-muted)', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all var(--dur-fast) ease' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--wine-1)'; }}>
                        删除此任务
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Save button */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
          <button onClick={() => navigate('/dashboard')}
            style={{ padding: 'var(--space-3) var(--space-8)', borderRadius: 'var(--radius-full)', border: '1.5px solid var(--surface-1)', background: 'var(--surface-1)', color: 'var(--ink-2)', fontSize: 'var(--text-base)', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all var(--dur-fast) ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--ink-3)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--surface-1)'; }}>
            取消
          </button>
          <button onClick={handleSave}
            style={{
              padding: 'var(--space-3) var(--space-10)', borderRadius: 'var(--radius-full)',
              border: 'none', background: saved ? 'var(--green)' : 'var(--wine-1)',
              color: '#fff', fontSize: 'var(--text-base)', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'var(--font-sans)',
              transition: 'all var(--dur-fast) ease',
              boxShadow: '0 4px 20px rgba(139,21,56,0.3)',
            }}
            onMouseEnter={(e) => { if (!saved) { e.currentTarget.style.background = 'var(--wine-2)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
            onMouseLeave={(e) => { if (!saved) { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.transform = 'translateY(0)'; } }}>
            {saved ? '✓ 已保存' : '保存配置'}
          </button>
        </div>

        {/* Default config confirm modal */}
        {showDefaultConfirm && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(42,24,16,0.5)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            animation: 'fadeIn var(--dur-fast) var(--ease-out)',
          }} onClick={() => setShowDefaultConfirm(false)}>
            <div style={{
              background: 'var(--card-bg)', borderRadius: 'var(--radius-2xl)', padding: 'var(--space-10)',
              maxWidth: 460, width: '90%', boxShadow: 'var(--card-shadow). 0 16px 48px rgba(0,0,0,0.15)',
              animation: 'slideUp var(--dur-mid) var(--ease-out)',
            }} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 'var(--space-4)' }}>📋</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--ink-0)', textAlign: 'center', marginBottom: 'var(--space-3)' }}>
                载入默认配置
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-2)', textAlign: 'center', lineHeight: 1.7, marginBottom: 'var(--space-2)' }}>
                将替换当前配置为预设模板，包含：
              </p>
              <div style={{ background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4) var(--space-5)', marginBottom: 'var(--space-6)' }}>
                {getAwcyDefaultConfig().map(s => (
                  <div key={s.day_type} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', fontSize: 'var(--text-sm)', color: 'var(--ink-1)', padding: 'var(--space-1) 0' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--wine-1)', flexShrink: 0 }} />
                    <span style={{ fontWeight: 600 }}>{s.name}</span>
                    <span style={{ color: 'var(--ink-3)' }}>· {s.items.length} 项任务</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-3)', textAlign: 'center', marginBottom: 'var(--space-6)' }}>
                ⚠ 当前配置将被覆盖，此操作不可撤销
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
                <button onClick={() => setShowDefaultConfirm(false)}
                  style={{ padding: 'var(--space-3) var(--space-8)', borderRadius: 'var(--radius-full)', border: '1.5px solid var(--surface-1)', background: 'var(--surface-1)', color: 'var(--ink-2)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all var(--dur-fast) ease' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--ink-3)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--surface-1)'; }}>
                  取消
                </button>
                <button onClick={applyDefaultConfig}
                  style={{ padding: 'var(--space-3) var(--space-8)', borderRadius: 'var(--radius-full)', border: 'none', background: 'var(--wine-1)', color: '#fff', fontSize: 'var(--text-sm)', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all var(--dur-fast) ease', boxShadow: '0 4px 16px rgba(139,21,56,0.25)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wine-2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--wine-1)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  确认载入
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: 'var(--space-3) var(--space-4)',
  border: '1.5px solid var(--surface-0)', borderRadius: 'var(--radius-md)',
  background: '#fff', fontSize: 'var(--text-base)',
  color: 'var(--ink-0)', fontFamily: 'var(--font-sans)',
  outline: 'none', transition: 'border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease',
};

const labelStyle = {
  display: 'block', fontSize: 'var(--text-sm)', fontWeight: 600,
  color: 'var(--ink-2)', marginBottom: 'var(--space-2)',
};
