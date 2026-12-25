import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Edit3,
  Phone,
  Plus,
  Trash2,
  Wrench,
  Calendar,
  FileText,
} from 'lucide-react';
import { api, formatDate, formatTRY } from '../api';
import type { CustomerDetail, Vehicle } from '../types';
import { CustomerModal } from './CustomerModal';
import { VehicleModal } from './VehicleModal';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface Props {
  customerId: number;
  onBack: () => void;
  onOpenOrder: (orderId: number) => void;
  onStartNewOrder: (customerId: number, vehicleId: number) => void;
  onDeleted: () => void;
}

export function CustomerDetailView({
  customerId,
  onBack,
  onOpenOrder,
  onStartNewOrder,
  onDeleted,
}: Props) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditCustomer, setShowEditCustomer] = useState(false);
  const [vehicleModal, setVehicleModal] = useState<{ open: boolean; vehicle?: Vehicle | null }>({
    open: false,
  });

  async function loadDetail() {
    setLoading(true);
    try {
      const data = await api.getCustomerDetail(customerId);
      setCustomer(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [customerId]);

  async function handleDeleteCustomer() {
    if (!customer) return;
    if (!window.confirm(`${customer.name} müşteri kartını ve tüm geçmişini silmek istediğinize emin misiniz?`)) return;
    await api.deleteCustomer(customer.id);
    onDeleted();
  }

  async function handleDeleteVehicle(vehicle: Vehicle) {
    if (!window.confirm(`${vehicle.plate} plakalı aracı silmek istediğinize emin misiniz?`)) return;
    await api.deleteVehicle(vehicle.id);
    await loadDetail();
  }

  if (loading || !customer) {
    return (
      <div className="p-8 text-center text-slate-400">
        {loading ? 'Müşteri kartı yükleniyor...' : 'Müşteri bulunamadı.'}
      </div>
    );
  }

  const totalSpent = customer.orders.reduce((sum, o) => sum + o.grandTotal, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Müşteriler
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">{customer.name}</h1>
            <p className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> {customer.phone}
              </span>
              {customer.address && <span>• {customer.address}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditCustomer(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-white"
          >
            <Edit3 className="w-4 h-4" />
            Kartı Düzenle
          </button>
          <button
            onClick={handleDeleteCustomer}
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
            title="Müşteriyi Sil"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">Kayıtlı Araç Sayısı</p>
          <p className="text-2xl font-bold text-white mt-1">{customer.vehicles.length}</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">Toplam Servis İşlemi</p>
          <p className="text-2xl font-bold text-white mt-1">{customer.orders.length}</p>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4">
          <p className="text-xs text-zinc-400">Toplam İşlem Hacmi</p>
          <p className="text-2xl font-bold text-[#68c93e] mt-1">{formatTRY(totalSpent)}</p>
        </div>
      </div>

      {customer.notes && (
        <div className="bg-[#68c93e]/10 border border-[#68c93e]/25 rounded-2xl p-4 text-sm text-zinc-200">
          <span className="font-semibold text-[#68c93e]">Müşteri Notu: </span>
          {customer.notes}
        </div>
      )}

      {/* Registered Vehicles */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-[#68c93e]" />
            <h2 className="text-base font-semibold text-white">Müşterinin Araçları</h2>
          </div>
          <button
            onClick={() => setVehicleModal({ open: true, vehicle: null })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-xs font-semibold text-zinc-950"
          >
            <Plus className="w-4 h-4" />
            Araç Ekle
          </button>
        </div>

        {customer.vehicles.length === 0 ? (
          <p className="text-sm text-slate-400">Bu müşteriye ait kayıtlı araç yok.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customer.vehicles.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-800 font-mono text-xs font-bold text-white">
                        {v.plate}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {v.brand} {v.model} {v.year ? `(${v.year})` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">
                      {v.fuel_system} {v.engine_code ? `• ${v.engine_code}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setVehicleModal({ open: true, vehicle: v })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteVehicle(v)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => onStartNewOrder(customer.id, v.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-[#68c93e] hover:text-zinc-950 text-xs font-medium text-zinc-200 transition"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Bu Araç İçin Yeni İş Emri Aç
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service History Timeline */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#68c93e]" />
          <h2 className="text-base font-semibold text-white">
            Servis Geçmişi, Yapılan İşlemler &amp; Değişen Parçalar
          </h2>
        </div>

        {customer.orders.length === 0 ? (
          <p className="text-sm text-slate-400">Henüz servis kaydı bulunmuyor.</p>
        ) : (
          <div className="space-y-4">
            {customer.orders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#68c93e]">{ord.order_no}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs font-mono text-slate-200">
                      {ord.plate}
                    </span>
                    <span className="text-xs text-slate-400">
                      {ord.brand} {ord.model} • {ord.mileage ? `${ord.mileage.toLocaleString('tr-TR')} km` : '-'}
                    </span>
                    <OrderStatusBadge status={ord.status} />
                    <PaymentStatusBadge status={ord.payment_status} />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(ord.entry_date)}
                    </span>
                    <span className="text-sm font-bold text-white">{formatTRY(ord.grandTotal)}</span>
                    <button
                      onClick={() => onOpenOrder(ord.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#68c93e]/15 hover:bg-[#68c93e]/25 text-[#68c93e] text-xs font-semibold"
                    >
                      Detay / Düzenle
                    </button>
                  </div>
                </div>

                {ord.complaints && (
                  <p className="text-xs text-slate-300">
                    <span className="text-slate-500 font-medium">Şikayet: </span>
                    {ord.complaints}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Yapılan İşlemler ({ord.operations.length})
                    </p>
                    {ord.operations.length > 0 ? (
                      <ul className="space-y-1 text-xs text-slate-300">
                        {ord.operations.map((op) => (
                          <li key={op.id} className="flex justify-between">
                            <span>• {op.title}</span>
                            <span className="text-slate-400">{formatTRY(op.labor_cost)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-600">İşlem kaydı yok</p>
                    )}
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Değişen Parçalar ({ord.parts.length})
                    </p>
                    {ord.parts.length > 0 ? (
                      <ul className="space-y-1 text-xs text-slate-300">
                        {ord.parts.map((p) => (
                          <li key={p.id} className="flex justify-between">
                            <span>
                              • {p.part_name} ({p.quantity}x) {p.brand ? `[${p.brand}]` : ''}
                            </span>
                            <span className="text-slate-400">{formatTRY(p.quantity * p.unit_price)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-600">Parça değişimi yok</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showEditCustomer && (
        <CustomerModal
          customer={customer}
          onClose={() => setShowEditCustomer(false)}
          onSaved={() => {
            setShowEditCustomer(false);
            loadDetail();
          }}
        />
      )}

      {vehicleModal.open && (
        <VehicleModal
          customerId={customer.id}
          vehicle={vehicleModal.vehicle}
          onClose={() => setVehicleModal({ open: false })}
          onSaved={() => {
            setVehicleModal({ open: false });
            loadDetail();
          }}
        />
      )}
    </div>
  );
}
