import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import cron from 'node-cron';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(path.dirname(__filename));

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'kambingan_db',
  dateStrings: true,
  waitForConnections: true,
  connectionLimit: 10,
});

db.query('SELECT 1')
  .then(() => console.log('✅ Connected to MySQL Database!'))
  .catch((err) => console.error('❌ Error connecting to MySQL:', err.message));

const BACKUP_DIR = path.join(__dirname, 'backups');
const TEMP_UPLOAD_DIR = path.join(__dirname, 'temp_uploads');

if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
if (!fs.existsSync(TEMP_UPLOAD_DIR)) fs.mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });

const upload = multer({ dest: TEMP_UPLOAD_DIR });

// ===== AUTOMATED DAILY BACKUP (node-cron) =====
cron.schedule('0 3 * * *', async () => {
  console.log('⏰ Running automated daily backup at 3:00 AM...');

  try {
    const today = new Date().toISOString().slice(0, 10);
    const [existing] = await db.query(
      "SELECT * FROM backup_logs WHERE DATE(created_at) = ?",
      [today]
    );

    if (existing.length > 0) {
      console.log('⚠️ Backup for today already exists. Skipping auto-backup.');
      return;
    }

    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
    const backup_filename = `auto_backup_${stamp}.sql`;
    const filePath = path.join(BACKUP_DIR, backup_filename);
    const args = [
      '-h', process.env.DB_HOST || 'localhost',
      '-u', process.env.DB_USER || 'root',
      '--result-file=' + filePath,
      process.env.DB_NAME || 'kambingan_db'
    ];

    execFile(process.env.MYSQLDUMP_PATH || 'mysqldump', args, { env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD } }, async (err) => {
      if (err) {
        console.error('❌ Auto Backup Failed:', err.message);
        return;
      }
      const size = fs.statSync(filePath).size;
      const file_size = size > 1024 * 1024 ? (size / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(size / 1024)) + ' KB';

      await db.query(
        'INSERT INTO backup_logs (user_id, backup_filename, backup_type, file_size, status) VALUES (?, ?, ?, ?, ?)',
        [1, backup_filename, 'Auto', file_size, 'Success']
      );
      console.log('✅ Auto Backup Successful:', backup_filename);
    });
  } catch (err) {
    console.error('❌ Error in Auto Backup Logic:', err.message);
  }
});

