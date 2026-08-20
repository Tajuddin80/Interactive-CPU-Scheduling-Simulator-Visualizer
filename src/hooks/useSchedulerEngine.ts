import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AlgorithmType,
  Process,
  SimulationResult,
  AlgorithmComparisonResult,
} from '../types/scheduler';
import { runSimulationFallback } from '../engine/fallbackEngine';
import { PRESET_WORKLOADS } from '../utils/presets';

declare global {
  interface Window {
    SchedulerModule?: any;
  }
}

export function useSchedulerEngine() {
  // Initial processes setup
  const defaultPreset = PRESET_WORKLOADS[0];
  const [processes, setProcesses] = useState<Process[]>(
    defaultPreset.processes.map((p) => ({
      ...p,
      remaining_time: p.burst_time,
      start_time: -1,
      completion_time: 0,
      turnaround_time: 0,
      waiting_time: 0,
      response_time: 0,
    }))
  );

  const [algorithm, setAlgorithm] = useState<AlgorithmType>('FCFS');
  const [timeQuantum, setTimeQuantum] = useState<number>(2);
  const [csOverhead, setCsOverhead] = useState<number>(0);
  const [isWasmActive, setIsWasmActive] = useState<boolean>(false);
  const [wasmModule, setWasmModule] = useState<any>(null);

  // Playback state
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const playbackTimerRef = useRef<any>(null);

  // Computed simulation result
  const [simulationResult, setSimulationResult] = useState<SimulationResult>(() =>
    runSimulationFallback('FCFS', processes, 2, 0)
  );

  // Try loading WASM module if available in public/wasm/scheduler.js
  useEffect(() => {
    if (typeof window !== 'undefined' && window.SchedulerModule) {
      window.SchedulerModule().then((mod: any) => {
        setWasmModule(mod);
        setIsWasmActive(true);
      }).catch(() => {
        setIsWasmActive(false);
      });
    }
  }, []);

  // Run simulation engine whenever processes, algorithm, timeQuantum, or csOverhead changes
  const runSimulation = useCallback(() => {
    if (processes.length === 0) {
      setSimulationResult({
        algorithm,
        timeQuantum,
        contextSwitchOverhead: csOverhead,
        metrics: { avgWaitingTime: 0, avgTurnaroundTime: 0, avgResponseTime: 0, cpuUtilization: 0, throughput: 0 },
        processes: [],
        timeline: [],
        totalDuration: 0,
      });
      return;
    }

    if (wasmModule && wasmModule.ccall) {
      try {
        const payload = JSON.stringify({
          algorithm,
          timeQuantum,
          contextSwitchOverhead: csOverhead,
          processes: processes.map((p) => ({
            pid: p.pid,
            arrival: p.arrival_time,
            burst: p.burst_time,
            priority: p.priority,
          })),
        });

        const rawJsonStr = wasmModule.ccall('run_simulation_wasm', 'string', ['string'], [payload]);
        const parsed = JSON.parse(rawJsonStr);

        if (!parsed.error && parsed.timeline) {
          const totalDur = parsed.timeline.length > 0 ? parsed.timeline[parsed.timeline.length - 1].end : 0;
          setSimulationResult({
            ...parsed,
            totalDuration: totalDur,
          });
          setIsWasmActive(true);
          return;
        }
      } catch (err) {
        console.warn('WASM execution fallback to TS engine:', err);
      }
    }

    // Fallback TS engine execution
    const fallbackRes = runSimulationFallback(algorithm, processes, timeQuantum, csOverhead);
    setSimulationResult(fallbackRes);
  }, [processes, algorithm, timeQuantum, csOverhead, wasmModule]);

  useEffect(() => {
    runSimulation();
    setCurrentTime(0);
    setIsPlaying(false);
  }, [runSimulation]);

  // Playback timer handling
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(100, 1000 / playbackSpeed);
      playbackTimerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= simulationResult.totalDuration) {
            setIsPlaying(false);
            return simulationResult.totalDuration;
          }
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
    }

    return () => {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, simulationResult.totalDuration]);

  // Playback Controls
  const togglePlay = () => {
    if (currentTime >= simulationResult.totalDuration) {
      setCurrentTime(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const stepForward = () => {
    setIsPlaying(false);
    setCurrentTime((prev) => Math.min(simulationResult.totalDuration, prev + 1));
  };

  const stepBackward = () => {
    setIsPlaying(false);
    setCurrentTime((prev) => Math.max(0, prev - 1));
  };

  const resetPlayback = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const scrubTo = (time: number) => {
    setIsPlaying(false);
    setCurrentTime(Math.max(0, Math.min(simulationResult.totalDuration, time)));
  };

  // Process actions
  const addProcess = (proc: { arrival_time: number; burst_time: number; priority: number }) => {
    const nextPid = processes.length > 0 ? Math.max(...processes.map((p) => p.pid)) + 1 : 1;
    setProcesses((prev) => [
      ...prev,
      {
        pid: nextPid,
        arrival_time: Math.max(0, proc.arrival_time),
        burst_time: Math.max(1, proc.burst_time),
        priority: Math.max(1, proc.priority),
        remaining_time: Math.max(1, proc.burst_time),
        start_time: -1,
        completion_time: 0,
        turnaround_time: 0,
        waiting_time: 0,
        response_time: 0,
      },
    ]);
  };

  const updateProcess = (pid: number, field: keyof Process, value: number) => {
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.pid === pid) {
          const updated = { ...p, [field]: Math.max(0, value) };
          if (field === 'burst_time') {
            updated.burst_time = Math.max(1, value);
            updated.remaining_time = updated.burst_time;
          }
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProcess = (pid: number) => {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid));
  };

  const randomizeProcesses = () => {
    const count = Math.floor(Math.random() * 4) + 4; // 4 to 7 processes
    const newProcs: Process[] = [];
    for (let i = 1; i <= count; i++) {
      const arr = Math.floor(Math.random() * 6);
      const burst = Math.floor(Math.random() * 8) + 1;
      const prio = Math.floor(Math.random() * 5) + 1;
      newProcs.push({
        pid: i,
        arrival_time: arr,
        burst_time: burst,
        remaining_time: burst,
        priority: prio,
        start_time: -1,
        completion_time: 0,
        turnaround_time: 0,
        waiting_time: 0,
        response_time: 0,
      });
    }
    setProcesses(newProcs);
  };

  const loadPreset = (presetId: string) => {
    const preset = PRESET_WORKLOADS.find((w) => w.id === presetId);
    if (!preset) return;

    setProcesses(
      preset.processes.map((p) => ({
        ...p,
        remaining_time: p.burst_time,
        start_time: -1,
        completion_time: 0,
        turnaround_time: 0,
        waiting_time: 0,
        response_time: 0,
      }))
    );
    setAlgorithm(preset.recommendedAlgo);
    if (preset.timeQuantum !== undefined) setTimeQuantum(preset.timeQuantum);
    if (preset.overhead !== undefined) setCsOverhead(preset.overhead);
  };

  const clearAllProcesses = () => {
    setProcesses([]);
  };

  // Compare All Algorithms mode runner
  const runComparison = useCallback((): AlgorithmComparisonResult[] => {
    const algos: { type: AlgorithmType; name: string }[] = [
      { type: 'FCFS', name: 'First-Come First-Served' },
      { type: 'SJF', name: 'Shortest Job First' },
      { type: 'RR', name: `Round Robin (Q=${timeQuantum})` },
    ];

    return algos.map((item) => {
      let result: SimulationResult;
      if (wasmModule && wasmModule.ccall) {
        try {
          const payload = JSON.stringify({
            algorithm: item.type,
            timeQuantum,
            contextSwitchOverhead: csOverhead,
            processes: processes.map((p) => ({
              pid: p.pid,
              arrival: p.arrival_time,
              burst: p.burst_time,
              priority: p.priority,
            })),
          });
          const rawStr = wasmModule.ccall('run_simulation_wasm', 'string', ['string'], [payload]);
          const parsed = JSON.parse(rawStr);
          result = {
            ...parsed,
            totalDuration: parsed.timeline.length > 0 ? parsed.timeline[parsed.timeline.length - 1].end : 0,
          };
        } catch {
          result = runSimulationFallback(item.type, processes, timeQuantum, csOverhead);
        }
      } else {
        result = runSimulationFallback(item.type, processes, timeQuantum, csOverhead);
      }

      return {
        algoType: item.type,
        algoName: item.name,
        result,
      };
    });
  }, [processes, timeQuantum, csOverhead, wasmModule]);

  return {
    processes,
    setProcesses,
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
    simulationResult,
    isWasmActive,
    // Playback state
    currentTime,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    togglePlay,
    stepForward,
    stepBackward,
    resetPlayback,
    scrubTo,
    // Comparison
    runComparison,
  };
}
