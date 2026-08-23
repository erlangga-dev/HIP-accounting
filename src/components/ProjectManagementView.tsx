import React, { useState, useMemo } from 'react';
import { Project, Expense, Income } from '../types/finance';
import { ThemeColor, THEMES } from '../types/theme';
import {
  formatRupiah,
  formatCompactRupiah,
} from '../utils/formatters';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Maximize2,
  Layers,
} from 'lucide-react';

interface ProjectManagementViewProps {
  projects: Project[];
  expenses: Expense[];
  incomes: Income[];
  onOpenAddProject: () => void;
  onNavigateToExpense: (projectId: string) => void;
  onUpdateProjectStatus: (projectId: string, status: 'active' | 'completed' | 'on_hold') => void;
  themeColor: ThemeColor;
}

export const ProjectManagementView: React.FC<ProjectManagementViewProps> = ({
  projects,
  expenses,
  incomes,
  onOpenAddProject,
  onNavigateToExpense,
  onUpdateProjectStatus,
  themeColor,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed' | 'on_hold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const theme = THEMES[themeColor] || THEMES.blue;

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchStatus = filterStatus === 'all' || p.status === filterStatus;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.epoxyType.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [projects, filterStatus, searchQuery]);

  const getProjectStats = (projectId: string, contractValue: number, budget: number) => {
    const projectExpenses = expenses.filter((e) => e.projectId === projectId);
    const totalSpent = projectExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    const projectIncomes = incomes.filter((i) => i.projectId === projectId);
    const totalReceived = projectIncomes.reduce((acc, curr) => acc + curr.amount, 0);

    const budgetPercent = budget > 0 ? (totalSpent / budget) * 100 : 0;
    const estimatedMargin = contractValue - totalSpent;

    return {
      totalSpent,
      totalReceived,
      budgetPercent,
      estimatedMargin,
      receiptsCount: projectExpenses.length,
    };
  };

  const activeCount = projects.filter((p) => p.status === 'active').length;
  const completedCount = projects.filter((p) => p.status === 'completed').length;

  const getAddButtonClass = () => {
    switch (themeColor) {
      case 'emerald':
        return 'bg-emerald-600 hover:bg-emerald-700 text-white';
      case 'slate':
        return 'bg-zinc-900 hover:bg-zinc-800 text-white';
      case 'amber':
        return 'bg-amber-500 hover:bg-amber-600 text-zinc-950';
      case 'blue':
      default:
        return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header & Actions */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-zinc-700" />
            <span>Manajemen Proyek Aplikator</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Kelola proyek aktif ({activeCount}), proyek selesai ({completedCount}), dan pantau pagu anggaran
          </p>
        </div>

        {/* Tombol Tambah Proyek Baru */}
        <button
          onClick={onOpenAddProject}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 font-bold rounded-lg text-xs transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap ${getAddButtonClass()}`}
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Proyek Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              filterStatus === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
            }`}
          >
            Semua ({projects.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              filterStatus === 'active'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            Aktif ({activeCount})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              filterStatus === 'completed'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            Selesai ({completedCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari proyek / klien / lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Project Cards View */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-zinc-200 text-zinc-500 space-y-3">
          <Building2 className="w-10 h-10 mx-auto text-zinc-300" />
          <div className="font-bold text-sm text-zinc-800">
            Tidak ada proyek yang sesuai dengan filter
          </div>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Ubah kata kunci pencarian atau buat proyek baru untuk mulai mencatat pengeluaran.
          </p>
          <button
            onClick={onOpenAddProject}
            className={`inline-flex items-center gap-1.5 px-4 py-2 font-bold text-xs rounded-lg cursor-pointer ${getAddButtonClass()}`}
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((project) => {
            const stats = getProjectStats(project.id, project.contractValue, project.budget);
            const isOverBudget = stats.budgetPercent > 90;

            return (
              <div
                key={project.id}
                className="bg-white rounded-xl border border-zinc-200 shadow-2xs hover:border-zinc-300 transition-all p-5 flex flex-col justify-between space-y-4"
              >
                {/* Header Card */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-zinc-500">
                        {project.client}
                      </span>
                      <h3 className="text-base font-bold text-zinc-900 mt-0.5 leading-snug">
                        {project.name}
                      </h3>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                        project.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : project.status === 'completed'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
                      }`}
                    >
                      {project.status === 'active'
                        ? '● Aktif'
                        : project.status === 'completed'
                        ? '✓ Selesai'
                        : 'On-Hold'}
                    </span>
                  </div>

                  {/* Lokasi & Spesifikasi */}
                  <div className="flex flex-wrap gap-y-1 gap-x-3 text-xs text-zinc-500 mt-2.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{project.location}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{project.epoxyType}</span>
                    </span>
                    <span className="flex items-center gap-1 font-mono font-medium text-zinc-700">
                      <Maximize2 className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{project.areaSqm.toLocaleString()} m²</span>
                    </span>
                  </div>
                </div>

                {/* Financial Overview Grid */}
                <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-zinc-400 block uppercase font-semibold">
                      Nilai Kontrak
                    </span>
                    <span className="font-mono font-bold text-zinc-900">
                      {formatCompactRupiah(project.contractValue)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block uppercase font-semibold">
                      Total Pengeluaran
                    </span>
                    <span className="font-mono font-bold text-rose-600">
                      {formatCompactRupiah(stats.totalSpent)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block uppercase font-semibold">
                      Sisa Margin
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        stats.estimatedMargin >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {formatCompactRupiah(stats.estimatedMargin)}
                    </span>
                  </div>
                </div>

                {/* Pagu Budget Progress */}
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-600 mb-1">
                    <span>
                      Realisasi Biaya:{' '}
                      <strong className="font-mono">{formatRupiah(stats.totalSpent)}</strong>
                    </span>
                    <span
                      className={`font-bold font-mono ${
                        isOverBudget ? 'text-rose-600' : 'text-zinc-700'
                      }`}
                    >
                      {stats.budgetPercent.toFixed(1)}% dari Pagu (
                      {formatCompactRupiah(project.budget)})
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.min(stats.budgetPercent, 100)}%` }}
                      className={`h-full rounded-full transition-all ${
                        stats.budgetPercent > 100
                          ? 'bg-rose-600'
                          : stats.budgetPercent > 80
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Action Controls */}
                <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <select
                    value={project.status}
                    onChange={(e) =>
                      onUpdateProjectStatus(project.id, e.target.value as any)
                    }
                    className="text-xs font-semibold px-2 py-1.5 bg-zinc-100 border border-zinc-200 rounded-md text-zinc-700 focus:outline-none cursor-pointer"
                  >
                    <option value="active">Status: Aktif</option>
                    <option value="completed">Status: Selesai</option>
                    <option value="on_hold">Status: On-Hold</option>
                  </select>

                  <button
                    onClick={() => onNavigateToExpense(project.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Catat Bon Proyek</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
