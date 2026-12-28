import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, MapPin, Shield, Upload, X } from 'lucide-react';
import { ASHTAMUDI_LOCAL_BODIES } from '../data/seedData';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { AshtamudiMap } from '../components/map/AshtamudiMap';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
} from '../types/portal';

const QUICK_LOCATIONS = [
  { label: 'Asramam Jetty', lat: 8.8942, lng: 76.5882, localBody: 'Kollam Municipal Corporation' },
  { label: 'Neendakara Estuary', lat: 8.9438, lng: 76.5442, localBody: 'Neendakara Grama Panchayat' },
  { label: 'Munroe Island', lat: 8.9964, lng: 76.6122, localBody: 'Munroe Island (Mundrothuruthu)' },
  { label: 'Thevally Bridge', lat: 8.9025, lng: 76.5858, localBody: 'Kollam Municipal Corporation' },
];

export function RegisterComplaintPage() {
  const { t } = useLanguage();

  const [category, setCategory] = useState<ComplaintCategory>('WATER_POLLUTION');
  const [subcategory, setSubcategory] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('NORMAL');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [localBody, setLocalBody] = useState(ASHTAMUDI_LOCAL_BODIES[0]);
  const [landmark, setLandmark] = useState('');
  const [coords, setCoords] = useState({ lat: 8.944, lng: 76.585 });
  const [complainantName, setComplainantName] = useState('');
  const [complainantPhone, setComplainantPhone] = useState('');
  const [complainantEmail, setComplainantEmail] = useState('');
  const [attachments, setAttachments] = useState<
    Array<{ fileName: string; mimeType: string; dataUrl: string }>
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<Complaint | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.slice(0, 3).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        setError('Each file must be under 5 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAttachments((prev) => [
            ...prev,
            {
              fileName: file.name,
              mimeType: file.type || 'image/jpeg',
              dataUrl: reader.result as string,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{10}$/.test(complainantPhone.replace(/\s|-/g, ''))) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      const created = grievanceStore.registerComplaint({
        category,
        subcategory,
        subject,
        description,
        priority,
        complainantName,
        complainantPhone: complainantPhone.replace(/\s|-/g, ''),
        complainantEmail,
        latitude: coords.lat,
        longitude: coords.lng,
        localBody,
        landmark,
        attachments,
      });
      setSubmitted(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register complaint.');
    }
  };

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-lg border border-[#BDD7C9] shadow-sm overflow-hidden">
          <div className="bg-[#14533F] text-white px-6 py-5 flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#8AE0B8] shrink-0" />
            <div>
              <h2 className="text-xl font-bold">Grievance Registered Successfully</h2>
              <p className="text-sm text-[#D4ECE0]">
                Ashtamudi Wetland Management Unit (AWMU), Kollam Collectorate
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="rounded-md bg-[#F2F8F5] border border-[#C7DFD2] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#466357]">
                  Public Tracking Number
                </p>
                <p className="text-2xl font-bold text-[#0F3F30] tracking-wide mt-0.5">
                  {submitted.trackingNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(submitted.trackingNumber);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#14533F] bg-white text-[#14533F] text-sm font-semibold hover:bg-[#EDF6F1] cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{copied ? 'Copied' : 'Copy Number'}</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-b border-[#E6EEEA] py-4">
              <div>
                <dt className="text-[#566C63]">Subject</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">{submitted.subject}</dd>
              </div>
              <div>
                <dt className="text-[#566C63]">Category & Priority</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">
                  {t(`cat_${submitted.category}`)} ({t(`pri_${submitted.priority}`)})
                </dd>
              </div>
              <div>
                <dt className="text-[#566C63]">Wetland Zone / Local Body</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">{submitted.localBody}</dd>
              </div>
              <div>
                <dt className="text-[#566C63]">Target SLA Deadline</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">
                  {new Date(submitted.dueAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link
                to={`/track/${submitted.trackingNumber}`}
                className="px-5 py-2.5 rounded bg-[#14533F] text-white text-sm font-semibold hover:bg-[#0F3F30]"
              >
                Track This Complaint
              </Link>
              <Link
                to="/map"
                className="px-5 py-2.5 rounded border border-[#14533F] text-[#14533F] text-sm font-semibold hover:bg-[#EEF6F2]"
              >
                View Pin on Wetland Map
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setSubject('');
                  setDescription('');
                  setAttachments([]);
                }}
                className="px-4 py-2.5 rounded border border-[#CFDAD4] text-[#3E524A] text-sm font-medium hover:bg-[#F3F6F4] cursor-pointer"
              >
                Register Another Complaint
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 border-b border-[#D7E2DC] pb-4">
        <h2 className="text-2xl font-bold text-[#0F3F30]">{t('cardRegisterTitle')}</h2>
        <p className="text-sm text-[#4A5E56] mt-1">
          Submit pollution, waste dumping, industrial effluent, or mangrove encroachment reports directly to AWMU, Kollam Collectorate.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-md border border-[#E5B2B2] bg-[#FDF1F1] px-4 py-3 text-sm text-[#8F1D1D] font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Grievance & Citizen Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2">
              1. Complaint Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#243830] mb-1">
                  Complaint Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                  className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
                >
                  <option value="WATER_POLLUTION">{t('cat_WATER_POLLUTION')}</option>
                  <option value="WASTE_DUMPING">{t('cat_WASTE_DUMPING')}</option>
                  <option value="INDUSTRIAL_DISCHARGE">{t('cat_INDUSTRIAL_DISCHARGE')}</option>
                  <option value="ENCROACHMENT">{t('cat_ENCROACHMENT')}</option>
                  <option value="OTHER">{t('cat_OTHER')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#243830] mb-1">
                  Urgency / Priority *
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                  className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
                >
                  <option value="NORMAL">Normal (14-day SLA)</option>
                  <option value="HIGH">High (5-day SLA)</option>
                  <option value="EMERGENCY">Emergency — Active Contamination (48-hr SLA)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Specific Issue / Subcategory (Optional)
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g., Sewage outfall, Plastic sacks, Oil slick, Mangrove filling"
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Complaint Subject / Title *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the incident"
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you observed, approximate time, and any visible source of pollution..."
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            {/* Evidence Upload */}
            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Photographic / Document Evidence (Up to 3 files, max 5 MB each)
              </label>
              <label className="flex items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#BFD1C7] bg-[#F7FAF8] hover:bg-[#EEF6F2] px-4 py-4 text-sm text-[#395348] cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-[#14533F]" />
                <span className="font-medium">Click to attach photos or PDF evidence</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {attachments.length > 0 && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {attachments.map((att, idx) => (
                    <div
                      key={`${att.fileName}-${idx}`}
                      className="relative rounded border border-[#D4E0DA] p-2 bg-white"
                    >
                      {att.mimeType.startsWith('image/') ? (
                        <img
                          src={att.dataUrl}
                          alt={att.fileName}
                          className="w-full h-20 object-cover rounded-sm"
                        />
                      ) : (
                        <div className="h-20 flex items-center justify-center bg-[#F2F7F4] text-xs font-semibold text-[#14533F]">
                          PDF Document
                        </div>
                      )}
                      <p className="text-xs text-[#3F534B] truncate mt-1">{att.fileName}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-white/90 border border-[#C6D4CD] text-[#7D1D1D] cursor-pointer"
                        aria-label="Remove attachment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Complainant Contact Details */}
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2">
              2. Complainant Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#243830] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={complainantName}
                  onChange={(e) => setComplainantName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#243830] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={complainantPhone}
                  onChange={(e) => setComplainantPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={complainantEmail}
                onChange={(e) => setComplainantEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-start gap-2.5 rounded bg-[#F2F8F5] border border-[#CFE2D7] p-3 text-xs text-[#2E4A3E]">
              <Shield className="w-4 h-4 text-[#14533F] shrink-0 mt-0.5" />
              <span>
                <strong>Privacy Protection (AWMU Rule):</strong> Your personal name, mobile number, and email are restricted to authorized officials and are never displayed on public tracking or map views.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: GIS Location Picker */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4 sticky top-28">
            <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#14533F]" />
              3. Pin Incident Location on Ashtamudi Lake
            </h3>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Local Body / Wetland Zone *
              </label>
              <select
                value={localBody}
                onChange={(e) => setLocalBody(e.target.value)}
                className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
              >
                {ASHTAMUDI_LOCAL_BODIES.map((lb) => (
                  <option key={lb} value={lb}>
                    {lb}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                Nearest Landmark / Boat Jetty
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g., Near Asramam Link Road culvert"
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="text-xs text-[#4C6259] mb-2">
                Click anywhere on the map to place the exact incident pin, or select a quick reference point:
              </p>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={loc.label}
                    type="button"
                    onClick={() => {
                      setCoords({ lat: loc.lat, lng: loc.lng });
                      setLocalBody(loc.localBody);
                    }}
                    className="px-2 py-1 rounded text-xs font-medium bg-[#EDF5F1] text-[#14533F] border border-[#C7DFD2] hover:bg-[#DFEFE7] cursor-pointer"
                  >
                    {loc.label}
                  </button>
                ))}
              </div>

              <AshtamudiMap
                mode="picker"
                heightClass="h-[290px]"
                selectedCoords={coords}
                onSelectCoords={(lat, lng) => setCoords({ lat, lng })}
              />

              <div className="mt-2 flex items-center justify-between text-xs text-[#4B5F57] bg-[#F5F8F6] px-3 py-1.5 rounded border border-[#DFE8E3]">
                <span>Lat: <strong>{coords.lat}</strong></span>
                <span>Lng: <strong>{coords.lng}</strong></span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {t('submitComplaintBtn')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
