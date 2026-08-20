#ifndef SCHEDULER_H
#define SCHEDULER_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef __cplusplus
extern "C" {
#endif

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
    int is_context_switch; // 1 represents Context Switch state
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

typedef enum {
    ALGO_FCFS,
    ALGO_SJF,
    ALGO_RR
} AlgorithmType;

#ifdef __cplusplus
}
#endif

#endif // SCHEDULER_H
