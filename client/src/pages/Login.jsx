import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f3' },
  card: { background: '#fff', borderRadius: 12, padding: '2rem', width: 360, border: '0.5px solid #e0ddd3' },
  title: { fontSize: 20, fontWeight: 500, marginBottom: 4, textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#888780', marginBottom: 24, textAlign: 'center' },
  input: { width: '100%', padding: '10px 12px', border: '0.5px solid #d3d1c7', borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box', outline: 'none' },
  btn: { width: '100%', padding: '10px', background: '#378add', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  link: { display: 'block', textAlign: 'center', marginTop: 16, fontSize: 13, color: '#888780', textDecoration: 'none' },
  error: { background: '#fcebeb', color: '#a32d2d', padding: '8px 12px', borderRadius: 8, fontSize: 13, marginBottom: 12 },
};

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try { await login(username, password); } catch (err) { setError(err.message); }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>日程看板</h1>
        <p style={styles.subtitle}>登录你的个人日程规划</p>
        {error && <div style={styles.error}>{error}</div>}
        <input style={styles.input} placeholder="用户名" value={username} onChange={e => setUsername(e.target.value)} />
        <input style={styles.input} type="password" placeholder="密码" value={password} onChange={e => setPassword(e.target.value)} />
        <button style={styles.btn} type="submit" disabled={loading}>{loading ? '登录中...' : '登录'}</button>
        <Link to="/register" style={styles.link}>没有账号？注册</Link>
      </form>
    </div>
  );
}
