'use client';

import { useCallback } from 'react';
import { en } from '@/i18n/en';
import { hi } from '@/i18n/hi';
import type { Language } from '@/i18n/config';

type Translations = typeof en;

const translations: Record<Language, Translations> = {
  en,
  hi,
};

export function useTranslations(language: Language = 'en') {
  const t = useCallback(
    (key: string): string => {
      const keys = key.split('.');
      let value: any = translations[language];

      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          // Fallback to English if translation missing
          value = translations.en;
          for (const fallbackKey of keys) {
            if (value && typeof value === 'object' && fallbackKey in value) {
              value = value[fallbackKey];
            } else {
              return key; // Return key if translation not found
            }
          }
        }
      }

      return typeof value === 'string' ? value : key;
    },
    [language]
  );

  return { t, language };
}
