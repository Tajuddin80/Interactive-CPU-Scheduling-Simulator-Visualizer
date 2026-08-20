export type AlgorithmType = 
  | 'FCFS'
  | 'SJF'
  | 'RR';

export interface Process {
  pid: number;
  arrival_time: number;
  burst_time: number;
  remaining_time: number;
  priority: number;
  start_time: number;
  completion_time: number;
  turnaround_time: number;
  waiting_time: number;
  response_time: number;
  color?: string;
}

export type SlotType = 'process' | 'idle' | 'context_switch';

export interface TimelineSlot {
  time_unit: number;
  pid: number;              // -1 represents CPU Idle
  is_context_switch: number; // 1 represents Context Switch
}

export interface TimelineInterval {
  start: number;
  end: number;
  pid: number;
  type: SlotType;
  from_pid?: number;
  to_pid?: number;
}

export interface SimulationMetrics {
  avgWaitingTime: number;
  avgTurnaroundTime: number;
  avgResponseTime: number;
  cpuUtilization: number;
  throughput: number;
}

export interface SimulationResult {
  algorithm: string;
  timeQuantum: number;
  contextSwitchOverhead: number;
  metrics: SimulationMetrics;
  processes: Process[];
  timeline: TimelineInterval[];
  totalDuration: number;
}

export interface PresetWorkload {
  id: string;
  name: string;
  description: string;
  recommendedAlgo: AlgorithmType;
  timeQuantum?: number;
  overhead?: number;
  processes: Array<{
    pid: number;
    arrival_time: number;
    burst_time: number;
    priority: number;
  }>;
}

export interface AlgorithmComparisonResult {
  algoType: AlgorithmType;
  algoName: string;
  result: SimulationResult;
}
