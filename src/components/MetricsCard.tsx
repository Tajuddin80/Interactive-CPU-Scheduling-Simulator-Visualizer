import React from 'react';
import { SimulationResult } from '../types/scheduler';
import { getProcessColor } from '../utils/colors';
import {
  Clock,
  Activity,
  Cpu,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

interface MetricsCardProps {
  simulationResult: SimulationResult;
  colorblindMode: boolean;
}

export const MetricsCard: React.FC<MetricsCardProps> = ({
  simulationResult,
  colorblindMode,
}) => {
  const { metrics, processes } = simulationResult;

  const cardItems = [
    {
      title: 'Avg Waiting Time',
      value: `${metrics.avgWaitingTime} ms`,
      subText: 'Time spent waiting in ready queue',
      icon: Clock,
      color: 'text-indigo-400',
      bg: 'bg-indigo-950/40 border-indigo-800/40',
    },
    {
      title: 'Avg Turnaround Time',
      value: `${metrics.avgTurnaroundTime} ms`,
      subText: 'Total submission to completion',
      icon: Activity,
      color: 'text-cyan-400',
      bg: 'bg-cyan-950/40 border-cyan-800/40',
    },
    {
      title: 'Avg Response Time',
      value: `${metrics.avgResponseTime} ms`,
      subText: 'Time to first execution tick',
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/40 border-emerald-800/40',
    },
    {
      title: 'CPU Utilization',
      value: `${metrics.cpuUtilization}%`,
      subText: 'Percentage of busy CPU runtime',
      icon: Cpu,
      color: 'text-amber-400',
      bg: 'bg-amber-950/40 border-amber-800/40',
    },
    {
      title: 'Throughput',
      value: `${metrics.throughput} /ms`,
      subText: 'Processes completed per unit time',
      icon: BarChart3,
      color: 'text-purple-400',
      bg: 'bg-purple-950/40 border-purple-800/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 5 Summary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {cardItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className={`bg-slate-900 border ${item.bg} rounded-2xl p-4 shadow-xl flex flex-col justify-between transition-transform hover:-translate-y-0.5`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {item.title}
                </span>
                <Icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div>
                <p className={`text-xl sm:text-2xl font-mono font-bold ${item.color}`}>
                  {item.value}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 leading-tight">{item.subText}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Process Detailed Calculations Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-3">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <span>Process Execution Performance Breakdown</span>
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-800/80 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <th className="py-2.5 px-3">PID</th>
                <th className="py-2.5 px-3">Arrival</th>
                <th className="py-2.5 px-3">Burst</th>
                <th className="py-2.5 px-3">Priority</th>
                <th className="py-2.5 px-3">Start Time</th>
                <th className="py-2.5 px-3">Completion</th>
                <th className="py-2.5 px-3">Turnaround (T<sub>c</sub> - T<sub>a</sub>)</th>
                <th className="py-2.5 px-3">Waiting (T<sub>tat</sub> - T<sub>b</sub>)</th>
                <th className="py-2.5 px-3">Response (T<sub>s</sub> - T<sub>a</sub>)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {processes.map((proc) => {
                const color = getProcessColor(proc.pid, colorblindMode);
                return (
                  <tr key={proc.pid} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2 px-3 font-bold text-slate-100">
                      <div className="flex items-center space-x-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${color.badgeBg}`} />
                        <span>P{proc.pid}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3">{proc.arrival_time} ms</td>
                    <td className="py-2 px-3">{proc.burst_time} ms</td>
                    <td className="py-2 px-3">{proc.priority}</td>
                    <td className="py-2 px-3 text-cyan-400">{proc.start_time} ms</td>
                    <td className="py-2 px-3 text-emerald-400">{proc.completion_time} ms</td>
                    <td className="py-2 px-3 font-bold text-slate-100">{proc.turnaround_time} ms</td>
                    <td className="py-2 px-3 font-bold text-indigo-300">{proc.waiting_time} ms</td>
                    <td className="py-2 px-3 font-bold text-emerald-300">{proc.response_time} ms</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
