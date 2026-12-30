import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, type Difficulty, type QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

// ===================== OS CH 2 PART II: NOTE =====================
const OS_CH2_PART2_NOTE = {
  title: 'CPU Scheduling and Deadlock (Part II)',
  subtitle: 'Complete exam-based notes covering scheduling queues, 3 schedulers, CPU algorithms & Gantt calculations, deadlock conditions, RAG, Banker’s Algorithm, and recovery.',
  estimatedMin: 30,
  sectionsJson: [
    {
      id: 'ch2p2-queues-schedulers',
      badge: 'Part 1',
      title: 'Process Scheduling Queues & Three Schedulers',
      summary: 'Process scheduling allocates the CPU among waiting processes. The Scheduler chooses which process runs next using a scheduling algorithm.',
      flow: {
        title: 'Scheduling Queues & Scheduler Flow (Click any stage)',
        direction: 'horizontal',
        steps: [
          { label: 'Job Queue', sublabel: 'All processes', detail: 'Contains all processes entering the system on secondary storage.' },
          { label: 'Long-Term', sublabel: 'Job Scheduler', badge: '↑ Deg', detail: 'Selects from Job Queue, loads into RAM (New → Ready). INCREASES degree of multiprogramming. Runs less frequently.' },
          { label: 'Ready Queue', sublabel: 'In RAM', detail: 'Contains processes in main memory ready and waiting for CPU execution.' },
          { label: 'Short-Term', sublabel: 'CPU Scheduler', badge: 'Fast', detail: 'Selects a ready process and allocates the CPU (Ready → Running). Executes very frequently.' },
          { label: 'Medium-Term', sublabel: 'Swapper', badge: '↓ Deg', detail: 'Swaps processes out of memory and brings them back later. DECREASES degree of multiprogramming when swapping out.' },
          { label: 'Device Queue', sublabel: 'I/O Wait', detail: 'Contains processes waiting for a specific I/O device.' },
        ],
      },
      tables: [
        {
          caption: 'Long-Term vs Short-Term vs Medium-Term Scheduler',
          headers: ['Long-Term', 'Short-Term', 'Medium-Term'],
          rows: [
            ['Job scheduler', 'CPU scheduler', 'Swapper'],
            ['Job queue → main memory', 'Ready queue → CPU', 'Swaps processes out / back into RAM'],
            ['Increases degree of multiprogramming', 'Selects next CPU process', 'Decreases multiprogramming when swapping out'],
            ['Runs less frequently', 'Runs very frequently', 'Intermediate role'],
          ],
        },
      ],
      callout: {
        tone: 'memory',
        title: 'Degree of Multiprogramming',
        content: 'Number of processes present in main memory at any point in time. Long-term scheduler increases it; Medium-term scheduler decreases it when swapping processes out.',
      },
    },
    {
      id: 'ch2p2-categories-criteria',
      badge: 'Part 2',
      title: 'Preemptive vs Non-Preemptive & Scheduling Criteria',
      tables: [
        {
          caption: 'Preemptive vs Non-Preemptive Scheduling',
          headers: ['Preemptive', 'Non-Preemptive'],
          rows: [
            ['Running process can be interrupted', 'Cannot be interrupted by scheduler'],
            ['CPU can be reassigned', 'Process holds CPU until it releases it'],
            ['Better for interactive systems', 'Simpler to implement'],
            ['More context switching overhead', 'Fewer forced context switches'],
            ['Examples: SRTF, Preemptive Priority, Round Robin', 'Examples: FCFS, Non-preemptive SJF'],
          ],
        },
        {
          caption: 'Six CPU Scheduling Evaluation Criteria',
          headers: ['Criterion', 'Definition', 'Goal'],
          rows: [
            ['CPU Utilization', 'Percentage of time the CPU is busy', 'Maximize'],
            ['Throughput', 'Processes completed per unit time', 'Maximize'],
            ['Turnaround Time (TAT)', 'Submission to completion time', 'Minimize'],
            ['Waiting Time (WT)', 'Total time spent waiting in ready queue', 'Minimize'],
            ['Response Time (RT)', 'Submission until first response produced', 'Minimize'],
            ['Fairness', 'Giving every process a fair share of CPU', 'Maintain'],
          ],
        },
      ],
    },
    {
      id: 'ch2p2-algorithms',
      badge: 'Part 3',
      title: 'CPU Scheduling Algorithms & Worked Examples',
      tables: [
        {
          caption: 'All 7 Algorithms at a Glance',
          headers: ['Algorithm', 'Type', 'Selection Rule', 'Key Trade-off'],
          rows: [
            ['FCFS', 'Non-preemptive', 'First arrived executes first', 'Simple & fair · Convoy effect'],
            ['SJF', 'Non-preemptive', 'Smallest CPU burst time', 'Minimal avg WT · Long jobs may starve'],
            ['SRTF', 'Preemptive SJF', 'Smallest remaining execution time', 'Optimal responsiveness · Preemption overhead'],
            ['Priority', 'Both', 'Highest priority (smallest # = highest in lecture)', 'Starvation solved by Aging'],
            ['Round Robin (RR)', 'Preemptive', 'Fixed time quantum (20–50 ms typical)', 'Great for time-sharing · tiny q → high switch overhead'],
            ['Multilevel Queue', 'Both', 'Separate fixed queues (e.g., 80% RR FG / 20% FCFS BG)', 'Permanent assignment · No migration'],
            ['Multilevel Feedback Queue', 'Both', 'Dynamic queues with aging & migration', 'Most flexible & most complex'],
          ],
        },
      ],
      splitCards: [
        {
          title: 'FCFS Example (AWT = 4.33 ms)',
          subtitle: 'Bursts: P1=5, P2=3, P3=2 (AT=0)',
          points: ['Gantt: P1[0–5] → P2[5–8] → P3[8–10]', 'WT: P1=0, P2=5, P3=8', 'TAT: P1=5, P2=8, P3=10', 'AWT = (0+5+8)/3 = 4.33 ms'],
          accent: 'neutral',
        },
        {
          title: 'SJF Example (AWT = 7 ms)',
          subtitle: 'Bursts: P1=6, P2=8, P3=7, P4=3 (AT=0)',
          points: ['Order: P4 → P1 → P3 → P2', 'Gantt: P4[0–3] → P1[3–9] → P3[9–16] → P2[16–24]', 'WT: P4=0, P1=3, P3=9, P2=16', 'AWT = (3+16+9+0)/4 = 7 ms'],
          accent: 'gold',
        },
        {
          title: 'Round Robin Example (AWT = 5 ms)',
          subtitle: 'P1=5, P2=3, P3=2 · q = 2 ms',
          points: ['Gantt: P1[0–2], P2[2–4], P3[4–6], P1[6–8], P2[8–9], P1[9–10]', 'WT: P1=5, P2=6, P3=4', 'TAT: P1=10, P2=9, P3=6', 'AWT = (5+6+4)/3 = 5 ms'],
          accent: 'dark',
        },
      ],
      callout: {
        tone: 'trap',
        title: 'Starvation vs Aging & Quantum Rule',
        content: 'Starvation = Problem (low-priority/long process waits indefinitely). Aging = Solution (gradually raise priority of long-waiting processes). Too-small RR quantum → excessive context switching; too-large → degrades toward FCFS.',
      },
    },
    {
      id: 'ch2p2-deadlock',
      badge: 'Part 4',
      title: 'Deadlock & Four Necessary Conditions',
      summary: 'A set of processes is blocked because each holds a resource while waiting for another resource held by another process in the set. Resource usage follows Request → Use → Release.',
      splitCards: [
        { title: '1. Mutual Exclusion', subtitle: 'Non-sharable', points: ['Only one process can use the resource at a time.'], accent: 'neutral' },
        { title: '2. Hold and Wait', subtitle: 'Holds & Requests', points: ['A process holds ≥1 resource while waiting for another.'], accent: 'neutral' },
        { title: '3. No Preemption', subtitle: 'Voluntary Release', points: ['Resources cannot be forcibly taken away from a process.'], accent: 'neutral' },
        { title: '4. Circular Wait', subtitle: 'Closed Chain', points: ['Processes wait on each other in a circular chain.'], accent: 'gold' },
      ],
      callout: {
        tone: 'trap',
        title: 'Critical Exam Rule',
        content: 'All FOUR conditions must hold SIMULTANEOUSLY for deadlock to arise. If even one condition is prevented, deadlock cannot occur under these conditions.',
      },
    },
    {
      id: 'ch2p2-handling',
      badge: 'Part 5',
      title: 'Four Deadlock Handling Mechanisms',
      tables: [
        {
          headers: ['Prevention', 'Avoidance', 'Detection & Recovery', 'Ignorance (Ostrich)'],
          rows: [
            ['Breaks ≥1 of the 4 necessary conditions', 'Checks requests to keep system in a safe state', 'Allows deadlock, detects it, then recovers', 'Assumes deadlocks are rare; ignores them'],
            ['Structural restriction (spooling, ordering resources)', 'Needs prior max resource info (Banker’s Algorithm)', 'Uses detection algorithm + termination/preemption', 'Used by many OSes including UNIX; reboot if stuck'],
          ],
        },
        {
          caption: 'How Deadlock Prevention Breaks Each Condition',
          headers: ['Condition', 'Prevention Strategy & Trade-off'],
          rows: [
            ['Mutual Exclusion', 'Allow sharing where possible (e.g., spooling for printers)'],
            ['Hold and Wait', 'Acquire all resources up front, OR release held ones before requesting more (low utilization, starvation)'],
            ['No Preemption', 'If request fails, release currently held resources (may cause inconsistent work)'],
            ['Circular Wait', 'Impose strict increasing numeric ordering (e.g., Tape=1, Disk=5, Printer=12)'],
          ],
        },
      ],
    },
    {
      id: 'ch2p2-rag-banker',
      badge: 'Part 6',
      title: 'Resource Allocation Graph (RAG) & Banker’s Algorithm',
      summary: 'Safe state = at least one order lets every process finish. Unsafe state = POSSIBILITY of deadlock (does NOT guarantee deadlock already happened).',
      tables: [
        {
          caption: 'RAG Symbols & Cycle Rule',
          headers: ['Item', 'Meaning / Rule'],
          rows: [
            ['Circle / Rectangle', 'Process / Resource'],
            ['Process → Resource (solid)', 'Request edge'],
            ['Resource → Process (solid)', 'Assignment edge'],
            ['Process → Resource (dashed)', 'Claim edge (possible future request)'],
            ['Cycle + Single instance', 'DEADLOCK definitely exists'],
            ['Cycle + Multiple instances', 'Deadlock MAY OR MAY NOT exist'],
          ],
        },
      ],
      flow: {
        title: 'Banker’s Algorithm Worked Example (Safe Sequence: P1 → P2 → P3)',
        direction: 'horizontal',
        steps: [
          { label: '1. Need = Max − Alloc', detail: 'P1=(2,1,0,1), P2=(0,2,0,1), P3=(0,1,4,0). Initial Available=(3,1,1,2).' },
          { label: '2. Run P1', sublabel: 'Need ≤ Avail', detail: '(2,1,0,1) ≤ (3,1,1,2) ✓. P1 finishes & releases (1,2,2,1) → Available = (4,3,3,3).' },
          { label: '3. Run P2', sublabel: 'Need ≤ Avail', detail: '(0,2,0,1) ≤ (4,3,3,3) ✓. P2 finishes & releases (1,0,3,3) → Available = (5,3,6,6).' },
          { label: '4. Run P3', sublabel: 'Safe ✓', detail: '(0,1,4,0) ≤ (5,3,6,6) ✓. All finished! System is in a SAFE STATE (P1 → P2 → P3).' },
        ],
      },
      callout: {
        tone: 'formula',
        title: 'Banker’s Algorithm Core Formula',
        content: 'Need = Max − Allocation',
      },
    },
    {
      id: 'ch2p2-recovery',
      badge: 'Part 7',
      title: 'Recovery, Starvation vs Deadlock & Classical Problems',
      splitCards: [
        { title: 'Process Termination', points: ['Abort ALL deadlocked processes, OR', 'Abort ONE at a time until cycle breaks', 'Factors: CPU time used, output, remaining time, resources, priority, interactive vs batch'], accent: 'neutral' },
        { title: 'Resource Preemption', points: ['Selecting a victim (min cost)', 'Rollback to a previous safe state', 'Avoid Starvation (same process never repeatedly picked)'], accent: 'gold' },
      ],
      tables: [
        {
          caption: 'Starvation vs Deadlock',
          headers: ['Starvation', 'Deadlock'],
          rows: [
            ['A single process waits indefinitely', 'A group of processes is mutually blocked'],
            ['Other processes may keep executing', 'Deadlocked processes cannot proceed at all'],
            ['Solved/mitigated with Aging', 'Handled with prevention, avoidance, detection/recovery'],
          ],
        },
      ],
      keyPoints: [
        'Classical synchronization topics to read: Producer-Consumer, Readers-Writers, Dining-Philosophers, and Semaphores/Mutex/Monitors.',
      ],
    },
    {
      id: 'ch2p2-formulas',
      badge: 'Part 8',
      title: 'All Formulas to Memorize',
      tables: [
        {
          headers: ['Metric / Matrix', 'Formula'],
          rows: [
            ['Turnaround Time (TAT)', 'Completion Time (CT) − Arrival Time (AT)'],
            ['Turnaround Time (alt)', 'Waiting Time (WT) + Burst Time (BT)'],
            ['Waiting Time (WT)', 'Turnaround Time (TAT) − Burst Time (BT)'],
            ['Response Time (RT)', 'First CPU Start − Arrival Time (AT)'],
            ['Average Waiting Time (AWT)', 'Σ WT ÷ n'],
            ['Average Turnaround Time (ATAT)', 'Σ TAT ÷ n'],
            ['Banker’s Need Matrix', 'Max − Allocation'],
          ],
        },
      ],
    },
    {
      id: 'ch2p2-selftest',
      badge: 'Final Revision',
      title: 'Last-Minute Self-Test Sheet',
      tables: [
        {
          headers: ['Prompt', 'Answer'],
          selfTest: true,
          rows: [
            ['FCFS / SJF type?', 'Non-preemptive'],
            ['SRTF is preemptive version of?', 'SJF'],
            ['Smallest priority number in lecture?', 'Highest priority'],
            ['Solution for starvation?', 'Aging'],
            ['Too-small RR quantum causes?', 'More context switching'],
            ['Long-term scheduler effect on multiprogramming?', 'Increases it'],
            ['Medium-term scheduler swap-out effect?', 'Decreases it'],
            ['Deadlock avoidance algorithm?', 'Banker’s Algorithm'],
            ['Unsafe state means?', 'Possibility of deadlock'],
            ['RAG cycle (single instance)?', 'Deadlock'],
            ['RAG cycle (multiple instances)?', 'May or may not be deadlock'],
            ['Banker’s Need formula?', 'Max − Allocation'],
            ['Ostrich Algorithm = ?', 'Deadlock ignorance'],
          ],
        },
      ],
    },
  ] satisfies NoteSection[],
};

