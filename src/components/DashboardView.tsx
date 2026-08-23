import React, { useMemo } from 'react';
import { Expense, Income, Project } from '../types/finance';
import { ThemeColor, THEMES } from '../types/theme';
import {
  formatRupiah,
  formatCompactRupiah,
  formatDateIndo,
  getSubCategoryLabel,
  getSubCategoryBadgeColor,
} from '../utils/formatters';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Building,
  Briefcase,
  ArrowUpRight,
  Receipt,
  Calendar,
  Layers,
  Plus,
} from 'lucide-react';

interface DashboardViewProps {
  expenses: Expense[];
  incomes: Income[];
  projects: Project[];
  selectedMonth: number;
  selectedYear: number;
  setSelectedMonth: (m: number) => void;
  setSelectedYear: (y: number) => void;
  onNavigateToExpense: (projectId?: string) => void;
  onNavigateToProjects: () => void;
  onOpenAddIncome: () => void;
  onViewReceipt: (expense: Expense) => void;
  themeColor: ThemeColor;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  expenses,
  incomes,
  projects,
  selectedMonth,
  selectedYear,
  setSelectedMonth,
  setSelectedYear,
  onNavigateToExpense,
  onNavigateToProjects,
  onOpenAddIncome,
  onViewReceipt,
  themeColor,
}) => {
  const theme = THEMES[themeColor] || THEMES.blue;

  // Filter expenses and incomes by selected month & year
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      const [y, m] = exp.date.split('-').map(Number);
      return y === selectedYear && m === selectedMonth;
    });
  }, [expenses, selectedMonth, selectedYear]);

  const filteredIncomes = useMemo(() => {
    return incomes.filter((inc) => {
      const [y, m] = inc.date.split('-').map(Number);
      return y === selectedYear && m === selectedMonth;
    });
  }, [incomes, selectedMonth, selectedYear]);

  // Total Summary Metrics
  const totalExpense = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredExpenses]);

  const totalIncome = useMemo(() => {
    return filteredIncomes.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredIncomes]);

  const netBalance = totalIncome - totalExpense;

  // Split: Project Expenses vs Operational Expenses
  const projectExpenses = useMemo(() => {
    return filteredExpenses.filter((e) => e.category === 'proyek');
  }, [filteredExpenses]);

  const operationalExpenses = useMemo(() => {
    return filteredExpenses.filter((e) => e.category === 'operasional');
  }, [filteredExpenses]);

  const totalProjectExpense = useMemo(() => {
    return projectExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [projectExpenses]);

  const totalOperationalExpense = useMemo(() => {
    return operationalExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [operationalExpenses]);

  // Project-by-project breakdown for selected month
  const projectBreakdown = useMemo(() => {
    const map = new Map<
      string,
      {
        project: Project;
        monthSpent: number;
        totalAllTimeSpent: number;
        expenseCount: number;
      }
    >();

    projects.forEach((proj) => {
      map.set(proj.id, {
        project: proj,
        monthSpent: 0,
        totalAllTimeSpent: 0,
        expenseCount: 0,
      });
    });

    projectExpenses.forEach((exp) => {
      if (exp.projectId && map.has(exp.projectId)) {
        const item = map.get(exp.projectId)!;
        item.monthSpent += exp.amount;
        item.expenseCount += 1;
      }
    });

    expenses
      .filter((e) => e.category === 'proyek')
      .forEach((exp) => {
        if (exp.projectId && map.has(exp.projectId)) {
          const item = map.get(exp.projectId)!;
          item.totalAllTimeSpent += exp.amount;
        }
      });

    return Array.from(map.values()).sort(
      (a, b) => b.monthSpent - a.monthSpent || (a.project.status === 'active' ? -1 : 1)
    );
  }, [projects, projectExpenses, expenses]);

  // Sub-category distribution
  const subCategoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach((exp) => {
      map[exp.subCategory] = (map[exp.subCategory] || 0) + exp.amount;
    });

    return Object.entries(map)
      .map(([key, amount]) => ({
        key,
        label: getSubCategoryLabel(key as any),
        amount,
        percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses, totalExpense]);

  const getAccentBarColor = () => {
    switch (themeColor) {
      case 'emerald':
        return 'bg-emerald-600';
      case 'slate':
        return 'bg-zinc-900';
      case 'amber':
        return 'bg-amber-500';
      case 'blue':
      default:
        return 'bg-blue-600';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 tracking-tight">
            Laporan Keuangan Bulanan
          </h1>
          <p className="text-xs text-zinc-500">
            Ringkasan kas, termin proyek, dan pengeluaran aplikator
          </p>
        </div>

        {/* Month & Year Selectors */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-transparent text-xs font-semibold text-zinc-800 focus:outline-none cursor-pointer"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent text-xs font-semibold text-zinc-800 focus:outline-none cursor-pointer"
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
            </select>
          </div>

          <button
            onClick={onOpenAddIncome}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Catat Termin Pembayaran dari Klien"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Termin Klien</span>
          </button>
        </div>
      </div>

      {/* 3 Main Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Pemasukan */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Total Pemasukan
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-zinc-900 font-mono tracking-tight">
              {formatRupiah(totalIncome)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600 font-medium">
              <span>{filteredIncomes.length} termin pembayaran klien</span>
            </div>
          </div>
        </div>

        {/* Total Pengeluaran */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Total Pengeluaran
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-rose-600 font-mono tracking-tight">
              {formatRupiah(totalExpense)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-zinc-500">
              <span>{filteredExpenses.length} transaksi tercatat</span>
            </div>
          </div>
        </div>

        {/* Saldo / Laba Bersih */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Saldo / Arus Kas Bersih
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                netBalance >= 0 ? `${theme.primaryLight} ${theme.primaryText}` : 'bg-rose-50 text-rose-600'
              }`}
            >
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div
              className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${
                netBalance >= 0 ? 'text-zinc-900' : 'text-rose-600'
              }`}
            >
              {formatRupiah(netBalance)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs font-medium">
              <span className={netBalance >= 0 ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                {netBalance >= 0 ? 'Surplus Operasional' : 'Defisit (Perlu Perhatian)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Ratio: Proyek vs Operasional */}
      <div className="bg-white p-4.5 rounded-xl border border-zinc-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">
              Distribusi Pengeluaran Bulan {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            </div>
            <div className="flex items-center gap-4 mt-1.5 text-xs">
              <div>
                <span className="text-zinc-600 font-medium">Biaya Proyek:</span>{' '}
                <span className="font-mono font-bold text-zinc-900">
                  {formatCompactRupiah(totalProjectExpense)}
                </span>{' '}
                <span className="text-zinc-500">
                  ({totalExpense > 0 ? ((totalProjectExpense / totalExpense) * 100).toFixed(0) : 0}%)
                </span>
              </div>
              <div className="w-px h-3 bg-zinc-200" />
              <div>
                <span className="text-zinc-600 font-medium">Operasional Kantor:</span>{' '}
                <span className="font-mono font-bold text-zinc-900">
                  {formatCompactRupiah(totalOperationalExpense)}
                </span>{' '}
                <span className="text-zinc-500">
                  ({totalExpense > 0 ? ((totalOperationalExpense / totalExpense) * 100).toFixed(0) : 0}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateToExpense()}
              className={`px-3 py-1.5 font-bold rounded-lg text-xs transition-colors whitespace-nowrap cursor-pointer ${
                themeColor === 'amber'
                  ? 'bg-amber-500 hover:bg-amber-600 text-zinc-950'
                  : themeColor === 'emerald'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : themeColor === 'slate'
                  ? 'bg-zinc-900 hover:bg-zinc-800 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              + Input Pengeluaran
            </button>
          </div>
        </div>

        {/* Ratio Progress Bar */}
        <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden flex mt-3.5 border border-zinc-200">
          <div
            style={{
              width: `${totalExpense > 0 ? (totalProjectExpense / totalExpense) * 100 : 0}%`,
            }}
            className={`${getAccentBarColor()} h-full transition-all duration-500`}
            title="Biaya Proyek"
          />
          <div
            style={{
              width: `${totalExpense > 0 ? (totalOperationalExpense / totalExpense) * 100 : 0}%`,
            }}
            className="bg-zinc-400 h-full transition-all duration-500"
            title="Biaya Operasional"
          />
        </div>
      </div>

      {/* Two Column Grid: 1. Pengeluaran Per Proyek | 2. Pengeluaran Operasional & Kategori */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom 1: Total Pengeluaran per Proyek */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-zinc-700" />
              <h2 className="font-bold text-zinc-900 text-sm">
                Total Pengeluaran per Proyek
              </h2>
            </div>
            <button
              onClick={onNavigateToProjects}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Semua Proyek</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-zinc-100 flex-1">
            {projectBreakdown.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-sm">
                Belum ada data proyek terdaftar.
              </div>
            ) : (
              projectBreakdown.map(({ project, monthSpent, totalAllTimeSpent, expenseCount }) => {
                const budgetUsedPercent =
                  project.budget > 0 ? (totalAllTimeSpent / project.budget) * 100 : 0;
                const isOverBudget = budgetUsedPercent > 90;

                return (
                  <div
                    key={project.id}
                    className="p-4 hover:bg-zinc-50/80 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-zinc-900 truncate">
                            {project.name}
                          </h3>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                              project.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : project.status === 'completed'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
                            }`}
                          >
                            {project.status === 'active'
                              ? 'Aktif'
                              : project.status === 'completed'
                              ? 'Selesai'
                              : 'Pending'}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5 truncate">
                          {project.client} • {project.location}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold font-mono text-zinc-900">
                          {formatRupiah(monthSpent)}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {expenseCount} bon bulan ini
                        </div>
                      </div>
                    </div>

                    {/* Progress Budget Bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
                        <span>Pagu Anggaran: {formatCompactRupiah(project.budget)}</span>
                        <span
                          className={`font-semibold ${
                            isOverBudget ? 'text-rose-600' : 'text-zinc-700'
                          }`}
                        >
                          Total Terpakai: {budgetUsedPercent.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${Math.min(budgetUsedPercent, 100)}%` }}
                          className={`h-full rounded-full transition-all ${
                            budgetUsedPercent > 100
                              ? 'bg-rose-600'
                              : budgetUsedPercent > 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Quick action button */}
                    <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-zinc-100/60">
                      <span className="text-[11px] text-zinc-500 font-mono">
                        Luas: {project.areaSqm} m² • {project.epoxyType.split(' ')[0]}
                      </span>
                      <button
                        onClick={() => onNavigateToExpense(project.id)}
                        className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold px-2 py-0.5 bg-blue-50 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                      >
                        + Catat Bon Proyek Ini
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Kolom 2: Total Pengeluaran Operasional & Rincian Kategori Biaya */}
        <div className="space-y-6">
          {/* Total Pengeluaran Operasional Card */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-zinc-700" />
                <h2 className="font-bold text-zinc-900 text-sm">
                  Total Pengeluaran Operasional
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-zinc-900 bg-white px-2 py-0.5 rounded border border-zinc-200">
                {formatRupiah(totalOperationalExpense)}
              </span>
            </div>

            <div className="p-4">
              {operationalExpenses.length === 0 ? (
                <div className="text-center py-6 text-zinc-400 text-xs">
                  Tidak ada transaksi operasional kantor di bulan ini.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {operationalExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-zinc-100 hover:bg-zinc-50 transition-colors"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="text-xs font-semibold text-zinc-800 truncate">
                          {exp.description}
                        </div>
                        <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                          <span>{formatDateIndo(exp.date)}</span>
                          {exp.vendor && <span>• {exp.vendor}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold font-mono text-zinc-900">
                          {formatRupiah(exp.amount)}
                        </div>
                        <span className="text-[10px] text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">
                          {getSubCategoryLabel(exp.subCategory)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Rincian Komposisi Biaya */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-2xs p-4">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-zinc-700" />
              <h3 className="font-bold text-zinc-900 text-sm">
                Rincian Jenis Biaya Aplikator
              </h3>
            </div>

            <div className="space-y-2.5">
              {subCategoryBreakdown.map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-zinc-700">{item.label}</span>
                    <span className="font-mono font-semibold text-zinc-900">
                      {formatRupiah(item.amount)}{' '}
                      <span className="text-zinc-400 font-normal">
                        ({item.percentage.toFixed(0)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.percentage}%` }}
                      className={`${getAccentBarColor()} h-full rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Riwayat Bon & Transaksi Terakhir */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-zinc-900 text-sm flex items-center gap-2">
              <Receipt className="w-4 h-4 text-zinc-600" />
              <span>Daftar Transaksi Bon ({MONTH_NAMES[selectedMonth - 1]} {selectedYear})</span>
            </h2>
            <p className="text-xs text-zinc-500">
              Semua bukti pengeluaran yang telah diinput dan diverifikasi
            </p>
          </div>
          <button
            onClick={() => onNavigateToExpense()}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>+ Catat Baru</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
              <tr>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Keterangan & Vendor</th>
                <th className="py-3 px-4">Alokasi Biaya</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="py-3 px-4 text-center">Bukti Bon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-400">
                    Belum ada catatan pengeluaran di periode ini.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => {
                  const targetProject = projects.find((p) => p.id === exp.projectId);

                  return (
                    <tr key={exp.id} className="hover:bg-zinc-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-zinc-600 whitespace-nowrap">
                        {formatDateIndo(exp.date)}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-zinc-900 truncate">
                          {exp.description}
                        </div>
                        {exp.vendor && (
                          <div className="text-[11px] text-zinc-400 truncate">
                            Vendor: {exp.vendor}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {exp.category === 'proyek' ? (
                          <div className="flex items-center gap-1.5 text-zinc-800 font-medium">
                            <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                            <span className="truncate max-w-[140px]">
                              {targetProject?.name || 'Proyek'}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-zinc-600">
                            <span className="w-2 h-2 rounded-full bg-zinc-400 shrink-0" />
                            <span>Operasional Kantor</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${getSubCategoryBadgeColor(
                            exp.subCategory
                          )}`}
                        >
                          {getSubCategoryLabel(exp.subCategory)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-zinc-900 whitespace-nowrap">
                        {formatRupiah(exp.amount)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={() => onViewReceipt(exp)}
                          className="px-2.5 py-1 text-[11px] bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded font-medium transition-colors cursor-pointer"
                        >
                          Lihat Bon
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
