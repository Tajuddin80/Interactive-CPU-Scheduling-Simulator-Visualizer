import React, { useState } from 'react';
import { X, Copy, Check, FileCode, Terminal } from 'lucide-react';

interface CSourceViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

const C_FILES: Record<string, { label: string; lang: string; code: string }> = {
  'scheduler.h': {
    label: 'engine/include/scheduler.h',
    lang: 'c',
    code: `typedef struct {
    int pid;
    int arrival_time;
    int burst_time;
    int remaining_time;
    int priority;
    int start_time;
    int completion_time;
    int turnaround_time;
    int waiting_time;
    int response_time;
} Process;

typedef struct {
    int time_unit;
    int pid;              // -1 represents CPU Idle
    int is_context_switch; // 1 represents Context Switch
} TimelineSlot;

typedef struct {
    Process* processes;
    int process_count;
    TimelineSlot* timeline;
    int timeline_length;
    double avg_waiting_time;
    double avg_turnaround_time;
    double avg_response_time;
    double cpu_utilization;
    double throughput;
} SimulationResult;`,
  },
  'algorithms.c': {
    label: 'engine/src/algorithms.c',
    lang: 'c',
    code: `// FCFS Algorithm Core Engine
SimulationResult* run_fcfs(const Process* input_processes, int count, int cs_overhead) {
    SimulationResult* res = create_simulation_result(count);
    // Queue processes by arrival time & PID tie-breaker
    // Track execution ticks, start/completion times, turnaround & waiting metrics
    ...
}

// Round Robin with Quantum & Overhead
SimulationResult* run_rr(const Process* input_processes, int count, int time_quantum, int cs_overhead) {
    // FIFO Queue implementation
    // Enqueue arrived processes at each tick
    // Handle context switch overhead cycles
    ...
}

// WebAssembly exported entrypoint
const char* run_simulation_wasm(const char* json_input_str) {
    cJSON* root = cJSON_Parse(json_input_str);
    // Execute C algorithm & serialize SimulationResult to JSON
    return wasm_output_buf;
}`,
  },
  'Makefile': {
    label: 'Makefile',
    lang: 'makefile',
    code: `CC = gcc
CFLAGS = -Wall -Wextra -O3 -Iengine/include -std=c99
EMCC = emcc
EMCFLAGS = -O3 -Iengine/include -std=c99 \\
           -s EXPORTED_FUNCTIONS="['_run_simulation_wasm','_malloc','_free']" \\
           -s EXPORTED_RUNTIME_METHODS="['ccall','cwrap']"

all: bin/scheduler

bin/scheduler: engine/src/*.c
\t$(CC) $(CFLAGS) engine/src/main.c engine/src/algorithms.c engine/src/cJSON.c -o bin/scheduler -lm

wasm:
\t$(EMCC) $(EMCFLAGS) engine/src/algorithms.c engine/src/cJSON.c -o public/wasm/scheduler.js`,
  },
};

export const CSourceViewer: React.FC<CSourceViewerProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<string>('scheduler.h');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentFile = C_FILES[activeTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">Pure C Engine Code Architecture</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center space-x-2 px-6 py-2 bg-slate-950 border-b border-slate-800">
          {Object.keys(C_FILES).map((key) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                activeTab === key
                  ? 'bg-slate-800 text-cyan-300 border border-slate-700 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{key}</span>
            </button>
          ))}

          <div className="ml-auto">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-y-auto font-mono text-xs text-slate-200 bg-slate-950 flex-1">
          <pre className="whitespace-pre-wrap leading-relaxed">{currentFile.code}</pre>
        </div>
      </div>
    </div>
  );
};
