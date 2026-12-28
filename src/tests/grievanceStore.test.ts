import { describe, expect, it } from 'vitest';
import { createMemoryStorage, GrievanceStore } from '../services/grievanceStore';
import { canTransitionStatus } from '../services/workflowRules';

describe('Workflow Rules', () => {
  it('blocks illegal jumps such as SUBMITTED directly to CLOSED', () => {
    expect(canTransitionStatus('SUBMITTED', 'CLOSED')).toBe(false);
    expect(canTransitionStatus('SUBMITTED', 'ASSIGNED')).toBe(true);
    expect(canTransitionStatus('ATR_SUBMITTED', 'CLOSED')).toBe(true);
    expect(canTransitionStatus('ATR_SUBMITTED', 'ACTION_IN_PROGRESS')).toBe(true);
  });
});

describe('Ashtamudi Grievance End-to-End Lifecycle', () => {
  it('completes Register -> Track (zero PII) -> Assign -> Inspect -> ATR -> Send Back -> Re-ATR -> Close -> Feedback', () => {
    const store = new GrievanceStore(createMemoryStorage());
    const admin = store.getDemoUsers().find((u) => u.role === 'AWMU_ADMIN')!;
    const kspcb = store
      .getDemoUsers()
      .find((u) => u.departmentId === 'dept-kspcb')!;

    // 1. Citizen registers a complaint
    const created = store.registerComplaint({
      category: 'INDUSTRIAL_DISCHARGE',
      subcategory: 'Chemical Run-off',
      subject: 'Chemical foam near Chavara backwater canal',
      description: 'White foam observed floating near the canal bend.',
      priority: 'HIGH',
      complainantName: 'Priya Menon',
      complainantPhone: '9847000999',
      complainantEmail: 'priya@example.com',
      latitude: 8.975,
      longitude: 76.535,
      localBody: 'Chavara Grama Panchayat',
      landmark: 'Near Chavara bridge',
    });

    expect(created.trackingNumber).toMatch(/^AWMU-\d{4}-\d{5}$/);
    expect(created.status).toBe('SUBMITTED');

    // 2. Public tracking must strictly strip PII and internal notes
    const publicBefore = store.trackComplaint(created.trackingNumber)!;
    expect(publicBefore).not.toBeNull();
    expect(JSON.stringify(publicBefore)).not.toContain('9847000999');
    expect(JSON.stringify(publicBefore)).not.toContain('Priya Menon');
    expect(publicBefore.violationVerified).toBe(false);

    // 3. AWMU Admin assigns to KSPCB with internal instructions
    store.assignComplaint(created.id, {
      departmentId: 'dept-kspcb',
      instructions: 'INTERNAL-ONLY: Check Unit 4 discharge valve secretly.',
      actor: admin,
    });

    const publicAfterAssign = store.trackComplaint(created.trackingNumber)!;
    expect(publicAfterAssign.status).toBe('ASSIGNED');
    expect(JSON.stringify(publicAfterAssign)).not.toContain('INTERNAL-ONLY');

    // 4. Department conducts field inspection & verifies violation
    store.logInspection(created.id, {
      inspectionDate: '2026-12-28',
      findings: 'Effluent pH measured 9.8 at outlet pipe.',
      violationVerified: true,
      violationType: 'Unauthorized Alkaline Effluent',
      actor: kspcb,
    });
    expect(store.trackComplaint(created.trackingNumber)!.violationVerified).toBe(true);

    // 5. Department submits ATR
    const atr1 = store.submitActionReport(created.id, {
      actionSummary: 'Issued warning notice to facility.',
      actor: kspcb,
    });
    expect(store.getComplaintById(created.id)!.status).toBe('ATR_SUBMITTED');

    // 6. AWMU sends back ATR for stronger action
    store.reviewActionReport(created.id, atr1.id, {
      decision: 'SENT_BACK',
      reviewRemarks: 'Please attach closure/sealing proof and water re-test.',
      actor: admin,
    });
    expect(store.getComplaintById(created.id)!.status).toBe('ACTION_IN_PROGRESS');

    // 7. Department submits revised ATR & AWMU accepts and closes
    const atr2 = store.submitActionReport(created.id, {
      actionSummary: 'Outlet sealed and follow-up pH returned to 7.3.',
      actor: kspcb,
    });
    store.reviewActionReport(created.id, atr2.id, {
      decision: 'ACCEPTED',
      reviewRemarks: 'Verified satisfactory.',
      actor: admin,
    });
    expect(store.getComplaintById(created.id)!.status).toBe('CLOSED');

    // 8. Citizen submits feedback
    store.submitFeedback(created.trackingNumber, {
      rating: 5,
      comment: 'Fast response!',
    });
    const finalTrack = store.trackComplaint(created.trackingNumber)!;
    expect(finalTrack.feedback?.rating).toBe(5);
    expect(finalTrack.canSubmitFeedback).toBe(false);
    expect(finalTrack.timeline.length).toBeGreaterThanOrEqual(7);
  });
});
