export type ThemeColor = 'blue' | 'emerald' | 'amber' | 'slate';

export interface ThemeConfig {
  id: ThemeColor;
  name: string;
  primary: string;
  primaryHover: string;
  primaryLight: string;
  primaryText: string;
  primaryBorder: string;
  badge: string;
  ring: string;
}

export const THEMES: Record<ThemeColor, ThemeConfig> = {
  blue: {
    id: 'blue',
    name: 'Modern Blue (Vercel Style)',
    primary: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    primaryLight: 'bg-blue-50',
    primaryText: 'text-blue-600',
    primaryBorder: 'border-blue-600',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    ring: 'focus:ring-blue-500 focus:border-blue-500',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Corporate',
    primary: 'bg-emerald-600',
    primaryHover: 'hover:bg-emerald-700',
    primaryLight: 'bg-emerald-50',
    primaryText: 'text-emerald-600',
    primaryBorder: 'border-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ring: 'focus:ring-emerald-500 focus:border-emerald-500',
  },
  slate: {
    id: 'slate',
    name: 'Monochrome Zinc/Slate',
    primary: 'bg-zinc-900',
    primaryHover: 'hover:bg-zinc-800',
    primaryLight: 'bg-zinc-100',
    primaryText: 'text-zinc-900',
    primaryBorder: 'border-zinc-900',
    badge: 'bg-zinc-100 text-zinc-800 border-zinc-300',
    ring: 'focus:ring-zinc-900 focus:border-zinc-900',
  },
  amber: {
    id: 'amber',
    name: 'Industrial Amber',
    primary: 'bg-amber-500',
    primaryHover: 'hover:bg-amber-600',
    primaryLight: 'bg-amber-50',
    primaryText: 'text-amber-600',
    primaryBorder: 'border-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    ring: 'focus:ring-amber-500 focus:border-amber-500',
  },
};
