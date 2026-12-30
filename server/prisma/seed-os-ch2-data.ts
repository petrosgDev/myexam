import type { NoteSection } from './seed-os-ch1-data.js';

export const OS_CH2_NOTE = {
  title: 'Processes and Process Management (Part I)',
  subtitle: 'Interactive exam notes covering process concepts, 5 states, PCB, context switching, threads, IPC, synchronization, race conditions, and critical sections.',
  estimatedMin: 25,
  sectionsJson: [
    {
      id: 'ch2-concept',
      badge: 'Section 1',
      title: 'Program vs Process & Memory Layout',
      summary: 'A program is a passive file of instructions on disk; a process is a program in execution loaded into main memory.',
      splitCards: [
        { title: 'Program', subtitle: 'Passive Entity', points: ['Set of instructions on secondary storage (e.g. chrome.exe)', 'Does not execute by itself', 'One program can spawn many processes'], accent: 'neutral' },
        { title: 'Process', subtitle: 'Active Entity', points: ['Program in execution in main memory', 'Basic unit of work with virtual CPU', 'Real CPU switches rapidly between processes'], accent: 'gold' },
      ],
      flow: {
        title: 'Five Memory Segments of a Process (E-S-H-D-T)',
        direction: 'vertical',
        steps: [
          { label: 'Environment', badge: 'E', detail: 'Process environment variables and startup information.' },
          { label: 'Stack', badge: 'S', detail: 'Temporary data: local variables, function parameters, and return addresses.' },
          { label: 'Heap', badge: 'H', detail: 'Memory dynamically allocated at runtime.' },
          { label: 'Data', badge: 'D', detail: 'Initialized global and static variables.' },
          { label: 'Text (Code)', badge: 'T', detail: 'Executable program instructions.' },
        ],
      },
      callout: {
        tone: 'memory',
        title: 'Memory Trick: E-S-H-D-T',
        content: 'Environment → Stack → Heap → Data → Text. Remember the 5 OS process management responsibilities: Create/terminate, Schedule, Allocate resources, Synchronize, Communicate.',
      },
    },
    {
      id: 'ch2-concurrency',
      badge: 'Section 2',
      title: 'Types of Processes & Concurrency',
      tables: [
        {
          caption: 'True Concurrency vs Apparent Concurrency',
          headers: ['True Concurrency (Multiprocessing)', 'Apparent Concurrency (Multiprogramming)'],
          rows: [
            ['Multiple processors / cores', 'Single processor (uniprocessor)'],
            ['Two or more execute simultaneously', 'CPU switches rapidly between processes'],
            ['Real parallelism', 'Pseudo-parallelism (illusion of parallel run)'],
          ],
        },
      ],
      callout: {
        tone: 'trap',
        title: 'Common Exam Trap',
        content: 'Sequential processes run one after another (at most 1 running). Multiprocessing = real parallelism. Multiprogramming = apparent parallelism.',
      },
    },
    {
      id: 'ch2-states',
      badge: 'Section 3',
      title: 'Five Process States & Transitions',
      flow: {
        title: 'Interactive Process Lifecycle (Click any state)',
        direction: 'horizontal',
        steps: [
          { label: 'New', sublabel: 'Created', detail: 'Process is being created (system boot, parent fork, user request, or batch job).' },
          { label: 'Ready', sublabel: 'In Queue', detail: 'Admitted and waiting for CPU allocation. Also reached from Running (time slice/preempt) or Waiting (I/O complete).' },
          { label: 'Running', sublabel: 'On CPU', detail: 'CPU is actively executing instructions. Leaves to Waiting (I/O), Ready (quantum expired), or Terminated.' },
          { label: 'Waiting', sublabel: 'Blocked', detail: 'Waiting for an event such as I/O completion or resource availability.' },
          { label: 'Terminated', sublabel: 'Finished', detail: 'Execution ended: normal exit, error exit, I/O failure, fatal error (div/0), or killed by another process.' },
        ],
      },
      tables: [
        {
          caption: 'Key State Transitions to Memorize',
          headers: ['Transition', 'Cause / Trigger'],
          rows: [
            ['New → Ready', 'Process is admitted by OS'],
            ['Ready → Running', 'CPU is assigned by scheduler'],
            ['Running → Waiting', 'Requests I/O or another unavailable resource'],
            ['Waiting → Ready', 'I/O or required event completes'],
            ['Running → Ready', 'Time slice ends or higher-priority process arrives'],
            ['Running → Terminated', 'Process finishes execution or exits/fails'],
          ],
        },
      ],
    },
    {
      id: 'ch2-zombie-orphan',
      badge: 'Section 4',
      title: 'Zombie vs Orphan Processes',
      tables: [
        {
          headers: ['Zombie Process', 'Orphan Process'],
          rows: [
            ['Child has FINISHED execution', 'Child is still running (or may continue running)'],
            ['Parent has NOT acknowledged exit status', 'Parent process NO longer exists'],
            ['Entry remains in the process table', 'Parent-child relationship is lost (intentional or crash)'],
          ],
        },
      ],
    },
    {
      id: 'ch2-pcb',
      badge: 'Section 5',
      title: 'Process Control Block (PCB) & Context Switching',
      summary: 'PCB is the OS data structure representing a process in protected memory; created on birth, released on termination.',
      tables: [
        {
          caption: 'Six Core PCB Attributes',
          headers: ['Attribute', 'Purpose'],
          rows: [
            ['Process ID (PID)', 'Unique identifier for each process'],
            ['Program Counter', 'Address of the next instruction to execute'],
            ['Process State', 'Current state (new, ready, running, waiting, etc.)'],
            ['CPU Registers', 'Hold working data generated during execution'],
            ['Process Priority', 'Used by the scheduler to pick execution order'],
            ['List of Open Files', 'Tracks files open for reading and writing'],
          ],
        },
      ],
      flow: {
        title: 'Context Switch Flow (Overhead: No Useful Work)',
        direction: 'horizontal',
        steps: [
          { label: 'Running P1', detail: 'CPU executes instructions of process P1.' },
          { label: 'Suspend P1', detail: 'Kernel interrupts/suspends P1 execution.' },
          { label: 'Save to PCB1', detail: 'Saves registers, PC, and state into P1’s PCB.' },
          { label: 'Load PCB2', detail: 'Restores saved state from ready process P2’s PCB.' },
          { label: 'Running P2', detail: 'CPU resumes P2. Disadvantage: time spent switching does zero app work.' },
        ],
      },
    },
    {
      id: 'ch2-threads',
      badge: 'Section 6',
      title: 'Threads: User-Level vs Kernel-Level',
      summary: 'A thread is a lightweight process / single point of execution. Each thread owns its ID, Program Counter, Registers, and Stack — while sharing Code, Data, and OS resources with sibling threads.',
      tables: [
        {
          caption: 'User-Level Threads (ULT) vs Kernel-Level Threads (KLT)',
          headers: ['User-Level Threads (ULT)', 'Kernel-Level Threads (KLT)'],
          rows: [
            ['Managed by user thread library', 'Managed directly by the OS kernel'],
            ['Kernel is UNAWARE of them', 'Kernel is AWARE of them'],
            ['Faster to create and manage', 'Slower to create & manage (requires TCB)'],
            ['No kernel-mode privilege needed to switch', 'Involves kernel mode transitions'],
            ['Blocking syscall can block process threads', 'Kernel schedules another thread if one blocks'],
          ],
        },
        {
          caption: 'Processes vs Threads',
          headers: ['Processes (Heavyweight)', 'Threads (Lightweight)'],
          rows: [
            ['Independent; separate address spaces', 'Share process address space (code + data)'],
            ['More resources & slower create/terminate', 'Fewer resources & faster create/terminate'],
            ['Need IPC to exchange data', 'Can share data directly within process'],
          ],
        },
      ],
    },
    {
      id: 'ch2-ipc',
      badge: 'Section 7',
      title: 'Interprocess Communication (IPC)',
      summary: 'Enables separate cooperating processes to exchange information for sharing, speed-up, modularity, and convenience.',
      splitCards: [
        { title: 'Shared Memory Model', subtitle: 'Fast direct region', points: ['Cooperating processes share a memory region', 'Exchange data by reading/writing directly in shared space'], accent: 'gold' },
        { title: 'Message Passing Model', subtitle: 'Send / Receive', points: ['Direct: Send(P, msg) / Receive(Q, msg)', 'Indirect: via Mailbox mediator send(A, msg) / receive(A, msg)'], accent: 'dark' },
      ],
      tables: [
        {
          caption: 'Synchronous vs Asynchronous Communication',
          headers: ['Synchronous (Blocking)', 'Asynchronous (Non-blocking)'],
          rows: [
            ['Sender or receiver may wait (block)', 'Sender or receiver does NOT wait'],
            ['Blocking send waits until received by peer/mailbox', 'Non-blocking send continues executing immediately'],
            ['Blocking receive waits until message arrives', 'Non-blocking receive returns message or null'],
          ],
        },
      ],
    },
    {
      id: 'ch2-sync',
      badge: 'Section 8',
      title: 'Synchronization, Race Conditions & Critical Section',
      summary: 'Cooperating processes share resources and therefore require synchronization to prevent interference and maintain consistency.',
      flow: {
        title: 'From Shared Data to Mutual Exclusion',
        direction: 'horizontal',
        steps: [
          { label: 'Cooperating Processes', detail: 'Processes that can affect or be affected by each other through shared resources.' },
          { label: 'Critical Section', detail: 'Code region accessing/modifying common variables, tables, or files.' },
          { label: 'Race Condition', detail: 'Unpredictable result when multiple processes modify shared data simultaneously.' },
          { label: 'Mutual Exclusion', detail: 'Ensures AT MOST ONE process executes inside its critical section at a time.' },
        ],
      },
      callout: {
        tone: 'trap',
        title: 'Remember These Three Definitions',
        content: 'Critical section = Code touching shared resources · Race condition = Unpredictable output from concurrent access · Mutual exclusion = Only 1 process inside critical section at once.',
      },
    },
    {
      id: 'ch2-sheet',
      badge: 'Section 9',
      title: 'Exam Comparison Self-Test Sheet',
      summary: 'Click "Hide Answers" to drill every key Chapter 2 contrast.',
      tables: [
        {
          headers: ['Comparison', 'Key Distinction'],
          selfTest: true,
          rows: [
            ['Program vs Process', 'Passive vs Active'],
            ['Multiprocessing vs Multiprogramming', 'Real vs Apparent parallelism'],
            ['Zombie vs Orphan', 'Terminated child awaiting parent ack vs Child whose parent exited'],
            ['Stack vs Heap', 'Locals/params/return addr vs Dynamic runtime allocation'],
            ['User vs Kernel Thread', 'Thread library (kernel unaware) vs OS kernel (TCB)'],
            ['Direct vs Indirect IPC', 'Process name specified vs Mailbox mediator'],
            ['Blocking vs Non-blocking', 'Waits vs Continues without waiting'],
            ['Race Condition vs Mutual Exclusion', 'Unpredictable shared result vs Exclusive CS access'],
          ],
        },
      ],
    },
    {
      id: 'ch2-checklist',
      badge: 'Revision Progress',
      title: 'Chapter 2 Revision Order',
      checklist: [
        'Program vs Process and 5 memory segments (E-S-H-D-T)',
        'Process types and five process states + transitions',
        'Process creation (4) and termination (5) causes',
        'Zombie vs Orphan processes',
        'PCB attributes and Context Switching overhead',
        'User-level vs Kernel-level threads',
        'Processes vs Threads comparison',
        'IPC models, direct vs indirect, blocking vs non-blocking',
        'Process Synchronization and Race Conditions',
        'Critical Section and Mutual Exclusion',
      ],
    },
  ] satisfies NoteSection[],
};

