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
  const { t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Assignment form state
  const [assignDeptId, setAssignDeptId] = useState('dept-kspcb');
  const [assignPriority, setAssignPriority] = useState<ComplaintPriority>('HIGH');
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
  const complaints = grievanceStore.listComplaints({
    status: statusFilter,
    search,
  });

  const selected =
    (selectedId ? grievanceStore.getComplaintById(selectedId) : undefined) ??
    complaints[0];

  const pendingAtr = selected?.actionReports.find(
    (r) => r.reviewStatus === 'PENDING_REVIEW'
  );

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    grievanceStore.assignComplaint(selected.id, {
      departmentId: assignDeptId,
      priority: assignPriority,
      instructions: assignNotes,
      actor: user,
    });
    setAssignNotes('');
    setActionMsg(`Complaint ${selected.trackingNumber} assigned successfully.`);
  };

  const handleReject = () => {
    if (!selected || !rejectReason.trim()) return;
    grievanceStore.updateStatus(selected.id, {
      status: 'REJECTED',
      publicNote: `Complaint closed as non-actionable / outside jurisdiction: ${rejectReason.trim()}`,
      internalNote: rejectReason.trim(),
      actor: user,
    });
    setRejectReason('');
    setActionMsg(`Complaint ${selected.trackingNumber} marked as Rejected.`);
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
        ? `ATR accepted — ${selected.trackingNumber} is now Closed.`
        : `ATR sent back to department for further action.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7E2DC] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B51]">
            AWMU Secretariat Administration • Kollam Collectorate
          </p>
          <h2 className="text-2xl font-bold text-[#0F3F30] mt-0.5">
            Grievance Monitoring & Triage Dashboard
          </h2>
        </div>
        <div className="text-right text-xs text-[#4C6158]">
          <p className="font-bold text-[#1A2622]">{user.fullName}</p>
          <p>{user.designation}</p>
        </div>
      </div>

      {actionMsg && (
        <div className="rounded-md border border-[#A9D5BF] bg-[#EAF6F0] px-4 py-2.5 text-sm font-medium text-[#0F3F30] flex items-center justify-between">
          <span>{actionMsg}</span>
          <button
            type="button"
            onClick={() => setActionMsg(null)}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Grievances', value: metrics.total, icon: ClipboardCheck, tone: 'text-[#0F3F30]' },
          { label: 'Pending Triage', value: metrics.pendingReview, icon: AlertCircle, tone: 'text-[#9A4A00]' },
          { label: 'In Progress', value: metrics.inProgress, icon: Clock, tone: 'text-[#0F5C75]' },
          { label: 'ATR For Review', value: metrics.atrPendingReview, icon: FileCheck2, tone: 'text-[#265C1C]' },
          { label: 'Resolved / Closed', value: metrics.resolvedOrClosed, icon: CheckCircle2, tone: 'text-[#1B6B51]' },
          { label: 'Verified Violations', value: metrics.verifiedViolations, icon: ShieldAlert, tone: 'text-[#9B1C1C]' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-lg border border-[#D8E2DD] p-4">
            <div className="flex items-center justify-between text-xs text-[#546A61] font-medium">
              <span>{kpi.label}</span>
              <kpi.icon className={`w-4 h-4 ${kpi.tone}`} />
            </div>
            <p className={`text-2xl font-bold mt-1.5 ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Category & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-lg border border-[#D8E2DD] p-5">
          <h3 className="text-sm font-bold text-[#0F3F30] mb-3.5">Complaints by Category</h3>
          <div className="space-y-2.5">
            {metrics.byCategory.map((item) => {
              const pct = metrics.total ? Math.round((item.count / metrics.total) * 100) : 0;
              return (
                <div key={item.category}>
                  <div className="flex justify-between text-xs font-medium text-[#2F443B] mb-1">
                    <span>{t(`cat_${item.category}`)}</span>
                    <span>{item.count} ({pct}%)</span>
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
          <h3 className="text-sm font-bold text-[#0F3F30] mb-3.5">Department Workload & Disposal</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E4ECE8] text-[#556B62]">
                  <th className="py-2 font-semibold">Department</th>
                  <th className="py-2 font-semibold text-right">Assigned</th>
                  <th className="py-2 font-semibold text-right">Closed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0]">
                {metrics.byDepartment.map((d) => (
                  <tr key={d.departmentId}>
                    <td className="py-2 font-medium text-[#1A2622]">{d.name}</td>
                    <td className="py-2 text-right font-semibold">{d.assigned}</td>
                    <td className="py-2 text-right font-semibold text-[#1B6B51]">{d.closed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Complaint Queue + Detail & Action Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Queue List */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-[#D8E2DD] overflow-hidden">
          <div className="p-4 border-b border-[#E5ECE8] space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F3F30]">
              Grievance Queue ({complaints.length})
            </h3>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#5D736A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ID, subject, zone..."
                  className="w-full rounded border border-[#C6D4CD] pl-8 pr-2.5 py-1.5 text-xs"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | 'ALL')}
                className="rounded border border-[#C6D4CD] bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Status</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_VERIFICATION">Under Verification</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="UNDER_INSPECTION">Under Inspection</option>
                <option value="ACTION_IN_PROGRESS">Action in Progress</option>
                <option value="ATR_SUBMITTED">ATR Submitted</option>
                <option value="CLOSED">Closed</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#EDF2EF] max-h-[600px] overflow-y-auto">
            {complaints.map((c) => {
              const isSelected = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    setAssignPriority(c.priority);
                    setActionMsg(null);
                  }}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EAF5F0] border-l-4 border-[#14533F]'
                      : 'hover:bg-[#F7FAF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14533F]">{c.trackingNumber}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#1A2622] mt-1 line-clamp-1">
                    {c.subject}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#5A7067]">
                    <span>{c.localBody}</span>
                    <PriorityBadge priority={c.priority} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Complaint Action Workbench */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6">
          {!selected ? (
            <p className="text-sm text-[#5B7067] text-center py-10">
              Select a complaint from the queue to inspect and take action.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5ECE8] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#14533F]">
                      {selected.trackingNumber}
                    </span>
                    <StatusBadge status={selected.status} />
                    <PriorityBadge priority={selected.priority} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F3F30] mt-1.5">{selected.subject}</h3>
                </div>
                <Link
                  to={`/track/${selected.trackingNumber}`}
                  className="text-xs font-semibold text-[#14533F] underline"
                >
                  View Public Track Page →
                </Link>
              </div>

              <p className="text-sm text-[#32463E] leading-relaxed">{selected.description}</p>

              {/* Official-only Complainant & Location Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded bg-[#F6F9F7] border border-[#DFE8E3] p-3.5 text-xs">
                <div>
                  <span className="text-[#5B7067]">Complainant (Restricted PII):</span>
                  <p className="font-semibold text-[#1A2622] mt-0.5">
                    {selected.complainantName} • {selected.complainantPhone}
                  </p>
                </div>
                <div>
                  <span className="text-[#5B7067]">Location & Coordinates:</span>
                  <p className="font-semibold text-[#1A2622] mt-0.5">
                    {selected.localBody} ({selected.latitude}, {selected.longitude})
                  </p>
                </div>
              </div>

              {/* Citizen Uploaded Evidence */}
              {selected.attachments.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4C6158] mb-2">
                    Uploaded Citizen Evidence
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
                    Action-Taken Report (ATR) Awaiting AWMU Approval
                  </h4>
                  <div className="text-sm text-[#1E322A] bg-white rounded border border-[#D3E3DA] p-3 space-y-1">
                    <p>
                      <strong>Submitted by:</strong> {pendingAtr.submittedByName}
                    </p>
                    <p>
                      <strong>Action Summary:</strong> {pendingAtr.actionSummary}
                    </p>
                    {pendingAtr.remedialMeasures && (
                      <p>
                        <strong>Remedial Measures:</strong> {pendingAtr.remedialMeasures}
                      </p>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={atrRemarks}
                    onChange={(e) => setAtrRemarks(e.target.value)}
                    placeholder="Enter AWMU review remarks..."
                    className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-sm"
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleAtrReview('ACCEPTED')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Accept ATR & Close Complaint
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAtrReview('SENT_BACK')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#B45309] bg-[#FFF8EB] text-[#9A4A00] hover:bg-[#FEF0D5] text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Send Back for Further Action
                    </button>
                  </div>
                </div>
              )}

              {/* Action Panel 2: Verify & Assign to Department (for new / under-verification complaints) */}
              {(selected.status === 'SUBMITTED' ||
                selected.status === 'UNDER_VERIFICATION') && (
                <div className="rounded-md border border-[#C7DFD2] bg-[#F6FBF8] p-4 space-y-4">
                  <h4 className="text-sm font-bold text-[#0F3F30]">
                    Verify & Assign to Concerned Department
                  </h4>
                  <form onSubmit={handleAssign} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                          Concerned Department
                        </label>
                        <select
                          value={assignDeptId}
                          onChange={(e) => setAssignDeptId(e.target.value)}
                          className="w-full rounded border border-[#C6D4CD] bg-white px-2.5 py-2 text-xs"
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.code} — {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                          Confirmed Priority
                        </label>
                        <select
                          value={assignPriority}
                          onChange={(e) =>
                            setAssignPriority(e.target.value as ComplaintPriority)
                          }
                          className="w-full rounded border border-[#C6D4CD] bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="NORMAL">Normal (14d SLA)</option>
                          <option value="HIGH">High (5d SLA)</option>
                          <option value="EMERGENCY">Emergency (48h SLA)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                        Internal Instructions to Department Officer (Hidden from Public)
                      </label>
                      <textarea
                        rows={2}
                        value={assignNotes}
                        onChange={(e) => setAssignNotes(e.target.value)}
                        placeholder="Directive for site inspection and sample collection..."
                        className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Verify & Assign Department
                    </button>
                  </form>

                  {/* Optional Reject */}
                  <div className="pt-3 border-t border-[#DCE8E1] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason if rejecting (e.g., outside Ashtamudi jurisdiction / duplicate)"
                      className="flex-1 rounded border border-[#E0C3C3] bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={!rejectReason.trim()}
                      className="px-3.5 py-1.5 rounded border border-[#B91C1C] text-[#9B1C1C] bg-white hover:bg-[#FDF1F1] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                    >
                      Reject Complaint
                    </button>
                  </div>
                </div>
              )}

              {/* Field Inspections Summary */}
              {selected.inspections.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#4C6158] mb-2">
                    Field Inspection Records ({selected.inspections.length})
                  </h4>
                  <div className="space-y-2">
                    {selected.inspections.map((insp) => (
                      <div
                        key={insp.id}
                        className="rounded border border-[#DCE6E1] bg-[#FAFDFB] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#0F3F30]">
                            {insp.inspectorName} • {insp.inspectionDate}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              insp.violationVerified
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#EEF2F0] text-[#3F534B]'
                            }`}
                          >
                            {insp.violationVerified
                              ? `Violation Verified: ${insp.violationType}`
                              : 'No Violation Confirmed'}
                          </span>
                        </div>
                        <p className="text-[#32463E]">{insp.findings}</p>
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
