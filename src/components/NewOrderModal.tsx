import { useEffect, useState } from 'react';
import { X, Wrench } from 'lucide-react';
import { api } from '../api';
import { QUICK_SYMPTOMS, type Customer, type ServiceOrder } from '../types';

interface Props {
  preselectedCustomerId?: number;
  preselectedVehicleId?: number;
  onClose: () => void;
  onCreated: (order: ServiceOrder) => void;
}

export function NewOrderModal({
  preselectedCustomerId,
  preselectedVehicleId,
  onClose,
  onCreated,
}: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState<number>(preselectedCustomerId || 0);
  const [vehicleId, setVehicleId] = useState<number>(preselectedVehicleId || 0);
  const [mileage, setMileage] = useState('');
  const [complaints, setComplaints] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCustomers().then((list) => {
      setCustomers(list);
      if (preselectedCustomerId) {
        setCustomerId(preselectedCustomerId);
        const found = list.find((c) => c.id === preselectedCustomerId);
        if (found?.vehicles?.length && !preselectedVehicleId) {
          setVehicleId(found.vehicles[0].id);
        }
      } else if (list.length > 0) {
        setCustomerId(list[0].id);
        if (list[0].vehicles?.length) {
          setVehicleId(list[0].vehicles[0].id);
        }
      }
    });
  }, [preselectedCustomerId, preselectedVehicleId]);

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const vehicles = selectedCustomer?.vehicles || [];

  function handleCustomerChange(newCid: number) {
    setCustomerId(newCid);
    const c = customers.find((item) => item.id === newCid);
    setVehicleId(c?.vehicles?.[0]?.id || 0);
  }

  function addSymptom(sym: string) {
    setComplaints((prev) => {
      if (!prev.trim()) return sym;
      if (prev.toLowerCase().includes(sym.toLowerCase())) return prev;
      return `${prev.trim()}, ${sym.toLowerCase()}`;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId || !vehicleId) {
      setError('Lütfen müşteri ve araç seçiniz.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const order = await api.createOrder({
        customer_id: customerId,
        vehicle_id: vehicleId,
        mileage: Number(mileage || 0),
        complaints,
        status: 'Beklemede',
      });
      onCreated(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İş emri oluşturulamadı');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#68c93e]/15 text-[#68c93e]">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Yeni Servis Kaydı / İş Emri</h2>
              <p className="text-xs text-slate-400">Servise giren araç için iş emri başlatın</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Müşteri *</label>
            <select
              value={customerId}
              onChange={(e) => handleCustomerChange(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Araç *</label>
              {vehicles.length > 0 ? (
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.brand} {v.model}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  Bu müşteriye kayıtlı araç yok. Önce müşteri kartından araç ekleyin.
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Giriş Kilometresi</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="Örn: 185000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Müşteri Şikayeti / Arıza Belirtileri
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {QUICK_SYMPTOMS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => addSymptom(sym)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                >
                  + {sym}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={complaints}
              onChange={(e) => setComplaints(e.target.value)}
              placeholder="Araçtaki şikayetleri veya ön gözlemleri yazın..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-slate-800"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving || vehicles.length === 0}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 disabled:opacity-50"
            >
              {saving ? 'Oluşturuluyor...' : 'İş Emrini Başlat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
