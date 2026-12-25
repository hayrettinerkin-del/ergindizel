import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Plus,
  Printer,
  Save,
  Trash2,
  Wrench,
  Package,
  Phone,
  Car,
  MessageCircle,
  Gauge,
} from 'lucide-react';
import { api, formatDate, formatTRY } from '../api';
import {
  ORDER_STATUSES,
  QUICK_OPERATIONS,
  QUICK_PARTS,
  type InjectorResult,
  type OperationCategory,
  type OrderStatus,
  type PaymentStatus,
  type ServiceOrder,
} from '../types';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface Props {
  orderId: number;
  onBack: () => void;
  onOpenCustomer: (customerId: number) => void;
  onDeleted: () => void;
}

export function OrderDetailView({ orderId, onBack, onOpenCustomer, onDeleted }: Props) {
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const hydratedRef = useRef(false);

  // Editable order fields
  const [mileage, setMileage] = useState(0);
  const [complaints, setComplaints] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [technicianNotes, setTechnicianNotes] = useState('');
  const [discount, setDiscount] = useState(0);
  const [vatRate, setVatRate] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Ödenmedi');
  const [paidAmount, setPaidAmount] = useState(0);

  // New operation form
  const [opTitle, setOpTitle] = useState('');
  const [opCategory, setOpCategory] = useState<OperationCategory>('Enjektör');
  const [opDesc, setOpDesc] = useState('');
  const [opCost, setOpCost] = useState('');

  // New part form
  const [partName, setPartName] = useState('');
  const [partCode, setPartCode] = useState('');
  const [partBrand, setPartBrand] = useState('');
  const [partQty, setPartQty] = useState('1');
  const [partPrice, setPartPrice] = useState('');
  const [partWarranty, setPartWarranty] = useState('6');

  // New injector test form
  const [injCyl, setInjCyl] = useState('1');
  const [injIma, setInjIma] = useState('');
  const [injFull, setInjFull] = useState('');
  const [injIdle, setInjIdle] = useState('');
  const [injReturn, setInjReturn] = useState('');
  const [injResult, setInjResult] = useState<InjectorResult>('Normal');

  async function loadOrder() {
    setLoading(true);
    hydratedRef.current = false;
    try {
      const data = await api.getOrder(orderId);
      setOrder(data);
      setMileage(data.mileage || 0);
      setComplaints(data.complaints || '');
      setDiagnosis(data.diagnosis || '');
      setTechnicianNotes(data.technician_notes || '');
      setDiscount(data.discount || 0);
      setVatRate(data.vat_rate || 0);
      setPaymentStatus(data.payment_status);
      setPaidAmount(data.paid_amount || 0);
      setTimeout(() => {
        hydratedRef.current = true;
      }, 50);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  useEffect(() => {
    if (!hydratedRef.current || !order) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        const updated = await api.updateOrder(order.id, {
          mileage,
          complaints,
          diagnosis,
          technician_notes: technicianNotes,
          discount,
          vat_rate: vatRate,
          payment_status: paymentStatus,
          paid_amount: paidAmount,
        });
        setOrder(updated);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 1800);
      } finally {
        setSaving(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [mileage, complaints, diagnosis, technicianNotes, discount, vatRate, paymentStatus, paidAmount]);

  async function handleStatusChange(newStatus: OrderStatus) {
    if (!order) return;
    const updated = await api.updateOrder(order.id, { status: newStatus });
    setOrder(updated);
  }

  async function handleSaveDetails() {
    if (!order) return;
    setSaving(true);
    try {
      const updated = await api.updateOrder(order.id, {
        mileage,
        complaints,
        diagnosis,
        technician_notes: technicianNotes,
        discount,
        vat_rate: vatRate,
        payment_status: paymentStatus,
        paid_amount: paidAmount,
      });
      setOrder(updated);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddOperation(e?: React.FormEvent, preset?: (typeof QUICK_OPERATIONS)[0]) {
    if (e) e.preventDefault();
    if (!order) return;
    const title = preset ? preset.title : opTitle;
    if (!title.trim()) return;

    await api.addOperation(order.id, {
      title,
      category: preset ? preset.category : opCategory,
      description: preset ? preset.description : opDesc,
      labor_cost: preset ? preset.labor_cost : Number(opCost || 0),
    });

    if (!preset) {
      setOpTitle('');
      setOpDesc('');
      setOpCost('');
    }
    await loadOrder();
  }

  async function handleDeleteOperation(opId: number) {
    await api.deleteOperation(opId);
    await loadOrder();
  }

  async function handleAddPart(e?: React.FormEvent, preset?: (typeof QUICK_PARTS)[0]) {
    if (e) e.preventDefault();
    if (!order) return;
    const name = preset ? preset.part_name : partName;
    if (!name.trim()) return;

    await api.addPart(order.id, {
      part_name: name,
      part_code: preset ? '' : partCode,
      brand: preset ? preset.brand : partBrand,
      quantity: preset ? 1 : Number(partQty || 1),
      unit_price: preset ? preset.unit_price : Number(partPrice || 0),
      warranty_months: preset ? preset.warranty_months : Number(partWarranty || 6),
    });

    if (!preset) {
      setPartName('');
      setPartCode('');
      setPartBrand('');
      setPartQty('1');
      setPartPrice('');
    }
    await loadOrder();
  }

  async function handleDeletePart(partId: number) {
    await api.deletePart(partId);
    await loadOrder();
  }

  async function handleAddInjectorTest(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    await api.addInjectorTest(order.id, {
      cylinder_no: Number(injCyl || 1),
      ima_code: injIma,
      full_load: injFull,
      idle_value: injIdle,
      return_flow: injReturn,
      result: injResult,
    });
    setInjCyl(String(Math.min(6, Number(injCyl || 1) + 1)));
    setInjIma('');
    setInjFull('');
    setInjIdle('');
    setInjReturn('');
    await loadOrder();
  }

  async function handleAdd4Cylinders() {
    if (!order) return;
    const existing = new Set((order.injectorTests || []).map((t) => t.cylinder_no));
    for (let cyl = 1; cyl <= 4; cyl++) {
      if (!existing.has(cyl)) {
        await api.addInjectorTest(order.id, {
          cylinder_no: cyl,
          ima_code: '',
          full_load: '-',
          idle_value: '-',
          return_flow: '-',
          result: 'Normal',
        });
      }
    }
    await loadOrder();
  }

  async function handleDeleteInjectorTest(testId: number) {
    await api.deleteInjectorTest(testId);
    await loadOrder();
  }

  function handleWhatsApp() {
    if (!order) return;
    const digits = (order.customer_phone || '').replace(/\D/g, '');
    const waPhone = digits.startsWith('90')
      ? digits
      : digits.startsWith('0')
        ? `90${digits.slice(1)}`
        : `90${digits}`;

    const opsText =
      order.operations.length > 0
        ? order.operations.map((o) => `• ${o.title} (${formatTRY(o.labor_cost)})`).join('\n')
        : '• İşlem kaydı henüz eklenmedi';
    const partsText =
      order.parts.length > 0
        ? order.parts.map((p) => `• ${p.part_name} x${p.quantity} (${formatTRY(p.quantity * p.unit_price)})`).join('\n')
        : '• Değişen parça yok';

    const statusLine =
      order.status === 'Teslime Hazır'
        ? '✅ Aracınız *TESLİME HAZIRDIR*.'
        : `📌 Güncel Durum: *${order.status}*`;

    const msg = [
      `Merhaba ${order.customer_name},`,
      `*ERGİN DİZEL* servis bilgilendirmesi:`,
      ``,
      `🚗 Araç: *${order.plate}* (${order.brand} ${order.model})`,
      `📋 İş Emri: *${order.order_no}*`,
      statusLine,
      ``,
      `*Yapılan İşlemler:*`,
      opsText,
      ``,
      `*Değişen Parçalar:*`,
      partsText,
      ``,
      `💰 Genel Toplam: *${formatTRY(order.grandTotal)}*`,
      remainingBalance > 0 ? `💳 Kalan Bakiye: *${formatTRY(remainingBalance)}*` : `✅ Ödeme tamamlandı.`,
      ``,
      `📍 Sultangazi Sanko Sanayi Sitesi, 17/A No:1`,
      `📞 0532 698 47 20`,
    ].join('\n');

    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  }

  async function handleDeleteOrder() {
    if (!order) return;
    if (!window.confirm(`${order.order_no} numaralı servis kaydını silmek istediğinize emin misiniz?`)) return;
    await api.deleteOrder(order.id);
    onDeleted();
  }

  if (loading || !order) {
    return (
      <div className="p-8 text-center text-slate-400">
        {loading ? 'Servis kaydı yükleniyor...' : 'Servis kaydı bulunamadı.'}
      </div>
    );
  }

  const remainingBalance = Math.max(0, order.grandTotal - paidAmount);

  return (
    <div className="space-y-6">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300 hover:text-white hover:border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Geri
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-white tracking-tight">{order.order_no}</h1>
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.payment_status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Giriş: {formatDate(order.entry_date)}
              {order.delivery_date ? ` • Teslim: ${formatDate(order.delivery_date)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp ile Bildir
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white"
          >
            <Printer className="w-4 h-4" />
            Servis Fişi Yazdır
          </button>
          <button
            onClick={handleSaveDetails}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-sm font-semibold text-zinc-950 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Kaydediliyor...' : savedNotice ? '✓ Otomatik Kaydedildi' : 'Kaydet'}
          </button>
          <button
            onClick={handleDeleteOrder}
            title="İş Emrini Sil"
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Print-only Header */}
      <div className="hidden print-only border-b-2 border-black pb-4 mb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-wide">ERGİN DİZEL</h1>
            <p className="text-sm">Dizel Pompa, Enjektör &amp; Turbo Teknik Servisi</p>
            <p className="text-xs mt-1">Sultangazi Sanko Sanayi Sitesi, 17/A Blok, No: 1, Sultangazi / İstanbul</p>
            <p className="text-xs">Tel: 0532 698 47 20</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">SERVİS İŞ EMRİ: {order.order_no}</p>
            <p className="text-xs">Giriş Tarihi: {formatDate(order.entry_date)}</p>
            <p className="text-xs">Durum: {order.status}</p>
          </div>
        </div>
      </div>

      {/* Status Stepper (Hidden in Print) */}
      <div className="no-print bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <p className="text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider">İş Emri Durumu</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ORDER_STATUSES.map((st) => {
            const active = order.status === st;
            return (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium border transition ${
                  active
                    ? 'bg-[#68c93e] text-zinc-950 border-[#68c93e] font-semibold shadow-lg shadow-[#68c93e]/15'
                    : 'bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Customer & Vehicle Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 print:border-black print:bg-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#68c93e] print:text-black">
              Müşteri Bilgileri
            </span>
            <button
              onClick={() => onOpenCustomer(order.customer_id)}
              className="no-print text-xs text-[#68c93e] hover:underline"
            >
              Müşteri Kartına Git →
            </button>
          </div>
          <h3 className="text-base font-semibold text-white print:text-black">{order.customer_name}</h3>
          <div className="mt-2 space-y-1 text-sm text-slate-300 print:text-black">
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {order.customer_phone}
            </p>
            {order.customer_address && <p className="text-xs text-slate-400">{order.customer_address}</p>}
            {order.customer_tax_id && <p className="text-xs text-slate-400">TC / Vergi No: {order.customer_tax_id}</p>}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 print:border-black print:bg-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#68c93e] print:text-black">
              Araç Bilgileri
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-xs font-mono font-bold text-white print:border print:border-black print:text-black print:bg-white">
              {order.plate}
            </span>
          </div>
          <h3 className="text-base font-semibold text-white print:text-black flex items-center gap-2">
            <Car className="w-4 h-4 text-slate-400" />
            {order.brand} {order.model} {order.year ? `(${order.year})` : ''}
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-400 print:text-black">
            <p>Sistem: <span className="text-slate-200 print:text-black">{order.fuel_system}</span></p>
            <p>Motor: <span className="text-slate-200 print:text-black">{order.engine_code || '-'}</span></p>
            <p>Şasi: <span className="text-slate-200 print:text-black font-mono">{order.vin || '-'}</span></p>
            <div className="flex items-center gap-1.5">
              <span>KM:</span>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-24 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-100 text-xs print:border-none print:bg-transparent print:text-black"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Complaints & Diagnosis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 print:border-black print:bg-white">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Müşteri Şikayeti / Geliş Sebebi
          </label>
          <textarea
            rows={3}
            value={complaints}
            onChange={(e) => setComplaints(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500 print:border-none print:bg-transparent print:text-black print:p-0"
          />
        </div>
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 print:border-black print:bg-white">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Teknik Arıza Tespiti &amp; Test Sonucu
          </label>
          <textarea
            rows={3}
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="Test tezgahı sonuçları, enjektör değerleri, pompa basıncı..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500 print:border-none print:bg-transparent print:text-black print:p-0"
          />
        </div>
      </div>

      {/* Operations / Services Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 print:border-black print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#68c93e] print:text-black" />
            <h2 className="text-base font-semibold text-white print:text-black">
              Yapılan İşlemler &amp; Verilen Hizmetler
            </h2>
          </div>
          <span className="text-sm font-semibold text-[#68c93e] print:text-black">
            İşçilik Toplamı: {formatTRY(order.laborTotal)}
          </span>
        </div>

        {/* Quick Operation Templates */}
        <div className="no-print flex flex-wrap gap-1.5">
          <span className="text-xs text-slate-400 self-center mr-1">Hızlı Ekle:</span>
          {QUICK_OPERATIONS.map((q) => (
            <button
              key={q.title}
              type="button"
              onClick={() => handleAddOperation(undefined, q)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
            >
              + {q.title} ({formatTRY(q.labor_cost)})
            </button>
          ))}
        </div>

        {/* Operations List */}
        {order.operations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs text-slate-400 print:border-black">
                  <th className="py-2 pr-3">Kategori</th>
                  <th className="py-2 pr-3">İşlem / Hizmet</th>
                  <th className="py-2 pr-3">Açıklama</th>
                  <th className="py-2 text-right">İşçilik</th>
                  <th className="py-2 w-10 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 print:divide-slate-300">
                {order.operations.map((op) => (
                  <tr key={op.id}>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-300 print:bg-transparent print:text-black print:p-0">
                        {op.category}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-white print:text-black">{op.title}</td>
                    <td className="py-2.5 pr-3 text-slate-400 print:text-black">{op.description || '-'}</td>
                    <td className="py-2.5 text-right font-medium text-slate-200 print:text-black">
                      {formatTRY(op.labor_cost)}
                    </td>
                    <td className="py-2.5 text-right no-print">
                      <button
                        onClick={() => handleDeleteOperation(op.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">Henüz işlem eklenmedi.</p>
        )}

        {/* Add Custom Operation Form */}
        <form onSubmit={(e) => handleAddOperation(e)} className="no-print grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-800">
          <select
            value={opCategory}
            onChange={(e) => setOpCategory(e.target.value as OperationCategory)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          >
            <option value="Enjektör">Enjektör</option>
            <option value="Pompa">Pompa</option>
            <option value="Turbo">Turbo</option>
            <option value="Teşhis / Test">Teşhis / Test</option>
            <option value="Mekanik">Mekanik</option>
            <option value="Diğer">Diğer</option>
          </select>
          <input
            type="text"
            placeholder="İşlem adı (örn: Enjektör revizyonu)"
            value={opTitle}
            onChange={(e) => setOpTitle(e.target.value)}
            className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Açıklama (opsiyonel)"
            value={opDesc}
            onChange={(e) => setOpDesc(e.target.value)}
            className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="number"
            placeholder="Tutar (TL)"
            value={opCost}
            onChange={(e) => setOpCost(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <button
            type="submit"
            className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </form>
      </div>

      {/* Replaced Parts Section */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4 print:border-black print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-[#68c93e] print:text-black" />
            <h2 className="text-base font-semibold text-white print:text-black">Değişen Parçalar</h2>
          </div>
          <span className="text-sm font-semibold text-[#68c93e] print:text-black">
            Parça Toplamı: {formatTRY(order.partsTotal)}
          </span>
        </div>

        {/* Quick Part Templates */}
        <div className="no-print flex flex-wrap gap-1.5">
          <span className="text-xs text-slate-400 self-center mr-1">Hızlı Parça:</span>
          {QUICK_PARTS.map((qp) => (
            <button
              key={qp.part_name}
              type="button"
              onClick={() => handleAddPart(undefined, qp)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
            >
              + {qp.part_name} ({qp.brand})
            </button>
          ))}
        </div>

        {order.parts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs text-slate-400 print:border-black">
                  <th className="py-2 pr-3">Parça Adı</th>
                  <th className="py-2 pr-3">Parça Kodu</th>
                  <th className="py-2 pr-3">Marka</th>
                  <th className="py-2 pr-3 text-right">Adet</th>
                  <th className="py-2 pr-3 text-right">Birim Fiyat</th>
                  <th className="py-2 pr-3 text-right">Garanti</th>
                  <th className="py-2 text-right">Tutar</th>
                  <th className="py-2 w-10 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 print:divide-slate-300">
                {order.parts.map((part) => (
                  <tr key={part.id}>
                    <td className="py-2.5 pr-3 font-medium text-white print:text-black">{part.part_name}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-400 print:text-black">
                      {part.part_code || '-'}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300 print:text-black">{part.brand || '-'}</td>
                    <td className="py-2.5 pr-3 text-right text-slate-300 print:text-black">{part.quantity}</td>
                    <td className="py-2.5 pr-3 text-right text-slate-300 print:text-black">
                      {formatTRY(part.unit_price)}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-xs text-slate-400 print:text-black">
                      {part.warranty_months} Ay
                    </td>
                    <td className="py-2.5 text-right font-medium text-slate-200 print:text-black">
                      {formatTRY(part.quantity * part.unit_price)}
                    </td>
                    <td className="py-2.5 text-right no-print">
                      <button
                        onClick={() => handleDeletePart(part.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">Henüz değişen parça eklenmedi.</p>
        )}

        {/* Add Custom Part Form */}
        <form onSubmit={(e) => handleAddPart(e)} className="no-print grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-800">
          <input
            type="text"
            placeholder="Parça adı (örn: Enjektör memesi)"
            value={partName}
            onChange={(e) => setPartName(e.target.value)}
            className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Parça kodu"
            value={partCode}
            onChange={(e) => setPartCode(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Marka (Bosch, Delphi...)"
            value={partBrand}
            onChange={(e) => setPartBrand(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="number"
            min="1"
            step="1"
            placeholder="Adet"
            value={partQty}
            onChange={(e) => setPartQty(e.target.value)}
            className="sm:col-span-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="number"
            placeholder="Birim TL"
            value={partPrice}
            onChange={(e) => setPartPrice(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <input
            type="number"
            placeholder="Garanti (Ay)"
            value={partWarranty}
            onChange={(e) => setPartWarranty(e.target.value)}
            className="sm:col-span-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <button
            type="submit"
            className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </form>
      </div>

      {/* Injector Test & Calibration Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4 print:border-black print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#68c93e] print:text-black" />
            <h2 className="text-base font-semibold text-white print:text-black">
              Enjektör Test &amp; Kalibrasyon Değerleri
            </h2>
          </div>
          <button
            type="button"
            onClick={handleAdd4Cylinders}
            className="no-print px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 transition"
          >
            + 4 Silindir Şablonu Oluştur
          </button>
        </div>

        {(order.injectorTests || []).length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-xs text-zinc-400 print:border-black">
                  <th className="py-2 pr-3">Silindir</th>
                  <th className="py-2 pr-3">IMA / Seri Kodu</th>
                  <th className="py-2 pr-3">Tam Yük</th>
                  <th className="py-2 pr-3">Rölanti</th>
                  <th className="py-2 pr-3">Geri Dönüş</th>
                  <th className="py-2 pr-3">Sonuç</th>
                  <th className="py-2 w-10 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 print:divide-slate-300">
                {(order.injectorTests || []).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 pr-3 font-mono font-bold text-white print:text-black">
                      #{t.cylinder_no}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-zinc-300 print:text-black">
                      {t.ima_code || '-'}
                    </td>
                    <td className="py-2 pr-3 text-zinc-300 print:text-black">{t.full_load || '-'}</td>
                    <td className="py-2 pr-3 text-zinc-300 print:text-black">{t.idle_value || '-'}</td>
                    <td className="py-2 pr-3 text-zinc-300 print:text-black">{t.return_flow || '-'}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium print:bg-transparent print:text-black print:p-0 ${
                          t.result === 'Normal'
                            ? 'bg-[#68c93e]/15 text-[#7ee053]'
                            : t.result === 'Değişti / Revize'
                              ? 'bg-sky-500/15 text-sky-400'
                              : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {t.result}
                      </span>
                    </td>
                    <td className="py-2 text-right no-print">
                      <button
                        onClick={() => handleDeleteInjectorTest(t.id)}
                        className="p-1 text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 italic">Henüz enjektör test değeri girilmedi.</p>
        )}

        <form onSubmit={handleAddInjectorTest} className="no-print grid grid-cols-2 sm:grid-cols-12 gap-2 pt-2 border-t border-zinc-800">
          <input
            type="number"
            min="1"
            max="12"
            placeholder="Silindir #"
            value={injCyl}
            onChange={(e) => setInjCyl(e.target.value)}
            className="sm:col-span-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="IMA / Seri Kodu"
            value={injIma}
            onChange={(e) => setInjIma(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white font-mono"
          />
          <input
            type="text"
            placeholder="Tam Yük (mm³)"
            value={injFull}
            onChange={(e) => setInjFull(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Rölanti (mm³)"
            value={injIdle}
            onChange={(e) => setInjIdle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Geri Dönüş (ml)"
            value={injReturn}
            onChange={(e) => setInjReturn(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
          />
          <select
            value={injResult}
            onChange={(e) => setInjResult(e.target.value as InjectorResult)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white"
          >
            <option value="Normal">Normal</option>
            <option value="Zayıf">Zayıf</option>
            <option value="Kaçak Var">Kaçak Var</option>
            <option value="Değişti / Revize">Değişti / Revize</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Ekle
          </button>
        </form>
      </div>

      {/* Technician Notes & Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 print:border-black print:bg-white">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Teknisyen &amp; Teslimat Notu
          </label>
          <textarea
            rows={4}
            value={technicianNotes}
            onChange={(e) => setTechnicianNotes(e.target.value)}
            placeholder="Yol testi, garanti koşulları veya müşteriye iletilecek notlar..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500 print:border-none print:bg-transparent print:text-black print:p-0"
          />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 print:border-black print:bg-white">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ödeme &amp; Tutar Özeti</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-300 print:text-black">
              <span>İşçilik Toplamı</span>
              <span>{formatTRY(order.laborTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-300 print:text-black">
              <span>Değişen Parça Toplamı</span>
              <span>{formatTRY(order.partsTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300 print:text-black">
              <span>İndirim (TL)</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-28 text-right px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm print:border-none print:bg-transparent print:text-black"
              />
            </div>
            <div className="flex items-center justify-between text-slate-300 print:text-black">
              <span>KDV Oranı</span>
              <select
                value={vatRate}
                onChange={(e) => setVatRate(Number(e.target.value))}
                className="w-28 text-right px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm print:border-none print:bg-transparent print:text-black"
              >
                <option value={0}>%0 (Hariç)</option>
                <option value={20}>%20 KDV</option>
              </select>
            </div>
            <div className="border-t border-zinc-800 pt-2 flex justify-between text-base font-bold text-white print:border-black print:text-black">
              <span>Genel Toplam</span>
              <span className="text-[#68c93e] print:text-black">{formatTRY(order.grandTotal)}</span>
            </div>

            <div className="no-print grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ödeme Durumu</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => {
                    const st = e.target.value as PaymentStatus;
                    setPaymentStatus(st);
                    if (st === 'Ödendi') setPaidAmount(order.grandTotal);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  <option value="Ödenmedi">Ödenmedi</option>
                  <option value="Kısmi Ödeme">Kısmi Ödeme</option>
                  <option value="Ödendi">Ödendi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ödenen Tutar (TL)</label>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-between text-xs text-slate-400 print:text-black">
              <span>Kalan Bakiye</span>
              <span className={remainingBalance > 0 ? 'text-rose-400 font-semibold print:text-black' : 'text-emerald-400'}>
                {formatTRY(remainingBalance)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
