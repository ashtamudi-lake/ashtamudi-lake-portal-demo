import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import L from 'leaflet';
import type { PublicMapMarker, WaterQualityStation } from '../../types/portal';

const ASHTAMUDI_CENTER: [number, number] = [8.944, 76.585];

function getStatusColor(status: PublicMapMarker['status']): string {
  switch (status) {
    case 'CLOSED':
    case 'RESOLVED':
      return '#1B6B51';
    case 'ATR_SUBMITTED':
      return '#2E7D32';
    case 'UNDER_INSPECTION':
    case 'ACTION_IN_PROGRESS':
      return '#C26B00';
    case 'ASSIGNED':
      return '#0F5C75';
    case 'REJECTED':
      return '#8F1D1D';
    default:
      return '#B91C1C';
  }
}

interface AshtamudiMapProps {
  mode: 'picker' | 'view';
  heightClass?: string;
  selectedCoords?: { lat: number; lng: number };
  onSelectCoords?: (lat: number, lng: number) => void;
  markers?: PublicMapMarker[];
  waterStations?: WaterQualityStation[];
  showWaterStations?: boolean;
  selectedTracking?: string;
  onSelectMarker?: (trackingNumber: string) => void;
}

export function AshtamudiMap({
  mode,
  heightClass = 'h-[360px]',
  selectedCoords,
  onSelectCoords,
  markers = [],
  waterStations = [],
  showWaterStations = false,
  selectedTracking,
  onSelectMarker,
}: AshtamudiMapProps) {
  const { sample, t } = useLanguage();
  const [tileError, setTileError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const [basemap, setBasemap] = useState<'street' | 'satellite'>('street');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: selectedCoords ? [selectedCoords.lat, selectedCoords.lng] : ASHTAMUDI_CENTER,
      zoom: mode === 'picker' ? 13 : 12,
      scrollWheelZoom: false,
      dragging: !L.Browser.mobile || mode === 'view',
      zoomControl: false,
    });

    L.control.zoom({ zoomInTitle: t('Zoom in'), zoomOutTitle: t('Zoom out') }).addTo(map);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);
    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    if (mode === 'picker' && onSelectCoords) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onSelectCoords(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      tileLayerRef.current = null;
    };
  }, [mode, t]);

  // Switch Street / Satellite tiles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const url =
      basemap === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution = basemap === 'satellite' ? 'Tiles © Esri' : '© OpenStreetMap contributors';

    setTileError(false);
    tileLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 18 })
      .on('tileerror', () => setTileError(true))
      .on('tileload', () => setTileError(false))
      .addTo(map);
  }, [basemap, t]);

  // Render markers or picker pin
  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    if (mode === 'picker' && selectedCoords) {
      const pin = L.circleMarker([selectedCoords.lat, selectedCoords.lng], {
        radius: 10,
        color: '#0A2E23',
        weight: 3,
        fillColor: '#1B6B51',
        fillOpacity: 0.9,
      });
      pin.bindTooltip(t('Selected Complaint Location'), { direction: 'top' });
      pin.addTo(group);
      map.panTo([selectedCoords.lat, selectedCoords.lng], { animate: true });
      return;
    }

    // View mode: Complaint pins
    for (const m of markers) {
      const color = getStatusColor(m.status);
      const circle = L.circleMarker([m.latitude, m.longitude], {
        radius: m.priority === 'EMERGENCY' ? 10 : 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.92,
      });

      const popup = document.createElement('div');
      popup.textContent = [
        m.trackingNumber,
        m.violationVerified ? t('Verified Environmental Violation') : '',
        sample(m.trackingNumber, m.subject),
        t(m.localBody),
        t('st_' + m.status),
      ]
        .filter(Boolean)
        .join('\n');
      popup.style.whiteSpace = 'pre-line';
      // Narrow maps show the selected report below the map instead of obscuring the pin.
      if (!onSelectMarker || map.getSize().x >= 480) {
        circle.bindPopup(popup, { minWidth: 165, maxWidth: 225, maxHeight: 140, closeButton: false });
      }
      circle.on('click', () => {
        if (onSelectMarker) onSelectMarker(m.trackingNumber);
      });
      circle.addTo(group);
      if (m.trackingNumber === selectedTracking) {
        map.setView([m.latitude, m.longitude], 14, { animate: false });
        if (circle.getPopup()) circle.openPopup();
      }
    }

    // Optional Water Quality Monitoring Stations
    if (showWaterStations) {
      for (const s of waterStations) {
        const wqColor = s.status === 'ALERT' ? '#B91C1C' : s.status === 'WATCH' ? '#D97706' : '#0D9488';

        const sq = L.circleMarker([s.latitude, s.longitude], {
          radius: 7,
          color: '#0A2E23',
          weight: 2,
          fillColor: wqColor,
          fillOpacity: 0.85,
          dashArray: '2 2',
        });

        sq.bindPopup(`
          <div style="min-width:190px;font-family:'Source Sans 3',sans-serif;">
            <div style="font-size:11px;font-weight:700;color:#0F5C75;">${t('Water Quality Station')}</div>
            <div style="font-size:13px;font-weight:700;color:#1A2622;margin:2px 0;">${t(s.stationName)}</div>
            <div style="font-size:12px;color:#3E524A;">
              pH: <strong>${s.pH}</strong> • DO: <strong>${s.dissolvedOxygen} mg/L</strong><br/>
              BOD: <strong>${s.bod} mg/L</strong> • ${t('Status')}: <strong>${t(s.status)}</strong>
            </div>
          </div>
        `);
        sq.addTo(group);
      }
    }
  }, [
    mode,
    selectedCoords,
    markers,
    waterStations,
    showWaterStations,
    onSelectMarker,
    selectedTracking,
    t,
    sample,
  ]);

  return (
    <div className="relative rounded-md overflow-hidden border border-[#CBD7D0] bg-[#E8F0EC]">
      <div ref={containerRef} className={`w-full ${heightClass}`} />

      {tileError && (
        <p role="status" className="p-2 text-sm">
          {t('Map tiles unavailable. Try the other map layer.')}
        </p>
      )}
      {/* Crisp Basemap Switcher */}
      <div className="absolute top-3 right-3 z-[400] inline-flex rounded border border-[#B9C9C0] bg-white/95 shadow-sm text-xs font-semibold overflow-hidden">
        <button
          type="button"
          onClick={() => setBasemap('street')}
          className={`px-2.5 py-1.5 cursor-pointer ${
            basemap === 'street' ? 'bg-[#14533F] text-white' : 'text-[#243830] hover:bg-[#EDF4F0]'
          }`}
        >
          {t('Map')}
        </button>
        <button
          type="button"
          onClick={() => setBasemap('satellite')}
          className={`px-2.5 py-1.5 cursor-pointer ${
            basemap === 'satellite' ? 'bg-[#14533F] text-white' : 'text-[#243830] hover:bg-[#EDF4F0]'
          }`}
        >
          {t('Satellite')}
        </button>
      </div>
    </div>
  );
}
