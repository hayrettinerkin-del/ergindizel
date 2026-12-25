import { useState } from 'react';
import {
  Phone,
  MapPin,
  Wrench,
  Gauge,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Clock,
  Navigation,
  ChevronRight,
} from 'lucide-react';

interface Props {
  isLoggedIn: boolean;
  onOpenAdmin: () => void;
}

const SERVICES = [
  {
    title: 'Common Rail Enjektör Revizyonu',
    desc: 'Bosch, Delphi, Denso ve Siemens/VDO enjektörlerin bilgisayarlı test tezgahında püskürtme, geri dönüş kontrolü, revizyon ve IMA kodlaması.',
    icon: Gauge,
  },
  {
    title: 'Yüksek Basınç Pompa Tamiri',
    desc: 'Common Rail yüksek basınç pompaları ve mekanik dizel pompaların söküm, parça değişimi, basınç kalibrasyonu ve garantili revizyonu.',
    icon: Wrench,
  },
  {
    title: 'Turbo Revizyon & Balans',
    desc: 'Dizel araçlarda turbo geometrisi temizliği, mil ve kartuş revizyonu, yüksek devir balans ayarı ve basınç testi.',
    icon: ShieldCheck,
  },
  {
    title: 'Arıza Tespiti & Mekanik Bakım',
    desc: 'Bilgisayarlı arıza okuma, yakıt hattı ve depo temizliği, kızdırma bujisi, EGR/DPF kontrolleri ve periyodik motor bakımı.',
    icon: CheckCircle2,
  },
];

const SYMPTOMS = [
  'Egzozdan siyah veya beyaz duman atma',
  'Araçta çekiş düşüklüğü ve yokuşta bayılma',
  'Sabahları zor veya geç marş alma',
  'Rölantide sarsıntı, tekleme ve vuruntu',
  'Normalin üzerinde yakıt tüketimi',
  'Motor arıza lambası ve korumaya geçme',
];

