import { useEffect, useState } from 'react';
import {
  Wallet,
  Plus,
  Search,
  Trash2,
  X,
  ArrowUpRight,
  CheckCircle2,
  Banknote,
} from 'lucide-react';
import { api, formatDate, formatTRY } from '../api';
import type { CariAccount, CariData, PaymentMethod } from '../types';

interface Props {
  onOpenCustomer: (customerId: number) => void;
  onDataChanged: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['Nakit', 'Kredi Kartı', 'Havale / EFT', 'Çek / Senet'];

export function CariView({ onOpenCustomer, onDataChanged }: Props) {
  const [data, setData] = useState<CariData | null>(null);
  const [loading, setLoading] = useState(true);
  const [onlyDebtors, setOnlyDebtors] = useState(false);
  const [search, setSearch] = useState('');

  // Tahsilat Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number>(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Nakit');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadCari() {
    setLoading(true);
    try {
      const res = await api.getCari();
      setData(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCari();
  }, []);

  function openPaymentModal(account?: CariAccount) {
    setError('');
    const targetAcc = account || data?.accounts.find((a) => a.balance > 0) || data?.accounts[0];
    if (targetAcc) {
      setSelectedCustomerId(targetAcc.id);
      const firstOpen = targetAcc.openOrders[0];
      if (firstOpen) {
        setSelectedOrderId(String(firstOpen.id));
        setAmount(String(firstOpen.remaining));
      } else {
        setSelectedOrderId('');
        setAmount(targetAcc.balance > 0 ? String(targetAcc.balance) : '');
      }
    }
    setMethod('Nakit');
    setNote('');
    setModalOpen(true);
  }

  const modalCustomer = data?.accounts.find((a) => a.id === selectedCustomerId);

  function handleCustomerSelect(cid: number) {
    setSelectedCustomerId(cid);
    const acc = data?.accounts.find((a) => a.id === cid);
    const firstOpen = acc?.openOrders[0];
    if (firstOpen) {
      setSelectedOrderId(String(firstOpen.id));
      setAmount(String(firstOpen.remaining));
    } else {
      setSelectedOrderId('');
      setAmount(acc && acc.balance > 0 ? String(acc.balance) : '');
    }
  }

  function handleOrderSelect(oidStr: string) {
    setSelectedOrderId(oidStr);
    if (!oidStr) return;
    const ord = modalCustomer?.openOrders.find((o) => o.id === Number(oidStr));
    if (ord) setAmount(String(ord.remaining));
  }

  async function handleSavePayment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount || 0);
    if (!selectedCustomerId || numAmount <= 0) {
      setError('Lütfen müşteri ve geçerli bir tutar giriniz.');
      return;
    }
    setSaving(true);
    try {
      await api.createPayment({
        customer_id: selectedCustomerId,
        service_order_id: selectedOrderId ? Number(selectedOrderId) : null,
        amount: numAmount,
        method,
        note,
      });
      setModalOpen(false);
      await loadCari();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tahsilat kaydedilemedi');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePayment(id: number) {
    if (!window.confirm('Bu tahsilat kaydını silmek istediğinize emin misiniz?')) return;
    await api.deletePayment(id);
    await loadCari();
    onDataChanged();
  }

  if (loading && !data) {
    return <div className="p-8 text-center text-zinc-400">Cari hesaplar yükleniyor...</div>;
  }

