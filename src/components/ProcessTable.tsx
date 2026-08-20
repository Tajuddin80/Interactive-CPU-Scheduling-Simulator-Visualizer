import React, { useState } from 'react';
import {
  AlgorithmType,
  Process,
} from '../types/scheduler';
import { PRESET_WORKLOADS } from '../utils/presets';
import { getProcessColor } from '../utils/colors';
import {
  Plus,
  Trash2,
  Shuffle,
  RotateCcw,
  Sliders,
  Layers,
  Upload,
  Download,
  Clock,
  Zap,
} from 'lucide-react';

interface ProcessTableProps {
  processes: Process[];
  addProcess: (proc: { arrival_time: number; burst_time: number; priority: number }) => void;
  updateProcess: (pid: number, field: keyof Process, value: number) => void;
  deleteProcess: (pid: number) => void;
  randomizeProcesses: () => void;
  clearAllProcesses: () => void;
  loadPreset: (presetId: string) => void;
  algorithm: AlgorithmType;
  setAlgorithm: (algo: AlgorithmType) => void;
  timeQuantum: number;
  setTimeQuantum: (tq: number) => void;
  csOverhead: number;
  setCsOverhead: (overhead: number) => void;
  colorblindMode: boolean;
}

export const ProcessTable: React.FC<ProcessTableProps> = ({
  processes,
  addProcess,
  updateProcess,
  deleteProcess,
  randomizeProcesses,
  clearAllProcesses,
  loadPreset,
  algorithm,
  setAlgorithm,
  timeQuantum,
  setTimeQuantum,
  csOverhead,
  setCsOverhead,
  colorblindMode,
}) => {
  // New process input state
  const [newArrival, setNewArrival] = useState<number>(0);
  const [newBurst, setNewBurst] = useState<number>(4);
  const [newPriority, setNewPriority] = useState<number>(1);
  const [selectedPreset, setSelectedPreset] = useState<string>('convoy-effect');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addProcess({
      arrival_time: newArrival,
      burst_time: newBurst,
      priority: newPriority,
    });
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(
      processes.map((p) => ({
        pid: p.pid,
        arrival_time: p.arrival_time,
        burst_time: p.burst_time,
        priority: p.priority,
      })),
      null,
      2
    );
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `processes_${algorithm.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.csv')) {
          const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
          const imported: Process[] = [];
          lines.slice(1).forEach((line, idx) => {
            const [pid, arr, burst, prio] = line.split(',').map(Number);
            if (!isNaN(burst) && burst > 0) {
              imported.push({
                pid: pid || idx + 1,
                arrival_time: isNaN(arr) ? 0 : arr,
                burst_time: burst,
                remaining_time: burst,
                priority: isNaN(prio) ? 1 : prio,
                start_time: -1,
                completion_time: 0,
                turnaround_time: 0,
                waiting_time: 0,
                response_time: 0,
              });
            }
          });
          if (imported.length > 0) clearAllProcesses();
          imported.forEach((p) => addProcess(p));
        } else {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            clearAllProcesses();
            parsed.forEach((p, idx) => {
              addProcess({
                arrival_time: p.arrival_time ?? p.arrival ?? 0,
                burst_time: p.burst_time ?? p.burst ?? 1,
                priority: p.priority ?? 1,
              });
            });
          }
        }
      } catch (err) {
        alert('Invalid JSON / CSV file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
      {/* Settings Grid Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-800">
        {/* Algorithm Selector */}
        <div>
          <label className="flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Scheduling Algorithm</span>
          </label>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all shadow-inner"
          >
            <option value="FCFS">FCFS - First-Come, First-Served</option>
            <option value="SJF">SJF - Shortest Job First</option>
            <option value="RR">RR - Round Robin</option>
          </select>
        </div>

        {/* Time Quantum (RR) & Context Switch Overhead */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Quantum (RR)</span>
            </label>
            <input
              type="number"
              min={1}
              max={20}
              disabled={algorithm !== 'RR'}
              value={timeQuantum}
              onChange={(e) => setTimeQuantum(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-slate-800 border border-slate-700 disabled:opacity-40 rounded-xl px-3 py-2 text-sm font-mono text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="flex items-center space-x-1 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Overhead (ms)</span>
            </label>
            <input
              type="number"
              min={0}
              max={5}
              value={csOverhead}
              onChange={(e) => setCsOverhead(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Presets & Workload Selector */}
        <div>
          <label className="flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Preset Scenarios</span>
          </label>
          <select
            value={selectedPreset}
            onChange={(e) => {
              setSelectedPreset(e.target.value);
              loadPreset(e.target.value);
            }}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
          >
            {PRESET_WORKLOADS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Action Bar (Randomize, Clear, Import, Export) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <span>Process Queue</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700 font-mono">
              {processes.length} Processes
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={randomizeProcesses}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all active:scale-95"
            title="Generate random realistic CPU processes"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Randomize</span>
          </button>

          <button
            onClick={clearAllProcesses}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 hover:text-rose-300 text-slate-400 text-xs font-medium border border-slate-700 hover:border-rose-800 transition-all active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <label className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer transition-all active:scale-95">
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>Import</span>
            <input type="file" accept=".json,.csv" onChange={handleImportFile} className="hidden" />
          </label>

          <button
            onClick={handleExportJSON}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Process Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-800/80 text-slate-400 text-xs font-mono uppercase tracking-wider border-b border-slate-800">
              <th className="py-3 px-4">PID</th>
              <th className="py-3 px-4">Arrival Time</th>
              <th className="py-3 px-4">Burst Time</th>
              <th className="py-3 px-4">Priority (Lower = Higher)</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {processes.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-500 font-sans italic">
                  No processes in queue. Add processes manually or click "Randomize" / "Presets".
                </td>
              </tr>
            ) : (
              processes.map((proc) => {
                const color = getProcessColor(proc.pid, colorblindMode);
                return (
                  <tr key={proc.pid} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4">
                      <div className="flex items-center space-x-2">
                        <span className={`w-3 h-3 rounded-full ${color.badgeBg}`} />
                        <span className="font-bold text-slate-100">P{proc.pid}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min={0}
                        value={proc.arrival_time}
                        onChange={(e) => updateProcess(proc.pid, 'arrival_time', parseInt(e.target.value) || 0)}
                        className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min={1}
                        value={proc.burst_time}
                        onChange={(e) => updateProcess(proc.pid, 'burst_time', parseInt(e.target.value) || 1)}
                        className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min={1}
                        value={proc.priority}
                        onChange={(e) => updateProcess(proc.pid, 'priority', parseInt(e.target.value) || 1)}
                        className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => deleteProcess(proc.pid)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                        title="Delete Process"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Process Form */}
      <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-3 pt-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>New Process:</span>
        </div>

        <input
          type="number"
          min={0}
          placeholder="Arrival"
          value={newArrival}
          onChange={(e) => setNewArrival(parseInt(e.target.value) || 0)}
          className="w-24 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />

        <input
          type="number"
          min={1}
          placeholder="Burst"
          value={newBurst}
          onChange={(e) => setNewBurst(parseInt(e.target.value) || 1)}
          className="w-24 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />

        <input
          type="number"
          min={1}
          placeholder="Priority"
          value={newPriority}
          onChange={(e) => setNewPriority(parseInt(e.target.value) || 1)}
          className="w-24 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />

        <button
          type="submit"
          className="flex items-center space-x-1 px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Process</span>
        </button>
      </form>
    </div>
  );
};
