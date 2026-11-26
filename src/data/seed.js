// ===== SAMPLE DATA (mimics the database tables) =====

export const menuItemsSeed = [
  { 
    menu_item_id: 1, 
    item_name: "Goat Kilawin", 
    category: "Goat Dishes", 
    unit_price: 120, 
    unit_cost: 70, 
    active: true,
    image_url: "/images/papaitan.jpg" 
  },
  { 
    menu_item_id: 2, 
    item_name: "Goat Caldereta", 
    category: "Goat Dishes", 
    unit_price: 150, 
    unit_cost: 90, 
    active: true,
    image_url: "/images/kaldereta.jpg" 
  },
  { 
    menu_item_id: 3, 
    item_name: "Goat Adobo", 
    category: "Goat Dishes", 
    unit_price: 140, 
    unit_cost: 85, 
    active: true,
    image_url: "/images/humba.jpg" 
  },
  { 
    menu_item_id: 4, 
    item_name: "Sinigang na Kambing", 
    category: "Goat Dishes", 
    unit_price: 160, 
    unit_cost: 100, 
    active: true,
    image_url: "/images/sinigang.jpg" 
  },
  { 
    menu_item_id: 5, 
    item_name: "Rice (1 cup)", 
    category: "Rice", 
    unit_price: 15, 
    unit_cost: 5, 
    active: true,
    image_url: "" 
  },
  { 
    menu_item_id: 6, 
    item_name: "Softdrinks", 
    category: "Beverages", 
    unit_price: 25, 
    unit_cost: 12, 
    active: true,
    image_url: "" 
  },
  { 
    menu_item_id: 7, 
    item_name: "Bottled Water", 
    category: "Beverages", 
    unit_price: 20, 
    unit_cost: 10, 
    active: true,
    image_url: "" 
  },
  { 
    menu_item_id: 8, 
    item_name: "Lechon Kawali", 
    category: "Pork Dishes", 
    unit_price: 130, 
    unit_cost: 80, 
    active: true,
    image_url: "/images/nilagangbaboy.jpg" 
  },
];

export const inventorySeed = [
  { inventory_item_id: 1, item_name: "Goat Meat", quantity_on_hand: 12.5, reorder_level: 5, unit_of_measure: "kg", unit_cost: 450 },
  { inventory_item_id: 2, item_name: "Rice", quantity_on_hand: 30, reorder_level: 10, unit_of_measure: "kg", unit_cost: 50 },
  { inventory_item_id: 3, item_name: "Vegetables", quantity_on_hand: 4, reorder_level: 5, unit_of_measure: "kg", unit_cost: 80 },
  { inventory_item_id: 4, item_name: "Cooking Oil", quantity_on_hand: 3, reorder_level: 4, unit_of_measure: "L", unit_cost: 120 },
  { inventory_item_id: 5, item_name: "Pork Belly", quantity_on_hand: 8, reorder_level: 3, unit_of_measure: "kg", unit_cost: 280 },
  { inventory_item_id: 6, item_name: "Softdrinks (bottle)", quantity_on_hand: 24, reorder_level: 12, unit_of_measure: "pcs", unit_cost: 12 },
];

export const expensesSeed = [
  { expense_id: 1, description: "LPG refill", amount: 850, expense_date: "2026-12-01", user_id: 1 },
  { expense_id: 2, description: "Market ingredients", amount: 1200, expense_date: "2026-12-01", user_id: 1 },
  { expense_id: 3, description: "Electric bill", amount: 1500, expense_date: "2026-11-30", user_id: 1 },
];

export const usersSeed = [
  { user_id: 1, full_name: "Genie Inciong", username: "owner", role: "Owner", active: true },
  { user_id: 2, full_name: "Staff A", username: "cashier", role: "Cashier", active: true },
];

export const salesSeed = [
  { sale_id: 1, user_id: 2, sale_datetime: "2026-12-01T10:15:00", total_amount: 285, status: "Completed", payment_method: "Cash" },
  { sale_id: 2, user_id: 2, sale_datetime: "2026-12-01T11:30:00", total_amount: 160, status: "Completed", payment_method: "QR" },
  { sale_id: 3, user_id: 2, sale_datetime: "2026-12-01T12:45:00", total_amount: 420, status: "Completed", payment_method: "Cash" },
];

export const backupsSeed = [
  { backup_id: 1, backup_filename: "backup_2026-12-01.sql", backup_type: "Auto", file_size: "2.4 MB", status: "Success", created_at: "2026-12-01 22:00" },
  { backup_id: 2, backup_filename: "backup_2026-11-30.sql", backup_type: "Manual", file_size: "2.3 MB", status: "Success", created_at: "2026-11-30 18:15" },
];

// Weekly sales for chart
export const weeklySalesSeed = [
  { day: "Mon", total: 1200 },
  { day: "Tue", total: 1500 },
  { day: "Wed", total: 1100 },
  { day: "Thu", total: 1800 },
  { day: "Fri", total: 2200 },
  { day: "Sat", total: 2600 },
  { day: "Sun", total: 2100 },
];

export const auditLogsSeed = [
  { audit_log_id: 1, user_name: "Genie Inciong (Owner)", action: "System initialized", created_at: "Nov 22, 2026, 8:00 AM" },
  { audit_log_id: 2, user_name: "Staff A (Cashier)", action: "Logged in", created_at: "Nov 22, 2026, 8:05 AM" },
];