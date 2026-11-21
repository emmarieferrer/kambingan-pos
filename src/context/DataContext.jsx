import { createContext, useContext, useState, useEffect } from "react";
import {
  menuItemsSeed,
  inventorySeed,
  expensesSeed,
  usersSeed,
  salesSeed,
  backupsSeed,
  weeklySalesSeed,
} from "../data/seed";

const DataContext = createContext();

// Helper: load from localStorage or use seed
function loadData(key, seed) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : seed;
  } catch {
    return seed;
  }
}

export function DataProvider({ children }) {
  // ===== STATE =====
  const [menuItems, setMenuItems] = useState(() => loadData("menuItems", menuItemsSeed));
  const [inventory, setInventory] = useState(() => loadData("inventory", inventorySeed));
  const [expenses, setExpenses] = useState(() => loadData("expenses", expensesSeed));
  const [users, setUsers] = useState(() => loadData("users", usersSeed));
  const [sales, setSales] = useState(() => loadData("sales", salesSeed));
  const [backups, setBackups] = useState(() => loadData("backups", backupsSeed));
  const [weeklySales] = useState(weeklySalesSeed);

  // ===== PERSIST TO localStorage =====
  useEffect(() => localStorage.setItem("menuItems", JSON.stringify(menuItems)), [menuItems]);
  useEffect(() => localStorage.setItem("inventory", JSON.stringify(inventory)), [inventory]);
  useEffect(() => localStorage.setItem("expenses", JSON.stringify(expenses)), [expenses]);
  useEffect(() => localStorage.setItem("users", JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem("sales", JSON.stringify(sales)), [sales]);
  useEffect(() => localStorage.setItem("backups", JSON.stringify(backups)), [backups]);

  // ===== MENU CRUD =====
  const addMenuItem = (data) => {
    const id = Math.max(0, ...menuItems.map((m) => m.menu_item_id)) + 1;
    setMenuItems([...menuItems, { ...data, menu_item_id: id, active: true }]);
  };
  const updateMenuItem = (id, data) =>
    setMenuItems(menuItems.map((m) => (m.menu_item_id === id ? { ...m, ...data } : m)));
  const deleteMenuItem = (id) =>
    setMenuItems(menuItems.filter((m) => m.menu_item_id !== id));

  // ===== INVENTORY CRUD =====
  const addInventoryItem = (data) => {
    const id = Math.max(0, ...inventory.map((i) => i.inventory_item_id)) + 1;
    setInventory([...inventory, { ...data, inventory_item_id: id }]);
  };
  const updateInventoryItem = (id, data) =>
    setInventory(inventory.map((i) => (i.inventory_item_id === id ? { ...i, ...data } : i)));
  const deleteInventoryItem = (id) =>
    setInventory(inventory.filter((i) => i.inventory_item_id !== id));

  // ===== EXPENSE CRUD =====
  const addExpense = (data) => {
    const id = Math.max(0, ...expenses.map((e) => e.expense_id)) + 1;
    setExpenses([...expenses, { ...data, expense_id: id }]);
  };
  const updateExpense = (id, data) =>
    setExpenses(expenses.map((e) => (e.expense_id === id ? { ...e, ...data } : e)));
  const deleteExpense = (id) =>
    setExpenses(expenses.filter((e) => e.expense_id !== id));

  // ===== USER CRUD =====
  const addUser = (data) => {
    const id = Math.max(0, ...users.map((u) => u.user_id)) + 1;
    setUsers([...users, { ...data, user_id: id, active: true }]);
  };
  const updateUser = (id, data) =>
    setUsers(users.map((u) => (u.user_id === id ? { ...u, ...data } : u)));
  const deleteUser = (id) =>
    setUsers(users.filter((u) => u.user_id !== id));

  // ===== SALES =====
  const addSale = (saleData) => {
    const id = Math.max(0, ...sales.map((s) => s.sale_id)) + 1;
    const newSale = {
      sale_id: id,
      sale_datetime: new Date().toISOString(),
      status: "Completed",
      ...saleData,
    };
    setSales([...sales, newSale]);
    return newSale;
  };

  // ===== BACKUPS =====
  const addBackup = () => {
    const id = Math.max(0, ...backups.map((b) => b.backup_id)) + 1;
    const now = new Date();
    const newBackup = {
      backup_id: id,
      backup_filename: `backup_${now.toISOString().slice(0, 10)}.sql`,
      backup_type: "Manual",
      file_size: (2 + Math.random()).toFixed(1) + " MB",
      status: "Success",
      created_at: now.toLocaleString(),
    };
    setBackups([newBackup, ...backups]);
    return newBackup;
  };
  const deleteBackup = (id) =>
    setBackups(backups.filter((b) => b.backup_id !== id));

  // ===== DERIVED DATA (SELECT with aggregation) =====
  const todayStr = new Date().toISOString().slice(0, 10);

  const todaySales = sales
    .filter((s) => s.sale_datetime.slice(0, 10) === todayStr)
    .reduce((sum, s) => sum + s.total_amount, 0);

  const todayExpenses = expenses
    .filter((e) => e.expense_date === todayStr)
    .reduce((sum, e) => sum + e.amount, 0);

  const estimatedProfit = todaySales - todayExpenses;

  const lowStockItems = inventory.filter(
    (i) => i.quantity_on_hand <= i.reorder_level
  );

  const stats = {
    todaySales,
    todayExpenses,
    estimatedProfit,
    lowStockCount: lowStockItems.length,
    lowStockItems,
  };

  const value = {
    // data
    menuItems,
    inventory,
    expenses,
    users,
    sales,
    backups,
    weeklySales,
    stats,
    // menu CRUD
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    // inventory CRUD
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    // expense CRUD
    addExpense,
    updateExpense,
    deleteExpense,
    // user CRUD
    addUser,
    updateUser,
    deleteUser,
    // sales
    addSale,
    // backups
    addBackup,
    deleteBackup,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}