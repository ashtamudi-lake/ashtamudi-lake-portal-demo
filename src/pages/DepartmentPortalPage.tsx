import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { grievanceStore } from '../services/grievanceStore';
import { useStoreVersion } from '../hooks/useStoreVersion';
import { PriorityBadge, StatusBadge } from '../components/complaints/StatusBadge';

export function DepartmentPortalPage() {
  useStoreVersion();
  const { user } = useAuth();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectionDate, setInspectionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [findings, setFindings] = useState('');
  const [violationVerified, setViolationVerified] = useState(true);
  const [violationType, setViolationType] = useState('');

  const [actionSummary, setActionSummary] = useState('');
  const [remedialMeasures, setRemedialMeasures] = useState('');
  const [atrFile, setAtrFile] = useState<{ name: string; dataUrl: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'AWMU_ADMIN') return <Navigate to="/admin" replace />;

  const dept = grievanceStore
    .getDepartments()
    .find((d) => d.id === user.departmentId);

  const assignedComplaints = grievanceStore.listComplaints({
    departmentId: user.departmentId,
  });

  const selected =
    (selectedId
      ? assignedComplaints.find((c) => c.id === selectedId)
      : undefined) ?? assignedComplaints[0];

  const handleInspectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !findings.trim()) return;
    grievanceStore.logInspection(selected.id, {
      inspectionDate,
      findings,
      violationVerified,
      violationType,
      actor: user,
    });
    setFindings('');
    setViolationType('');
    setNotice(`Field inspection logged for ${selected.trackingNumber}.`);
  };

  const handleAtrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !actionSummary.trim()) return;
    grievanceStore.submitActionReport(selected.id, {
      actionSummary,
      remedialMeasures,
      evidenceName: atrFile?.name,
      evidenceDataUrl: atrFile?.dataUrl,
      actor: user,
    });
    setActionSummary('');
    setRemedialMeasures('');
    setAtrFile(null);
    setNotice(
      `Action-Taken Report submitted to AWMU Secretariat for ${selected.trackingNumber}.`
    );
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAtrFile({ name: file.name, dataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7E2DC] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B51]">
            Department & Field Inspection Portal
          </p>
          <h2 className="text-2xl font-bold text-[#0F3F30] mt-0.5">
            {dept?.name ?? 'Line Department Portal'}
          </h2>
        </div>
        <div className="text-right text-xs text-[#4C6158]">
          <p className="font-bold text-[#1A2622]">{user.fullName}</p>
          <p>{user.designation}</p>
        </div>
      </div>

      {notice && (
        <div className="rounded-md border border-[#A9D5BF] bg-[#EAF6F0] px-4 py-2.5 text-sm font-medium text-[#0F3F30] flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Assigned Queue */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-[#D8E2DD] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5ECE8] bg-[#F7FAF8]">
            <h3 className="text-sm font-bold text-[#0F3F30]">
              Assigned to {dept?.code} ({assignedComplaints.length})
            </h3>
          </div>

          {assignedComplaints.length === 0 ? (
            <p className="p-6 text-sm text-center text-[#5A7067]">
              No complaints currently assigned to your department.
            </p>
          ) : (
            <div className="divide-y divide-[#EDF2EF]">
              {assignedComplaints.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    setNotice(null);
                  }}
                  className={`w-full text-left p-3.5 cursor-pointer transition-colors ${
                    selected?.id === c.id
                      ? 'bg-[#EAF5F0] border-l-4 border-[#14533F]'
                      : 'hover:bg-[#F7FAF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14533F]">
                      {c.trackingNumber}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#1A2622] mt-1">{c.subject}</p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#5A7067]">
                    <span>{c.localBody}</span>
                    <PriorityBadge priority={c.priority} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Field Inspection & ATR Forms */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-[#D8E2DD] p-5 sm:p-6">
          {!selected ? (
            <p className="text-sm text-[#5B7067] text-center py-10">
              Select an assigned complaint to record a field inspection or submit an Action-Taken Report.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#E5ECE8] pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#14533F]">
                    {selected.trackingNumber}
                  </span>
                  <StatusBadge status={selected.status} />
                  <PriorityBadge priority={selected.priority} />
                </div>
                <h3 className="text-lg font-bold text-[#0F3F30] mt-1.5">{selected.subject}</h3>
                <p className="text-sm text-[#384C44] mt-1">{selected.description}</p>
                {selected.assignments[selected.assignments.length - 1]?.instructions && (
                  <div className="mt-3 rounded bg-[#FEF8EC] border border-[#F0D79A] px-3.5 py-2.5 text-xs text-[#784900]">
                    <strong>AWMU Secretariat Directive:</strong>{' '}
                    {selected.assignments[selected.assignments.length - 1].instructions}
                  </div>
                )}
              </div>

              {/* Show Sent-Back Remarks if any */}
              {selected.actionReports.some((r) => r.reviewStatus === 'SENT_BACK') && (
                <div className="rounded border border-[#EAB5B5] bg-[#FDF2F2] p-3.5 text-xs text-[#8F1D1D]">
                  <strong>AWMU Review Remarks (Further Action Required):</strong>{' '}
                  {
                    [...selected.actionReports]
                      .reverse()
                      .find((r) => r.reviewStatus === 'SENT_BACK')?.reviewRemarks
                  }
                </div>
              )}

              {/* Step A: Field Inspection Form */}
              {(selected.status === 'ASSIGNED' ||
                selected.status === 'UNDER_INSPECTION' ||
                selected.status === 'ACTION_IN_PROGRESS') && (
                <form
                  onSubmit={handleInspectionSubmit}
                  className="rounded-md border border-[#D4E2DA] bg-[#F8FBF9] p-4 space-y-3"
                >
                  <h4 className="text-sm font-bold text-[#0F3F30] flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-[#14533F]" />
                    Step 1: Record Site Inspection Findings
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                        Inspection Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={inspectionDate}
                        onChange={(e) => setInspectionDate(e.target.value)}
                        className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A2622] cursor-pointer pb-1.5">
                        <input
                          type="checkbox"
                          checked={violationVerified}
                          onChange={(e) => setViolationVerified(e.target.checked)}
                          className="accent-[#14533F] w-4 h-4"
                        />
                        <ShieldCheck className="w-4 h-4 text-[#92400E]" />
                        <span>Verify as Environmental Violation</span>
                      </label>
                    </div>
                  </div>

                  {violationVerified && (
                    <div>
                      <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                        Violation Classification
                      </label>
                      <input
                        type="text"
                        value={violationType}
                        onChange={(e) => setViolationType(e.target.value)}
                        placeholder="e.g., Untreated Effluent Discharge / Wetland Buffer Encroachment"
                        className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                      Site Inspection Findings *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={findings}
                      onChange={(e) => setFindings(e.target.value)}
                      placeholder="Summarize physical verification, sampling readings, and responsible party identified..."
                      className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-[#0F5C75] hover:bg-[#0B4659] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Field Inspection Record
                  </button>
                </form>
              )}

              {/* Step B: Submit Action-Taken Report (ATR) */}
              {(selected.status === 'ASSIGNED' ||
                selected.status === 'UNDER_INSPECTION' ||
                selected.status === 'ACTION_IN_PROGRESS') && (
                <form
                  onSubmit={handleAtrSubmit}
                  className="rounded-md border border-[#BDD7C9] bg-[#F2F8F5] p-4 space-y-3"
                >
                  <h4 className="text-sm font-bold text-[#0F3F30] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#14533F]" />
                    Step 2: Submit Action-Taken Report (ATR) to AWMU
                  </h4>

                  <div>
                    <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                      Action Taken Summary *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={actionSummary}
                      onChange={(e) => setActionSummary(e.target.value)}
                      placeholder="Describe enforcement action, waste clearance, pipe sealing, or stop-memo issued..."
                      className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2C4037] mb-1">
                      Preventive / Remedial Measures
                    </label>
                    <input
                      type="text"
                      value={remedialMeasures}
                      onChange={(e) => setRemedialMeasures(e.target.value)}
                      placeholder="e.g., Penalty levied, warning board erected, periodic monitoring scheduled"
                      className="w-full rounded border border-[#C6D4CD] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#B9CEC2] bg-white text-xs font-medium text-[#2A4238] cursor-pointer hover:bg-[#EDF5F1]">
                      <Upload className="w-3.5 h-3.5 text-[#14533F]" />
                      <span>{atrFile ? atrFile.name : 'Attach ATR Proof (Photo/PDF)'}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFile}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Submit ATR for AWMU Review
                    </button>
                  </div>
                </form>
              )}

              {selected.status === 'ATR_SUBMITTED' && (
                <div className="rounded border border-[#B4D8A6] bg-[#EFF7EB] p-4 text-sm text-[#265C1C]">
                  <strong>ATR Submitted:</strong> Awaiting final verification and closure by AWMU Secretariat (Kollam Collectorate).
                </div>
              )}

              {selected.status === 'CLOSED' && (
                <div className="rounded border border-[#8FD1AE] bg-[#E5F6ED] p-4 text-sm text-[#0F3F30]">
                  <strong>Case Closed:</strong> Action-Taken Report was accepted by AWMU Secretariat.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
