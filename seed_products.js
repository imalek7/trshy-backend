const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const db = new Database(process.env.DATABASE_FILE || './data/database.sqlite');

const products = [
  { name_en: 'Wireless Headphones', name_ar: 'سماعات لاسلكية', desc_en: 'High quality wireless headphones', desc_ar: 'سماعات عالية الجودة لاسلكية', price: 49900, img: 'https://via.placeholder.com/400x300?text=Headphones', stock: 10 },
  { name_en: 'Smart Watch', name_ar: 'ساعة ذكية', desc_en: 'Smart health tracking watch', desc_ar: 'ساعة ذكية لمتابعة الصحة', price: 79900, img: 'https://via.placeholder.com/400x300?text=Smart+Watch', stock: 8 },
  { name_en: 'Bluetooth Speaker', name_ar: 'سماعة بلوتوث', desc_en: 'Portable Bluetooth speaker', desc_ar: 'سماعة بلوتوث محمولة', price: 29900, img: 'https://via.placeholder.com/400x300?text=Speaker', stock: 15 },
  { name_en: 'Fast Charger', name_ar: 'شاحن سريع', desc_en: '30W fast charger', desc_ar: 'شاحن سريع 30 واط', price: 9900, img: 'https://via.placeholder.com/400x300?text=Charger', stock: 20 },
  { name_en: 'USB-C Cable', name_ar: 'كابل USB-C', desc_en: 'Durable USB-C cable', desc_ar: 'كابل USB-C متين', price: 1999, img: 'https://via.placeholder.com/400x300?text=USB-C+Cable', stock: 50 },
  { name_en: 'Noise Cancelling Earbuds', name_ar: 'سماعات أذن عازلة للضوضاء', desc_en: 'In-ear noise cancelling earbuds', desc_ar: 'سماعات أذن عازلة للضوضاء', price: 59900, img: 'https://via.placeholder.com/400x300?text=Earbuds', stock: 12 }
];

const insert = db.prepare('INSERT INTO products (id,name_en,name_ar,description_en,description_ar,price_cents,image_url,stock,created_at) VALUES (?,?,?,?,?,?,?,?,datetime("now"))');
for(const p of products){
  try{
    insert.run(uuidv4(), p.name_en, p.name_ar, p.desc_en, p.desc_ar, p.price, p.img, p.stock);
  }catch(e){ console.log('err',e.message); }
}
console.log('seed done');
