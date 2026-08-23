import { Expense, Income, Project, SampleReceipt } from '../types/finance';

export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_EXPENSES: Expense[] = [];
export const INITIAL_INCOMES: Income[] = [];

export const SAMPLE_RECEIPTS: SampleReceipt[] = [
  {
    id: 'smp-01',
    title: 'Nota Toko Bangunan',
    vendor: 'TB. Sinar Jaya',
    date: '2026-08-14',
    amount: 1450000,
    category: 'proyek',
    subCategory: 'material_epoxy',
    description: 'Beli semen instan & silica sand',
    imageThumbnail: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&q=80',
  },
  {
    id: 'smp-02',
    title: 'Struk Bensin Pick-up',
    vendor: 'SPBU Pertamina',
    date: '2026-08-16',
    amount: 350000,
    category: 'operasional',
    subCategory: 'transport_bbm',
    description: 'Isi Pertamax pick-up L300',
    imageThumbnail: 'https://images.unsplash.com/photo-1621508654686-809f23efdabc?w=400&q=80',
  },
];
