#include "../include/algorithms.h"
#include "../include/cJSON.h"

// Helper function to create simulation result structure with empty arrays
static SimulationResult* create_simulation_result(int count) {
    SimulationResult* res = (SimulationResult*)malloc(sizeof(SimulationResult));
    if (!res) return NULL;

    res->process_count = count;
    res->processes = (Process*)malloc(sizeof(Process) * count);
    res->timeline = NULL;
    res->timeline_length = 0;
    res->avg_waiting_time = 0.0;
    res->avg_turnaround_time = 0.0;
    res->avg_response_time = 0.0;
    res->cpu_utilization = 0.0;
    res->throughput = 0.0;

    return res;
}

// Helper to push a slot into dynamic timeline
static void add_timeline_slot(SimulationResult* res, int time_unit, int pid, int is_cs) {
    res->timeline = (TimelineSlot*)realloc(res->timeline, sizeof(TimelineSlot) * (res->timeline_length + 1));
    res->timeline[res->timeline_length].time_unit = time_unit;
    res->timeline[res->timeline_length].pid = pid;
    res->timeline[res->timeline_length].is_context_switch = is_cs;
    res->timeline_length++;
}

// Calculate final summary metrics
static void finalize_metrics(SimulationResult* res) {
    if (res->process_count == 0 || res->timeline_length == 0) return;

    double total_wt = 0, total_tat = 0, total_rt = 0;
    for (int i = 0; i < res->process_count; i++) {
        res->processes[i].turnaround_time = res->processes[i].completion_time - res->processes[i].arrival_time;
        res->processes[i].waiting_time = res->processes[i].turnaround_time - res->processes[i].burst_time;
        res->processes[i].response_time = res->processes[i].start_time - res->processes[i].arrival_time;

        total_wt += res->processes[i].waiting_time;
        total_tat += res->processes[i].turnaround_time;
        total_rt += res->processes[i].response_time;
    }

    res->avg_waiting_time = total_wt / res->process_count;
    res->avg_turnaround_time = total_tat / res->process_count;
    res->avg_response_time = total_rt / res->process_count;

    int busy_ticks = 0;
    for (int i = 0; i < res->timeline_length; i++) {
        if (res->timeline[i].pid >= 0 && res->timeline[i].is_context_switch == 0) {
            busy_ticks++;
        }
    }

    res->cpu_utilization = ((double)busy_ticks / res->timeline_length) * 100.0;
    res->throughput = (double)res->process_count / res->timeline_length;
}

void free_simulation_result(SimulationResult* res) {
    if (!res) return;
    if (res->processes) free(res->processes);
    if (res->timeline) free(res->timeline);
    free(res);
}

// --- 1. FCFS (First-Come First-Served) ---
SimulationResult* run_fcfs(const Process* input_processes, int count, int cs_overhead) {
    SimulationResult* res = create_simulation_result(count);
    if (!res) return NULL;

    for (int i = 0; i < count; i++) {
        res->processes[i] = input_processes[i];
        res->processes[i].remaining_time = input_processes[i].burst_time;
        res->processes[i].start_time = -1;
    }

    int completed = 0;
    int current_time = 0;
    int last_running_pid = -1;

    while (completed < count) {
        // Find arrived process with earliest arrival time (tie break PID)
        int idx = -1;
        int min_arrival = 1e9;
        for (int i = 0; i < count; i++) {
            if (res->processes[i].remaining_time > 0 && res->processes[i].arrival_time <= current_time) {
                if (res->processes[i].arrival_time < min_arrival) {
                    min_arrival = res->processes[i].arrival_time;
                    idx = i;
                } else if (res->processes[i].arrival_time == min_arrival) {
                    if (idx == -1 || res->processes[i].pid < res->processes[idx].pid) {
                        idx = i;
                    }
                }
            }
        }

        if (idx == -1) {
            // CPU Idle
            add_timeline_slot(res, current_time, -1, 0);
            current_time++;
            last_running_pid = -1;
            continue;
        }

        // Check for context switch
        if (last_running_pid != -1 && last_running_pid != res->processes[idx].pid && cs_overhead > 0) {
            for (int cs = 0; cs < cs_overhead; cs++) {
                add_timeline_slot(res, current_time, -1, 1);
                current_time++;
            }
        }

        if (res->processes[idx].start_time == -1) {
            res->processes[idx].start_time = current_time;
        }

        last_running_pid = res->processes[idx].pid;

        // FCFS is non-preemptive, run process to completion
        while (res->processes[idx].remaining_time > 0) {
            add_timeline_slot(res, current_time, res->processes[idx].pid, 0);
            res->processes[idx].remaining_time--;
            current_time++;
        }

        res->processes[idx].completion_time = current_time;
        completed++;
    }

    finalize_metrics(res);
    return res;
}

