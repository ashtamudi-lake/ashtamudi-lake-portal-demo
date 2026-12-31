import { ArrowRight, ArrowUpRight, FilePenLine, Map, MapPin, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { useStoreVersion } from '../hooks/useStoreVersion';

const photos = import.meta.env.BASE_URL + 'images/';
const actions = [
  { to: '/register', key: 'cardRegister', Icon: FilePenLine },
  { to: '/track', key: 'cardTrack', Icon: Search },
  { to: '/map', key: 'cardMap', Icon: Map },
];

export function HomePage() {
  useStoreVersion();
  const { lang, t } = useLanguage();
  const notices = grievanceStore.getNotices().slice(0, 3);
  const metrics = grievanceStore.getDashboardMetrics();
  const counts = [
    ['total', metrics.total],
    ['ongoing', metrics.inProgress + metrics.atrPendingReview],
    ['closedCases', metrics.resolvedOrClosed],
    ['stations', grievanceStore.getWaterQuality().length],
  ] as const;

  return <div className="lake-home">
    <section className="lake-hero">
      <img src={photos + 'mangrove-1280.webp'} srcSet={`${photos}mangrove-760.webp 760w, ${photos}mangrove-1280.webp 1280w`}
        sizes="(max-width: 760px) 100vw, 72vw" alt="" fetchPriority="high"/>
      <div className="lake-wrap relative">
        <div className="lake-location"><MapPin size={16}/>{t('locationLabel')}</div>
        <h1>{t('heroTitle')}</h1>
        <p>{t('lakeIntro')}</p>
      </div>
    </section>
    <div className="lake-wrap">
      <section className="quick-actions" aria-label={t('services')}>
        {actions.map(({to, key, Icon}) => <Link to={to} key={key}>
          <span className="action-symbol"><Icon size={26} strokeWidth={1.8}/></span>
          <span><strong>{t(key + 'Title')}</strong><small>{t(key + 'Desc')}</small></span>
          <ArrowRight className="action-arrow" size={21}/>
        </Link>)}
      </section>
      <div className="lake-content">
        <section className="lake-about">
          <img src={photos + 'about-800.webp'} alt={t('shoreline')} loading="lazy"/>
          <div>
            <h2>{t('aboutTitle')}</h2>
            <p>{t('aboutBody')}</p>
            <Link className="more-link" to="/info/about">{t('readMore')} <ArrowRight size={17}/></Link>
          </div>
        </section>
        <section>
          <div className="lake-heading">
            <h2>{t('latestUpdates')}</h2>
            <Link className="more-link" to="/info/notifications">{t('viewAll')} <ArrowRight size={16}/></Link>
          </div>
          <ul className="lake-news">
            {notices.map(notice => {
              const date = new Date(notice.publishedAt);
              return <li key={notice.id}>
                <Link to="/info/notifications">
                  <time dateTime={notice.publishedAt} title={date.toLocaleDateString(lang + '-IN')}>
                    <b>{date.getDate()}</b>{date.toLocaleDateString(lang + '-IN', {month:'short'})}
                  </time>
                  <span>{lang === 'ml' ? notice.titleMl : notice.title}
                    <small>{notice.referenceNo} · {date.getFullYear()}</small>
                  </span>
                  <ArrowUpRight size={18}/>
                </Link>
              </li>;
            })}
          </ul>
        </section>
      </div>
      <section className="lake-stats">
        <div className="lake-heading">
          <h2>{t('snapshot')}</h2>
          <Link to="/info/reports" className="more-link">{t('navReports')} <ArrowRight size={16}/></Link>
        </div>
        <dl>{counts.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value}</dd></div>)}</dl>
      </section>
    </div>
    <div className="development-credit" lang={lang}>
      <img src={photos + 'tkmce.png'} alt="" width="52" height="52" />
      <div>
        <span>{lang === 'ml' ? 'ഈ പോർട്ടൽ വികസിപ്പിക്കുന്നത്' : 'Being developed by the'}</span>
        <strong>{lang === 'ml' ? 'കമ്പ്യൂട്ടർ സയൻസ് ആൻഡ് എൻജിനീയറിങ് വകുപ്പ്' : 'Department of Computer Science and Engineering'}</strong>
        <a href="https://tkmce.ac.in/">{lang === 'ml' ? 'ടി.കെ.എം. കോളേജ് ഓഫ് എൻജിനീയറിങ്, കൊല്ലം' : 'TKM College of Engineering, Kollam'}</a>
      </div>
    </div>
  </div>;
}
