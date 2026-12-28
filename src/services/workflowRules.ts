import type {
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  Department,
  PublicComplaintTrackView,
} from '../types/portal';

const ALLOWED_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  SUBMITTED: ['UNDER_VERIFICATION', 'ASSIGNED', 'REJECTED'],
  UNDER_VERIFICATION: ['ASSIGNED', 'REJECTED'],
  ASSIGNED: ['UNDER_INSPECTION', 'ACTION_IN_PROGRESS', 'ATR_SUBMITTED', 'REJECTED'],
  UNDER_INSPECTION: ['ACTION_IN_PROGRESS', 'ATR_SUBMITTED'],
  ACTION_IN_PROGRESS: ['UNDER_INSPECTION', 'ATR_SUBMITTED'],
  ATR_SUBMITTED: ['ACTION_IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  RESOLVED: ['CLOSED', 'ACTION_IN_PROGRESS'],
  CLOSED: [],
  REJECTED: [],
};

export function canTransitionStatus(
  from: ComplaintStatus,
  to: ComplaintStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertValidTransition(
  from: ComplaintStatus,
  to: ComplaintStatus
): void {
  if (!canTransitionStatus(from, to)) {
    throw new Error(`Invalid workflow transition from ${from} to ${to}`);
  }
}

export function computeDueAt(
  submittedIso: string,
  priority: ComplaintPriority
): string {
  const base = new Date(submittedIso);
  const days = priority === 'EMERGENCY' ? 2 : priority === 'HIGH' ? 5 : 14;
  base.setDate(base.getDate() + days);
  return base.toISOString();
}

export function isOverdueSla(complaint: Complaint, now = new Date()): boolean {
  if (
    complaint.status === 'CLOSED' ||
    complaint.status === 'RESOLVED' ||
    complaint.status === 'REJECTED'
  ) {
    return false;
  }
  return new Date(complaint.dueAt).getTime() < now.getTime();
}

export function toPublicTrackView(
  complaint: Complaint,
  departments: Department[]
): PublicComplaintTrackView {
  const activeAssignment = [...complaint.assignments]
    .reverse()
    .find((a) => a.isActive);
  const dept = activeAssignment
    ? departments.find((d) => d.id === activeAssignment.departmentId)
    : undefined;
  const latestAtr =
    complaint.actionReports.length > 0
      ? complaint.actionReports[complaint.actionReports.length - 1]
      : undefined;

  return {
    trackingNumber: complaint.trackingNumber,
    category: complaint.category,
    subcategory: complaint.subcategory,
    subject: complaint.subject,
    description: complaint.description,
    priority: complaint.priority,
    status: complaint.status,
    localBody: complaint.localBody,
    landmark: complaint.landmark,
    latitude: complaint.latitude,
    longitude: complaint.longitude,
    submittedAt: complaint.submittedAt,
    dueAt: complaint.dueAt,
    assignedDepartmentName: dept?.name,
    violationVerified: complaint.inspections.some((i) => i.violationVerified),
    latestAtrSummary: latestAtr?.actionSummary,
    // Strictly omit internalNote and actor personal names
    timeline: complaint.history.map((h) => ({
      id: h.id,
      toStatus: h.toStatus,
      publicNote: h.publicNote,
      actorRole: h.actorRole,
      createdAt: h.createdAt,
    })),
    feedback: complaint.feedback,
    canSubmitFeedback:
      (complaint.status === 'RESOLVED' || complaint.status === 'CLOSED') &&
      !complaint.feedback,
  };
}
