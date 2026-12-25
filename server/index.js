import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import db, { hashPassword, verifyPassword } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function computeOrderTotals(orderId) {
  const order = db.prepare('SELECT discount, vat_rate FROM service_orders WHERE id = ?').get(orderId);
  if (!order) return { laborTotal: 0, partsTotal: 0, subtotal: 0, vatAmount: 0, grandTotal: 0 };

  const opSum = db
    .prepare('SELECT COALESCE(SUM(labor_cost), 0) AS total FROM service_operations WHERE service_order_id = ?')
    .get(orderId);
  const partSum = db
    .prepare('SELECT COALESCE(SUM(quantity * unit_price), 0) AS total FROM replaced_parts WHERE service_order_id = ?')
    .get(orderId);

  const laborTotal = Number(opSum?.total || 0);
  const partsTotal = Number(partSum?.total || 0);
  const discount = Number(order.discount || 0);
  const subtotal = Math.max(0, laborTotal + partsTotal - discount);
  const vatRate = Number(order.vat_rate || 0);
  const vatAmount = subtotal * (vatRate / 100);
  const grandTotal = subtotal + vatAmount;

  return { laborTotal, partsTotal, subtotal, vatAmount, grandTotal };
}

function hydrateOrder(order) {
  if (!order) return null;
  const operations = db
    .prepare('SELECT * FROM service_operations WHERE service_order_id = ? ORDER BY id ASC')
    .all(order.id);
  const parts = db
    .prepare('SELECT * FROM replaced_parts WHERE service_order_id = ? ORDER BY id ASC')
    .all(order.id);
  const injectorTests = db
    .prepare('SELECT * FROM injector_tests WHERE service_order_id = ? ORDER BY cylinder_no ASC, id ASC')
    .all(order.id);
  const totals = computeOrderTotals(order.id);
  return {
    ...order,
    operations,
    parts,
    injectorTests,
    ...totals,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Ergin Dizel API' });
});

// --- AUTH ---
app.post('/api/auth/login', (req, res) => {
  const { username = '', password = '' } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
  }
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO auth_sessions (token, user_id) VALUES (?, ?)').run(token, user.id);
  res.json({
    token,
    user: { id: user.id, username: user.username, display_name: user.display_name, role: user.role },
  });
});

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });

  const session = db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.role
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  if (!session) return res.status(401).json({ error: 'Oturum süresi doldu, tekrar giriş yapın.' });
  req.user = session;
  req.authToken = token;
  next();
}

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  db.prepare('DELETE FROM auth_sessions WHERE token = ?').run(req.authToken);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const { currentPassword = '', newPassword = '' } = req.body;
  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'Yeni şifre en az 4 karakter olmalıdır.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Mevcut şifreniz hatalı.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), user.id);
  res.json({ ok: true });
});

app.use('/api', (req, res, next) => {
  if (req.path === '/health' || req.path.startsWith('/auth/')) return next();
  return requireAuth(req, res, next);
});

app.get('/api/dashboard', (_req, res) => {
  const customerCount = db.prepare('SELECT COUNT(*) AS count FROM customers').get().count;
  const vehicleCount = db.prepare('SELECT COUNT(*) AS count FROM vehicles').get().count;
  const activeOrders = db
    .prepare("SELECT COUNT(*) AS count FROM service_orders WHERE status != 'Teslim Edildi'")
    .get().count;
  const readyOrders = db
    .prepare("SELECT COUNT(*) AS count FROM service_orders WHERE status = 'Teslime Hazır'")
    .get().count;

  const allOrders = db.prepare(`
    SELECT o.*, c.name AS customer_name, c.phone AS customer_phone,
           v.plate, v.brand, v.model, v.fuel_system
    FROM service_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN vehicles v ON v.id = o.vehicle_id
    ORDER BY o.entry_date DESC, o.id DESC
  `).all();

  let totalRevenue = 0;
  let totalPendingPayment = 0;
  const hydratedRecent = allOrders.map((o) => {
    const totals = computeOrderTotals(o.id);
    totalRevenue += totals.grandTotal;
    totalPendingPayment += Math.max(0, totals.grandTotal - Number(o.paid_amount || 0));
    return { ...o, ...totals };
  });

  res.json({
    stats: {
      customerCount,
      vehicleCount,
      activeOrders,
      readyOrders,
      totalOrders: allOrders.length,
      totalRevenue,
      totalPendingPayment,
    },
    recentOrders: hydratedRecent.slice(0, 8),
  });
});

