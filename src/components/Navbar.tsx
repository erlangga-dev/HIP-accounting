import React from 'react';
import { LayoutDashboard, ReceiptText, Building2, Plus, Palette } from 'lucide-react';
import { ThemeColor } from '../types/theme';

interface NavbarProps {
  activeTab: 'dashboard' | 'expense' | 'projects';
  setActiveTab: (tab: 'dashboard' | 'expense' | 'projects') => void;
  onQuickAddExpense: () => void;
  themeColor: ThemeColor;
  setThemeColor: (theme: ThemeColor) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onQuickAddExpense,
  themeColor,
  setThemeColor,
}) => {
  const getThemeButtonClass = () => {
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

  const getActiveTabClass = (tab: string) => {
    if (activeTab !== tab) {
      return 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100';
    }
    switch (themeColor) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 font-semibold border-b-2 border-emerald-600 md:border-b-0 md:bg-emerald-600 md:text-white';
      case 'slate':
        return 'bg-zinc-100 text-zinc-900 font-semibold border-b-2 border-zinc-900 md:border-b-0 md:bg-zinc-900 md:text-white';
      case 'amber':
        return 'bg-amber-50 text-amber-900 font-semibold border-b-2 border-amber-500 md:border-b-0 md:bg-amber-500 md:text-zinc-950';
      case 'blue':
      default:
        return 'bg-blue-50 text-blue-700 font-semibold border-b-2 border-blue-600 md:border-b-0 md:bg-blue-600 md:text-white';
    }
  };

  const getActiveMobileTabClass = (tab: string) => {
    if (activeTab !== tab) {
      return 'text-zinc-500 hover:text-zinc-800';
    }
    switch (themeColor) {
      case 'emerald':
        return 'text-emerald-600 font-bold bg-emerald-50';
      case 'slate':
        return 'text-zinc-900 font-bold bg-zinc-100';
      case 'amber':
        return 'text-amber-600 font-bold bg-amber-50';
      case 'blue':
      default:
        return 'text-blue-600 font-bold bg-blue-50';
    }
  };

  return (
    <>
      {/* Desktop & Tablet Top Bar: Clean Minimalist Vercel / Next.js Aesthetic */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Brand Zone */}
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shadow-xs transition-colors ${
                themeColor === 'amber'
                  ? 'bg-amber-500 text-zinc-950'
                  : themeColor === 'emerald'
                  ? 'bg-emerald-600 text-white'
                  : themeColor === 'slate'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-blue-600 text-white'
              }`}
            >
              EP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-zinc-900">
                  SME Finance Tracker
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Zone */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-100/80 p-1 rounded-xl border border-zinc-200/80">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${getActiveTabClass(
                'dashboard'
              )}`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard Laporan</span>
            </button>
            <button
              onClick={() => setActiveTab('expense')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${getActiveTabClass(
                'expense'
              )}`}
            >
              <ReceiptText className="w-3.5 h-3.5" />
              <span>Input Pengeluaran</span>
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${getActiveTabClass(
                'projects'
              )}`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Manajemen Proyek</span>
            </button>
          </nav>

          {/* Action Zone: Palette Switcher & Quick Add Button */}
          <div className="flex items-center gap-2">
            {/* Color Palette Selector Dropdown */}
            <div className="flex items-center bg-zinc-100 p-1 rounded-lg border border-zinc-200 text-xs">
              <Palette className="w-3.5 h-3.5 text-zinc-500 ml-1.5 mr-1" />
              <select
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value as ThemeColor)}
                className="bg-transparent text-xs font-semibold text-zinc-800 pr-1 focus:outline-none cursor-pointer"
                title="Pilih Tema Warna"
              >
                <option value="blue">Biru (Modern Vercel)</option>
                <option value="emerald">Hijau (Emerald)</option>
                <option value="slate">Monochrome (Zinc/Dark)</option>
                <option value="amber">Kuning Industri (Amber)</option>
              </select>
            </div>

            <button
              onClick={onQuickAddExpense}
              className={`flex items-center gap-1.5 px-3.5 py-2 font-bold rounded-lg text-xs transition-all shadow-xs active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${getThemeButtonClass()}`}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Catat Bon Baru</span>
              <span className="sm:hidden">Input Bon</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-3 py-1.5 shadow-lg">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-xs transition-all ${getActiveMobileTabClass(
              'dashboard'
            )}`}
          >
            <LayoutDashboard className="w-4 h-4 mb-0.5" />
            <span className="truncate">Laporan</span>
          </button>

          <button
            onClick={() => setActiveTab('expense')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-xs transition-all ${getActiveMobileTabClass(
              'expense'
            )}`}
          >
            <div className="relative">
              <ReceiptText className="w-4 h-4 mb-0.5" />
              <span
                className={`absolute -top-1 -right-1 w-2 h-2 rounded-full animate-pulse ${
                  themeColor === 'amber'
                    ? 'bg-amber-500'
                    : themeColor === 'emerald'
                    ? 'bg-emerald-600'
                    : themeColor === 'slate'
                    ? 'bg-zinc-900'
                    : 'bg-blue-600'
                }`}
              />
            </div>
            <span className="truncate">Input Bon</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-xs transition-all ${getActiveMobileTabClass(
              'projects'
            )}`}
          >
            <Building2 className="w-4 h-4 mb-0.5" />
            <span className="truncate">Proyek</span>
          </button>
        </div>
      </div>
    </>
  );
};
