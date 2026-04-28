import React, { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiUser } from "react-icons/fi";
import { formatCurrency } from "../utils/formatters";

const emptyCustomer = { name: "", email: "", phone: "", address: "" };

export default function Customers({ customers, sales, onAdd, onUpdate, onDelete }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [form, setForm] = useState(emptyCustomer);

  const enrichedCustomers = customers.map((c) => {
    const customerSales = sales.filter((s) => s.customerId === c.id);
    return {
      ...c,
      totalOrders: customerSales.length,
      totalSpent: customerSales.reduce((sum, s) => sum + s.total, 0),
    };
  });

  const filtered = enrichedCustomers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
    (c.phone && c.phone.includes(search))
  );

  function openAddModal() {
    setEditCustomer(null);
    setForm(emptyCustomer);
    setShowModal(true);
  }

  function openEditModal(customer) {
    setEditCustomer(customer);
    setForm({
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });
    setShowModal(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (editCustomer) {
      onUpdate(editCustomer.id, form);
    } else {
      onAdd(form);
    }
    setShowModal(false);
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      onDelete(id);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Customers</h2>
          <p>Manage your customer database</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="search-box">
            <FiSearch />
            <input
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FiPlus /> Add Customer
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No customers found</h3>
            <p>Add your first customer to get started</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, #d63384, #6f42c1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontSize: 14,
                          fontWeight: 600,
                          flexShrink: 0,
                        }}>
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <strong>{customer.name}</strong>
                      </div>
                    </td>
                    <td>{customer.email || "—"}</td>
                    <td>{customer.phone || "—"}</td>
                    <td>{customer.address || "—"}</td>
                    <td>
                      <span className="badge badge-info">{customer.totalOrders}</span>
                    </td>
                    <td><strong>{formatCurrency(customer.totalSpent)}</strong></td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn-icon" onClick={() => openEditModal(customer)} title="Edit">
                          <FiEdit2 />
                        </button>
                        <button className="btn-icon" onClick={() => handleDelete(customer.id)} title="Delete" style={{ color: "var(--danger)" }}>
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
            <h3>
              <FiUser style={{ marginRight: 8 }} />
              {editCustomer ? "Edit Customer" : "Add New Customer"}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., John Smith"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="555-0100"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input
                  className="form-control"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="123 Main St"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editCustomer ? "Update Customer" : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