// --- CUSTOMERS ---
app.get('/api/customers', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const customers = db.prepare('SELECT * FROM customers ORDER BY id DESC').all();

  const result = customers
    .map((c) => {
      const vehicles = db.prepare('SELECT * FROM vehicles WHERE customer_id = ? ORDER BY id DESC').all(c.id);
      const orderStats = db
        .prepare(
          'SELECT COUNT(*) AS order_count, MAX(entry_date) AS last_visit FROM service_orders WHERE customer_id = ?'
        )
        .get(c.id);
      return {
        ...c,
        vehicles,
        order_count: orderStats?.order_count || 0,
        last_visit: orderStats?.last_visit || null,
      };
    })
    .filter((c) => {
      if (!q) return true;
      const inCustomer =
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.tax_id || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q);
      const inVehicles = c.vehicles.some(
        (v) =>
          v.plate.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q)
      );
      return inCustomer || inVehicles;
    });

  res.json(result);
});

app.get('/api/customers/:id', (req, res) => {
  const id = Number(req.params.id);
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  if (!customer) return res.status(404).json({ error: 'Müşteri bulunamadı' });

  const vehicles = db.prepare('SELECT * FROM vehicles WHERE customer_id = ? ORDER BY id DESC').all(id);
  const ordersRaw = db
    .prepare(`
      SELECT o.*, v.plate, v.brand, v.model, v.fuel_system
      FROM service_orders o
      JOIN vehicles v ON v.id = o.vehicle_id
      WHERE o.customer_id = ?
      ORDER BY o.entry_date DESC, o.id DESC
    `)
    .all(id);

  const orders = ordersRaw.map(hydrateOrder);

  res.json({ ...customer, vehicles, orders });
});

app.post('/api/customers', (req, res) => {
  const { name, phone, email = '', tax_id = '', address = '', notes = '', vehicle } = req.body;
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Müşteri adı ve telefon numarası zorunludur.' });
  }

  const info = db
    .prepare('INSERT INTO customers (name, phone, email, tax_id, address, notes) VALUES (?, ?, ?, ?, ?, ?)')
    .run(name.trim(), phone.trim(), email.trim(), tax_id.trim(), address.trim(), notes.trim());

  const customerId = info.lastInsertRowid;

  let createdVehicle = null;
  if (vehicle && vehicle.plate?.trim() && vehicle.brand?.trim() && vehicle.model?.trim()) {
    const vInfo = db
      .prepare(
        'INSERT INTO vehicles (customer_id, plate, brand, model, year, engine_code, fuel_system, vin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        customerId,
        vehicle.plate.trim().toUpperCase(),
        vehicle.brand.trim(),
        vehicle.model.trim(),
        (vehicle.year || '').trim(),
        (vehicle.engine_code || '').trim(),
        (vehicle.fuel_system || 'Bosch Common Rail').trim(),
        (vehicle.vin || '').trim().toUpperCase()
      );
    createdVehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(vInfo.lastInsertRowid);
  }

  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
  res.status(201).json({
    ...customer,
    vehicles: createdVehicle ? [createdVehicle] : [],
    order_count: 0,
    last_visit: null,
  });
});

