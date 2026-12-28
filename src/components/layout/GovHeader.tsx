import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Globe2, Landmark, LogOut, Menu, Phone, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const groups = [
  { title: 'navAbout', links: [
    ['/info/about', 'navAbout'], ['/info/members', 'navMembers'],
    ['/info/imp-aop', 'navImpAop'], ['/info/conservation', 'navConservation'],
  ] },
  { title: 'updates', links: [
    ['/info/notifications', 'navNotifications'], ['/info/meetings', 'navMeetings'],
    ['/info/reports', 'navReports'],
  ] },
  { title: 'services', links: [
    ['/register', 'cardRegisterTitle'], ['/track', 'cardTrackTitle'], ['/info/citizen', 'navCitizenInfo'],
  ] },
];

export function LakeMark() {
  return <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0">
    <circle cx="24" cy="24" r="24" fill="#07584c"/>
    <circle cx="24" cy="14" r="5" fill="#f2c264"/>
    <path d="M8 15Q20 15 23 26Q12 26 8 15" fill="#bde3bb"/>
    <path d="M40 12Q26 14 25 26Q36 25 40 12" fill="white"/>
    <path d="M8 30Q16 26 24 30T40 30M13 36Q18 33 25 36T35 36" stroke="white" strokeWidth="2.3" strokeLinecap="round"/>
  </svg>;
}

export function GovHeader() {
  const { lang, setLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const header = useRef<HTMLElement>(null);
  const [mobile, setMobile] = useState(false);
  const [group, setGroup] = useState('');
  function close() {
    setMobile(false);
    setGroup('');
  }

  useEffect(() => { close(); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  const language = <button className="language" lang={lang === 'en' ? 'ml' : 'en'}
    onClick={() => { setLang(lang === 'en' ? 'ml' : 'en'); close(); }}>
    <Globe2 size={16}/>{lang === 'en' ? 'മലയാളം' : 'English'}
  </button>;
  const phone = <a href="tel:+914742794900" className="flex items-center gap-2 hover:underline">
    <Phone size={14}/>{t('controlRoom')} 0474-2794900
  </a>;

  return <>
    <div className="office-bar">
      <div className="lake-wrap flex items-center justify-between">
        <span className="flex items-center gap-2"><Landmark size={15}/>{t('govStripLeft')}</span>
        <div className="office-tools">{phone}{language}</div>
      </div>
    </div>
    <header className="mast" ref={header} onKeyDown={e => {
      if (e.key !== 'Escape') return;
      if (group) {
        document.getElementById(group + '-button')?.focus();
        setGroup('');
      } else if (mobile) {
        document.getElementById('menu-button')?.focus();
        close();
      }
    }}>
      <div className="lake-wrap flex items-center justify-between gap-2">
        <Link to="/" className="lake-brand" onClick={close}>
          <LakeMark/><span>{t('portalTitle')}<small>{t('agency')}</small></span>
        </Link>
        <div className="mobile-tools">{language}
          <button id="menu-button" aria-expanded={mobile} aria-controls="site-nav" aria-label={t('menu')}
            onClick={() => { setMobile(!mobile); setGroup(''); }}>
            {mobile ? <X/> : <Menu/>}
          </button>
        </div>
        <nav id="site-nav" aria-label={t('menu')} className={mobile ? 'is-open' : ''}>
          <NavLink to="/" onClick={close}>{t('navHome')}</NavLink>
          {groups.map(({title, links}, i) => <div key={title} className="contents">
            {i === 1 && <NavLink to="/map" onClick={close}>{t('navMaps')}</NavLink>}
            <div className="nav-group">
              <button id={title + '-button'} aria-expanded={group === title} aria-controls={title + '-links'}
                className={links.some(([to]) => pathname.startsWith(to)) ? 'active' : ''}
                onClick={() => setGroup(group === title ? '' : title)}>
                {t(title)} <ChevronDown size={15}/>
              </button>
              <div id={title + '-links'} className="nav-links" hidden={group !== title}>
                {links.map(([to, label]) => <NavLink key={to} to={to} onClick={close}>{t(label)}</NavLink>)}
              </div>
            </div>
          </div>)}
          <div className="employee">
            <Link to={user ? (user.role === 'AWMU_ADMIN' ? '/admin' : '/department') : '/login'} onClick={close}>
              <UserRound size={17}/>{t(user ? 'officialPortal' : 'employeeLogin')}
            </Link>
            {user && <button aria-label={t('logout')} onClick={() => { logout(); close(); navigate('/'); }}><LogOut size={18}/></button>}
          </div>
          <div className="mobile-contact">{t('portalSubtitle')}{phone}</div>
        </nav>
      </div>
    </header>
  </>;
}
