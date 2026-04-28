import React, { useState } from "react";
import { FiSearch, FiCalendar, FiDollarSign, FiShoppingBag } from "react-icons/fi";
import { formatCurrency, formatDateTime } from "../utils/formatters";

export default function Sales({ sales }) {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");

  const now = new Date();

  const filtered = sales
    .filter((s) => {
      const matchesSearch =
        s.receiptNumber?.toLowerCase().includes(search.toLowerCase()) ||
        s.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        s.items.some((i) => i.name.toLowerCase().includes(search.toLowerCase()));

      if (dateFilter === "today") {
        return matchesSearch && s.date.startsWith(now.toISOString().split("T")[0]);
      }
      if (dateFilter === "week") {
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return matchesSearch && new Date(s.date) >= weekAgo;
      }
      if (dateFilter === "month") {
        const monthAgo = new Date(now);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return matchesSearch && new Date(s.date) >= monthAgo;
      }
      return matchesSearch;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0);
  const totalItems = filtered.reduce(
    (sum, s) => sum + s.items.reduce((iSum, i) => iSum + i.quantity, 0),
    0
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Sales History</h2>
          <p>View past transactions and receipts</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="search-box">
            <FiSearch />
            <input
              placeholder="Search sales..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green"><FiDollarSign /></div>
          <div className="stat-info">
            <h3>{formatCurrency(totalRevenue)}</h3>
            <p>Filtered Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon pink"><FiShoppingBag /></div>
          <div className="stat-info">
            <h3>{filtered.length}</h3>
            <p>Total Transactions</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><FiCalendar /></div>
          <div className="stat-info">
            <h3>{totalItems}</h3>
            <p>Items Sold</p>
          </div>
        </div>
      </div>

      <div className="category-chips">
        <button className={`chip ${dateFilter === "all" ? "active" : ""}`} onClick={() => setDateFilter("all")}>
          All Time
        </button>
        <button className={`chip ${dateFilter === "today" ? "active" : ""}`} onClick={() => setDateFilter("today")}>
          Today
        </button>
        <button className={`chip ${dateFilter === "week" ? "active" : ""}`} onClick={() => setDateFilter("week")}>
          This Week
        </button>
        <button className={`chip ${dateFilter === "month" ? "active" : ""}`} onClick={() => setDateFilter("month")}>
          This Month
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No sales found</h3>
            <p>Sales will appear here after checkout</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Subtotal</th>
                  <th>Tax</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sale) => (
                  <tr key={sale.id}>
                    <td><strong>{sale.receiptNumber || "—"}</strong></td>
                    <td>{formatDateTime(sale.date)}</td>
                    <td>{sale.customerName || "Walk-in"}</td>
                    <td>
                      {sale.items.map((item) => (
                        <div key={item.productId} style={{ fontSize: 12 }}>
                          {item.name} x{item.quantity}
                        </div>
                      ))}
                    </td>
                    <td>{formatCurrency(sale.subtotal)}</td>
                    <td>{formatCurrency(sale.tax)}</td>
                    <td><strong>{formatCurrency(sale.total)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
