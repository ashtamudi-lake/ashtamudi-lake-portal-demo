import { Link } from 'react-router-dom';
import { Mail, Phone, RotateCcw } from 'lucide-react';
import { grievanceStore } from '../../services/grievanceStore';
import { useLanguage } from '../../i18n/LanguageContext';
import { LakeMark } from './GovHeader';

export function GovFooter() {
  const { t } = useLanguage();
  return <footer className="lake-footer">
    <div className="lake-wrap">
      <div className="footer-links">
        <section>
          <LakeMark/>
          <h2>{t('portalSubtitle')}</h2>
          <p>{t('address')}</p>
        </section>
        <section>
          <h2>{t('services')}</h2>
          <Link to="/register">{t('cardRegisterTitle')}</Link>
          <Link to="/track">{t('cardTrackTitle')}</Link>
          <Link to="/map">{t('navMaps')}</Link>
          <Link to="/login">{t('employeeLogin')}</Link>
        </section>
        <section>
          <h2>{t('contact')}</h2>
          <a href="tel:+914742794900"><Phone size={16}/>0474-2794900</a>
          <a href="mailto:awmu.kollam@kerala.gov.in"><Mail size={16}/>awmu.kollam@kerala.gov.in</a>
        </section>
      </div>
      <div className="demo-bar">
        <span>© 2026 AWMU, Kollam · {t('prototype')}</span>
        <span>{t('photos')} · Wikimedia Commons (CC BY-SA)</span>
        <button onClick={() => { if (window.confirm(t('confirmReset'))) grievanceStore.resetDemoData(); }}>
          <RotateCcw size={14}/>{t('resetDemo')}
        </button>
      </div>
    </div>
  </footer>;
}
