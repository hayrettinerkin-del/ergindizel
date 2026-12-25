import type {
  AuthUser,
  CariAccount,
  CariData,
  Customer,
  CustomerDetail,
  DashboardData,
  InjectorTest,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  ReplacedPart,
  ServiceOperation,
  ServiceOrder,
  Vehicle,
} from './types';

const STORAGE_KEY = 'ergin_dizel_demo_db_v3';
const AUTH_PASS_KEY = 'ergin_dizel_demo_pass_v1';

interface DemoStore {
  nextCustomerId: number;
  nextVehicleId: number;
  nextOrderId: number;
  nextOpId: number;
  nextPartId: number;
  nextInjectorId: number;
  nextPaymentId: number;
  customers: Customer[];
  vehicles: Vehicle[];
  orders: Omit<ServiceOrder, 'operations' | 'parts' | 'injectorTests' | 'laborTotal' | 'partsTotal' | 'subtotal' | 'vatAmount' | 'grandTotal'>[];
  operations: ServiceOperation[];
  parts: ReplacedPart[];
  injectorTests: InjectorTest[];
  payments: PaymentRecord[];
}

function getInitialStore(): DemoStore {
  return {
    nextCustomerId: 4,
    nextVehicleId: 4,
    nextOrderId: 4,
    nextOpId: 6,
    nextPartId: 6,
    nextInjectorId: 5,
    nextPaymentId: 3,
    customers: [
      {
        id: 1,
        name: 'Ahmet Yılmaz (Yılmaz Lojistik)',
        phone: '0533 412 88 90',
        email: 'ahmet@yilmazlojistik.com',
        tax_id: '1234567890',
        address: 'Sultangazi / İstanbul',
        notes: 'Düzenli filo müşterisi, 3 ticari aracı mevcut.',
        created_at: '2026-12-20 09:00:00',
      },
      {
        id: 2,
        name: 'Mehmet Kaya',
        phone: '0542 715 33 19',
        email: '',
        tax_id: '',
        address: 'Gaziosmanpaşa / İstanbul',
        notes: '',
        created_at: '2026-12-16 10:30:00',
      },
      {
        id: 3,
        name: 'Serkan Demir (Demir İnşaat)',
        phone: '0535 901 64 12',
        email: 'serkan@demirinsaat.com.tr',
        tax_id: '9876543210',
        address: 'Arnavutköy / İstanbul',
        notes: 'Şantiye aracı, acil öncelikli.',
        created_at: '2026-12-21 14:00:00',
      },
    ],
    vehicles: [
      {
        id: 1,
        customer_id: 1,
        plate: '34 YLM 418',
        brand: 'Ford',
        model: 'Transit 350L',
        year: '2020',
        engine_code: '2.0 EcoBlue',
        fuel_system: 'Siemens / VDO Common Rail',
        vin: 'WF0XXXTTGXLA12345',
        created_at: '2026-12-20 09:00:00',
      },
      {
        id: 2,
        customer_id: 2,
        plate: '34 KYA 802',
        brand: 'Fiat',
        model: 'Ducato 2.3',
        year: '2019',
        engine_code: '2.3 MultiJet',
        fuel_system: 'Bosch Common Rail',
        vin: 'ZFA25000002L98765',
        created_at: '2026-12-16 10:30:00',
      },
      {
        id: 3,
        customer_id: 3,
        plate: '34 DMR 109',
        brand: 'Renault',
        model: 'Master',
        year: '2021',
        engine_code: '2.3 dCi',
        fuel_system: 'Delphi Common Rail',
        vin: '',
        created_at: '2026-12-21 14:00:00',
      },
    ],
    orders: [
      {
        id: 1,
        order_no: 'ED-2026-0001',
        customer_id: 1,
        vehicle_id: 1,
        status: 'Revizyon / Onarım',
        mileage: 184500,
        complaints: 'Sabahları geç çalışma, rölantide sarsıntı ve siyah duman atma.',
        diagnosis: '4 adet enjektör test tezgahında kontrol edildi. 2 ve 3 numaralı enjektörlerde geri dönüş kaçağı yüksek.',
        technician_notes: 'Yakıt deposu ve yakıt filtresi de kontrol edildi, temiz.',
        discount: 0,
        vat_rate: 20,
        payment_status: 'Kısmi Ödeme',
        paid_amount: 5000,
        entry_date: '2026-12-20 09:30:00',
        delivery_date: '',
        created_at: '2026-12-20 09:30:00',
        updated_at: '2026-12-20 09:30:00',
      },
      {
        id: 2,
        order_no: 'ED-2026-0002',
        customer_id: 2,
        vehicle_id: 2,
        status: 'Teslim Edildi',
        mileage: 241200,
        complaints: 'Çekiş düşüklüğü, yokuşta bayılma ve yüksek yakıt tüketimi.',
        diagnosis: 'Yüksek basınç pompası basınç düşürücü valf arızası ve turbo geometrisinde kurum birikimi.',
        technician_notes: 'Yol testi yapıldı, çekiş normale döndü.',
        discount: 500,
        vat_rate: 0,
        payment_status: 'Ödendi',
        paid_amount: 13700,
        entry_date: '2026-12-16 11:00:00',
        delivery_date: '2026-12-17 16:45:00',
        created_at: '2026-12-16 11:00:00',
        updated_at: '2026-12-17 16:45:00',
      },
      {
        id: 3,
        order_no: 'ED-2026-0003',
        customer_id: 3,
        vehicle_id: 3,
        status: 'Teslime Hazır',
        mileage: 132800,
        complaints: 'Motor arıza lambası yanıyor, araç korumaya geçiyor.',
        diagnosis: 'Delphi enjektör memelerinde tıkanıklık tespit edildi. Ultrasonik temizlik ve meme değişimi yapıldı.',
        technician_notes: 'Müşteri aranıp araç hazır bilgisi verildi.',
        discount: 0,
        vat_rate: 20,
        payment_status: 'Ödenmedi',
        paid_amount: 0,
        entry_date: '2026-12-21 14:15:00',
        delivery_date: '',
        created_at: '2026-12-21 14:15:00',
        updated_at: '2026-12-21 14:15:00',
      },
    ],
    operations: [
      { id: 1, service_order_id: 1, title: 'Common Rail Enjektör Test & Ayar', description: '4 adet enjektör tezgah testi ve kalibrasyonu', category: 'Teşhis / Test', labor_cost: 2000 },
      { id: 2, service_order_id: 1, title: 'Enjektör Revizyon & Kodlama', description: '2 adet enjektör revizyonu ve ECU IMA kodlaması', category: 'Enjektör', labor_cost: 3500 },
      { id: 3, service_order_id: 2, title: 'Yüksek Basınç Pompa Revizyonu', description: 'CP1H pompa söküm, revizyon ve test', category: 'Pompa', labor_cost: 4500 },
      { id: 4, service_order_id: 2, title: 'Turbo Revizyon ve Temizlik', description: 'Değişken geometri temizliği ve balans ayarı', category: 'Turbo', labor_cost: 3800 },
      { id: 5, service_order_id: 3, title: 'Delphi Enjektör Ultrasonik Temizlik & Test', description: '4 adet enjektör temizlik ve tezgah testi', category: 'Enjektör', labor_cost: 2400 },
    ],
    parts: [
      { id: 1, service_order_id: 1, part_name: 'Enjektör Kontrol Valfi', part_code: 'A2C59513556', brand: 'VDO / Continental', quantity: 2, unit_price: 2400, warranty_months: 6 },
      { id: 2, service_order_id: 1, part_name: 'Enjektör Pul & O-Ring Takımı', part_code: 'GK-9920', brand: 'Orjinal', quantity: 4, unit_price: 250, warranty_months: 6 },
      { id: 3, service_order_id: 2, part_name: 'Basınç Regülatörü (DRV Valf)', part_code: '0281002872', brand: 'Bosch', quantity: 1, unit_price: 4200, warranty_months: 12 },
      { id: 4, service_order_id: 2, part_name: 'Mazot Filtresi', part_code: 'PU 9003 z', brand: 'Mann-Filter', quantity: 1, unit_price: 1700, warranty_months: 6 },
      { id: 5, service_order_id: 3, part_name: 'Delphi Enjektör Memesi', part_code: 'L321PBC', brand: 'Delphi', quantity: 4, unit_price: 1650, warranty_months: 6 },
    ],
    injectorTests: [
      { id: 1, service_order_id: 1, cylinder_no: 1, ima_code: '8A2F4C10', full_load: '48.2 mm³', idle_value: '4.1 mm³', return_flow: '18 ml/dk', result: 'Normal' },
      { id: 2, service_order_id: 1, cylinder_no: 2, ima_code: '7B1E9D22', full_load: '39.5 mm³', idle_value: '2.8 mm³', return_flow: '54 ml/dk', result: 'Değişti / Revize' },
      { id: 3, service_order_id: 1, cylinder_no: 3, ima_code: '9C4D2A11', full_load: '41.0 mm³', idle_value: '3.0 mm³', return_flow: '49 ml/dk', result: 'Değişti / Revize' },
      { id: 4, service_order_id: 1, cylinder_no: 4, ima_code: '6F3A8B05', full_load: '47.9 mm³', idle_value: '4.2 mm³', return_flow: '19 ml/dk', result: 'Normal' },
    ],
    payments: [
      { id: 1, customer_id: 1, service_order_id: 1, amount: 5000, method: 'Havale / EFT', note: 'Ön ödeme / kapora', payment_date: '2026-12-20 11:15:00' },
      { id: 2, customer_id: 2, service_order_id: 2, amount: 13700, method: 'Nakit', note: 'Araç teslim tahsilatı', payment_date: '2026-12-17 16:45:00' },
    ],
  };
}

