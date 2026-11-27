import { BusLoad, BusOperator, BusType } from '../types/bus';

export function getLoadDisplay(load: BusLoad | ''): {
  label: string;
  textClass: string;
  barClass: string;
} {
  switch (load) {
    case 'SEA':
      return {
        label: 'Seats',
        textClass: 'text-emerald-700',
        barClass: 'bg-emerald-600',
      };
    case 'SDA':
      return {
        label: 'Standing',
        textClass: 'text-amber-700',
        barClass: 'bg-amber-500',
      };
    case 'LSD':
      return {
        label: 'Limited',
        textClass: 'text-red-700',
        barClass: 'bg-red-600',
      };
    default:
      return {
        label: 'No info',
        textClass: 'text-slate-400',
        barClass: 'bg-slate-300',
      };
  }
}

export function getBusTypeLabel(type: BusType | ''): {
  short: string;
  full: string;
} {
  switch (type) {
    case 'DD':
      return { short: 'DD', full: 'Double-Decker' };
    case 'BD':
      return { short: 'BD', full: 'Articulated Bendy' };
    case 'SD':
      return { short: 'SD', full: 'Single-Deck' };
    default:
      return { short: '—', full: 'Standard' };
  }
}

export function getOperatorName(operator: BusOperator | string): string {
  switch (operator) {
    case 'SBST':
      return 'SBS Transit';
    case 'SMRT':
      return 'SMRT Buses';
    case 'TTS':
      return 'Tower Transit';
    case 'GAS':
      return 'Go-Ahead SG';
    default:
      return operator || 'Operator';
  }
}
