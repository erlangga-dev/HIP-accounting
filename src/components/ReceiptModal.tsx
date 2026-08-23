import React from 'react';
import { Expense, Project } from '../types/finance';
import { formatDateIndo, formatRupiah, getSubCategoryLabel } from '../utils/formatters';
import { X, Receipt, CheckCircle, Store, Calendar, Building, Sparkles } from 'lucide-react';

interface ReceiptModalProps {
  expense: Expense | null;
  projects: Project[];
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  expense,
  projects,
  onClose,
}) => {
  if (!expense) return null;

  const project = projects.find((p) => p.id === expense.projectId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-zinc-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">Detail Bukti Bon / Pengeluaran</h2>
              <p className="text-xs text-zinc-400">Verifikasi dokumen dan rincian transaksi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Image Display */}
          {expense.receiptUrl ? (
            <div className="rounded-xl overflow-hidden border border-zinc-200 bg-zinc-950 flex items-center justify-center">
              <img
                src={expense.receiptUrl}
                alt="Foto Bon"
                className="max-h-64 w-full object-contain"
              />
            </div>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-zinc-300 text-center text-zinc-400 text-xs bg-zinc-50">
              Tidak ada lampiran foto struk fisik untuk transaksi ini.
            </div>
          )}

          {/* AI Extraction Badge */}
          {expense.receiptExtracted && (
            <div className="flex items-center gap-2 p-2.5 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-semibold border border-emerald-200">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Data telah diekstraksi otomatis oleh AI Smart Scanner</span>
            </div>
          )}

          {/* Details Table */}
          <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 space-y-2.5 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-200">
              <span className="text-zinc-500">Nominal Transaksi</span>
              <span className="font-mono font-black text-base text-zinc-900">
                {formatRupiah(expense.amount)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-zinc-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>Tanggal</span>
              </span>
              <span className="font-semibold text-zinc-800 font-mono">
                {formatDateIndo(expense.date)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-zinc-500 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-zinc-400" />
                <span>Alokasi</span>
              </span>
              <span className="font-semibold text-zinc-800">
                {expense.category === 'proyek'
                  ? `Proyek: ${project?.name || 'Proyek'}`
                  : 'Operasional Kantor'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Kategori Biaya</span>
              <span className="font-medium bg-zinc-200 text-zinc-800 px-2 py-0.5 rounded">
                {getSubCategoryLabel(expense.subCategory)}
              </span>
            </div>

            {expense.vendor && (
              <div className="flex justify-between items-center">
                <span className="text-zinc-500 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Vendor / Toko</span>
                </span>
                <span className="font-semibold text-zinc-800">{expense.vendor}</span>
              </div>
            )}

            <div className="pt-2 border-t border-zinc-200">
              <span className="text-zinc-500 block mb-1">Keterangan / Rincian:</span>
              <p className="text-zinc-800 font-medium bg-white p-2.5 rounded-lg border border-zinc-200">
                {expense.description}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-zinc-100 border-t border-zinc-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
