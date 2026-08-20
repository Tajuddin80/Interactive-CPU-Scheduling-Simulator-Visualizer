### 🧹 Verification Checklist:

- ✅ **`engine/include/scheduler.h`**: `AlgorithmType` enum reduced exclusively to `ALGO_FCFS`, `ALGO_SJF`, `ALGO_RR`.
- ✅ **`engine/include/algorithms.h`**: Prototypes reduced strictly to `run_fcfs`, `run_sjf`, and `run_rr`.
- ✅ **`engine/src/algorithms.c`**: All code for `run_srtf`, `run_priority_np`, `run_priority_p` has been removed.
- ✅ **`src/types/scheduler.ts`**: TypeScript `AlgorithmType` simplified to `'FCFS' | 'SJF' | 'RR'`.
- ✅ **`src/engine/fallbackEngine.ts`**: Fallback execution engine contains only FCFS, SJF, and Round Robin logic.
- ✅ **`src/components/ProcessTable.tsx`**: UI select dropdown displays only FCFS, SJF, and RR.
- ✅ **`src/hooks/useSchedulerEngine.ts`**: Comparison benchmark mode evaluates only the 3 active algorithms.
- ✅ **`README.md` & `EXPLANATION_BANGLA.md`**: Comments and documentation updated to reflect the 3 core algorithms.


### 🩺 সহজ একটি বাস্তব জীবনের উদাহরণ:

মনে করো একটি ক্লিনিকে **একজন মাত্র ডাক্তার** আছেন। এই ডাক্তার হলেন আমাদের **CPU**।  
আর লাইনে দাঁড়িয়ে থাকা **রোগীরা** হলেন আমাদের **Processes (P1, P2, P3)**। 

ডাক্তার একবারে **একজন রোগীরই** চিকিৎসা করতে পারেন। এখন নার্স (যিনি হলেন **CPU Scheduler**) কীভাবে ঠিক করবেন কোন রোগীকে আগে পাঠাবেন? এই নিয়মটাকেই বলা হয় **Scheduling Algorithm**।

---

### 🖥️ স্ক্রিনশটের UI-তে কোনটা কী বোঝাচ্ছে?

```text
┌───────────────────────────────────────────────────────────────────┐
│  ১. Process Queue  👉 রোগীদের লাইন ও তথ্যের তালিকা                    │
├───────────────────────────────────────────────────────────────────┤
│  ২. Gantt Chart    👉 ডাক্তারের ঘড়ি ও টাইমলাইন (কে কখন ঢুকলো)           │
├───────────────────────────────────────────────────────────────────┤
│  ৩. Live Inspection👉 লাইভ দেখা (এখন কে ঢুকছে, কে ওয়েটিংয়ে আছে)       │
├───────────────────────────────────────────────────────────────────┤
│  ৪. Metrics Cards  👉 রিপোর্ট কার্ড (অপেক্ষার সময় ও কাজের দক্ষতা)         │
└───────────────────────────────────────────────────────────────────┘
```

---

#### 🔹 ১. Process Queue (কাজের টেবিল)
* **PID (P1, P2, P3):** রোগীদের নাম বা আইডেন্টিটি।
* **Arrival Time (আগমনের সময়):** রোগী কখন হাসপাতালে আসলো (এখানে সবাই `0` সময়ে এসেছে)।
* **Burst Time (কাজের সময়):** রোগীর চিকিৎসা করতে ডাক্তার সাহেবের কত সময় লাগবে (এখানে সবার `4` মিলি-সেকেন্ড লাগবে)।
* **Priority (অগ্রাধিকার):** কার অবস্থা কতটা জরুরী। (ছোট সংখ্যা মানে বেশি জরুরী)।

---

#### 🔹 ২. Execution Timeline (Gantt Chart)
রঙিন লম্বা যে বারটি দেখছো, এটাই হলো **Gantt Chart (টাইমলাইন)**:
* **0ms - 4ms (বেগুনি বার):** CPU প্রথমে **P1** কে চিকিৎসা দিচ্ছে।
* **4ms - 8ms (সবুজ বার):** **P1** শেষ হওয়ার পর CPU **P2** কে নিয়ে কাজ করছে।
* **8ms - 12ms (হলুদ বার):** **P2** শেষ হওয়ার পর CPU **P3** কে চিকিৎসা দিচ্ছে।
* মোট সময় লাগলো **12ms**।

---

#### 🔹 ৩. Playback & Live State (লাইভ গেম প্লে-এর মতো)
* **▶ Play / Pause বাটন:** টিপলে সময় `0` থেকে আস্তে আস্তে `12` পর্যন্ত চলতে থাকে (অ্যানিমেশন)।
* **CPU Execution State:** বর্তমানে ডাক্তার সাহেব কাকে নিয়ে ব্যস্ত আছেন (যেমন ছবিতে দেখা যাচ্ছে: `Executing P3`)।
* **Ready Queue:** ডাক্তারের ঘরের বাইরে এখনো কে কে ওয়েটিং চেয়ারে বসে আছে।
* **Completed Processes:** কার কার চিকিৎসা শেষ হয়ে বাড়ি চলে গেছে (যেমন: `P1` ও `P2` শেষ!)।

---

#### 🔹 ৪. Performance Metrics (ফলাফল)
* **Avg Waiting Time (গড় অপেক্ষার সময় = 4 ms):** 
  * `P1` কে ০ সময় অপেক্ষা করতে হয়েছে।
  * `P2` কে ৪ মিলি-সেকেন্ড অপেক্ষা করতে হয়েছে।
  * `P3` কে ৮ মিলি-সেকেন্ড অপেক্ষা করতে হয়েছে।
  * সবার গড় অপেক্ষার সময় = `(0 + 4 + 8) ÷ 3 = 4 ms` *(এটা যত কম হবে, তত ভালো!)*

* **CPU Utilization (CPU-এর কর্মদক্ষতা = 100%):** CPU এক মুহূর্তের জন্যও অলস (Idle) বসে ছিল না, পুরো সময় ব্যস্ত ছিল।

---

#### 🔹 5. Compare All Algorithms (২য় ছবিতে যা দেখছ)

যখন তুমি **"Compare All Algorithms Benchmark"** ট্যাবে যাবে:
* সফটওয়্যারটি একই সময়ে ৬টি আলাদা নিয়ম (FCFS, SJF, Round Robin, Priority ইত্যাদি) চালিয়ে টেস্ট করে।
* যে অ্যালগোরিদমটি **সবচেয়ে কম সময়ে রোগীদের কাজ শেষ করতে পারে**, তাকে বিজয়ী ট্রফি (🏆 **Optimal / Lowest Waiting Time Champion**) দেওয়া হয়!