export function LandingPage({ isLoggedIn, onOpenAdmin }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [issue, setIssue] = useState('');

  function handleAppointmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      'Merhaba Ergin Dizel,',
      'Web siteniz üzerinden servis/randevu talebi gönderiyorum:',
      '',
      `👤 Ad Soyad: ${name}`,
      `📞 Telefon: ${phone}`,
      `🚗 Araç / Plaka: ${vehicle}`,
      `🔧 Şikayet / Talep: ${issue || 'Arıza tespiti ve fiyat bilgisi'}`,
    ];
    window.open(
      `https://wa.me/905326984720?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Info Bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 text-xs text-zinc-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#68c93e]" />
              Sultangazi Sanko Sanayi Sitesi, 17/A Blok No: 1, İstanbul
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#68c93e]" />
              Pazartesi - Cumartesi: 08:30 - 19:00
            </span>
          </div>
          <a
            href="tel:+905326984720"
            className="inline-flex items-center gap-1.5 font-semibold text-[#68c93e] hover:underline"
          >
            <Phone className="w-3.5 h-3.5" />
            0532 698 47 20 — Nazif Ergin
          </a>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-zinc-900 border-2 border-[#68c93e] flex items-center justify-center text-[#68c93e] font-black text-lg shadow-lg shadow-[#68c93e]/20">
              ED
            </div>
            <div>
              <span className="text-xl font-black tracking-wide text-[#68c93e] block leading-none">
                ERGİN DİZEL
              </span>
              <span className="text-[11px] text-zinc-400">
                Dizel Pompa, Enjektör &amp; Turbo Teknik Servisi
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-300">
            <a href="#hizmetler" className="hover:text-[#68c93e] transition">
              Hizmetlerimiz
            </a>
            <a href="#belirtiler" className="hover:text-[#68c93e] transition">
              Arıza Rehberi
            </a>
            <a href="#randevu" className="hover:text-[#68c93e] transition">
              Randevu Al
            </a>
            <a href="#iletisim" className="hover:text-[#68c93e] transition">
              İletişim &amp; Konum
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="tel:+905326984720"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-white transition"
            >
              <Phone className="w-3.5 h-3.5 text-[#68c93e]" />
              Hemen Ara
            </a>
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#68c93e]/40 text-xs font-semibold text-[#7ee053] transition"
            >
              <Lock className="w-3.5 h-3.5" />
              {isLoggedIn ? 'Yönetim Paneli' : 'Personel Girişi'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/80">
        <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-[#68c93e]/10 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#68c93e]/15 border border-[#68c93e]/30 text-[#7ee053] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              38 Yıllık Tecrübe • Sultangazi Sanko Sanayi Sitesi
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
              Dizel Enjektör, Pompa ve Turbo Sistemlerinde{' '}
              <span className="text-[#68c93e]">Kesin Çözüm</span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              Binek, hafif ticari ve ağır vasıta dizel araçlarınızda çekiş düşüklüğü, siyah duman ve
              yakıt sorunlarına modern test tezgahlarımızla garantili revizyon ve kalibrasyon hizmeti sunuyoruz.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#randevu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 font-bold text-sm shadow-lg shadow-[#68c93e]/20 transition"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp ile Randevu Al
              </a>
              <a
                href="tel:+905326984720"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold text-sm transition"
              >
                <Phone className="w-4 h-4 text-[#68c93e]" />
                0532 698 47 20
              </a>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span className="text-zinc-500 font-semibold uppercase tracking-wider">Uzmanlık:</span>
              {['BOSCH', 'DELPHI', 'DENSO', 'SIEMENS / VDO', 'GARRETT'].map((brand) => (
                <span
                  key={brand}
                  className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 font-mono font-semibold text-zinc-200"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Right Highlight Card */}
          <div className="lg:col-span-5 bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#68c93e]">
                  Neden Ergin Dizel?
                </p>
                <h2 className="text-xl font-bold text-white mt-0.5">Bilgisayarlı Test &amp; Garantili İşçilik</h2>
              </div>
              <Gauge className="w-8 h-8 text-[#68c93e]" />
            </div>

            <ul className="space-y-3.5 text-sm text-zinc-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#68c93e] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Test Tezgahı Raporu:</strong> Her enjektörün püskürtme ve geri
                  dönüş değerleri silindir bazlı ölçülür.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#68c93e] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Orijinal Yedek Parça:</strong> Değişen tüm valf, meme ve
                  regülatör parçaları garantili olarak kayıt altına alınır.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#68c93e] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Filo &amp; Ticari Önceliği:</strong> Transit, Ducato, Master,
                  Sprinter, Crafter ve ağır vasıtalara hızlı servis.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="hizmetler" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#68c93e]">Hizmetlerimiz</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Profesyonel Dizel Servis Çözümleri</h2>
          <p className="text-sm text-zinc-400">
            Aracınızın yakıt ve aşırı besleme sistemleri için uçtan uca teknik servis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.title}
                className="bg-zinc-900/80 border border-zinc-800 hover:border-[#68c93e]/40 rounded-2xl p-6 space-y-3 transition"
              >
                <div className="w-11 h-11 rounded-xl bg-[#68c93e]/15 text-[#68c93e] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">{srv.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{srv.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Symptoms & Appointment Section */}
      <section id="belirtiler" className="bg-zinc-900/50 border-y border-zinc-800/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Symptoms */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#68c93e]">
                Arıza Belirti Rehberi
              </p>
              <h2 className="text-2xl font-bold text-white mt-1">
                Aracınızda Bu Belirtilerden Biri Var mı?
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Erken teşhis, pompa ve motor içi büyük masrafların önüne geçer.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SYMPTOMS.map((sym) => (
                <div
                  key={sym}
                  className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 flex items-start gap-2.5 text-xs text-zinc-200"
                >
                  <AlertTriangle className="w-4 h-4 text-[#68c93e] shrink-0 mt-0.5" />
                  <span>{sym}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick WhatsApp Appointment Form */}
          <div id="randevu" className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <h3 className="text-lg font-bold text-white">Hızlı Servis &amp; Fiyat Talebi</h3>
            <p className="text-xs text-zinc-400 mt-1 mb-5">
              Bilgilerinizi doldurun, doğrudan WhatsApp üzerinden ustamıza iletilsin.
            </p>

            <form onSubmit={handleAppointmentSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Adınız Soyadınız *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Telefon Numaranız *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
                />
              </div>
              <input
                type="text"
                required
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                placeholder="Araç Marka / Model ve Plaka (Örn: Ford Transit 2020 - 34 ABC 123) *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
              />
              <textarea
                rows={3}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="Araçtaki şikayeti kısaca yazın (siyah duman, geç çalışma vb.)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#68c93e]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#68c93e]/20 transition"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp ile Randevu Talebi Gönder
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="iletisim" className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#68c93e]">Konum &amp; İletişim</p>
            <h3 className="text-xl font-bold text-white">ERGİN DİZEL — Sultangazi Sanko Sanayi Sitesi</h3>
            <p className="text-sm text-zinc-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#68c93e] shrink-0" />
              Sanko Sanayi Sitesi, 17/A Blok, No: 1, 34265 Sultangazi / İstanbul
            </p>
            <p className="text-sm text-zinc-300 flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#68c93e] shrink-0" />
              0532 698 47 20 (Nazif Ergin)
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Sanko+Sanayi+Sitesi+17%2FA+Sultangazi+Istanbul"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#68c93e] hover:bg-[#77d64d] text-zinc-950 font-bold text-sm transition"
            >
              <Navigation className="w-4 h-4" />
              Google Haritalar Yol Tarifi
            </a>
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-sm transition"
            >
              <Lock className="w-4 h-4 text-[#68c93e]" />
              {isLoggedIn ? 'Yönetim Paneline Geç' : 'Personel / Cari Girişi'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 border-t border-zinc-900 pt-6">
          <span>© {new Date().getFullYear()} Ergin Dizel — Tüm hakları saklıdır.</span>
          <span>Sultangazi Sanko Sanayi Sitesi • 0532 698 47 20</span>
        </div>
      </footer>
    </div>
  );
}
