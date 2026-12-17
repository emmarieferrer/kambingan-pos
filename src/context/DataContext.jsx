import { createContext, useContext, useState, useEffect } from "react";
import {
  menuItemsSeed, inventorySeed, expensesSeed, usersSeed,
  salesSeed, backupsSeed, auditLogsSeed,
} from "../data/seed";

const DataContext = createContext();
const API_URL = "http://localhost:5000/api";

export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const jsonHeaders = { "Content-Type": "application/json" };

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
      const [menuRes, salesRes, expRes, invRes, userRes, backupRes, auditRes] = await Promise.all([
        fetch(`${API_URL}/menu`).catch(() => null),
        fetch(`${API_URL}/sales`).catch(() => null),
        fetch(`${API_URL}/expenses`).catch(() => null),
        fetch(`${API_URL}/inventory`).catch(() => null),
        fetch(`${API_URL}/users`).catch(() => null),
        fetch(`${API_URL}/backups`).catch(() => null),
        fetch(`${API_URL}/audit-logs`).catch(() => null),
      ]);

      if (menuRes && menuRes.ok) setMenuItems(await menuRes.json());
      if (salesRes && salesRes.ok) setSales(await salesRes.json());
      if (expRes && expRes.ok) setExpenses(await expRes.json());
      if (invRes && invRes.ok) setInventory(await invRes.json());
      if (userRes && userRes.ok) setUsers(await userRes.json());
      if (backupRes && backupRes.ok) setBackups(await backupRes.json());
      if (auditRes && auditRes.ok) setAuditLogs(await auditRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const logAction = async (action) => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    try {
      await fetch(`${API_URL}/audit-logs`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ user_id: currentUser?.user_id || 1, action: action })
      });
    } catch (err) { console.error("Failed to save log to DB:", err); }

    const newLog = {
      audit_log_id: Date.now(),
      user_name: currentUser ? `${currentUser.full_name} (${currentUser.role})` : "System",
      action,
      created_at: new Date().toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // ===== MENU =====
  const addMenuItem = async (data) => {
    try {
      const res = await fetch(`${API_URL}/menu`, { method: "POST", headers: jsonHeaders, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to add item");
      setMenuItems((prev) => [...prev, { ...data, menu_item_id: result.menu_item_id, active: true }]);
      logAction(`Added menu item: ${data.item_name}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateMenuItem = async (id, data) => {
    try {
      const res = await fetch(`${API_URL}/menu/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to update item");
      setMenuItems((prev) => prev.map((m) => (m.menu_item_id === id ? { ...m, ...data } : m)));
      logAction(`Updated menu item: ${data.item_name}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteMenuItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/menu/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to delete item");
      setMenuItems((prev) => prev.filter((m) => m.menu_item_id !== id));
      logAction(`Deleted menu item #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== INVENTORY =====
  const addInventoryItem = async (data) => {
    try {
      const res = await fetch(`${API_URL}/inventory`, { method: "POST", headers: jsonHeaders, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to add item");
      setInventory((prev) => [...prev, { ...data, inventory_item_id: result.inventory_item_id }]);
      logAction(`Added inventory item: ${data.item_name}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateInventoryItem = async (id, data) => {
    try {
      const res = await fetch(`${API_URL}/inventory/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to update");
      setInventory((prev) => prev.map((i) => (i.inventory_item_id === id ? { ...i, ...data } : i)));
      logAction(`Updated inventory item: ${data.item_name}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteInventoryItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/inventory/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      setInventory((prev) => prev.filter((i) => i.inventory_item_id !== id));
      logAction(`Deleted inventory item #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== RECIPE MANAGEMENT =====
  const getRecipe = async (menuId) => {
    try {
      const res = await fetch(`${API_URL}/recipes/${menuId}`);
      return await res.json();
    } catch (err) { return []; }
  };

  const addRecipeItem = async (menuId, inventoryId, qtyUsed) => {
    try {
      const res = await fetch(`${API_URL}/recipes`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ menu_item_id: menuId, inventory_item_id: inventoryId, qty_used: qtyUsed })
      });
      return res.ok;
    } catch (err) { return false; }
  };

  const deleteRecipeItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/recipes/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete recipe");
      return true;
    } catch (err) {
      console.error("deleteRecipeItem error:", err.message);
      return false;
    }
  };

  // ===== EXPENSES (UPDATED) =====
  const addExpense = async (data) => {
    try {
      const res = await fetch(`${API_URL}/expenses`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to add expense");

      setExpenses((prev) => [{ ...data, expense_id: result.expense_id }, ...prev]);
      logAction(`Recorded expense: ${data.description} (₱${data.amount})`);

      if (data.inventory_item_id && data.quantity_added) {
        const invRes = await fetch(`${API_URL}/inventory`);
        if (invRes.ok) setInventory(await invRes.json());
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteExpense = async (id) => {
    try {
      const res = await fetch(`${API_URL}/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setExpenses((prev) => prev.filter((e) => e.expense_id !== id));
      logAction(`Deleted expense #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== USERS =====
  const addUser = async (data) => {
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          full_name: data.full_name,
          username: data.username,
          role: data.role,
          password: data.password
        })
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to add user");
      setUsers((prev) => [...prev, { ...data, user_id: result.user_id, active: true }]);
      logAction(`Added user: ${data.username}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteUser = async (id) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setUsers((prev) => prev.filter((u) => u.user_id !== id));
      logAction(`Deleted user #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== SALES =====
  const addSale = async (saleData) => {
    try {
      const res = await fetch(`${API_URL}/sales`, { method: "POST", headers: jsonHeaders, body: JSON.stringify(saleData) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Sale failed");

      const { items, ...rest } = saleData;
      const now = new Date();
      const newSale = { sale_id: result.sale_id, sale_datetime: `${localDate(now)} ${now.toTimeString().slice(0, 8)}`, status: "Completed", ...rest };
      setSales((prev) => [newSale, ...prev]);

      try {
        const invRes = await fetch(`${API_URL}/inventory`);
        if (invRes.ok) setInventory(await invRes.json());
      } catch (e) {}

      logAction(`Completed sale #${result.sale_id}`);
      return newSale;
    } catch (err) { console.error(err); return null; }
  };

  const deleteSale = async (id) => {
    try {
      const res = await fetch(`${API_URL}/sales/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete sale");
      setSales((prev) => prev.filter((s) => s.sale_id !== id));
      logAction(`Deleted sale #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== BACKUPS =====
  const addBackup = async () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    try {
      const res = await fetch(`${API_URL}/backups`, { method: "POST", headers: jsonHeaders, body: JSON.stringify({ user_id: currentUser?.user_id || 1, backup_type: "Manual" }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Backup failed");
      const { message, ...created } = result;
      setBackups((prev) => [created, ...prev]);
      logAction(`Created backup: ${created.backup_filename}`);
      return created;
    } catch (err) { return { error: err.message }; }
  };

  const deleteBackup = async (id) => {
    try {
      const res = await fetch(`${API_URL}/backups/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete backup");
      setBackups((prev) => prev.filter((b) => b.backup_id !== id));
      logAction(`Deleted backup #${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ===== DAILY CLOSING =====
  const saveDailyClosing = async (actualCash, expectedCash, variance) => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const todayStr = localDate();
    const dayExpenses = expenses.filter((e) => String(e.expense_date).slice(0, 10) === todayStr).reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const dayProfit = expectedCash - dayExpenses;

    try {
      const res = await fetch(`${API_URL}/daily-closings`, {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          user_id: currentUser?.user_id || 1,
          closing_date: todayStr,
          opening_cash: 0,
          expected_cash: expectedCash,
          actual_cash: actualCash,
          variance: variance,
          sales_total: expectedCash,
          expense_total: dayExpenses,
          profit_estimate: dayProfit
        })
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to save daily closing");
      logAction(`Closed day (${todayStr}) - Variance: ₱${variance.toFixed(2)}`);
      return { success: true, message: "Day closed successfully!" };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // ===== DERIVED =====
  const todayStr = localDate();
  const todaySales = sales.filter((s) => s.sale_datetime && String(s.sale_datetime).slice(0, 10) === todayStr).reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
  const todayExpenses = expenses.filter((e) => String(e.expense_date).slice(0, 10) === todayStr).reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const estimatedProfit = todaySales - todayExpenses;
  const lowStockItems = inventory.filter((i) => Number(i.quantity_on_hand) <= Number(i.reorder_level));

  const stats = { todaySales, todayExpenses, estimatedProfit, lowStockCount: lowStockItems.length, lowStockItems };

  const weeklySales = (() => {
    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return names.map((day, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = localDate(d);
      const total = sales.filter((s) => s.sale_datetime && String(s.sale_datetime).slice(0, 10) === key).reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
      return { day, total };
    });
  })();

  const value = {
    menuItems, inventory, expenses, users, sales, backups, weeklySales, stats, auditLogs,
    addMenuItem, updateMenuItem, deleteMenuItem,
    addInventoryItem, updateInventoryItem, deleteInventoryItem,
    addExpense, deleteExpense,
    addUser, deleteUser,
    addSale, deleteSale, addBackup, deleteBackup, logAction,
    saveDailyClosing, getRecipe, addRecipeItem, deleteRecipeItem,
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