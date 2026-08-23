export type ExpenseCategory = 'operasional' | 'proyek';

export type ExpenseSubCategory =
  | 'material_epoxy' // Resin, Primer, Bodycoat, Topcoat, Hardener, Silica
  | 'upah_tukang'    // Upah mandor, tukang aplikator, harian/borongan
  | 'sewa_alat'      // Mesin grinding, polisher, vacuum dust extractor, genset
  | 'transport_bbm'  // Bensin pick-up, tol, kargo pengiriman material
  | 'operasional_kantor' // Sewa gudang/kantor, internet, listrik, ATK
  | 'konsumsi_proyek' // Makan siang tim aplikator, air minum galon
  | 'lainnya';

export interface Project {
  id: string;
  name: string;
  client: string;
  location: string;
  areaSqm: number;
  epoxyType: string; // e.g. "Self-Leveling 2000μm", "Epoxy Coating 500μm", "PU Concrete 4mm"
  contractValue: number; // Nilai kontrak pemasukan
  budget: number; // Estimasi pagu anggaran pengeluaran
  status: 'active' | 'completed' | 'on_hold';
  startDate: string;
  targetEndDate?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  category: ExpenseCategory; // 'operasional' | 'proyek'
  projectId?: string; // If category === 'proyek'
  subCategory: ExpenseSubCategory;
  description: string;
  vendor?: string;
  receiptUrl?: string;
  receiptType?: 'image' | 'pdf' | 'mock';
  receiptExtracted?: boolean;
  createdAt: string;
}

export interface Income {
  id: string;
  date: string;
  amount: number;
  projectId?: string;
  description: string;
  invoiceNumber?: string;
  createdAt: string;
}

export interface SampleReceipt {
  id: string;
  title: string;
  vendor: string;
  date: string;
  amount: number;
  category: ExpenseCategory;
  projectId?: string;
  subCategory: ExpenseSubCategory;
  description: string;
  imageThumbnail: string;
}
