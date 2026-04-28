import React from "react";
import { FiDollarSign, FiShoppingBag, FiPackage, FiAlertTriangle, FiTrendingUp, FiBox } from "react-icons/fi";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { formatCurrency } from "../utils/formatters";

const PIE_COLORS = ["#d63384", "#6f42c1", "#fd7e14", "#198754", "#0dcaf0", "#dc3545"];

export default function Dashboard({ stats }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome back! Here&apos;s your shop overview.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green">
            <FiDollarSign />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.todayRevenue)}</h3>
            <p>Today&apos;s Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon pink">
            <FiShoppingBag />
          </div>
          <div className="stat-info">
            <h3>{stats.todaySales}</h3>
            <p>Today&apos;s Sales</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">
            <FiBox />
          </div>
          <div className="stat-info">
            <h3>{stats.totalProducts}</h3>
            <p>Total Products</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <FiTrendingUp />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.totalRevenue)}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">
            <FiPackage />
          </div>
          <div className="stat-info">
            <h3>{stats.totalSales}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <FiAlertTriangle />
          </div>
          <div className="stat-info">
            <h3>{stats.lowStockCount}</h3>
            <p>Low Stock Items</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Sales This Week</h3>
          {stats.last7Days && stats.last7Days.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0e0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ borderRadius: 8, border: "1px solid #e5d5ec" }}
                />
                <Bar dataKey="revenue" fill="#d63384" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <p>No sales data yet</p>
            </div>
          )}
        </div>

        <div className="chart-card">
          <h3>Product Categories</h3>
          {stats.categories && stats.categories.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.categories}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {stats.categories.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <p>No category data yet</p>
            </div>
          )}
        </div>
      </div>

      {stats.topProducts && stats.topProducts.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Top Selling Products</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts.map((product, i) => (
                  <tr key={i}>
                    <td><strong>{product.name}</strong></td>
                    <td>{product.quantity}</td>
                    <td>{formatCurrency(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {stats.lowStockProducts && stats.lowStockProducts.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ marginBottom: 16, color: "var(--danger)" }}>
            <FiAlertTriangle style={{ marginRight: 8 }} />
            Low Stock Alerts
          </h3>
          <div className="alert-list">
            {stats.lowStockProducts.map((product) => (
              <div key={product.id} className="alert-item">
                <span className="alert-item-icon"><FiAlertTriangle /></span>
                <div className="alert-item-text">
                  <strong>{product.name}</strong>
                  <span>Only {product.stock} {product.unit || "units"} remaining (threshold: {product.lowStockThreshold || 10})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
