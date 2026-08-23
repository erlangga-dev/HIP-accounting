import React, { useState } from 'react';
import { Project, Income } from '../types/finance';
import { X, TrendingUp, DollarSign } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

interface AddIncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onAddIncome: (income: Omit<Income, 'id' | 'createdAt'>) => void;
}

export const AddIncomeModal: React.FC<AddIncomeModalProps> = ({
  isOpen,
  onClose,
  projects,
  onAddIncome,
}) => {
  const activeProjects = projects.filter((p) => p.status === 'active');
  const [projectId, setProjectId] = useState(activeProjects[0]?.id || projects[0]?.id || '');
  const [amount, setAmount] = useState<number | ''>('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      alert('Nominal termin pemasukan wajib diisi');
      return;
    }

    onAddIncome({
      projectId: projectId || undefined,
      amount: Number(amount),
      date,
      description: description.trim() || 'Pembayaran Termin Klien',
    });

    setAmount('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">Catat Pemasukan / Termin Klien</h2>
              <p className="text-xs text-emerald-100">Pencatatan DP / invoice termin proyek</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Pilih Proyek Terkait
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
            >
              <option value="">Non-Proyek / Pendapatan Lainnya</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.client})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center justify-between">
              <span>Nominal Pemasukan (Rp) *</span>
              {amount !== '' && (
                <span className="font-mono font-bold text-emerald-600 text-xs">
                  {formatRupiah(Number(amount))}
                </span>
              )}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-zinc-400 font-bold text-sm">
                Rp
              </span>
              <input
                type="number"
                min="10000"
                step="10000"
                required
                placeholder="Contoh: 50000000"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full pl-11 pr-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Tanggal Penerimaan Dana
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Keterangan Invoice / Termin
            </label>
            <input
              type="text"
              placeholder="Contoh: Pembayaran DP 30% SPK Lantai Warehouse"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              Simpan Pemasukan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
