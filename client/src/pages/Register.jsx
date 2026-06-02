import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { token } = await register(form);
      localStorage.setItem('token', token);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <div className="logo-mark">S</div>
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.01em', color: 'var(--heading)' }}>SplitEase</span>
        </div>
        <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--heading)' }}>Create account</h1>
        <p style={{ margin: '0 0 24px', color: 'var(--muted)', fontSize: 14 }}>Start splitting expenses with friends</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[['name', 'text', 'Full Name', 'Your name'], ['email', 'email', 'Email', 'you@example.com'], ['password', 'password', 'Password', '6+ characters']].map(([field, type, label, placeholder]) => (
            <div key={field}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>{label}</label>
              <input
                type={type} required value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                placeholder={placeholder}
                className="field-input"
              />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn btn-indigo" style={{ justifyContent: 'center', marginTop: 4 }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--muted)' }}>
          Have an account?{' '}
          <Link to="/login" style={{ color: 'var(--indigo)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
