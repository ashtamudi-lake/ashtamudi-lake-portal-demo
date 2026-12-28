import { Link, useParams } from 'react-router-dom';
import { Calendar, Droplets, FileText, Phone, Shield, Users } from 'lucide-react';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';

export function InfoPortalPage() {
  const { section = 'about' } = useParams<{ section?: string }>();
  const { lang } = useLanguage();
  const departments = grievanceStore.getDepartments();
  const notices = grievanceStore.getNotices();
  const stations = grievanceStore.getWaterQuality();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {section === 'about' && (
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E5ECE8] pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B51]">
              Ramsar Wetland of International Importance • Site No. 1204
            </p>
            <h2 className="text-2xl font-bold text-[#0F3F30] mt-1">
              About Ashtamudi Wetland Management Unit (AWMU), Kollam
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7 space-y-4 text-sm sm:text-[15px] text-[#2F443B] leading-relaxed">
              <p>
                <strong>Ashtamudi Lake</strong> (literally &ldquo;Eight Braids&rdquo;) is the{' '}
                <strong>second largest and deepest wetland ecosystem in Kerala</strong>, spanning approximately
                61 sq. km across Kollam district. Designated as a Ramsar Site in 2002, it serves as the ecological
                lifeline for traditional clam fisheries, mangrove habitats, inland navigation, and over a dozen
                riparian local bodies.
              </p>
              <p>
                The <strong>Ashtamudi Wetland Management Unit (AWMU)</strong> operates under the chairmanship of
                the District Collector, Kollam, coordinating line departments including KSPCB, Kollam Municipal
                Corporation, Irrigation, Fisheries, and Revenue to prevent contamination, curb wetland
                encroachment, and execute the Integrated Management Plan (IMP).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded border border-[#DCE6E1] bg-[#F6FAF8] p-3">
                  <p className="text-xs text-[#556B62]">Wetland Area</p>
                  <p className="text-lg font-bold text-[#0F3F30]">~61 sq. km</p>
                </div>
                <div className="rounded border border-[#DCE6E1] bg-[#F6FAF8] p-3">
                  <p className="text-xs text-[#556B62]">Ramsar Designation</p>
                  <p className="text-lg font-bold text-[#0F3F30]">19 Aug 2002</p>
                </div>
                <div className="rounded border border-[#DCE6E1] bg-[#F6FAF8] p-3">
                  <p className="text-xs text-[#556B62]">Major Tributary</p>
                  <p className="text-lg font-bold text-[#0F3F30]">Kallada River</p>
                </div>
              </div>
            </div>
            <div className="md:col-span-5 space-y-3">
              <img
                src={`${import.meta.env.BASE_URL}images/ashtamudi-mangrove.jpg`}
                alt="Mangrove arch and traditional boat in Ashtamudi Lake, Kollam"
                className="w-full h-64 object-cover rounded-md border border-[#D4E0DA]"
              />
              <p className="text-xs text-[#5A7067]">
                Natural mangrove canopy along Ashtamudi backwaters, Kollam (Wikimedia Commons Featured Photo).
              </p>
            </div>
          </div>
        </div>
      )}

      {section === 'members' && (
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#E5ECE8] pb-4 flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#14533F]" />
            <div>
              <h2 className="text-2xl font-bold text-[#0F3F30]">
                AWMU Committee Members & Department Nodal Officers
              </h2>
              <p className="text-sm text-[#556B62]">
                Designated line-department officers responsible for field verification and Action-Taken Reports.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-[#F2F7F4] border-y border-[#D8E2DD] text-[#283E35]">
                  <th className="py-2.5 px-3 font-semibold">Department</th>
                  <th className="py-2.5 px-3 font-semibold">Nodal Officer</th>
                  <th className="py-2.5 px-3 font-semibold">Designation</th>
                  <th className="py-2.5 px-3 font-semibold">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEFED]">
                {departments.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F9FCFA]">
                    <td className="py-3 px-3 font-semibold text-[#0F3F30]">{d.name}</td>
                    <td className="py-3 px-3 text-[#1A2622]">{d.nodalOfficer}</td>
                    <td className="py-3 px-3 text-[#4B5F57]">{d.designation}</td>
                    <td className="py-3 px-3 text-xs text-[#3C5048]">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#14533F]" /> {d.contactPhone}
                      </div>
                      <div className="text-[#5B7067]">{d.email}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'reports' && (
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E5ECE8] pb-4 flex items-center gap-2.5">
            <Droplets className="w-5 h-5 text-[#14533F]" />
            <div>
              <h2 className="text-2xl font-bold text-[#0F3F30]">
                Environmental & Water Quality Monitoring Reports
              </h2>
              <p className="text-sm text-[#556B62]">
                Latest KSPCB–AWMU joint sampling readings across 6 Ashtamudi monitoring stations (December 2026).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-[#F2F7F4] border-y border-[#D8E2DD] text-[#283E35]">
                  <th className="py-2.5 px-3 font-semibold">Monitoring Station</th>
                  <th className="py-2.5 px-3 font-semibold">Local Body</th>
                  <th className="py-2.5 px-3 font-semibold text-right">pH</th>
                  <th className="py-2.5 px-3 font-semibold text-right">DO (mg/L)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">BOD (mg/L)</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEFED]">
                {stations.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F9FCFA]">
                    <td className="py-3 px-3 font-semibold text-[#0F3F30]">{s.stationName}</td>
                    <td className="py-3 px-3 text-[#495E55]">{s.localBody}</td>
                    <td className="py-3 px-3 text-right font-medium">{s.pH}</td>
                    <td className="py-3 px-3 text-right font-medium">{s.dissolvedOxygen}</td>
                    <td className="py-3 px-3 text-right font-medium">{s.bod}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          s.status === 'ALERT'
                            ? 'bg-[#FCEAEA] text-[#8F1D1D]'
                            : s.status === 'WATCH'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#DFF4E8] text-[#0E5434]'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(section === 'notifications' ||
        section === 'meetings' ||
        section === 'imp-aop' ||
        section === 'conservation') && (
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#E5ECE8] pb-4 flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-[#14533F]" />
            <div>
              <h2 className="text-2xl font-bold text-[#0F3F30] capitalize">
                {section === 'imp-aop'
                  ? 'Integrated Management Plan (IMP) & Annual Operation Plan (AOP)'
                  : section === 'meetings'
                    ? 'AWMU Meeting Proceedings & Decisions'
                    : section === 'conservation'
                      ? 'Conservation & Mangrove Restoration Activities'
                      : 'Official Notifications & Circulars'}
              </h2>
              <p className="text-sm text-[#556B62]">
                Published by Ashtamudi Wetland Management Unit (AWMU), Kollam Collectorate.
              </p>
            </div>
          </div>

          {section === 'conservation' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-2">
              <img
                src={`${import.meta.env.BASE_URL}images/ashtamudi-mangrove.jpg`}
                alt="Ashtamudi mangrove conservation"
                className="w-full h-56 object-cover rounded-md border border-[#D4E0DA]"
              />
              <div className="space-y-3 text-sm text-[#31453D] leading-relaxed">
                <h3 className="text-base font-bold text-[#0F3F30]">
                  Active Restoration Initiatives (2026–27)
                </h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Mangrove sapling belt restoration across Munroe Island and Asramam fringes.</li>
                  <li>Silt-trap and floating trash barrier installation at urban stormwater drains.</li>
                  <li>MSC-certified sustainable short-neck clam fishery conservation zones.</li>
                  <li>Monthly Haritha Karma Sena & fisherfolk shoreline clean-up drives.</li>
                </ul>
              </div>
            </div>
          )}

          <div className="divide-y divide-[#EAEFED]">
            {notices.map((n) => (
              <div key={n.id} className="py-4 flex items-start gap-3.5">
                <div className="p-2 rounded bg-[#EEF6F2] text-[#14533F] shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#1B6B51]">{n.referenceNo}</span>
                  <h3 className="text-base font-bold text-[#0F3F30] mt-0.5">
                    {lang === 'ml' ? n.titleMl : n.title}
                  </h3>
                  <p className="text-sm text-[#42574E] mt-1">{n.summary}</p>
                  <p className="text-xs text-[#647B71] mt-1.5">
                    Published:{' '}
                    {new Date(n.publishedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'citizen' && (
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E5ECE8] pb-4 flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#14533F]" />
            <div>
              <h2 className="text-2xl font-bold text-[#0F3F30]">
                Citizen Information, SLA Timelines & Privacy Guidelines
              </h2>
              <p className="text-sm text-[#556B62]">
                How your grievance is verified, inspected, and resolved by AWMU Kollam.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="rounded border border-[#DCE6E1] bg-[#F8FBF9] p-4">
              <p className="font-bold text-[#0F3F30]">1. Register & Pin</p>
              <p className="text-[#455A51] mt-1">
                Submit incident details, mark the location on Ashtamudi Lake, and attach photos to get a unique tracking ID.
              </p>
            </div>
            <div className="rounded border border-[#DCE6E1] bg-[#F8FBF9] p-4">
              <p className="font-bold text-[#0F3F30]">2. Inspection & Action</p>
              <p className="text-[#455A51] mt-1">
                AWMU assigns the concerned department (KSPCB, KMC, Irrigation, Fisheries, or Revenue) for field inspection and ATR.
              </p>
            </div>
            <div className="rounded border border-[#DCE6E1] bg-[#F8FBF9] p-4">
              <p className="font-bold text-[#0F3F30]">3. Privacy Guaranteed</p>
              <p className="text-[#455A51] mt-1">
                Complainant phone, email, and internal remarks are never displayed on public tracking pages or maps.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/register"
              className="px-5 py-2.5 rounded bg-[#14533F] text-white text-sm font-semibold hover:bg-[#0F3F30]"
            >
              Register a Grievance Now
            </Link>
            <Link
              to="/track"
              className="px-5 py-2.5 rounded border border-[#14533F] text-[#14533F] text-sm font-semibold hover:bg-[#EEF6F2]"
            >
              Track Existing Complaint
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
