import React from 'react';
import { SimulationResult, TimelineInterval } from '../types/scheduler';
import { getProcessColor } from '../utils/colors';
import { motion } from 'framer-motion';
import { Cpu, Zap, PauseCircle } from 'lucide-react';

interface GanttChartProps {
  simulationResult: SimulationResult;
  currentTime: number;
  scrubTo: (time: number) => void;
  colorblindMode: boolean;
}

export const GanttChart: React.FC<GanttChartProps> = ({
  simulationResult,
  currentTime,
  scrubTo,
  colorblindMode,
}) => {
  const { timeline, totalDuration } = simulationResult;

  if (totalDuration === 0 || timeline.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500">
        <Cpu className="w-10 h-10 mx-auto mb-2 opacity-40 animate-pulse text-cyan-400" />
        <p className="font-medium text-sm">Gantt Chart timeline will render here when processes are added.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <span>Execution Timeline (Gantt Chart)</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
              Total Duration: {totalDuration} ms
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Click anywhere on the timeline or tick markers to scrub playback to that time.
          </p>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded bg-indigo-500/80 border border-indigo-400" />
            <span className="text-slate-300">Process</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500/60 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:6px_6px]" />
            <span className="text-slate-300">Context Switch</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700" />
            <span className="text-slate-400">Idle</span>
          </div>
        </div>
      </div>

      {/* Main Gantt Timeline Container */}
      <div className="relative pt-2 pb-6 overflow-x-auto select-none">
        {/* Timeline Bar */}
        <div
          className="relative min-w-[600px] h-16 bg-slate-950 border border-slate-800 rounded-xl flex overflow-hidden cursor-pointer shadow-inner"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const fraction = clickX / rect.width;
            const targetTime = Math.round(fraction * totalDuration);
            scrubTo(targetTime);
          }}
        >
          {timeline.map((item: TimelineInterval, idx: number) => {
            const duration = item.end - item.start;
            const widthPct = (duration / totalDuration) * 100;
            const isCurrentActive = currentTime >= item.start && currentTime < item.end;

            if (item.type === 'context_switch') {
              return (
                <div
                  key={idx}
                  style={{ width: `${widthPct}%` }}
                  className="relative group h-full border-r border-amber-500/40 bg-amber-500/20 bg-[linear-gradient(45deg,transparent_25%,rgba(245,158,11,0.3)_25%,rgba(245,158,11,0.3)_50%,transparent_50%,transparent_75%,rgba(245,158,11,0.3)_75%)] [background-size:12px_12px] flex items-center justify-center transition-all"
                  title={`Context Switch Overhead (${item.start}ms - ${item.end}ms)`}
                >
                  <Zap className="w-4 h-4 text-amber-400 animate-pulse opacity-80" />

                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block z-30 px-3 py-1.5 bg-slate-950 border border-amber-500/50 rounded-lg text-xs font-mono text-amber-300 shadow-xl whitespace-nowrap">
                    <p className="font-bold">Context Switch Overhead</p>
                    <p>
                      Time: {item.start}ms → {item.end}ms ({duration}ms)
                    </p>
                  </div>
                </div>
              );
            }

            if (item.type === 'idle') {
              return (
                <div
                  key={idx}
                  style={{ width: `${widthPct}%` }}
                  className="relative group h-full border-r border-slate-800 bg-slate-900/60 bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:8px_8px] flex items-center justify-center text-slate-500 text-xs font-mono"
                  title={`CPU Idle (${item.start}ms - ${item.end}ms)`}
                >
                  <span className="opacity-60 font-semibold text-[11px]">IDLE</span>

                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block z-30 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-400 shadow-xl whitespace-nowrap">
                    <p className="font-bold text-slate-300">CPU Idle State</p>
                    <p>
                      Time: {item.start}ms → {item.end}ms ({duration}ms)
                    </p>
                  </div>
                </div>
              );
            }

            const color = getProcessColor(item.pid, colorblindMode);
            return (
              <motion.div
                key={idx}
                style={{ width: `${widthPct}%` }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className={`relative group h-full border-r ${color.border} ${color.bg} flex flex-col items-center justify-center transition-all ${
                  isCurrentActive ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 z-20' : ''
                }`}
              >
                <div className="flex items-center space-x-1 font-mono font-bold text-sm text-slate-100 drop-shadow">
                  <span>P{item.pid}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-300/80">
                  {duration}ms
                </span>

                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 hidden group-hover:block z-30 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-200 shadow-2xl whitespace-nowrap space-y-1">
                  <div className="flex items-center space-x-2 border-b border-slate-800 pb-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${color.badgeBg}`} />
                    <span className="font-bold text-slate-100">Process P{item.pid}</span>
                  </div>
                  <p className="text-slate-300">
                    Execution Window: <span className="font-bold text-cyan-400">{item.start}ms</span> →{' '}
                    <span className="font-bold text-cyan-400">{item.end}ms</span>
                  </p>
                  <p className="text-slate-400">Duration: {duration} time units</p>
                </div>
              </motion.div>
            );
          })}

          {/* Current Time Playback Scrubber Line */}
          {totalDuration > 0 && (
            <motion.div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_#ffffff] z-30 pointer-events-none"
              style={{ left: `${(currentTime / totalDuration) * 100}%` }}
              animate={{ left: `${(currentTime / totalDuration) * 100}%` }}
              transition={{ duration: 0.1, ease: 'linear' }}
            >
              <div className="absolute -top-2 -left-1.5 w-3 h-3 bg-cyan-400 rotate-45 rounded-sm shadow-md" />
            </motion.div>
          )}
        </div>

        {/* Time Tick Ruler */}
        <div className="relative min-w-[600px] flex justify-between mt-2 font-mono text-[11px] text-slate-400 select-none">
          {Array.from({ length: totalDuration + 1 }).map((_, timeTick) => {
            // Show all ticks if totalDuration <= 30, else show every N ticks
            const step = totalDuration > 40 ? 5 : totalDuration > 20 ? 2 : 1;
            if (timeTick % step !== 0 && timeTick !== totalDuration) return null;

            const leftPct = (timeTick / totalDuration) * 100;
            const isCurrent = timeTick === currentTime;

            return (
              <div
                key={timeTick}
                onClick={() => scrubTo(timeTick)}
                style={{ left: `${leftPct}%` }}
                className={`absolute -translate-x-1/2 cursor-pointer hover:text-cyan-300 transition-colors flex flex-col items-center ${
                  isCurrent ? 'text-cyan-400 font-bold scale-110' : ''
                }`}
              >
                <div className={`w-0.5 h-1.5 ${isCurrent ? 'bg-cyan-400' : 'bg-slate-700'} mb-0.5`} />
                <span>{timeTick}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
