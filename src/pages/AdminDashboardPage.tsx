import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Search,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { grievanceStore } from '../services/grievanceStore';
import { useLanguage } from '../i18n/LanguageContext';
import { useStoreVersion } from '../hooks/useStoreVersion';
import { PriorityBadge, StatusBadge } from '../components/complaints/StatusBadge';
import type { ComplaintPriority, ComplaintStatus } from '../types/portal';

export function AdminDashboardPage() {
  useStoreVersion();
  const { user } = useAuth();
  const { sample, t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [queueScroll, setQueueScroll] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Assignment form state
  const [assignDeptId, setAssignDeptId] = useState('dept-kspcb');
  const [assignPriority, setAssignPriority] = useState<ComplaintPriority | null>(null);
  const [assignNotes, setAssignNotes] = useState('');
  // Reject form state
  const [rejectReason, setRejectReason] = useState('');
  // ATR review state
  const [atrRemarks, setAtrRemarks] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'AWMU_ADMIN') return <Navigate to="/department" replace />;

  const metrics = grievanceStore.getDashboardMetrics();
  const departments = grievanceStore.getDepartments();
  const complaints = grievanceStore
    .listComplaints({
      status: statusFilter,
    })
    .filter((c) => {
      const fields = [
        c.trackingNumber,
        c.subject,
        c.localBody,
        c.landmark ?? '',
        sample(c.trackingNumber, c.subject),
        t(c.localBody),
        sample(c.trackingNumber, c.landmark ?? ''),
      ];
      return fields.join(' ').toLowerCase().includes(search.trim().toLowerCase());
    });

  const selected = (selectedId ? grievanceStore.getComplaintById(selectedId) : undefined) ?? complaints[0];

  const pendingAtr = selected?.actionReports.find((r) => r.reviewStatus === 'PENDING_REVIEW');

  function clearDraft() {
    setAssignDeptId('dept-kspcb');
    setAssignPriority(null);
    setAssignNotes('');
    setRejectReason('');
    setSelectedId(selected.id);
    window.scrollTo(0, 0);
    setAtrRemarks('');
    setActionMsg(null);
  }

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    grievanceStore.assignComplaint(selected.id, {
      departmentId: assignDeptId,
      priority: assignPriority ?? selected.priority,
      instructions: assignNotes,
      actor: user,
    });
    setSelectedId(selected.id);
    window.scrollTo(0, 0);
    setAssignNotes('');
    setActionMsg('Complaint assigned');
  };

  const handleReject = () => {
    if (!selected || !rejectReason.trim()) return;
    grievanceStore.updateStatus(selected.id, {
      status: 'REJECTED',
      publicNote: `Complaint closed as non-actionable / outside jurisdiction: ${rejectReason.trim()}`,
      internalNote: rejectReason.trim(),
      actor: user,
    });
    setSelectedId(selected.id);
    window.scrollTo(0, 0);
    setRejectReason('');
    setActionMsg('Complaint rejected');
  };

  const handleAtrReview = (decision: 'ACCEPTED' | 'SENT_BACK') => {
    if (!selected || !pendingAtr) return;
    grievanceStore.reviewActionReport(selected.id, pendingAtr.id, {
      decision,
      reviewRemarks:
        atrRemarks.trim() ||
        (decision === 'ACCEPTED'
          ? 'Action-Taken Report verified and accepted by AWMU Secretariat.'
          : 'Please conduct follow-up remediation and resubmit ATR.'),
      actor: user,
    });
    setAtrRemarks('');
    setActionMsg(
      decision === 'ACCEPTED'
        ? 'Report accepted and complaint closed'
        : `ATR sent back to department for further action.`,
    );
  };

  return (
    <div className="staff max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7E2DC] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B51]">
            {t('AWMU Secretariat Administration • Kollam Collectorate')}
          </p>
          <h2 className="text-2xl font-bold text-[#0F3F30] mt-0.5">
            {t('Grievance Monitoring & Triage Dashboard')}
          </h2>
        </div>
        <div className="text-right text-xs text-[#4C6158]">
          <p className="font-bold text-[#1A2622]">{t(user.fullName)}</p>
          <p>{t(user.designation)}</p>
        </div>
      </div>

      {actionMsg && (
        <div className="rounded-md border border-[#A9D5BF] bg-[#EAF6F0] px-4 py-2.5 text-sm font-medium text-[#0F3F30] flex items-center justify-between">
          <span role="status">
            {t(actionMsg)} · {selectedId && grievanceStore.getComplaintById(selectedId)?.trackingNumber}
          </span>
          <button
            type="button"
            onClick={() => setActionMsg(null)}
            className="text-xs font-bold underline cursor-pointer"
          >
            {t('Dismiss')}
          </button>
        </div>
      )}

      <details className="analytics">
        <summary>{t('Monitoring overview')}</summary>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { label: 'Total Grievances', value: metrics.total, icon: ClipboardCheck, tone: 'text-[#0F3F30]' },
            {
              label: 'Pending Triage',
              value: metrics.pendingReview,
              icon: AlertCircle,
              tone: 'text-[#9A4A00]',
            },
            { label: 'In Progress', value: metrics.inProgress, icon: Clock, tone: 'text-[#0F5C75]' },
            {
              label: 'ATR For Review',
              value: metrics.atrPendingReview,
              icon: FileCheck2,
              tone: 'text-[#265C1C]',
            },
            {
              label: 'Resolved / Closed',
              value: metrics.resolvedOrClosed,
              icon: CheckCircle2,
              tone: 'text-[#1B6B51]',
            },
            {
              label: 'Verified Violations',
              value: metrics.verifiedViolations,
              icon: ShieldAlert,
              tone: 'text-[#9B1C1C]',
            },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-lg border border-[#D8E2DD] p-4">
              <div className="flex flex-wrap items-center justify-between text-xs text-[#546A61] font-medium">
                <span>{t(kpi.label)}</span>
                <kpi.icon className={`w-4 h-4 ${kpi.tone}`} />
              </div>
              <p className={`text-2xl font-bold mt-1.5 ${kpi.tone}`}>{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Category & Department Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5">
            <h3 className="text-sm font-bold text-[#0F3F30] mb-3.5">{t('Complaints by Category')}</h3>
            <div className="space-y-2.5">
              {metrics.byCategory.map((item) => {
                const pct = metrics.total ? Math.round((item.count / metrics.total) * 100) : 0;
                return (
                  <div key={item.category}>
                    <div className="flex justify-between text-xs font-medium text-[#2F443B] mb-1">
                      <span>{t(`cat_${item.category}`)}</span>
                      <span>
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EAF1ED] overflow-hidden">
                      <div
                        className="h-full bg-[#14533F] rounded-full"
                        style={{ width: `${Math.max(pct, item.count > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-[#D8E2DD] p-5">
            <h3 className="text-sm font-bold text-[#0F3F30] mb-3.5">{t('Department Workload & Disposal')}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#E4ECE8] text-[#556B62]">
                    <th className="py-2 font-semibold">{t('Department')}</th>
                    <th className="py-2 font-semibold text-right">{t('Assigned')}</th>
                    <th className="py-2 font-semibold text-right">{t('Closed')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0]">
                  {metrics.byDepartment.map((d) => (
                    <tr key={d.departmentId}>
                      <td className="py-2 font-medium text-[#1A2622]">{t(d.name)}</td>
                      <td className="py-2 text-right font-semibold">{d.assigned}</td>
                      <td className="py-2 text-right font-semibold text-[#1B6B51]">{d.closed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </details>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Queue List */}
        <div
          className={`lg:col-span-5 bg-white rounded-lg border border-[#D8E2DD] overflow-hidden ${selectedId ? 'hidden lg:block' : ''}`}
        >
          <div className="p-4 border-b border-[#E5ECE8] space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F3F30]">
              {t('Grievance Queue (')}
              {complaints.length})
            </h3>
            <div className="flex flex-col gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#5D736A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label={t('Search ID, subject, zone...')}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSelectedId(null);
                    clearDraft();
                  }}
                  placeholder={t('Search ID, subject, zone...')}
                  className="w-full rounded border border-[#C6D4CD] pl-8 pr-2.5 py-1.5 text-xs"
                />
              </div>
              <select
                aria-label={t('Status')}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as ComplaintStatus | 'ALL');
                  setSelectedId(null);
                  clearDraft();
                }}
                className="rounded border border-[#C6D4CD] bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">{t('All Status')}</option>
                <option value="SUBMITTED">{t('Submitted')}</option>
                <option value="UNDER_VERIFICATION">{t('Under Verification')}</option>
                <option value="ASSIGNED">{t('Assigned')}</option>
                <option value="UNDER_INSPECTION">{t('Under Inspection')}</option>
                <option value="ACTION_IN_PROGRESS">{t('Action in Progress')}</option>
                <option value="ATR_SUBMITTED">{t('ATR Submitted')}</option>
                <option value="RESOLVED">{t('st_RESOLVED')}</option>
                <option value="CLOSED">{t('Closed')}</option>
                <option value="REJECTED">{t('Rejected')}</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#EDF2EF] lg:max-h-[600px] lg:overflow-y-auto">
            {!complaints.length && <p className="p-4">{t('No matching complaints')}</p>}
            {complaints.map((c) => {
              const isSelected = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setQueueScroll(window.scrollY);
                    if (window.innerWidth < 1024) window.scrollTo(0, 0);
                    clearDraft();
                    setSelectedId(c.id);
                    setAssignPriority(c.priority);
                    setActionMsg(null);
                  }}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#EAF5F0] border-l-4 border-[#14533F]' : 'hover:bg-[#F7FAF8]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14533F]">{c.trackingNumber}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#1A2622] mt-1 line-clamp-1">
                    {sample(c.trackingNumber, c.subject)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#5A7067]">
                    <span>{t(c.localBody)}</span>
                    <PriorityBadge priority={c.priority} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Complaint Action Workbench */}
        <div
          className={`lg:col-span-7 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6 ${selectedId ? '' : 'hidden lg:block'}`}
        >
          <button
            className="lg:hidden more-link"
            onClick={() => {
              setSelectedId(null);
              requestAnimationFrame(() => window.scrollTo(0, queueScroll));
            }}
          >
            {t('← Back to queue')}
          </button>
          {!selected ? (
            <p className="text-sm text-[#5B7067] text-center py-10">
              {t('Select a complaint from the queue to inspect and take action.')}
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5ECE8] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#14533F]">{selected.trackingNumber}</span>
                    <StatusBadge status={selected.status} />
                    <PriorityBadge priority={selected.priority} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F3F30] mt-1.5">
                    {sample(selected.trackingNumber, selected.subject)}
                  </h3>
                </div>
                <Link
                  to={`/track/${selected.trackingNumber}`}
                  className="text-xs font-semibold text-[#14533F] underline"
                >
                  {t('View Public Track Page →')}
                </Link>
              </div>

              <p className="text-sm text-[#32463E] leading-relaxed">
                {sample(selected.trackingNumber, selected.description)}
              </p>

              {/* Official-only Complainant & Location Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded bg-[#F6F9F7] border border-[#DFE8E3] p-3.5 text-xs">
                <div>
                  <span className="text-[#5B7067]">{t('Complainant (Restricted PII):')}</span>
                  <p className="font-semibold text-[#1A2622] mt-0.5">
                    {selected.complainantName} • {selected.complainantPhone}
                  </p>
                </div>
                <div>
                  <span className="text-[#5B7067]">{t('Location & Coordinates:')}</span>
                  <p className="font-semibold text-[#1A2622] mt-0.5">
                    {t(selected.localBody)} ({selected.latitude}, {selected.longitude})
                  </p>
                </div>
              </div>

              {/* Citizen Uploaded Evidence */}
              {selected.attachments.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4C6158] mb-2">
                    {t('Uploaded Citizen Evidence')}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {selected.attachments.map((att) => (
                      <div key={att.id} className="w-32 border border-[#D4E0DA] rounded p-1.5">
                        {att.mimeType.startsWith('image/') ? (
                          <img
                            src={att.dataUrl}
                            alt={att.fileName}
                            className="w-full h-20 object-cover rounded-sm"
                          />
                        ) : (
                          <div className="h-20 bg-[#EEF5F1] flex items-center justify-center text-xs font-semibold text-[#14533F]">
                            PDF
                          </div>
                        )}
                        <p className="text-[11px] truncate mt-1">{att.fileName}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Panel 1: Review Pending ATR (when status === ATR_SUBMITTED) */}
              {pendingAtr && selected.status === 'ATR_SUBMITTED' && (
                <div className="rounded-md border-2 border-[#1B6B51] bg-[#F2F9F5] p-4 space-y-3">
                  <h4 className="text-sm font-bold text-[#0F3F30] flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-[#14533F]" />
                    {t('Action-Taken Report (ATR) Awaiting AWMU Approval')}
                  </h4>
                  <div className="text-sm text-[#1E322A] bg-white rounded border border-[#D3E3DA] p-3 space-y-1">
                    <p>
                      <strong>{t('Submitted by:')}</strong>{' '}
                      {sample(pendingAtr.id, pendingAtr.submittedByName)}
                    </p>
                    <p>
                      <strong>{t('Action Summary:')}</strong>{' '}
                      {sample(pendingAtr.id, pendingAtr.actionSummary)}
                    </p>
                    {pendingAtr.remedialMeasures && (
                      <p>
                        <strong>{t('Remedial Measures:')}</strong>{' '}
                        {sample(pendingAtr.id, pendingAtr.remedialMeasures)}
                      </p>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    aria-label={t('Enter AWMU review remarks...')}
                    value={atrRemarks}
                    onChange={(e) => setAtrRemarks(e.target.value)}
                    placeholder={t('Enter AWMU review remarks...')}
                    className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleAtrReview('ACCEPTED')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {t('Accept ATR & Close Complaint')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAtrReview('SENT_BACK')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#B45309] bg-[#FFF8EB] text-[#9A4A00] hover:bg-[#FEF0D5] text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      {t('Send Back for Further Action')}
                    </button>
                  </div>
                </div>
              )}

              {/* Action Panel 2: Verify & Assign to Department (for new / under-verification complaints) */}
              {(selected.status === 'SUBMITTED' || selected.status === 'UNDER_VERIFICATION') && (
                <div className="rounded-md border border-[#C7DFD2] bg-[#F6FBF8] p-4 space-y-4">
                  <h4 className="text-sm font-bold text-[#0F3F30]">
                    {t('Verify & Assign to Concerned Department')}
                  </h4>
                  <form onSubmit={handleAssign} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="assignDeptId"
                          className="block text-xs font-semibold text-[#2C4037] mb-1"
                        >
                          {t('Concerned Department')}
                        </label>
                        <select
                          id="assignDeptId"
                          value={assignDeptId}
                          onChange={(e) => setAssignDeptId(e.target.value)}
                          className="w-full rounded border border-[#C6D4CD] bg-white px-2.5 py-2 text-xs"
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.code} — {t(d.name)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                          {t('Confirmed Priority')}
                        </label>
                        <select
                          aria-label={t('Confirmed Priority')}
                          value={assignPriority ?? selected.priority}
                          onChange={(e) => setAssignPriority(e.target.value as ComplaintPriority)}
                          className="w-full rounded border border-[#C6D4CD] bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="NORMAL">{t('Normal (14d SLA)')}</option>
                          <option value="HIGH">{t('High (5d SLA)')}</option>
                          <option value="EMERGENCY">{t('Emergency (48h SLA)')}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="assignNotes"
                        className="block text-xs font-semibold text-[#2C4037] mb-1"
                      >
                        {t('Internal Instructions to Department Officer (Hidden from Public)')}
                      </label>
                      <textarea
                        rows={2}
                        id="assignNotes"
                        value={assignNotes}
                        onChange={(e) => setAssignNotes(e.target.value)}
                        placeholder={t('Directive for site inspection and sample collection...')}
                        className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {t('Verify & Assign Department')}
                    </button>
                  </form>

                  {/* Optional Reject */}
                  <div className="pt-3 border-t border-[#DCE8E1] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      aria-label={t('Reject Complaint')}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder={t(
                        'Reason if rejecting (e.g., outside Ashtamudi jurisdiction / duplicate)',
                      )}
                      className="flex-1 rounded border border-[#E0C3C3] bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={!rejectReason.trim()}
                      className="px-3.5 py-1.5 rounded border border-[#B91C1C] text-[#9B1C1C] bg-white hover:bg-[#FDF1F1] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                    >
                      {t('Reject Complaint')}
                    </button>
                  </div>
                </div>
              )}

              {/* Field Inspections Summary */}
              {selected.inspections.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#4C6158] mb-2">
                    {t('Field Inspection Records (')}
                    {selected.inspections.length})
                  </h4>
                  <div className="space-y-2">
                    {selected.inspections.map((insp) => (
                      <div
                        key={insp.id}
                        className="rounded border border-[#DCE6E1] bg-[#FAFDFB] p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between">
                          <span className="font-bold text-[#0F3F30]">
                            {sample(insp.id, insp.inspectorName)} • {insp.inspectionDate}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              insp.violationVerified
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#EEF2F0] text-[#3F534B]'
                            }`}
                          >
                            {insp.violationVerified
                              ? `${t('Violation verified')} · ${insp.violationType === 'Environmental Violation' ? t('Verified Environmental Violation') : sample(insp.id, insp.violationType ?? '')}`
                              : t('No Violation Confirmed')}
                          </span>
                        </div>
                        <p className="text-[#32463E]">{sample(insp.id, insp.findings)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