  const filteredAccounts = (data?.accounts || []).filter((acc) => {
    if (onlyDebtors && acc.balance <= 0) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return acc.name.toLowerCase().includes(q) || acc.phone.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-white">Cari Hesaplar &amp; Tahsilat</h1>
          <p className="text-xs text-zinc-400">
            Müşteri borç/alacak bakiyelerini takip edin ve tek tıkla tahsilat girişi yapın
          </p>
        </div>

        <button
          onClick={() => openPaymentModal()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-xs sm:text-sm font-semibold text-zinc-950 shadow-lg shadow-[#68c93e]/15 transition"
        >
          <Plus className="w-4 h-4" />
          Tahsilat Al
        </button>
      </div>

      {/* Summary KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Toplam Cari Alacak (Ciro)</span>
            <Wallet className="w-4 h-4 text-zinc-300" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{formatTRY(data?.summary.totalReceivable ?? 0)}</p>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Toplam Tahsil Edilen</span>
            <CheckCircle2 className="w-4 h-4 text-[#68c93e]" />
          </div>
          <p className="text-2xl font-bold text-[#68c93e] mt-2">{formatTRY(data?.summary.totalCollected ?? 0)}</p>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Kalan Açık Bakiye</span>
            <Banknote className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-400 mt-2">{formatTRY(data?.summary.totalBalance ?? 0)}</p>
          <p className="text-xs text-zinc-500 mt-1">
            Bakiyeli müşteri: <span className="text-zinc-200 font-semibold">{data?.summary.debtorCount ?? 0}</span>
          </p>
        </div>
      </div>

      {/* Customer Accounts Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <button
              onClick={() => setOnlyDebtors(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                !onlyDebtors
                  ? 'bg-[#68c93e] text-zinc-950 border-[#68c93e] font-semibold'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800'
              }`}
            >
              Tüm Müşteriler ({data?.accounts.length ?? 0})
            </button>
            <button
              onClick={() => setOnlyDebtors(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                onlyDebtors
                  ? 'bg-[#68c93e] text-zinc-950 border-[#68c93e] font-semibold'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800'
              }`}
            >
              Bakiyesi Olanlar ({data?.summary.debtorCount ?? 0})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Müşteri adı veya telefon ara..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left text-xs text-zinc-400 bg-zinc-950/40">
                <th className="py-3 px-4">Müşteri / Firma</th>
                <th className="py-3 px-4">İş Emri</th>
                <th className="py-3 px-4 text-right">Toplam Borç</th>
                <th className="py-3 px-4 text-right">Ödenen</th>
                <th className="py-3 px-4 text-right">Kalan Bakiye</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filteredAccounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-zinc-800/30 transition">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{acc.name}</div>
                    <div className="text-xs text-zinc-400">{acc.phone}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-zinc-300">{acc.orderCount} kayıt</td>
                  <td className="py-3 px-4 text-right text-zinc-300">{formatTRY(acc.totalDebt)}</td>
                  <td className="py-3 px-4 text-right text-[#68c93e]">{formatTRY(acc.totalPaid)}</td>
                  <td className="py-3 px-4 text-right font-bold">
                    <span className={acc.balance > 0 ? 'text-rose-400' : 'text-zinc-500'}>
                      {formatTRY(acc.balance)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openPaymentModal(acc)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#68c93e]/15 hover:bg-[#68c93e] text-[#7ee053] hover:text-zinc-950 text-xs font-semibold transition"
                      >
                        + Tahsilat
                      </button>
                      <button
                        onClick={() => onOpenCustomer(acc.id)}
                        title="Müşteri Kartı"
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Payment Transactions */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-white">Son Tahsilat Hareketleri</h2>
        {(data?.recentPayments || []).length === 0 ? (
          <p className="text-xs text-zinc-500">Henüz tahsilat kaydı bulunmuyor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-xs text-zinc-400">
                  <th className="py-2 pr-3">Tarih</th>
                  <th className="py-2 pr-3">Müşteri</th>
                  <th className="py-2 pr-3">İş Emri</th>
                  <th className="py-2 pr-3">Yöntem</th>
                  <th className="py-2 pr-3">Açıklama</th>
                  <th className="py-2 text-right">Tutar</th>
                  <th className="py-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {(data?.recentPayments || []).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 text-xs text-zinc-400">{formatDate(p.payment_date)}</td>
                    <td className="py-2.5 pr-3 font-medium text-white text-xs">{p.customer_name}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#68c93e]">{p.order_no || 'Genel Cari'}</td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-[11px] text-zinc-300">{p.method}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-zinc-400">{p.note || '-'}</td>
                    <td className="py-2.5 text-right font-semibold text-[#68c93e]">{formatTRY(p.amount)}</td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => handleDeletePayment(p.id)}
                        className="p-1 text-zinc-500 hover:text-rose-400"
                        title="Tahsilatı Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tahsilat Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#68c93e]/15 text-[#68c93e]">
                  <Banknote className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold text-white">Tahsilat Girişi</h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Müşteri *</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleCustomerSelect(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                >
                  {(data?.accounts || []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} (Bakiye: {formatTRY(a.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">İlgili İş Emri (Opsiyonel)</label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => handleOrderSelect(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                >
                  <option value="">Genel Cari Tahsilatı</option>
                  {(modalCustomer?.openOrders || []).map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.order_no} — Kalan: {formatTRY(o.remaining)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Tutar (TL) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Ödeme Yöntemi</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Açıklama / Makbuz No</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Örn: Araç teslim ödemesi, havale..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-zinc-300 hover:bg-zinc-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 disabled:opacity-50"
                >
                  {saving ? 'Kaydediliyor...' : 'Tahsilatı Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