function loadStore(): DemoStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoStore;
  } catch {
    // ignore
  }
  const init = getInitialStore();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
  return init;
}

function saveStore(store: DemoStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function nowStr() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function hydrateOrder(store: DemoStore, o: DemoStore['orders'][0]): ServiceOrder {
  const customer = store.customers.find((c) => c.id === o.customer_id);
  const vehicle = store.vehicles.find((v) => v.id === o.vehicle_id);
  const operations = store.operations.filter((op) => op.service_order_id === o.id);
  const parts = store.parts.filter((p) => p.service_order_id === o.id);
  const injectorTests = (store.injectorTests || [])
    .filter((t) => t.service_order_id === o.id)
    .sort((a, b) => a.cylinder_no - b.cylinder_no);
  const laborTotal = operations.reduce((s, op) => s + Number(op.labor_cost || 0), 0);
  const partsTotal = parts.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.unit_price || 0), 0);
  const subtotal = Math.max(0, laborTotal + partsTotal - Number(o.discount || 0));
  const vatAmount = subtotal * (Number(o.vat_rate || 0) / 100);
  const grandTotal = subtotal + vatAmount;

  return {
    ...o,
    customer_name: customer?.name,
    customer_phone: customer?.phone,
    customer_address: customer?.address,
    customer_tax_id: customer?.tax_id,
    plate: vehicle?.plate,
    brand: vehicle?.brand,
    model: vehicle?.model,
    year: vehicle?.year,
    engine_code: vehicle?.engine_code,
    fuel_system: vehicle?.fuel_system,
    vin: vehicle?.vin,
    operations,
    parts,
    injectorTests,
    laborTotal,
    partsTotal,
    subtotal,
    vatAmount,
    grandTotal,
  };
}

