const Database = require('better-sqlite3');
const fs = require('fs');
const dbFile = process.env.DATABASE_FILE || './data/database.sqlite';
if(!fs.existsSync('./data')) fs.mkdirSync('./data');
const db = new Database(dbFile);
db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name_en TEXT,
  name_ar TEXT,
  description_en TEXT,
  description_ar TEXT,
  price_cents INTEGER,
  image_url TEXT,
  stock INTEGER,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT,
  customer_phone TEXT,
  total_cents INTEGER,
  status TEXT,
  payment_method TEXT,
  payment_ref TEXT,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  product_id TEXT,
  quantity INTEGER,
  unit_price_cents INTEGER
);
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  username TEXT,
  password_hash TEXT
);
`);
console.log('DB initialized at', dbFile);
// create admin user from env
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const username = process.env.ADMIN_USER || 'malek';
const password = process.env.ADMIN_PASS || '01143263153';
const hash = bcrypt.hashSync(password, 10);
const id = uuidv4();
const stmt = db.prepare('INSERT INTO admins (id, username, password_hash) VALUES (?,?,?)');
try {
  stmt.run(id, username, hash);
  console.log('Admin created:', username);
} catch(e){
  console.log('Admin exists or error:', e.message);
}
