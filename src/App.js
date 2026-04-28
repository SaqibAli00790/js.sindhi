import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import POS from "./pages/POS";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Customers from "./pages/Customers";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getSales,
  addSale,
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  getDashboardStats,
  seedSampleData,
} from "./store/db";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({});

  const refreshData = useCallback(() => {
    setProducts(getProducts());
    setSales(getSales());
    setCustomers(getCustomers());
    setStats(getDashboardStats());
  }, []);

  useEffect(() => {
    seedSampleData();
    refreshData();
  }, [refreshData]);

  function handleAddProduct(product) {
    addProduct(product);
    refreshData();
  }

  function handleUpdateProduct(id, updates) {
    updateProduct(id, updates);
    refreshData();
  }

  function handleDeleteProduct(id) {
    deleteProduct(id);
    refreshData();
  }

  function handleSale(sale) {
    addSale(sale);
    if (sale.customerId) {
      const customer = customers.find((c) => c.id === sale.customerId);
      if (customer) {
        updateCustomer(sale.customerId, {
          totalSpent: (customer.totalSpent || 0) + sale.total,
          totalOrders: (customer.totalOrders || 0) + 1,
        });
      }
    }
    refreshData();
  }

  function handleAddCustomer(customer) {
    addCustomer(customer);
    refreshData();
  }

  function handleUpdateCustomer(id, updates) {
    updateCustomer(id, updates);
    refreshData();
  }

  function handleDeleteCustomer(id) {
    deleteCustomer(id);
    refreshData();
  }

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return <Dashboard stats={stats} />;
      case "pos":
        return (
          <POS
            products={products}
            customers={customers}
            onSale={handleSale}
          />
        );
      case "products":
        return (
          <Products
            products={products}
            onAdd={handleAddProduct}
            onUpdate={handleUpdateProduct}
            onDelete={handleDeleteProduct}
          />
        );
      case "inventory":
        return (
          <Inventory
            products={products}
            onUpdate={handleUpdateProduct}
          />
        );
      case "sales":
        return <Sales sales={sales} />;
      case "customers":
        return (
          <Customers
            customers={customers}
            sales={sales}
            onAdd={handleAddCustomer}
            onUpdate={handleUpdateCustomer}
            onDelete={handleDeleteCustomer}
          />
        );
      default:
        return <Dashboard stats={stats} />;
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        lowStockCount={stats.lowStockCount || 0}
      />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}
