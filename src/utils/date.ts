import { format, formatDistanceToNow, parseISO, isToday, isYesterday } from 'date-fns';
import { fr, ar, enUS } from 'date-fns/locale';

const localeMap = { fr, ar, en: enUS };

export const getLocale = (lang: string) =>
  localeMap[lang as keyof typeof localeMap] ?? fr;

export const formatDate = (date: string | Date, pattern = 'dd/MM/yyyy', lang = 'fr') =>
  format(typeof date === 'string' ? parseISO(date) : date, pattern, {
    locale: getLocale(lang),
  });

export const formatTime = (date: string | Date, lang = 'fr') =>
  format(typeof date === 'string' ? parseISO(date) : date, 'HH:mm', {
    locale: getLocale(lang),
  });

export const formatRelative = (date: string | Date, lang = 'fr') => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return formatTime(d, lang);
  if (isYesterday(d)) return 'Hier';
  return formatDistanceToNow(d, { addSuffix: true, locale: getLocale(lang) });
};

export const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const formatDistance = (meters: number): string => {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
};
