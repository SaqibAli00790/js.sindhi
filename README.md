# Confectionery Shop Manager

A desktop application for managing a confectionery shop, built with Electron and React.

![Sweet Shop](https://img.shields.io/badge/Sweet_Shop-Manager-d63384?style=for-the-badge)

## Features

- **Dashboard** — Real-time overview of sales, revenue, product categories, and low-stock alerts with interactive charts
- **Point of Sale (POS)** — Quick and intuitive checkout system with cart management, customer selection, tax calculation, and receipt generation
- **Product Management** — Full CRUD operations for confectionery items with categories (Chocolates, Candies, Cakes, Pastries), pricing, and stock tracking
- **Inventory Tracking** — Visual stock level indicators, low-stock alerts, inline stock editing, and inventory value calculation
- **Sales History** — Searchable transaction records with date filtering (today, this week, this month) and revenue summaries
- **Customer Management** — Customer database with contact info, purchase history tracking, and total spending overview

## Tech Stack

- **Electron** — Cross-platform desktop application
- **React** — UI framework
- **Recharts** — Interactive charts and graphs
- **React Icons** — Beautiful icon library
- **LocalStorage** — Persistent local data storage

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Run in Development Mode

```bash
# Run as a web app (opens in browser)
npm start

# Run as an Electron desktop app
npm run dev
```

### Build for Production

```bash
npm run electron-build
```

## Sample Data

The app comes pre-loaded with sample confectionery products and customers so you can explore all features immediately.

## Project Structure

```
src/
├── components/     # Reusable UI components (Sidebar)
├── pages/          # Page components (Dashboard, POS, Products, etc.)
├── store/          # Data layer (localStorage-based database)
├── utils/          # Utility functions (formatters)
├── App.js          # Main app with routing and state
├── index.js        # Entry point
└── index.css       # Global styles
```
