/**
 * Format numbers in Indian numbering system with rupee symbol
 */

export function formatIndianCurrency(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)} Cr`;
  } else if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)} Lakh`;
  } else {
    return `₹${value.toLocaleString('en-IN')}`;
  }
}

export function formatIndianNumber(value: number): string {
  return value.toLocaleString('en-IN');
}

export function formatIndianNumberShort(value: number): string {
  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(1)} Cr`;
  } else if (value >= 100000) {
    return `${(value / 100000).toFixed(1)} Lakh`;
  } else {
    return formatIndianNumber(value);
  }
}

/**
 * Convert regular number to Indian system string (e.g., 1234567 -> 12,34,567)
 */
export function toIndianNumberFormat(num: number): string {
  return num.toLocaleString('en-IN');
}

/**
 * Get rating scale adapted for Indian standards
 */
export const indianRatingScale = {
  AAA: { label: 'AAA', color: '#0d5f52', description: 'Highest Quality' },
  AA: { label: 'AA', color: '#0d7f6f', description: 'High Quality' },
  A: { label: 'A', color: '#1e9b8f', description: 'Good Quality' },
  BBB: { label: 'BBB', color: '#ff9933', description: 'Acceptable' }, // Saffron accent
  BB: { label: 'BB', color: '#f59e0b', description: 'Speculative' },
  B: { label: 'B', color: '#ef5350', description: 'High Risk' },
  C: { label: 'C', color: '#d32f2f', description: 'Very High Risk' },
} as const;

export type IndianRating = keyof typeof indianRatingScale;

export function getRatingColor(rating: IndianRating | string): string {
  const normalizedRating = rating.toUpperCase();
  return (indianRatingScale as Record<string, any>)[normalizedRating]?.color || '#718096';
}
