import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Droplets, ExternalLink, Filter } from 'lucide-react';
import { ASHTAMUDI_LOCAL_BODIES } from '../data/seedData';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { useStoreVersion } from '../hooks/useStoreVersion';
import { AshtamudiMap } from '../components/map/AshtamudiMap';
import { StatusBadge } from '../components/complaints/StatusBadge';
import type { ComplaintCategory, ComplaintStatus } from '../types/portal';

export function WetlandMapPage() {
  useStoreVersion();
  const { t } = useLanguage();

  const [category, setCategory] = useState<ComplaintCategory | 'ALL'>('ALL');
  const [status, setStatus] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [localBody, setLocalBody] = useState('ALL');
  const [showWaterStations, setShowWaterStations] = useState(true);
  const [selectedTracking, setSelectedTracking] = useState<string | null>(null);

  const markers = grievanceStore.getPublicMapMarkers({
    category,
    status,
    localBody,
  });
  const waterStations = grievanceStore.getWaterQuality();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5 border-b border-[#D7E2DC] pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F3F30]">
            Ashtamudi Lake GIS Grievance & Monitoring Map
          </h2>
          <p className="text-sm text-[#4A5E56] mt-1">
            Geotagged public grievances and KSPCB/AWMU water-quality monitoring stations across Ashtamudi Ramsar Wetland.
          </p>
        </div>
        <Link
          to="/register"
          className="px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-sm font-semibold"
        >
          + Report New Incident
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg border border-[#D8E2DD] p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3F564D] mr-1">
          <Filter className="w-4 h-4 text-[#14533F]" />
          Filters:
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ComplaintCategory | 'ALL')}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">All Categories</option>
          <option value="WATER_POLLUTION">{t('cat_WATER_POLLUTION')}</option>
          <option value="WASTE_DUMPING">{t('cat_WASTE_DUMPING')}</option>
          <option value="INDUSTRIAL_DISCHARGE">{t('cat_INDUSTRIAL_DISCHARGE')}</option>
          <option value="ENCROACHMENT">{t('cat_ENCROACHMENT')}</option>
          <option value="OTHER">{t('cat_OTHER')}</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ComplaintStatus | 'ALL')}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_VERIFICATION">Under Verification</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="UNDER_INSPECTION">Under Inspection</option>
          <option value="ACTION_IN_PROGRESS">Action in Progress</option>
          <option value="ATR_SUBMITTED">ATR Submitted</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          value={localBody}
          onChange={(e) => setLocalBody(e.target.value)}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">All Local Bodies</option>
          {ASHTAMUDI_LOCAL_BODIES.map((lb) => (
            <option key={lb} value={lb}>
              {lb}
            </option>
          ))}
        </select>

        <label className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-[#1F342C] cursor-pointer">
          <input
            type="checkbox"
            checked={showWaterStations}
            onChange={(e) => setShowWaterStations(e.target.checked)}
            className="accent-[#14533F] w-4 h-4"
          />
          <Droplets className="w-4 h-4 text-[#0F5C75]" />
          <span>Show Water Quality Stations ({waterStations.length})</span>
        </label>
      </div>

      {/* Map + List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-3">
          <AshtamudiMap
            mode="view"
            heightClass="h-[520px]"
            markers={markers}
            waterStations={waterStations}
            showWaterStations={showWaterStations}
            onSelectMarker={(id) => setSelectedTracking(id)}
          />

          {/* Compact Legend */}
          <div className="bg-white rounded border border-[#D8E2DD] px-4 py-2.5 flex flex-wrap items-center gap-4 text-xs text-[#3C5048]">
            <span className="font-bold text-[#0F3F30]">Map Legend:</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#B91C1C]" /> New / Submitted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0F5C75]" /> Assigned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#C26B00]" /> Inspection / Action
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#1B6B51]" /> ATR / Closed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0D9488] border border-[#0A2E23]" /> Water Quality Station
            </span>
          </div>
        </div>

        {/* Right Panel: Reported Incidents List */}
        <div className="lg:col-span-4 bg-white rounded-lg border border-[#D8E2DD] flex flex-col max-h-[575px]">
          <div className="px-4 py-3 border-b border-[#E5ECE8] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F3F30]">
              Reported Locations ({markers.length})
            </h3>
            <span className="text-xs text-[#597067]">Public View (No PII)</span>
          </div>

          <div className="divide-y divide-[#ECF2EE] overflow-y-auto flex-1">
            {markers.length === 0 ? (
              <p className="p-6 text-sm text-center text-[#5A7067]">
                No grievances match the current map filters.
              </p>
            ) : (
              markers.map((m) => (
                <div
                  key={m.trackingNumber}
                  className={`p-3.5 transition-colors ${
                    selectedTracking === m.trackingNumber
                      ? 'bg-[#EEF6F2]'
                      : 'hover:bg-[#F8FBF9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14533F]">
                      {m.trackingNumber}
                    </span>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#1A2622] mt-1 leading-snug">
                    {m.subject}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#556B62]">
                    <span>{m.localBody}</span>
                    <Link
                      to={`/track/${m.trackingNumber}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#14533F] hover:underline"
                    >
                      <span>Track</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
