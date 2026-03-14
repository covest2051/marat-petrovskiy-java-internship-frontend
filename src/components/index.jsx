import { Navigate, useLocation, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── PrivateRoute ────────────────────────────
export function PrivateRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

// ── Sidebar ─────────────────────────────────
export function Sidebar() {
  const { user, logout } = useAuth();
  const initials = user?.login?.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>Order<span>Flow</span></h1>
        <small>Microservices Dashboard</small>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/orders" className={({ isActive }) => isActive ? 'active' : ''}>
          <i className="bi bi-box-seam" /> Orders
        </NavLink>
        <NavLink to="/payments" className={({ isActive }) => isActive ? 'active' : ''}>
          <i className="bi bi-credit-card" /> Payments
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div>
            <div className="sidebar-username">{user?.login}</div>
            <div className="sidebar-role">User #{user?.userId}</div>
          </div>
        </div>
        <button className="btn btn-sm w-100" onClick={logout}
          style={{ background: 'rgba(255,255,255,0.08)', color: '#b0bec5', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: '0.8rem' }}>
          <i className="bi bi-box-arrow-right me-2" />Sign Out
        </button>
      </div>
    </aside>
  );
}

// ── AppLayout ────────────────────────────────
export function AppLayout({ children }) {
  return (
    <>
      <Sidebar />
      <main className="main-content">{children}</main>
    </>
  );
}

// ── Status badge helper ──────────────────────
const ORDER_COLORS = {
  CREATED: ['#1a5276', '#d6eaf8'],
  PROCESSING: ['#7d3c98', '#f4ecf7'],
  PROCEED: ['#1e8449', '#d5f5e3'],
  PAYED: ['#146a5c', '#d1f2eb'],
  DELIVERING: ['#b7950b', '#fef9e7'],
  DELIVERED: ['#27ae60', '#eafaf1'],
  COMPLETE: ['#117a65', '#d0ece7'],
  RETURNED: ['#c0392b', '#fdedec'],
  DECLINED: ['#7f8c8d', '#f2f3f4'],
};

const PAYMENT_COLORS = {
  CREATED: ['#1a5276', '#d6eaf8'],
  AUTHORISED: ['#1e8449', '#d5f5e3'],
  PROCESSING: ['#7d3c98', '#f4ecf7'],
  COMPLETE: ['#117a65', '#d0ece7'],
  DECLINED: ['#7f8c8d', '#f2f3f4'],
  ERROR: ['#c0392b', '#fdedec'],
  CANCELLED: ['#7f8c8d', '#f2f3f4'],
  EXPIRED: ['#935116', '#fdebd0'],
};

export function StatusBadge({ status, type = 'order' }) {
  const map = type === 'payment' ? PAYMENT_COLORS : ORDER_COLORS;
  const [color, bg] = map[status] ?? ['#555', '#eee'];
  return (
    <span className="badge-status" style={{ color, background: bg }}>
      {status}
    </span>
  );
}

// ── Alert helper ──────────────────────────────
export function ErrorAlert({ error }) {
  if (!error) return null;
  const msg = error?.response?.data?.error
    || error?.response?.data?.message
    || error?.message
    || 'An unexpected error occurred';
  return <div className="alert alert-danger"><i className="bi bi-exclamation-triangle me-2" />{msg}</div>;
}

// ── Loading spinner ───────────────────────────
export function Spinner() {
  return (
    <div className="loading-spinner">
      <div className="spinner-border" role="status" style={{ color: 'var(--brand-accent)' }}>
        <span className="visually-hidden">Loading…</span>
      </div>
    </div>
  );
}
