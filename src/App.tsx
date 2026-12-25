import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Wrench,
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  Car,
  CheckCircle2,
  Clock,
  ChevronRight,
  Gauge,
  BarChart3,
  KeyRound,
  LogOut,
  Menu,
  X,
  Wallet,
  Globe,
} from 'lucide-react';
import { api, formatDate, formatTRY, getAuthToken, setAuthToken } from './api';
import {
  ORDER_STATUSES,
  type AuthUser,
  type Customer,
  type DashboardData,
  type ServiceOrder,
} from './types';
import { OrderStatusBadge, PaymentStatusBadge } from './components/StatusBadge';
import { CustomerModal } from './components/CustomerModal';
import { NewOrderModal } from './components/NewOrderModal';
import { OrderDetailView } from './components/OrderDetailView';
import { CustomerDetailView } from './components/CustomerDetailView';
import { ReportsView } from './components/ReportsView';
import { CariView } from './components/CariView';
import { LandingPage } from './components/LandingPage';
import { LoginView } from './components/LoginView';
import { ChangePasswordModal } from './components/ChangePasswordModal';

type Tab = 'dashboard' | 'orders' | 'customers' | 'cari' | 'reports';

export default function App() {
  const [mode, setMode] = useState<'public' | 'admin'>('public');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [tab, setTab] = useState<Tab>('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('Tümü');
  const [customerSearch, setCustomerSearch] = useState('');

  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newOrderModal, setNewOrderModal] = useState<{
    open: boolean;
    customerId?: number;
    vehicleId?: number;
  }>({ open: false });

  async function refreshAll() {
    const [dash, ords, custs] = await Promise.all([
      api.getDashboard(),
      api.getOrders({ status: orderStatusFilter, q: orderSearch }),
      api.getCustomers(customerSearch),
    ]);
    setDashboard(dash);
    setOrders(ords);
    setCustomers(custs);
  }

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        refreshAll();
      })
      .catch(() => {
        setAuthToken(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!user) return;
    api.getOrders({ status: orderStatusFilter, q: orderSearch }).then(setOrders);
  }, [orderStatusFilter, orderSearch, user]);

  useEffect(() => {
    if (!user) return;
    api.getCustomers(customerSearch).then(setCustomers);
  }, [customerSearch, user]);

  async function handleLogout() {
    await api.logout().catch(() => {});
    setAuthToken(null);
    setUser(null);
  }

  if (mode === 'public') {
    return (
      <LandingPage
        isLoggedIn={Boolean(user)}
        onOpenAdmin={() => setMode('admin')}
      />
    );
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
        Ergin Dizel yükleniyor...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginView
        onSuccess={(u) => {
          setUser(u);
          refreshAll();
        }}
        onBackToSite={() => setMode('public')}
      />
    );
  }

  function openOrder(id: number) {
    setSelectedCustomerId(null);
    setSelectedOrderId(id);
  }

  function openCustomer(id: number) {
    setSelectedOrderId(null);
    setSelectedCustomerId(id);
  }

  function switchTab(next: Tab) {
    setSelectedOrderId(null);
    setSelectedCustomerId(null);
    setTab(next);
    setMobileMenuOpen(false);
    refreshAll();
  }

  const navItems: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'dashboard', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'orders', label: 'Servis İş Emirleri', icon: Wrench, badge: dashboard?.stats.activeOrders || undefined },
    { id: 'customers', label: 'Müşteri Kartları', icon: Users, badge: dashboard?.stats.customerCount || undefined },
    { id: 'cari', label: 'Cari Hesaplar', icon: Wallet },
    { id: 'reports', label: 'Raporlar & Garanti', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-zinc-900 border-2 border-[#68c93e] flex items-center justify-center text-[#68c93e] font-black text-sm">
            ED
          </div>
          <div>
            <span className="text-base font-black tracking-wide text-[#68c93e]">ERGİN DİZEL</span>
            <p className="text-[10px] text-zinc-400">0532 698 47 20</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="no-print fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      {/* Left Management Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 bg-zinc-900/95 backdrop-blur-md border-r border-zinc-800 flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 pb-4 border-b border-zinc-800/80">
            <div className="w-11 h-11 rounded-xl bg-zinc-950 border-2 border-[#68c93e] flex items-center justify-center text-[#68c93e] font-black text-lg shadow-lg shadow-[#68c93e]/20 shrink-0">
              ED
            </div>
            <div className="min-w-0">
              <div className="text-lg font-black tracking-wide text-[#68c93e] leading-tight">
                ERGİN DİZEL
              </div>
              <p className="text-[11px] text-zinc-400 truncate">
                Pompa, Enjektör &amp; Turbo
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setNewOrderModal({ open: true });
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-sm font-bold text-zinc-950 shadow-lg shadow-[#68c93e]/15 transition"
            >
              <Wrench className="w-4 h-4" />
              Yeni İş Emri Aç
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setShowNewCustomer(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 transition"
            >
              <Plus className="w-4 h-4 text-[#68c93e]" />
              Yeni Müşteri Kartı
            </button>
          </div>

          {/* Navigation Menu */}
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Yönetim Paneli
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  (item.id === 'dashboard' && tab === 'dashboard' && !selectedOrderId && !selectedCustomerId) ||
                  (item.id === 'orders' && ((tab === 'orders' && !selectedCustomerId) || Boolean(selectedOrderId))) ||
                  (item.id === 'customers' && ((tab === 'customers' && !selectedOrderId) || Boolean(selectedCustomerId))) ||
                  (item.id === 'cari' && tab === 'cari' && !selectedOrderId && !selectedCustomerId) ||
                  (item.id === 'reports' && tab === 'reports' && !selectedOrderId && !selectedCustomerId);

                return (
                  <button
                    key={item.id}
                    onClick={() => switchTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#68c93e]/15 text-[#7ee053] border border-[#68c93e]/30'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#68c93e]' : 'text-zinc-500'}`} />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isActive ? 'bg-[#68c93e] text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Live Workshop Mini Summary */}
          <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Atölye Özeti
            </p>
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Teslime Hazır</span>
              <span className="font-bold text-[#68c93e]">{dashboard?.stats.readyOrders ?? 0} Araç</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Açık Bakiye</span>
              <span className="font-bold text-rose-400">{formatTRY(dashboard?.stats.totalPendingPayment ?? 0)}</span>
            </div>
          </div>
        </div>

        {/* Bottom User & Workshop Info */}
        <div className="p-4 border-t border-zinc-800/80 space-y-3 bg-zinc-950/50">
          <button
            onClick={() => setMode('public')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition"
          >
            <Globe className="w-3.5 h-3.5 text-[#68c93e]" />
            Web Sitesine Dön
          </button>

          <div className="text-[11px] text-zinc-500 space-y-1">
            <p className="flex items-center gap-1.5 text-zinc-400">
              <MapPin className="w-3.5 h-3.5 text-[#68c93e] shrink-0" />
              Sultangazi Sanko Sanayi, 17/A No:1
            </p>
            <p className="flex items-center gap-1.5 text-zinc-400">
              <Phone className="w-3.5 h-3.5 text-[#68c93e] shrink-0" />
              0532 698 47 20
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.display_name}</p>
              <p className="text-[11px] text-zinc-500">{user.role}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowChangePassword(true)}
                title="Şifre Değiştir"
                className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#68c93e]" />
              </button>
              <button
                onClick={handleLogout}
                title="Çıkış Yap"
                className="p-2 rounded-lg bg-zinc-900 hover:bg-rose-500/15 border border-zinc-800 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
        {selectedOrderId ? (
          <OrderDetailView
            orderId={selectedOrderId}
            onBack={() => {
              setSelectedOrderId(null);
              refreshAll();
            }}
            onOpenCustomer={(cid) => openCustomer(cid)}
            onDeleted={() => {
              setSelectedOrderId(null);
              refreshAll();
            }}
          />
        ) : selectedCustomerId ? (
          <CustomerDetailView
            customerId={selectedCustomerId}
            onBack={() => {
              setSelectedCustomerId(null);
              refreshAll();
            }}
            onOpenOrder={(oid) => openOrder(oid)}
            onStartNewOrder={(cid, vid) =>
              setNewOrderModal({ open: true, customerId: cid, vehicleId: vid })
            }
            onDeleted={() => {
              setSelectedCustomerId(null);
              refreshAll();
            }}
          />
        ) : tab === 'dashboard' ? (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium">Aktif Servisteki Araç</span>
                  <Clock className="w-4 h-4 text-[#68c93e]" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">{dashboard?.stats.activeOrders ?? 0}</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Teslime hazır: <span className="text-[#68c93e] font-semibold">{dashboard?.stats.readyOrders ?? 0}</span>
                </p>
              </div>

              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium">Kayıtlı Müşteri / Araç</span>
                  <Users className="w-4 h-4 text-zinc-300" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">
                  {dashboard?.stats.customerCount ?? 0}
                  <span className="text-base font-normal text-zinc-500"> / {dashboard?.stats.vehicleCount ?? 0}</span>
                </p>
                <p className="text-xs text-zinc-500 mt-1">Müşteri kartı &amp; araç kaydı</p>
              </div>

              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium">Toplam İşlem Hacmi</span>
                  <Gauge className="w-4 h-4 text-[#68c93e]" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">
                  {formatTRY(dashboard?.stats.totalRevenue ?? 0)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Toplam {dashboard?.stats.totalOrders ?? 0} servis iş emri
                </p>
              </div>

              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-medium">Bekleyen Tahsilat</span>
                  <CheckCircle2 className="w-4 h-4 text-rose-400" />
                </div>
                <p className="text-3xl font-bold text-[#68c93e] mt-2">
                  {formatTRY(dashboard?.stats.totalPendingPayment ?? 0)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Açık bakiye toplamı</p>
              </div>
            </div>

            {/* Recent Service Orders */}
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-white">Son Servis Kayıtları</h2>
                  <p className="text-xs text-zinc-400">Detayları görüntülemek, parça veya işlem eklemek için kayda tıklayın</p>
                </div>
                <button
                  onClick={() => switchTab('orders')}
                  className="text-xs font-medium text-[#68c93e] hover:underline"
                >
                  Tümünü Gör →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-left text-xs text-zinc-400 bg-zinc-950/40">
                      <th className="py-3 px-4">İş Emri</th>
                      <th className="py-3 px-4">Plaka / Araç</th>
                      <th className="py-3 px-4">Müşteri</th>
                      <th className="py-3 px-4">Durum</th>
                      <th className="py-3 px-4">Ödeme</th>
                      <th className="py-3 px-4 text-right">Tutar</th>
                      <th className="py-3 px-4 text-right">Tarih</th>
                      <th className="py-3 px-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {(dashboard?.recentOrders || []).map((ord) => (
                      <tr
                        key={ord.id}
                        onClick={() => openOrder(ord.id)}
                        className="hover:bg-zinc-800/40 cursor-pointer transition"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#68c93e]">{ord.order_no}</td>
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-white text-xs">{ord.plate}</div>
                          <div className="text-xs text-zinc-400">
                            {ord.brand} {ord.model}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-zinc-200">{ord.customer_name}</div>
                          <div className="text-xs text-zinc-500">{ord.customer_phone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <OrderStatusBadge status={ord.status} />
                        </td>
                        <td className="py-3 px-4">
                          <PaymentStatusBadge status={ord.payment_status} />
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-white">
                          {formatTRY(ord.grandTotal)}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-zinc-400">
                          {formatDate(ord.entry_date)}
                        </td>
                        <td className="py-3 px-2 text-zinc-500">
                          <ChevronRight className="w-4 h-4" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : tab === 'orders' ? (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['Tümü', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                      orderStatusFilter === st
                        ? 'bg-[#68c93e] text-zinc-950 border-[#68c93e] font-semibold'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Plaka, müşteri, iş emri ara..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                />
              </div>
            </div>

            {/* Orders List */}
            <div className="grid grid-cols-1 gap-3">
              {orders.length === 0 ? (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                  Arama kriterine uygun servis kaydı bulunamadı.
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    onClick={() => openOrder(ord.id)}
                    className="bg-zinc-900/80 border border-zinc-800 hover:border-[#68c93e]/50 rounded-2xl p-4 cursor-pointer transition flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-bold text-[#68c93e]">{ord.order_no}</span>
                        <span className="px-2.5 py-0.5 rounded-md bg-zinc-800 font-mono text-xs font-bold text-white">
                          {ord.plate}
                        </span>
                        <span className="text-sm font-medium text-white">
                          {ord.brand} {ord.model}
                        </span>
                        <OrderStatusBadge status={ord.status} />
                      </div>
                      <p className="text-xs text-zinc-400">
                        Müşteri: <span className="text-zinc-200">{ord.customer_name}</span> ({ord.customer_phone}) •{' '}
                        {ord.operations.length} işlem, {ord.parts.length} değişen parça
                      </p>
                      {ord.complaints && (
                        <p className="text-xs text-zinc-500 line-clamp-1">Şikayet: {ord.complaints}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-base font-bold text-white">{formatTRY(ord.grandTotal)}</p>
                        <div className="mt-0.5">
                          <PaymentStatusBadge status={ord.payment_status} />
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-zinc-500" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : tab === 'cari' ? (
          <CariView
            onOpenCustomer={(cid) => openCustomer(cid)}
            onDataChanged={() => refreshAll()}
          />
        ) : tab === 'reports' ? (
          <ReportsView orders={orders} onOpenOrder={(oid) => openOrder(oid)} />
        ) : (
          /* CUSTOMERS TAB */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-white">Müşteri Kartları</h1>
                <p className="text-xs text-zinc-400">
                  Müşterilerin araçlarını, geçmiş işlemlerini ve değişen parçalarını görüntüleyin
                </p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Ad, telefon veya plaka ara..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customers.map((c) => (
                <div
                  key={c.id}
                  onClick={() => openCustomer(c.id)}
                  className="bg-zinc-900/80 border border-zinc-800 hover:border-[#68c93e]/50 rounded-2xl p-5 cursor-pointer transition flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold text-white">{c.name}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-[11px] text-zinc-300">
                        {c.order_count || 0} İşlem
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#68c93e]" />
                      {c.phone}
                    </p>
                    {c.address && <p className="text-xs text-zinc-500 mt-0.5">{c.address}</p>}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(c.vehicles || []).map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                        >
                          <Car className="w-3 h-3 text-[#68c93e]" />
                          <span className="font-mono font-semibold">{v.plate}</span>
                          <span className="text-zinc-400">{v.brand}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                    <span>Son Geliş: {formatDate(c.last_visit)}</span>
                    <span className="text-[#68c93e] font-medium">Kartı Aç →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {showNewCustomer && (
        <CustomerModal
          onClose={() => setShowNewCustomer(false)}
          onSaved={(created) => {
            setShowNewCustomer(false);
            refreshAll();
            openCustomer(created.id);
          }}
        />
      )}

      {newOrderModal.open && (
        <NewOrderModal
          preselectedCustomerId={newOrderModal.customerId}
          preselectedVehicleId={newOrderModal.vehicleId}
          onClose={() => setNewOrderModal({ open: false })}
          onCreated={(created) => {
            setNewOrderModal({ open: false });
            refreshAll();
            openOrder(created.id);
          }}
        />
      )}

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
}
