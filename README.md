# CPU Scheduler Pro ⚡
### Interactive CPU Scheduling Simulator & Visualizer

A production-grade, full-stack Academic OS Lab CPU Scheduling Simulator and Visualizer. Built with a high-performance **Pure C (C99 standard)** core calculation engine, compiled to both native binaries and **WebAssembly (WASM)**, paired with a modern **React (TypeScript), Vite, and Tailwind CSS** real-time interactive dashboard.

---

## 🌟 Features & Highlights

- **Pure C99 Backend Engine (`engine/`):**
  - Zero-dependency implementation of standard operating system CPU scheduling algorithms.
  - Native binary target + Emscripten WebAssembly (WASM) build target.
  - Serializes full execution timelines, metrics, and state transitions into standard JSON output.
- **3 Core CPU Scheduling Algorithms:**
  1. **FCFS (First-Come, First-Served)** — Non-preemptive, arrival queue.
  2. **SJF (Shortest Job First)** — Non-preemptive shortest burst scheduling.
  3. **Round Robin (RR)** — Preemptive with configurable Time Quantum.
- **Configurable Context Switching Overhead:**
  - Simulates 0ms to 5ms PCB save/restore latency between process swaps.
- **Interactive Gantt Chart Visualizer (`src/components/GanttChart.tsx`):**
  - Color-coded process blocks, striped context-switch blocks, and slate CPU idle indicators.
  - Time scrubber line with smooth step-by-step playback controls (Play, Pause, Step Forward/Back, 0.25x-4x Speed).
  - Hover tooltips detailing exact start/end windows and remaining burst times.
- **Live CPU State Inspector:**
  - Real-time display of currently executing CPU process, ready queue processes, and completed processes at any tick.
- **"Compare All Algorithms" Benchmark Mode:**
  - Runs all 3 core algorithms simultaneously on identical workloads.
  - Side-by-side comparative bar charts and efficiency winner badges (Lowest Waiting Time Champion).
- **Preset Workloads & Import/Export:**
  - Built-in academic presets: *Convoy Effect Demo*, *Heavy Preemption Demo*, *Starvation Demo*, *Balanced Workload*.
  - JSON & CSV process queue import/export.
- **Accessibility & UX:**
  - Dark/Light mode, Colorblind-safe palette toggles, keyboard accessibility, and embedded C source viewer modal.

---

## 🏗️ System Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        React + TypeScript UI                           │
│  (Process Configuration Table, Animated Gantt Chart, Benchmark View)   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ JSON Payload Input
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    Execution Bridge (WASM / TS Fallback)               │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ C Function Call
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    Pure C Engine (C99 Standard Core)                   │
│   scheduler.h | algorithms.h | algorithms.c | cJSON.c | main.c          │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ JSON Serialized Output
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│      SimulationResult (Metrics, Contiguous Timeline, Process Stats)    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Directory Structure

```text
cpu-scheduler-pro/
├── Makefile                      # Compiles native C binary & Emscripten WASM target
├── engine/                       # Pure C99 Backend Engine
│   ├── include/
│   │   ├── scheduler.h           # Core structs: Process, TimelineSlot, SimulationResult
│   │   ├── algorithms.h          # Algorithm function prototypes
│   │   └── cJSON.h               # Lightweight C JSON parser & printer
│   └── src/
│       ├── main.c                # CLI runner & argument parser
│       ├── algorithms.c          # FCFS, SJF, SRTF, RR, Priority C implementations
│       └── cJSON.c               # cJSON implementation
├── src/                          # React + TypeScript Frontend
│   ├── components/
│   │   ├── ProcessTable.tsx      # Process queue editor & presets selector
│   │   ├── GanttChart.tsx        # Interactive horizontal timeline & tick ruler
│   │   ├── PlaybackControls.tsx  # Play/Pause, speed slider & live CPU inspector
│   │   ├── MetricsCard.tsx       # Summary metrics cards & process breakdown table
│   │   ├── ComparisonView.tsx    # "Compare All" benchmark mode with charts
│   │   ├── CSourceViewer.tsx     # In-app C source code inspector modal
│   │   └── Navbar.tsx            # Header bar with engine status & accessibility
│   ├── engine/
│   │   └── fallbackEngine.ts     # TypeScript fallback engine matching C logic 1:1
│   ├── hooks/
│   │   └── useSchedulerEngine.ts # State management & WASM integration hook
│   ├── types/
│   │   └── scheduler.ts          # TypeScript type definitions
│   ├── utils/
│   │   ├── colors.ts             # Vibrant & colorblind-safe color palettes
│   │   └── presets.ts            # Pre-configured OS scheduling test workloads
│   ├── App.tsx                   # Main App layout & tab router
│   ├── main.tsx                  # React DOM entrypoint
│    font index.css                # Tailwind CSS & custom styling
├── public/                       # Favicon & compiled WASM binaries
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Run Web Application (React + Vite)

```bash
# Install dependencies
npm install

# Start Vite local dev server
npm run dev
```
Open your browser at `http://localhost:3000`.

---

### 2. Build & Run Native C Engine

#### A. Native C Binary (GCC / Clang)

```bash
# Build native binary into bin/scheduler
make

# Run built-in demo workload
make demo

# Pass custom JSON payload directly to C binary
./bin/scheduler --json '{"algorithm":"RR","timeQuantum":2,"contextSwitchOverhead":1,"processes":[{"pid":1,"arrival":0,"burst":5,"priority":2},{"pid":2,"arrival":1,"burst":3,"priority":1}]}'
```

#### B. Compile WebAssembly (Emscripten)

If Emscripten (`emcc`) is installed on your system:

```bash
make wasm
```

This generates `public/wasm/scheduler.js` and `public/wasm/scheduler.wasm` which will be loaded directly by the browser interface.

---

## 📊 Core C Engine Specifications

### Data Structures (`engine/include/scheduler.h`)

```c
typedef struct {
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
} SimulationResult;
```

---

## 🧪 Preset Academic OS Scenarios

1. **Convoy Effect Demo:** Long process P1 (Burst 24, Arrival 0) arrives first, blocking short processes (P2, P3 burst 3) in FCFS. Demonstrates FCFS flaw vs SJF/RR.
2. **Heavy Preemption Demo:** Short processes arrive frequently, illustrating responsiveness gains at the cost of context switch overhead.
3. **Starvation Demo:** Continuous arrival of high-priority processes starves low-priority P1 indefinitely in Priority Preemptive scheduling.
4. **Balanced Workload:** Realistic mix of interactive CPU-bound and I/O-bound processes for standard comparative benchmarking.

---

## 📄 License & OS Compliance

Built for academic Operating Systems Lab compliance and interactive computer architecture presentation.
