import { AlgorithmType, Process, SimulationResult, TimelineInterval } from '../types/scheduler';

export function runSimulationFallback(
  algo: AlgorithmType,
  inputProcesses: Process[],
  timeQuantum: number = 2,
  csOverhead: number = 0
): SimulationResult {
  const count = inputProcesses.length;
  if (count === 0) {
    return {
      algorithm: algo,
      timeQuantum,
      contextSwitchOverhead: csOverhead,
      metrics: { avgWaitingTime: 0, avgTurnaroundTime: 0, avgResponseTime: 0, cpuUtilization: 0, throughput: 0 },
      processes: [],
      timeline: [],
      totalDuration: 0,
    };
  }

  // Deep clone processes
  const processes: Process[] = inputProcesses.map((p) => ({
    ...p,
    remaining_time: p.burst_time,
    start_time: -1,
    completion_time: 0,
    turnaround_time: 0,
    waiting_time: 0,
    response_time: 0,
  }));

  interface RawSlot {
    time_unit: number;
    pid: number;
    is_context_switch: number;
  }

  const rawSlots: RawSlot[] = [];
  let currentTime = 0;
  let completed = 0;
  let lastRunningPid = -1;

  const pushSlot = (timeUnit: number, pid: number, isCs: number) => {
    rawSlots.push({ time_unit: timeUnit, pid, is_context_switch: isCs });
  };

  const handleContextSwitch = (targetPid: number) => {
    if (lastRunningPid !== -1 && lastRunningPid !== targetPid && csOverhead > 0) {
      for (let cs = 0; cs < csOverhead; cs++) {
        pushSlot(currentTime, -1, 1);
        currentTime++;
      }
    }
  };

  if (algo === 'FCFS') {
    while (completed < count) {
      // Find arrived process with earliest arrival
      let idx = -1;
      let minArrival = Infinity;
      for (let i = 0; i < count; i++) {
        if (processes[i].remaining_time > 0 && processes[i].arrival_time <= currentTime) {
          if (processes[i].arrival_time < minArrival) {
            minArrival = processes[i].arrival_time;
            idx = i;
          } else if (processes[i].arrival_time === minArrival) {
            if (idx === -1 || processes[i].pid < processes[idx].pid) {
              idx = i;
            }
          }
        }
      }

      if (idx === -1) {
        pushSlot(currentTime, -1, 0);
        currentTime++;
        lastRunningPid = -1;
        continue;
      }

      handleContextSwitch(processes[idx].pid);

      if (processes[idx].start_time === -1) {
        processes[idx].start_time = currentTime;
      }
      lastRunningPid = processes[idx].pid;

      while (processes[idx].remaining_time > 0) {
        pushSlot(currentTime, processes[idx].pid, 0);
        processes[idx].remaining_time--;
        currentTime++;
      }

      processes[idx].completion_time = currentTime;
      completed++;
    }
  } else if (algo === 'SJF') {
    while (completed < count) {
      let idx = -1;
      let minBurst = Infinity;
      let minArrival = Infinity;

      for (let i = 0; i < count; i++) {
        if (processes[i].remaining_time > 0 && processes[i].arrival_time <= currentTime) {
          if (processes[i].burst_time < minBurst) {
            minBurst = processes[i].burst_time;
            minArrival = processes[i].arrival_time;
            idx = i;
          } else if (processes[i].burst_time === minBurst) {
            if (processes[i].arrival_time < minArrival) {
              minArrival = processes[i].arrival_time;
              idx = i;
            } else if (processes[i].arrival_time === minArrival) {
              if (idx === -1 || processes[i].pid < processes[idx].pid) {
                idx = i;
              }
            }
          }
        }
      }

      if (idx === -1) {
        pushSlot(currentTime, -1, 0);
        currentTime++;
        lastRunningPid = -1;
        continue;
      }

      handleContextSwitch(processes[idx].pid);

      if (processes[idx].start_time === -1) {
        processes[idx].start_time = currentTime;
      }
      lastRunningPid = processes[idx].pid;

      while (processes[idx].remaining_time > 0) {
        pushSlot(currentTime, processes[idx].pid, 0);
        processes[idx].remaining_time--;
        currentTime++;
      }

      processes[idx].completion_time = currentTime;
      completed++;
    }
  } else if (algo === 'RR') {
    const tq = Math.max(1, timeQuantum);
    const queue: number[] = [];
    const inQueue = new Array(count).fill(false);

    let minArrival = Math.min(...processes.map((p) => p.arrival_time));
    currentTime = minArrival;

    for (let i = 0; i < count; i++) {
      if (processes[i].arrival_time <= currentTime && !inQueue[i]) {
        queue.push(i);
        inQueue[i] = true;
      }
    }

    while (completed < count) {
      if (queue.length === 0) {
        let nextArrival = Infinity;
        for (let i = 0; i < count; i++) {
          if (processes[i].remaining_time > 0 && processes[i].arrival_time > currentTime) {
            nextArrival = Math.min(nextArrival, processes[i].arrival_time);
          }
        }

        if (nextArrival < Infinity) {
          while (currentTime < nextArrival) {
            pushSlot(currentTime, -1, 0);
            currentTime++;
          }
          for (let i = 0; i < count; i++) {
            if (processes[i].arrival_time <= currentTime && processes[i].remaining_time > 0 && !inQueue[i]) {
              queue.push(i);
              inQueue[i] = true;
            }
          }
          lastRunningPid = -1;
          continue;
        } else {
          break;
        }
      }

      const idx = queue.shift()!;
      inQueue[idx] = false;

      handleContextSwitch(processes[idx].pid);

      if (processes[idx].start_time === -1) {
        processes[idx].start_time = currentTime;
      }
      lastRunningPid = processes[idx].pid;

      const timeExec = Math.min(processes[idx].remaining_time, tq);

      for (let t = 0; t < timeExec; t++) {
        pushSlot(currentTime, processes[idx].pid, 0);
        processes[idx].remaining_time--;
        currentTime++;

        for (let i = 0; i < count; i++) {
          if (processes[i].arrival_time <= currentTime && processes[i].remaining_time > 0 && !inQueue[i] && i !== idx) {
            queue.push(i);
            inQueue[i] = true;
          }
        }
      }      if (processes[idx].remaining_time === 0) {
        processes[idx].completion_time = currentTime;
        completed++;
      } else {
        queue.push(idx);
        inQueue[idx] = true;
      }
    }
  }

  // Finalize Process metrics
  let totalWt = 0;
  let totalTat = 0;
  let totalRt = 0;

  for (let i = 0; i < count; i++) {
    processes[i].turnaround_time = processes[i].completion_time - processes[i].arrival_time;
    processes[i].waiting_time = processes[i].turnaround_time - processes[i].burst_time;
    processes[i].response_time = processes[i].start_time - processes[i].arrival_time;

    totalWt += processes[i].waiting_time;
    totalTat += processes[i].turnaround_time;
    totalRt += processes[i].response_time;
  }

  const totalDuration = rawSlots.length;
  const busyTicks = rawSlots.filter((s) => s.pid >= 0 && s.is_context_switch === 0).length;

  const avgWaitingTime = Number((totalWt / count).toFixed(2));
  const avgTurnaroundTime = Number((totalTat / count).toFixed(2));
  const avgResponseTime = Number((totalRt / count).toFixed(2));
  const cpuUtilization = totalDuration > 0 ? Number(((busyTicks / totalDuration) * 100).toFixed(2)) : 0;
  const throughput = totalDuration > 0 ? Number((count / totalDuration).toFixed(3)) : 0;

  // Compress raw slots into contiguous intervals for Gantt chart
  const timeline: TimelineInterval[] = [];
  if (rawSlots.length > 0) {
    let segStart = 0;
    let currPid = rawSlots[0].pid;
    let currCs = rawSlots[0].is_context_switch;

    for (let i = 1; i <= rawSlots.length; i++) {
      const isEnd = i === rawSlots.length;
      if (!isEnd && rawSlots[i].pid === currPid && rawSlots[i].is_context_switch === currCs) {
        continue;
      }

      timeline.push({
        start: segStart,
        end: i,
        pid: currPid,
        type: currCs ? 'context_switch' : currPid === -1 ? 'idle' : 'process',
      });

      if (!isEnd) {
        segStart = i;
        currPid = rawSlots[i].pid;
        currCs = rawSlots[i].is_context_switch;
      }
    }
  }

  return {
    algorithm: algo,
    timeQuantum,
    contextSwitchOverhead: csOverhead,
    metrics: {
      avgWaitingTime,
      avgTurnaroundTime,
      avgResponseTime,
      cpuUtilization,
      throughput,
    },
    processes,
    timeline,
    totalDuration,
  };
}
