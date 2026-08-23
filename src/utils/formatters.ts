import { ExpenseSubCategory } from '../types/finance';

export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCompactRupiah = (amount: number): string => {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1)} M`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1)} Jt`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(0)} Rb`;
  }
  return formatRupiah(amount);
};

export const formatDateIndo = (dateStr: string): string => {
  if (!dateStr) return '-';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

export const formatFullDateIndo = (dateStr: string): string => {
  if (!dateStr) return '-';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

export const getSubCategoryLabel = (sub: ExpenseSubCategory): string => {
  const map: Record<ExpenseSubCategory, string> = {
    material_epoxy: 'Material Epoxy & Cat',
    upah_tukang: 'Upah Tukang & Mandor',
    sewa_alat: 'Sewa Alat & Grinding',
    transport_bbm: 'Transport, BBM & Tol',
    operasional_kantor: 'Operasional Kantor/Gudang',
    konsumsi_proyek: 'Konsumsi Tim Proyek',
    lainnya: 'Lain-lain',
  };
  return map[sub] || 'Lainnya';
};

export const getSubCategoryBadgeColor = (sub: ExpenseSubCategory): string => {
  switch (sub) {
    case 'material_epoxy':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'upah_tukang':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'sewa_alat':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'transport_bbm':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'operasional_kantor':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'konsumsi_proyek':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};
