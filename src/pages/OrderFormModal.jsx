import { useState, useEffect } from 'react';
import { ordersApi } from '../api/client';
import { ErrorAlert } from '../components';

const ORDER_STATUSES = ['CREATED', 'PROCESSING', 'PROCEED'];

const emptyItem = () => ({ id: '', name: '', price: '', quantity: 1 });

export default function OrderFormModal({ order, userId, onClose, onSaved }) {
  const isEdit = !!order;

  const [status, setStatus] = useState(order?.status ?? 'CREATED');
  const [items, setItems] = useState(() => {
    if (order?.orderItems?.length) {
      return order.orderItems.map((oi) => ({
        id: oi.item?.id ?? '',
        name: oi.item?.name ?? '',
        price: oi.item?.price ?? '',
        quantity: oi.quantity ?? 1,
      }));
    }
    return [emptyItem()];
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addItem = () => setItems([...items, emptyItem()]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) =>
    setItems(items.map((it, idx) => idx === i ? { ...it, [field]: value } : it));

  const buildPayload = () => ({
    userId: Number(userId),
    status,
    orderItems: items.map((it) => ({
      id: it.id ? Number(it.id) : null,
      item: {
        id: it.id ? Number(it.id) : null,
        name: it.name,
        price: parseFloat(it.price) || 0,
      },
      quantity: Number(it.quantity) || 1,
    })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    // Validate items
    for (const it of items) {
      if (!it.name.trim()) { setError({ message: 'All items must have a name.' }); return; }
      if (!it.price || isNaN(parseFloat(it.price))) { setError({ message: 'All items must have a valid price.' }); return; }
    }
    setLoading(true);
    try {
      if (isEdit) {
        await ordersApi.update(order.id, buildPayload());
      } else {
        await ordersApi.create(buildPayload());
      }
      onSaved();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const total = items.reduce((s, it) => s + (parseFloat(it.price) || 0) * (parseInt(it.quantity) || 1), 0);

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`} style={{ color: 'var(--brand-accent)' }} />
              {isEdit ? `Edit Order #${order.id}` : 'Create New Order'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && <ErrorAlert error={error} />}

              {isEdit && (
                <div className="mb-4">
                  <label className="form-label">Order Status</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}

              <div className="d-flex justify-content-between align-items-center mb-3">
                <label className="form-label mb-0">
                  <i className="bi bi-cart me-2" />Order Items
                </label>
                <button type="button" className="btn btn-sm btn-outline-brand" onClick={addItem}>
                  <i className="bi bi-plus me-1" />Add Item
                </button>
              </div>

              {items.map((it, i) => (
                <div className="order-item-row" key={i}>
                  <div className="row g-2 align-items-end">
                    <div className="col-md-4">
                      <label className="form-label">Item Name *</label>
                      <input
                        className="form-control"
                        placeholder="e.g. Widget Pro"
                        value={it.name}
                        onChange={(e) => updateItem(i, 'name', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Unit Price ($) *</label>
                      <input
                        className="form-control"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                        value={it.price}
                        onChange={(e) => updateItem(i, 'price', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Qty *</label>
                      <input
                        className="form-control"
                        type="number"
                        min="1"
                        value={it.quantity}
                        onChange={(e) => updateItem(i, 'quantity', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-2">
                      <label className="form-label">Subtotal</label>
                      <div className="form-control" style={{ background: '#f0f4f8', fontWeight: 700, color: 'var(--brand-dark)' }}>
                        ${((parseFloat(it.price) || 0) * (parseInt(it.quantity) || 1)).toFixed(2)}
                      </div>
                    </div>
                    <div className="col-md-1 d-flex align-items-end">
                      {items.length > 1 && (
                        <button type="button" className="btn btn-sm btn-outline-danger w-100" onClick={() => removeItem(i)}>
                          <i className="bi bi-x" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <div className="text-end mt-3">
                <span className="fw-bold" style={{ fontSize: '1rem', color: 'var(--brand-dark)' }}>
                  Order Total: <span style={{ color: 'var(--brand-accent)' }}>${total.toFixed(2)}</span>
                </span>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-brand" disabled={loading}>
                {loading
                  ? <><span className="spinner-border spinner-border-sm me-2" />{isEdit ? 'Saving…' : 'Creating…'}</>
                  : <><i className={`bi ${isEdit ? 'bi-check-lg' : 'bi-plus-lg'} me-2`} />{isEdit ? 'Save Changes' : 'Create Order'}</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
