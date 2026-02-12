import { useState, useEffect } from 'react';
import type {
  OrderItem,
  Customer,
  OrderResponse,
  Catalog,
  ValidationErrorResponse,
} from '../types';
import './OrderForm.css';

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; data: OrderResponse }
  | { kind: 'error'; message: string };

const EMPTY_ITEM: OrderItem = { id: '', quantity: 1 };

export function OrderForm() {
  const [customer, setCustomer] = useState<Customer>({ name: '', email: '' });
  const [items, setItems] = useState<OrderItem[]>([{ ...EMPTY_ITEM }]);
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: 'idle' });
  const [catalog, setCatalog] = useState<Catalog>({});

  // Fetch item catalog on mount
  useEffect(() => {
    fetch('/orders/catalog')
      .then((res) => res.json())
      .then((data: Catalog) => setCatalog(data))
      .catch(() => {
        // Fallback catalog if server is not running
        setCatalog({
          item_1: { name: 'Wireless Mouse', price: 75000 },
          item_2: { name: 'Mechanical Keyboard', price: 250000 },
          item_3: { name: 'USB-C Hub', price: 150000 },
          item_4: { name: 'Monitor Stand', price: 180000 },
          item_5: { name: 'Webcam HD', price: 350000 },
        });
      });
  }, []);

  const formatPrice = (centavos: number): string => {
    return `₱${(centavos / 100).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleItemChange = (index: number, field: keyof OrderItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitState({ kind: 'loading' });

    try {
      const response = await fetch('/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, customer }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as ValidationErrorResponse;
        const messages = errorData.errors.map((e) => e.message).join(', ');
        setSubmitState({ kind: 'error', message: messages });
        return;
      }

      setSubmitState({ kind: 'success', data: data as OrderResponse });
    } catch {
      setSubmitState({ kind: 'error', message: 'Failed to connect to server. Is the backend running?' });
    }
  };

  const resetForm = () => {
    setCustomer({ name: '', email: '' });
    setItems([{ ...EMPTY_ITEM }]);
    setSubmitState({ kind: 'idle' });
  };

  const catalogEntries = Object.entries(catalog);

  return (
    <div className="order-form-container">
      <form className="order-form" onSubmit={handleSubmit}>
        {/* Customer Information */}
        <fieldset className="form-section">
          <legend>Customer Information</legend>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="customer-name">Name</label>
              <input
                id="customer-name"
                type="text"
                placeholder="e.g. Juan Dela Cruz"
                value={customer.name}
                onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="customer-email">Email</label>
              <input
                id="customer-email"
                type="email"
                placeholder="e.g. juan@example.com"
                value={customer.email}
                onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                required
              />
            </div>
          </div>
        </fieldset>

        {/* Order Items */}
        <fieldset className="form-section">
          <legend>Order Items</legend>
          {items.map((item, index) => (
            <div className="item-row" key={index}>
              <div className="form-group item-select">
                <label htmlFor={`item-select-${index}`}>Item</label>
                <select
                  id={`item-select-${index}`}
                  value={item.id}
                  onChange={(e) => handleItemChange(index, 'id', e.target.value)}
                  required
                >
                  <option value="">Select an item...</option>
                  {catalogEntries.map(([id, info]) => (
                    <option key={id} value={id}>
                      {info.name} — {formatPrice(info.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group item-quantity">
                <label htmlFor={`item-qty-${index}`}>Qty</label>
                <input
                  id={`item-qty-${index}`}
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, 'quantity', parseInt(e.target.value, 10) || 1)
                  }
                  required
                />
              </div>
              {items.length > 1 && (
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeItem(index)}
                  aria-label={`Remove item ${index + 1}`}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button type="button" className="btn-add-item" onClick={addItem}>
            + Add Item
          </button>
        </fieldset>

        {/* Submit */}
        <button
          type="submit"
          className="btn-submit"
          disabled={submitState.kind === 'loading'}
        >
          {submitState.kind === 'loading' ? 'Submitting...' : 'Submit Order'}
        </button>
      </form>

      {/* Result Display */}
      {submitState.kind === 'success' && (
        <div className={`result ${submitState.data.status === 'CONFIRMED' ? 'result-confirmed' : 'result-rejected'}`}>
          <h3>{submitState.data.status === 'CONFIRMED' ? '✅ Order Confirmed' : '❌ Order Rejected'}</h3>
          <p><strong>Order ID:</strong> {submitState.data.orderId}</p>
          {submitState.data.status === 'CONFIRMED' && (
            <p><strong>Total:</strong> {formatPrice(submitState.data.total)}</p>
          )}
          {submitState.data.status === 'REJECTED' && (
            <p><strong>Reason:</strong> {submitState.data.reason}</p>
          )}
          <button type="button" className="btn-reset" onClick={resetForm}>
            Place New Order
          </button>
        </div>
      )}

      {submitState.kind === 'error' && (
        <div className="result result-error">
          <h3>⚠️ Error</h3>
          <p>{submitState.message}</p>
          <button type="button" className="btn-reset" onClick={resetForm}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