export const OS_CH2_QUESTIONS = [
  // 20 MCQ
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'What is a process?', options: [{ label: 'A', text: 'A program stored on a hard disk', isCorrect: false }, { label: 'B', text: 'A program in execution', isCorrect: true }, { label: 'C', text: 'A collection of files', isCorrect: false }, { label: 'D', text: 'An operating system', isCorrect: false }], explanation: 'A process is a program that has been loaded into main memory and is currently executing.', hints: ['Distinguish passive stored instructions from active execution.', 'Loaded into main memory and running.', 'A program in execution.'], tags: ['os-ch2', 'process'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'C', questionText: 'A program is sometimes referred to as a:', options: [{ label: 'A', text: 'Active entity', isCorrect: false }, { label: 'B', text: 'Running entity', isCorrect: false }, { label: 'C', text: 'Passive entity', isCorrect: true }, { label: 'D', text: 'Dynamic entity', isCorrect: false }], explanation: 'A program is passive because it is stored on secondary storage and does not execute until loaded into memory.', hints: ['Process = active; Program = ?.', 'Stored inertly on disk.', 'Passive entity.'], tags: ['os-ch2', 'process'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following is NOT one of the five segments of a process in memory?', options: [{ label: 'A', text: 'Stack', isCorrect: false }, { label: 'B', text: 'Heap', isCorrect: false }, { label: 'C', text: 'Data', isCorrect: false }, { label: 'D', text: 'CPU', isCorrect: true }], explanation: 'The five segments are Environment, Stack, Heap, Data, and Text (code).', hints: ['Use the acronym E-S-H-D-T.', 'Which option is a hardware unit rather than memory?', 'CPU is not a memory segment.'], tags: ['os-ch2', 'memory-layout'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which memory segment contains local variables and function parameters?', options: [{ label: 'A', text: 'Heap', isCorrect: false }, { label: 'B', text: 'Stack', isCorrect: true }, { label: 'C', text: 'Text', isCorrect: false }, { label: 'D', text: 'Data', isCorrect: false }], explanation: 'The stack stores temporary data, including function parameters, return addresses, and local variables.', hints: ['Think of function call frames pushed and popped.', 'Heap is dynamic malloc/new; Text is code.', 'Stack.'], tags: ['os-ch2', 'memory-layout'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which memory segment is used for dynamically allocated memory?', options: [{ label: 'A', text: 'Stack', isCorrect: false }, { label: 'B', text: 'Text', isCorrect: false }, { label: 'C', text: 'Heap', isCorrect: true }, { label: 'D', text: 'Data', isCorrect: false }], explanation: 'The heap contains memory dynamically allocated to a process during runtime.', hints: ['Memory requested via new/malloc during runtime.', 'Contrast with Stack (local vars) and Data (globals).', 'Heap.'], tags: ['os-ch2', 'memory-layout'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following is NOT an operating system process-management activity?', options: [{ label: 'A', text: 'Creating and terminating processes', isCorrect: false }, { label: 'B', text: 'Scheduling processes', isCorrect: false }, { label: 'C', text: 'Allocating resources', isCorrect: false }, { label: 'D', text: 'Designing computer hardware', isCorrect: true }], explanation: 'Process management involves creating, scheduling, allocating resources, synchronization, and communication.', hints: ['Recall the 5 OS process management responsibilities.', 'An OS manages software, not silicon design.', 'Designing computer hardware.'], tags: ['os-ch2', 'process'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is true concurrency?', options: [{ label: 'A', text: 'Processes execute one after another.', isCorrect: false }, { label: 'B', text: 'Processes execute simultaneously in a multiprocessor environment.', isCorrect: true }, { label: 'C', text: 'Processes share one CPU through switching.', isCorrect: false }, { label: 'D', text: 'Only one process can exist in memory.', isCorrect: false }], explanation: 'True concurrency, or multiprocessing, allows two or more processes to execute simultaneously using multiple processors.', hints: ['Contrast real parallelism vs apparent switching.', 'Requires more than one processor.', 'Simultaneous execution in a multiprocessor environment.'], tags: ['os-ch2', 'concurrency'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'What is apparent concurrency?', options: [{ label: 'A', text: 'Multiple processors execute processes simultaneously.', isCorrect: false }, { label: 'B', text: 'Processes execute without an operating system.', isCorrect: false }, { label: 'C', text: 'A single processor switches rapidly between processes.', isCorrect: true }, { label: 'D', text: 'Processes execute only after termination.', isCorrect: false }], explanation: 'Apparent concurrency is achieved through multiprogramming, where rapid CPU switching creates the illusion of parallel execution.', hints: ['Pseudo-parallelism on a uniprocessor.', 'Gives the illusion of simultaneous execution.', 'Rapid switching on one CPU.'], tags: ['os-ch2', 'concurrency'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'D', questionText: 'Which process state means that a process is waiting for an I/O operation to complete?', options: [{ label: 'A', text: 'New', isCorrect: false }, { label: 'B', text: 'Ready', isCorrect: false }, { label: 'C', text: 'Running', isCorrect: false }, { label: 'D', text: 'Waiting', isCorrect: true }], explanation: 'A process enters the waiting state when it waits for an event, such as an I/O operation.', hints: ['Ready waits for CPU; Waiting waits for an event/I/O.', 'Pick Waiting.'], tags: ['os-ch2', 'process-states'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'B', questionText: 'When a process is executing instructions on the CPU, it is in which state?', options: [{ label: 'A', text: 'New', isCorrect: false }, { label: 'B', text: 'Running', isCorrect: true }, { label: 'C', text: 'Ready', isCorrect: false }, { label: 'D', text: 'Terminated', isCorrect: false }], explanation: 'The running state means the process is currently executing instructions on the CPU.', hints: ['Actively holding the CPU right now.', 'Running.'], tags: ['os-ch2', 'process-states'] },
  { topic: 'Process Concept & States', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following can cause a process to be created?', options: [{ label: 'A', text: 'System initialization', isCorrect: false }, { label: 'B', text: 'User request', isCorrect: false }, { label: 'C', text: 'Creation by another running process', isCorrect: false }, { label: 'D', text: 'All of the above', isCorrect: true }], explanation: 'Processes can be created during system initialization, by existing processes, by user requests, or through batch-job initiation.', hints: ['Check all four principal events for process creation.', 'Every listed event triggers creation.', 'All of the above.'], tags: ['os-ch2', 'process-creation'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'C', questionText: 'What is a zombie process?', options: [{ label: 'A', text: 'A process that has never started', isCorrect: false }, { label: 'B', text: 'A process that is waiting for I/O', isCorrect: false }, { label: 'C', text: 'A terminated process that still has an entry in the process table', isCorrect: true }, { label: 'D', text: 'A process without a CPU', isCorrect: false }], explanation: 'A zombie process has finished execution but remains in the process table until its parent receives and acknowledges its exit status.', hints: ['Do not confuse Zombie with Orphan.', 'Execution already finished, waiting for parent acknowledgement.', 'Terminated process retaining its process table entry.'], tags: ['os-ch2', 'zombie-orphan'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'A', questionText: 'What is an orphan process?', options: [{ label: 'A', text: 'A process whose parent no longer exists', isCorrect: true }, { label: 'B', text: 'A process that has completed execution', isCorrect: false }, { label: 'C', text: 'A process waiting for memory', isCorrect: false }, { label: 'D', text: 'A process that cannot access the CPU', isCorrect: false }], explanation: 'An orphan process is a child process whose parent has terminated or finished without waiting for the child.', hints: ['Contrast with Zombie (finished child).', 'Think about the meaning of "orphan".', 'Parent process no longer exists.'], tags: ['os-ch2', 'zombie-orphan'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'EASY', marks: 1, correctAnswer: 'C', questionText: 'What does PCB stand for?', options: [{ label: 'A', text: 'Process Communication Buffer', isCorrect: false }, { label: 'B', text: 'Program Control Block', isCorrect: false }, { label: 'C', text: 'Process Control Block', isCorrect: true }, { label: 'D', text: 'Processor Communication Block', isCorrect: false }], explanation: 'A Process Control Block is a data structure maintained by the operating system to store important information about a process.', hints: ['Watch out for "Program" vs "Process".', 'Process Control Block.'], tags: ['os-ch2', 'pcb'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which PCB attribute identifies each process uniquely?', options: [{ label: 'A', text: 'Program counter', isCorrect: false }, { label: 'B', text: 'Process ID', isCorrect: true }, { label: 'C', text: 'CPU register', isCorrect: false }, { label: 'D', text: 'Process priority', isCorrect: false }], explanation: 'The Process ID (PID) is a unique identifier assigned to each process.', hints: ['PC stores next instruction address.', 'Which attribute is the unique PID?', 'Process ID.'], tags: ['os-ch2', 'pcb'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is context switching?', options: [{ label: 'A', text: 'Deleting a process', isCorrect: false }, { label: 'B', text: 'Switching the CPU from one process to another', isCorrect: true }, { label: 'C', text: 'Creating a new program', isCorrect: false }, { label: 'D', text: 'Increasing CPU speed', isCorrect: false }], explanation: 'Context switching involves saving the state of the current process and loading the saved state of another process.', hints: ['Saves one PCB and restores another PCB.', 'Switching CPU from one process to another.'], tags: ['os-ch2', 'context-switch'] },
  { topic: 'PCB & Context Switching', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'C', questionText: 'Which of the following is a disadvantage of context switching?', options: [{ label: 'A', text: 'It supports multitasking.', isCorrect: false }, { label: 'B', text: 'It allows multiple processes to share the CPU.', isCorrect: false }, { label: 'C', text: 'It consumes CPU time without performing useful work.', isCorrect: true }, { label: 'D', text: 'It improves process identification.', isCorrect: false }], explanation: 'Context switching requires time to save and restore process information, during which the CPU performs no useful application work.', hints: ['Multitasking and sharing CPU are advantages.', 'Look for pure switching overhead.', 'Consumes CPU cycles with no useful application work.'], tags: ['os-ch2', 'context-switch'] },
  { topic: 'Threads & IPC', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which type of thread is managed by the thread library without kernel awareness?', options: [{ label: 'A', text: 'Kernel-level thread', isCorrect: false }, { label: 'B', text: 'User-level thread', isCorrect: true }, { label: 'C', text: 'Independent process', isCorrect: false }, { label: 'D', text: 'System process', isCorrect: false }], explanation: 'User-level threads are managed by a thread library, and the kernel is not aware of their existence.', hints: ['Managed outside kernel space.', 'User-level thread.'], tags: ['os-ch2', 'threads'] },
  { topic: 'Threads & IPC', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'What are the two fundamental models of Interprocess Communication (IPC)?', options: [{ label: 'A', text: 'Stack and Heap', isCorrect: false }, { label: 'B', text: 'Ready and Running', isCorrect: false }, { label: 'C', text: 'Shared Memory and Message Passing', isCorrect: true }, { label: 'D', text: 'User and Kernel', isCorrect: false }], explanation: 'IPC allows processes to exchange information through shared memory or message passing.', hints: ['Stack/Heap are memory segments; Ready/Running are states.', 'Processes either share a region or exchange messages.', 'Shared Memory and Message Passing.'], tags: ['os-ch2', 'ipc'] },
  { topic: 'Synchronization & Critical Section', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'What is mutual exclusion?', options: [{ label: 'A', text: 'Allowing all processes to access a shared resource simultaneously', isCorrect: false }, { label: 'B', text: 'Preventing processes from communicating', isCorrect: false }, { label: 'C', text: 'Allowing only one process to execute in its critical section at a time', isCorrect: true }, { label: 'D', text: 'Terminating all running processes', isCorrect: false }], explanation: 'Mutual exclusion ensures that when one process executes in its critical section, no other process can execute in its critical section simultaneously.', hints: ['Prevents race conditions inside critical sections.', 'Only one process at a time.'], tags: ['os-ch2', 'synchronization'] },
  // 10 FILL BLANK
  { topic: 'Process Concept & States', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Process', questionText: 'A program in execution is called a ________.', explanation: 'A process is an active program currently executing in the system.', hints: ['Active entity.', 'Starts with P.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Process Concept & States', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Passive', questionText: 'A program is considered a ________ entity.', explanation: 'A program is stored on secondary storage and becomes active when executed.', hints: ['Opposite of active.', 'Starts with P.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Process Concept & States', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Text (Code)|Text|Code', questionText: 'The memory segment that contains executable code is called the ________ segment.', explanation: 'The text segment stores the executable instructions of a program.', hints: ['The "T" in E-S-H-D-T.', 'Text (Code).'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Process Concept & States', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Heap', questionText: 'The memory segment used for dynamically allocated memory is called the ________.', explanation: 'The heap provides memory that can be allocated dynamically during execution.', hints: ['The "H" in E-S-H-D-T.', 'Heap.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'PCB & Context Switching', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Zombie', questionText: 'A process that has finished execution but still has an entry in the process table is called a ________ process.', explanation: 'A zombie process remains in the process table until its parent acknowledges its termination status.', hints: ['Not orphan — execution has already ended.', 'Starts with Z.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'PCB & Context Switching', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Process Control Block (PCB)|Process Control Block|PCB', questionText: 'The data structure that stores important information about a process is called ________.', explanation: 'The PCB stores information such as PID, process state, program counter, and CPU registers.', hints: ['Three-letter acronym PCB.', 'Process Control Block.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'PCB & Context Switching', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Context Switching|Context switch', questionText: 'Switching the CPU from one process to another is called ________.', explanation: 'Context switching saves the current process state and restores another process state.', hints: ['Saves and loads PCB state.', 'Two words starting with Context.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Threads & IPC', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Kernel-level|Kernel level|Kernel', questionText: 'A thread managed directly by the operating system kernel is called a ________ thread.', explanation: 'Kernel-level threads are created, scheduled, and managed by the operating system.', hints: ['Contrast with User-level.', 'Kernel-level.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Threads & IPC', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Shared Memory and Message Passing|Shared memory, message passing|Message Passing and Shared Memory', questionText: 'The two fundamental IPC models are ________ and ________.', explanation: 'These are the two basic methods used by cooperating processes to exchange information.', hints: ['Write both models separated by "and".', 'Shared Memory and Message Passing.'], tags: ['os-ch2', 'fill-blank'] },
  { topic: 'Synchronization & Critical Section', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Race Condition', questionText: 'The situation where multiple processes access and manipulate shared data simultaneously is called a ________.', explanation: 'A race condition can cause unpredictable results because the final value depends on the order of execution.', hints: ['Final result depends on who finishes last.', 'Two words starting with Race.'], tags: ['os-ch2', 'fill-blank'] },
  // 10 TRUE / FALSE
  { topic: 'Process Concept & States', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'A process is an active entity, while a program is a passive entity.', explanation: 'A program is stored on disk, while a process is a program in execution.', hints: ['Active = running; Passive = stored.', 'True!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Process Concept & States', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'One program can have only one process associated with it.', explanation: 'One program may have many processes associated with it.', hints: ['Think of opening two browser or notepad instances.', 'False!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Process Concept & States', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'In a sequential process system, more than one process executes at the same time.', explanation: 'Sequential processes execute one after another, with at most one process executing at a time.', hints: ['Sequential means one after another.', 'False!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Process Concept & States', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'In a multiprocessor environment, true concurrency supports real parallelism.', explanation: 'Multiple processors can execute different processes simultaneously.', hints: ['Multiple physical CPUs = real parallelism.', 'True!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Process Concept & States', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'A process in the ready state is currently executing instructions on the CPU.', explanation: 'A ready process is prepared to execute but is waiting for CPU allocation.', hints: ['Running = executing; Ready = waiting for CPU.', 'False!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'PCB & Context Switching', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'A zombie process has completed execution but still has an entry in the process table.', explanation: 'Its entry remains until its parent receives and acknowledges its exit status.', hints: ['Definition of zombie process.', 'True!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Threads & IPC', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'True', questionText: 'User-level threads are generally faster to create and manage than kernel-level threads.', explanation: 'User-level threads do not require interaction with the kernel for normal thread management.', hints: ['No kernel-mode trap needed.', 'True!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Threads & IPC', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'True', questionText: 'All threads belonging to the same process share the same code and data section.', explanation: "Threads share the process's code, data section, and other operating system resources.", hints: ['Each thread keeps its own stack/registers/PC.', 'Code and data sections are shared.'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Threads & IPC', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'True', questionText: 'In indirect message passing, processes communicate through a mailbox.', explanation: 'A mailbox acts as a mediator through which processes send and receive messages.', hints: ['Direct names processes; Indirect uses a mailbox.', 'True!'], tags: ['os-ch2', 'true-false'] },
  { topic: 'Synchronization & Critical Section', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'False', questionText: 'Mutual exclusion allows two processes to execute in their critical sections simultaneously.', explanation: 'Mutual exclusion prevents multiple processes from executing in their critical sections at the same time.', hints: ['"Exclusion" means at most ONE at a time.', 'False!'], tags: ['os-ch2', 'true-false'] },
  // 5 SHORT ANSWER
  { topic: 'Process Concept & States', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, questionText: 'Differentiate between a program and a process.', correctAnswer: 'Program: A set of instructions, passive entity, stored on secondary memory, does not execute by itself.\nProcess: A program in execution, active entity, loaded into main memory, executes using CPU resources.', rubricKeywords: ['passive', 'active', 'secondary', 'main memory', 'execution', 'instructions'], explanation: 'A program becomes a process when it is loaded into main memory and executed.', hints: ['Compare passive vs active.', 'Compare secondary memory vs main memory.', 'Note execution behavior.'], tags: ['os-ch2', 'short-answer'] },
  { topic: 'Process Concept & States', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, questionText: 'Explain the five states of a process.', correctAnswer: 'New: The process is being created.\nReady: The process is ready for execution and waiting for CPU allocation.\nRunning: The process is currently executing instructions on the CPU.\nWaiting: The process is waiting for an event, such as I/O completion.\nTerminated: The process has finished execution.', rubricKeywords: ['new', 'ready', 'running', 'waiting', 'terminated', 'cpu', 'i/o'], explanation: 'A process moves through all five states from creation until completion.', hints: ['List all 5 states in order.', 'Distinguish Ready (waiting for CPU) from Waiting (waiting for I/O/event).'], tags: ['os-ch2', 'short-answer'] },
  { topic: 'PCB & Context Switching', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'What is a Process Control Block (PCB)? Mention five attributes of PCB.', correctAnswer: 'A PCB is a data structure maintained by the operating system that stores important information about each process.\n\nFive attributes:\n1. Process ID (PID)\n2. Program Counter\n3. Process State\n4. CPU Registers\n5. Process Priority\n(Also: List of Open Files.)', rubricKeywords: ['data structure', 'process id', 'program counter', 'state', 'registers', 'priority'], explanation: 'The operating system uses the PCB to identify, manage, schedule, and control processes.', hints: ['Define PCB as an OS data structure.', 'List PID, Program Counter, Process State, CPU Registers, Priority.'], tags: ['os-ch2', 'short-answer'] },
  { topic: 'Threads & IPC', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'Differentiate between user-level threads and kernel-level threads.', correctAnswer: 'User-Level Threads: Managed by thread libraries, kernel unaware, faster to create/manage, no kernel-mode privileges needed, blocking system call can block process threads.\nKernel-Level Threads: Managed by the kernel, kernel aware, slower to create/manage, involves kernel, kernel can schedule another thread if one blocks.', rubricKeywords: ['library', 'kernel', 'unaware', 'aware', 'faster', 'slower', 'blocking'], explanation: 'The fundamental difference is who manages the threads: user-level thread library vs OS kernel.', hints: ['Compare manager & kernel awareness.', 'Compare speed & privileges.', 'Compare blocking system call impact.'], tags: ['os-ch2', 'short-answer'] },
  { topic: 'Synchronization & Critical Section', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'What is process synchronization? Explain race condition and critical section.', correctAnswer: 'Process synchronization: A mechanism used to manage the execution of multiple processes that share resources and prevent interference.\nRace condition: Occurs when multiple processes access and manipulate shared data simultaneously, making the final result dependent on execution order.\nCritical section: A part of a program where a process accesses or modifies a shared resource.\n\nMutual exclusion ensures only one process executes in its critical section at a time.', rubricKeywords: ['synchronization', 'race condition', 'critical section', 'shared', 'order', 'mutual exclusion'], explanation: 'Mutual exclusion is the core solution preventing race conditions in critical sections.', hints: ['Define synchronization as managing shared-resource execution.', 'Define race condition and execution-order dependency.', 'Define critical section and mutual exclusion.'], tags: ['os-ch2', 'short-answer'] },
];
