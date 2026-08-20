import React from 'react';
import { Cpu, Eye, Code, Moon, Sun, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  isWasmActive: boolean;
  colorblindMode: boolean;
  toggleColorblindMode: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  openSourceModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isWasmActive,
  colorblindMode,
  toggleColorblindMode,
  darkMode,
  toggleDarkMode,
  openSourceModal,
}) => {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-800 text-slate-100 shadow-lg px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-md shadow-indigo-500/20 text-white">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-white bg-clip-text text-transparent">
                CPU Scheduler Pro
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300">
                v1.0 (C99 Core)
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Low-Level Academic OS CPU Simulator & Interactive Visualizer
            </p>
          </div>
        </div>

        {/* Status Badges & Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Engine Status Badge */}
          <div
            className={`hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors ${
              isWasmActive
                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/50 shadow-sm shadow-emerald-900/30'
                : 'bg-indigo-950/60 text-indigo-300 border-indigo-700/50'
            }`}
            title={
              isWasmActive
                ? 'Running compiled C WASM Engine directly inside browser binary heap!'
                : 'Running high-fidelity C-equivalent JS Engine fallback'
            }
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isWasmActive ? 'C Engine (WASM Active)' : 'C Engine (TS Bridge Active)'}</span>
          </div>

          {/* View C Code Source Button */}
          <button
            onClick={openSourceModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all shadow-sm active:scale-95"
          >
            <Code className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">C Engine Source</span>
          </button>

          {/* Colorblind Palette Toggle */}
          <button
            onClick={toggleColorblindMode}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-sm active:scale-95 ${
              colorblindMode
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Toggle Colorblind-safe palette options"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{colorblindMode ? 'Colorblind Mode On' : 'Colorblind Mode'}</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-all active:scale-95"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
