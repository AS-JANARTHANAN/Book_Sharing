import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Icon from '../components/Icon';

const Register = ({ addToast }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: '', city: '', pincode: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { confirmPassword, ...submitData } = form;
      const res = await api.post('/auth/register', submitData);
      login(res.data.token, res.data.user);
      addToast?.(`Welcome to BookBridge, ${res.data.user.name}!`, 'success');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px', border: '2px solid #e2e8f0',
    borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif',
    transition: 'border-color 0.2s'
  };
  const labelStyle = { fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 };
  const inputFocus = e => e.target.style.borderColor = '#1e3a5f';
  const inputBlur = e => e.target.style.borderColor = '#e2e8f0';

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', padding: '40px 24px'
    }}>
      <div style={{ width: '100%', maxWidth: 500 }}>
        <div style={{ background: 'white', borderRadius: 24, padding: 40, boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 64, height: 64, background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
              borderRadius: 16, display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '0 auto 14px'
            }}>
              <Icon name="book" size={32} color="white" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e293b' }}>Join BookBridge</h1>
            <p style={{ color: '#64748b', fontSize: 14 }}>Create your free account today</p>
          </div>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
              padding: '10px 14px', marginBottom: 18, color: '#dc2626', fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <Icon name="alertCircle" size={15} color="#dc2626" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input id="reg-name" name="name" required value={form.name} onChange={handleChange}
                  placeholder="John Doe" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
              <div>
                <label style={labelStyle}>Phone</label>
                <input id="reg-phone" name="phone" value={form.phone} onChange={handleChange}
                  placeholder="9876543210" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Email Address *</label>
              <input id="reg-email" name="email" type="email" required value={form.email}
                onChange={handleChange} placeholder="you@example.com" style={inputStyle}
                onFocus={inputFocus} onBlur={inputBlur} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={labelStyle}>City</label>
                <input id="reg-city" name="city" value={form.city} onChange={handleChange}
                  placeholder="Mumbai" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
              <div>
                <label style={labelStyle}>Pincode</label>
                <input id="reg-pincode" name="pincode" value={form.pincode} onChange={handleChange}
                  placeholder="400001" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Password *</label>
              <input id="reg-password" name="password" type="password" required value={form.password}
                onChange={handleChange} placeholder="Minimum 6 characters" style={inputStyle}
                onFocus={inputFocus} onBlur={inputBlur} />
            </div>
            <div>
              <label style={labelStyle}>Confirm Password *</label>
              <input id="reg-confirm-password" name="confirmPassword" type="password" required
                value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password"
                style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
            </div>

            <button id="reg-submit" type="submit" disabled={loading} style={{
              background: loading ? '#94a3b8' : 'linear-gradient(135deg, #1e3a5f, #2d5282)',
              color: 'white', border: 'none', padding: '14px', borderRadius: 10,
              fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter, sans-serif', marginTop: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
              {loading ? (
                <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</>
              ) : (
                <><Icon name="check" size={16} color="white" /> Create Account</>
              )}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#64748b' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#1e3a5f', fontWeight: 700, textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
