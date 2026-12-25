import { useState } from 'react';
import { X, Car } from 'lucide-react';
import { api } from '../api';
import { FUEL_SYSTEMS, type Vehicle } from '../types';
import {
  DIESEL_BRANDS,
  DIESEL_YEARS,
  DIESEL_ENGINES,
  getDieselModelsForBrandAndYear,
} from '../dieselCatalog';

interface Props {
  customerId: number;
  vehicle?: Vehicle | null;
  onClose: () => void;
  onSaved: (vehicle: Vehicle) => void;
}

export function VehicleModal({ customerId, vehicle, onClose, onSaved }: Props) {
  const isEdit = Boolean(vehicle);
  const initialBrand =
    vehicle?.brand && DIESEL_BRANDS.includes(vehicle.brand)
      ? vehicle.brand
      : vehicle?.brand
        ? 'Diğer'
        : DIESEL_BRANDS[0];
  const initialYear = vehicle?.year || DIESEL_YEARS[5];
  const initialModels = getDieselModelsForBrandAndYear(initialBrand, initialYear);
  const initialModel =
    vehicle?.model && initialModels.includes(vehicle.model)
      ? vehicle.model
      : vehicle?.model
        ? 'Diğer'
        : initialModels[0];
  const initialEngine =
    vehicle?.engine_code && DIESEL_ENGINES.includes(vehicle.engine_code)
      ? vehicle.engine_code
      : vehicle?.engine_code
        ? 'Diğer'
        : DIESEL_ENGINES[5];

  const [plate, setPlate] = useState(vehicle?.plate || '');
  const [brand, setBrand] = useState(initialBrand);
  const [customBrand, setCustomBrand] = useState(
    vehicle?.brand && !DIESEL_BRANDS.includes(vehicle.brand) ? vehicle.brand : ''
  );
  const [model, setModel] = useState(initialModel);
  const [customModel, setCustomModel] = useState(
    vehicle?.model && !initialModels.includes(vehicle.model) ? vehicle.model : ''
  );
  const [year, setYear] = useState(initialYear);
  const [engineCode, setEngineCode] = useState(initialEngine);
  const [customEngine, setCustomEngine] = useState(
    vehicle?.engine_code && !DIESEL_ENGINES.includes(vehicle.engine_code) ? vehicle.engine_code : ''
  );
  const [fuelSystem, setFuelSystem] = useState(vehicle?.fuel_system || FUEL_SYSTEMS[0]);

  const availableModels = getDieselModelsForBrandAndYear(brand, year);
  const [vin, setVin] = useState(vehicle?.vin || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        plate,
        brand: brand === 'Diğer' ? customBrand.trim() : brand,
        model: model === 'Diğer' ? customModel.trim() : model,
        year,
        engine_code: engineCode === 'Diğer' ? customEngine.trim() : engineCode,
        fuel_system: fuelSystem,
        vin,
      };
      const saved =
        isEdit && vehicle
          ? await api.updateVehicle(vehicle.id, payload)
          : await api.addVehicle(customerId, payload);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Araç kaydedilemedi');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#68c93e]/15 text-[#68c93e]">
              <Car className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              {isEdit ? 'Araç Bilgilerini Düzenle' : 'Müşteriye Yeni Araç Ekle'}
            </h2>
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plaka *</label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="34 ABC 123"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Model Yılı</label>
              <select
                value={year}
                onChange={(e) => {
                  const nextYear = e.target.value;
                  setYear(nextYear);
                  const models = getDieselModelsForBrandAndYear(brand, nextYear);
                  if (!models.includes(model)) setModel(models[0]);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
              >
                {DIESEL_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Marka (Dizel) *</label>
              <select
                value={brand}
                onChange={(e) => {
                  const nextBrand = e.target.value;
                  setBrand(nextBrand);
                  const models = getDieselModelsForBrandAndYear(nextBrand, year);
                  setModel(models[0]);
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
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
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Model (Dizel) *</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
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
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Motor / Hacim (Dizel)</label>
              <select
                value={engineCode}
                onChange={(e) => setEngineCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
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
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Yakıt / Enjektör Sistemi</label>
              <select
                value={fuelSystem}
                onChange={(e) => setFuelSystem(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                {FUEL_SYSTEMS.map((fs) => (
                  <option key={fs} value={fs}>
                    {fs}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Şasi Numarası (VIN)</label>
            <input
              type="text"
              value={vin}
              onChange={(e) => setVin(e.target.value.toUpperCase())}
              placeholder="Opsiyonel"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-slate-800"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 disabled:opacity-50"
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
