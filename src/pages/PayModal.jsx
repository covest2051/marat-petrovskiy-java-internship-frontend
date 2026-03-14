import { useState } from 'react';
import { paymentsApi } from '../api/client';
import { ErrorAlert, StatusBadge } from '../components';

export default function PayModal({ order, userId, onClose, onPaid }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const total = order.orderItems?.reduce(
    (sum, oi) => sum + (oi.item?.price ?? 0) * (oi.quantity ?? 1), 0
  ) ?? 0;

  const handlePay = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await paymentsApi.create({
        orderId: order.id,
        userId: Number(userId),
        status: 'PENDING',
        paymentAmount: parseFloat(total.toFixed(2)),
      });
      setSuccess(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-credit-card me-2" style={{ color: 'var(--brand-accent)' }} />
              Pay for Order #{order.id}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body">
            {success ? (
              <div className="text-center py-3">
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>
                  {success.status === 'CREATED'
                    ? <i className="bi bi-check-circle-fill text-success" />
                    : <i className="bi bi-x-circle-fill text-danger" />
                  }
                </div>
                <h5 style={{ fontFamily: 'Barlow Condensed', fontWeight: 700 }}>
                  Payment {success.status === 'CREATED' ? 'Successful!' : 'Failed'}
                </h5>
                <p style={{ color: 'var(--brand-muted)', fontSize: '0.88rem' }}>
                  Payment ID: <code>{success.id}</code>
                </p>
                <p>
                  Status: <StatusBadge status={success.status} type="payment" />
                </p>
              </div>
            ) : (
              <>
                {error && <ErrorAlert error={error} />}

                {/* Order summary */}
                <div className="mb-3" style={{ background: '#f8fafc', borderRadius: 8, padding: 16, border: '1px solid var(--brand-border)' }}>
                  <div className="d-flex justify-content-between mb-2">
                    <span style={{ color: 'var(--brand-muted)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 }}>Order Summary</span>
                    <StatusBadge status={order.status} />
                  </div>
                  {order.orderItems?.map((oi, i) => (
                    <div key={i} className="d-flex justify-content-between" style={{ fontSize: '0.875rem', marginBottom: 4 }}>
                      <span>{oi.item?.name ?? `Item #${oi.item?.id}`} ×{oi.quantity}</span>
                      <span>${((oi.item?.price ?? 0) * oi.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <hr style={{ borderColor: 'var(--brand-border)', margin: '10px 0' }} />
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total</span>
                    <span style={{ color: 'var(--brand-accent)', fontSize: '1.1rem', fontFamily: 'Barlow Condensed', fontWeight: 700 }}>
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--brand-muted)', marginBottom: 0 }}>
                  <i className="bi bi-info-circle me-1" />
                  By clicking "Confirm Payment", you authorise the charge of <strong>${total.toFixed(2)}</strong> for this order.
                </p>
              </>
            )}
          </div>

          <div className="modal-footer">
            {success ? (
              <button className="btn btn-brand" onClick={onPaid}>
                <i className="bi bi-arrow-left me-2" />Back to Orders
              </button>
            ) : (
              <>
                <button className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </button>
                <button className="btn btn-brand" onClick={handlePay} disabled={loading}>
                  {loading
                    ? <><span className="spinner-border spinner-border-sm me-2" />Processing…</>
                    : <><i className="bi bi-lock me-2" />Confirm Payment ${total.toFixed(2)}</>
                  }
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
