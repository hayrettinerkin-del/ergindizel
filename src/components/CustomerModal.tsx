import { useState } from 'react';
import { X, UserPlus, Car } from 'lucide-react';
import { api } from '../api';
import { FUEL_SYSTEMS, type Customer } from '../types';
import {
  DIESEL_BRANDS,
  DIESEL_YEARS,
  DIESEL_ENGINES,
  getDieselModelsForBrandAndYear,
} from '../dieselCatalog';

interface Props {
  customer?: Customer | null;
  onClose: () => void;
  onSaved: (customer: Customer) => void;
}

export function CustomerModal({ customer, onClose, onSaved }: Props) {
  const isEdit = Boolean(customer);
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [taxId, setTaxId] = useState(customer?.tax_id || '');
  const [address, setAddress] = useState(customer?.address || '');
  const [notes, setNotes] = useState(customer?.notes || '');

  const [addVehicle, setAddVehicle] = useState(!isEdit);
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState(DIESEL_BRANDS[0]);
  const [customBrand, setCustomBrand] = useState('');
  const [year, setYear] = useState(DIESEL_YEARS[5]); // 2021
  const [model, setModel] = useState(getDieselModelsForBrandAndYear(DIESEL_BRANDS[0], DIESEL_YEARS[5])[0]);
  const [customModel, setCustomModel] = useState('');
  const [engineCode, setEngineCode] = useState(DIESEL_ENGINES[5]); // 2.0 EcoBlue / TDCi
  const [customEngine, setCustomEngine] = useState('');
  const [fuelSystem, setFuelSystem] = useState(FUEL_SYSTEMS[0]);

  const availableModels = getDieselModelsForBrandAndYear(brand, year);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit && customer) {
        const updated = await api.updateCustomer(customer.id, {
          name,
          phone,
          email,
          tax_id: taxId,
          address,
          notes,
        });
        onSaved(updated);
      } else {
        const finalBrand = brand === 'Diğer' ? customBrand.trim() : brand;
        const finalModel = model === 'Diğer' ? customModel.trim() : model;
        const finalEngine = engineCode === 'Diğer' ? customEngine.trim() : engineCode;
        const created = await api.createCustomer({
          name,
          phone,
          email,
          tax_id: taxId,
          address,
          notes,
          vehicle:
            addVehicle && plate.trim() && finalBrand && finalModel
              ? {
                  plate,
                  brand: finalBrand,
                  model: finalModel,
                  year,
                  engine_code: finalEngine,
                  fuel_system: fuelSystem,
                }
              : undefined,
        });
        onSaved(created);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt sırasında hata oluştu');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#68c93e]/15 text-[#68c93e]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                {isEdit ? 'Müşteri Kartını Düzenle' : 'Yeni Müşteri Kartı Oluştur'}
              </h2>
              <p className="text-xs text-zinc-400">Ergin Dizel müşteri ve araç kayıt formu</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Ad Soyad / Firma Ünvanı *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz veya Yılmaz Lojistik"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Telefon Numarası *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                TC Kimlik / Vergi No
              </label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="Opsiyonel"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">E-posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Opsiyonel"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Adres / Bölge</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Örn: Sultangazi / İstanbul"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Müşteri Notu</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Filo bilgisi, özel notlar..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {!isEdit && (
            <div className="pt-2 border-t border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer select-none mb-3">
                <input
                  type="checkbox"
                  checked={addVehicle}
                  onChange={(e) => setAddVehicle(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500"
                />
                <Car className="w-4 h-4 text-[#68c93e]" />
                <span className="text-sm font-medium text-slate-200">
                  Müşteriye ait ilk aracı da şimdi ekle
                </span>
              </label>

              {addVehicle && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Plaka *</label>
                    <input
                      type="text"
                      required={addVehicle}
                      value={plate}
                      onChange={(e) => setPlate(e.target.value.toUpperCase())}
                      placeholder="34 ABC 123"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Marka (Dizel) *</label>
                    <select
                      value={brand}
                      onChange={(e) => {
                        const nextBrand = e.target.value;
                        setBrand(nextBrand);
                        const models = getDieselModelsForBrandAndYear(nextBrand, year);
                        setModel(models[0]);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                    >
                      {DIESEL_BRANDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    {brand === 'Diğer' && (
                      <input
                        type="text"
                        required
                        value={customBrand}
                        onChange={(e) => setCustomBrand(e.target.value)}
                        placeholder="Marka yazın..."
                        className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Model (Dizel) *</label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                    >
                      {availableModels.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    {model === 'Diğer' && (
                      <input
                        type="text"
                        required
                        value={customModel}
                        onChange={(e) => setCustomModel(e.target.value)}
                        placeholder="Model yazın..."
                        className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Model Yılı</label>
                    <select
                      value={year}
                      onChange={(e) => {
                        const nextYear = e.target.value;
                        setYear(nextYear);
                        const models = getDieselModelsForBrandAndYear(brand, nextYear);
                        if (!models.includes(model)) setModel(models[0]);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                    >
                      {DIESEL_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Motor / Hacim (Dizel)</label>
                    <select
                      value={engineCode}
                      onChange={(e) => setEngineCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                    >
                      {DIESEL_ENGINES.map((eng) => (
                        <option key={eng} value={eng}>
                          {eng}
                        </option>
                      ))}
                    </select>
                    {engineCode === 'Diğer' && (
                      <input
                        type="text"
                        value={customEngine}
                        onChange={(e) => setCustomEngine(e.target.value)}
                        placeholder="Motor / hacim yazın..."
                        className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Enjektör / Pompa Sistemi</label>
                    <select
                      value={fuelSystem}
                      onChange={(e) => setFuelSystem(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      {FUEL_SYSTEMS.map((fs) => (
                        <option key={fs} value={fs}>
                          {fs}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 disabled:opacity-50"
            >
              {saving ? 'Kaydediliyor...' : isEdit ? 'Değişiklikleri Kaydet' : 'Müşteri Kartını Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
