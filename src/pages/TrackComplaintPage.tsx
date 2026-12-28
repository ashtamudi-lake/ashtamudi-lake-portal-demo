import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { useStoreVersion } from '../hooks/useStoreVersion';
import { PriorityBadge, StatusBadge } from '../components/complaints/StatusBadge';
import { AshtamudiMap } from '../components/map/AshtamudiMap';

const DEMO_SAMPLE_IDS = [
  { id: 'AWMU-2026-00001', hint: 'ATR Submitted (Asramam)' },
  { id: 'AWMU-2026-00002', hint: 'Assigned (Sakthikulangara)' },
  { id: 'AWMU-2026-00003', hint: 'New (Munroe Island)' },
  { id: 'AWMU-2026-00005', hint: 'Closed (Thevally)' },
];

export function TrackComplaintPage() {
  useStoreVersion();
  const { trackingNumber: paramId } = useParams<{ trackingNumber?: string }>();
  const navigate = useNavigate();
  const { sample, t, lang } = useLanguage();

  const [query, setQuery] = useState(paramId ?? '');
  const [activeId, setActiveId] = useState(paramId ?? '');
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  useEffect(() => {
    setQuery(paramId ?? '');
    setActiveId(paramId ?? '');
    setFeedbackText('');
    setRating(5);
  }, [paramId]);

  const record = activeId ? grievanceStore.trackComplaint(activeId) : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    setActiveId(cleaned);
    setFeedbackSaved(false);
    navigate(`/track/${encodeURIComponent(cleaned)}`, { replace: true });
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    grievanceStore.submitFeedback(record.trackingNumber, {
      rating,
      comment: feedbackText,
    });
    setFeedbackSaved(true);
    setFeedbackText('');
  };

  return (
    <div className="tracking max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 border-b border-[#D7E2DC] pb-4">
        <h2 className="text-2xl font-bold text-[#0F3F30]">{t('cardTrackTitle')}</h2>
        <p className="text-sm text-[#4A5E56] mt-1">
          {t(
            'Enter your AWMU tracking number to view real-time grievance status, inspection updates, and departmental actions.',
          )}
        </p>
      </div>

      {/* Search Card */}
      <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 mb-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5D736A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('Public Tracking Number')}
              placeholder="AWMU-2026-00001"
              className="w-full rounded border border-[#C5D4CC] pl-10 pr-3 py-2.5 text-sm font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-sm font-semibold cursor-pointer"
          >
            {t('trackNowBtn')}
          </button>
        </form>

        {/* Quick-select demo IDs for smooth presentation */}
        {!record && (
          <div className="mt-3.5 pt-3 border-t border-[#EDF2EF] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5A7067]">{t('Sample Tracking IDs:')}</span>
            {DEMO_SAMPLE_IDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setQuery(item.id);
                  setActiveId(item.id);
                  setFeedbackSaved(false);
                  navigate(`/track/${item.id}`, { replace: true });
                }}
                className="px-2.5 py-1 rounded text-xs font-medium bg-[#F0F7F3] text-[#14533F] border border-[#C9DFD3] hover:bg-[#E1EFE7] cursor-pointer"
              >
                {item.id} <span className="text-[#597267]">({t(item.hint)})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Not Found State */}
      {activeId && !record && (
        <div className="bg-white rounded-lg border border-[#E5C5C5] p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-[#9B1C1C] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#1A2622]">
            {t('Complaint not found')} · {activeId}
          </h3>
          <p className="text-sm text-[#546860] mt-1">
            {t(
              'Please verify the tracking number format (e.g., AWMU-2026-00001) or try one of the sample IDs above.',
            )}
          </p>
        </div>
      )}

      {/* Found Record View */}
      {record && (
        <div className="space-y-6">
          {/* Summary Header */}
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7EFEA] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#14533F] tracking-wide">
                    {record.trackingNumber}
                  </span>
                  <StatusBadge status={record.status} />
                  <PriorityBadge priority={record.priority} />
                  {record.violationVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#F5D08A]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {t('Verified Environmental Violation')}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-[#0F3F30] mt-2">
                  {sample(record.trackingNumber, record.subject)}
                </h3>
                <div className="review">
                  <strong>{t('Latest update')}</strong>
                  <p>{t(record.timeline.at(-1)?.publicNote ?? '')}</p>
                </div>
                <p className="text-sm text-[#3F534B] mt-1.5 leading-relaxed">
                  {sample(record.trackingNumber, record.description)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-sm">
              <div>
                <p className="text-xs text-[#5B7067]">{t('Category')}</p>
                <p className="font-semibold text-[#1A2622] mt-0.5">{t(`cat_${record.category}`)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B7067]">{t('Wetland Zone / Local Body')}</p>
                <p className="font-semibold text-[#1A2622] mt-0.5">{t(record.localBody)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B7067]">{t('Assigned Department')}</p>
                <p className="font-semibold text-[#1A2622] mt-0.5">
                  {t(record.assignedDepartmentName ?? 'Pending AWMU Verification')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5B7067]">{t('Submitted / Target SLA')}</p>
                <p className="font-semibold text-[#1A2622] mt-0.5">
                  {new Date(record.submittedAt).toLocaleDateString(lang + '-IN')} →{' '}
                  {new Date(record.dueAt).toLocaleDateString(lang + '-IN')}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chronological Status Timeline */}
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6">
              <h4 className="text-base font-bold text-[#0F3F30] mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#14533F]" />
                {t('Complaint Lifecycle Timeline')}
              </h4>

              <ol className="relative border-l-2 border-[#C7DDD1] ml-3 space-y-5">
                {[...record.timeline].reverse().map((step, idx) => {
                  const isLatest = idx === 0;
                  return (
                    <li key={step.id} className="pl-6 relative">
                      <span
                        className={`w-3.5 h-3.5 rounded-full absolute -left-[9px] top-1 border-2 border-white ${
                          isLatest ? 'bg-[#14533F] ring-2 ring-[#A9D6C0]' : 'bg-[#6EA38C]'
                        }`}
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={step.toStatus} />
                        <span className="text-xs text-[#5B7067]">
                          {new Date(step.createdAt).toLocaleString(lang + '-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-[#1F312A] mt-1.5">{t(step.publicNote)}</p>
                      <p className="text-xs text-[#5D736A] mt-0.5">
                        {t('Updated by:')} {t(step.actorRole)}
                      </p>
                    </li>
                  );
                })}
              </ol>

              {record.latestAtrSummary && (
                <div className="mt-6 rounded-md bg-[#F2F8F5] border border-[#C7DFD2] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#14533F]">
                    {t('Action-Taken Summary (Public)')}
                  </p>
                  <p className="text-sm text-[#1E312A] mt-1">
                    {sample(record.trackingNumber, record.latestAtrSummary)}
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Location Pin + Citizen Feedback */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-lg border border-[#D8E2DD] p-5">
                <h4 className="text-sm font-bold text-[#0F3F30] mb-3 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#14533F]" />
                  {t('Reported Location')}
                </h4>
                <AshtamudiMap
                  mode="view"
                  heightClass="h-[220px]"
                  selectedCoords={{ lat: record.latitude, lng: record.longitude }}
                  markers={[
                    {
                      trackingNumber: record.trackingNumber,
                      subject: record.subject,
                      category: record.category,
                      priority: record.priority,
                      status: record.status,
                      localBody: record.localBody,
                      latitude: record.latitude,
                      longitude: record.longitude,
                      submittedAt: record.submittedAt,
                      violationVerified: record.violationVerified,
                    },
                  ]}
                />
                {record.landmark && (
                  <p className="text-xs text-[#4C6158] mt-2">
                    <strong>{t('Landmark:')}</strong> {sample(record.trackingNumber, record.landmark)}
                  </p>
                )}
              </div>

              {/* Citizen Feedback Box */}
              {(record.canSubmitFeedback || record.feedback || feedbackSaved) && (
                <div className="bg-white rounded-lg border border-[#D8E2DD] p-5">
                  <h4 className="text-sm font-bold text-[#0F3F30] mb-2">
                    {t('Citizen Satisfaction Feedback')}
                  </h4>
                  {record.feedback ? (
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-1 text-[#B68425]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < record.feedback!.rating ? 'fill-[#B68425]' : 'text-[#D0DBD5]'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-xs font-semibold text-[#3C5048]">
                          {record.feedback.rating}/5
                        </span>
                      </div>
                      {record.feedback.comment && (
                        <p className="text-[#2D4039] italic">
                          “{sample(record.trackingNumber, record.feedback.comment)}”
                        </p>
                      )}
                      <p className="text-xs text-[#1B6B51] flex items-center gap-1 font-medium pt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('Feedback recorded')}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRating(n)}
                            className="p-1 cursor-pointer"
                            aria-label={`${t('Rating')} ${n}/5`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                n <= rating ? 'fill-[#B68425] text-[#B68425]' : 'text-[#CBD6D0]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder={t('Share feedback on the remediation carried out...')}
                        className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded bg-[#14533F] text-white text-xs font-semibold hover:bg-[#0F3F30] cursor-pointer"
                      >
                        {t('Submit Feedback')}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