// --- 2. SJF (Shortest Job First - Non-Preemptive) ---
SimulationResult* run_sjf(const Process* input_processes, int count, int cs_overhead) {
    SimulationResult* res = create_simulation_result(count);
    if (!res) return NULL;

    for (int i = 0; i < count; i++) {
        res->processes[i] = input_processes[i];
        res->processes[i].remaining_time = input_processes[i].burst_time;
        res->processes[i].start_time = -1;
    }

    int completed = 0;
    int current_time = 0;
    int last_running_pid = -1;

    while (completed < count) {
        int idx = -1;
        int min_burst = 1e9;
        int min_arrival = 1e9;

        for (int i = 0; i < count; i++) {
            if (res->processes[i].remaining_time > 0 && res->processes[i].arrival_time <= current_time) {
                if (res->processes[i].burst_time < min_burst) {
                    min_burst = res->processes[i].burst_time;
                    min_arrival = res->processes[i].arrival_time;
                    idx = i;
                } else if (res->processes[i].burst_time == min_burst) {
                    if (res->processes[i].arrival_time < min_arrival) {
                        min_arrival = res->processes[i].arrival_time;
                        idx = i;
                    } else if (res->processes[i].arrival_time == min_arrival) {
                        if (idx == -1 || res->processes[i].pid < res->processes[idx].pid) {
                            idx = i;
                        }
                    }
                }
            }
        }

        if (idx == -1) {
            add_timeline_slot(res, current_time, -1, 0);
            current_time++;
            last_running_pid = -1;
            continue;
        }

        if (last_running_pid != -1 && last_running_pid != res->processes[idx].pid && cs_overhead > 0) {
            for (int cs = 0; cs < cs_overhead; cs++) {
                add_timeline_slot(res, current_time, -1, 1);
                current_time++;
            }
        }

        if (res->processes[idx].start_time == -1) {
            res->processes[idx].start_time = current_time;
        }

        last_running_pid = res->processes[idx].pid;

        // Run non-preemptively to completion
        while (res->processes[idx].remaining_time > 0) {
            add_timeline_slot(res, current_time, res->processes[idx].pid, 0);
            res->processes[idx].remaining_time--;
            current_time++;
        }

        res->processes[idx].completion_time = current_time;
        completed++;
    }

    finalize_metrics(res);
    return res;
}

