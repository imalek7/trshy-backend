/*
 Simple Express API for products, admin auth, orders.
 Uses better-sqlite3 (fast, sync) for simplicity in starter.
*/
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });
const app = express();
app.use(cors());
app.use(express.json());

const DB_FILE = process.env.DATABASE_FILE || './data/database.sqlite';
const db = new Database(DB_FILE);

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_secret';

// public: list products
app.get('/api/products', (req,res)=>{
  const rows = db.prepare('SELECT id, name_en, name_ar, price_cents, image_url, stock FROM products').all();
  res.json(rows);
});

// product detail
app.get('/api/products/:id', (req,res)=>{
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if(!row) return res.status(404).json({error:'not found'});
  res.json(row);
});

// admin login
app.post('/api/admin/login', (req,res)=>{
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if(!admin) return res.status(401).json({ error: 'invalid credentials' });
  if(!bcrypt.compareSync(password, admin.password_hash)) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token });
});

// middleware
function auth(req,res,next){
  const h = req.headers.authorization;
  if(!h) return res.status(401).json({error:'no auth'});
  const parts = h.split(' ');
  if(parts.length!==2) return res.status(401).json({error:'bad auth'});
  try{
    const payload = jwt.verify(parts[1], JWT_SECRET);
    req.admin = payload;
    next();
  }catch(e){
    return res.status(401).json({error:'invalid token'});
  }
}

// admin: create product (image upload stored locally)
app.post('/api/admin/products', auth, upload.single('image'), (req,res)=>{
  const { name_en, name_ar, description_en, description_ar, price_cents, stock } = req.body;
  let image_url = req.body.image_url || '';
  if(req.file){
    const target = 'uploads/' + Date.now() + '-' + req.file.originalname;
    fs.renameSync(req.file.path, target);
    image_url = '/' + target;
  }
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO products (id,name_en,name_ar,description_en,description_ar,price_cents,image_url,stock,created_at) VALUES (?,?,?,?,?,?,?,?,datetime("now"))');
  stmt.run(id, name_en, name_ar, description_en, description_ar, parseInt(price_cents||0), image_url, parseInt(stock||0));
  const prod = db.prepare('SELECT id,name_en,name_ar,price_cents,image_url,stock FROM products WHERE id = ?').get(id);
  res.json({ product: prod });
});

// delete product
app.delete('/api/admin/products/:id', auth, (req,res)=>{
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// create order (mock payment)
app.post('/api/orders', (req,res)=>{
  const { customer_name, customer_phone, items, payment_method } = req.body;
  const id = uuidv4();
  let total = 0;
  for(const it of items){ total += (it.unit_price_cents * it.quantity); }
  db.prepare('INSERT INTO orders (id,customer_name,customer_phone,total_cents,status,payment_method,created_at) VALUES (?,?,?,?,?,datetime("now"))').run(id, customer_name, customer_phone, total, 'pending', payment_method);
  const insertItem = db.prepare('INSERT INTO order_items (id,order_id,product_id,quantity,unit_price_cents) VALUES (?,?,?,?,?)');
  for(const it of items){ insertItem.run(uuidv4(), id, it.product_id, it.quantity, it.unit_price_cents); }
  // mock payment response
  const payment = { payment_status: 'pending', payment_url: null, order_id: id };
  return res.json({ order_id: id, payment });
});

// serve uploaded images statically
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Backend running on', PORT));
