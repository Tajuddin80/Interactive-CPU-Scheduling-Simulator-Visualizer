#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include "scheduler.h"

#ifdef __cplusplus
extern "C" {
#endif

// Algorithm Engine Functions
SimulationResult* run_fcfs(const Process* input_processes, int count, int cs_overhead);
SimulationResult* run_sjf(const Process* input_processes, int count, int cs_overhead);
SimulationResult* run_rr(const Process* input_processes, int count, int time_quantum, int cs_overhead);

// Helper & Lifecycle Functions
void free_simulation_result(SimulationResult* result);
char* simulation_result_to_json_string(const SimulationResult* result, const char* algo_name, int time_quantum, int cs_overhead);

// WebAssembly Export Entrypoint
const char* run_simulation_wasm(const char* json_input_str);

#ifdef __cplusplus
}
#endif

#endif // ALGORITHMS_H