// --- 3. Round Robin (RR) ---
SimulationResult* run_rr(const Process* input_processes, int count, int time_quantum, int cs_overhead) {
    SimulationResult* res = create_simulation_result(count);
    if (!res) return NULL;

    if (time_quantum <= 0) time_quantum = 1;

    for (int i = 0; i < count; i++) {
        res->processes[i] = input_processes[i];
        res->processes[i].remaining_time = input_processes[i].burst_time;
        res->processes[i].start_time = -1;
    }

    int completed = 0;
    int current_time = 0;
    int last_running_pid = -1;

    // FIFO Queue
    int* queue = (int*)malloc(sizeof(int) * 100000);
    int head = 0, tail = 0;
    int* in_queue = (int*)calloc(count, sizeof(int));

    // Sort initial arrivals by PID for tie-breaking
    int min_arrival = 1e9;
    for (int i = 0; i < count; i++) {
        if (input_processes[i].arrival_time < min_arrival) {
            min_arrival = input_processes[i].arrival_time;
        }
    }
    current_time = min_arrival;

    // Enqueue all processes arriving at initial time
    for (int i = 0; i < count; i++) {
        if (res->processes[i].arrival_time <= current_time && !in_queue[i]) {
            queue[tail++] = i;
            in_queue[i] = 1;
        }
    }

    while (completed < count) {
        if (head == tail) {
            // Check if any remaining process hasn't arrived yet
            int next_arrival = 1e9;
            for (int i = 0; i < count; i++) {
                if (res->processes[i].remaining_time > 0 && res->processes[i].arrival_time > current_time) {
                    if (res->processes[i].arrival_time < next_arrival) {
                        next_arrival = res->processes[i].arrival_time;
                    }
                }
            }

            if (next_arrival < 1e9) {
                while (current_time < next_arrival) {
                    add_timeline_slot(res, current_time, -1, 0);
                    current_time++;
                }
                for (int i = 0; i < count; i++) {
                    if (res->processes[i].arrival_time <= current_time && res->processes[i].remaining_time > 0 && !in_queue[i]) {
                        queue[tail++] = i;
                        in_queue[i] = 1;
                    }
                }
                last_running_pid = -1;
                continue;
            } else {
                break; // done
            }
        }

        int idx = queue[head++];
        in_queue[idx] = 0;

        // Context switch check
        if (last_running_pid != -1 && last_running_pid != res->processes[idx].pid && cs_overhead > 0) {
            for (int cs = 0; cs < cs_overhead; cs++) {
                add_timeline_slot(res, current_time, -1, 1);
                current_time++;
            }

            // Enqueue any newly arrived processes during context switch
            for (int i = 0; i < count; i++) {
                if (res->processes[i].arrival_time <= current_time && res->processes[i].remaining_time > 0 && !in_queue[i] && i != idx) {
                    queue[tail++] = i;
                    in_queue[i] = 1;
                }
            }
        }

        if (res->processes[idx].start_time == -1) {
            res->processes[idx].start_time = current_time;
        }

        last_running_pid = res->processes[idx].pid;

        int time_exec = (res->processes[idx].remaining_time < time_quantum) ? res->processes[idx].remaining_time : time_quantum;

        for (int t = 0; t < time_exec; t++) {
            add_timeline_slot(res, current_time, res->processes[idx].pid, 0);
            res->processes[idx].remaining_time--;
            current_time++;

            // Enqueue processes arriving during execution tick
            for (int i = 0; i < count; i++) {
                if (res->processes[i].arrival_time <= current_time && res->processes[i].remaining_time > 0 && !in_queue[i] && i != idx) {
                    queue[tail++] = i;
                    in_queue[i] = 1;
                }
            }
        }

        if (res->processes[idx].remaining_time == 0) {
            res->processes[idx].completion_time = current_time;
            completed++;
        } else {
            // Re-enqueue current process after new arrivals
            queue[tail++] = idx;
            in_queue[idx] = 1;
        }
    }

    free(queue);
    free(in_queue);

    finalize_metrics(res);
    return res;
}

// Convert SimulationResult into full JSON output specification
char* simulation_result_to_json_string(const SimulationResult* res, const char* algo_name, int time_quantum, int cs_overhead) {
    if (!res) return NULL;

    cJSON* root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "algorithm", algo_name);
    cJSON_AddNumberToObject(root, "timeQuantum", time_quantum);
    cJSON_AddNumberToObject(root, "contextSwitchOverhead", cs_overhead);

    // Metrics
    cJSON* metrics = cJSON_CreateObject();
    cJSON_AddNumberToObject(metrics, "avgWaitingTime", res->avg_waiting_time);
    cJSON_AddNumberToObject(metrics, "avgTurnaroundTime", res->avg_turnaround_time);
    cJSON_AddNumberToObject(metrics, "avgResponseTime", res->avg_response_time);
    cJSON_AddNumberToObject(metrics, "cpuUtilization", res->cpu_utilization);
    cJSON_AddNumberToObject(metrics, "throughput", res->throughput);
    cJSON_AddItemToObject(root, "metrics", metrics);

    // Processes
    cJSON* processes_arr = cJSON_CreateArray();
    for (int i = 0; i < res->process_count; i++) {
        cJSON* proc = cJSON_CreateObject();
        cJSON_AddNumberToObject(proc, "pid", res->processes[i].pid);
        cJSON_AddNumberToObject(proc, "arrival", res->processes[i].arrival_time);
        cJSON_AddNumberToObject(proc, "burst", res->processes[i].burst_time);
        cJSON_AddNumberToObject(proc, "priority", res->processes[i].priority);
        cJSON_AddNumberToObject(proc, "start", res->processes[i].start_time);
        cJSON_AddNumberToObject(proc, "completion", res->processes[i].completion_time);
        cJSON_AddNumberToObject(proc, "turnaround", res->processes[i].turnaround_time);
        cJSON_AddNumberToObject(proc, "waiting", res->processes[i].waiting_time);
        cJSON_AddNumberToObject(proc, "response", res->processes[i].response_time);
        cJSON_AddItemToArray(processes_arr, proc);
    }
    cJSON_AddItemToObject(root, "processes", processes_arr);

    // Compress raw timeline slots into contiguous intervals for clean Gantt display
    cJSON* timeline_arr = cJSON_CreateArray();

    if (res->timeline_length > 0) {
        int seg_start = 0;
        int current_pid = res->timeline[0].pid;
        int current_is_cs = res->timeline[0].is_context_switch;

        for (int i = 1; i <= res->timeline_length; i++) {
            int is_end = (i == res->timeline_length);
            if (!is_end && res->timeline[i].pid == current_pid && res->timeline[i].is_context_switch == current_is_cs) {
                continue;
            }

            cJSON* seg = cJSON_CreateObject();
            cJSON_AddNumberToObject(seg, "start", seg_start);
            cJSON_AddNumberToObject(seg, "end", i);
            cJSON_AddNumberToObject(seg, "pid", current_pid);

            if (current_is_cs) {
                cJSON_AddStringToObject(seg, "type", "context_switch");
            } else if (current_pid == -1) {
                cJSON_AddStringToObject(seg, "type", "idle");
            } else {
                cJSON_AddStringToObject(seg, "type", "process");
            }

            cJSON_AddItemToArray(timeline_arr, seg);

            if (!is_end) {
                seg_start = i;
                current_pid = res->timeline[i].pid;
                current_is_cs = res->timeline[i].is_context_switch;
            }
        }
    }
    cJSON_AddItemToObject(root, "timeline", timeline_arr);

    char* json_str = cJSON_PrintUnformatted(root);
    cJSON_Delete(root);
    return json_str;
}

