import { ServicePriority } from '../types/serviceRequest.types';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export interface PriorityInfo {
  level: PriorityLevel;
  label: string; // "EMERGENCY", "HIGH", "MEDIUM", "LOW"
  fullDescription: string; // "Immediate attention", "Attend as soon as possible", etc.
  numericValue: number;
  badgeClass: string;
  dotClass: string;
  colorName: string;
}

/**
 * Authoritative mapping from backend ServicePriority enum/value to human-readable field priority.
 * Backend enum definition (Magnavolt.Core.Enums.ServicePriority):
 *   Low = 1
 *   Normal = 2 (Medium)
 *   High = 3
 *   Emergency = 4
 */
export function getPriorityInfo(priority: ServicePriority | string | number | undefined | null): PriorityInfo {
  let numVal = 2; // Default Medium / Normal

  if (typeof priority === 'number') {
    numVal = priority;
  } else if (typeof priority === 'string') {
    const s = priority.toLowerCase().trim();
    if (s === '4' || s.includes('emergency') || s.includes('critical')) {
      numVal = 4;
    } else if (s === '3' || s.includes('high')) {
      numVal = 3;
    } else if (s === '2' || s.includes('normal') || s.includes('medium')) {
      numVal = 2;
    } else if (s === '1' || s.includes('low')) {
      numVal = 1;
    } else {
      const parsed = parseInt(s, 10);
      if (!isNaN(parsed)) numVal = parsed;
    }
  }

  switch (numVal) {
    case 4:
      return {
        level: 'EMERGENCY',
        label: 'EMERGENCY',
        fullDescription: 'Immediate attention',
        numericValue: 4,
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-500/15',
        dotClass: 'bg-rose-500',
        colorName: 'rose',
      };
    case 3:
      return {
        level: 'HIGH',
        label: 'HIGH',
        fullDescription: 'Attend as soon as possible',
        numericValue: 3,
        badgeClass: 'bg-amber-50 text-amber-900 border-amber-300 ring-1 ring-amber-500/15',
        dotClass: 'bg-amber-500',
        colorName: 'amber',
      };
    case 1:
      return {
        level: 'LOW',
        label: 'LOW',
        fullDescription: 'Can be scheduled',
        numericValue: 1,
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-500',
        colorName: 'emerald',
      };
    case 2:
    default:
      return {
        level: 'MEDIUM',
        label: 'MEDIUM',
        fullDescription: 'Normal priority',
        numericValue: 2,
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        dotClass: 'bg-sky-500',
        colorName: 'sky',
      };
  }
}
