import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { ordersApi, paymentsApi } from '../api/client';
import { AppLayout, StatusBadge, ErrorAlert, Spinner } from '../components';
import OrderFormModal from './OrderFormModal';
import PayModal from './PayModal';

const ORDER_STATUSES = ['CREATED', 'PROCESSING', 'PROCEED', 'PAYED', 'DELIVERING', 'DELIVERED', 'COMPLETE', 'RETURNED', 'DECLINED'];
const EDITABLE_STATUSES = ['CREATED', 'PROCESSING', 'PROCEED'];

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [payOrder, setPayOrder] = useState(null);

  // Delete confirm
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersApi.getByUser(user.userId);
      setOrders(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user.userId]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await ordersApi.delete(deleteId);
      setDeleteId(null);
      load();
    } catch (err) {
      setDeleteError(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const canEdit = (order) => EDITABLE_STATUSES.includes(order.status);
  const canPay = (order) => order.status === 'CREATED' || order.status === 'PROCESSING';

  return (
    <AppLayout>
      <div className="page-header d-flex align-items-start justify-content-between">
        <div>
          <h2><i className="bi bi-box-seam me-2" style={{ color: 'var(--brand-accent)' }} />My Orders</h2>
          <p>View and manage your orders</p>
        </div>
        <button className="btn btn-brand" onClick={() => { setEditingOrder(null); setShowForm(true); }}>
          <i className="bi bi-plus-lg me-2" />New Order
        </button>
      </div>

      {error && <ErrorAlert error={error} />}

      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span><i className="bi bi-list-ul me-2" />{orders.length} Orders</span>
          <button className="btn btn-sm btn-outline-secondary" onClick={load} disabled={loading}>
            <i className="bi bi-arrow-clockwise" />
          </button>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <Spinner />
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-inbox" />
              <p>No orders yet. Create your first order!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Status</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const total = order.orderItems?.reduce((sum, oi) =>
                      sum + (oi.item?.price ?? 0) * (oi.quantity ?? 1), 0) ?? 0;
                    return (
                      <tr key={order.id}>
                        <td><span style={{ fontWeight: 700, color: 'var(--brand-dark)' }}>#{order.id}</span></td>
                        <td><StatusBadge status={order.status} /></td>
                        <td>
                          {order.orderItems?.length > 0 ? (
                            <span style={{ fontSize: '0.82rem', color: 'var(--brand-muted)' }}>
                              {order.orderItems.map((oi, i) => (
                                <span key={i}>
                                  {oi.item?.name ?? `Item #${oi.item?.id}`} ×{oi.quantity}
                                  {i < order.orderItems.length - 1 ? ', ' : ''}
                                </span>
                              ))}
                            </span>
                          ) : <span style={{ color: 'var(--brand-muted)', fontSize: '0.82rem' }}>—</span>}
                        </td>
                        <td>
                          <strong>${total.toFixed(2)}</strong>
                        </td>
                        <td style={{ color: 'var(--brand-muted)', fontSize: '0.82rem' }}>
                          {order.creationDate
                            ? new Date(order.creationDate).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            {canPay(order) && (
                              <button
                                className="btn btn-sm btn-brand"
                                title="Pay"
                                onClick={() => setPayOrder(order)}
                              >
                                <i className="bi bi-credit-card me-1" />Pay
                              </button>
                            )}
                            {canEdit(order) && (
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                title="Edit"
                                onClick={() => { setEditingOrder(order); setShowForm(true); }}
                              >
                                <i className="bi bi-pencil" />
                              </button>
                            )}
                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Delete"
                              onClick={() => { setDeleteId(order.id); setDeleteError(null); }}
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Create / Edit Modal ── */}
      {showForm && (
        <OrderFormModal
          order={editingOrder}
          userId={user.userId}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}

      {/* ── Pay Modal ── */}
      {payOrder && (
        <PayModal
          order={payOrder}
          userId={user.userId}
          onClose={() => setPayOrder(null)}
          onPaid={() => { setPayOrder(null); load(); }}
        />
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteId && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle me-2" />Delete Order
                </h5>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete order <strong>#{deleteId}</strong>? This cannot be undone.</p>
                {deleteError && <ErrorAlert error={deleteError} />}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setDeleteId(null)} disabled={deleteLoading}>
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={handleDelete} disabled={deleteLoading}>
                  {deleteLoading
                    ? <><span className="spinner-border spinner-border-sm me-2" />Deleting…</>
                    : <><i className="bi bi-trash me-2" />Delete</>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
