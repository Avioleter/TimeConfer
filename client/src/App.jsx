import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Component } from 'react';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 48, fontFamily: 'system-ui', textAlign: 'center' }}>
          <h2 style={{ color: '#8B1538' }}>加载出错</h2>
          <pre style={{ marginTop: 16, color: '#5C3D2E', whiteSpace: 'pre-wrap', textAlign: 'left' }}>
            {this.state.error.message}
          </pre>
          <button
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            style={{ marginTop: 24, padding: '12px 32px', background: '#8B1538', color: '#fff', border: 'none', borderRadius: 999, fontSize: 14, cursor: 'pointer' }}
          >
            清除数据并刷新
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/setup" element={<Setup />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
