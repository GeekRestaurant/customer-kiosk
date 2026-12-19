import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import CheckoutDialog, { ConfirmationDetails } from './CheckoutDialog';
import './App.css';

// Use the address the page was opened from, so other laptops reach the server too.
const HOST = window.location.hostname;
const API_URL = `http://${HOST}:8000/api/v1/menu`;
const ERP_URL = `http://${HOST}:8080`;
const ORDERS_URL = `http://${HOST}:8000/api/v1/orders`;

const categoryNames = ['All', 'Pizzas', 'Drinks', 'Sides', 'Desserts'];

// What customers see on the category buttons (the ERPNext names stay the same)
const categoryLabels = {
  All: 'All',
  Pizzas: 'Mains',
  Drinks: 'Drinks',
  Sides: 'Starters',
  Desserts: 'Sweet Endings',
};

const foodEmojis = {
  Pizzas: '🍽️',
  Drinks: '🥤',
  Sides: '🍟',
  Desserts: '🍨',
};

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState('All');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchMenu() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`Menu request failed (${response.status})`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
          throw new Error('The menu response has an unexpected format.');
        }

        if (!cancelled) {
          setMenuItems(
            result.data.map(item => ({
              ...item,
              price: Number(item.price),
              emoji: foodEmojis[item.category] || '🍽️',
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            'Our kitchen needs a moment. Please try again shortly.'
          );
        }
        console.error('Menu loading error:', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMenu();

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = [
    'All',
    ...categoryNames.filter(name =>
      menuItems.some(item => item.category === name)
    ),
  ];

  const filteredItems =
    category === 'All'
      ? menuItems
      : menuItems.filter(item => item.category === category);

  const addToCart = item => {
    setCart(current => {
      const existing = current.find(product => product.id === item.id);

      if (existing) {
        return current.map(product =>
          product.id === item.id
            ? { ...product, quantity: product.quantity + 1 }
            : product
        );
      }

      return [...current, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = id => {
    setCart(current => current.filter(item => item.id !== id));
  };

  const decreaseQuantity = id => {
    setCart(current =>
      current
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const placeOrder = async (options = {}) => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    setOrderError('');

    try {
      const response = await fetch(ORDERS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
          payment_method: options.payment_method,
          discount_type: options.discount_type,
        }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || !result || !result.data) {
        throw new Error(`Order request failed (${response.status})`);
      }

      setConfirmation(result.data);
      setCheckoutOpen(false);
      setCart([]);
    } catch (err) {
      console.error('Order error:', err);
      setOrderError(
        'We could not place your order. Please try again or ask the cashier for help.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="kiosk">
      {checkoutOpen && (
        <CheckoutDialog
          cart={cart}
          submitting={submitting}
          error={orderError}
          onCancel={() => setCheckoutOpen(false)}
          onConfirm={placeOrder}
        />
      )}
          {confirmation &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.75)',
              padding: '1rem',
            }}
          >
            <div
              style={{
                background: '#EFE5D2',
                color: '#0D0D0D',
                borderRadius: '16px',
                padding: '2rem',
                maxWidth: '420px',
                width: '100%',
                textAlign: 'center',
              }}
            >
              <p>THANK YOU</p>
              <h2>Your order number</h2>
              <p style={{ fontSize: '3.5rem', fontWeight: 700, margin: '0.5rem 0' }}>
                {confirmation.order_no}
              </p>
              <ConfirmationDetails order={confirmation} />
              <p>
                Please pay at the cashier, then watch the screen for your
                number.
              </p>
              <button
                className="checkout"
                onClick={() => setConfirmation(null)}
              >
                Start a new order
              </button>
            </div>
          </div>,
          document.body
        )}
      <header className="topbar">
        <a className="brand" href="#" aria-label="Grazia home">
          <span className="brand-icon">G.</span>
          <span className="brand-name">Grazia</span>
        </a>
        <span className="kiosk-label">ORDER AT YOUR LEISURE</span>
      </header>

      <section className="welcome">
        <p className="eyebrow">AN INDULGENT EVENING AWAITS</p>
        <h1>Savor every little temptation.</h1>
        <p className="welcome-description">
          Handcrafted with love, served with a touch of romance.
        </p>
      </section>

      <nav className="categories" aria-label="Menu categories">
        {categories.map(item => (
          <button
            key={item}
            className={`category-button ${
              category === item ? 'active' : ''
            }`}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
          >
            {categoryLabels[item] || item}
          </button>
        ))}
      </nav>

      <div className="content">
        <section className="menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CURATED FOR YOU</p>
              <h2>The Menu</h2>
            </div>
            <span className="item-count">
              {loading ? 'Loading...' : `${filteredItems.length} temptations`}
            </span>
          </div>

          {loading ? (
            <p className="status-message" role="status">
              Setting the table for you...
            </p>
          ) : error ? (
            <div className="status-message" role="alert">
              <p>{error}</p>
              <button
                className="add-button retry-button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <p className="status-message">
              Nothing is available in this category right now.
            </p>
          ) : (
            <div className="menu-grid">
              {filteredItems.map(item => (
                <article className="menu-card" key={item.id}>
                  <div className="food-image">
                    {item.image ? (
                      <img
                        className="food-photo"
                        src={`${ERP_URL}${encodeURI(item.image)}`}
                        alt={item.name}
                        loading="lazy"
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span aria-hidden="true">{item.emoji}</span>
                    )}
                  </div>

                  <div className="food-details">
                    <p className="food-category">
                      {categoryLabels[item.category] || item.category}
                    </p>
                    <h3>{item.name}</h3>
                    <p className="price">₱{item.price.toFixed(2)}</p>

                    <button
                      className="add-button"
                      onClick={() => addToCart(item)}
                    >
                      <span aria-hidden="true">+</span> Add to my order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="order">
          <div className="order-heading">
            <div>
              <p className="eyebrow">YOUR INDULGENCES</p>
              <h2>Your Order</h2>
            </div>
            <span className="cart-count">{totalQuantity}</span>
          </div>

          {cart.length === 0 ? (
            <div className="empty">
              <span className="empty-icon" aria-hidden="true">♡</span>
              <h3>Nothing yet, darling</h3>
              <p>Choose something delicious. You deserve it.</p>
            </div>
          ) : (
            <div className="cart-items">
              {cart.map(item => (
                <article className="order-item" key={item.id}>
                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p>₱{item.price.toFixed(2)} each</p>

                    <div className="quantity-controls">
                      <button
                        className="quantity-button"
                        onClick={() => decreaseQuantity(item.id)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        className="quantity-button"
                        onClick={() => addToCart(item)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-right">
                    <strong>
                      ₱{(item.price * item.quantity).toFixed(2)}
                    </strong>

                    <button
                      className="remove-button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="total">
            <span>Total</span>
            <strong>₱{total.toFixed(2)}</strong>
          </div>

          <button
            className="checkout"
            disabled={cart.length === 0 || submitting}
            onClick={() => {
              setOrderError('');
              console.log('checkout clicked'); setCheckoutOpen(true);
            }}
          >
            {submitting ? 'Placing your order...' : 'Place my order'}{' '}
            <span aria-hidden="true">→</span>
          </button>

          {orderError && (
            <p className="order-error" role="alert">
              {orderError}
            </p>
          )}

          <p className="order-note">
            Take your time. Review before you indulge.
          </p>
        </aside>
      </div>

      <footer className="footer">
        <span>GRAZIA</span>
        <span className="footer-dot" aria-hidden="true">✦</span>
        <span>DINE BEAUTIFULLY.</span>
      </footer>
    </main>
  );
}

export default App;