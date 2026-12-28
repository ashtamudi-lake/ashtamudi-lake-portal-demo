import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { grievanceStore } from '../../services/grievanceStore';
import { useLanguage } from '../../i18n/LanguageContext';

export function GovFooter() {
  const { t } = useLanguage();

  const handleReset = () => {
    if (window.confirm('Reset all demo complaints and updates back to initial seeded data?')) {
      grievanceStore.resetDemoData();
    }
  };

  return (
    <footer className="bg-[#0D382B] text-[#CDE0D7] border-t border-[#1A5844] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <h2 className="text-white font-semibold text-base mb-2">
            Ashtamudi Wetland Management Unit (AWMU)
          </h2>
          <p className="text-[#A8C6B8] leading-relaxed">
            District Collectorate, Civil Station, Kollam, Kerala — 691013.
            Central digital grievance and wetland monitoring initiative for
            Ashtamudi Lake (Ramsar Site No. 1204).
          </p>
        </div>

        <div>
          <h2 className="text-white font-semibold text-base mb-2">Quick Citizen Links</h2>
          <ul className="space-y-1.5 text-[#B9D3C7]">
            <li>
              <Link to="/register" className="hover:text-white underline-offset-2 hover:underline">
                Register Environmental Grievance
              </Link>
            </li>
            <li>
              <Link to="/track" className="hover:text-white underline-offset-2 hover:underline">
                Track Complaint Status
              </Link>
            </li>
            <li>
              <Link to="/map" className="hover:text-white underline-offset-2 hover:underline">
                Ashtamudi GIS Wetland Map
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white underline-offset-2 hover:underline">
                AWMU / Department Official Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-white font-semibold text-base mb-2">Contact & Demo Controls</h2>
          <p className="text-[#A8C6B8] mb-1">Collectorate Control Room: 0474-2794900</p>
          <p className="text-[#A8C6B8] mb-4">Email: awmu.kollam@kerala.gov.in</p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#346E5A] bg-[#134737] text-[#E3F1EA] text-xs font-medium hover:bg-[#1B5D48] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('resetDemo')}</span>
          </button>
        </div>
      </div>

      <div className="bg-[#08261D] border-t border-[#144435]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8EB2A2]">
          <span>
            © 2026 Ashtamudi Wetland Management Unit (AWMU), Kollam Collectorate. Prototype Demo Build.
          </span>
          <span>Lake Photography: Wikimedia Commons (CC BY-SA)</span>
        </div>
      </div>
    </footer>
  );
}
