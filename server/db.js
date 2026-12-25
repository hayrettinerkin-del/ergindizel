import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dataDir, 'ergin-dizel.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    tax_id TEXT DEFAULT '',
    address TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    plate TEXT NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year TEXT DEFAULT '',
    engine_code TEXT DEFAULT '',
    fuel_system TEXT DEFAULT 'Bosch Common Rail',
    vin TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS service_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT UNIQUE NOT NULL,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'Beklemede',
    mileage INTEGER DEFAULT 0,
    complaints TEXT DEFAULT '',
    diagnosis TEXT DEFAULT '',
    technician_notes TEXT DEFAULT '',
    discount REAL DEFAULT 0,
    vat_rate REAL DEFAULT 0,
    payment_status TEXT NOT NULL DEFAULT 'Ödenmedi',
    paid_amount REAL DEFAULT 0,
    entry_date TEXT DEFAULT (datetime('now', 'localtime')),
    delivery_date TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS service_operations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_order_id INTEGER NOT NULL REFERENCES service_orders(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'Enjektör',
    labor_cost REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS replaced_parts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_order_id INTEGER NOT NULL REFERENCES service_orders(id) ON DELETE CASCADE,
    part_name TEXT NOT NULL,
    part_code TEXT DEFAULT '',
    brand TEXT DEFAULT '',
    quantity REAL DEFAULT 1,
    unit_price REAL DEFAULT 0,
    warranty_months INTEGER DEFAULT 6
  );

  CREATE TABLE IF NOT EXISTS injector_tests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_order_id INTEGER NOT NULL REFERENCES service_orders(id) ON DELETE CASCADE,
    cylinder_no INTEGER NOT NULL,
    ima_code TEXT DEFAULT '',
    full_load TEXT DEFAULT '',
    idle_value TEXT DEFAULT '',
    return_flow TEXT DEFAULT '',
    result TEXT DEFAULT 'Normal'
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Yönetici',
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS auth_sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    service_order_id INTEGER REFERENCES service_orders(id) ON DELETE SET NULL,
    amount REAL NOT NULL,
    method TEXT NOT NULL DEFAULT 'Nakit',
    note TEXT DEFAULT '',
    payment_date TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function seedUsers() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (row && row.count > 0) return;
  db.prepare('INSERT INTO users (username, display_name, role, password_hash) VALUES (?, ?, ?, ?)').run(
    'ergindizel',
    'Nazif Ergin',
    'Yönetici',
    hashPassword('ergin2026')
  );
}

