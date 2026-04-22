import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Icon from '../components/Icon';

const Login = ({ addToast }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      addToast?.(`Welcome back, ${res.data.user.name}!`, 'success');
      navigate(res.data.user.isAdmin ? '/admin' : '/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Try again.';
      setError(msg);
      addToast?.(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputFocus = e => e.target.style.borderColor = '#1e3a5f';
  const inputBlur = e => e.target.style.borderColor = '#e2e8f0';

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', padding: 24
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ background: 'white', borderRadius: 24, padding: 40, boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 64, height: 64, background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
              borderRadius: 16, display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto 16px'
            }}>
              <Icon name="book" size={32} color="white" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e293b' }}>Welcome Back</h1>
            <p style={{ color: '#64748b', fontSize: 14 }}>Sign in to your BookBridge account</p>
          </div>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
              padding: '12px 16px', marginBottom: 20, color: '#dc2626', fontSize: 14,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Icon name="alertCircle" size={16} color="#dc2626" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                  <Icon name="mail" size={16} color="#94a3b8" />
                </span>
                <input
                  id="login-email" type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com" required
                  style={{
                    width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #e2e8f0',
                    borderRadius: 10, fontSize: 15, outline: 'none', fontFamily: 'Inter, sans-serif'
                  }}
                  onFocus={inputFocus} onBlur={inputBlur}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                  <Icon name="Eyes" size={16} color="#94a3b8" />
                </span>
                <input
                  id="login-password" type="password" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Your password" required
                  style={{
                    width: '100%', padding: '12px 14px 12px 38px', border: '2px solid #e2e8f0',
                    borderRadius: 10, fontSize: 15, outline: 'none', fontFamily: 'Inter, sans-serif'
                  }}
                  onFocus={inputFocus} onBlur={inputBlur}
                />
              </div>
            </div>

            <button
              id="login-submit" type="submit" disabled={loading}
              style={{
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #1e3a5f, #2d5282)',
                color: 'white', border: 'none', padding: '14px', borderRadius: 10,
                fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: 4, fontFamily: 'Inter, sans-serif',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Signing in...
                </>
              ) : (
                <>
                  <Icon name="arrowRight" size={16} color="white" /> Sign In
                </>
              )}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#64748b' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#1e3a5f', fontWeight: 700, textDecoration: 'none' }}>
              Register free
            </Link>
          </div>

          <div style={{
            marginTop: 20, padding: 12, background: '#f8fafc', borderRadius: 10,
            border: '1px solid #e2e8f0', fontSize: 12, color: '#64748b', lineHeight: 1.8
          }}>
            <strong>Demo credentials:</strong><br />
            arjun@example.com / password123<br />
            admin@bookbridge.com / Admin@123 (admin)
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
