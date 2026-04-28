import { v4 as uuidv4 } from "uuid";

const DB_KEYS = {
  PRODUCTS: "confectionery_products",
  SALES: "confectionery_sales",
  CUSTOMERS: "confectionery_customers",
};

function getCollection(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function saveCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Products
export function getProducts() {
  return getCollection(DB_KEYS.PRODUCTS);
}

export function addProduct(product) {
  const products = getProducts();
  const newProduct = {
    ...product,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  saveCollection(DB_KEYS.PRODUCTS, products);
  return newProduct;
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
  saveCollection(DB_KEYS.PRODUCTS, products);
  return products[index];
}

export function deleteProduct(id) {
  const products = getProducts().filter((p) => p.id !== id);
  saveCollection(DB_KEYS.PRODUCTS, products);
}

// Sales
export function getSales() {
  return getCollection(DB_KEYS.SALES);
}

export function addSale(sale) {
  const sales = getSales();
  const newSale = {
    ...sale,
    id: uuidv4(),
    date: new Date().toISOString(),
  };
  sales.push(newSale);
  saveCollection(DB_KEYS.SALES, sales);

  // Update product stock
  const products = getProducts();
  sale.items.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, (product.stock || 0) - item.quantity);
    }
  });
  saveCollection(DB_KEYS.PRODUCTS, products);

  return newSale;
}

// Customers
export function getCustomers() {
  return getCollection(DB_KEYS.CUSTOMERS);
}

export function addCustomer(customer) {
  const customers = getCustomers();
  const newCustomer = {
    ...customer,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    totalSpent: 0,
    totalOrders: 0,
  };
  customers.push(newCustomer);
  saveCollection(DB_KEYS.CUSTOMERS, customers);
  return newCustomer;
}

export function updateCustomer(id, updates) {
  const customers = getCustomers();
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) return null;
  customers[index] = { ...customers[index], ...updates };
  saveCollection(DB_KEYS.CUSTOMERS, customers);
  return customers[index];
}

export function deleteCustomer(id) {
  const customers = getCustomers().filter((c) => c.id !== id);
  saveCollection(DB_KEYS.CUSTOMERS, customers);
}

// Dashboard stats
export function getDashboardStats() {
  const products = getProducts();
  const sales = getSales();
  const today = new Date().toISOString().split("T")[0];

  const todaySales = sales.filter((s) => s.date.startsWith(today));
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const lowStockProducts = products.filter((p) => (p.stock || 0) <= (p.lowStockThreshold || 10));

  // Last 7 days sales
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const daySales = sales.filter((s) => s.date.startsWith(dateStr));
    const dayRevenue = daySales.reduce((sum, s) => sum + s.total, 0);
    last7Days.push({ name: dayName, date: dateStr, sales: daySales.length, revenue: dayRevenue });
  }

  // Top selling products
  const productSalesMap = {};
  sales.forEach((sale) => {
    sale.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      productSalesMap[item.productId].quantity += item.quantity;
      productSalesMap[item.productId].revenue += item.price * item.quantity;
    });
  });
  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Category breakdown
  const categoryMap = {};
  products.forEach((p) => {
    const cat = p.category || "Other";
    if (!categoryMap[cat]) categoryMap[cat] = { name: cat, count: 0, value: 0 };
    categoryMap[cat].count += 1;
    categoryMap[cat].value += (p.price || 0) * (p.stock || 0);
  });
  const categories = Object.values(categoryMap);

  return {
    totalProducts: products.length,
    totalSales: sales.length,
    todaySales: todaySales.length,
    todayRevenue,
    totalRevenue,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    last7Days,
    topProducts,
    categories,
  };
}

// Seed sample data
export function seedSampleData() {
  if (getProducts().length > 0) return;

  const sampleProducts = [
    { name: "Chocolate Truffle Box", category: "Chocolates", price: 24.99, stock: 50, lowStockThreshold: 10, unit: "box" },
    { name: "Assorted Hard Candies", category: "Candies", price: 8.99, stock: 120, lowStockThreshold: 20, unit: "bag" },
    { name: "Vanilla Cupcake (6 pack)", category: "Cakes", price: 18.50, stock: 25, lowStockThreshold: 5, unit: "pack" },
    { name: "Gummy Bears Bag", category: "Candies", price: 5.99, stock: 200, lowStockThreshold: 30, unit: "bag" },
    { name: "Red Velvet Cake", category: "Cakes", price: 35.00, stock: 8, lowStockThreshold: 3, unit: "piece" },
    { name: "Lollipop Assortment", category: "Candies", price: 3.50, stock: 300, lowStockThreshold: 50, unit: "piece" },
    { name: "Dark Chocolate Bar", category: "Chocolates", price: 6.99, stock: 80, lowStockThreshold: 15, unit: "bar" },
    { name: "Macarons Gift Set", category: "Pastries", price: 28.00, stock: 15, lowStockThreshold: 5, unit: "set" },
    { name: "Cotton Candy Tub", category: "Candies", price: 12.00, stock: 45, lowStockThreshold: 10, unit: "tub" },
    { name: "Birthday Cake (Custom)", category: "Cakes", price: 55.00, stock: 5, lowStockThreshold: 2, unit: "piece" },
    { name: "Fruit Jellies Box", category: "Candies", price: 9.50, stock: 90, lowStockThreshold: 15, unit: "box" },
    { name: "White Chocolate Truffles", category: "Chocolates", price: 19.99, stock: 35, lowStockThreshold: 8, unit: "box" },
    { name: "Croissant (Fresh)", category: "Pastries", price: 4.50, stock: 40, lowStockThreshold: 10, unit: "piece" },
    { name: "Toffee Assortment", category: "Candies", price: 11.99, stock: 60, lowStockThreshold: 12, unit: "bag" },
    { name: "Cheesecake Slice", category: "Cakes", price: 7.50, stock: 20, lowStockThreshold: 5, unit: "piece" },
  ];

  sampleProducts.forEach((p) => addProduct(p));

  const sampleCustomers = [
    { name: "Sarah Johnson", email: "sarah@email.com", phone: "555-0101", address: "123 Sweet St" },
    { name: "Mike Williams", email: "mike@email.com", phone: "555-0102", address: "456 Candy Ave" },
    { name: "Emily Brown", email: "emily@email.com", phone: "555-0103", address: "789 Sugar Ln" },
  ];

  sampleCustomers.forEach((c) => addCustomer(c));
}
