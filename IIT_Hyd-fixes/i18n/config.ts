export type Language = 'en' | 'hi';

export const languages: Record<Language, { label: string; nativeLabel: string }> = {
  en: { label: 'English', nativeLabel: 'English' },
  hi: { label: 'Hindi', nativeLabel: 'हिन्दी' },
};

export const defaultLanguage: Language = 'en';

export const getLanguageFromUrl = (pathname: string): Language => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] === 'hi' || segments[0] === 'en') {
    return segments[0] as Language;
  }
  return defaultLanguage;
};

export const removeLanguagePrefix = (pathname: string): string => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] === 'hi' || segments[0] === 'en') {
    return '/' + segments.slice(1).join('/');
  }
  return pathname;
};
