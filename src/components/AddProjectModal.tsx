import React, { useState } from 'react';
import { Project } from '../types/finance';
import { X, Building2 } from 'lucide-react';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
}

export const AddProjectModal: React.FC<AddProjectModalProps> = ({
  isOpen,
  onClose,
  onAddProject,
}) => {
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [location, setLocation] = useState('');
  const [areaSqm, setAreaSqm] = useState<number | ''>('');
  const [epoxyType, setEpoxyType] = useState('Epoxy Self-Leveling 2000μm');
  const [contractValue, setContractValue] = useState<number | ''>('');
  const [budget, setBudget] = useState<number | ''>('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !client) {
      alert('Nama proyek dan nama klien wajib diisi.');
      return;
    }

    onAddProject({
      name,
      client,
      location: location || 'Lokasi Proyek',
      areaSqm: Number(areaSqm) || 500,
      epoxyType,
      contractValue: Number(contractValue) || 0,
      budget: Number(budget) || (Number(contractValue) * 0.65) || 0,
      status: 'active',
      startDate,
    });

    setName('');
    setClient('');
    setLocation('');
    setAreaSqm('');
    setContractValue('');
    setBudget('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-zinc-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">Tambah Proyek Epoxy Baru</h2>
              <p className="text-xs text-zinc-400">Pencatatan SPK dan alokasi anggaran proyek</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Nama Proyek *
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Lantai Gudang Logistik Unilever Cikarang"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Nama Klien / Perusahaan *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: PT Unilever Indonesia Tbk"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Lokasi Pekerjaan
              </label>
              <input
                type="text"
                placeholder="Contoh: Kawasan Industri MM2100"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Luas Area (m²)
              </label>
              <input
                type="number"
                placeholder="Contoh: 1500"
                value={areaSqm}
                onChange={(e) =>
                  setAreaSqm(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Tipe Sistem Epoxy
              </label>
              <select
                value={epoxyType}
                onChange={(e) => setEpoxyType(e.target.value)}
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Epoxy Self-Leveling 2000μm">Epoxy Self-Leveling 2000μm</option>
                <option value="Epoxy Coating 500-800μm">Epoxy Coating 500-800μm</option>
                <option value="PU Concrete Heavy Duty 3-4mm">PU Concrete Heavy Duty 3-4mm</option>
                <option value="Epoxy Mortar 2-3mm Screed">Epoxy Mortar 2-3mm Screed</option>
                <option value="Epoxy Antistatic / ESD">Epoxy Antistatic / ESD</option>
                <option value="Line Marking & Floor Seal">Line Marking & Floor Seal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Nilai Kontrak SPK (Pemasukan Rp)
              </label>
              <input
                type="number"
                placeholder="Contoh: 185000000"
                value={contractValue}
                onChange={(e) =>
                  setContractValue(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Pagu Anggaran Biaya (Budget Rp)
              </label>
              <input
                type="number"
                placeholder="Contoh: 110000000"
                value={budget}
                onChange={(e) =>
                  setBudget(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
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
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              Simpan Proyek
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
