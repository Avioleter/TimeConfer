import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f3' },
  card: { background: '#fff', borderRadius: 12, padding: '2rem', width: 360, border: '0.5px solid #e0ddd3' },
  title: { fontSize: 20, fontWeight: 500, marginBottom: 4, textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#888780', marginBottom: 24, textAlign: 'center' },
  input: { width: '100%', padding: '10px 12px', border: '0.5px solid #d3d1c7', borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box', outline: 'none' },
  btn: { width: '100%', padding: '10px', background: '#378add', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  link: { display: 'block', textAlign: 'center', marginTop: 16, fontSize: 13, color: '#888780', textDecoration: 'none' },
  error: { background: '#fcebeb', color: '#a32d2d', padding: '8px 12px', borderRadius: 8, fontSize: 13, marginBottom: 12 },
};

export default function Register() {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try { await register(username, password); } catch (err) { setError(err.message); }
    setLoading(false);
  };

  return (
    <div style={s.container}>
      <form onSubmit={handleSubmit} style={s.card}>
        <h1 style={s.title}>创建账号</h1>
        <p style={s.subtitle}>注册后自动生成默认日程模板</p>
        {error && <div style={s.error}>{error}</div>}
        <input style={s.input} placeholder="用户名 (2-20字符)" value={username} onChange={e => setUsername(e.target.value)} />
        <input style={s.input} type="password" placeholder="密码 (至少4字符)" value={password} onChange={e => setPassword(e.target.value)} />
        <button style={s.btn} type="submit" disabled={loading}>{loading ? '注册中...' : '注册并开始'}</button>
        <Link to="/login" style={s.link}>已有账号？登录</Link>
      </form>
    </div>
  );
}
