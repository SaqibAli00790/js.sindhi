import React, { useState } from "react";
import { FiShoppingCart, FiPlus, FiMinus, FiTrash2, FiSearch, FiPrinter } from "react-icons/fi";
import { formatCurrency, generateReceiptNumber } from "../utils/formatters";

const CATEGORY_EMOJIS = {
  Chocolates: "🍫",
  Candies: "🍬",
  Cakes: "🎂",
  Pastries: "🥐",
  Other: "🍭",
};

const CATEGORIES = ["All", "Chocolates", "Candies", "Cakes", "Pastries", "Other"];

export default function POS({ products, customers, onSale }) {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [showReceipt, setShowReceipt] = useState(null);

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  function addToCart(product) {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        category: product.category,
      }];
    });
  }

  function updateQuantity(productId, delta) {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const product = products.find((p) => p.id === productId);
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          if (product && newQty > product.stock) return item;
          return { ...item, quantity: newQty };
        })
        .filter(Boolean);
    });
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  function handleCheckout() {
    if (cart.length === 0) return;
    const receiptNumber = generateReceiptNumber();
    const sale = {
      items: cart,
      subtotal,
      tax,
      total,
      receiptNumber,
      customerId: selectedCustomer || null,
      customerName: selectedCustomer
        ? customers.find((c) => c.id === selectedCustomer)?.name
        : "Walk-in Customer",
    };
    onSale(sale);
    setShowReceipt(sale);
    setCart([]);
    setSelectedCustomer("");
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Point of Sale</h2>
          <p>Process customer orders</p>
        </div>
      </div>

      <div className="pos-layout">
        <div className="pos-products">
          <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
            <div className="search-box" style={{ flex: 1 }}>
              <FiSearch />
              <input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="category-chips">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`chip ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="pos-products-grid">
            {filtered.map((product) => (
              <div
                key={product.id}
                className={`pos-product-card ${product.stock <= 0 ? "out-of-stock" : ""}`}
                onClick={() => addToCart(product)}
              >
                <div className="pos-product-emoji">
                  {CATEGORY_EMOJIS[product.category] || "🍭"}
                </div>
                <div className="pos-product-name">{product.name}</div>
                <div className="pos-product-price">{formatCurrency(product.price)}</div>
                <div className="pos-product-stock">
                  {product.stock <= 0 ? "Out of stock" : `${product.stock} in stock`}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pos-cart">
          <h3>
            <FiShoppingCart /> Cart
            {cart.length > 0 && (
              <span className="badge badge-info" style={{ marginLeft: "auto" }}>
                {cart.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            )}
          </h3>

          <div className="form-group">
            <label>Customer</label>
            <select
              className="form-control"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">🛒</div>
              <p>Cart is empty</p>
              <p style={{ fontSize: 12 }}>Click products to add them</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div key={item.productId} className="cart-item">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-price">
                        {formatCurrency(item.price)} each
                      </div>
                    </div>
                    <div className="cart-item-qty">
                      <button onClick={() => updateQuantity(item.productId, -1)}>
                        <FiMinus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, 1)}>
                        <FiPlus size={14} />
                      </button>
                    </div>
                    <span style={{ fontWeight: 600, minWidth: 60, textAlign: "right" }}>
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                    <button
                      className="btn-icon"
                      onClick={() => removeFromCart(item.productId)}
                      style={{ color: "var(--danger)" }}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="cart-summary-row">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Tax (8%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="cart-summary-row total">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <button
                  className="btn btn-success"
                  style={{ width: "100%", marginTop: 12, justifyContent: "center" }}
                  onClick={handleCheckout}
                >
                  <FiPrinter /> Checkout & Print Receipt
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showReceipt && (
        <div className="modal-overlay" onClick={() => setShowReceipt(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <h3>Sale Complete!</h3>
            <div className="receipt">
              <h4>Sweet Shop</h4>
              <p style={{ fontSize: 11, color: "#666" }}>Confectionery & Bakery</p>
              <div className="receipt-line" />
              <p style={{ fontSize: 11, textAlign: "left" }}>
                Receipt: {showReceipt.receiptNumber}<br />
                Date: {new Date().toLocaleString()}<br />
                Customer: {showReceipt.customerName}
              </p>
              <div className="receipt-line" />
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {showReceipt.items.map((item) => (
                    <tr key={item.productId}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="receipt-line" />
              <div style={{ textAlign: "right", fontSize: 12 }}>
                <p>Subtotal: {formatCurrency(showReceipt.subtotal)}</p>
                <p>Tax (8%): {formatCurrency(showReceipt.tax)}</p>
                <p style={{ fontSize: 16, fontWeight: 700 }}>
                  Total: {formatCurrency(showReceipt.total)}
                </p>
              </div>
              <div className="receipt-line" />
              <p style={{ fontSize: 10, color: "#999" }}>Thank you for your purchase!</p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowReceipt(null)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                <FiPrinter /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