export const demoApi = {
  async login(username: string, password: string): Promise<{ token: string; user: AuthUser }> {
    const savedPass = localStorage.getItem(AUTH_PASS_KEY) || 'ergin2026';
    if (username.trim().toLowerCase() !== 'ergindizel' || password !== savedPass) {
      throw new Error('Kullanıcı adı veya şifre hatalı.');
    }
    const token = 'demo-token-' + Date.now();
    return {
      token,
      user: { id: 1, username: 'ergindizel', display_name: 'Nazif Ergin', role: 'Yönetici' },
    };
  },

  async me(): Promise<{ user: AuthUser }> {
    return {
      user: { id: 1, username: 'ergindizel', display_name: 'Nazif Ergin', role: 'Yönetici' },
    };
  },

  async logout() {
    return { ok: true };
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const savedPass = localStorage.getItem(AUTH_PASS_KEY) || 'ergin2026';
    if (currentPassword !== savedPass) throw new Error('Mevcut şifreniz hatalı.');
    if (newPassword.length < 4) throw new Error('Yeni şifre en az 4 karakter olmalıdır.');
    localStorage.setItem(AUTH_PASS_KEY, newPassword);
    return { ok: true };
  },

  async getDashboard(): Promise<DashboardData> {
    const store = loadStore();
    const hydrated = store.orders
      .map((o) => hydrateOrder(store, o))
      .sort((a, b) => b.entry_date.localeCompare(a.entry_date));

    const totalRevenue = hydrated.reduce((s, o) => s + o.grandTotal, 0);
    const totalPendingPayment = hydrated.reduce(
      (s, o) => s + Math.max(0, o.grandTotal - Number(o.paid_amount || 0)),
      0
    );

    return {
      stats: {
        customerCount: store.customers.length,
        vehicleCount: store.vehicles.length,
        activeOrders: hydrated.filter((o) => o.status !== 'Teslim Edildi').length,
        readyOrders: hydrated.filter((o) => o.status === 'Teslime Hazır').length,
        totalOrders: hydrated.length,
        totalRevenue,
        totalPendingPayment,
      },
      recentOrders: hydrated.slice(0, 8),
    };
  },

  async getCustomers(q = ''): Promise<Customer[]> {
    const store = loadStore();
    const query = q.trim().toLowerCase();
    return [...store.customers]
      .sort((a, b) => b.id - a.id)
      .map((c) => {
        const vehicles = store.vehicles.filter((v) => v.customer_id === c.id);
        const ords = store.orders.filter((o) => o.customer_id === c.id);
        const lastVisit = ords.map((o) => o.entry_date).sort().reverse()[0] || null;
        return { ...c, vehicles, order_count: ords.length, last_visit: lastVisit };
      })
      .filter((c) => {
        if (!query) return true;
        return (
          c.name.toLowerCase().includes(query) ||
          c.phone.toLowerCase().includes(query) ||
          (c.address || '').toLowerCase().includes(query) ||
          c.vehicles.some(
            (v) =>
              v.plate.toLowerCase().includes(query) ||
              v.brand.toLowerCase().includes(query) ||
              v.model.toLowerCase().includes(query)
          )
        );
      });
  },

  async getCustomerDetail(id: number): Promise<CustomerDetail> {
    const store = loadStore();
    const c = store.customers.find((x) => x.id === id);
    if (!c) throw new Error('Müşteri bulunamadı');
    const vehicles = store.vehicles.filter((v) => v.customer_id === id);
    const orders = store.orders
      .filter((o) => o.customer_id === id)
      .map((o) => hydrateOrder(store, o))
      .sort((a, b) => b.entry_date.localeCompare(a.entry_date));
    return { ...c, vehicles, orders };
  },

  async createCustomer(data: {
    name: string;
    phone: string;
    email?: string;
    tax_id?: string;
    address?: string;
    notes?: string;
    vehicle?: Partial<Vehicle>;
  }): Promise<Customer> {
    const store = loadStore();
    const customer: Customer = {
      id: store.nextCustomerId++,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: (data.email || '').trim(),
      tax_id: (data.tax_id || '').trim(),
      address: (data.address || '').trim(),
      notes: (data.notes || '').trim(),
      created_at: nowStr(),
    };
    store.customers.push(customer);

    const vehicles: Vehicle[] = [];
    if (data.vehicle?.plate?.trim() && data.vehicle?.brand?.trim() && data.vehicle?.model?.trim()) {
      const v: Vehicle = {
        id: store.nextVehicleId++,
        customer_id: customer.id,
        plate: data.vehicle.plate.trim().toUpperCase(),
        brand: data.vehicle.brand.trim(),
        model: data.vehicle.model.trim(),
        year: (data.vehicle.year || '').trim(),
        engine_code: (data.vehicle.engine_code || '').trim(),
        fuel_system: (data.vehicle.fuel_system || 'Bosch Common Rail').trim(),
        vin: (data.vehicle.vin || '').trim().toUpperCase(),
        created_at: nowStr(),
      };
      store.vehicles.push(v);
      vehicles.push(v);
    }

    saveStore(store);
    return { ...customer, vehicles, order_count: 0, last_visit: null };
  },

  async updateCustomer(id: number, data: Partial<Customer>): Promise<Customer> {
    const store = loadStore();
    const idx = store.customers.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Müşteri bulunamadı');
    store.customers[idx] = { ...store.customers[idx], ...data };
    saveStore(store);
    return store.customers[idx];
  },

  async deleteCustomer(id: number) {
    const store = loadStore();
    store.customers = store.customers.filter((c) => c.id !== id);
    store.vehicles = store.vehicles.filter((v) => v.customer_id !== id);
    const removedOrderIds = new Set(store.orders.filter((o) => o.customer_id === id).map((o) => o.id));
    store.orders = store.orders.filter((o) => o.customer_id !== id);
    store.operations = store.operations.filter((op) => !removedOrderIds.has(op.service_order_id));
    store.parts = store.parts.filter((p) => !removedOrderIds.has(p.service_order_id));
    saveStore(store);
    return { ok: true };
  },

  async addVehicle(customerId: number, data: Partial<Vehicle>): Promise<Vehicle> {
    const store = loadStore();
    const v: Vehicle = {
      id: store.nextVehicleId++,
      customer_id: customerId,
      plate: (data.plate || '').trim().toUpperCase(),
      brand: (data.brand || '').trim(),
      model: (data.model || '').trim(),
      year: (data.year || '').trim(),
      engine_code: (data.engine_code || '').trim(),
      fuel_system: (data.fuel_system || 'Bosch Common Rail').trim(),
      vin: (data.vin || '').trim().toUpperCase(),
      created_at: nowStr(),
    };
    store.vehicles.push(v);
    saveStore(store);
    return v;
  },

  async updateVehicle(id: number, data: Partial<Vehicle>): Promise<Vehicle> {
    const store = loadStore();
    const idx = store.vehicles.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Araç bulunamadı');
    store.vehicles[idx] = { ...store.vehicles[idx], ...data };
    saveStore(store);
    return store.vehicles[idx];
  },

  async deleteVehicle(id: number) {
    const store = loadStore();
    store.vehicles = store.vehicles.filter((v) => v.id !== id);
    store.orders = store.orders.filter((o) => o.vehicle_id !== id);
    saveStore(store);
    return { ok: true };
  },

  async getOrders(params?: { status?: string; q?: string }): Promise<ServiceOrder[]> {
    const store = loadStore();
    const status = (params?.status || '').trim();
    const q = (params?.q || '').trim().toLowerCase();
    return store.orders
      .map((o) => hydrateOrder(store, o))
      .filter((o) => {
        if (status && status !== 'Tümü' && o.status !== status) return false;
        if (!q) return true;
        return (
          o.order_no.toLowerCase().includes(q) ||
          (o.customer_name || '').toLowerCase().includes(q) ||
          (o.customer_phone || '').toLowerCase().includes(q) ||
          (o.plate || '').toLowerCase().includes(q) ||
          (o.brand || '').toLowerCase().includes(q) ||
          (o.model || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.entry_date.localeCompare(a.entry_date));
  },

  async getOrder(id: number): Promise<ServiceOrder> {
    const store = loadStore();
    const o = store.orders.find((x) => x.id === id);
    if (!o) throw new Error('Servis kaydı bulunamadı');
    return hydrateOrder(store, o);
  },

  async createOrder(data: {
    customer_id: number;
    vehicle_id: number;
    mileage?: number;
    complaints?: string;
    diagnosis?: string;
    status?: string;
  }): Promise<ServiceOrder> {
    const store = loadStore();
    const id = store.nextOrderId++;
    const year = new Date().getFullYear();
    const order_no = `ED-${year}-${String(id).padStart(4, '0')}`;
    const now = nowStr();
    const newOrder = {
      id,
      order_no,
      customer_id: Number(data.customer_id),
      vehicle_id: Number(data.vehicle_id),
      status: (data.status || 'Beklemede') as OrderStatus,
      mileage: Number(data.mileage || 0),
      complaints: (data.complaints || '').trim(),
      diagnosis: (data.diagnosis || '').trim(),
      technician_notes: '',
      discount: 0,
      vat_rate: 0,
      payment_status: 'Ödenmedi' as PaymentStatus,
      paid_amount: 0,
      entry_date: now,
      delivery_date: '',
      created_at: now,
      updated_at: now,
    };
    store.orders.push(newOrder);
    saveStore(store);
    return hydrateOrder(store, newOrder);
  },

  async updateOrder(id: number, data: Partial<ServiceOrder>): Promise<ServiceOrder> {
    const store = loadStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('Servis kaydı bulunamadı');
    const prev = store.orders[idx];
    const delivery_date =
      data.status === 'Teslim Edildi' && !prev.delivery_date ? nowStr() : data.delivery_date ?? prev.delivery_date;
    store.orders[idx] = {
      ...prev,
      status: (data.status ?? prev.status) as OrderStatus,
      mileage: data.mileage ?? prev.mileage,
      complaints: data.complaints ?? prev.complaints,
      diagnosis: data.diagnosis ?? prev.diagnosis,
      technician_notes: data.technician_notes ?? prev.technician_notes,
      discount: data.discount ?? prev.discount,
      vat_rate: data.vat_rate ?? prev.vat_rate,
      payment_status: (data.payment_status ?? prev.payment_status) as PaymentStatus,
      paid_amount: data.paid_amount ?? prev.paid_amount,
      delivery_date,
      updated_at: nowStr(),
    };
    saveStore(store);
    return hydrateOrder(store, store.orders[idx]);
  },

  async deleteOrder(id: number) {
    const store = loadStore();
    store.orders = store.orders.filter((o) => o.id !== id);
    store.operations = store.operations.filter((op) => op.service_order_id !== id);
    store.parts = store.parts.filter((p) => p.service_order_id !== id);
    saveStore(store);
    return { ok: true };
  },

  async addOperation(orderId: number, data: Partial<ServiceOperation>): Promise<ServiceOperation> {
    const store = loadStore();
    const op: ServiceOperation = {
      id: store.nextOpId++,
      service_order_id: orderId,
      title: (data.title || '').trim(),
      description: (data.description || '').trim(),
      category: data.category || 'Enjektör',
      labor_cost: Number(data.labor_cost || 0),
    };
    store.operations.push(op);
    saveStore(store);
    return op;
  },

  async deleteOperation(id: number) {
    const store = loadStore();
    store.operations = store.operations.filter((op) => op.id !== id);
    saveStore(store);
    return { ok: true };
  },

  async addPart(orderId: number, data: Partial<ReplacedPart>): Promise<ReplacedPart> {
    const store = loadStore();
    const part: ReplacedPart = {
      id: store.nextPartId++,
      service_order_id: orderId,
      part_name: (data.part_name || '').trim(),
      part_code: (data.part_code || '').trim(),
      brand: (data.brand || '').trim(),
      quantity: Number(data.quantity || 1),
      unit_price: Number(data.unit_price || 0),
      warranty_months: Number(data.warranty_months ?? 6),
    };
    store.parts.push(part);
    saveStore(store);
    return part;
  },

  async deletePart(id: number) {
    const store = loadStore();
    store.parts = store.parts.filter((p) => p.id !== id);
    saveStore(store);
    return { ok: true };
  },

  async addInjectorTest(orderId: number, data: Partial<InjectorTest>): Promise<InjectorTest> {
    const store = loadStore();
    if (!store.injectorTests) store.injectorTests = [];
    const t: InjectorTest = {
      id: (store.nextInjectorId = (store.nextInjectorId || 1) + 1),
      service_order_id: orderId,
      cylinder_no: Number(data.cylinder_no || 1),
      ima_code: (data.ima_code || '').trim(),
      full_load: (data.full_load || '').trim(),
      idle_value: (data.idle_value || '').trim(),
      return_flow: (data.return_flow || '').trim(),
      result: data.result || 'Normal',
    };
    store.injectorTests.push(t);
    saveStore(store);
    return t;
  },

  async deleteInjectorTest(id: number) {
    const store = loadStore();
    store.injectorTests = (store.injectorTests || []).filter((t) => t.id !== id);
    saveStore(store);
    return { ok: true };
  },

  async getCari(): Promise<CariData> {
    const store = loadStore();
    const payments = [...(store.payments || [])]
      .map((p) => {
        const c = store.customers.find((x) => x.id === p.customer_id);
        const o = p.service_order_id ? store.orders.find((x) => x.id === p.service_order_id) : null;
        return { ...p, customer_name: c?.name, order_no: o?.order_no || null };
      })
      .sort((a, b) => b.payment_date.localeCompare(a.payment_date));

    let totalReceivable = 0;
    let totalCollected = 0;

    const accounts: CariAccount[] = [...store.customers]
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
      .map((c) => {
        const custOrders = store.orders.filter((o) => o.customer_id === c.id).map((o) => hydrateOrder(store, o));
        const custPayments = payments.filter((p) => p.customer_id === c.id);

        let totalDebt = 0;
        let orderPaidSum = 0;
        const openOrders: CariAccount['openOrders'] = [];

        for (const o of custOrders) {
          totalDebt += o.grandTotal;
          orderPaidSum += Number(o.paid_amount || 0);
          const remaining = Math.max(0, o.grandTotal - Number(o.paid_amount || 0));
          if (remaining > 0) {
            openOrders.push({
              id: o.id,
              order_no: o.order_no,
              grandTotal: o.grandTotal,
              paid_amount: Number(o.paid_amount || 0),
              remaining,
            });
          }
        }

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

    return {
      summary: {
        totalReceivable,
        totalCollected,
        totalBalance: Math.max(0, totalReceivable - totalCollected),
        debtorCount: accounts.filter((a) => a.balance > 0).length,
      },
      accounts,
      recentPayments: payments.slice(0, 30),
    };
  },

  async createPayment(data: {
    customer_id: number;
    service_order_id?: number | null;
    amount: number;
    method: PaymentMethod;
    note?: string;
  }): Promise<PaymentRecord> {
    const store = loadStore();
    if (!store.payments) store.payments = [];
    const orderId = data.service_order_id ? Number(data.service_order_id) : null;
    const rec: PaymentRecord = {
      id: (store.nextPaymentId = (store.nextPaymentId || 1) + 1),
      customer_id: Number(data.customer_id),
      service_order_id: orderId,
      amount: Number(data.amount),
      method: data.method,
      note: (data.note || '').trim(),
      payment_date: nowStr(),
    };
    store.payments.push(rec);

    if (orderId) {
      const idx = store.orders.findIndex((o) => o.id === orderId);
      if (idx !== -1) {
        const hydrated = hydrateOrder(store, store.orders[idx]);
        const newPaid = Number(store.orders[idx].paid_amount || 0) + rec.amount;
        store.orders[idx].paid_amount = newPaid;
        store.orders[idx].payment_status = newPaid >= hydrated.grandTotal ? 'Ödendi' : 'Kısmi Ödeme';
      }
    }

    saveStore(store);
    return rec;
  },

  async deletePayment(id: number) {
    const store = loadStore();
    const p = (store.payments || []).find((x) => x.id === id);
    if (p?.service_order_id) {
      const idx = store.orders.findIndex((o) => o.id === p.service_order_id);
      if (idx !== -1) {
        const hydrated = hydrateOrder(store, store.orders[idx]);
        const newPaid = Math.max(0, Number(store.orders[idx].paid_amount || 0) - Number(p.amount || 0));
        store.orders[idx].paid_amount = newPaid;
        store.orders[idx].payment_status =
          newPaid <= 0 ? 'Ödenmedi' : newPaid >= hydrated.grandTotal ? 'Ödendi' : 'Kısmi Ödeme';
      }
    }
    store.payments = (store.payments || []).filter((x) => x.id !== id);
    saveStore(store);
    return { ok: true };
  },
};