// ===================== OS CH 2 PART II: 45 QUESTIONS =====================
const OS_CH2_PART2_QUESTIONS = [
  // 20 MCQ
  { topic: 'Schedulers & Queues', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'What is CPU scheduling?', options: [{ label: 'A', text: 'Allocating memory to processes', isCorrect: false }, { label: 'B', text: 'Selecting a process from the ready queue to execute on the CPU', isCorrect: true }, { label: 'C', text: 'Removing processes from memory', isCorrect: false }, { label: 'D', text: 'Managing files in the system', isCorrect: false }], explanation: 'CPU scheduling selects a process from the ready queue whenever the CPU becomes idle and allocates the CPU to that process.', hints: ['Think about the ready queue and an idle CPU.', 'Selecting the next process to run on the CPU.'], tags: ['os-ch2-2', 'cpu-scheduling'] },
  { topic: 'Schedulers & Queues', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'C', questionText: 'Which of the following queues contains processes that are ready and waiting to execute?', options: [{ label: 'A', text: 'Job queue', isCorrect: false }, { label: 'B', text: 'Device queue', isCorrect: false }, { label: 'C', text: 'Ready queue', isCorrect: true }, { label: 'D', text: 'Waiting queue', isCorrect: false }], explanation: 'The ready queue contains processes residing in main memory that are ready and waiting for CPU execution.', hints: ['Job queue has all processes; Device queue waits for I/O.', 'Processes in main memory ready for CPU.'], tags: ['os-ch2-2', 'queues'] },
  { topic: 'Schedulers & Queues', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which scheduler selects processes from the job queue and loads them into main memory?', options: [{ label: 'A', text: 'Short-term scheduler', isCorrect: false }, { label: 'B', text: 'Long-term scheduler', isCorrect: true }, { label: 'C', text: 'Medium-term scheduler', isCorrect: false }, { label: 'D', text: 'CPU dispatcher', isCorrect: false }], explanation: 'The long-term scheduler, also called the job scheduler, selects processes from the job queue and brings them into main memory.', hints: ['Also known as the job scheduler.', 'Moves processes from New → Ready.'], tags: ['os-ch2-2', 'schedulers'] },
  { topic: 'Schedulers & Queues', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which scheduler is responsible for swapping processes out of memory and bringing them back later?', options: [{ label: 'A', text: 'Long-term scheduler', isCorrect: false }, { label: 'B', text: 'Short-term scheduler', isCorrect: false }, { label: 'C', text: 'Medium-term scheduler', isCorrect: true }, { label: 'D', text: 'CPU scheduler', isCorrect: false }], explanation: 'The medium-term scheduler performs swapping. It temporarily removes processes from memory and may bring them back later, decreasing the degree of multiprogramming.', hints: ['Also called the swapper.', 'Sits between long-term and short-term.'], tags: ['os-ch2-2', 'schedulers'] },
  { topic: 'Schedulers & Queues', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is the degree of multiprogramming?', options: [{ label: 'A', text: 'Number of CPUs in a computer', isCorrect: false }, { label: 'B', text: 'Number of processes present in main memory at a particular time', isCorrect: true }, { label: 'C', text: 'Number of processes in the device queue', isCorrect: false }, { label: 'D', text: 'Number of completed processes', isCorrect: false }], explanation: 'It represents the number of processes present in main memory at any point in time.', hints: ['Controlled upward by long-term and downward by medium-term.', 'Count of processes residing in RAM.'], tags: ['os-ch2-2', 'multiprogramming'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'C', questionText: 'Which scheduling algorithm executes processes in the order they arrive?', options: [{ label: 'A', text: 'SJF', isCorrect: false }, { label: 'B', text: 'Round Robin', isCorrect: false }, { label: 'C', text: 'FCFS', isCorrect: true }, { label: 'D', text: 'Priority Scheduling', isCorrect: false }], explanation: 'First Come First Served (FCFS) executes the process that arrives first. It is a non-preemptive scheduling algorithm.', hints: ['FIFO arrival order.', 'Non-preemptive.'], tags: ['os-ch2-2', 'fcfs'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'Which scheduling algorithm selects the process with the smallest CPU burst time?', options: [{ label: 'A', text: 'FCFS', isCorrect: false }, { label: 'B', text: 'SJF', isCorrect: true }, { label: 'C', text: 'Round Robin', isCorrect: false }, { label: 'D', text: 'Priority Scheduling', isCorrect: false }], explanation: 'Shortest Job First (SJF) selects the process with the shortest CPU burst among available processes.', hints: ['Minimizes average waiting time.', 'Shortest Job First.'], tags: ['os-ch2-2', 'sjf'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is SRTF?', options: [{ label: 'A', text: 'Non-preemptive version of FCFS', isCorrect: false }, { label: 'B', text: 'Preemptive version of SJF', isCorrect: true }, { label: 'C', text: 'Non-preemptive version of Round Robin', isCorrect: false }, { label: 'D', text: 'Preemptive version of FCFS', isCorrect: false }], explanation: 'Shortest Remaining Time First (SRTF) is the preemptive version of SJF. A newly arriving process can interrupt the currently running process if its required execution time is shorter than the remaining time.', hints: ['"Remaining" implies interrupting a running job.', 'Preemptive counterpart of SJF.'], tags: ['os-ch2-2', 'srtf'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: "In priority scheduling, which process is selected according to the lecture's default priority rule?", options: [{ label: 'A', text: 'Process with the longest burst time', isCorrect: false }, { label: 'B', text: 'Process with the smallest priority number', isCorrect: true }, { label: 'C', text: 'Process with the largest burst time', isCorrect: false }, { label: 'D', text: 'Process that arrives last', isCorrect: false }], explanation: 'According to the lecture, the smallest integer represents the highest priority.', hints: ['Priority 1 beats Priority 4 in the lecture slides.', 'Smallest integer = highest priority.'], tags: ['os-ch2-2', 'priority'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is starvation in priority scheduling?', options: [{ label: 'A', text: 'All processes finish simultaneously', isCorrect: false }, { label: 'B', text: 'A process waits indefinitely because higher-priority processes keep executing', isCorrect: true }, { label: 'C', text: 'CPU becomes permanently idle', isCorrect: false }, { label: 'D', text: 'A process executes faster than expected', isCorrect: false }], explanation: 'Low-priority processes may never get CPU time because higher-priority processes continuously receive preference.', hints: ['Indefinite blocking/waiting of low-priority jobs.', 'Solved using Aging.'], tags: ['os-ch2-2', 'starvation'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'Which technique is used to solve starvation?', options: [{ label: 'A', text: 'Swapping', isCorrect: false }, { label: 'B', text: 'Aging', isCorrect: true }, { label: 'C', text: 'Spooling', isCorrect: false }, { label: 'D', text: 'Paging', isCorrect: false }], explanation: 'Aging gradually increases the priority of a process that has waited in the ready queue for a long time.', hints: ['Longer wait → higher priority over time.', 'Aging.'], tags: ['os-ch2-2', 'aging'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'What is the time quantum in Round Robin scheduling?', options: [{ label: 'A', text: 'Total execution time', isCorrect: false }, { label: 'B', text: 'Time allocated to each process during one CPU turn', isCorrect: true }, { label: 'C', text: 'Time required to load the operating system', isCorrect: false }, { label: 'D', text: 'Time required to access a file', isCorrect: false }], explanation: 'Round Robin gives each process a fixed time slice called a quantum. If the process does not finish, it moves to the end of the ready queue.', hints: ['Also called a time slice.', 'Fixed duration per CPU turn.'], tags: ['os-ch2-2', 'round-robin'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What happens if the Round Robin time quantum is too small?', options: [{ label: 'A', text: 'Context switching decreases', isCorrect: false }, { label: 'B', text: 'Context switching increases', isCorrect: true }, { label: 'C', text: 'Starvation is always eliminated', isCorrect: false }, { label: 'D', text: 'All processes finish immediately', isCorrect: false }], explanation: 'A very small quantum causes frequent context switches, increasing overhead and reducing CPU efficiency.', hints: ['Frequent preemptions mean frequent PCB save/restore.', 'Context switching overhead climbs.'], tags: ['os-ch2-2', 'round-robin'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'B', questionText: 'Which scheduling algorithm permanently assigns processes to separate queues?', options: [{ label: 'A', text: 'Multilevel Feedback Queue', isCorrect: false }, { label: 'B', text: 'Multilevel Queue Scheduling', isCorrect: true }, { label: 'C', text: 'SRTF', isCorrect: false }, { label: 'D', text: 'Round Robin', isCorrect: false }], explanation: 'In Multilevel Queue Scheduling, processes are permanently assigned to particular queues based on characteristics such as priority, memory size, or process type.', hints: ['Without "Feedback", processes cannot migrate between queues.', 'Multilevel Queue Scheduling.'], tags: ['os-ch2-2', 'multilevel'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'A', questionText: 'What is the main difference between Multilevel Queue and Multilevel Feedback Queue scheduling?', options: [{ label: 'A', text: 'Feedback Queue allows processes to move between queues', isCorrect: true }, { label: 'B', text: 'Multilevel Queue always uses FCFS', isCorrect: false }, { label: 'C', text: 'Feedback Queue does not use priorities', isCorrect: false }, { label: 'D', text: 'Multilevel Queue allows unlimited migration', isCorrect: false }], explanation: 'Multilevel Feedback Queue allows processes to move between queues, while Multilevel Queue permanently assigns processes to their queues.', hints: ['"Feedback" adapts based on CPU behavior/wait time.', 'Allows migration between queues.'], tags: ['os-ch2-2', 'multilevel'] },
  { topic: 'Deadlock & Handling', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following is NOT a necessary condition for deadlock?', options: [{ label: 'A', text: 'Mutual Exclusion', isCorrect: false }, { label: 'B', text: 'Hold and Wait', isCorrect: false }, { label: 'C', text: 'Circular Wait', isCorrect: false }, { label: 'D', text: 'Aging', isCorrect: true }], explanation: 'The four necessary deadlock conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Aging is a technique for preventing starvation.', hints: ['Find the starvation remedy hiding among deadlock conditions.', 'Aging.'], tags: ['os-ch2-2', 'deadlock'] },
  { topic: 'Deadlock & Handling', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'What is deadlock?', options: [{ label: 'A', text: 'A process completes execution', isCorrect: false }, { label: 'B', text: 'A set of processes are blocked because each is waiting for resources held by another', isCorrect: true }, { label: 'C', text: 'A process receives more CPU time', isCorrect: false }, { label: 'D', text: 'A system increases its throughput', isCorrect: false }], explanation: 'Deadlock occurs when processes cannot proceed because they are waiting for resources held by other waiting processes.', hints: ['Mutual blocking cycle over resources.', 'Option B.'], tags: ['os-ch2-2', 'deadlock'] },
  { topic: 'Deadlock & Handling', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which algorithm is commonly used for deadlock avoidance when there are multiple instances of each resource type?', options: [{ label: 'A', text: 'FCFS', isCorrect: false }, { label: 'B', text: 'SJF', isCorrect: false }, { label: 'C', text: 'Banker’s Algorithm', isCorrect: true }, { label: 'D', text: 'Round Robin', isCorrect: false }], explanation: 'Banker’s Algorithm checks whether allocating resources will keep the system in a safe state.', hints: ['Computes Need = Max − Allocation.', 'Banker’s Algorithm.'], tags: ['os-ch2-2', 'bankers'] },
  { topic: 'Deadlock & Handling', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'B', questionText: 'What does an unsafe state indicate?', options: [{ label: 'A', text: 'Deadlock has definitely occurred', isCorrect: false }, { label: 'B', text: 'There is a possibility of deadlock', isCorrect: true }, { label: 'C', text: 'All processes have completed', isCorrect: false }, { label: 'D', text: 'CPU utilization is 100%', isCorrect: false }], explanation: 'An unsafe state does not necessarily mean deadlock has occurred, but there is a possibility of deadlock.', hints: ['Unsafe ≠ guaranteed immediate deadlock.', 'Indicates risk / possibility of deadlock.'], tags: ['os-ch2-2', 'deadlock', 'safe-state'] },
  { topic: 'Deadlock & Handling', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which of the following is a deadlock recovery method?', options: [{ label: 'A', text: 'Process termination', isCorrect: false }, { label: 'B', text: 'Resource preemption', isCorrect: false }, { label: 'C', text: 'Both A and B', isCorrect: true }, { label: 'D', text: 'Neither A nor B', isCorrect: false }], explanation: 'The two recovery approaches discussed in the lecture are terminating processes and preempting resources.', hints: ['Either kill deadlocked process(es) or reclaim their resources.', 'Both A and B.'], tags: ['os-ch2-2', 'recovery'] },
  // 10 FILL BLANK
  { topic: 'Schedulers & Queues', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Scheduler', questionText: 'The part of the operating system that makes CPU scheduling decisions is called the ________.', explanation: 'The scheduler chooses which process should execute next.', hints: ['Starts with S.', 'Decides next process.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'Schedulers & Queues', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Job queue|Job', questionText: 'The queue that contains all processes in the system is called the ________.', explanation: 'Processes enter the job queue when they enter the system.', hints: ['Two words: first is Job.', 'Job queue.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'Schedulers & Queues', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Short-term|Short term', questionText: 'The ________ scheduler selects a process from the ready queue and allocates the CPU.', explanation: 'It is also called the CPU scheduler.', hints: ['Runs most frequently.', 'Short-term.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'Schedulers & Queues', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Multiprogramming', questionText: 'The number of processes present in main memory at a particular time is called the degree of ________.', explanation: 'It measures how many processes are in main memory.', hints: ['Increased by long-term scheduler.', 'Starts with Multi...'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'First Come First Served|First-Come First-Served', questionText: 'FCFS stands for ________.', explanation: 'The process that arrives first executes first.', hints: ['Four words.', 'First Come First Served.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'SRTF (Shortest Remaining Time First)|Shortest Remaining Time First|SRTF', questionText: 'The preemptive version of SJF is called ________.', explanation: 'It selects the process with the shortest remaining execution time.', hints: ['Four-letter acronym starting with SR...', 'SRTF.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Aging', questionText: 'The technique used to prevent starvation by gradually increasing process priority is called ________.', explanation: 'Aging helps processes that have waited too long receive CPU time.', hints: ['Five letters, starts with A.', 'Aging.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Time quantum (Time slice)|Time quantum|Time slice|Quantum', questionText: 'In Round Robin scheduling, the fixed time allocated to each process is called ________.', explanation: 'Each process receives a limited CPU time before the scheduler moves to another process.', hints: ['Two words: Time ________.', 'Time quantum / Time slice.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'Deadlock & Handling', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Max − Allocation|Max - Allocation', questionText: 'The formula used in Banker’s Algorithm is Need = ________.', explanation: 'Need represents the remaining resources required by a process.', hints: ['Maximum minus currently allocated.', 'Max − Allocation.'], tags: ['os-ch2-2', 'fill-blank'] },
  { topic: 'Deadlock & Handling', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Simultaneously', questionText: 'The four necessary conditions for deadlock must occur ________.', explanation: 'All four conditions must hold at the same time for deadlock to arise.', hints: ['At the exact same time.', 'Starts with Sim...'], tags: ['os-ch2-2', 'fill-blank'] },
  // 10 TRUE / FALSE
  { topic: 'CPU Scheduling Algorithms', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'False', questionText: 'FCFS is a preemptive scheduling algorithm.', explanation: 'FCFS is non-preemptive. A process keeps the CPU until it releases it.', hints: ['Can a newly arrived job interrupt FCFS?', 'No — False.'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'SJF selects the process with the smallest CPU burst time.', explanation: 'SJF gives preference to the process with the shortest CPU burst.', hints: ['Shortest Job First definition.', 'True!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'Schedulers & Queues', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'True', questionText: 'The long-term scheduler increases the degree of multiprogramming.', explanation: 'It brings processes from the job queue into main memory.', hints: ['Loads new processes into RAM.', 'True!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'Schedulers & Queues', questionType: 'TRUE_FALSE', difficulty: 'HARD', marks: 1, correctAnswer: 'False', questionText: 'The medium-term scheduler increases the degree of multiprogramming by swapping processes out of memory.', explanation: 'Swapping processes out of memory decreases the degree of multiprogramming.', hints: ['Removing processes from RAM reduces how many are in RAM.', 'False!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Round Robin scheduling treats processes equally by allocating a time quantum to each process.', explanation: 'Each process gets an opportunity to use the CPU for a fixed time slice.', hints: ['Fixed equal quantum per turn.', 'True!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Aging is used to solve starvation.', explanation: 'Aging increases the priority of processes that wait for a long time.', hints: ['True!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'Deadlock & Handling', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'Deadlock can occur even if one of its four necessary conditions is absent.', explanation: 'According to the lecture, all four necessary conditions must hold simultaneously.', hints: ['All four must be present simultaneously.', 'False!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'Deadlock & Handling', questionType: 'TRUE_FALSE', difficulty: 'HARD', marks: 1, correctAnswer: 'False', questionText: 'A cycle in a Resource Allocation Graph always means deadlock when every resource type has multiple instances.', explanation: 'With multiple resource instances, a cycle may or may not indicate deadlock.', hints: ['Single instance → always deadlock; multiple instances → maybe.', 'False!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'Deadlock & Handling', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Banker’s Algorithm is used for deadlock avoidance.', explanation: 'It checks resource requests to ensure the system remains in a safe state.', hints: ['Avoidance vs Prevention.', 'True!'], tags: ['os-ch2-2', 'true-false'] },
  { topic: 'CPU Scheduling Algorithms', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Multilevel Feedback Queue allows processes to move between different queues.', explanation: 'Processes can move between queues depending on their CPU usage and waiting time.', hints: ['Migration is what distinguishes Feedback Queue.', 'True!'], tags: ['os-ch2-2', 'true-false'] },
  // 5 SHORT ANSWER
  { topic: 'Schedulers & Queues', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, correctAnswer: 'CPU scheduling is the process of selecting a process from the ready queue and allocating the CPU to it for execution.\n\nImportance:\n• Maximizes CPU utilization\n• Maximizes system throughput\n• Minimizes waiting time\n• Minimizes turnaround time\n• Minimizes response time\n• Provides fairness among processes.', questionText: 'Define CPU scheduling and explain its importance.', rubricKeywords: ['ready queue', 'cpu', 'utilization', 'throughput', 'waiting', 'turnaround', 'response', 'fairness'], explanation: 'Include both the definition and the six key scheduling objectives.', hints: ['State how CPU scheduling selects from the ready queue.', 'List which metrics are maximized and which are minimized.'], tags: ['os-ch2-2', 'short-answer'] },
  { topic: 'Schedulers & Queues', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, correctAnswer: 'Long-term scheduler: Selects processes from the job queue and loads them into main memory (increases degree of multiprogramming).\nShort-term scheduler: Selects a ready process and allocates the CPU.\nMedium-term scheduler: Swaps processes out of memory and brings them back later (decreases multiprogramming when swapping out).', questionText: 'Explain the three types of schedulers.', rubricKeywords: ['long-term', 'short-term', 'medium-term', 'job queue', 'ready', 'swaps', 'multiprogramming'], explanation: 'Distinguish their queues, roles, and impact on the degree of multiprogramming.', hints: ['Cover Long-term, Short-term, and Medium-term.', 'Mention swapping and degree of multiprogramming.'], tags: ['os-ch2-2', 'short-answer'] },
  { topic: 'Deadlock & Handling', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, correctAnswer: '1. Mutual Exclusion: A resource can be used by only one process at a time.\n2. Hold and Wait: A process holds at least one resource while waiting for another resource.\n3. No Preemption: A resource cannot be forcibly taken from a process; it must be released voluntarily.\n4. Circular Wait: A group of processes waits for resources in a circular chain.\n\nAll four conditions must occur simultaneously for deadlock to arise.', questionText: 'Explain the four necessary conditions for deadlock.', rubricKeywords: ['mutual exclusion', 'hold and wait', 'no preemption', 'circular wait', 'simultaneously'], explanation: 'All four Coffman conditions must hold at the same time.', hints: ['Name all four conditions and briefly define each.', 'State that all four must hold simultaneously.'], tags: ['os-ch2-2', 'short-answer'] },
  { topic: 'Deadlock & Handling', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, correctAnswer: 'Deadlock Prevention: Prevents deadlock by ensuring that at least one of the four necessary conditions cannot occur.\nDeadlock Avoidance: Examines resource allocation before granting requests to ensure the system does not enter an unsafe state.\n\nExample: Banker’s Algorithm is a deadlock avoidance algorithm.', questionText: 'What is the difference between deadlock prevention and deadlock avoidance?', rubricKeywords: ['prevention', 'avoidance', 'condition', 'unsafe', 'safe state', 'banker'], explanation: 'Prevention eliminates a necessary condition structurally; Avoidance dynamically checks requests for safe states.', hints: ['Structural elimination vs dynamic state checking.', 'Give Banker’s Algorithm as the avoidance example.'], tags: ['os-ch2-2', 'short-answer'] },
  { topic: 'Deadlock & Handling', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, correctAnswer: 'Prevention: Structurally prevents at least one necessary deadlock condition.\nAvoidance: Checks resource allocation to maintain a safe state.\nDetection and Recovery: Allows deadlock to occur, detects it, and then takes recovery action.\nDeadlock Ignorance (Ostrich Algorithm): Assumes deadlocks are rare and does not actively handle them.', questionText: 'Explain the difference between deadlock prevention, avoidance, detection and recovery, and ignorance.', rubricKeywords: ['prevention', 'avoidance', 'detection', 'recovery', 'ignorance', 'ostrich', 'safe'], explanation: 'Know all four handling strategies and mention Ostrich Algorithm for ignorance.', hints: ['Define all four methods distinctly.', 'Mention the Ostrich Algorithm.'], tags: ['os-ch2-2', 'short-answer'] },
];

// ===================== OS CH 4: DEVICE MANAGEMENT NOTE =====================
const OS_CH4_NOTE = {
  title: 'Device Management',
  subtitle: 'Exam revision notes covering device drivers, block vs character devices, device controllers, peripheral sharing, serial/parallel, buffering, DMA steps, and failure recovery.',
  estimatedMin: 20,
  sectionsJson: [
    {
      id: 'ch4-overview',
      badge: 'Section 1',
      title: 'Device Management, Drivers & Controllers',
      summary: 'Device management controls all I/O devices (keyboard, mouse, printer, scanner, HDD, USB, magnetic tape) via software drivers and hardware controllers.',
      flow: {
        title: 'OS-to-Hardware Communication Chain',
        direction: 'horizontal',
        steps: [
          { label: 'Application / OS', detail: 'Tracks devices, decides who gets a device and for how long, allocates & deallocates efficiently.' },
          { label: 'Device Driver', badge: 'SW', detail: 'Device-specific software module enabling the OS to control a particular device (e.g., printer driver).' },
          { label: 'Device Controller', badge: 'HW', detail: 'Interface between the OS and I/O hardware over the system bus. The OS almost always interacts with the controller, NOT directly with the device.' },
          { label: 'I/O Device', detail: 'Physical peripheral receiving/sending data.' },
        ],
      },
      keyPoints: [
        'OS functions: Track all devices via I/O controller, decide assignment & duration, connect devices to programs efficiently, allocate & deallocate.',
      ],
    },
    {
      id: 'ch4-types',
      badge: 'Section 2',
      title: 'Block vs Character Devices',
      tables: [
        {
          headers: ['Block Device', 'Character Device'],
          rows: [
            ['Stores data in fixed-size addressable blocks', 'Transmits/accepts a stream of characters'],
            ['Blocks can be read/written independently', 'Characters are not individually addressable'],
            ['Supports seek operations', 'No seek operation'],
            ['Examples: HDD, CD-ROM, USB stick', 'Examples: Printer, mouse, network interface'],
          ],
        },
      ],
    },
    {
      id: 'ch4-peripherals',
      badge: 'Section 3',
      title: 'Peripheral Devices: Dedicated, Shared & Virtual',
      tables: [
        {
          headers: ['Dedicated', 'Shared', 'Virtual'],
          rows: [
            ['Assigned to 1 process at a time', 'Multiple processes share via interleaved requests', 'Dedicated device made shareable via software'],
            ['Exclusive assignment; others wait', 'Organized concurrent request handling', 'Useful in multi-user environments'],
            ['Scanner, printer, tape drive, floppy', 'Hard disk', 'Printer with spooling (queued on disk)'],
          ],
        },
      ],
      callout: {
        tone: 'tip',
        title: 'Printer Spooling',
        content: 'Spooling redirects print jobs to a disk queue so multiple users/processes can submit printing concurrently on a normally dedicated printer.',
      },
    },
    {
      id: 'ch4-serial-parallel',
      badge: 'Section 4',
      title: 'Serial vs Parallel Transmission',
      tables: [
        {
          headers: ['Serial Devices', 'Parallel Devices'],
          rows: [
            ['One bit at a time', 'Multiple bits simultaneously'],
            ['Single communication channel', 'Multiple communication channels'],
            ['Generally slower, fewer wires', 'Traditionally faster, more wires'],
            ['Cheaper, simpler, long distances', 'Bulkier and more expensive'],
            ['Computer → Modem', 'Traditional Computer → Printer'],
          ],
        },
      ],
    },
    {
      id: 'ch4-buffering',
      badge: 'Section 5',
      title: 'Buffering: Single, Double & Circular',
      summary: 'A buffer is temporary main memory used during transfers to solve (1) speed mismatch, (2) different transfer sizes, and (3) copy semantics.',
      tables: [
        {
          headers: ['Single Buffering', 'Double Buffering', 'Circular Buffering'],
          rows: [
            ['1 buffer', '2 buffers (buffer swapping)', 'More than 2 buffers in a cycle'],
            ['Sender waits until buffer empties', 'Sender fills one while receiver reads the other', 'Continuous overlapping transfer'],
            ['Simplest approach', 'Simultaneous send & receive', 'Higher transfer rate than double buffering'],
          ],
        },
      ],
    },
    {
      id: 'ch4-dma',
      badge: 'Section 6',
      title: 'Direct Memory Access (DMA) Operation',
      summary: 'DMA allows hardware devices (disk controllers, GPUs, NICs, sound cards) to transfer data directly to/from memory without continuous CPU involvement.',
      flow: {
        title: 'Complete 9-Step DMA Transfer Flow (Click each step)',
        direction: 'horizontal',
        steps: [
          { label: '1. Program DMA', detail: 'CPU sets DMA controller registers: byte count, memory address, device address, direction.' },
          { label: '2. Issue Command', detail: 'CPU issues I/O command to the disk/device controller.' },
          { label: '3. Read Request', detail: 'DMA controller initiates read request over the system bus.' },
          { label: '4. Transfer Data', detail: 'Data transfers directly between device and main memory (CPU is free!).' },
          { label: '5. Ack & Advance', detail: 'Controller sends ack; DMA increments memory address & decrements byte count.' },
          { label: '6. Interrupt CPU', badge: 'Done', detail: 'When byte count reaches 0, DMA interrupts the CPU to signal completion.' },
        ],
      },
      callout: {
        tone: 'trap',
        title: 'Most Common DMA Exam Question',
        content: 'CPU configures the transfer and starts it; the DMA controller executes the transfer independently and interrupts the CPU ONLY when finished.',
      },
    },
    {
      id: 'ch4-recovery',
      badge: 'Section 7',
      title: 'Recovery from Failure & Key Differences',
      keyPoints: [
        'Device recovery restores devices made inoperable by an incorrect or damaged storage state.',
        'Methods: bootable recovery assist media, bootable backup media, or restoring the OS to a known working point.',
      ],
      tables: [
        {
          headers: ['Pair', 'Key Distinction (Self-Test)'],
          selfTest: true,
          rows: [
            ['Block vs Character', 'Fixed-size blocks vs character streams'],
            ['Dedicated vs Shared', 'One process vs multiple interleaved processes'],
            ['Virtual vs Dedicated', 'Software-managed sharing vs exclusive use'],
            ['Serial vs Parallel', 'One bit at a time vs multiple bits simultaneously'],
            ['Single / Double / Circular', '1 buffer / 2 buffers / >2 buffers'],
            ['CPU vs DMA controller', 'CPU configures; DMA performs transfer'],
          ],
        },
      ],
    },
    {
      id: 'ch4-checklist',
      badge: 'Revision Progress',
      title: 'Chapter 4 Quick Revision Checklist',
      checklist: [
        'Definition and functions of device management',
        'Device drivers',
        'Block and character devices',
        'Device controller',
        'Dedicated, shared, and virtual devices',
        'Serial and parallel devices',
        'Definition and purpose of buffering',
        'Single buffering',
        'Double buffering',
        'Circular buffering',
        'DMA definition and advantages',
        'DMA operation steps',
        'Recovery from failure',
      ],
    },
  ] satisfies NoteSection[],
};

// ===================== OS CH 5: FULL UPGRADED NOTE =====================
const OS_CH5_FULL_NOTE = {
  title: 'File Systems',
  subtitle: 'Complete exam notes covering files, 7 attributes, 9 operations, 4 file organizations, 3 directory structures, partitioning/mounting/VFS, disk access time, and FCFS/SSTF/SCAN/C-SCAN scheduling.',
  estimatedMin: 30,
  sectionsJson: [
    {
      id: 'ch5-file-attrs',
      badge: 'Sections 1–2',
      title: 'Files, Types & Seven File Attributes',
      summary: 'A file is a collection of related information recorded on secondary storage and treated as a single entity (.txt, .docx, .pdf, .jpg, .mp3, .mp4, .exe).',
      tables: [
        {
          caption: 'Seven Important File Attributes',
          headers: ['Attribute', 'Description'],
          rows: [
            ['Name', 'Human-readable name of the file'],
            ['Identifier', 'Unique number or tag identifying the file inside the file system'],
            ['Type', 'Specifies the format/type of the file'],
            ['Location', 'Pointer to the file’s location on storage device'],
            ['Size', 'Current size of the file'],
            ['Protection', 'Controls who can read, write, or execute the file'],
            ['Time, Date & User ID', 'Used for protection, security, and usage monitoring'],
          ],
        },
      ],
    },
    {
      id: 'ch5-ops',
      badge: 'Sections 3–4',
      title: 'File System & Nine File Operations',
      summary: 'The file system manages how files are stored, retrieved, named, and organized on HDD, SSD, and USB drives.',
      tables: [
        {
          headers: ['Operation', 'Meaning'],
          rows: [
            ['Create', 'Creates a new file'],
            ['Delete', 'Removes a file'],
            ['Open', 'Opens an existing file so a process can operate on it'],
            ['Close', 'Ends current process access until reopened'],
            ['Read', 'Reads all or part of file data'],
            ['Write', 'Adds new data OR changes existing data'],
            ['Rename', 'Changes the file name'],
            ['Append', 'Adds data ONLY to the end of a file'],
            ['Seek', 'Repositions file pointer to a specific location'],
          ],
        },
      ],
    },
    {
      id: 'ch5-org',
      badge: 'Section 5',
      title: 'Four File Organization Methods',
      tables: [
        {
          headers: ['Method', 'How Stored / Accessed', 'Key Pros & Cons'],
          rows: [
            ['Sequential', 'Sorted order by key field', 'Supports binary search · still may access multiple records'],
            ['Random / Direct', 'Stored randomly; key determines address', 'Quick direct retrieval · variable sizes allowed'],
            ['Serial', 'One after another, NO particular order', 'Simple & cheap (magnetic tapes) · inter-record gaps & slow'],
            ['Indexed-Sequential', 'Sequential + auxiliary index', 'Fast lookup even for large data · extra storage for index'],
          ],
        },
      ],
    },
    {
      id: 'ch5-dirs',
      badge: 'Sections 6–7',
      title: 'Directory Structures & Objectives',
      summary: 'Directories support search, create, delete, list, rename, and traverse operations with 5 objectives: efficiency, naming convenience, same name across users, multiple names, and grouping.',
      tables: [
        {
          headers: ['Single-Level', 'Two-Level', 'Tree-Structured'],
          rows: [
            ['One directory for ALL users', 'Separate directory per user', 'Hierarchical directories w/ subdirectories'],
            ['Naming conflicts occur', 'Same filename allowed for different users', 'Organized logically with working directory'],
            ['Grouping problems', 'No grouping capability', 'Full grouping & efficient searching'],
          ],
        },
      ],
    },
    {
      id: 'ch5-lifecycle',
      badge: 'Sections 8–9',
      title: 'Partitioning, Mounting, Unmounting & VFS',
      flow: {
        title: 'Storage & Mounting Lifecycle',
        direction: 'horizontal',
        steps: [
          { label: 'Partition', detail: 'Logical division of a hard disk tracked by a partition table; formatted with NTFS or Ext4.' },
          { label: 'Mount', detail: 'OS accesses device, recognizes FS, reads metadata, registers at a VFS mount point.' },
          { label: 'VFS', detail: 'Abstraction layer exposing one common system-call API across heterogeneous local/network file systems.' },
          { label: 'Unmount', detail: 'Stops access, writes remaining queued data, refreshes metadata, enables safe removal.' },
        ],
      },
    },
    {
      id: 'ch5-disk-access',
      badge: 'Section 10',
      title: 'Disk Access Time Components',
      callout: {
        tone: 'formula',
        title: 'Total Disk Access Time',
        content: 'T_access = Ts (Seek Time) + Tr (Rotational Latency) + Tt (Transfer Time) + Tc (Controller Time)',
      },
      tables: [
        {
          headers: ['Component', 'Meaning'],
          rows: [
            ['Seek Time (Ts)', 'Moving disk arm to the specified track'],
            ['Rotational Latency (Tr)', 'Waiting for desired sector to rotate under read/write head'],
            ['Transfer Time (Tt)', 'Transferring bytes (depends on rotation speed & byte count)'],
            ['Controller Time (Tc)', 'I/O command processing, buffering, request queuing, error correction'],
          ],
        },
      ],
    },
    {
      id: 'ch5-scheduling',
      badge: 'Sections 11–12',
      title: 'Disk Scheduling Algorithms & Worked Examples',
      callout: {
        tone: 'formula',
        title: 'Total Head Movement Formula',
        content: 'Total Movement = Σ |Next Position − Current Position|',
      },
      tables: [
        {
          headers: ['Algorithm', 'Rule', 'Key Note'],
          rows: [
            ['FCFS', 'Serve in arrival order', 'Fair, no indefinite postponement; poor seek optimization'],
            ['SSTF', 'Closest request to current head', 'Low avg seek & higher throughput; can cause starvation'],
            ['SCAN (Elevator)', 'Sweep one way, reverse at disk end', 'Services requests in BOTH directions'],
            ['C-SCAN', 'Sweep one way, jump to opposite end', 'Circular; services in ONE direction only'],
          ],
        },
      ],
      splitCards: [
        {
          title: 'FCFS Worked Example',
          subtitle: 'Head = 50 · (82, 170, 43, 140, 24, 16, 190)',
          points: ['32 + 88 + 127 + 97 + 116 + 8 + 174', 'Total Head Movement = 642 tracks'],
          accent: 'neutral',
        },
        {
          title: 'SSTF Worked Example',
          subtitle: 'Head = 50 · Order: 43→24→16→82→140→170→190',
          points: ['7 + 19 + 8 + 66 + 58 + 30 + 20', 'Total Head Movement = 208 tracks'],
          accent: 'gold',
        },
      ],
    },
    {
      id: 'ch5-checklist',
      badge: 'Revision Progress',
      title: 'Chapter 5 Quick Revision Checklist',
      checklist: [
        'File definition and file types',
        'Seven file attributes',
        'File system definition',
        'Nine file operations',
        'Sequential organization',
        'Random/direct organization',
        'Serial organization',
        'Indexed-sequential organization',
        'Directory operations',
        'Single-level directory',
        'Two-level directory',
        'Tree-structured directory',
        'Partitioning',
        'Mounting and unmounting',
        'Virtual File System',
        'Disk access time components',
        'FCFS algorithm',
        'SSTF algorithm',
        'SCAN algorithm',
        'C-SCAN algorithm',
        'Disk scheduling calculations',
      ],
    },
  ] satisfies NoteSection[],
};

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'student@examforge.local' } });
  if (!user) throw new Error('Demo user not found.');
  const osCourse = await prisma.course.findFirst({ where: { userId: user.id, title: 'OS' } });
  if (!osCourse) throw new Error('OS course not found.');

  // 1. OS Chapter 2 (Part II): CPU Scheduling and Deadlock
  let ch2p2 = await prisma.chapter.findFirst({
    where: { courseId: osCourse.id, title: 'Chapter 2: CPU Scheduling and Deadlock (Part II)' },
  });
  if (!ch2p2) {
    ch2p2 = await prisma.chapter.create({
      data: {
        courseId: osCourse.id,
        title: 'Chapter 2: CPU Scheduling and Deadlock (Part II)',
        description: 'Scheduling queues, 3 schedulers, FCFS/SJF/SRTF/Priority/RR/Multilevel algorithms, deadlock conditions, RAG, Banker’s Algorithm, and recovery.',
        orderIndex: 2,
      },
    });
  } else {
    ch2p2 = await prisma.chapter.update({ where: { id: ch2p2.id }, data: { orderIndex: 2 } });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch2p2.id },
    create: { chapterId: ch2p2.id, ...OS_CH2_PART2_NOTE },
    update: { ...OS_CH2_PART2_NOTE },
  });

  const existingP2Qs = await prisma.question.count({ where: { chapterId: ch2p2.id } });
  if (existingP2Qs < 45) {
    if (existingP2Qs > 0) await prisma.question.deleteMany({ where: { chapterId: ch2p2.id } });
    const topics = [...new Set(OS_CH2_PART2_QUESTIONS.map((q) => q.topic))];
    const tMap = new Map<string, string>();
    for (let i = 0; i < topics.length; i += 1) {
      let t = await prisma.topic.findFirst({ where: { chapterId: ch2p2.id, title: topics[i] } });
      if (!t) t = await prisma.topic.create({ data: { chapterId: ch2p2.id, title: topics[i], orderIndex: i } });
      tMap.set(topics[i], t.id);
    }

    for (const q of OS_CH2_PART2_QUESTIONS) {
      await prisma.question.create({
        data: {
          userId: user.id,
          courseId: osCourse.id,
          chapterId: ch2p2.id,
          topicId: tMap.get(q.topic)!,
          questionText: q.questionText,
          questionType: q.questionType as QuestionType,
          difficulty: q.difficulty as Difficulty,
          marks: q.marks,
          correctAnswer: q.correctAnswer,
          rubricKeywordsJson: q.rubricKeywords ?? undefined,
          explanation: q.explanation,
          explanationMetaJson: {
            whyCorrect: q.explanation,
            whyOthersIncorrect:
              q.options?.filter((o) => !o.isCorrect).map((o) => ({ option: `${o.label}. ${o.text}`, reason: 'Does not match OS-CH-2-2 lecture definition.' })) ?? [],
            conceptExplanation: `Topic: ${q.topic}.`,
            relatedConcepts: q.tags,
            recommendedRevisionTopic: q.topic,
            sourceGrounded: true,
          } as never,
          answerProvenance: 'VERIFIED_SOURCE',
          tags: q.tags,
          options: q.options
            ? { create: q.options.map((o, idx) => ({ label: o.label, text: o.text, isCorrect: o.isCorrect, orderIndex: idx })) }
            : undefined,
          hints: { create: q.hints.map((content, idx) => ({ level: idx + 1, content, isAiGenerated: false })) },
        },
      });
    }
    console.log(`[seed] Inserted ${OS_CH2_PART2_QUESTIONS.length} questions into Ch 2 Part II.`);
  }

  // 2. OS Chapter 4: Device Management (full interactive note)
  let ch4 = await prisma.chapter.findFirst({
    where: { courseId: osCourse.id, title: 'Chapter 4: Device Management' },
  });
  if (!ch4) {
    ch4 = await prisma.chapter.create({
      data: {
        courseId: osCourse.id,
        title: 'Chapter 4: Device Management',
        description: 'Device drivers, block vs character devices, controllers, dedicated/shared/virtual peripherals, serial/parallel, buffering, DMA, and recovery.',
        orderIndex: 3,
      },
    });
  } else {
    ch4 = await prisma.chapter.update({ where: { id: ch4.id }, data: { orderIndex: 3 } });
  }
  await prisma.studyNote.upsert({
    where: { chapterId: ch4.id },
    create: { chapterId: ch4.id, ...OS_CH4_NOTE },
    update: { ...OS_CH4_NOTE },
  });

  // 3. OS Chapter 5: File Systems — upgrade interactive note & set orderIndex 4
  const ch5 = await prisma.chapter.findFirst({
    where: { courseId: osCourse.id, title: 'Chapter 5: File Systems' },
  });
  if (ch5) {
    await prisma.chapter.update({ where: { id: ch5.id }, data: { orderIndex: 4 } });
    await prisma.studyNote.upsert({
      where: { chapterId: ch5.id },
      create: { chapterId: ch5.id, ...OS_CH5_FULL_NOTE },
      update: { ...OS_CH5_FULL_NOTE },
    });
  }

  // Summary check
  const osChapters = await prisma.chapter.findMany({
    where: { courseId: osCourse.id },
    orderBy: { orderIndex: 'asc' },
    include: { _count: { select: { questions: true, notes: true } } },
  });
  console.log('[seed] Final OS Chapters:');
  for (const ch of osChapters) {
    console.log(`  [${ch.orderIndex}] ${ch.title} — ${ch._count.questions} Qs, ${ch._count.notes} Note`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
