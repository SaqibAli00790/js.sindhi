import React, { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";

const CATEGORIES = ["All", "Chocolates", "Candies", "Cakes", "Pastries", "Other"];

const CATEGORY_EMOJIS = {
  Chocolates: "🍫",
  Candies: "🍬",
  Cakes: "🎂",
  Pastries: "🥐",
  Other: "🍭",
};

const emptyProduct = {
  name: "",
  category: "Candies",
  price: "",
  stock: "",
  lowStockThreshold: "10",
  unit: "piece",
};

export default function Products({ products, onAdd, onUpdate, onDelete }) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  function openAddModal() {
    setEditProduct(null);
    setForm(emptyProduct);
    setShowModal(true);
  }

  function openEditModal(product) {
    setEditProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      lowStockThreshold: (product.lowStockThreshold || 10).toString(),
      unit: product.unit || "piece",
    });
    setShowModal(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const data = {
      name: form.name,
      category: form.category,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
      lowStockThreshold: parseInt(form.lowStockThreshold, 10),
      unit: form.unit,
    };
    if (editProduct) {
      onUpdate(editProduct.id, data);
    } else {
      onAdd(data);
    }
    setShowModal(false);
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this product?")) {
      onDelete(id);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Products</h2>
          <p>Manage your confectionery products</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="search-box">
            <FiSearch />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FiPlus /> Add Product
          </button>
        </div>
      </div>

      <div className="category-chips">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`chip ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat !== "All" && CATEGORY_EMOJIS[cat]} {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🍭</div>
            <h3>No products found</h3>
            <p>Add your first product to get started</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Unit</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>
                        {CATEGORY_EMOJIS[product.category] || "🍭"} {product.name}
                      </strong>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>{product.stock}</td>
                    <td>{product.unit || "piece"}</td>
                    <td>
                      {product.stock <= 0 ? (
                        <span className="badge badge-danger">Out of Stock</span>
                      ) : product.stock <= (product.lowStockThreshold || 10) ? (
                        <span className="badge badge-warning">Low Stock</span>
                      ) : (
                        <span className="badge badge-success">In Stock</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn-icon" onClick={() => openEditModal(product)} title="Edit">
                          <FiEdit2 />
                        </button>
                        <button className="btn-icon" onClick={() => handleDelete(product.id)} title="Delete" style={{ color: "var(--danger)" }}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editProduct ? "Edit Product" : "Add New Product"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Chocolate Truffle Box"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <select
                    className="form-control"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  >
                    <option value="piece">Piece</option>
                    <option value="box">Box</option>
                    <option value="bag">Bag</option>
                    <option value="pack">Pack</option>
                    <option value="set">Set</option>
                    <option value="bar">Bar</option>
                    <option value="tub">Tub</option>
                    <option value="kg">Kg</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="0"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Low Stock Threshold</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  placeholder="10"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editProduct ? "Update Product" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
