import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    login: '', password: '', name: '', surname: '', birthDate: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        login: form.login,
        password: form.password,
        name: form.name,
        surname: form.surname,
        birthDate: form.birthDate || null,
      });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">Order<span>Flow</span></div>
        <p className="auth-subtitle">Create a new account</p>

        {error && (
          <div className="alert alert-danger mb-3">
            <i className="bi bi-exclamation-triangle me-2" />{error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label">First Name</label>
              <input className="form-control" placeholder="John" value={form.name} onChange={set('name')} required />
            </div>
            <div className="col-6">
              <label className="form-label">Last Name</label>
              <input className="form-control" placeholder="Doe" value={form.surname} onChange={set('surname')} required />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Login / Email</label>
            <input
              className="form-control"
              type="email"
              placeholder="john@example.com"
              value={form.login}
              onChange={set('login')}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              className="form-control"
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={set('password')}
              required
              minLength={6}
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Date of Birth <span style={{ color: 'var(--brand-muted)', fontWeight: 400 }}>(optional)</span></label>
            <input
              className="form-control"
              type="date"
              value={form.birthDate}
              onChange={set('birthDate')}
            />
          </div>

          <button type="submit" className="btn btn-brand w-100" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2" />Creating account…</>
              : <><i className="bi bi-person-plus me-2" />Create Account</>
            }
          </button>
        </form>

        <p className="text-center mt-4 mb-0" style={{ fontSize: '0.85rem', color: 'var(--brand-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--brand-accent)', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
