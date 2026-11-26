import { createContext, useContext, useState, useEffect } from "react";
import {
  menuItemsSeed, inventorySeed, expensesSeed, usersSeed,
  salesSeed, backupsSeed, auditLogsSeed,
} from "../data/seed";

const DataContext = createContext();
const API_URL = "http://localhost:5000/api";

// Local (Philippine) date as YYYY-MM-DD. toISOString() gives the UTC date,
// which is "yesterday" between 12:00 AM and 8:00 AM in the Philippines.
export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const json = (body) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function DataProvider({ children }) {
  const [menuItems, setMenuItems] = useState(menuItemsSeed);
  const [inventory, setInventory] = useState(inventorySeed);
  const [expenses, setExpenses] = useState(expensesSeed);
  const [users, setUsers] = useState(usersSeed);
  const [sales, setSales] = useState(salesSeed);
  const [backups, setBackups] = useState(backupsSeed);
  const [auditLogs, setAuditLogs] = useState(auditLogsSeed);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [menuRes, salesRes, expRes, invRes, userRes, backupRes] = await Promise.all([
        fetch(`${API_URL}/menu`).catch(() => null),
        fetch(`${API_URL}/sales`).catch(() => null),
        fetch(`${API_URL}/expenses`).catch(() => null),
        fetch(`${API_URL}/inventory`).catch(() => null),
        fetch(`${API_URL}/users`).catch(() => null),
        fetch(`${API_URL}/backups`).catch(() => null),
      ]);

      if (menuRes && menuRes.ok) { const d = await menuRes.json(); if (d.length) setMenuItems(d); }
      if (salesRes && salesRes.ok) setSales(await salesRes.json());
      if (expRes && expRes.ok) setExpenses(await expRes.json());
      if (invRes && invRes.ok) { const d = await invRes.json(); if (d.length) setInventory(d); }
      if (userRes && userRes.ok) setUsers(await userRes.json());
      // Backups: always show what is really in the database (no sample data)
      if (backupRes && backupRes.ok) setBackups(await backupRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // ===== AUDIT LOGS =====
  const logAction = (action) => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const newLog = {
      audit_log_id: Date.now(),
      user_name: currentUser ? `${currentUser.full_name} (${currentUser.role})` : "System",
      action,
      created_at: new Date().toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Update helper: save to the API, then update local state only if it worked
  const saveUpdate = async (path, id, data, apply) => {
    try {
      const res = await fetch(`${API_URL}/${path}/${id}`, { method: "PUT", ...json(data) });
      if (res.ok) apply();
      return res.ok;
    } catch (err) { console.error(err); return false; }
  };

  // ===== MENU =====
  const addMenuItem = async (data) => {
    try {
      const res = await fetch(`${API_URL}/menu`, { method: "POST", ...json(data) });
      const result = await res.json();
      setMenuItems((prev) => [...prev, { ...data, menu_item_id: result.menu_item_id, active: true }]);
      logAction(`Added menu item: ${data.item_name}`);
    } catch (err) { console.error(err); }
  };
  const updateMenuItem = (id, data) =>
    saveUpdate("menu", id, data, () => {
      setMenuItems((prev) => prev.map((m) => (m.menu_item_id === id ? { ...m, ...data } : m)));
      logAction(`Updated menu item: ${data.item_name}`);
    });
  const deleteMenuItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/menu/${id}`, { method: "DELETE" });
      if (res.ok) { setMenuItems((prev) => prev.filter((m) => m.menu_item_id !== id)); logAction(`Deleted menu item #${id}`); }
    } catch (err) { console.error(err); }
  };

  // ===== INVENTORY =====
  const addInventoryItem = async (data) => {
    try {
      const res = await fetch(`${API_URL}/inventory`, { method: "POST", ...json(data) });
      const result = await res.json();
      setInventory((prev) => [...prev, { ...data, inventory_item_id: result.inventory_item_id }]);
      logAction(`Added inventory item: ${data.item_name}`);
    } catch (err) { console.error(err); }
  };
  const updateInventoryItem = (id, data) =>
    saveUpdate("inventory", id, data, () => {
      setInventory((prev) => prev.map((i) => (i.inventory_item_id === id ? { ...i, ...data } : i)));
      logAction(`Updated inventory item: ${data.item_name}`);
    });
  const deleteInventoryItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/inventory/${id}`, { method: "DELETE" });
      if (res.ok) { setInventory((prev) => prev.filter((i) => i.inventory_item_id !== id)); logAction(`Deleted inventory item #${id}`); }
    } catch (err) { console.error(err); }
  };

  // ===== EXPENSES =====
  const addExpense = async (data) => {
    try {
      const res = await fetch(`${API_URL}/expenses`, { method: "POST", ...json({ ...data, user_id: 1 }) });
      const result = await res.json();
      setExpenses((prev) => [{ ...data, expense_id: result.expense_id }, ...prev]);
      logAction(`Recorded expense: ${data.description} (₱${data.amount})`);
    } catch (err) { console.error(err); }
  };
  const updateExpense = (id, data) =>
    saveUpdate("expenses", id, data, () => {
      setExpenses((prev) => prev.map((e) => (e.expense_id === id ? { ...e, ...data } : e)));
      logAction(`Updated expense #${id}`);
    });
  const deleteExpense = async (id) => {
    try {
      const res = await fetch(`${API_URL}/expenses/${id}`, { method: "DELETE" });
      if (res.ok) { setExpenses((prev) => prev.filter((e) => e.expense_id !== id)); logAction(`Deleted expense #${id}`); }
    } catch (err) { console.error(err); }
  };

  // ===== USERS =====
  const addUser = async (data) => {
    try {
      const res = await fetch(`${API_URL}/users`, { method: "POST", ...json(data) });
      const result = await res.json();
      setUsers((prev) => [...prev, { ...data, user_id: result.user_id, active: true }]);
      logAction(`Added user: ${data.username} (${data.role})`);
    } catch (err) { console.error(err); }
  };
  const updateUser = (id, data) =>
    saveUpdate("users", id, data, () => {
      setUsers((prev) => prev.map((u) => (u.user_id === id ? { ...u, ...data } : u)));
      logAction(`Updated user #${id}`);
    });
  const deleteUser = async (id) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
      if (res.ok) { setUsers((prev) => prev.filter((u) => u.user_id !== id)); logAction(`Deleted user #${id}`); }
    } catch (err) { console.error(err); }
  };

  // ===== SALES =====
  // saleData.items = [{ menu_item_id, quantity, unit_price }]
  const addSale = async (saleData) => {
    try {
      const res = await fetch(`${API_URL}/sales`, { method: "POST", ...json(saleData) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Sale failed");

      const { items, ...rest } = saleData;
      const now = new Date();
      const newSale = {
        sale_id: result.sale_id,
        sale_datetime: `${localDate(now)} ${now.toTimeString().slice(0, 8)}`,
        status: "Completed",
        ...rest,
      };
      setSales((prev) => [newSale, ...prev]);

      // I-reload ang inventory kasi binawasan na ng server
      try {
        const invRes = await fetch(`${API_URL}/inventory`);
        if (invRes.ok) setInventory(await invRes.json());
      } catch (e) { console.error(e); }

      logAction(`Completed sale #${result.sale_id} (${saleData.payment_method}, ₱${saleData.total_amount})`);
      return newSale;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // ===== BACKUPS =====
  const addBackup = async () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    try {
      const res = await fetch(`${API_URL}/backups`, { method: "POST", ...json({ user_id: currentUser?.user_id || 1, backup_type: "Manual" }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Backup failed");
      const { message, ...created } = result;
      setBackups((prev) => [created, ...prev]);
      logAction(`Created backup: ${created.backup_filename}`);
      return created;
    } catch (err) { console.error(err); return { error: err.message }; }
  };
  const deleteBackup = async (id) => {
    try {
      const res = await fetch(`${API_URL}/backups/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBackups((prev) => prev.filter((b) => b.backup_id !== id));
        logAction(`Deleted backup #${id}`);
      } else {
        const result = await res.json().catch(() => ({}));
        alert(`❌ Delete failed: ${result.error || res.status}`);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Delete failed. Is the backend running?");
    }
  };

  // ===== DERIVED =====
  const todayStr = localDate();
  const todaySales = sales.filter((s) => s.sale_datetime && String(s.sale_datetime).slice(0, 10) === todayStr).reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const todayExpenses = expenses.filter((e) => String(e.expense_date).slice(0, 10) === todayStr).reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const estimatedProfit = todaySales - todayExpenses;
  const lowStockItems = inventory.filter((i) => Number(i.quantity_on_hand) <= Number(i.reorder_level));

  const stats = { todaySales, todayExpenses, estimatedProfit, lowStockCount: lowStockItems.length, lowStockItems };

  // Sales per day for the current week (Mon-Sun), computed from real sales
  const weeklySales = (() => {
    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    return names.map((day, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = localDate(d);
      const total = sales
        .filter((s) => s.sale_datetime && String(s.sale_datetime).slice(0, 10) === key)
        .reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
      return { day, total };
    });
  })();

  const value = {
    menuItems, inventory, expenses, users, sales, backups, weeklySales, stats, auditLogs,
    addMenuItem, updateMenuItem, deleteMenuItem,
    addInventoryItem, updateInventoryItem, deleteInventoryItem,
    addExpense, updateExpense, deleteExpense,
    addUser, updateUser, deleteUser,
    addSale, addBackup, deleteBackup, logAction,
  };

  return (
    <DataContext.Provider value={value}>
      {isLoading ? (
        <div className="h-screen flex items-center justify-center text-brand-900 font-bold text-xl bg-slate-50">
          Loading Database...
        </div>
      ) : children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);