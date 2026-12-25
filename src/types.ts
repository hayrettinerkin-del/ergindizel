export interface AuthUser {
  id: number;
  username: string;
  display_name: string;
  role: string;
}

export type OrderStatus =
  | 'Beklemede'
  | 'Test / Arıza Tespiti'
  | 'Revizyon / Onarım'
  | 'Teslime Hazır'
  | 'Teslim Edildi';

export type PaymentStatus = 'Ödenmedi' | 'Kısmi Ödeme' | 'Ödendi';

export type OperationCategory =
  | 'Enjektör'
  | 'Pompa'
  | 'Turbo'
  | 'Mekanik'
  | 'Teşhis / Test'
  | 'Diğer';

export interface Vehicle {
  id: number;
  customer_id: number;
  plate: string;
  brand: string;
  model: string;
  year: string;
  engine_code: string;
  fuel_system: string;
  vin: string;
  created_at: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  tax_id: string;
  address: string;
  notes: string;
  created_at: string;
  vehicles?: Vehicle[];
  order_count?: number;
  last_visit?: string | null;
}

export interface ServiceOperation {
  id: number;
  service_order_id: number;
  title: string;
  description: string;
  category: OperationCategory;
  labor_cost: number;
}

export interface ReplacedPart {
  id: number;
  service_order_id: number;
  part_name: string;
  part_code: string;
  brand: string;
  quantity: number;
  unit_price: number;
  warranty_months: number;
}

export type InjectorResult = 'Normal' | 'Zayıf' | 'Kaçak Var' | 'Değişti / Revize';

export interface InjectorTest {
  id: number;
  service_order_id: number;
  cylinder_no: number;
  ima_code: string;
  full_load: string;
  idle_value: string;
  return_flow: string;
  result: InjectorResult;
}

export interface ServiceOrder {
  id: number;
  order_no: string;
  customer_id: number;
  vehicle_id: number;
  status: OrderStatus;
  mileage: number;
  complaints: string;
  diagnosis: string;
  technician_notes: string;
  discount: number;
  vat_rate: number;
  payment_status: PaymentStatus;
  paid_amount: number;
  entry_date: string;
  delivery_date: string;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  customer_tax_id?: string;
  plate?: string;
  brand?: string;
  model?: string;
  year?: string;
  engine_code?: string;
  fuel_system?: string;
  vin?: string;
  operations: ServiceOperation[];
  parts: ReplacedPart[];
  injectorTests?: InjectorTest[];
  laborTotal: number;
  partsTotal: number;
  subtotal: number;
  vatAmount: number;
  grandTotal: number;
}

export interface CustomerDetail extends Customer {
  vehicles: Vehicle[];
  orders: ServiceOrder[];
}

export type PaymentMethod = 'Nakit' | 'Kredi Kartı' | 'Havale / EFT' | 'Çek / Senet';

export interface PaymentRecord {
  id: number;
  customer_id: number;
  service_order_id: number | null;
  amount: number;
  method: PaymentMethod;
  note: string;
  payment_date: string;
  customer_name?: string;
  order_no?: string | null;
}

export interface CariAccount {
  id: number;
  name: string;
  phone: string;
  address: string;
  orderCount: number;
  totalDebt: number;
  totalPaid: number;
  balance: number;
  lastPaymentDate: string | null;
  openOrders: Array<{
    id: number;
    order_no: string;
    grandTotal: number;
    paid_amount: number;
    remaining: number;
  }>;
}

export interface CariData {
  summary: {
    totalReceivable: number;
    totalCollected: number;
    totalBalance: number;
    debtorCount: number;
  };
  accounts: CariAccount[];
  recentPayments: PaymentRecord[];
}

export interface DashboardData {
  stats: {
    customerCount: number;
    vehicleCount: number;
    activeOrders: number;
    readyOrders: number;
    totalOrders: number;
    totalRevenue: number;
    totalPendingPayment: number;
  };
  recentOrders: ServiceOrder[];
}

export const ORDER_STATUSES: OrderStatus[] = [
  'Beklemede',
  'Test / Arıza Tespiti',
  'Revizyon / Onarım',
  'Teslime Hazır',
  'Teslim Edildi',
];

export const FUEL_SYSTEMS = [
  'Bosch Common Rail',
  'Delphi Common Rail',
  'Denso Common Rail',
  'Siemens / VDO Common Rail',
  'Mekanik Dizel Pompa',
  'Diğer',
];

export const QUICK_SYMPTOMS = [
  'Siyah duman atma',
  'Çekiş düşüklüğü',
  'Sabahları geç çalışma',
  'Rölantide sarsıntı / vuruntu',
  'Yüksek yakıt tüketimi',
  'Motor arıza lambası',
  'Korumaya geçme (limp mode)',
  'Yakıt kaçağı',
];

export const QUICK_OPERATIONS: Array<{
  title: string;
  category: OperationCategory;
  description: string;
  labor_cost: number;
}> = [
  {
    title: 'Common Rail Enjektör Test & Ayar',
    category: 'Teşhis / Test',
    description: '4 adet enjektörün test tezgahında püskürtme ve geri dönüş kontrolü',
    labor_cost: 2000,
  },
  {
    title: 'Enjektör Revizyon & Kodlama',
    category: 'Enjektör',
    description: 'Enjektör söküm, revizyon, kalibrasyon ve ECU IMA kodlaması',
    labor_cost: 3500,
  },
  {
    title: 'Enjektör Ultrasonik Temizlik',
    category: 'Enjektör',
    description: 'Ultrasonik banyoda kurum temizliği ve akış testi',
    labor_cost: 1800,
  },
  {
    title: 'Yüksek Basınç Pompa Revizyonu',
    category: 'Pompa',
    description: 'Dizel pompa söküm, revizyon, conta değişimi ve basınç testi',
    labor_cost: 4500,
  },
  {
    title: 'Turbo Revizyon ve Balans Ayarı',
    category: 'Turbo',
    description: 'Turbo geometrisi temizliği, mil/kartuş kontrolü ve balans',
    labor_cost: 3800,
  },
  {
    title: 'Motor Mekanik Bakım & Arıza Tespit',
    category: 'Mekanik',
    description: 'Bilgisayarlı arıza tespit, yakıt hattı ve filtre kontrolü',
    labor_cost: 1500,
  },
];

export const QUICK_PARTS: Array<{
  part_name: string;
  brand: string;
  unit_price: number;
  warranty_months: number;
}> = [
  { part_name: 'Enjektör Kontrol Valfi', brand: 'Bosch', unit_price: 2200, warranty_months: 6 },
  { part_name: 'Enjektör Memesi', brand: 'Delphi', unit_price: 1650, warranty_months: 6 },
  { part_name: 'Enjektör Pul & O-Ring Takımı', brand: 'Orjinal', unit_price: 250, warranty_months: 6 },
  { part_name: 'Basınç Regülatörü (DRV Valf)', brand: 'Bosch', unit_price: 4200, warranty_months: 12 },
  { part_name: 'Mazot Filtresi', brand: 'Mann-Filter', unit_price: 1400, warranty_months: 6 },
  { part_name: 'Turbo Tamir Takımı / Kartuş', brand: 'Garrett', unit_price: 4800, warranty_months: 12 },
];
