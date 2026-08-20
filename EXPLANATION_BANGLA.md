# 🚀 CPU Scheduler Pro — সহজ বাংলায় A to Z গাইড ও C কোডের ব্যাখ্যা��ট সময় বা Quantum অনুযায়ী চালানো।
* **Quantum (RR) = 3:** প্রসেস টানা সর্বোচ্চ ৩ মিলি-সেকেন্ড চলতে পারবে, তারপর বিরতি দিয়ে লাইনে থাকা পরের প্রসেসকে সুযোগ দেবে।
* **Overhead (ms) = 1:** CPU যখন ১টি কাজ থামিয়ে অন্য কাজে সুইচ করে (Context Switch), তখন রেজিস্টার সেভ করতে ১ মিলি-সেকেন্ড লস হয়।
* **Preset Scenarios (Balanced Workload, Convoy Effect ইত্যাদি):** পূর্বনির্ধারিত রেডিমেড টেস্ট কেস, যা দিয়ে সহজে টিউটোরিয়াল বা ডেমো দেখা যায়।

সবগুলো C ফাংশন এবং স্ট্রাকচারের বিস্তৃত বাংলা ব্যাখ্যা দেখতে ফাইলটি ক্লিক করে পড়ে দেখতে পারেন: **[EXPLANATION_BANGLA.md](file:///e:/OS_Lab_Project/EXPLANATION_BANGLA.md)**














# 🚀 CPU Scheduler Pro — সহজ বাংলায় A to Z গাইড ও C কোডের ব্যাখ্যা

এই প্রজেক্টটি একটি **Full-Stack CPU Scheduling Simulator & Visualizer**। এটি কীভাবে কাজ করে এবং এর C ইঞ্জিন কোডের গুরুত্বপূর্ণ লাইনগুলোর সহজ বাংলা ব্যাখ্যা নিচে দেওয়া হলো।

---

## 📑 সূচিপত্র (Table of Contents)
1. [১. পুরো অ্যাপটি কীভাবে কাজ করে? (Architecture & Flow)](#১-পুরো-অ্যাপটি-কীভাবে-কাজ-করে-architecture--flow)
2. [২. C প্রোগামটি কীভাবে চলে এবং ডাটা ট্রান্সফার হয়?](#২-c-প্রোগামটি-কীভাবে-চলে-এবং-ডাটা-ট্রান্সফার-হয়)
3. [৩. C কোডের A to Z সহজ বাংলা ব্যাখ্যা (Line-by-Line Breakdown)](#৩-c-কোডের-a-to-z-সহজ-বাংলা-ব্যাখ্যা-line-by-line-breakdown)
   - [A. ডাটা স্ট্রাকচার (scheduler.h)](#a-ডাটা-স্ট্রাকচার-schedulerh)
   - [B. FCFS অ্যালগোরিদম (run_fcfs)](#b-fcfs-অ্যালগোরিদম-run_fcfs)
   - [C. SJF অ্যালগোরিদম (run_sjf)](#c-sjf-অ্যালগোরিদম-run_sjf)
   - [D. Round Robin অ্যালগোরিদম (run_rr)](#d-round-robin-অ্যালগোরিদম-run_rr)
   - [E. WASM & JSON ব্রিজিং (run_simulation_wasm)](#e-wasm--json-ব্রিজিং-run_simulation_wasm)
4. [৪. UI-এর অপশনগুলো কীভাবে কাজ করে? (UI Breakdown)](#৪-ui-এর-অপশনগুলো-কীভাবে-কাজ-করে-ui-breakdown)

---

## ১. পুরো অ্যাপটি কীভাবে কাজ করে? (Architecture & Flow)

অ্যাপটি **৪টি ধাপে** কাজ সম্পন্ন করে:

```text
┌─────────────────────────┐
│ ১. React Frontend (UI)  │  👉 ইউজার ইনপুট দেয় (PID, Arrival, Burst, Algorithm)
└────────────┬────────────┘
             │ JSON Payload
             ▼
┌─────────────────────────┐
│ ২. Execution Bridge     │  👉 JSON ডাটা C ইঞ্জিনে পাঠায় (WASM/TS Bridge)
└────────────┬────────────┘
             │ C Function Call
             ▼
┌─────────────────────────┐
│ ৩. Pure C Engine (C99)  │  👉 সকল গাণিতিক হিসাব ও টাইমলাইন তৈরি করে JSON আউটপুট দেয়
└────────────┬────────────┘
             │ JSON Result Output
             ▼
┌─────────────────────────┐
│ ৪. React Visualizer     │  👉 Gantt Chart অ্যানিমেট করে এবং Metrics প্রদর্শন করে
└─────────────────────────┘
```

1. **ইউজার ইনপুট:** ব্রাউজারে ইউজার প্রসেস বা কাজের তালিকা (Arrival Time, Burst Time, Quantum) তৈরি করে।
2. **C ইঞ্জিনে পাঠানো:** UI একটি JSON ফরম্যাটে এই ইনপুটগুলো C ইঞ্জিনের কাছে পাঠায়।
3. **C ইঞ্জিনের হিসাব:** pure C কোড (`engine/src/algorithms.c`) প্রতিটি প্রসেসের জন্য সঠিক সময়, টাইমলাইন (Timeline Slot), ওয়েটিং টাইম, এবং টার্নঅ্যারাউন্ড টাইম হিসাব করে JSON আকারে রেজাল্ট ফেরত দেয়।
4. **ভিজ্যুয়ালাইজেশন:** React সেই JSON রেজাল্ট নিয়ে সুন্দর রঙিন **Gantt Chart**, প্লেব্যাক অ্যানিমেশন ও রিপোর্ট কার্ড তৈরি করে।

---

## ২. C প্রোগামটি কীভাবে চলে এবং ডাটা ট্রান্সফার হয়?

C প্রোগামটি দুইভাবে চলতে পারে:

1. **Native Terminal Execution (পিসির টার্মিনালে):**
   - `gcc` দিয়ে কোডটি কম্পাইল হয়ে `bin/scheduler.exe` তৈরি হয়।
   - টার্মিনালে কমান্ড দিলে এটি JSON রিড করে হিসাব সম্পন্ন করে JSON আকারে উত্তর `stdout`-এ প্রিন্ট করে।

2. **WebAssembly Target (ব্রাউজারে সরাসরি C চালানোর জন্য):**
   - `emcc` (Emscripten) ব্যবহার করে C কোডকে `.wasm` ফাইলেই রূপান্তর করা হয়।
   - ব্রাউজারের JavaScript সরাসরি C-এর মেমোরি এক্সেস করে `run_simulation_wasm()` ফাংশন কল করতে পারে।

---

## ৩. C কোডের A to Z সহজ বাংলা ব্যাখ্যা (Line-by-Line Breakdown)

### A. ডাটা স্ট্রাকচার (`engine/include/scheduler.h`)

```c
typedef struct {
    int pid;             // প্রসেসের আইডি (যেমন: 1, 2, 3)
    int arrival_time;    // কখন কাজটি আসলো
    int burst_time;      // মোট কত সময় লাগবে কাজ শেষ হতে
    int remaining_time;  // কাজ শেষ হতে আর কত সময় বাকি
    int priority;        // কাজের অগ্রাধিকার (ছোট নম্বর = বেশি জরুরী)
    int start_time;      // কাজ প্রথম কখন শুরু হলো
    int completion_time; // কাজ কখন শেষ হলো
    int turnaround_time; // মোট হাসপাতালে থাকার সময় (completion_time - arrival_time)
    int waiting_time;    // মোট অপেক্ষা করার সময় (turnaround_time - burst_time)
    int response_time;   // প্রথম সেবা পেতে কত সময় লাগলো (start_time - arrival_time)
} Process;
```
> **সহজ ব্যাখ্যা:** এটি প্রতিটি প্রসেসের জীবনের সম্পূর্ণ বায়োডাটা ধারণ করার স্ট্রাকচার।

---

### B. FCFS অ্যালগোরিদম (`run_fcfs` in `engine/src/algorithms.c`)

```c
SimulationResult* run_fcfs(const Process* input_processes, int count, int cs_overhead) {
    // ১. মেমোরিতে রেজাল্ট অবজেক্ট তৈরি করি
    SimulationResult* res = create_simulation_result(count);
    
    // ২. ইনপুট প্রসেসগুলো কপি করে ইনিশিয়ালাইজ করি
    for (int i = 0; i < count; i++) {
        res->processes[i] = input_processes[i];
        res->processes[i].remaining_time = input_processes[i].burst_time;
        res->processes[i].start_time = -1; // এখনো কাজ শুরু হয়নি
    }

    int completed = 0;
    int current_time = 0;
    int last_running_pid = -1;

    // ৩. যতক্ষণ না সব কাজ শেষ হয়, লুপ চলবে
    while (completed < count) {
        int idx = -1;
        int min_arrival = 1e9;

        // যে প্রসেসটি এসেছে (arrival <= current_time) এবং যার আসা সবার আগে, তাকে খুঁজি
        for (int i = 0; i < count; i++) {
            if (res->processes[i].remaining_time > 0 && res->processes[i].arrival_time <= current_time) {
                if (res->processes[i].arrival_time < min_arrival) {
                    min_arrival = res->processes[i].arrival_time;
                    idx = i;
                }
            }
        }

        // যদি কোনো প্রসেস রেডি না থাকে, CPU Idle থাকবে
        if (idx == -1) {
            add_timeline_slot(res, current_time, -1, 0); // -1 মানে CPU ফ্রী
            current_time++;
            continue;
        }

        // Context Switch চেক: যদি আগের প্রসেস বদলে নতুন প্রসেস আসে
        if (last_running_pid != -1 && last_running_pid != res->processes[idx].pid && cs_overhead > 0) {
            for (int cs = 0; cs < cs_overhead; cs++) {
                add_timeline_slot(res, current_time, -1, 1); // 1 মানে Context Switch
                current_time++;
            }
        }

        if (res->processes[idx].start_time == -1) {
            res->processes[idx].start_time = current_time;
        }

        last_running_pid = res->processes[idx].pid;

        // FCFS যেহেতু Non-Preemptive, কাজ শেষ না হওয়া পর্যন্ত CPU একেই চালাবে
        while (res->processes[idx].remaining_time > 0) {
            add_timeline_slot(res, current_time, res->processes[idx].pid, 0);
            res->processes[idx].remaining_time--;
            current_time++;
        }

        res->processes[idx].completion_time = current_time;
        completed++;
    }

    finalize_metrics(res); // গড় হিসাব সম্পন্ন করি
    return res;
}
```

---

### C. SJF (Shortest Job First) অ্যালগোরিদম (`run_sjf`)

```c
// SJF-এ লুপের ভেতর সবচেয়ে ছোট burst_time যার, তাকে নির্বাচন করা হয়:
for (int i = 0; i < count; i++) {
    if (res->processes[i].remaining_time > 0 && res->processes[i].arrival_time <= current_time) {
        if (res->processes[i].burst_time < min_burst) {
            min_burst = res->processes[i].burst_time;
            idx = i;
        }
    }
}
```
> **সহজ ব্যাখ্যা:** FCFS-এর সাথে এর পার্থক্য একটাই—FCFS দেখে "কে আগে এসেছে", আর SJF দেখে "কার কাজ সবচেয়ে ছোট"। ছোট কাজকে আগে শেষ করে CPU ফ্রী করে দেওয়া হয়।

---

### D. Round Robin (RR) অ্যালগোরিদম (`run_rr`)

```c
SimulationResult* run_rr(const Process* input_processes, int count, int time_quantum, int cs_overhead) {
    // ১. একটি FIFO Queue তৈরি করি (লাইনে দাঁড়ানোর জন্য)
    int* queue = (int*)malloc(sizeof(int) * 100000);
    int head = 0, tail = 0;

    // ২. নির্দিষ্ট Quantum পর্যন্ত সময় কাজ চালানো হয়
    int time_exec = (res->processes[idx].remaining_time < time_quantum) 
                    ? res->processes[idx].remaining_time 
                    : time_quantum;

    for (int t = 0; t < time_exec; t++) {
        add_timeline_slot(res, current_time, res->processes[idx].pid, 0);
        res->processes[idx].remaining_time--;
        current_time++;

        // নতুন আসা প্রসেসগুলোকে কিউতে যোগ করি
        for (int i = 0; i < count; i++) {
            if (res->processes[i].arrival_time <= current_time && res->processes[i].remaining_time > 0 && !in_queue[i]) {
                queue[tail++] = i;
                in_queue[i] = 1;
            }
        }
    }

    // ৩. যদি কাজ বাকি থাকে, তাকে লাইনের পিছনে আবার পাঠিয়ে দেওয়া হয়
    if (res->processes[idx].remaining_time > 0) {
        queue[tail++] = idx;
        in_queue[idx] = 1;
    } else {
        res->processes[idx].completion_time = current_time;
        completed++;
    }
}
```
> **সহজ ব্যাখ্যা:** সবাইকে সমান টাইম দেওয়া হয় (যেমন: 3ms)। সময় শেষ হলে কাজ বাকি থাকলেও তাকে লাইনের শেষে গিয়ে দাঁড়াতে হয়।

---

### E. WASM & JSON ব্রিজিং (`run_simulation_wasm`)

```c
const char* run_simulation_wasm(const char* json_input_str) {
    // ১. JSON অবজেক্ট পার্স করি
    cJSON* root = cJSON_Parse(json_input_str);
    
    // ২. অ্যালগোরিদম নাম এবং প্রসেস ডাটা এক্সট্র্যাক্ট করি
    const char* algo_str = cJSON_GetObjectItem(root, "algorithm")->valuestring;
    int tq = cJSON_GetObjectItem(root, "timeQuantum")->valueint;
    int cs = cJSON_GetObjectItem(root, "contextSwitchOverhead")->valueint;

    // ৩. সঠিক C অ্যালগোরিদম কল করি
    if (strcmp(algo_str, "FCFS") == 0) res = run_fcfs(procs, proc_count, cs);
    else if (strcmp(algo_str, "SJF") == 0) res = run_sjf(procs, proc_count, cs);
    else if (strcmp(algo_str, "RR") == 0) res = run_rr(procs, proc_count, tq, cs);

    // ৪. ফলাফলকে JSON স্ট্রিং আকারে রিটার্ন করি
    char* json_res = simulation_result_to_json_string(res, algo_str, tq, cs);
    return json_res;
}
```

---

## ৪. UI-এর অপশনগুলো কীভাবে কাজ করে? (UI Breakdown)

তোমার পাঠানো ছবির লাল বক্সগুলোর কাজের ব্যাখ্যা:

1. **SCHEDULING ALGORITHM (অ্যালগোরিদম সিলেক্টর):**
   - **RR - Round Robin:** সময় ভাগ করে কাজ করার মোড।
   - **FCFS:** সিরিয়াল অনুযায়ী কাজ করার মোড।
   - **SJF:** ছোট কাজ আগে করার মোড।

2. **QUANTUM (RR) = 3:**
   - Round Robin মোডে প্রতিটি প্রসেস টানা সর্বোচ্চ **৩ মিলি-সেকেন্ড** চালানোর সুযোগ পাবে। এরপর থামতে হবে।

3. **OVERHEAD (MS) = 1:**
   - এক প্রসেস বন্ধ করে অন্য প্রসেস চালু করতে **১ মিলি-সেকেন্ড** সময় নষ্ট (Context Switch Latency) হবে।

4. **PRESET SCENARIOS (তৈরি ডেমো লিস্ট):**
   - **Balanced Workload:** বাস্তবসম্মত মিশ্র কাজের সেটআপ।
   - **Convoy Effect Demo:** বড় প্রসেসের পেছনে ছোট প্রসেস আটকে পড়ার সমস্যা দেখানোর জন্য।
   - **SJF vs RR Benchmark:** SJF ও Round Robin-এর মধ্যে কে সেরা তা পরীক্ষা করার জন্য।

---
*ডকুমেন্টটি প্রজেক্টের রুট ফোল্ডারে `EXPLANATION_BANGLA.md` ফাইল হিসেবে সংরক্ষিত রয়েছে।*
