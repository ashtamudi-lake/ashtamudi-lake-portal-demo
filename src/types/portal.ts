export type ComplaintCategory =
  | 'WATER_POLLUTION'
  | 'WASTE_DUMPING'
  | 'INDUSTRIAL_DISCHARGE'
  | 'ENCROACHMENT'
  | 'OTHER';

export type ComplaintPriority = 'NORMAL' | 'HIGH' | 'EMERGENCY';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_VERIFICATION'
  | 'ASSIGNED'
  | 'UNDER_INSPECTION'
  | 'ACTION_IN_PROGRESS'
  | 'ATR_SUBMITTED'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED';

export type UserRole = 'AWMU_ADMIN' | 'DEPT_OFFICER';

export interface Department {
  id: string;
  code: string;
  name: string;
  nameMl: string;
  nodalOfficer: string;
  designation: string;
  contactPhone: string;
  email: string;
}

export interface DemoUser {
  id: string;
  fullName: string;
  designation: string;
  email: string;
  role: UserRole;
  departmentId?: string;
}

export interface ComplaintAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  uploadedBy: 'CITIZEN' | 'OFFICER';
  createdAt: string;
}

export interface ComplaintHistoryEntry {
  id: string;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  publicNote: string;
  internalNote?: string;
  actorName: string;
  actorRole: string;
  createdAt: string;
}

export interface ComplaintAssignment {
  id: string;
  departmentId: string;
  assignedByName: string;
  instructions?: string;
  assignedAt: string;
  isActive: boolean;
}

export interface InspectionRecord {
  id: string;
  inspectorName: string;
  departmentId: string;
  inspectionDate: string;
  findings: string;
  violationVerified: boolean;
  violationType?: string;
  evidenceName?: string;
  evidenceDataUrl?: string;
  createdAt: string;
}

export interface ActionTakenReport {
  id: string;
  departmentId: string;
  submittedByName: string;
  actionSummary: string;
  remedialMeasures?: string;
  evidenceName?: string;
  evidenceDataUrl?: string;
  reviewStatus: 'PENDING_REVIEW' | 'ACCEPTED' | 'SENT_BACK';
  reviewRemarks?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface ComplaintFeedback {
  rating: number; // 1..5
  comment?: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  trackingNumber: string;
  category: ComplaintCategory;
  subcategory?: string;
  subject: string;
  description: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  // Complainant PII — strictly omitted from public tracking views
  complainantName: string;
  complainantPhone: string;
  complainantEmail?: string;
  // Location
  latitude: number;
  longitude: number;
  localBody: string;
  village?: string;
  landmark?: string;
  // Timestamps
  submittedAt: string;
  acknowledgedAt?: string;
  dueAt: string;
  updatedAt: string;
  // Related records
  attachments: ComplaintAttachment[];
  history: ComplaintHistoryEntry[];
  assignments: ComplaintAssignment[];
  inspections: InspectionRecord[];
  actionReports: ActionTakenReport[];
  feedback?: ComplaintFeedback;
}

/**
 * Sanitized public view (PDF Section 4.2.2 Rule 15):
 * Never includes complainant PII or internal officer notes.
 */
export interface PublicComplaintTrackView {
  trackingNumber: string;
  category: ComplaintCategory;
  subcategory?: string;
  subject: string;
  description: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  localBody: string;
  landmark?: string;
  latitude: number;
  longitude: number;
  submittedAt: string;
  dueAt: string;
  assignedDepartmentName?: string;
  violationVerified: boolean;
  latestAtrSummary?: string;
  timeline: Array<{
    id: string;
    toStatus: ComplaintStatus;
    publicNote: string;
    actorRole: string;
    createdAt: string;
  }>;
  feedback?: ComplaintFeedback;
  canSubmitFeedback: boolean;
}

export interface PublicMapMarker {
  trackingNumber: string;
  subject: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  localBody: string;
  latitude: number;
  longitude: number;
  submittedAt: string;
  violationVerified: boolean;
}

export interface PortalNotice {
  id: string;
  title: string;
  titleMl: string;
  category: 'MEETING' | 'REPORT' | 'CONSERVATION' | 'NOTIFICATION';
  publishedAt: string;
  summary: string;
  referenceNo: string;
}

export interface WaterQualityStation {
  id: string;
  stationName: string;
  localBody: string;
  latitude: number;
  longitude: number;
  pH: number;
  dissolvedOxygen: number; // mg/L
  bod: number; // mg/L
  status: 'GOOD' | 'WATCH' | 'ALERT';
  sampledOn: string;
}

export interface DashboardMetrics {
  total: number;
  pendingReview: number;
  inProgress: number;
  atrPendingReview: number;
  resolvedOrClosed: number;
  rejected: number;
  overdueSla: number;
  verifiedViolations: number;
  byCategory: Array<{ category: ComplaintCategory; count: number }>;
  byDepartment: Array<{ departmentId: string; code: string; name: string; assigned: number; closed: number }>;
  byLocalBody: Array<{ localBody: string; count: number }>;
}

export interface RegisterComplaintInput {
  category: ComplaintCategory;
  subcategory?: string;
  subject: string;
  description: string;
  priority: ComplaintPriority;
  complainantName: string;
  complainantPhone: string;
  complainantEmail?: string;
  latitude: number;
  longitude: number;
  localBody: string;
  village?: string;
  landmark?: string;
  attachments?: Array<{ fileName: string; mimeType: string; dataUrl: string }>;
}