// WebAssembly Export function wrapper
static char wasm_output_buf[524288]; // 512KB static buffer for WASM output

const char* run_simulation_wasm(const char* json_input_str) {
    if (!json_input_str) return "{\"error\":\"Null input\"}";

    cJSON* root = cJSON_Parse(json_input_str);
    if (!root) return "{\"error\":\"Invalid JSON\"}";

    cJSON* algo_item = cJSON_GetObjectItem(root, "algorithm");
    cJSON* tq_item = cJSON_GetObjectItem(root, "timeQuantum");
    cJSON* cs_item = cJSON_GetObjectItem(root, "contextSwitchOverhead");
    cJSON* proc_arr = cJSON_GetObjectItem(root, "processes");

    const char* algo_str = (algo_item && algo_item->valuestring) ? algo_item->valuestring : "FCFS";
    int tq = (tq_item) ? tq_item->valueint : 2;
    int cs = (cs_item) ? cs_item->valueint : 0;

    int proc_count = (proc_arr) ? cJSON_GetArraySize(proc_arr) : 0;
    Process* procs = (Process*)malloc(sizeof(Process) * proc_count);

    for (int i = 0; i < proc_count; i++) {
        cJSON* p = cJSON_GetArrayItem(proc_arr, i);
        cJSON* pid = cJSON_GetObjectItem(p, "pid");
        cJSON* arr = cJSON_GetObjectItem(p, "arrival");
        if (!arr) arr = cJSON_GetObjectItem(p, "arrival_time");
        cJSON* burst = cJSON_GetObjectItem(p, "burst");
        if (!burst) burst = cJSON_GetObjectItem(p, "burst_time");
        cJSON* prio = cJSON_GetObjectItem(p, "priority");

        procs[i].pid = pid ? pid->valueint : (i + 1);
        procs[i].priority = prio ? prio->valueint : 1;
    }

    SimulationResult* res = NULL;
    if (strcmp(algo_str, "FCFS") == 0) {
        res = run_fcfs(procs, proc_count, cs);
    } else if (strcmp(algo_str, "SJF") == 0) {
        res = run_sjf(procs, proc_count, cs);
    } else if (strcmp(algo_str, "RR") == 0 || strcmp(algo_str, "Round Robin") == 0) {
        res = run_rr(procs, proc_count, tq, cs);
    } else {
        res = run_fcfs(procs, proc_count, cs);
    }

    free(procs);
    cJSON_Delete(root);

    if (!res) return "{\"error\":\"Simulation execution failed\"}";

    char* json_res = simulation_result_to_json_string(res, algo_str, tq, cs);
    strncpy(wasm_output_buf, json_res, sizeof(wasm_output_buf) - 1);
    wasm_output_buf[sizeof(wasm_output_buf) - 1] = '\0';
    free(json_res);
    free_simulation_result(res);

    return wasm_output_buf;
}