app.put('/api/customers/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, phone, email = '', tax_id = '', address = '', notes = '' } = req.body;
  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Müşteri adı ve telefon numarası zorunludur.' });
  }

  const result = db
    .prepare('UPDATE customers SET name = ?, phone = ?, email = ?, tax_id = ?, address = ?, notes = ? WHERE id = ?')
    .run(name.trim(), phone.trim(), email.trim(), tax_id.trim(), address.trim(), notes.trim(), id);

  if (result.changes === 0) return res.status(404).json({ error: 'Müşteri bulunamadı' });
  res.json(db.prepare('SELECT * FROM customers WHERE id = ?').get(id));
});

app.delete('/api/customers/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM customers WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Müşteri bulunamadı' });
  res.json({ ok: true });
});

// --- VEHICLES ---
app.post('/api/customers/:id/vehicles', (req, res) => {
  const customerId = Number(req.params.id);
  const customer = db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId);
  if (!customer) return res.status(404).json({ error: 'Müşteri bulunamadı' });

  const { plate, brand, model, year = '', engine_code = '', fuel_system = 'Bosch Common Rail', vin = '' } = req.body;
  if (!plate?.trim() || !brand?.trim() || !model?.trim()) {
    return res.status(400).json({ error: 'Plaka, marka ve model zorunludur.' });
  }

  const info = db
    .prepare(
      'INSERT INTO vehicles (customer_id, plate, brand, model, year, engine_code, fuel_system, vin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      customerId,
      plate.trim().toUpperCase(),
      brand.trim(),
      model.trim(),
      year.trim(),
      engine_code.trim(),
      fuel_system.trim(),
      vin.trim().toUpperCase()
    );

  res.status(201).json(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(info.lastInsertRowid));
});

app.put('/api/vehicles/:id', (req, res) => {
  const id = Number(req.params.id);
  const { plate, brand, model, year = '', engine_code = '', fuel_system = 'Bosch Common Rail', vin = '' } = req.body;
  if (!plate?.trim() || !brand?.trim() || !model?.trim()) {
    return res.status(400).json({ error: 'Plaka, marka ve model zorunludur.' });
  }

  const result = db
    .prepare(
      'UPDATE vehicles SET plate = ?, brand = ?, model = ?, year = ?, engine_code = ?, fuel_system = ?, vin = ? WHERE id = ?'
    )
    .run(
      plate.trim().toUpperCase(),
      brand.trim(),
      model.trim(),
      year.trim(),
      engine_code.trim(),
      fuel_system.trim(),
      vin.trim().toUpperCase(),
      id
    );

  if (result.changes === 0) return res.status(404).json({ error: 'Araç bulunamadı' });
  res.json(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id));
});

app.delete('/api/vehicles/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Araç bulunamadı' });
  res.json({ ok: true });
});

// --- SERVICE ORDERS ---
app.get('/api/orders', (req, res) => {
  const status = String(req.query.status || '').trim();
  const q = String(req.query.q || '').trim().toLowerCase();

  let sql = `
    SELECT o.*, c.name AS customer_name, c.phone AS customer_phone,
           v.plate, v.brand, v.model, v.fuel_system
    FROM service_orders o
    JOIN customers c ON c.id = o.customer_id
    JOIN vehicles v ON v.id = o.vehicle_id
    ORDER BY o.entry_date DESC, o.id DESC
  `;
  const rows = db.prepare(sql).all();

  const filtered = rows
    .filter((o) => {
      if (status && status !== 'Tümü' && o.status !== status) return false;
      if (!q) return true;
      return (
        o.order_no.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.plate.toLowerCase().includes(q) ||
        o.brand.toLowerCase().includes(q) ||
        o.model.toLowerCase().includes(q)
      );
    })
    .map(hydrateOrder);

  res.json(filtered);
});

