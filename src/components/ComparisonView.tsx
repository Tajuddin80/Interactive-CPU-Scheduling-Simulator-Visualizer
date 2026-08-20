import React, { useMemo } from 'react';
import { AlgorithmComparisonResult } from '../types/scheduler';
import { Trophy, Award, BarChart2, Check } from 'lucide-react';

interface ComparisonViewProps {
  runComparison: () => AlgorithmComparisonResult[];
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ runComparison }) => {
  const results = useMemo(() => runComparison(), [runComparison]);

  if (results.length === 0) return null;

  // Find lowest average waiting time algorithm
  const bestWaitingAlgo = [...results].sort(
    (a, b) => a.result.metrics.avgWaitingTime - b.result.metrics.avgWaitingTime
  )[0];

  const maxWaiting = Math.max(...results.map((r) => r.result.metrics.avgWaitingTime), 1);
  const maxTurnaround = Math.max(...results.map((r) => r.result.metrics.avgTurnaroundTime), 1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-cyan-400" />
            <span>Algorithm Benchmark & Comparative Analysis</span>
          </h2>
          <p className="text-xs text-slate-400">
            Simultaneous execution of all 6 CPU algorithms on the exact current process queue.
          </p>
        </div>

        {/* Optimal Algorithm Trophy Badge */}
        {bestWaitingAlgo && (
          <div className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/20 border border-amber-500/40 text-amber-300 shadow-md">
            <Trophy className="w-5 h-5 text-amber-400 animate-bounce" />
            <div>
              <p className="text-[10px] uppercase font-semibold text-amber-400/80">
                Lowest Waiting Time Champion
              </p>
              <p className="text-xs font-bold text-slate-100">
                {bestWaitingAlgo.algoName} ({bestWaitingAlgo.result.metrics.avgWaitingTime} ms)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Comparative Bar Chart Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Avg Waiting Time Chart */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Average Waiting Time (Lower = Better)</span>
            <span className="text-indigo-400 font-mono">ms</span>
          </h3>
          <div className="space-y-2.5">
            {results.map((res) => {
              const val = res.result.metrics.avgWaitingTime;
              const widthPct = Math.max(6, (val / maxWaiting) * 100);
              const isBest = res.algoType === bestWaitingAlgo?.algoType;

              return (
                <div key={res.algoType} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className={`font-semibold ${isBest ? 'text-amber-300' : 'text-slate-300'}`}>
                      {res.algoName} {isBest && '🏆'}
                    </span>
                    <span className="text-slate-400 font-bold">{val} ms</span>
                  </div>
                  <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        isBest
                          ? 'bg-gradient-to-r from-amber-500 to-emerald-400'
                          : 'bg-gradient-to-r from-indigo-600 to-cyan-500'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Avg Turnaround Time Chart */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Average Turnaround Time (Lower = Better)</span>
            <span className="text-cyan-400 font-mono">ms</span>
          </h3>
          <div className="space-y-2.5">
            {results.map((res) => {
              const val = res.result.metrics.avgTurnaroundTime;
              const widthPct = Math.max(6, (val / maxTurnaround) * 100);

              return (
                <div key={res.algoType} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-semibold text-slate-300">{res.algoName}</span>
                    <span className="text-slate-400 font-bold">{val} ms</span>
                  </div>
                  <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-teal-400 transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Side-by-side Comparative Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="bg-slate-800/80 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <th className="py-3 px-4">Algorithm</th>
              <th className="py-3 px-4">Avg Waiting</th>
              <th className="py-3 px-4">Avg Turnaround</th>
              <th className="py-3 px-4">Avg Response</th>
              <th className="py-3 px-4">CPU Util (%)</th>
              <th className="py-3 px-4">Throughput</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {results.map((res) => {
              const isBest = res.algoType === bestWaitingAlgo?.algoType;
              return (
                <tr
                  key={res.algoType}
                  className={`hover:bg-slate-800/40 transition-colors ${
                    isBest ? 'bg-amber-500/5' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-bold">
                    <div className="flex items-center space-x-2">
                      <Award className={`w-4 h-4 ${isBest ? 'text-amber-400' : 'text-slate-500'}`} />
                      <span>{res.algoName}</span>
                    </div>
                  </td>
                  <td className={`py-3 px-4 font-bold ${isBest ? 'text-amber-300' : 'text-indigo-300'}`}>
                    {res.result.metrics.avgWaitingTime} ms
                  </td>
                  <td className="py-3 px-4 text-cyan-300">
                    {res.result.metrics.avgTurnaroundTime} ms
                  </td>
                  <td className="py-3 px-4 text-emerald-300">
                    {res.result.metrics.avgResponseTime} ms
                  </td>
                  <td className="py-3 px-4 text-amber-400">
                    {res.result.metrics.cpuUtilization}%
                  </td>
                  <td className="py-3 px-4 text-purple-300">
                    {res.result.metrics.throughput} /ms
                  </td>
                  <td className="py-3 px-4 text-center">
                    {isBest ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold text-[10px]">
                        <Check className="w-3 h-3 mr-0.5" /> Optimal
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