// ===== AUTH / LOGIN =====
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? AND active = TRUE', [username.toLowerCase()]);
    if (rows.length === 0) return res.status(401).json({ error: "Invalid username or password" });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ error: "Invalid username or password" });
    delete user.password_hash;
    res.json({ message: "Login successful", user });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== USERS =====
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT user_id, full_name, username, role, active FROM users');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/users', async (req, res) => {
  try {
    const { full_name, username, role, password } = req.body;
    const rawPassword = password || 'password123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(rawPassword, saltRounds);
    const [r] = await db.query(
      'INSERT INTO users (full_name, username, password_hash, role, active) VALUES (?, ?, ?, ?, TRUE)',
      [full_name, username, hashedPassword, role]
    );
    res.json({ message: 'User added!', user_id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { full_name, username, role, active } = req.body;
    const [r] = await db.query(
      'UPDATE users SET full_name = ?, username = ?, role = ?, active = ? WHERE user_id = ?',
      [full_name, username, role, active ?? true, req.params.id]
    );
    res.json({ message: 'User updated!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const [r] = await db.query('DELETE FROM users WHERE user_id = ?', [req.params.id]);
    res.json({ message: 'User deleted!', affectedRows: r.affectedRows });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      try {
        const [r] = await db.query('UPDATE users SET active = false WHERE user_id = ?', [req.params.id]);
        return res.json({ message: 'User has records, marked as INACTIVE.', affectedRows: r.affectedRows });
      } catch (err2) { return res.status(500).json({ error: err2.message }); }
    }
    res.status(500).json({ error: err.message });
  }
});

// ===== UPDATE PROFILE =====
app.put('/api/profile/:id', async (req, res) => {
  try {
    const { full_name, username } = req.body;
    const [r] = await db.query(
      'UPDATE users SET full_name = ?, username = ? WHERE user_id = ?',
      [full_name, username, req.params.id]
    );
    res.json({ message: 'Profile updated!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== AUDIT LOGS =====
app.get('/api/audit-logs', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, u.full_name as user_name 
      FROM audit_logs a 
      LEFT JOIN users u ON a.user_id = u.user_id 
      ORDER BY a.action_at DESC
    `);
    const formatted = rows.map(r => ({
      audit_log_id: r.audit_log_id,
      user_name: r.user_name ? `${r.user_name}` : "System",
      action: r.action,
      created_at: new Date(r.action_at).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/audit-logs', async (req, res) => {
  try {
    const { user_id, action } = req.body;
    const finalUserId = user_id || 1;
    const [r] = await db.query(
      'INSERT INTO audit_logs (user_id, action, entity_name, record_id) VALUES (?, ?, ?, ?)',
      [finalUserId, action, 'System', 0]
    );
    res.json({ message: 'Log saved', audit_log_id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== MENU =====
app.get('/api/menu', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM menu_items WHERE active = TRUE');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/menu', async (req, res) => {
  try {
    const { item_name, category, unit_price, unit_cost, image_url } = req.body;
    const [r] = await db.query(
      'INSERT INTO menu_items (item_name, category, unit_price, unit_cost, image_url, active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [item_name, category, unit_price, unit_cost || 0, image_url || null]
    );
    res.json({ message: 'Menu item added!', menu_item_id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/menu/:id', async (req, res) => {
  try {
    const { item_name, category, unit_price, unit_cost, image_url } = req.body;
    const [r] = await db.query(
      'UPDATE menu_items SET item_name = ?, category = ?, unit_price = ?, unit_cost = ?, image_url = ? WHERE menu_item_id = ?',
      [item_name, category, unit_price, unit_cost || 0, image_url || null, req.params.id]
    );
    res.json({ message: 'Menu item updated!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/menu/:id', async (req, res) => {
  try {
    const [r] = await db.query('DELETE FROM menu_items WHERE menu_item_id = ?', [req.params.id]);
    res.json({ message: 'Menu item deleted!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== SALES =====
app.get('/api/sales', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, p.method AS payment_method, p.reference_no
         FROM sales s
         LEFT JOIN payments p ON p.sale_id = s.sale_id
        ORDER BY s.sale_datetime DESC`
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/sales', async (req, res) => {
  const { user_id, total_amount, payment_method, reference_no, items = [] } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [sale] = await conn.query('INSERT INTO sales (user_id, total_amount) VALUES (?, ?)', [user_id, total_amount]);
    const sale_id = sale.insertId;
    await conn.query('INSERT INTO payments (sale_id, method, amount, reference_no) VALUES (?, ?, ?, ?)', [sale_id, payment_method, total_amount, reference_no]);

    for (const it of items) {
      await conn.query('INSERT INTO sale_items (sale_id, menu_item_id, quantity, unit_price) VALUES (?, ?, ?, ?)', [sale_id, it.menu_item_id, it.quantity, it.unit_price]);

      const [recipeItems] = await conn.query(
        `SELECT inventory_item_id, qty_used FROM menu_item_inventory WHERE menu_item_id = ?`,
        [it.menu_item_id]
      );
      for (const ri of recipeItems) {
        await conn.query(
          `INSERT INTO inventory_transactions (inventory_item_id, user_id, transaction_type, quantity, transaction_date) VALUES (?, ?, 'Stock Out', ?, NOW())`,
          [ri.inventory_item_id, user_id, ri.qty_used * it.quantity]
        );
      }
    }

    await conn.commit();
    res.json({ message: 'Sale recorded!', sale_id });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally { conn.release(); }
});

app.delete('/api/sales/:id', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM sale_items WHERE sale_id = ?', [req.params.id]);
    await conn.query('DELETE FROM payments WHERE sale_id = ?', [req.params.id]);
    const [r] = await conn.query('DELETE FROM sales WHERE sale_id = ?', [req.params.id]);
    await conn.commit();
    res.json({ message: 'Sale deleted!', affectedRows: r.affectedRows });
  } catch (err) { await conn.rollback(); res.status(500).json({ error: err.message }); } finally { conn.release(); }
});

// ===== EXPENSES =====
app.get('/api/expenses', async (req, res) => {
  try { const [rows] = await db.query('SELECT * FROM expenses ORDER BY expense_date DESC'); res.json(rows); } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/expenses', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const { user_id, expense_date, description, amount, inventory_item_id, quantity_added } = req.body;

    const [r] = await conn.query('INSERT INTO expenses (user_id, expense_date, description, amount) VALUES (?, ?, ?, ?)', [user_id, expense_date, description, amount]);

    if (inventory_item_id && quantity_added) {
      await conn.query(
        'UPDATE inventory_items SET quantity_on_hand = quantity_on_hand + ? WHERE inventory_item_id = ?',
        [quantity_added, inventory_item_id]
      );
      await conn.query(
        'INSERT INTO inventory_transactions (inventory_item_id, user_id, transaction_type, quantity, transaction_date) VALUES (?, ?, "Stock In", ?, NOW())',
        [inventory_item_id, user_id, quantity_added]
      );
    }

    await conn.commit();
    res.json({ message: 'Expense recorded!', expense_id: r.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally { conn.release(); }
});

app.put('/api/expenses/:id', async (req, res) => {
  try {
    const { expense_date, description, amount } = req.body;
    const [r] = await db.query('UPDATE expenses SET expense_date = ?, description = ?, amount = ? WHERE expense_id = ?', [expense_date, description, amount, req.params.id]);
    res.json({ message: 'Expense updated!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try { const [r] = await db.query('DELETE FROM expenses WHERE expense_id = ?', [req.params.id]); res.json({ message: 'Expense deleted!', affectedRows: r.affectedRows }); } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== INVENTORY =====
app.get('/api/inventory', async (req, res) => {
  try { const [rows] = await db.query('SELECT * FROM inventory_items'); res.json(rows); } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/inventory', async (req, res) => {
  try {
    const { item_name, quantity_on_hand, reorder_level, unit_of_measure, unit_cost } = req.body;
    const [r] = await db.query('INSERT INTO inventory_items (item_name, quantity_on_hand, reorder_level, unit_of_measure, unit_cost) VALUES (?, ?, ?, ?, ?)', [item_name, quantity_on_hand, reorder_level, unit_of_measure, unit_cost]);
    res.json({ message: 'Item added!', inventory_item_id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/inventory/:id', async (req, res) => {
  try {
    const { item_name, quantity_on_hand, reorder_level, unit_of_measure, unit_cost } = req.body;
    const [r] = await db.query('UPDATE inventory_items SET item_name = ?, quantity_on_hand = ?, reorder_level = ?, unit_of_measure = ?, unit_cost = ? WHERE inventory_item_id = ?', [item_name, quantity_on_hand, reorder_level, unit_of_measure, unit_cost, req.params.id]);
    res.json({ message: 'Item updated!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// 👇 FIXED: cleanup references bago mag-delete ng inventory item 👇
app.delete('/api/inventory/:id', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const id = req.params.id;
    await conn.beginTransaction();

    // 1. Remove recipe links (menu_item_inventory) referencing this inventory item
    await conn.query('DELETE FROM menu_item_inventory WHERE inventory_item_id = ?', [id]);

    // 2. Remove inventory transactions referencing this item
    await conn.query('DELETE FROM inventory_transactions WHERE inventory_item_id = ?', [id]);

    // 3. Null out expenses reference if column exists
    try {
      await conn.query('UPDATE expenses SET inventory_item_id = NULL WHERE inventory_item_id = ?', [id]);
    } catch (e) {
      // column might not exist — ignore
    }

    // 4. Delete the inventory item itself
    const [r] = await conn.query('DELETE FROM inventory_items WHERE inventory_item_id = ?', [id]);

    await conn.commit();
    res.json({ message: 'Inventory item deleted!', affectedRows: r.affectedRows });
  } catch (err) {
    await conn.rollback();
    console.error('Delete inventory failed:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ===== RECIPES =====
app.get('/api/recipes/:menuId', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, i.item_name, i.unit_of_measure 
      FROM menu_item_inventory r
      JOIN inventory_items i ON r.inventory_item_id = i.inventory_item_id
      WHERE r.menu_item_id = ?
    `, [req.params.menuId]);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/recipes', async (req, res) => {
  try {
    const { menu_item_id, inventory_item_id, qty_used } = req.body;
    await db.query('INSERT INTO menu_item_inventory (menu_item_id, inventory_item_id, qty_used) VALUES (?, ?, ?)', [menu_item_id, inventory_item_id, qty_used]);
    res.json({ message: 'Recipe added!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// 👇 FIXED: ibalik affectedRows at proper validation 👇
app.delete('/api/recipes/:id', async (req, res) => {
  try {
    const [menuId, invId] = req.params.id.split('-');
    if (!menuId || !invId) {
      return res.status(400).json({ error: 'Invalid recipe id format' });
    }
    const [r] = await db.query(
      'DELETE FROM menu_item_inventory WHERE menu_item_id = ? AND inventory_item_id = ?',
      [Number(menuId), Number(invId)]
    );
    res.json({ message: 'Recipe deleted!', affectedRows: r.affectedRows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== DAILY CLOSINGS =====
app.post('/api/daily-closings', async (req, res) => {
  try {
    const { user_id, closing_date, opening_cash, expected_cash, actual_cash, variance, sales_total, expense_total, profit_estimate } = req.body;
    await db.query(
      `INSERT INTO daily_closings (user_id, closing_date, opening_cash, expected_cash, actual_cash, variance, sales_total, expense_total, profit_estimate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, closing_date, opening_cash, expected_cash, actual_cash, variance, sales_total, expense_total, profit_estimate]
    );
    res.json({ message: 'Day closed successfully!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== BACKUPS (Manual) =====
app.get('/api/backups', async (req, res) => {
  try { const [rows] = await db.query('SELECT * FROM backup_logs ORDER BY created_at DESC'); res.json(rows); } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/backups', async (req, res) => {
  const { user_id, backup_type = 'Manual' } = req.body;
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const backup_filename = `backup_${stamp}.sql`;
  const filePath = path.join(BACKUP_DIR, backup_filename);
  const args = ['-h', process.env.DB_HOST || 'localhost', '-u', process.env.DB_USER || 'root', '--result-file=' + filePath, process.env.DB_NAME || 'kambingan_db'];

  execFile(process.env.MYSQLDUMP_PATH || 'mysqldump', args, { env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD } }, async (err) => {
    if (err) return res.status(500).json({ error: 'mysqldump failed. Set MYSQLDUMP_PATH in .env. ' + err.message });
    try {
      const size = fs.statSync(filePath).size;
      const file_size = size > 1024 * 1024 ? (size / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(size / 1024)) + ' KB';
      const [r] = await db.query('INSERT INTO backup_logs (user_id, backup_filename, backup_type, file_size, status) VALUES (?, ?, ?, ?, ?)', [user_id, backup_filename, backup_type, file_size, 'Success']);
      const [[row]] = await db.query('SELECT * FROM backup_logs WHERE backup_id = ?', [r.insertId]);
      res.json({ message: 'Backup created!', ...row });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
});

// ===== DOWNLOAD BACKUP =====
app.get('/api/backups/download/:id', async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT backup_filename FROM backup_logs WHERE backup_id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: "Backup not found" });

    const filePath = path.join(BACKUP_DIR, row.backup_filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found on server" });

    res.download(filePath, row.backup_filename);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== SMART IMPORT BACKUP (MERGE - HINDI NAGBUBURA AT HINDI NAG-ERROR) =====
app.post('/api/backups/import', upload.single('backupFile'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const tempPath = req.file.path;

  if (!req.file.originalname.endsWith('.sql')) {
    fs.unlinkSync(tempPath);
    return res.status(400).json({ error: "Invalid file type. Please upload a .sql file." });
  }

  try {
    let sqlContent = fs.readFileSync(tempPath, 'utf8');

    sqlContent = sqlContent.replace(/CREATE TABLE /gi, 'CREATE TABLE IF NOT EXISTS ');
    sqlContent = sqlContent.replace(/INSERT INTO /gi, 'INSERT IGNORE INTO ');

    sqlContent = sqlContent.replace(/DELETE FROM .*?;/gi, '');
    sqlContent = sqlContent.replace(/DROP TABLE IF EXISTS .*?;/gi, '');

    fs.writeFileSync(tempPath, sqlContent);

    const args = ['-h', process.env.DB_HOST || 'localhost', '-u', process.env.DB_USER || 'root', process.env.DB_NAME || 'kambingan_db'];

    execFile(process.env.MYSQL_PATH || 'mysql', args, { env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD } }, (err) => {
      fs.unlinkSync(tempPath);
      if (err) return res.status(500).json({ error: 'Import failed: ' + err.message });
      res.json({ message: 'Database imported successfully! (Merged safely, no data was deleted)' });
    }).stdin.end(fs.readFileSync(tempPath));

  } catch (err) {
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/backups/:id', async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT backup_filename FROM backup_logs WHERE backup_id = ?', [req.params.id]);
    if (row) fs.rmSync(path.join(BACKUP_DIR, row.backup_filename), { force: true });
    const [r] = await db.query('DELETE FROM backup_logs WHERE backup_id = ?', [req.params.id]);
    res.json({ message: 'Backup deleted!', affectedRows: r.affectedRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== SPA FALLBACK =====
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));