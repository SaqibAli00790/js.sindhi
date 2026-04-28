import React, { useState } from "react";
import { FiSearch, FiAlertTriangle, FiEdit2 } from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";

export default function Inventory({ products, onUpdate }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState("");

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    if (filter === "low") return matchesSearch && p.stock <= (p.lowStockThreshold || 10) && p.stock > 0;
    if (filter === "out") return matchesSearch && p.stock <= 0;
    if (filter === "in") return matchesSearch && p.stock > (p.lowStockThreshold || 10);
    return matchesSearch;
  });

  const lowStockCount = products.filter((p) => p.stock <= (p.lowStockThreshold || 10) && p.stock > 0).length;
  const outOfStockCount = products.filter((p) => p.stock <= 0).length;
  const totalValue = products.reduce((sum, p) => sum + (p.price || 0) * (p.stock || 0), 0);

  function startEditStock(product) {
    setEditingId(product.id);
    setEditStock(product.stock.toString());
  }

  function saveStock(id) {
    onUpdate(id, { stock: parseInt(editStock, 10) });
    setEditingId(null);
  }

  function getStockLevel(product) {
    const ratio = product.stock / Math.max(product.lowStockThreshold || 10, 1);
    if (ratio <= 0) return "low";
    if (ratio <= 1) return "medium";
    return "high";
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Inventory</h2>
          <p>Monitor and manage stock levels</p>
        </div>
        <div className="search-box">
          <FiSearch />
          <input
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🍬</div>
          <div className="stat-info">
            <h3>{products.length}</h3>
            <p>Total Products</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📦</div>
          <div className="stat-info">
            <h3>{formatCurrency(totalValue)}</h3>
            <p>Inventory Value</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-info">
            <h3>{lowStockCount}</h3>
            <p>Low Stock Items</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">🚫</div>
          <div className="stat-info">
            <h3>{outOfStockCount}</h3>
            <p>Out of Stock</p>
          </div>
        </div>
      </div>

      <div className="category-chips">
        <button className={`chip ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>
          All ({products.length})
        </button>
        <button className={`chip ${filter === "in" ? "active" : ""}`} onClick={() => setFilter("in")}>
          In Stock
        </button>
        <button className={`chip ${filter === "low" ? "active" : ""}`} onClick={() => setFilter("low")}>
          Low Stock ({lowStockCount})
        </button>
        <button className={`chip ${filter === "out" ? "active" : ""}`} onClick={() => setFilter("out")}>
          Out of Stock ({outOfStockCount})
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Current Stock</th>
                <th>Stock Level</th>
                <th>Threshold</th>
                <th>Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    {product.stock <= (product.lowStockThreshold || 10) && product.stock > 0 && (
                      <FiAlertTriangle style={{ color: "var(--warning)", marginLeft: 8 }} />
                    )}
                    {product.stock <= 0 && (
                      <FiAlertTriangle style={{ color: "var(--danger)", marginLeft: 8 }} />
                    )}
                  </td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>
                    {editingId === product.id ? (
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          style={{ width: 80, padding: "4px 8px" }}
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveStock(product.id)}
                          autoFocus
                        />
                        <button className="btn btn-primary btn-sm" onClick={() => saveStock(product.id)}>
                          Save
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span>
                        {product.stock} {product.unit || "units"}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="stock-bar">
                      <div
                        className={`stock-bar-fill ${getStockLevel(product)}`}
                        style={{
                          width: `${Math.min(100, (product.stock / Math.max((product.lowStockThreshold || 10) * 3, 1)) * 100)}%`,
                        }}
                      />
                    </div>
                  </td>
                  <td>{product.lowStockThreshold || 10}</td>
                  <td>{formatCurrency(product.price * product.stock)}</td>
                  <td>
                    <button
                      className="btn-icon"
                      onClick={() => startEditStock(product)}
                      title="Update Stock"
                    >
                      <FiEdit2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
