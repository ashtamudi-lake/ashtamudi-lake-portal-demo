import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, MapPin, Shield, Upload, X } from 'lucide-react';
import { ASHTAMUDI_LOCAL_BODIES } from '../data/seedData';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { AshtamudiMap } from '../components/map/AshtamudiMap';
import type { Complaint, ComplaintCategory, ComplaintPriority } from '../types/portal';

const QUICK_LOCATIONS = [
  { label: 'Asramam Jetty', lat: 8.8942, lng: 76.5882, localBody: 'Kollam Municipal Corporation' },
  { label: 'Neendakara Estuary', lat: 8.9438, lng: 76.5442, localBody: 'Neendakara Grama Panchayat' },
  { label: 'Munroe Island', lat: 8.9964, lng: 76.6122, localBody: 'Munroe Island (Mundrothuruthu)' },
  { label: 'Thevally Bridge', lat: 8.9025, lng: 76.5858, localBody: 'Kollam Municipal Corporation' },
];

export function RegisterComplaintPage() {
  const { t, lang } = useLanguage();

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
  const [invalidField, setInvalidField] = useState('');
  const [step, setStep] = useState(0);
  const [reading, setReading] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const steps = ['Issue', 'Location', 'Review'];

  function move(next: number) {
    setError(null);
    setInvalidField('');
    setStep(next);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById('step-title')?.focus());
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setError(null);
    if (files.length + attachments.length > 3) {
      setError('Choose up to three files.');
      e.target.value = '';
      return;
    }
    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        setError('Each file must be under 5 MB.');
        return;
      }
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('Select a photo or PDF.');
        return;
      }
      setReading((n) => n + 1);
      const reader = new FileReader();
      reader.onloadend = () => setReading((n) => n - 1);
      reader.onerror = () => setError('Unable to read file.');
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    function invalid(id: string, message: string) {
      setInvalidField(id);
      setError(message);
      form.querySelector<HTMLElement>('#' + id)?.focus();
    }
    if (step === 0) {
      if (!subject.trim()) return invalid('subject', 'Enter a subject.');
      if (!description.trim()) return invalid('description', 'Describe the incident.');
      if (!reading) move(1);
      return;
    }
    if (step === 1) {
      if (!confirmed) return invalid('confirm-pin', 'Confirm the location before continuing.');
      move(2);
      return;
    }
    if (!complainantName.trim()) return invalid('complainantName', 'Enter your name.');
    if (!/^\d{10}$/.test(complainantPhone.replace(/\s|-/g, '')))
      return invalid('complainantPhone', 'Please enter a valid 10-digit mobile number.');
    if (!form.checkValidity()) return invalid('complainantEmail', 'Enter a valid email address.');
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
      setCopied(false);
      setError(null);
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
              <h2 className="text-xl font-bold">{t('Grievance Registered Successfully')}</h2>
              <p className="text-sm text-[#D4ECE0]">
                {t('Ashtamudi Wetland Management Unit (AWMU), Kollam Collectorate')}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="rounded-md bg-[#F2F8F5] border border-[#C7DFD2] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#466357]">
                  {t('Public Tracking Number')}
                </p>
                <p className="text-2xl font-bold text-[#0F3F30] tracking-wide mt-0.5">
                  {submitted.trackingNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(submitted.trackingNumber);
                  } catch {
                    setError('Copy the number manually.');
                    return;
                  }
                  setError(null);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#14533F] bg-white text-[#14533F] text-sm font-semibold hover:bg-[#EDF6F1] cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{error ? t(error) : t(copied ? 'Copied' : 'Copy Number')}</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-b border-[#E6EEEA] py-4">
              <div>
                <dt className="text-[#566C63]">{t('Subject')}</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">{submitted.subject}</dd>
              </div>
              <div>
                <dt className="text-[#566C63]">{t('Category & Priority')}</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">
                  {t(`cat_${submitted.category}`)} ({t(`pri_${submitted.priority}`)})
                </dd>
              </div>
              <div>
                <dt className="text-[#566C63]">{t('Wetland Zone / Local Body')}</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">{t(submitted.localBody)}</dd>
              </div>
              <div>
                <dt className="text-[#566C63]">{t('Target SLA Deadline')}</dt>
                <dd className="font-semibold text-[#1A2622] mt-0.5">
                  {new Date(submitted.dueAt).toLocaleDateString(lang + '-IN', {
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
                {t('Track This Complaint')}
              </Link>
              <Link
                to={`/map?pin=${submitted.trackingNumber}`}
                className="px-5 py-2.5 rounded border border-[#14533F] text-[#14533F] text-sm font-semibold hover:bg-[#EEF6F2]"
              >
                {t('View Pin on Wetland Map')}
              </Link>
              <button
                type="button"
                onClick={() => {
                  move(0);
                  setConfirmed(false);
                  setCoords({ lat: 8.944, lng: 76.585 });
                  setLocalBody(ASHTAMUDI_LOCAL_BODIES[0]);
                  setComplainantName('');
                  setComplainantPhone('');
                  setComplainantEmail('');
                  setLandmark('');
                  setSubcategory('');
                  setPriority('NORMAL');
                  setCategory('WATER_POLLUTION');
                  setSubmitted(null);
                  setSubject('');
                  setDescription('');
                  setAttachments([]);
                }}
                className="px-4 py-2.5 rounded border border-[#CFDAD4] text-[#3E524A] text-sm font-medium hover:bg-[#F3F6F4] cursor-pointer"
              >
                {t('Register Another Complaint')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 border-b border-[#D7E2DC] pb-4">
        <h2 className="text-2xl font-bold text-[#0F3F30]">{t('cardRegisterTitle')}</h2>
        <p className="text-sm text-[#4A5E56] mt-1">
          {t(
            'Submit pollution, waste dumping, industrial effluent, or mangrove encroachment reports directly to AWMU, Kollam Collectorate.',
          )}
        </p>
      </div>
      <ol className="steps">
        {steps.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined}>
            <button type="button" disabled={i >= step} onClick={() => move(i)}>
              {i + 1}. {t(label)}
            </button>
          </li>
        ))}
      </ol>
      <form onSubmit={handleSubmit} noValidate className="wizard">
        <h2 className="sr-only" id="step-title" tabIndex={-1}>
          {t(steps[step])}
        </h2>
        {step === 0 && (
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2">
              {t('1. Complaint Details')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-semibold text-[#243830] mb-1">
                  {t('Complaint Category *')}
                </label>
                <select
                  id="category"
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
                <label htmlFor="priority" className="block text-sm font-semibold text-[#243830] mb-1">
                  {t('Urgency / Priority *')}
                </label>
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                  className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
                >
                  <option value="NORMAL">{t('Normal (14-day SLA)')}</option>
                  <option value="HIGH">{t('High (5-day SLA)')}</option>
                  <option value="EMERGENCY">{t('Emergency — Active Contamination (48-hr SLA)')}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="subcategory" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Specific Issue / Subcategory (Optional)')}
              </label>
              <input
                type="text"
                id="subcategory"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder={t('e.g., Sewage outfall, Plastic sacks, Oil slick, Mangrove filling')}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Complaint Subject / Title *')}
              </label>
              <input
                type="text"
                required
                id="subject"
                aria-invalid={invalidField === 'subject'}
                aria-describedby={invalidField === 'subject' ? 'field-error' : undefined}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t('Brief summary of the incident')}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Detailed Description *')}
              </label>
              <textarea
                rows={4}
                required
                id="description"
                aria-invalid={invalidField === 'description'}
                aria-describedby={invalidField === 'description' ? 'field-error' : undefined}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t(
                  'Describe what you observed, approximate time, and any visible source of pollution...',
                )}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            {/* Evidence Upload */}
            <div>
              <label className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Photographic / Document Evidence (Up to 3 files, max 5 MB each)')}
              </label>
              <label className="flex items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#BFD1C7] bg-[#F7FAF8] hover:bg-[#EEF6F2] px-4 py-4 text-sm text-[#395348] cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-[#14533F]" />
                <span className="font-medium">{t('Click to attach photos or PDF evidence')}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  disabled={reading > 0}
                  onChange={handleFileChange}
                  className="sr-only"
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
                          {t('PDF Document')}
                        </div>
                      )}
                      <p className="text-xs text-[#3F534B] truncate mt-1">{att.fileName}</p>
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-0.5 rounded-full bg-white/90 border border-[#C6D4CD] text-[#7D1D1D] cursor-pointer"
                        aria-label={t('Remove attachment')}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4 ">
            <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#14533F]" />
              {t('2. Pin Incident Location on Ashtamudi Lake')}
            </h3>

            <div>
              <label htmlFor="localBody" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Local Body / Wetland Zone *')}
              </label>
              <select
                id="localBody"
                value={localBody}
                onChange={(e) => {
                  setLocalBody(e.target.value);
                  setConfirmed(false);
                }}
                className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
              >
                {ASHTAMUDI_LOCAL_BODIES.map((lb) => (
                  <option key={t(lb)} value={t(lb)}>
                    {t(lb)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="landmark" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Nearest Landmark / Boat Jetty')}
              </label>
              <input
                type="text"
                id="landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder={t('e.g., Near Asramam Link Road culvert')}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="text-xs text-[#4C6259] mb-2">
                {t(
                  'Click anywhere on the map to place the exact incident pin, or select a quick reference point:',
                )}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={t(loc.label)}
                    type="button"
                    onClick={() => {
                      setCoords({ lat: loc.lat, lng: loc.lng });
                      setLocalBody(loc.localBody);
                      setConfirmed(true);
                    }}
                    className="px-2 py-1 rounded text-xs font-medium bg-[#EDF5F1] text-[#14533F] border border-[#C7DFD2] hover:bg-[#DFEFE7] cursor-pointer"
                  >
                    {t(loc.label)}
                  </button>
                ))}
              </div>

              <AshtamudiMap
                mode="picker"
                heightClass="h-[290px]"
                selectedCoords={coords}
                onSelectCoords={(lat, lng) => {
                  setCoords({ lat, lng });
                  setConfirmed(true);
                }}
              />

              <div className="mt-2 flex items-center justify-between text-xs text-[#4B5F57] bg-[#F5F8F6] px-3 py-1.5 rounded border border-[#DFE8E3]">
                <span>
                  {t('Lat:')} <strong>{coords.lat}</strong>
                </span>
                <span>
                  {t('Lng:')} <strong>{coords.lng}</strong>
                </span>
              </div>
            </div>
            <label className="flex items-center gap-3">
              <input
                id="confirm-pin"
                aria-invalid={invalidField === 'confirm-pin'}
                aria-describedby={invalidField === 'confirm-pin' ? 'field-error' : undefined}
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              {t('Confirm incident location')}
            </label>
          </div>
        )}
        {step === 2 && (
          <>
            <section className="review">
              <h3>{subject}</h3>
              <p>{description}</p>
              <p>
                {t('cat_' + category)} · {t('pri_' + priority)} {subcategory}
              </p>
              <p>
                {t(localBody)} · {landmark} ({coords.lat}, {coords.lng})
              </p>
              {attachments.map((file, i) => (
                <p key={i}>{file.fileName}</p>
              ))}
            </section>
            <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-[#0F3F30] border-b border-[#E7EFEA] pb-2">
                {t('3. Complainant Information')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="complainantName"
                    className="block text-sm font-semibold text-[#243830] mb-1"
                  >
                    {t('Full Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    id="complainantName"
                    aria-invalid={invalidField === 'complainantName'}
                    aria-describedby={invalidField === 'complainantName' ? 'field-error' : undefined}
                    value={complainantName}
                    onChange={(e) => setComplainantName(e.target.value)}
                    placeholder={t('Enter your name')}
                    className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="complainantPhone"
                    className="block text-sm font-semibold text-[#243830] mb-1"
                  >
                    {t('Mobile Number *')}
                  </label>
                  <input
                    type="tel"
                    required
                    id="complainantPhone"
                    aria-invalid={invalidField === 'complainantPhone'}
                    aria-describedby={invalidField === 'complainantPhone' ? 'field-error' : undefined}
                    value={complainantPhone}
                    onChange={(e) => setComplainantPhone(e.target.value)}
                    placeholder={t('10-digit mobile number')}
                    className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="complainantEmail" className="block text-sm font-semibold text-[#243830] mb-1">
                  {t('Email Address (Optional)')}
                </label>
                <input
                  type="email"
                  id="complainantEmail"
                  aria-invalid={invalidField === 'complainantEmail'}
                  aria-describedby={invalidField === 'complainantEmail' ? 'field-error' : undefined}
                  value={complainantEmail}
                  onChange={(e) => setComplainantEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded bg-[#F2F8F5] border border-[#CFE2D7] p-3 text-xs text-[#2E4A3E]">
                <Shield className="w-4 h-4 text-[#14533F] shrink-0 mt-0.5" />
                <span>
                  <strong>{t('Privacy Protection (AWMU Rule):')}</strong>{' '}
                  {t(
                    'Your personal name, mobile number, and email are restricted to authorized officials and are never displayed on public tracking or map views.',
                  )}
                </span>
              </div>
            </div>
          </>
        )}
        {error && (
          <p id="field-error" role="alert" className="text-red-800 my-3">
            {t(error)}
          </p>
        )}
        <div className="wizard-controls">
          {step > 0 && (
            <button type="button" onClick={() => move(step - 1)}>
              {t('Back')}
            </button>
          )}
          <button type="submit" disabled={reading > 0}>
            {t(step === 2 ? 'submitComplaintBtn' : 'Continue')}
          </button>
        </div>
      </form>
    </div>
  );
}
