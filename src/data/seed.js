// ===== SAMPLE DATA (mimics the database tables) =====

// 👇 GINAWANG BLANGKO PARA HINDI MAG-DOBLE SA DATABASE 👇
export const menuItemsSeed = [];
export const inventorySeed = [];
export const expensesSeed = [];
export const salesSeed = [];
export const backupsSeed = [];
export const auditLogsSeed = [];

// Ang users ay dapat may laman para makapag-login ka kahit mag-clear ka ng database
export const usersSeed = [
  { user_id: 1, full_name: "Genie Inciong", username: "owner", role: "Owner", active: true },
  { user_id: 2, full_name: "Staff A", username: "cashier", role: "Cashier", active: true },
];

// Weekly sales for chart (Ito ay mock data para lang may graph sa dashboard)
export const weeklySalesSeed = [
  { day: "Mon", total: 1200 },
  { day: "Tue", total: 1500 },
  { day: "Wed", total: 1100 },
  { day: "Thu", total: 1800 },
  { day: "Fri", total: 2200 },
  { day: "Sat", total: 2600 },
  { day: "Sun", total: 2100 },
];