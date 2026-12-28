import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  const { sample, t } = useLanguage();

  const [category, setCategory] = useState<ComplaintCategory | 'ALL'>('ALL');
  const [status, setStatus] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [localBody, setLocalBody] = useState('ALL');
  const [showWaterStations, setShowWaterStations] = useState(true);
  const [params] = useSearchParams();
  const [selectedTracking, setSelectedTracking] = useState(params.get('pin'));
  const [list, setList] = useState(false);

  function showPin(id: string) {
    setSelectedTracking(id);
    setList(false);
    requestAnimationFrame(() => document.getElementById('map-views')?.scrollIntoView({ block: 'start' }));
  }

  const markers = grievanceStore.getPublicMapMarkers({
    category,
    status,
    localBody,
  });
  const waterStations = grievanceStore.getWaterQuality();

  const selected = markers.find((m) => m.trackingNumber === selectedTracking);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5 border-b border-[#D7E2DC] pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F3F30]">
            {t('Ashtamudi Lake GIS Grievance & Monitoring Map')}
          </h2>
          <p className="text-sm text-[#4A5E56] mt-1">
            {t(
              'Geotagged public grievances and KSPCB/AWMU water-quality monitoring stations across Ashtamudi Ramsar Wetland.',
            )}
          </p>
        </div>
        <Link
          to="/register"
          className="px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-sm font-semibold"
        >
          {t('+ Report New Incident')}
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="map-filters bg-white rounded-lg border border-[#D8E2DD] p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3F564D] mr-1">
          <Filter className="w-4 h-4 text-[#14533F]" />
          {t('Filters:')}
        </div>

        <select
          aria-label={t('category')}
          value={category}
          onChange={(e) => setCategory(e.target.value as ComplaintCategory | 'ALL')}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">{t('All Categories')}</option>
          <option value="WATER_POLLUTION">{t('cat_WATER_POLLUTION')}</option>
          <option value="WASTE_DUMPING">{t('cat_WASTE_DUMPING')}</option>
          <option value="INDUSTRIAL_DISCHARGE">{t('cat_INDUSTRIAL_DISCHARGE')}</option>
          <option value="ENCROACHMENT">{t('cat_ENCROACHMENT')}</option>
          <option value="OTHER">{t('cat_OTHER')}</option>
        </select>

        <select
          aria-label={t('status')}
          value={status}
          onChange={(e) => setStatus(e.target.value as ComplaintStatus | 'ALL')}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">{t('All Statuses')}</option>
          <option value="SUBMITTED">{t('Submitted')}</option>
          <option value="UNDER_VERIFICATION">{t('Under Verification')}</option>
          <option value="ASSIGNED">{t('Assigned')}</option>
          <option value="UNDER_INSPECTION">{t('Under Inspection')}</option>
          <option value="ACTION_IN_PROGRESS">{t('Action in Progress')}</option>
          <option value="ATR_SUBMITTED">{t('ATR Submitted')}</option>
          <option value="RESOLVED">{t('st_RESOLVED')}</option>
          <option value="REJECTED">{t('st_REJECTED')}</option>
          <option value="CLOSED">{t('Closed')}</option>
        </select>

        <select
          aria-label={t('localBody')}
          value={localBody}
          onChange={(e) => setLocalBody(e.target.value)}
          className="rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">{t('All Local Bodies')}</option>
          {ASHTAMUDI_LOCAL_BODIES.map((lb) => (
            <option key={t(lb)} value={t(lb)}>
              {t(lb)}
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
          <span>
            {t('Show Water Quality Stations (')}
            {waterStations.length})
          </span>
        </label>
      </div>

      {/* Map + List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="view-switch lg:hidden" id="map-views">
          <button aria-pressed={!list} onClick={() => setList(false)}>
            {t('Map')}
          </button>
          <button aria-pressed={list} onClick={() => setList(true)}>
            {t('List (')}
            {markers.length})
          </button>
        </div>
        <div className={`lg:col-span-8 space-y-3 ${list ? 'hidden lg:block' : ''}`}>
          <AshtamudiMap
            mode="view"
            heightClass="h-[48dvh] min-h-[260px] lg:h-[520px]"
            selectedTracking={selected?.trackingNumber}
            markers={markers}
            waterStations={waterStations}
            showWaterStations={showWaterStations}
            onSelectMarker={(id) => setSelectedTracking(id)}
          />

          {selected && (
            <Link className="selected-pin" to={'/track/' + selected.trackingNumber}>
              <strong>
                {selected.trackingNumber} · {t('st_' + selected.status)}
              </strong>
              <p>{sample(selected.trackingNumber, selected.subject)}</p>
              {t(selected.localBody)} · {t('Track')} →
            </Link>
          )}
          {!markers.length && <p>{t('No grievances match the current map filters.')}</p>}
          {/* Compact Legend */}
          <div className="bg-white rounded border border-[#D8E2DD] px-4 py-2.5 flex flex-wrap items-center gap-4 text-xs text-[#3C5048]">
            <span className="font-bold text-[#0F3F30]">{t('Map Legend:')}</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#B91C1C]" /> {t('New / Submitted')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0F5C75]" /> {t('Assigned')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#C26B00]" /> {t('Inspection / Action')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#1B6B51]" /> {t('ATR / Closed')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0D9488] border border-[#0A2E23]" />{' '}
              {t('Water Quality Station')}
            </span>
          </div>
        </div>

        {/* Right Panel: Reported Incidents List */}
        <div
          className={`lg:col-span-4 bg-white rounded-lg border border-[#D8E2DD] flex-col lg:max-h-[575px] ${list ? 'flex' : 'hidden lg:flex'}`}
        >
          <div className="px-4 py-3 border-b border-[#E5ECE8] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F3F30]">
              {t('Reported Locations (')}
              {markers.length})
            </h3>
            <span className="text-xs text-[#597067]">{t('Public View (No PII)')}</span>
          </div>

          <div className="divide-y divide-[#ECF2EE] lg:overflow-y-auto flex-1">
            {markers.length === 0 ? (
              <p className="p-6 text-sm text-center text-[#5A7067]">
                {t('No grievances match the current map filters.')}
              </p>
            ) : (
              markers.map((m) => (
                <div
                  key={m.trackingNumber}
                  className={`p-3.5 transition-colors ${
                    selectedTracking === m.trackingNumber ? 'bg-[#EEF6F2]' : 'hover:bg-[#F8FBF9]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14533F]">{m.trackingNumber}</span>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#1A2622] mt-1 leading-snug">
                    {sample(m.trackingNumber, m.subject)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 items-center justify-between text-xs text-[#556B62]">
                    <span>{t(m.localBody)}</span>
                    <button className="pin-button" onClick={() => showPin(m.trackingNumber)}>
                      {t('cardMapTitle')}
                    </button>
                    <Link
                      to={`/track/${m.trackingNumber}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#14533F] hover:underline"
                    >
                      <span>{t('Track')}</span>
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
