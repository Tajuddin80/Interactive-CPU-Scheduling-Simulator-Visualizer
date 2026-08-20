import { PresetWorkload } from '../types/scheduler';

export const PRESET_WORKLOADS: PresetWorkload[] = [
  {
    id: 'convoy-effect',
    name: 'Convoy Effect Demo',
    description: 'A long process (P1 burst 24) arrives first, blocking short processes (P2, P3 burst 3) in non-preemptive algorithms like FCFS.',
    recommendedAlgo: 'FCFS',
    timeQuantum: 2,
    overhead: 0,
    processes: [
      { pid: 1, arrival_time: 0, burst_time: 24, priority: 3 },
      { pid: 2, arrival_time: 0, burst_time: 3, priority: 1 },
      { pid: 3, arrival_time: 0, burst_time: 3, priority: 2 },
    ],
  },
  {
    id: 'heavy-preemption',
    name: 'Heavy Preemption Demo',
    description: 'Arriving short jobs frequently interrupt execution, illustrating responsiveness gains at the cost of context switch overhead.',
    recommendedAlgo: 'SJF',
    timeQuantum: 2,
    overhead: 1,
    processes: [
      { pid: 1, arrival_time: 0, burst_time: 10, priority: 3 },
      { pid: 2, arrival_time: 1, burst_time: 2, priority: 1 },
      { pid: 3, arrival_time: 3, burst_time: 1, priority: 2 },
      { pid: 4, arrival_time: 5, burst_time: 3, priority: 1 },
      { pid: 5, arrival_time: 7, burst_time: 2, priority: 4 },
    ],
  },
  {
    id: 'starvation-demo',
    name: 'SJF vs RR Benchmark',
    description: 'A mix of short and long tasks comparing Shortest Job First non-preemptive execution against Round Robin time-slicing.',
    recommendedAlgo: 'SJF',
    timeQuantum: 2,
    overhead: 0,
    processes: [
      { pid: 1, arrival_time: 0, burst_time: 12, priority: 10 }, // Low priority
      { pid: 2, arrival_time: 0, burst_time: 4, priority: 2 },
      { pid: 3, arrival_time: 2, burst_time: 3, priority: 1 },
      { pid: 4, arrival_time: 4, burst_time: 4, priority: 2 },
      { pid: 5, arrival_time: 7, burst_time: 3, priority: 1 },
    ],
  },
  {
    id: 'balanced-workload',
    name: 'Balanced Workload',
    description: 'A standard realistic mix of interactive CPU-bound and I/O-bound processes for comparative benchmarking.',
    recommendedAlgo: 'RR',
    timeQuantum: 3,
    overhead: 1,
    processes: [
      { pid: 1, arrival_time: 0, burst_time: 6, priority: 3 },
      { pid: 2, arrival_time: 1, burst_time: 4, priority: 1 },
      { pid: 3, arrival_time: 2, burst_time: 8, priority: 4 },
      { pid: 4, arrival_time: 3, burst_time: 3, priority: 2 },
      { pid: 5, arrival_time: 5, burst_time: 5, priority: 3 },
    ],
  },
];
