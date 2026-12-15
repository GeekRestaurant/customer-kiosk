import { useState } from 'react';
import { createPortal } from 'react-dom';

// These numbers are only for the on-screen estimate.
// The backend works out the real amounts and the cashier confirms them.
const VAT_RATE = 0.12;
const PRICES_INCLUDE_VAT = true;

const PAYMENT_METHODS = [
  { id: 'CASH', title: 'Cash', note: 'Pay at the cashier counter.' },
  { id: 'QRPH', title: 'QR Ph', note: 'Scan the QR code, then show the screen to the cashier.' },
  { id: 'CARD', title: 'Card', note: 'Credit or debit card, paid at the cashier terminal.' },
];

const DISCOUNTS = [
  { id: 'NONE', title: 'No discount', note: '' },
  { id: 'SENIOR', title: 'Senior citizen', note: '20% off, VAT removed. Show your senior citizen ID at the cashier.' },
  { id: 'PWD', title: 'Person with disability', note: '20% off, VAT removed. Show your PWD ID at the cashier.' },
];

const peso = value => `₱${Number(value).toFixed(2)}`;

function estimateDiscount(subtotal, type) {
  if (type === 'SENIOR' || type === 'PWD') {
    const base = PRICES_INCLUDE_VAT ? subtotal / (1 + VAT_RATE) : subtotal;
    return Math.round((subtotal - base * 0.8) * 100) / 100;
  }
  return 0;
}

export default function CheckoutDialog({ cart, submitting, error, onCancel, onConfirm }) {
  const [method, setMethod] = useState('CASH');
  const [discount, setDiscount] = useState('NONE');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const saving = estimateDiscount(subtotal, discount);
  const total = Math.round((subtotal - saving) * 100) / 100;
  const chosenMethod = PAYMENT_METHODS.find(m => m.id === method);
  const chosenDiscount = DISCOUNTS.find(d => d.id === discount);

  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.75)", padding: "1rem" }} role="dialog" aria-modal="true" aria-label="Choose how to pay">
      <div className="confirm-card pay-card">
        <p className="eyebrow">ALMOST DONE</p>
        <h2>How would you like to pay?</h2>

        <div className="pay-options" role="radiogroup" aria-label="Payment method">
          {PAYMENT_METHODS.map(m => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={method === m.id}
              className={`pay-option${method === m.id ? ' selected' : ''}`}
              onClick={() => setMethod(m.id)}
              disabled={submitting}
            >
              {m.title}
            </button>
          ))}
        </div>
        <p className="pay-note">{chosenMethod.note}</p>

        <h3 className="pay-heading">Discount</h3>
        <div className="pay-options pay-options-wrap" role="radiogroup" aria-label="Discount">
          {DISCOUNTS.map(d => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={discount === d.id}
              className={`pay-option${discount === d.id ? ' selected' : ''}`}
              onClick={() => setDiscount(d.id)}
              disabled={submitting}
            >
              {d.title}
            </button>
          ))}
        </div>
        {chosenDiscount.note && <p className="pay-note">{chosenDiscount.note}</p>}

        <div className="pay-summary">
          <p>
            <span>Subtotal</span>
            <span>{peso(subtotal)}</span>
          </p>
          {saving > 0 && (
            <p>
              <span>Discount (estimate)</span>
              <span>-{peso(saving)}</span>
            </p>
          )}
          <p className="pay-total">
            <span>{saving > 0 ? 'Estimated total' : 'Total'}</span>
            <span>{peso(total)}</span>
          </p>
        </div>
        {saving > 0 && (
          <p className="pay-note">
            The discount is confirmed by the cashier after checking your ID. If it cannot be confirmed, the full
            price applies.
          </p>
        )}

        {error && (
          <p className="order-error" role="alert">
            {error}
          </p>
        )}

        <div className="pay-actions">
          <button type="button" className="pay-back" onClick={onCancel} disabled={submitting}>
            Back to cart
          </button>
          <button
            type="button"
            className="checkout"
            disabled={submitting}
            onClick={() => onConfirm({ payment_method: method, discount_type: discount })}
          >
            {submitting ? 'Placing your order...' : 'Confirm my order'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Shown inside the order confirmation card, under "Your order number".
export function ConfirmationDetails({ order }) {
  const method = order.payment_method || 'CASH';
  const discount = order.discount;
  const subtotal = order.subtotal === undefined ? order.total : order.subtotal;
  return (
    <>
      {discount && (
        <>
          <p>Subtotal: {peso(subtotal)}</p>
          <p>
            {discount.label} discount: -{peso(discount.amount)}
          </p>
        </>
      )}
      <p>
        {discount ? 'Total after discount' : 'Total'}: {peso(order.total)}
      </p>
      <p>Payment: {PAYMENT_METHODS.find(m => m.id === method)?.title || method}</p>
      {discount && (
        <p className="pay-note">
          Please show your ID at the cashier. If it cannot be confirmed, the full price of {peso(subtotal)} applies.
        </p>
      )}
      {method === 'QRPH' && (
        <div className="pay-qr-box">
          <img
            className="pay-qr"
            src="/qrph.png"
            alt="QR Ph code"
            onError={event => {
              event.currentTarget.style.display = 'none';
            }}
          />
          <p className="pay-note">Scan to pay {peso(order.total)}, then show this screen to the cashier.</p>
        </div>
      )}
      {method === 'CARD' && <p className="pay-note">Pay with your card at the cashier terminal.</p>}
    </>
  );
}
