import { TRANSLATIONS, type Lang } from './translations';
import { malayalam } from './malayalam';

export function translate(lang: Lang, key: string): string {
  if (Object.hasOwn(TRANSLATIONS[lang], key)) return TRANSLATIONS[lang][key];
  if (lang === 'en') return key;
  if (Object.hasOwn(malayalam, key)) return malayalam[key];
  // Older demo records store full English event descriptions, including variable fields.
  const registered =
    /^Complaint registered on Ashtamudi Lake Portal with tracking number (AWMU-[\d-]+)\.$/.exec(key);
  if (registered) return malayalam['Complaint registered'] + ' · ' + registered[1];
  const assigned = /^Verified by AWMU Secretariat and assigned to (.+)\.$/.exec(key);
  if (assigned) return malayalam['Verified and assigned'] + ' · ' + translate(lang, assigned[1]);
  const reason = 'Complaint closed as non-actionable / outside jurisdiction: ';
  if (key.startsWith(reason)) return malayalam['Complaint rejected'] + ' · ' + key.slice(reason.length);
  return key;
}

export function translateSample(lang: Lang, id: string, content: string): string {
  // Never interpret free text in newly submitted records as a UI key.
  if (lang !== 'ml' || !/^(AWMU-2026-0000[1-7]|(?:insp|atr|asgn)-00[1-7])$/.test(id)) return content;
  return Object.hasOwn(malayalam, content) ? malayalam[content] : content;
}
