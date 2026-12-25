import { useState } from 'react';
import { Lock, User, Eye, EyeOff, MapPin, Phone, ShieldCheck, Wrench, ArrowLeft } from 'lucide-react';
import { api, setAuthToken } from '../api';
import type { AuthUser } from '../types';

interface Props {
  onSuccess: (user: AuthUser) => void;
  onBackToSite?: () => void;
}

export function LoginView({ onSuccess, onBackToSite }: Props) {
  const [username, setUsername] = useState('ergindizel');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(username, password);
      setAuthToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş yapılamadı');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between p-4 sm:p-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-zinc-900/90 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
          {/* Left: Strong Corporate Branding */}
          <div className="lg:col-span-6 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-800 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#68c93e]/10 blur-3xl pointer-events-none" />

            <div className="space-y-6 relative">
              <div className="inline-flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border-2 border-[#68c93e] flex items-center justify-center text-[#68c93e] font-black text-2xl shadow-lg shadow-[#68c93e]/20">
                  ED
                </div>
                <div>
                  <h1 className="text-3xl font-black tracking-wider text-[#68c93e] leading-none">
                    ERGİN DİZEL
                  </h1>
                  <p className="text-xs font-medium text-zinc-300 mt-1">
                    Dizel Pompa, Enjektör &amp; Turbo Teknik Servisi
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#68c93e]/15 border border-[#68c93e]/30 text-[#7ee053] text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  38 Yıllık Sektör Tecrübesi
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Müşteri kartları, araç servis geçmişi, enjektör test &amp; kalibrasyon değerleri,
                  değişen parça garantileri ve cari hesap takibi tek panelde.
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Uzmanlık Sistemleri
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Bosch Common Rail', 'Delphi', 'Denso', 'Siemens / VDO', 'Turbo Revizyon'].map((b) => (
                    <span
                      key={b}
                      className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-zinc-800/80 space-y-2 text-xs text-zinc-400 relative">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#68c93e] shrink-0" />
                Sultangazi Sanko Sanayi Sitesi, 17/A Blok, No: 1, Sultangazi / İstanbul
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#68c93e] shrink-0" />
                <span className="font-semibold text-zinc-200">0532 698 47 20</span> — Nazif Ergin
              </p>
            </div>
          </div>

          {/* Right: Login Form */}
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="self-start mb-4 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#68c93e] transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Web Sitesine Dön
              </button>
            )}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#68c93e] mb-1">
                <Wrench className="w-3.5 h-3.5" />
                Yönetim &amp; Cari Hesap Girişi
              </div>
              <h2 className="text-2xl font-bold text-white">Sisteme Giriş Yapın</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Devam etmek için yetkili kullanıcı adı ve şifrenizi girin.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Kullanıcı Adı</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Kullanıcı adı"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Şifre</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 font-bold text-sm shadow-lg shadow-[#68c93e]/20 transition disabled:opacity-50"
              >
                {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
              </button>
            </form>

            <div className="mt-6 p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 text-xs text-zinc-400">
              <p className="font-medium text-zinc-300 mb-1">Varsayılan Giriş Bilgisi:</p>
              <p>
                Kullanıcı Adı: <code className="text-[#68c93e] font-mono">ergindizel</code> • Şifre:{' '}
                <code className="text-[#68c93e] font-mono">ergin2026</code>
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Giriş yaptıktan sonra üst menüdeki Şifre butonundan şifrenizi değiştirebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
