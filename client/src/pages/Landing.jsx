import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function hasCustomSchedule() {
  try {
    const raw = localStorage.getItem('schedules');
    if (!raw) return false;
    const s = JSON.parse(raw);
    return Array.isArray(s) && s.some(sch => (sch.items || []).length > 0);
  } catch { return false; }
}

function Landing() {
  const navigate = useNavigate();
  const [name, setName] = useState(() => localStorage.getItem('userName') || '');

  const handleStart = () => {
    if (name.trim()) localStorage.setItem('userName', name.trim());
    if (hasCustomSchedule()) {
      navigate('/dashboard');
    } else {
      navigate('/setup');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--surface-0)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-8)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative background shapes */}
      <div style={{
        position: 'absolute', top: '-10%', right: '-8%',
        width: '45vw', height: '45vw',
        borderRadius: '50%', background: 'var(--wine-muted)',
        opacity: 0.15, filter: 'blur(80px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-15%', left: '-10%',
        width: '55vw', height: '55vw',
        borderRadius: '50%', background: 'var(--gold-light)',
        opacity: 0.18, filter: 'blur(100px)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <div style={{
        textAlign: 'center',
        animation: 'fadeInUp var(--dur-slow) var(--ease-out) both',
        zIndex: 1,
      }}>
        <p style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'var(--text-sm)',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: 'var(--wine-1)',
          marginBottom: 'var(--space-4)',
        }}>TimeConfer</p>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(var(--text-3xl), 8vw, var(--text-4xl))',
          fontWeight: 700,
          color: 'var(--ink-0)',
          marginBottom: 'var(--space-3)',
          lineHeight: 1.1,
        }}>
          规划你的<br/>每一天
        </h1>
        <p className="landing-subtitle" style={{
          fontSize: 'var(--text-lg)',
          color: 'var(--ink-2)',
          margin: '0 auto var(--space-8)',
          lineHeight: 'var(--leading-relaxed)',
          whiteSpace: 'nowrap',
        }}>
          自定义日程类型、添加任务、追踪进度——把每天的时间安排得明明白白。
        </p>
      </div>

      {/* Gallery Preview Card — generic, not Awcy-specific */}
      <div className="landing-preview" style={{
        width: 'min(760px, 94vw)',
        background: 'var(--card-bg)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--card-shadow)',
        padding: 'clamp(var(--space-5), 4vw, var(--space-8))',
        marginBottom: 'var(--space-10)',
        animation: 'slideUp var(--dur-slow) var(--ease-out) 0.15s both',
        zIndex: 1,
      }}>
        {/* Bento grid preview */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--wine-1), var(--wine-3))',
            borderRadius: 'var(--radius-lg)',
            height: '120px',
            display: 'flex', alignItems: 'flex-end', padding: 'var(--space-4)',
            color: '#fff', fontSize: 'var(--text-sm)', fontWeight: 500,
          }}>深度工作 · 上午</div>
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <div style={{
              background: 'var(--surface-2)', borderRadius: 'var(--radius-md)',
              height: '52px', display: 'flex', alignItems: 'center', padding: '0 var(--space-4)',
              color: 'var(--ink-1)', fontSize: 'var(--text-sm)',
            }}>健身运动</div>
            <div style={{
              background: 'var(--gold-light)', borderRadius: 'var(--radius-md)',
              height: '52px', display: 'flex', alignItems: 'center', padding: '0 var(--space-4)',
              color: 'var(--ink-0)', fontSize: 'var(--text-sm)',
            }}>技能学习</div>
          </div>
          <div style={{
            background: 'var(--wine-ghost)', borderRadius: 'var(--radius-md)',
            height: '52px', display: 'flex', alignItems: 'center', padding: '0 var(--space-4)',
            color: 'var(--wine-1)', fontSize: 'var(--text-sm)', fontWeight: 500,
          }}>午后任务</div>
          <div style={{
            background: 'var(--surface-2)', borderRadius: 'var(--radius-md)',
            height: '52px', display: 'flex', alignItems: 'center', padding: '0 var(--space-4)',
            color: 'var(--ink-2)', fontSize: 'var(--text-sm)',
          }}>晚间阅读</div>
        </div>

        {/* Progress preview */}
        <div style={{
          height: '6px', borderRadius: 'var(--radius-full)',
          background: 'var(--surface-0)', overflow: 'hidden',
        }}>
          <div style={{
            width: '0%', height: '100%',
            background: 'linear-gradient(90deg, var(--wine-1), var(--wine-3))',
            borderRadius: 'var(--radius-full)',
          }} />
        </div>
        <p style={{
          fontSize: 'var(--text-xs)',
          color: 'var(--ink-3)',
          marginTop: 'var(--space-2)',
          textAlign: 'center',
        }}>由你定义，从零开始</p>
      </div>

      {/* Name input + Start button */}
      <div style={{
        textAlign: 'center',
        animation: 'fadeInUp var(--dur-slow) var(--ease-out) 0.35s both',
        zIndex: 1,
      }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="你的名字"
          onKeyDown={(e) => e.key === 'Enter' && handleStart()}
          style={{
            display: 'block',
            width: 'min(280px, 80vw)',
            padding: 'var(--space-3) var(--space-6)',
            margin: '0 auto var(--space-6)',
            border: '1.5px solid var(--wine-muted)',
            borderRadius: 'var(--radius-full)',
            background: 'var(--surface-3)',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-base)',
            color: 'var(--ink-0)',
            textAlign: 'center',
            outline: 'none',
            transition: 'border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--wine-1)';
            e.currentTarget.style.boxShadow = 'var(--focus-ring)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--wine-muted)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
        <button
          onClick={handleStart}
          style={{
            padding: 'var(--space-4) var(--space-12)',
            background: 'var(--accent-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-lg)',
            fontWeight: 600,
            fontFamily: 'var(--font-sans)',
            cursor: 'pointer',
            minHeight: 52,
            minWidth: 180,
            transition: 'background var(--dur-fast) ease, transform var(--dur-fast) var(--ease-bounce), box-shadow var(--dur-fast) ease',
            boxShadow: '0 8px 28px rgba(139,21,56,0.25)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--accent-primary-hover)';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 36px rgba(139,21,56,0.32)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--accent-primary)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 28px rgba(139,21,56,0.25)';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.background = 'var(--accent-primary-active)';
            e.currentTarget.style.transform = 'translateY(0) scale(0.97)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.background = 'var(--accent-primary-hover)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
        >
          {hasCustomSchedule() ? '进入看板' : '开始配置'}
        </button>
      </div>
    </div>
  );
}

export default Landing;
