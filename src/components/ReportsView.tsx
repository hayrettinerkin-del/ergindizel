import { useMemo, useState } from 'react';
import {
  Download,
  TrendingUp,
  Wallet,
  ShieldCheck,
  Wrench,
  Package,
  Search,
} from 'lucide-react';
import { formatDate, formatTRY } from '../api';
import type { ServiceOrder } from '../types';

interface Props {
  orders: ServiceOrder[];
  onOpenOrder: (orderId: number) => void;
}

function addMonths(dateStr: string, months: number): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return null;
  d.setMonth(d.getMonth() + months);
  return d;
}

export function ReportsView({ orders, onOpenOrder }: Props) {
  const [warrantyQuery, setWarrantyQuery] = useState('');

  const metrics = useMemo(() => {
    let totalRevenue = 0;
    let totalPaid = 0;
    let totalLabor = 0;
    let totalParts = 0;

    const opMap = new Map<string, { count: number; total: number }>();
    const partMap = new Map<string, { qty: number; total: number }>();

    for (const o of orders) {
      totalRevenue += o.grandTotal;
      totalPaid += Number(o.paid_amount || 0);
      totalLabor += o.laborTotal;
      totalParts += o.partsTotal;

      for (const op of o.operations) {
        const cur = opMap.get(op.title) || { count: 0, total: 0 };
        opMap.set(op.title, {
          count: cur.count + 1,
          total: cur.total + Number(op.labor_cost || 0),
        });
      }

      for (const p of o.parts) {
        const cur = partMap.get(p.part_name) || { qty: 0, total: 0 };
        partMap.set(p.part_name, {
          qty: cur.qty + Number(p.quantity || 1),
          total: cur.total + Number(p.quantity || 1) * Number(p.unit_price || 0),
        });
      }
    }

    const totalPending = Math.max(0, totalRevenue - totalPaid);
    const laborShare = totalLabor + totalParts > 0 ? Math.round((totalLabor / (totalLabor + totalParts)) * 100) : 50;

    const topOperations = [...opMap.entries()]
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 5);
    const topParts = [...partMap.entries()]
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 5);

    return {
      totalRevenue,
      totalPaid,
      totalPending,
      totalLabor,
      totalParts,
      laborShare,
      topOperations,
      topParts,
    };
  }, [orders]);

  const warrantyRows = useMemo(() => {
    const now = new Date();
    const q = warrantyQuery.trim().toLowerCase();
    const rows: Array<{
      id: number;
      orderId: number;
      orderNo: string;
      plate: string;
      customerName: string;
      partName: string;
      brand: string;
      installedAt: string;
      warrantyMonths: number;
      expiresAt: Date | null;
      active: boolean;
    }> = [];

    for (const o of orders) {
      for (const p of o.parts) {
        const expiresAt = addMonths(o.entry_date, Number(p.warranty_months || 0));
        const active = expiresAt ? expiresAt >= now : false;
        const row = {
          id: p.id,
          orderId: o.id,
          orderNo: o.order_no,
          plate: o.plate || '-',
          customerName: o.customer_name || '-',
          partName: p.part_name,
          brand: p.brand || '-',
          installedAt: o.entry_date,
          warrantyMonths: Number(p.warranty_months || 0),
          expiresAt,
          active,
        };
        if (
          !q ||
          row.plate.toLowerCase().includes(q) ||
          row.customerName.toLowerCase().includes(q) ||
          row.partName.toLowerCase().includes(q) ||
          row.orderNo.toLowerCase().includes(q)
        ) {
          rows.push(row);
        }
      }
    }

    return rows;
  }, [orders, warrantyQuery]);

  function handleExportCsv() {
    const header = [
      'İş Emri No',
      'Tarih',
      'Müşteri',
      'Telefon',
      'Plaka',
      'Araç',
      'KM',
      'Durum',
      'İşçilik (TL)',
      'Parça (TL)',
      'İndirim (TL)',
      'KDV (%)',
      'Genel Toplam (TL)',
      'Ödenen (TL)',
      'Ödeme Durumu',
    ];

    const lines = orders.map((o) =>
      [
        o.order_no,
        formatDate(o.entry_date),
        o.customer_name || '',
        o.customer_phone || '',
        o.plate || '',
        `${o.brand || ''} ${o.model || ''}`.trim(),
        o.mileage || 0,
        o.status,
        o.laborTotal,
        o.partsTotal,
        o.discount,
        o.vat_rate,
        o.grandTotal,
        o.paid_amount,
        o.payment_status,
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(';')
    );

    const csv = '\uFEFF' + [header.join(';'), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ergin-dizel-servis-raporu-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-white">Kasa, Raporlar &amp; Garanti Takibi</h1>
          <p className="text-xs text-zinc-400">
            Tahsilat özeti, en sık yapılan işlemler, parça garantileri ve Excel dışa aktarım
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-xs sm:text-sm font-semibold text-zinc-950 transition"
        >
          <Download className="w-4 h-4" />
          Servis Kayıtlarını Excel (CSV) İndir
        </button>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Toplam Ciro (İş Emri)</span>
            <TrendingUp className="w-4 h-4 text-[#68c93e]" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{formatTRY(metrics.totalRevenue)}</p>
          <div className="mt-3">
            <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
              <span>İşçilik ({metrics.laborShare}%)</span>
              <span>Parça ({100 - metrics.laborShare}%)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex">
              <div className="bg-[#68c93e] h-full" style={{ width: `${metrics.laborShare}%` }} />
              <div className="bg-sky-400 h-full" style={{ width: `${100 - metrics.laborShare}%` }} />
            </div>
          </div>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Tahsil Edilen (Kasa)</span>
            <Wallet className="w-4 h-4 text-[#68c93e]" />
          </div>
          <p className="text-2xl font-bold text-[#68c93e] mt-2">{formatTRY(metrics.totalPaid)}</p>
          <p className="text-xs text-zinc-500 mt-1">
            İşçilik: {formatTRY(metrics.totalLabor)} • Parça: {formatTRY(metrics.totalParts)}
          </p>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Bekleyen Alacak</span>
            <Wallet className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-400 mt-2">{formatTRY(metrics.totalPending)}</p>
          <p className="text-xs text-zinc-500 mt-1">Ödenmemiş ve kısmi ödemeli iş emirleri</p>
        </div>
      </div>

      {/* Top Operations & Parts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#68c93e]" />
            <h2 className="text-sm font-semibold text-white">En Çok Yapılan İşlemler</h2>
          </div>
          {metrics.topOperations.length === 0 ? (
            <p className="text-xs text-zinc-500">Veri yok.</p>
          ) : (
            <div className="space-y-2">
              {metrics.topOperations.map(([name, info]) => (
                <div key={name} className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-800/70">
                  <div>
                    <span className="text-zinc-200 font-medium">{name}</span>
                    <span className="ml-2 text-zinc-500">({info.count} kez)</span>
                  </div>
                  <span className="font-semibold text-[#68c93e]">{formatTRY(info.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-[#68c93e]" />
            <h2 className="text-sm font-semibold text-white">En Çok Değişen Parçalar</h2>
          </div>
          {metrics.topParts.length === 0 ? (
            <p className="text-xs text-zinc-500">Veri yok.</p>
          ) : (
            <div className="space-y-2">
              {metrics.topParts.map(([name, info]) => (
                <div key={name} className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-800/70">
                  <div>
                    <span className="text-zinc-200 font-medium">{name}</span>
                    <span className="ml-2 text-zinc-500">({info.qty} adet)</span>
                  </div>
                  <span className="font-semibold text-[#68c93e]">{formatTRY(info.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Warranty Tracker */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#68c93e]" />
            <div>
              <h2 className="text-base font-semibold text-white">Değişen Parça Garanti Takibi</h2>
              <p className="text-xs text-zinc-400">Plaka, müşteri veya parça adı ile garanti sorgulayın</p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={warrantyQuery}
              onChange={(e) => setWarrantyQuery(e.target.value)}
              placeholder="Plaka, parça veya müşteri ara..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#68c93e]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left text-xs text-zinc-400">
                <th className="py-2 pr-3">Plaka</th>
                <th className="py-2 pr-3">Müşteri</th>
                <th className="py-2 pr-3">Değişen Parça</th>
                <th className="py-2 pr-3">Marka</th>
                <th className="py-2 pr-3">Takılma Tarihi</th>
                <th className="py-2 pr-3">Süre</th>
                <th className="py-2 pr-3">Garanti Bitiş</th>
                <th className="py-2 text-right">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {warrantyRows.map((w) => (
                <tr
                  key={`${w.orderId}-${w.id}`}
                  onClick={() => onOpenOrder(w.orderId)}
                  className="hover:bg-zinc-800/40 cursor-pointer transition"
                >
                  <td className="py-2.5 pr-3 font-mono font-bold text-white text-xs">{w.plate}</td>
                  <td className="py-2.5 pr-3 text-zinc-300 text-xs">{w.customerName}</td>
                  <td className="py-2.5 pr-3 font-medium text-white text-xs">{w.partName}</td>
                  <td className="py-2.5 pr-3 text-zinc-400 text-xs">{w.brand}</td>
                  <td className="py-2.5 pr-3 text-zinc-400 text-xs">{formatDate(w.installedAt)}</td>
                  <td className="py-2.5 pr-3 text-zinc-300 text-xs">{w.warrantyMonths} Ay</td>
                  <td className="py-2.5 pr-3 text-zinc-300 text-xs">
                    {w.expiresAt ? w.expiresAt.toLocaleDateString('tr-TR') : '-'}
                  </td>
                  <td className="py-2.5 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        w.active
                          ? 'bg-[#68c93e]/15 text-[#7ee053]'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {w.active ? 'Garanti Devam Ediyor' : 'Süresi Doldu'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
