import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', key: 'navHome', exact: true },
  { to: '/info/about', key: 'navAbout' },
  { to: '/info/members', key: 'navMembers' },
  { to: '/map', key: 'navMaps' },
  { to: '/info/imp-aop', key: 'navImpAop' },
  { to: '/info/notifications', key: 'navNotifications' },
  { to: '/info/meetings', key: 'navMeetings' },
  { to: '/info/conservation', key: 'navConservation' },
  { to: '/info/reports', key: 'navReports' },
  { to: '/info/citizen', key: 'navCitizenInfo' },
];

export function GovHeader() {
  const { lang, setLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const portalRoute = user?.role === 'AWMU_ADMIN' ? '/admin' : '/department';

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Official Kerala Government Utility Strip */}
      <div className="bg-[#0A2E23] text-[#D7E6DF] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tracking-wide">{t('govStripLeft')}</span>
          <span className="text-[#A8C9BA]">{t('govStripRight')}</span>
        </div>
      </div>

      {/* Main White Masthead */}
      <div className="bg-white border-b border-[#DCE4DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3.5 group">
            {/* Clean institutional emblem: mangrove leaves + Ashtamudi waves */}
            <div className="w-11 h-11 rounded-md bg-[#F0F7F3] border border-[#CBE0D5] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 48 48"
                className="w-8 h-8"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M24 8C19 13 18 19 24 25C30 19 29 13 24 8Z"
                  fill="#1B6B51"
                />
                <path
                  d="M15 15C14 21 17 25 23 26C21 20 19 16 15 15Z"
                  fill="#2E8B57"
                />
                <path
                  d="M33 15C34 21 31 25 25 26C27 20 29 16 33 15Z"
                  fill="#2E8B57"
                />
                <path
                  d="M7 31C12 28.5 17 28.5 22 31C27 33.5 34 33.5 41 30.5"
                  stroke="#14533F"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M10 37C15 35 20 35 25 37C30 39 35 38.5 39 36.5"
                  stroke="#228263"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F3F30] leading-tight tracking-tight group-hover:text-[#1B6B51] transition-colors">
                {t('portalTitle')}
              </h1>
              <p className="text-xs sm:text-sm text-[#4A5D55] leading-snug">
                {t('portalSubtitle')}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Bilingual English | Malayalam Toggle */}
            <div
              className="inline-flex rounded border border-[#C7D6CE] bg-[#F4F7F5] p-0.5 text-xs sm:text-sm font-medium"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-sm transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#14533F] text-white'
                    : 'text-[#2B3E36] hover:bg-[#E6F0EB]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('ml')}
                className={`px-2.5 py-1 rounded-sm transition-colors cursor-pointer ${
                  lang === 'ml'
                    ? 'bg-[#14533F] text-white'
                    : 'text-[#2B3E36] hover:bg-[#E6F0EB]'
                }`}
              >
                മലയാളം
              </button>
            </div>

            {/* Employee Login / Active Official Controls */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={portalRoute}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#14533F] bg-[#EDF6F1] text-[#0F3F30] text-sm font-semibold hover:bg-[#DFEFE7] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#14533F]" />
                  <span>
                    {user.role === 'AWMU_ADMIN'
                      ? 'AWMU Admin'
                      : 'Dept. Portal'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title={t('logout')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D2DDD7] text-[#3E524A] text-sm hover:bg-[#F3F6F4] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-[#C4D3CB] bg-white text-[#1A2622] text-sm font-semibold hover:bg-[#F2F7F4] hover:border-[#14533F] transition-colors"
              >
                <User className="w-4 h-4 text-[#14533F]" />
                <span>{t('employeeLogin')}</span>
              </Link>
            )}

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded border border-[#C7D6CE] text-[#0F3F30] hover:bg-[#F0F6F3]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Deep Wetland Green Navigation Bar */}
      <nav className="bg-[#14533F] text-white" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="hidden lg:flex items-center justify-between overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `px-2.5 py-3 text-[13.5px] font-medium whitespace-nowrap border-b-[3px] transition-colors ${
                    isActive
                      ? 'border-[#8AE0B8] bg-[#0F3F30] text-white font-semibold'
                      : 'border-transparent text-[#E5F2EC] hover:bg-[#104635] hover:text-white'
                  }`
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-2 space-y-1 border-t border-[#1F6A52]">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded text-sm font-medium ${
                      isActive
                        ? 'bg-[#0A2E23] text-[#8AE0B8]'
                        : 'text-[#E5F2EC] hover:bg-[#0F3F30]'
                    }`
                  }
                >
                  {t(item.key)}
                </NavLink>
              ))}
              <div className="pt-2 mt-2 border-t border-[#1F6A52] flex items-center gap-2 px-3 pb-1">
                {user ? (
                  <>
                    <Link
                      to={portalRoute}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 text-center py-2 rounded bg-white text-[#0F3F30] text-sm font-semibold"
                    >
                      {t('officialPortal')}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                        navigate('/');
                      }}
                      className="px-3 py-2 rounded border border-[#4E8E76] text-white text-sm"
                    >
                      {t('logout')}
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 rounded bg-white text-[#0F3F30] text-sm font-semibold"
                  >
                    {t('employeeLogin')}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
