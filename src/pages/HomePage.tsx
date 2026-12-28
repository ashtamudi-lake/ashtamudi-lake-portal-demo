import { CheckCircle2, Clock, FileText, MapPin, Search, ClipboardCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { useStoreVersion } from '../hooks/useStoreVersion';

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function HomePage() {
  useStoreVersion();
  const { lang, t } = useLanguage();
  const notices = grievanceStore.getNotices().slice(0, 3);
  const metrics = grievanceStore.getDashboardMetrics();
  const stations = grievanceStore.getWaterQuality();

  return (
    <div>
      {/* Hero Banner with Real Ashtamudi Lake Panorama */}
      <section className="relative overflow-hidden border-b border-[#D2DDD7]">
        <div
          className="relative min-h-[410px] sm:min-h-[460px] flex flex-col justify-between bg-cover bg-center"
          style={{ backgroundImage: `url('/images/ashtamudi-hero.jpg')` }}
        >
          {/* Natural bright sky/left-veil overlay so dark forest text stays ultra-legible without looking artificial */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/88 via-white/58 to-white/15" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#0A2E23]/45" />

          {/* Hero Heading Block */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8">
            <div className="max-w-xl border-l-4 border-[#1B6B51] pl-5">
              <h2 className="text-4xl sm:text-5xl font-bold text-[#0F3F30] tracking-tight leading-tight">
                {t('heroTitle')}
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#1C332B] font-medium leading-relaxed">
                {t('heroSubtitle')}
              </p>
            </div>
          </div>

          {/* 3 Primary Citizen Action Cards (matching reference layout) */}
          <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 pb-8 sm:pb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <Link
                to="/register"
                className="group bg-white/97 hover:bg-white rounded-lg border border-[#D4E0DA] hover:border-[#14533F] shadow-md px-5 py-4.5 flex items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-md bg-[#E8F4EE] border border-[#C6E2D4] flex items-center justify-center shrink-0 group-hover:bg-[#14533F] transition-colors">
                  <FileText className="w-6 h-6 text-[#14533F] group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3F30] group-hover:text-[#14533F]">
                    {t('cardRegisterTitle')}
                  </h3>
                  <p className="text-sm text-[#4A5E56] leading-snug mt-0.5">
                    {t('cardRegisterDesc')}
                  </p>
                </div>
              </Link>

              <Link
                to="/track"
                className="group bg-white/97 hover:bg-white rounded-lg border border-[#D4E0DA] hover:border-[#14533F] shadow-md px-5 py-4.5 flex items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-md bg-[#E8F4EE] border border-[#C6E2D4] flex items-center justify-center shrink-0 group-hover:bg-[#1B6B51] transition-colors">
                  <Search className="w-6 h-6 text-[#1B6B51] group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3F30] group-hover:text-[#14533F]">
                    {t('cardTrackTitle')}
                  </h3>
                  <p className="text-sm text-[#4A5E56] leading-snug mt-0.5">
                    {t('cardTrackDesc')}
                  </p>
                </div>
              </Link>

              <Link
                to="/map"
                className="group bg-white/97 hover:bg-white rounded-lg border border-[#D4E0DA] hover:border-[#14533F] shadow-md px-5 py-4.5 flex items-center gap-4 transition-all"
              >
                <div className="w-12 h-12 rounded-md bg-[#EDF4EC] border border-[#CBE0C8] flex items-center justify-center shrink-0 group-hover:bg-[#2E6B3E] transition-colors">
                  <MapPin className="w-6 h-6 text-[#2E6B3E] group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3F30] group-hover:text-[#14533F]">
                    {t('cardMapTitle')}
                  </h3>
                  <p className="text-sm text-[#4A5E56] leading-snug mt-0.5">
                    {t('cardMapDesc')}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area: About Ashtamudi Lake + Latest Updates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: About Ashtamudi Lake Card */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-56 h-44 sm:h-44 rounded-md overflow-hidden border border-[#DCE5E0] shrink-0 bg-[#E6EFEA]">
              <img
                src="/images/ashtamudi-about.jpg"
                alt="Scenic shoreline of Ashtamudi Lake in Kollam, Kerala"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-[#0F3F30]">{t('aboutTitle')}</h3>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#374B43] leading-relaxed">
                {t('aboutBody')}
              </p>
              <Link
                to="/info/about"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-[#14533F] hover:text-[#0A2E23] underline underline-offset-4"
              >
                <span>{t('readMore')}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Right: Latest Updates Card */}
          <div className="lg:col-span-5 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#E5ECE8] pb-3 mb-3.5">
              <h3 className="text-lg font-bold text-[#0F3F30] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1B6B51]" />
                {t('latestUpdates')}
              </h3>
              <Link
                to="/info/notifications"
                className="text-sm font-semibold text-[#14533F] hover:underline"
              >
                {t('viewAll')}
              </Link>
            </div>

            <ul className="divide-y divide-[#EDF2EF]">
              {notices.map((notice) => (
                <li key={notice.id} className="py-2.5 first:pt-0 last:pb-0">
                  <Link
                    to="/info/notifications"
                    className="flex items-start gap-3 group"
                  >
                    <div className="mt-0.5 p-1.5 rounded bg-[#EEF6F2] text-[#14533F] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1A2622] group-hover:text-[#14533F] leading-snug">
                        {lang === 'ml' ? notice.titleMl : notice.title}
                      </p>
                      <p className="text-xs text-[#5E726A] mt-0.5">
                        {formatShortDate(notice.publishedAt)} • {notice.referenceNo}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Institutional Transparency Metrics Strip */}
        <div className="mt-6 bg-white rounded-lg border border-[#D8E2DD] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3F564D]">
              Ashtamudi Grievance & Monitoring Snapshot
            </h3>
            <Link
              to="/info/reports"
              className="text-xs font-semibold text-[#14533F] hover:underline"
            >
              View Public Water Quality & Reports →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded border border-[#E2EAE6] bg-[#F8FBF9] p-3.5">
              <div className="flex items-center justify-between text-[#4F655C] text-xs font-medium">
                <span>Total Grievances Logged</span>
                <ClipboardCheck className="w-4 h-4 text-[#14533F]" />
              </div>
              <p className="text-2xl font-bold text-[#0F3F30] mt-1">{metrics.total}</p>
            </div>
            <div className="rounded border border-[#E2EAE6] bg-[#F8FBF9] p-3.5">
              <div className="flex items-center justify-between text-[#4F655C] text-xs font-medium">
                <span>Active Inspection / Action</span>
                <Clock className="w-4 h-4 text-[#9A4A00]" />
              </div>
              <p className="text-2xl font-bold text-[#0F3F30] mt-1">
                {metrics.inProgress + metrics.atrPendingReview}
              </p>
            </div>
            <div className="rounded border border-[#E2EAE6] bg-[#F8FBF9] p-3.5">
              <div className="flex items-center justify-between text-[#4F655C] text-xs font-medium">
                <span>Resolved & Closed</span>
                <CheckCircle2 className="w-4 h-4 text-[#1B6B51]" />
              </div>
              <p className="text-2xl font-bold text-[#0F3F30] mt-1">
                {metrics.resolvedOrClosed}
              </p>
            </div>
            <div className="rounded border border-[#E2EAE6] bg-[#F8FBF9] p-3.5">
              <div className="flex items-center justify-between text-[#4F655C] text-xs font-medium">
                <span>Water Quality Stations</span>
                <MapPin className="w-4 h-4 text-[#2E6B3E]" />
              </div>
              <p className="text-2xl font-bold text-[#0F3F30] mt-1">{stations.length}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
