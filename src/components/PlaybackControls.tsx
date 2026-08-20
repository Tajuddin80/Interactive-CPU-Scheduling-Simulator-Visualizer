import React from 'react';
import { Process, SimulationResult } from '../types/scheduler';
import { getProcessColor } from '../utils/colors';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Gauge,
  Cpu,
  CheckCircle2,
  Clock,
  Zap,
} from 'lucide-react';

interface PlaybackControlsProps {
  simulationResult: SimulationResult;
  currentTime: number;
  isPlaying: boolean;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  resetPlayback: () => void;
  colorblindMode: boolean;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  simulationResult,
  currentTime,
  isPlaying,
  playbackSpeed,
  setPlaybackSpeed,
  togglePlay,
  stepForward,
  stepBackward,
  resetPlayback,
  colorblindMode,
}) => {
  const { timeline, totalDuration, processes } = simulationResult;

  // Determine active CPU state at `currentTime`
  const activeInterval = timeline.find((item) => currentTime >= item.start && currentTime < item.end);

  // Compute live ready queue at `currentTime`
  // Process is ready if arrival_time <= currentTime AND completion_time > currentTime AND (not currently executing if non-RR/SRTF or in ready queue)
  const completedPids = new Set(
    processes.filter((p) => p.completion_time > 0 && p.completion_time <= currentTime).map((p) => p.pid)
  );

  const readyProcesses = processes.filter(
    (p) =>
      p.arrival_time <= currentTime &&
      !completedPids.has(p.pid) &&
      (activeInterval?.type !== 'process' || activeInterval.pid !== p.pid)
  );

  const completedProcessesList = processes.filter((p) => completedPids.has(p.pid));

  return (
    <div className="space-y-4">
      {/* Playback Control Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Play/Pause/Step Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={resetPlayback}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all active:scale-95"
            title="Reset Playback (t = 0)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={stepBackward}
            disabled={currentTime <= 0}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 border border-slate-700 transition-all active:scale-95"
            title="Step Backward (-1 time unit)"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            onClick={stepForward}
            disabled={currentTime >= totalDuration}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 border border-slate-700 transition-all active:scale-95"
            title="Step Forward (+1 time unit)"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Playback Clock Indicator */}
        <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 font-mono">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span className="text-xs text-slate-400 uppercase tracking-wider">Current Time:</span>
          <span className="text-lg font-bold text-slate-100">
            {currentTime} <span className="text-xs text-slate-400 font-normal">/ {totalDuration} ms</span>
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center space-x-2">
          <Gauge className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Speed:</span>
          <div className="flex items-center bg-slate-950 border border-slate-800 p-1 rounded-xl">
            {[0.25, 0.5, 1, 2, 4].map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                  playbackSpeed === speed
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live CPU Inspection Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. CPU Active State */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>CPU Execution State</span>
            </span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
            </span>
          </div>

          <div className="pt-2">
            {!activeInterval ? (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 text-sm font-mono italic">
                Simulation idle or ended
              </div>
            ) : activeInterval.type === 'context_switch' ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-mono flex items-center space-x-2">
                <Zap className="w-5 h-5 text-amber-400 animate-bounce" />
                <div>
                  <p className="font-bold">Context Switch Active</p>
                  <p className="text-xs text-amber-400/80">Saving registers & swapping PCBs...</p>
                </div>
              </div>
            ) : activeInterval.type === 'idle' ? (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 text-sm font-mono flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                <span>CPU Idle (No processes ready)</span>
              </div>
            ) : (
              (() => {
                const color = getProcessColor(activeInterval.pid, colorblindMode);
                const proc = processes.find((p) => p.pid === activeInterval.pid);
                return (
                  <div className={`p-3 rounded-xl border ${color.border} ${color.bg} text-slate-100 font-mono space-y-1`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`w-3 h-3 rounded-full ${color.badgeBg}`} />
                        <span className="font-bold text-base">Process P{activeInterval.pid}</span>
                      </div>
                      <span className="text-xs text-slate-300 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-700">
                        Prio: {proc?.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Total Burst: {proc?.burst_time}ms | Executing...
                    </p>
                  </div>
                );
              })()
            )}
          </div>
        </div>

        {/* 2. Ready Queue */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Ready Queue (Waiting)</span>
            </span>
            <span className="text-xs font-mono text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-800">
              {readyProcesses.length}
            </span>
          </div>

          <div className="pt-2 flex flex-wrap gap-2 min-h-[58px] items-center">
            {readyProcesses.length === 0 ? (
              <span className="text-xs text-slate-500 font-mono italic">Ready queue is empty</span>
            ) : (
              readyProcesses.map((proc) => {
                const color = getProcessColor(proc.pid, colorblindMode);
                return (
                  <div
                    key={proc.pid}
                    className={`px-3 py-1.5 rounded-xl border ${color.border} ${color.bg} flex items-center space-x-1.5 font-mono text-xs text-slate-200 shadow-sm`}
                  >
                    <span className={`w-2 h-2 rounded-full ${color.badgeBg}`} />
                    <span className="font-bold">P{proc.pid}</span>
                    <span className="text-[10px] text-slate-400">arr:{proc.arrival_time}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 3. Completed Processes */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Completed Processes</span>
            </span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
              {completedProcessesList.length} / {processes.length}
            </span>
          </div>

          <div className="pt-2 flex flex-wrap gap-2 min-h-[58px] items-center">
            {completedProcessesList.length === 0 ? (
              <span className="text-xs text-slate-500 font-mono italic">No completed processes yet</span>
            ) : (
              completedProcessesList.map((proc) => {
                const color = getProcessColor(proc.pid, colorblindMode);
                return (
                  <div
                    key={proc.pid}
                    className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 flex items-center space-x-1.5 font-mono text-xs text-slate-300"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-bold">P{proc.pid}</span>
                    <span className="text-[10px] text-emerald-400">@{proc.completion_time}ms</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
