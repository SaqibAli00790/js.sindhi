import React from "react";
import { FiHome, FiShoppingCart, FiBox, FiPackage, FiClock, FiUsers } from "react-icons/fi";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: FiHome },
  { id: "pos", label: "Point of Sale", icon: FiShoppingCart },
  { id: "products", label: "Products", icon: FiBox },
  { id: "inventory", label: "Inventory", icon: FiPackage },
  { id: "sales", label: "Sales History", icon: FiClock },
  { id: "customers", label: "Customers", icon: FiUsers },
];

export default function Sidebar({ activePage, onNavigate, lowStockCount }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🍬</div>
          <div className="sidebar-logo-text">
            <h1>Sweet Shop</h1>
            <p>Management System</p>
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-item-icon">
              <item.icon />
            </span>
            {item.label}
            {item.id === "inventory" && lowStockCount > 0 && (
              <span className="nav-badge">{lowStockCount}</span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
