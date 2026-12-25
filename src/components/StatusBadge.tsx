import type { OrderStatus, PaymentStatus } from '../types';

export function OrderStatusBadge({ status }: { status: OrderStatus | string }) {
  const styles: Record<string, string> = {
    Beklemede: 'bg-slate-800 text-slate-300 border-slate-700',
    'Test / Arıza Tespiti': 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    'Revizyon / Onarım': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    'Teslime Hazır': 'bg-[#68c93e]/15 text-[#7ee053] border-[#68c93e]/35',
    'Teslim Edildi': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || styles.Beklemede
      }`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus | string }) {
  const styles: Record<string, string> = {
    Ödenmedi: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    'Kısmi Ödeme': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Ödendi: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        styles[status] || styles.Ödenmedi
      }`}
    >
      {status}
    </span>
  );
}