app.get('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone, c.address AS customer_address, c.tax_id AS customer_tax_id,
             v.plate, v.brand, v.model, v.year, v.engine_code, v.fuel_system, v.vin
      FROM service_orders o
      JOIN customers c ON c.id = o.customer_id
      JOIN vehicles v ON v.id = o.vehicle_id
      WHERE o.id = ?
    `)
    .get(id);

  if (!row) return res.status(404).json({ error: 'Servis kaydı bulunamadı' });
  res.json(hydrateOrder(row));
});

app.post('/api/orders', (req, res) => {
  const {
    customer_id,
    vehicle_id,
    status = 'Beklemede',
    mileage = 0,
    complaints = '',
    diagnosis = '',
    technician_notes = '',
    discount = 0,
    vat_rate = 0,
    payment_status = 'Ödenmedi',
    paid_amount = 0,
    operations = [],
    parts = [],
  } = req.body;

  if (!customer_id || !vehicle_id) {
    return res.status(400).json({ error: 'Müşteri ve araç seçimi zorunludur.' });
  }

  const year = new Date().getFullYear();
  const lastOrder = db
    .prepare('SELECT id FROM service_orders ORDER BY id DESC LIMIT 1')
    .get();
  const nextNum = (lastOrder?.id || 0) + 1;
  const order_no = `ED-${year}-${String(nextNum).padStart(4, '0')}`;

  const info = db
    .prepare(`
      INSERT INTO service_orders (
        order_no, customer_id, vehicle_id, status, mileage, complaints, diagnosis,
        technician_notes, discount, vat_rate, payment_status, paid_amount
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      order_no,
      Number(customer_id),
      Number(vehicle_id),
      status,
      Number(mileage || 0),
      complaints.trim(),
      diagnosis.trim(),
      technician_notes.trim(),
      Number(discount || 0),
      Number(vat_rate || 0),
      payment_status,
      Number(paid_amount || 0)
    );

  const orderId = info.lastInsertRowid;

  const insertOp = db.prepare(
    'INSERT INTO service_operations (service_order_id, title, description, category, labor_cost) VALUES (?, ?, ?, ?, ?)'
  );
  for (const op of operations) {
    if (op.title?.trim()) {
      insertOp.run(
        orderId,
        op.title.trim(),
        (op.description || '').trim(),
        op.category || 'Enjektör',
        Number(op.labor_cost || 0)
      );
    }
  }

  const insertPart = db.prepare(
    'INSERT INTO replaced_parts (service_order_id, part_name, part_code, brand, quantity, unit_price, warranty_months) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (const p of parts) {
    if (p.part_name?.trim()) {
      insertPart.run(
        orderId,
        p.part_name.trim(),
        (p.part_code || '').trim(),
        (p.brand || '').trim(),
        Number(p.quantity || 1),
        Number(p.unit_price || 0),
        Number(p.warranty_months ?? 6)
      );
    }
  }

  const created = db
    .prepare(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone,
             v.plate, v.brand, v.model, v.fuel_system
      FROM service_orders o
      JOIN customers c ON c.id = o.customer_id
      JOIN vehicles v ON v.id = o.vehicle_id
      WHERE o.id = ?
    `)
    .get(orderId);

  res.status(201).json(hydrateOrder(created));
});

app.put('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM service_orders WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Servis kaydı bulunamadı' });

  const {
    status = existing.status,
    mileage = existing.mileage,
    complaints = existing.complaints,
    diagnosis = existing.diagnosis,
    technician_notes = existing.technician_notes,
    discount = existing.discount,
    vat_rate = existing.vat_rate,
    payment_status = existing.payment_status,
    paid_amount = existing.paid_amount,
    delivery_date = existing.delivery_date,
  } = req.body;

  let finalDeliveryDate = delivery_date;
  if (status === 'Teslim Edildi' && !finalDeliveryDate) {
    finalDeliveryDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
  }

  db.prepare(`
    UPDATE service_orders SET
      status = ?, mileage = ?, complaints = ?, diagnosis = ?, technician_notes = ?,
      discount = ?, vat_rate = ?, payment_status = ?, paid_amount = ?, delivery_date = ?,
      updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(
    status,
    Number(mileage || 0),
    complaints,
    diagnosis,
    technician_notes,
    Number(discount || 0),
    Number(vat_rate || 0),
    payment_status,
    Number(paid_amount || 0),
    finalDeliveryDate,
    id
  );

  const updated = db
    .prepare(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone, c.address AS customer_address, c.tax_id AS customer_tax_id,
             v.plate, v.brand, v.model, v.year, v.engine_code, v.fuel_system, v.vin
      FROM service_orders o
      JOIN customers c ON c.id = o.customer_id
      JOIN vehicles v ON v.id = o.vehicle_id
      WHERE o.id = ?
    `)
    .get(id);

  res.json(hydrateOrder(updated));
});

app.delete('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM service_orders WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Servis kaydı bulunamadı' });
  res.json({ ok: true });
});

// --- OPERATIONS ---
app.post('/api/orders/:id/operations', (req, res) => {
  const orderId = Number(req.params.id);
  const { title, description = '', category = 'Enjektör', labor_cost = 0 } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'İşlem adı zorunludur.' });

  const info = db
    .prepare(
      'INSERT INTO service_operations (service_order_id, title, description, category, labor_cost) VALUES (?, ?, ?, ?, ?)'
    )
    .run(orderId, title.trim(), description.trim(), category, Number(labor_cost || 0));

  res.status(201).json(db.prepare('SELECT * FROM service_operations WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/operations/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM service_operations WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'İşlem bulunamadı' });
  res.json({ ok: true });
});

// --- REPLACED PARTS ---
app.post('/api/orders/:id/parts', (req, res) => {
  const orderId = Number(req.params.id);
  const { part_name, part_code = '', brand = '', quantity = 1, unit_price = 0, warranty_months = 6 } = req.body;
  if (!part_name?.trim()) return res.status(400).json({ error: 'Parça adı zorunludur.' });

  const info = db
    .prepare(
      'INSERT INTO replaced_parts (service_order_id, part_name, part_code, brand, quantity, unit_price, warranty_months) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      orderId,
      part_name.trim(),
      part_code.trim(),
      brand.trim(),
      Number(quantity || 1),
      Number(unit_price || 0),
      Number(warranty_months ?? 6)
    );

  res.status(201).json(db.prepare('SELECT * FROM replaced_parts WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/parts/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM replaced_parts WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Parça bulunamadı' });
  res.json({ ok: true });
});

// --- INJECTOR TESTS ---
app.post('/api/orders/:id/injector-tests', (req, res) => {
  const orderId = Number(req.params.id);
  const {
    cylinder_no = 1,
    ima_code = '',
    full_load = '',
    idle_value = '',
    return_flow = '',
    result = 'Normal',
  } = req.body;

  const info = db
    .prepare(
      'INSERT INTO injector_tests (service_order_id, cylinder_no, ima_code, full_load, idle_value, return_flow, result) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      orderId,
      Number(cylinder_no || 1),
      ima_code.trim(),
      full_load.trim(),
      idle_value.trim(),
      return_flow.trim(),
      result
    );

  res.status(201).json(db.prepare('SELECT * FROM injector_tests WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/injector-tests/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM injector_tests WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Test kaydı bulunamadı' });
  res.json({ ok: true });
});

// --- CARI HESAPLAR & TAHSILAT ---
app.get('/api/cari', (_req, res) => {
  const customers = db.prepare('SELECT * FROM customers ORDER BY name ASC').all();
  const orders = db.prepare('SELECT * FROM service_orders ORDER BY entry_date DESC').all();
  const payments = db
    .prepare(
      `SELECT p.*, c.name AS customer_name, o.order_no
       FROM payments p
       JOIN customers c ON c.id = p.customer_id
       LEFT JOIN service_orders o ON o.id = p.service_order_id
       ORDER BY p.payment_date DESC, p.id DESC`
    )
    .all();

  let totalReceivable = 0;
  let totalCollected = 0;

  const accounts = customers.map((c) => {
    const custOrders = orders.filter((o) => o.customer_id === c.id);
    const custPayments = payments.filter((p) => p.customer_id === c.id);

    let totalDebt = 0;
    let orderPaidSum = 0;
    const openOrders = [];

    for (const o of custOrders) {
      const totals = computeOrderTotals(o.id);
      totalDebt += totals.grandTotal;
      orderPaidSum += Number(o.paid_amount || 0);
      const remaining = Math.max(0, totals.grandTotal - Number(o.paid_amount || 0));
      if (remaining > 0) {
        openOrders.push({
          id: o.id,
          order_no: o.order_no,
          grandTotal: totals.grandTotal,
          paid_amount: Number(o.paid_amount || 0),
          remaining,
        });
      }
    }

    // Include unlinked general payments in customer's totalPaid
    const unlinkedPaid = custPayments
      .filter((p) => !p.service_order_id)
      .reduce((s, p) => s + Number(p.amount || 0), 0);

    const totalPaid = orderPaidSum + unlinkedPaid;
    const balance = Math.max(0, totalDebt - totalPaid);

    totalReceivable += totalDebt;
    totalCollected += totalPaid;

    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      orderCount: custOrders.length,
      totalDebt,
      totalPaid,
      balance,
      lastPaymentDate: custPayments[0]?.payment_date || null,
      openOrders,
    };
  });

  res.json({
    summary: {
      totalReceivable,
      totalCollected,
      totalBalance: Math.max(0, totalReceivable - totalCollected),
      debtorCount: accounts.filter((a) => a.balance > 0).length,
    },
    accounts,
    recentPayments: payments.slice(0, 30),
  });
});

app.post('/api/payments', (req, res) => {
  const { customer_id, service_order_id = null, amount, method = 'Nakit', note = '' } = req.body;
  const numAmount = Number(amount || 0);
  if (!customer_id || numAmount <= 0) {
    return res.status(400).json({ error: 'Müşteri ve geçerli bir tutar zorunludur.' });
  }

  const orderId = service_order_id ? Number(service_order_id) : null;
  const info = db
    .prepare('INSERT INTO payments (customer_id, service_order_id, amount, method, note) VALUES (?, ?, ?, ?, ?)')
    .run(Number(customer_id), orderId, numAmount, method, note.trim());

  if (orderId) {
    const order = db.prepare('SELECT * FROM service_orders WHERE id = ?').get(orderId);
    if (order) {
      const totals = computeOrderTotals(orderId);
      const newPaid = Number(order.paid_amount || 0) + numAmount;
      const newStatus = newPaid >= totals.grandTotal ? 'Ödendi' : 'Kısmi Ödeme';
      db.prepare(
        "UPDATE service_orders SET paid_amount = ?, payment_status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
      ).run(newPaid, newStatus, orderId);
    }
  }

  const created = db
    .prepare(
      `SELECT p.*, c.name AS customer_name, o.order_no
       FROM payments p
       JOIN customers c ON c.id = p.customer_id
       LEFT JOIN service_orders o ON o.id = p.service_order_id
       WHERE p.id = ?`
    )
    .get(info.lastInsertRowid);

  res.status(201).json(created);
});

app.delete('/api/payments/:id', (req, res) => {
  const id = Number(req.params.id);
  const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(id);
  if (!payment) return res.status(404).json({ error: 'Tahsilat kaydı bulunamadı' });

  if (payment.service_order_id) {
    const order = db.prepare('SELECT * FROM service_orders WHERE id = ?').get(payment.service_order_id);
    if (order) {
      const totals = computeOrderTotals(order.id);
      const newPaid = Math.max(0, Number(order.paid_amount || 0) - Number(payment.amount || 0));
      const newStatus = newPaid <= 0 ? 'Ödenmedi' : newPaid >= totals.grandTotal ? 'Ödendi' : 'Kısmi Ödeme';
      db.prepare(
        "UPDATE service_orders SET paid_amount = ?, payment_status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
      ).run(newPaid, newStatus, order.id);
    }
  }

  db.prepare('DELETE FROM payments WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Serve static build in production
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Ergin Dizel API sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor.`);
});