function seedInitialData() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM customers').get();
  if (row && row.count > 0) return;

  const insertCustomer = db.prepare(`
    INSERT INTO customers (name, phone, email, tax_id, address, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (customer_id, plate, brand, model, year, engine_code, fuel_system, vin)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrder = db.prepare(`
    INSERT INTO service_orders (order_no, customer_id, vehicle_id, status, mileage, complaints, diagnosis, technician_notes, discount, vat_rate, payment_status, paid_amount, entry_date, delivery_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOp = db.prepare(`
    INSERT INTO service_operations (service_order_id, title, description, category, labor_cost)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertPart = db.prepare(`
    INSERT INTO replaced_parts (service_order_id, part_name, part_code, brand, quantity, unit_price, warranty_months)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertInjectorTest = db.prepare(`
    INSERT INTO injector_tests (service_order_id, cylinder_no, ima_code, full_load, idle_value, return_flow, result)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const c1 = insertCustomer.run(
    'Ahmet Yılmaz (Yılmaz Lojistik)',
    '0533 412 88 90',
    'ahmet@yilmazlojistik.com',
    '1234567890',
    'Sultangazi / İstanbul',
    'Düzenli filo müşterisi, 3 ticari aracı mevcut.'
  ).lastInsertRowid;

  const v1 = insertVehicle.run(
    c1,
    '34 YLM 418',
    'Ford',
    'Transit 350L',
    '2020',
    '2.0 EcoBlue',
    'Siemens / VDO Common Rail',
    'WF0XXXTTGXLA12345'
  ).lastInsertRowid;

  const o1 = insertOrder.run(
    'ED-2026-0001',
    c1,
    v1,
    'Revizyon / Onarım',
    184500,
    'Sabahları geç çalışma, rölantide sarsıntı ve siyah duman atma.',
    '4 adet enjektör test tezgahında kontrol edildi. 2 ve 3 numaralı enjektörlerde geri dönüş kaçağı yüksek.',
    'Yakıt deposu ve yakıt filtresi de kontrol edildi, temiz.',
    0,
    20,
    'Kısmi Ödeme',
    5000,
    '2026-12-20 09:30:00',
    ''
  ).lastInsertRowid;

  insertOp.run(o1, 'Common Rail Enjektör Test & Ayar', '4 adet enjektör tezgah testi ve kalibrasyonu', 'Teşhis / Test', 2000);
  insertOp.run(o1, 'Enjektör Revizyon & Kodlama', '2 adet enjektör revizyonu ve ECU IMA kodlaması', 'Enjektör', 3500);
  insertPart.run(o1, 'Enjektör Kontrol Valfi', 'A2C59513556', 'VDO / Continental', 2, 2400, 6);
  insertPart.run(o1, 'Enjektör Pul & O-Ring Takımı', 'GK-9920', 'Orjinal', 4, 250, 6);
  insertInjectorTest.run(o1, 1, '8A2F4C10', '48.2 mm³', '4.1 mm³', '18 ml/dk', 'Normal');
  insertInjectorTest.run(o1, 2, '7B1E9D22', '39.5 mm³', '2.8 mm³', '54 ml/dk', 'Değişti / Revize');
  insertInjectorTest.run(o1, 3, '9C4D2A11', '41.0 mm³', '3.0 mm³', '49 ml/dk', 'Değişti / Revize');
  insertInjectorTest.run(o1, 4, '6F3A8B05', '47.9 mm³', '4.2 mm³', '19 ml/dk', 'Normal');

  const insertPayment = db.prepare(`
    INSERT INTO payments (customer_id, service_order_id, amount, method, note, payment_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertPayment.run(c1, o1, 5000, 'Havale / EFT', 'Ön ödeme / kapora', '2026-12-20 11:15:00');
  insertPayment.run(c2, o2, 13700, 'Nakit', 'Araç teslim tahsilatı', '2026-12-17 16:45:00');

  const c2 = insertCustomer.run(
    'Mehmet Kaya',
    '0542 715 33 19',
    '',
    '',
    'Gaziosmanpaşa / İstanbul',
    ''
  ).lastInsertRowid;

  const v2 = insertVehicle.run(
    c2,
    '34 KYA 802',
    'Fiat',
    'Ducato 2.3',
    '2019',
    '2.3 MultiJet',
    'Bosch Common Rail',
    'ZFA25000002L98765'
  ).lastInsertRowid;

  const o2 = insertOrder.run(
    'ED-2026-0002',
    c2,
    v2,
    'Teslim Edildi',
    241200,
    'Çekiş düşüklüğü, yokuşta bayılma ve yüksek yakıt tüketimi.',
    'Yüksek basınç pompası basınç düşürücü valf arızası ve turbo geometrisinde kurum birikimi.',
    'Yol testi yapıldı, çekiş normale döndü.',
    500,
    0,
    'Ödendi',
    13700,
    '2026-12-16 11:00:00',
    '2026-12-17 16:45:00'
  ).lastInsertRowid;

  insertOp.run(o2, 'Yüksek Basınç Pompa Revizyonu', 'CP1H pompa söküm, revizyon ve test', 'Pompa', 4500);
  insertOp.run(o2, 'Turbo Revizyon ve Temizlik', 'Değişken geometri temizliği ve balans ayarı', 'Turbo', 3800);
  insertPart.run(o2, 'Basınç Regülatörü (DRV Valf)', '0281002872', 'Bosch', 1, 4200, 12);
  insertPart.run(o2, 'Mazot Filtresi', 'PU 9003 z', 'Mann-Filter', 1, 1700, 6);

  const c3 = insertCustomer.run(
    'Serkan Demir (Demir İnşaat)',
    '0535 901 64 12',
    'serkan@demirinsaat.com.tr',
    '9876543210',
    'Arnavutköy / İstanbul',
    'Şantiye aracı, acil öncelikli.'
  ).lastInsertRowid;

  const v3 = insertVehicle.run(
    c3,
    '34 DMR 109',
    'Renault',
    'Master',
    '2021',
    '2.3 dCi',
    'Delphi Common Rail',
    ''
  ).lastInsertRowid;

  const o3 = insertOrder.run(
    'ED-2026-0003',
    c3,
    v3,
    'Teslime Hazır',
    132800,
    'Motor arıza lambası yanıyor, araç korumaya geçiyor.',
    'Delphi enjektör memelerinde tıkanıklık tespit edildi. Ultrasonik temizlik ve meme değişimi yapıldı.',
    'Müşteri aranıp araç hazır bilgisi verildi.',
    0,
    20,
    'Ödenmedi',
    0,
    '2026-12-21 14:15:00',
    ''
  ).lastInsertRowid;

  insertOp.run(o3, 'Delphi Enjektör Ultrasonik Temizlik & Test', '4 adet enjektör temizlik ve tezgah testi', 'Enjektör', 2400);
  insertPart.run(o3, 'Delphi Enjektör Memesi', 'L321PBC', 'Delphi', 4, 1650, 6);
}

seedInitialData();
seedUsers();

export default db;
