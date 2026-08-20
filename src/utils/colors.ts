// Standard Vibrant & Colorblind-Safe Palettes

export interface ColorScheme {
  bg: string;
  border: string;
  text: string;
  badgeBg: string;
  glow: string;
  hex: string;
}

export const PROCESS_PALETTES: ColorScheme[] = [
  {
    bg: 'bg-indigo-500/20 hover:bg-indigo-500/30 dark:bg-indigo-600/30 dark:hover:bg-indigo-600/40',
    border: 'border-indigo-500 dark:border-indigo-400',
    text: 'text-indigo-400 dark:text-indigo-300',
    badgeBg: 'bg-indigo-500 text-white',
    glow: 'rgba(99, 102, 241, 0.4)',
    hex: '#6366f1',
  },
  {
    bg: 'bg-emerald-500/20 hover:bg-emerald-500/30 dark:bg-emerald-600/30 dark:hover:bg-emerald-600/40',
    border: 'border-emerald-500 dark:border-emerald-400',
    text: 'text-emerald-400 dark:text-emerald-300',
    badgeBg: 'bg-emerald-500 text-white',
    glow: 'rgba(16, 185, 129, 0.4)',
    hex: '#10b981',
  },
  {
    bg: 'bg-amber-500/20 hover:bg-amber-500/30 dark:bg-amber-600/30 dark:hover:bg-amber-600/40',
    border: 'border-amber-500 dark:border-amber-400',
    text: 'text-amber-400 dark:text-amber-300',
    badgeBg: 'bg-amber-500 text-slate-950',
    glow: 'rgba(245, 158, 11, 0.4)',
    hex: '#f59e0b',
  },
  {
    bg: 'bg-rose-500/20 hover:bg-rose-500/30 dark:bg-rose-600/30 dark:hover:bg-rose-600/40',
    border: 'border-rose-500 dark:border-rose-400',
    text: 'text-rose-400 dark:text-rose-300',
    badgeBg: 'bg-rose-500 text-white',
    glow: 'rgba(244, 63, 94, 0.4)',
    hex: '#f43f5e',
  },
  {
    bg: 'bg-cyan-500/20 hover:bg-cyan-500/30 dark:bg-cyan-600/30 dark:hover:bg-cyan-600/40',
    border: 'border-cyan-500 dark:border-cyan-400',
    text: 'text-cyan-400 dark:text-cyan-300',
    badgeBg: 'bg-cyan-500 text-slate-950',
    glow: 'rgba(6, 182, 212, 0.4)',
    hex: '#06b6d4',
  },
  {
    bg: 'bg-purple-500/20 hover:bg-purple-500/30 dark:bg-purple-600/30 dark:hover:bg-purple-600/40',
    border: 'border-purple-500 dark:border-purple-400',
    text: 'text-purple-400 dark:text-purple-300',
    badgeBg: 'bg-purple-500 text-white',
    glow: 'rgba(168, 85, 247, 0.4)',
    hex: '#a855f7',
  },
  {
    bg: 'bg-teal-500/20 hover:bg-teal-500/30 dark:bg-teal-600/30 dark:hover:bg-teal-600/40',
    border: 'border-teal-500 dark:border-teal-400',
    text: 'text-teal-400 dark:text-teal-300',
    badgeBg: 'bg-teal-500 text-slate-950',
    glow: 'rgba(20, 184, 166, 0.4)',
    hex: '#14b8a6',
  },
  {
    bg: 'bg-fuchsia-500/20 hover:bg-fuchsia-500/30 dark:bg-fuchsia-600/30 dark:hover:bg-fuchsia-600/40',
    border: 'border-fuchsia-500 dark:border-fuchsia-400',
    text: 'text-fuchsia-400 dark:text-fuchsia-300',
    badgeBg: 'bg-fuchsia-500 text-white',
    glow: 'rgba(217, 70, 239, 0.4)',
    hex: '#d946ef',
  },
];

export const COLORBLIND_PALETTES: ColorScheme[] = [
  {
    bg: 'bg-blue-600/30 hover:bg-blue-600/40',
    border: 'border-blue-600',
    text: 'text-blue-400',
    badgeBg: 'bg-blue-600 text-white',
    glow: 'rgba(37, 99, 235, 0.4)',
    hex: '#2563eb',
  },
  {
    bg: 'bg-amber-600/30 hover:bg-amber-600/40',
    border: 'border-amber-600',
    text: 'text-amber-400',
    badgeBg: 'bg-amber-600 text-white',
    glow: 'rgba(217, 119, 6, 0.4)',
    hex: '#d97706',
  },
  {
    bg: 'bg-teal-600/30 hover:bg-teal-600/40',
    border: 'border-teal-600',
    text: 'text-teal-400',
    badgeBg: 'bg-teal-600 text-white',
    glow: 'rgba(13, 148, 136, 0.4)',
    hex: '#0d9488',
  },
  {
    bg: 'bg-purple-600/30 hover:bg-purple-600/40',
    border: 'border-purple-600',
    text: 'text-purple-400',
    badgeBg: 'bg-purple-600 text-white',
    glow: 'rgba(147, 51, 234, 0.4)',
    hex: '#9333ea',
  },
  {
    bg: 'bg-pink-600/30 hover:bg-pink-600/40',
    border: 'border-pink-600',
    text: 'text-pink-400',
    badgeBg: 'bg-pink-600 text-white',
    glow: 'rgba(219, 39, 119, 0.4)',
    hex: '#db2777',
  },
];

export function getProcessColor(pid: number, colorblindMode = false): ColorScheme {
  const palette = colorblindMode ? COLORBLIND_PALETTES : PROCESS_PALETTES;
  const index = Math.abs(pid - 1) % palette.length;
  return palette[index];
}
