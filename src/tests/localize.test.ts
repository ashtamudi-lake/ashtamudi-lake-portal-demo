import { describe, expect, it } from 'vitest';
import { translate, translateSample } from '../i18n/localize';
import { TRANSLATIONS } from '../i18n/translations';
import {
  SEED_COMPLAINTS,
  SEED_DEPARTMENTS,
  SEED_NOTICES,
  SEED_WATER_QUALITY,
  ASHTAMUDI_LOCAL_BODIES,
} from '../data/seedData';

describe('Malayalam portal', () => {
  it('covers common navigation and interface labels', () => {
    expect(Object.keys(TRANSLATIONS.ml).sort()).toEqual(Object.keys(TRANSLATIONS.en).sort());
    const files = import.meta.glob<string>(['../pages/*.tsx', '../components/**/*.tsx'], {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    expect(Object.keys(files).length).toBeGreaterThan(8);
    for (const file of Object.values(files)) {
      for (const [, key] of file.matchAll(/\bt\(['"]([^'"]+)['"]\)/g)) {
        if (!['pH', 'DO (mg/L)', 'BOD (mg/L)'].includes(key))
          expect(translate('ml', key), key).toMatch(/[\u0d00-\u0d7f]/);
      }
    }
  });

  it('localizes existing complaints, updates, monitoring data and officials', () => {
    const phrases = [
      ...ASHTAMUDI_LOCAL_BODIES,
      ...SEED_DEPARTMENTS.flatMap((d) => [d.name, d.designation, d.nodalOfficer]),
      ...SEED_WATER_QUALITY.flatMap((s) => [s.stationName, s.status]),
      ...SEED_NOTICES.map((n) => n.summary),
      ...SEED_COMPLAINTS.flatMap((c) => c.history.flatMap((h) => [h.publicNote, h.actorRole])),
    ];
    for (const phrase of phrases) expect(translate('ml', phrase), phrase).toMatch(/[\u0d00-\u0d7f]/);
    for (const c of SEED_COMPLAINTS) {
      for (const phrase of [c.subject, c.description, c.landmark]) {
        if (phrase) expect(translateSample('ml', c.trackingNumber, phrase)).not.toBe(phrase);
      }
    }
  });

  it('keeps citizen text intact and localizes new timeline events without changing IDs', () => {
    expect(translateSample('ml', 'AWMU-2026-00008', 'Map')).toBe('Map');
    const message = 'Complaint registered on Ashtamudi Lake Portal with tracking number AWMU-2026-00008.';
    expect(translate('en', message)).toBe(message);
    expect(translate('ml', message)).toMatch(/പരാതി.*AWMU-2026-00008/);
  });
});
