import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { paymentsApi } from '../api/client';
import { AppLayout, StatusBadge, ErrorAlert, Spinner } from '../components';

export default function Payments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await paymentsApi.getByUser(user.userId);
      setPayments(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user.userId]);

  useEffect(() => { load(); }, [load]);

  const totalPaid = payments
    .filter((p) => p.status === 'CREATED' || p.status === 'COMPLETE' || p.status === 'AUTHORISED')
    .reduce((s, p) => s + (p.paymentAmount ?? 0), 0);

  return (
    <AppLayout>
      <div className="page-header">
        <h2><i className="bi bi-credit-card me-2" style={{ color: 'var(--brand-accent)' }} />My Payments</h2>
        <p>All payment transactions for your orders</p>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dff0fd', color: '#1a5276' }}>
              <i className="bi bi-receipt" />
            </div>
            <div className="stat-value">{payments.length}</div>
            <div className="stat-label">Total Payments</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#d5f5e3', color: '#1e8449' }}>
              <i className="bi bi-check-circle" />
            </div>
            <div className="stat-value">{payments.filter((p) => p.status === 'CREATED' || p.status === 'COMPLETE').length}</div>
            <div className="stat-label">Successful</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef9e7', color: '#b7950b' }}>
              <i className="bi bi-cash-stack" />
            </div>
            <div className="stat-value">${totalPaid.toFixed(2)}</div>
            <div className="stat-label">Total Spent</div>
          </div>
        </div>
      </div>

      {error && <ErrorAlert error={error} />}

      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span><i className="bi bi-list-ul me-2" />{payments.length} Transactions</span>
          <button className="btn btn-sm btn-outline-secondary" onClick={load} disabled={loading}>
            <i className="bi bi-arrow-clockwise" />
          </button>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <Spinner />
          ) : payments.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-credit-card" />
              <p>No payments yet. Pay for an order to see transactions here.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Order #</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <code style={{ fontSize: '0.78rem', color: 'var(--brand-muted)' }}>
                          {p.id?.slice(0, 16)}…
                        </code>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700 }}>#{p.orderId}</span>
                      </td>
                      <td><StatusBadge status={p.status} type="payment" /></td>
                      <td>
                        <strong style={{ color: p.status === 'ERROR' || p.status === 'DECLINED' ? '#c0392b' : 'var(--brand-dark)' }}>
                          ${p.paymentAmount?.toFixed(2) ?? '0.00'}
                        </strong>
                      </td>
                      <td style={{ color: 'var(--brand-muted)', fontSize: '0.82rem' }}>
                        {p.timestamp
                          ? new Date(p.timestamp).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
