import React, { createContext, useContext, useState } from 'react';
import { translate, translateSample } from './localize';
import { type Lang } from './translations';

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  sample: (id: string, content: string) => string;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('awmu-language') === 'ml' ? 'ml' : 'en';
    } catch {
      return 'en';
    }
  });

  const sample = React.useCallback(
    (id: string, content: string) => translateSample(lang, id, content),
    [lang],
  );
  const t = React.useCallback((key: string) => translate(lang, key), [lang]);
  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('portalTitle') + ' — ' + t('portalSubtitle');
    try {
      localStorage.setItem('awmu-language', lang);
    } catch {
      /* Session only */
    }
  }, [lang, t]);

  return <LanguageContext.Provider value={{ lang, setLang, t, sample }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
