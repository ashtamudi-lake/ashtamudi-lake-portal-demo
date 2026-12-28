import {
  SEED_COMPLAINTS,
  SEED_DEPARTMENTS,
  SEED_NOTICES,
  SEED_USERS,
  SEED_WATER_QUALITY,
} from '../data/seedData';
import type {
  ActionTakenReport,
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  DashboardMetrics,
  DemoUser,
  Department,
  InspectionRecord,
  PortalNotice,
  PublicComplaintTrackView,
  PublicMapMarker,
  RegisterComplaintInput,
  WaterQualityStation,
} from '../types/portal';
import {
  assertValidTransition,
  computeDueAt,
  isOverdueSla,
  toPublicTrackView,
} from './workflowRules';

const STORAGE_KEY = 'ashtamudi_portal_demo_v1';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function getDefaultStorage(): StorageAdapter {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return createMemoryStorage();
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export class GrievanceStore {
  private storage: StorageAdapter;
  private complaints: Complaint[];
  private listeners = new Set<() => void>();

  constructor(storage: StorageAdapter = getDefaultStorage()) {
    this.storage = storage;
    this.complaints = this.loadComplaints();
  }

  private loadComplaints(): Complaint[] {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Complaint[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fall back to fresh seed data if storage is corrupted
    }
    return structuredClone(SEED_COMPLAINTS);
  }

  private persist(): void {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.complaints));
    } catch {
      // Ignore quota errors in demo mode
    }
    this.listeners.forEach((fn) => fn());
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  resetDemoData(): void {
    this.storage.removeItem(STORAGE_KEY);
    this.complaints = structuredClone(SEED_COMPLAINTS);
    this.persist();
  }

  getDepartments(): Department[] {
    return SEED_DEPARTMENTS;
  }

  getDemoUsers(): DemoUser[] {
    return SEED_USERS;
  }

  getNotices(): PortalNotice[] {
    return SEED_NOTICES;
  }

  getWaterQuality(): WaterQualityStation[] {
    return SEED_WATER_QUALITY;
  }

  private nextTrackingNumber(): string {
    const year = new Date().getFullYear();
    const maxSeq = this.complaints.reduce((max, c) => {
      const match = c.trackingNumber.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return Math.max(max, num);
    }, 0);
    return `AWMU-${year}-${String(maxSeq + 1).padStart(5, '0')}`;
  }

  registerComplaint(input: RegisterComplaintInput): Complaint {
    if (!input.subject.trim() || !input.description.trim()) {
      throw new Error('Subject and description are required.');
    }
    if (!input.complainantName.trim() || !input.complainantPhone.trim()) {
      throw new Error('Complainant name and phone number are required.');
    }
    if (!input.localBody.trim()) {
      throw new Error('Local body / wetland zone is required.');
    }

    const now = new Date().toISOString();
    const trackingNumber = this.nextTrackingNumber();
    const complaint: Complaint = {
      id: makeId('cmp'),
      trackingNumber,
      category: input.category,
      subcategory: input.subcategory?.trim() || undefined,
      subject: input.subject.trim(),
      description: input.description.trim(),
      priority: input.priority,
      status: 'SUBMITTED',
      complainantName: input.complainantName.trim(),
      complainantPhone: input.complainantPhone.trim(),
      complainantEmail: input.complainantEmail?.trim() || undefined,
      latitude: input.latitude,
      longitude: input.longitude,
      localBody: input.localBody,
      village: input.village?.trim() || undefined,
      landmark: input.landmark?.trim() || undefined,
      submittedAt: now,
      dueAt: computeDueAt(now, input.priority),
      updatedAt: now,
      attachments: (input.attachments ?? []).map((att) => ({
        id: makeId('att'),
        fileName: att.fileName,
        mimeType: att.mimeType,
        dataUrl: att.dataUrl,
        uploadedBy: 'CITIZEN',
        createdAt: now,
      })),
      assignments: [],
      inspections: [],
      actionReports: [],
      history: [
        {
          id: makeId('hist'),
          fromStatus: null,
          toStatus: 'SUBMITTED',
          publicNote: `Complaint registered on Ashtamudi Lake Portal with tracking number ${trackingNumber}.`,
          actorName: 'System',
          actorRole: 'Citizen Portal',
          createdAt: now,
        },
      ],
    };

    this.complaints = [complaint, ...this.complaints];
    this.persist();
    return complaint;
  }

  trackComplaint(trackingNumber: string): PublicComplaintTrackView | null {
    const normalized = trackingNumber.trim().toUpperCase();
    const found = this.complaints.find(
      (c) => c.trackingNumber.toUpperCase() === normalized
    );
    if (!found) return null;
    return toPublicTrackView(found, SEED_DEPARTMENTS);
  }

  listComplaints(filters?: {
    status?: ComplaintStatus | 'ALL';
    category?: ComplaintCategory | 'ALL';
    priority?: ComplaintPriority | 'ALL';
    departmentId?: string;
    search?: string;
  }): Complaint[] {
    return this.complaints.filter((c) => {
      if (filters?.status && filters.status !== 'ALL' && c.status !== filters.status) {
        return false;
      }
      if (filters?.category && filters.category !== 'ALL' && c.category !== filters.category) {
        return false;
      }
      if (filters?.priority && filters.priority !== 'ALL' && c.priority !== filters.priority) {
        return false;
      }
      if (filters?.departmentId) {
        const active = [...c.assignments].reverse().find((a) => a.isActive);
        if (!active || active.departmentId !== filters.departmentId) {
          return false;
        }
      }
      if (filters?.search && filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        const hay = `${c.trackingNumber} ${c.subject} ${c.localBody} ${c.landmark ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  getComplaintById(id: string): Complaint | undefined {
    return this.complaints.find((c) => c.id === id);
  }

  private requireComplaint(id: string): Complaint {
    const c = this.complaints.find((item) => item.id === id);
    if (!c) throw new Error(`Complaint ${id} not found`);
    return c;
  }

  assignComplaint(
    complaintId: string,
    params: {
      departmentId: string;
      instructions?: string;
      priority?: ComplaintPriority;
      actor: DemoUser;
    }
  ): Complaint {
    if (params.actor.role !== 'AWMU_ADMIN') {
      throw new Error('Only AWMU Secretariat administrators can assign complaints.');
    }
    const complaint = this.requireComplaint(complaintId);
    const dept = SEED_DEPARTMENTS.find((d) => d.id === params.departmentId);
    if (!dept) throw new Error('Selected department not found.');

    assertValidTransition(complaint.status, 'ASSIGNED');
    const now = new Date().toISOString();

    complaint.assignments.forEach((a) => {
      a.isActive = false;
    });
    complaint.assignments.push({
      id: makeId('asgn'),
      departmentId: dept.id,
      assignedByName: params.actor.fullName,
      instructions: params.instructions?.trim() || undefined,
      assignedAt: now,
      isActive: true,
    });

    const prevStatus = complaint.status;
    complaint.status = 'ASSIGNED';
    if (params.priority) {
      complaint.priority = params.priority;
      complaint.dueAt = computeDueAt(complaint.submittedAt, params.priority);
    }
    complaint.acknowledgedAt = complaint.acknowledgedAt ?? now;
    complaint.updatedAt = now;

    complaint.history.push({
      id: makeId('hist'),
      fromStatus: prevStatus,
      toStatus: 'ASSIGNED',
      publicNote: `Verified by AWMU Secretariat and assigned to ${dept.name}.`,
      internalNote: params.instructions?.trim() || undefined,
      actorName: params.actor.fullName,
      actorRole: 'AWMU Secretariat',
      createdAt: now,
    });

    this.persist();
    return complaint;
  }

  updateStatus(
    complaintId: string,
    params: {
      status: ComplaintStatus;
      publicNote: string;
      internalNote?: string;
      actor: DemoUser;
    }
  ): Complaint {
    const complaint = this.requireComplaint(complaintId);
    assertValidTransition(complaint.status, params.status);

    const now = new Date().toISOString();
    const prevStatus = complaint.status;
    complaint.status = params.status;
    complaint.acknowledgedAt = complaint.acknowledgedAt ?? now;
    complaint.updatedAt = now;

    complaint.history.push({
      id: makeId('hist'),
      fromStatus: prevStatus,
      toStatus: params.status,
      publicNote: params.publicNote.trim(),
      internalNote: params.internalNote?.trim() || undefined,
      actorName: params.actor.fullName,
      actorRole:
        params.actor.role === 'AWMU_ADMIN'
          ? 'AWMU Secretariat'
          : 'Department Official',
      createdAt: now,
    });

    this.persist();
    return complaint;
  }

  logInspection(
    complaintId: string,
    params: {
      inspectionDate: string;
      findings: string;
      violationVerified: boolean;
      violationType?: string;
      evidenceName?: string;
      evidenceDataUrl?: string;
      actor: DemoUser;
    }
  ): InspectionRecord {
    const complaint = this.requireComplaint(complaintId);
    assertValidTransition(complaint.status, 'UNDER_INSPECTION');

    const now = new Date().toISOString();
    const record: InspectionRecord = {
      id: makeId('insp'),
      inspectorName: params.actor.fullName,
      departmentId: params.actor.departmentId ?? 'AWMU',
      inspectionDate: params.inspectionDate,
      findings: params.findings.trim(),
      violationVerified: params.violationVerified,
      violationType: params.violationVerified
        ? params.violationType?.trim() || 'Environmental Violation'
        : undefined,
      evidenceName: params.evidenceName,
      evidenceDataUrl: params.evidenceDataUrl,
      createdAt: now,
    };

    const prevStatus = complaint.status;
    complaint.inspections.push(record);
    complaint.status = 'UNDER_INSPECTION';
    complaint.updatedAt = now;

    complaint.history.push({
      id: makeId('hist'),
      fromStatus: prevStatus,
      toStatus: 'UNDER_INSPECTION',
      publicNote: params.violationVerified
        ? 'Field inspection completed; environmental violation verified and logged for remedial action.'
        : 'Field inspection conducted; site observations recorded for follow-up.',
      internalNote: params.findings.trim(),
      actorName: params.actor.fullName,
      actorRole: 'Field Inspector / Department',
      createdAt: now,
    });

    this.persist();
    return record;
  }

  submitActionReport(
    complaintId: string,
    params: {
      actionSummary: string;
      remedialMeasures?: string;
      evidenceName?: string;
      evidenceDataUrl?: string;
      actor: DemoUser;
    }
  ): ActionTakenReport {
    const complaint = this.requireComplaint(complaintId);
    assertValidTransition(complaint.status, 'ATR_SUBMITTED');

    const now = new Date().toISOString();
    const atr: ActionTakenReport = {
      id: makeId('atr'),
      departmentId: params.actor.departmentId ?? 'AWMU',
      submittedByName: params.actor.fullName,
      actionSummary: params.actionSummary.trim(),
      remedialMeasures: params.remedialMeasures?.trim() || undefined,
      evidenceName: params.evidenceName,
      evidenceDataUrl: params.evidenceDataUrl,
      reviewStatus: 'PENDING_REVIEW',
      submittedAt: now,
    };

    const prevStatus = complaint.status;
    complaint.actionReports.push(atr);
    complaint.status = 'ATR_SUBMITTED';
    complaint.updatedAt = now;

    complaint.history.push({
      id: makeId('hist'),
      fromStatus: prevStatus,
      toStatus: 'ATR_SUBMITTED',
      publicNote: 'Department submitted Action-Taken Report (ATR) to AWMU Secretariat for review.',
      internalNote: params.actionSummary.trim(),
      actorName: params.actor.fullName,
      actorRole: 'Department Official',
      createdAt: now,
    });

    this.persist();
    return atr;
  }

  reviewActionReport(
    complaintId: string,
    atrId: string,
    params: {
      decision: 'ACCEPTED' | 'SENT_BACK';
      reviewRemarks: string;
      actor: DemoUser;
    }
  ): Complaint {
    if (params.actor.role !== 'AWMU_ADMIN') {
      throw new Error('Only AWMU Secretariat administrators can review ATRs.');
    }
    const complaint = this.requireComplaint(complaintId);
    const atr = complaint.actionReports.find((r) => r.id === atrId);
    if (!atr) throw new Error('Action-Taken Report not found.');

    const nextStatus: ComplaintStatus =
      params.decision === 'ACCEPTED' ? 'CLOSED' : 'ACTION_IN_PROGRESS';
    assertValidTransition(complaint.status, nextStatus);

    const now = new Date().toISOString();
    atr.reviewStatus = params.decision;
    atr.reviewRemarks = params.reviewRemarks.trim();
    atr.reviewedAt = now;

    const prevStatus = complaint.status;
    complaint.status = nextStatus;
    complaint.updatedAt = now;

    complaint.history.push({
      id: makeId('hist'),
      fromStatus: prevStatus,
      toStatus: nextStatus,
      publicNote:
        params.decision === 'ACCEPTED'
          ? 'Action-Taken Report accepted by AWMU Secretariat. Complaint resolved and closed.'
          : 'AWMU Secretariat requested further remedial action from the concerned department.',
      internalNote: params.reviewRemarks.trim(),
      actorName: params.actor.fullName,
      actorRole: 'AWMU Secretariat',
      createdAt: now,
    });

    this.persist();
    return complaint;
  }

  submitFeedback(
    trackingNumber: string,
    params: { rating: number; comment?: string }
  ): Complaint {
    const normalized = trackingNumber.trim().toUpperCase();
    const complaint = this.complaints.find(
      (c) => c.trackingNumber.toUpperCase() === normalized
    );
    if (!complaint) throw new Error('Complaint not found.');
    if (complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED') {
      throw new Error('Feedback can only be submitted after resolution or closure.');
    }
    if (params.rating < 1 || params.rating > 5) {
      throw new Error('Rating must be between 1 and 5.');
    }
    complaint.feedback = {
      rating: params.rating,
      comment: params.comment?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    this.persist();
    return complaint;
  }

  getPublicMapMarkers(filters?: {
    category?: ComplaintCategory | 'ALL';
    status?: ComplaintStatus | 'ALL';
    localBody?: string;
  }): PublicMapMarker[] {
    return this.complaints
      .filter((c) => {
        if (filters?.category && filters.category !== 'ALL' && c.category !== filters.category) {
          return false;
        }
        if (filters?.status && filters.status !== 'ALL' && c.status !== filters.status) {
          return false;
        }
        if (filters?.localBody && filters.localBody !== 'ALL' && c.localBody !== filters.localBody) {
          return false;
        }
        return true;
      })
      .map((c) => ({
        trackingNumber: c.trackingNumber,
        subject: c.subject,
        category: c.category,
        priority: c.priority,
        status: c.status,
        localBody: c.localBody,
        latitude: c.latitude,
        longitude: c.longitude,
        submittedAt: c.submittedAt,
        violationVerified: c.inspections.some((i) => i.violationVerified),
      }));
  }

  getDashboardMetrics(): DashboardMetrics {
    const categories: ComplaintCategory[] = [
      'WATER_POLLUTION',
      'WASTE_DUMPING',
      'INDUSTRIAL_DISCHARGE',
      'ENCROACHMENT',
      'OTHER',
    ];

    const byCategory = categories.map((category) => ({
      category,
      count: this.complaints.filter((c) => c.category === category).length,
    }));

    const byDepartment = SEED_DEPARTMENTS.map((dept) => {
      const assignedList = this.complaints.filter((c) => {
        const active = [...c.assignments].reverse().find((a) => a.isActive);
        return active?.departmentId === dept.id;
      });
      return {
        departmentId: dept.id,
        code: dept.code,
        name: dept.name,
        assigned: assignedList.length,
        closed: assignedList.filter(
          (c) => c.status === 'CLOSED' || c.status === 'RESOLVED'
        ).length,
      };
    });

    const localBodyCounts = new Map<string, number>();
    for (const c of this.complaints) {
      localBodyCounts.set(c.localBody, (localBodyCounts.get(c.localBody) ?? 0) + 1);
    }

    return {
      total: this.complaints.length,
      pendingReview: this.complaints.filter(
        (c) => c.status === 'SUBMITTED' || c.status === 'UNDER_VERIFICATION'
      ).length,
      inProgress: this.complaints.filter(
        (c) =>
          c.status === 'ASSIGNED' ||
          c.status === 'UNDER_INSPECTION' ||
          c.status === 'ACTION_IN_PROGRESS'
      ).length,
      atrPendingReview: this.complaints.filter((c) => c.status === 'ATR_SUBMITTED').length,
      resolvedOrClosed: this.complaints.filter(
        (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
      ).length,
      rejected: this.complaints.filter((c) => c.status === 'REJECTED').length,
      overdueSla: this.complaints.filter((c) => isOverdueSla(c)).length,
      verifiedViolations: this.complaints.filter((c) =>
        c.inspections.some((i) => i.violationVerified)
      ).length,
      byCategory,
      byDepartment,
      byLocalBody: Array.from(localBodyCounts.entries())
        .map(([localBody, count]) => ({ localBody, count }))
        .sort((a, b) => b.count - a.count),
    };
  }
}

export const grievanceStore = new GrievanceStore();
