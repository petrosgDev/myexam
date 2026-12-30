export interface NoteFlowStep {
  label: string;
  sublabel?: string;
  detail?: string;
  badge?: string;
}

export interface NoteTable {
  caption?: string;
  headers: string[];
  rows: string[][];
  selfTest?: boolean;
}

export interface NoteSection {
  id: string;
  badge?: string;
  title: string;
  summary?: string;
  keyPoints?: string[];
  flow?: {
    title?: string;
    direction?: 'horizontal' | 'vertical';
    steps: NoteFlowStep[];
  };
  callout?: {
    tone: 'trap' | 'tip' | 'memory' | 'formula';
    title: string;
    content: string;
  };
  tables?: NoteTable[];
  splitCards?: Array<{
    title: string;
    subtitle?: string;
    points: string[];
    accent?: 'dark' | 'gold' | 'neutral';
  }>;
  checklist?: string[];
}

export const OS_CH1_NOTE = {
  title: 'Operating System and Systems Programming',
  subtitle: 'Exam-focused interactive notes covering OS fundamentals, components, generations, types, architectures, and UNIX/Linux.',
  estimatedMin: 25,
  sectionsJson: [
    {
      id: 'ch1-computers',
      badge: 'Section 1',
      title: 'Introduction to Computers',
      summary: 'A computer is an electronic device operating under stored instructions that executes four core operations in sequence.',
      flow: {
        title: 'Information Processing Cycle (Click any step)',
        direction: 'horizontal',
        steps: [
          { label: 'Input', sublabel: 'Step 1', detail: 'Accepts raw data from users or devices (keyboard, mouse, sensors).' },
          { label: 'Processing', sublabel: 'Step 2', detail: 'CPU executes stored instructions to transform data into meaningful information.' },
          { label: 'Output', sublabel: 'Step 3', detail: 'Produces results for the user or downstream systems (monitor, printer, network).' },
          { label: 'Storage', sublabel: 'Step 4', detail: 'Saves processed results persistently for future use.' },
        ],
      },
      tables: [
        {
          caption: 'Three Components of a Computer System',
          headers: ['Component', 'Meaning', 'Examples'],
          rows: [
            ['Hardware', 'Physical, tangible parts of a computer', 'CPU, RAM, keyboard, monitor'],
            ['Software', 'Programs and instructions controlling hardware', 'Windows, Linux, MS Word'],
            ['Liveware', 'People who use and operate the computer', 'Users, operators, programmers'],
          ],
        },
      ],
    },
    {
      id: 'ch1-sysprog',
      badge: 'Section 2',
      title: 'System Programming & Translation Pipeline',
      summary: 'Writing software that interacts directly with hardware and the OS to create a stable, efficient environment for applications.',
      keyPoints: [
        'Hardware awareness: understands underlying CPU, memory, and device details.',
        'Performance critical: prioritizes speed and low overhead.',
        'Resource management: coordinates CPU, memory, and I/O devices.',
        'Low-level languages: commonly written in C, C++, and Assembly.',
      ],
      flow: {
        title: 'Program Build & Execution Pipeline',
        direction: 'horizontal',
        steps: [
          { label: 'Compiler', sublabel: 'HLL → Obj', detail: 'Translates high-level programming code into lower-level object/executable code.' },
          { label: 'Assembler', sublabel: 'Asm → Machine', detail: 'Converts assembly language instructions directly into machine code.' },
          { label: 'Linker', sublabel: 'Obj + Libs', detail: 'Combines object files and required libraries into a single executable.' },
          { label: 'Loader', sublabel: 'Disk → RAM', detail: 'Loads the executable file into main memory so the CPU can run it.' },
          { label: 'OS Kernel', sublabel: 'Executes', detail: 'Provides runtime interface between user programs and hardware.' },
        ],
      },
      callout: {
        tone: 'trap',
        title: 'Common Exam Trap: Assembler vs Compiler',
        content: 'An Assembler converts assembly language → machine code. A Compiler translates high-level code (like C/Java) → lower-level code. A Linker joins object files + libraries; a Loader puts the executable into RAM.',
      },
    },
    {
      id: 'ch1-os-goals',
      badge: 'Section 3',
      title: 'Operating System Definition & Three Goals',
      summary: 'System software acting as an interface between users and computer hardware while managing resources (Windows, Linux, macOS, Android, iOS).',
      splitCards: [
        { title: '1. Convenience', subtitle: 'Usability', points: ['Makes computers easier and friendlier for users to operate.'], accent: 'gold' },
        { title: '2. Efficiency', subtitle: 'Performance', points: ['Uses CPU, memory, and I/O resources effectively with minimal waste.'], accent: 'dark' },
        { title: '3. Ability to Evolve', subtitle: 'Extensibility', points: ['Allows new functions to be added without disrupting existing services.'], accent: 'neutral' },
      ],
    },
    {
      id: 'ch1-components',
      badge: 'Section 4',
      title: 'OS Components: Kernel vs Shell',
      summary: 'Two cooperating layers divide hardware control from user interaction.',
      flow: {
        title: 'User-to-Hardware Call Flow',
        direction: 'horizontal',
        steps: [
          { label: 'User', detail: 'Issues commands via CLI or GUI.' },
          { label: 'Shell', sublabel: 'Outer Interface', detail: 'Command interpreter hiding kernel complexity from the user.' },
          { label: 'System Call', sublabel: 'Request', detail: 'Programmatic request asking the OS kernel for a service.' },
          { label: 'Kernel', sublabel: 'Inner Core', detail: 'Resident heart of the OS managing memory, processes, files, I/O, and communication.' },
          { label: 'Hardware', detail: 'CPU, RAM, disk, and peripheral devices.' },
        ],
      },
      tables: [
        {
          caption: 'Kernel vs Shell',
          headers: ['Kernel', 'Shell'],
          rows: [
            ['Inner core / heart of the OS', 'Outer user-facing interface'],
            ['Interacts directly with hardware', 'Communicates with the kernel'],
            ['Manages system resources', 'Accepts and interprets user commands'],
            ['Essential resident OS component', 'Command interpreter / UI layer'],
          ],
        },
      ],
    },
    {
      id: 'ch1-management',
      badge: 'Section 5',
      title: 'Five Core OS Management Functions',
      tables: [
        {
          headers: ['Management Area', 'Primary Resource', 'Key Responsibilities'],
          rows: [
            ['Process Management', 'CPU & Processes', 'Create/delete, suspend/resume, schedule CPU time, coordinate execution'],
            ['Memory Management', 'RAM', 'Track usage, allocate & de-allocate memory, manage free vs occupied space'],
            ['Device Management', 'I/O Devices', 'Track devices via drivers, allocate, control usage, de-allocate'],
            ['File Management', 'Files & Storage', 'Create/delete files, organize directories, track locations, control access'],
            ['Protection & Security', 'Access & Safety', 'Protection controls access rights; Security defends against viruses, worms, DoS, identity theft'],
          ],
        },
      ],
    },
    {
      id: 'ch1-history',
      badge: 'Section 6',
      title: 'History: Four Generations of OS',
      flow: {
        title: 'Operating System Evolution Timeline',
        direction: 'horizontal',
        steps: [
          { label: '1st Gen', sublabel: '1945–1955', badge: 'No OS', detail: 'Vacuum tubes, manual entry directly into hardware, mostly math calculations.' },
          { label: '2nd Gen', sublabel: '1955–1965', badge: 'Batch', detail: 'Transistors, first OS (GM for IBM), batch processing introduced.' },
          { label: '3rd Gen', sublabel: '1965–1980', badge: 'Multi', detail: 'Integrated circuits (ICs), multiprogramming, virtual memory & DBMS started.' },
          { label: '4th Gen', sublabel: '1980–Present', badge: 'PC Era', detail: 'LSI circuits, personal computers, dramatically lower cost.' },
        ],
      },
      callout: {
        tone: 'memory',
        title: 'Quick Memory Key',
        content: '1st = Vacuum tubes · 2nd = Transistors + Batch · 3rd = ICs + Multiprogramming · 4th = LSI + Personal Computers.',
      },
    },
    {
      id: 'ch1-types',
      badge: 'Section 7',
      title: 'Types of Operating Systems & Key Comparisons',
      tables: [
        {
          caption: 'All 9 OS Types at a Glance',
          headers: ['OS Type', 'Core Behavior / Goal', 'Trade-off / Example'],
          rows: [
            ['Batch OS', 'Groups similar jobs; no direct interaction during execution', 'CPU may idle · Payroll / bank statements'],
            ['Multiprogramming OS', 'Keeps multiple programs in memory to maximize CPU utilization', 'Needs memory mgmt · Runs another job during I/O wait'],
            ['Multitasking / Time-sharing', 'Rapidly switches CPU using time slices for interactive response', 'Context-switch overhead · Windows, Linux'],
            ['Multiprocessing OS', 'Uses 2+ CPUs / cores for true parallel execution', 'Expensive hardware, higher throughput'],
            ['Distributed OS', 'Coordinates multiple networked computers to share workload', 'Network-dependent, improved reliability'],
            ['Network OS', 'Provides file/printer sharing & centralized management over LAN', 'Server failure impacts services · Windows Server'],
            ['Real-time OS (RTOS)', 'Responds within strict, predictable time limits', 'Complex & costly · Robotics, military, medical'],
            ['Multi-user OS', 'Allows multiple users simultaneous access to shared system', 'Needs powerful hardware & access control'],
            ['Mobile OS', 'Optimized for touchscreen, wireless & battery on mobile devices', 'Resource limits · Android, iOS, watchOS'],
          ],
        },
        {
          caption: 'High-Priority Exam Distinctions',
          headers: ['Comparison', 'Left Concept', 'Right Concept'],
          rows: [
            ['Multiprogramming vs Multitasking', 'Multiple jobs in memory · Focus on CPU utilization', 'Rapid time-slice switching · Focus on responsiveness'],
            ['Multiprocessing vs Multiprogramming', 'Multiple CPUs (true parallelism)', 'Can run on 1 CPU (sharing execution time)'],
            ['Distributed vs Network OS', 'Tightly coordinates nodes as a distributed system', 'Provides network sharing services over autonomous machines'],
            ['Batch vs Time-sharing', 'No direct interaction during run · slower feedback', 'Interactive user access · quick response'],
          ],
        },
      ],
    },
    {
      id: 'ch1-arch',
      badge: 'Section 8',
      title: 'Operating System Architectures',
      tables: [
        {
          headers: ['Architecture', 'Core Idea', 'Lecture Example', 'Key Trade-off'],
          rows: [
            ['Simple', 'No clear separation between components/interfaces', 'MS-DOS', 'Fast, easy to build · one failure can crash system'],
            ['Monolithic', 'All core services inside one large kernel address space', 'Traditional UNIX', 'High performance · hard to maintain & debug'],
            ['Microkernel', 'Only essentials in kernel; services moved to user space', 'macOS (lecture)', 'Reliable & secure · IPC communication overhead'],
            ['Layered', 'Stacked levels; layer N calls only layer N−1', 'UNIX (lecture)', 'Easy debugging/verification · performance overhead'],
            ['Modular', 'Core kernel + dynamically loadable modules at boot/runtime', 'Solaris', 'Highly customizable · complex module interfaces'],
            ['Hybrid', 'Combines monolithic speed with microkernel/modular flexibility', 'Windows, Linux', 'Balanced flexibility & speed · complex design'],
          ],
        },
      ],
      callout: {
        tone: 'tip',
        title: 'One-Word Recall Keys',
        content: 'Simple = Unstructured · Monolithic = Large kernel · Microkernel = Small kernel · Layered = Levels · Modular = Loadable modules · Hybrid = Combined.',
      },
    },
    {
      id: 'ch1-unix-linux',
      badge: 'Section 9',
      title: 'UNIX & Linux Four-Layer Architecture',
      summary: 'UNIX (1969) is portable, multitasking, multi-user, and time-sharing. Linux is a free, open-source, UNIX-like OS.',
      flow: {
        title: 'Linux Four-Layer Stack (Top to Bottom)',
        direction: 'vertical',
        steps: [
          { label: '4. Utilities Layer', badge: 'Top', detail: 'User utility programs providing everyday OS functionality.' },
          { label: '3. Shell Layer', badge: 'Interface', detail: 'Accepts and executes user commands, shielding kernel internals.' },
          { label: '2. Kernel Layer', badge: 'Core', detail: 'Interacts directly with hardware and delivers low-level OS services.' },
          { label: '1. Hardware Layer', badge: 'Base', detail: 'Physical CPU, RAM, hard disk, and peripheral devices.' },
        ],
      },
      splitCards: [
        { title: 'Linux Advantages', points: ['Free to use', 'Open-source', 'Reliable', 'Provides strong security'], accent: 'gold' },
        { title: 'Linux Disadvantages', points: ['High learning curve', 'No single standard edition', 'Possible hardware driver/compatibility issues'], accent: 'neutral' },
      ],
    },
    {
      id: 'ch1-memory-sheet',
      badge: 'Section 10',
      title: 'Last-Minute Self-Test Memory Sheet',
      summary: 'Toggle "Hide Answers" to quiz yourself on rapid-fire definitions before the exam.',
      tables: [
        {
          headers: ['Prompt', 'Key Answer'],
          selfTest: true,
          rows: [
            ['Heart of OS?', 'Kernel'],
            ['Interface to kernel?', 'Shell'],
            ['Assembly → Machine code?', 'Assembler'],
            ['High-level code translation?', 'Compiler'],
            ['Links object files + libraries?', 'Linker'],
            ['Loads executable into memory?', 'Loader'],
            ['1st gen technology?', 'Vacuum tubes'],
            ['2nd gen technology?', 'Transistors + Batch OS'],
            ['3rd gen technology?', 'Integrated circuits + Multiprogramming'],
            ['4th gen technology?', 'LSI circuits + Personal computers'],
            ['Small kernel, user-space services?', 'Microkernel'],
            ['Loadable runtime components?', 'Modular architecture'],
            ['UNIX developed year?', '1969'],
            ['Linux license model?', 'Open-source'],
          ],
        },
      ],
    },
    {
      id: 'ch1-checklist',
      badge: 'Revision Progress',
      title: 'Priority Revision Checklist',
      checklist: [
        'Definition and functions of an operating system',
        'Three goals of an operating system',
        'Kernel and shell differences',
        'Five components of system programming',
        'Process, memory, device, and file management',
        'Four generations of operating systems',
        'Types of operating systems and their differences',
        'Multiprogramming vs multitasking',
        'Multiprocessing vs multiprogramming',
        'Simple, monolithic, and microkernel architecture',
        'Layered, modular, and hybrid architecture',
        'Advantages and disadvantages of Linux',
        'UNIX characteristics',
        'Linux four-layer architecture',
      ],
    },
  ] satisfies NoteSection[],
};

export const OS_CH1_QUESTIONS = [
  // 20 MCQ
  { topic: 'OS Fundamentals & System Programming', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is a computer?', options: [ { label: 'A', text: 'An electronic device that only stores data.', isCorrect: false }, { label: 'B', text: 'An electronic device that accepts, processes, produces, and stores data.', isCorrect: true }, { label: 'C', text: 'A device used only for calculations.', isCorrect: false }, { label: 'D', text: 'A device that only produces output.', isCorrect: false } ], explanation: 'A computer accepts input, processes data according to instructions, produces output, and stores results for future use.', hints: ['Recall the four steps in the Information Processing Cycle.', 'Input, processing, output, and storage.', 'Pick the statement containing all four operations.'], tags: ['os-ch1', 'basics'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following is NOT a component of a computer system?', options: [ { label: 'A', text: 'Hardware', isCorrect: false }, { label: 'B', text: 'Software', isCorrect: false }, { label: 'C', text: 'Liveware', isCorrect: false }, { label: 'D', text: 'Compiler', isCorrect: true } ], explanation: 'The three main components of a computer system are hardware, software, and liveware (users). A compiler is system software.', hints: ['Remember the three broad components: physical parts, programs, and people.', 'A compiler is a specific software tool, not a top-level system component.', 'Liveware refers to human users/operators.'], tags: ['os-ch1', 'basics'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is system programming?', options: [ { label: 'A', text: 'Writing application software only.', isCorrect: false }, { label: 'B', text: 'Writing software that interacts directly with hardware and the operating system.', isCorrect: true }, { label: 'C', text: 'Designing computer hardware.', isCorrect: false }, { label: 'D', text: 'Creating websites only.', isCorrect: false } ], explanation: 'System programming involves developing software that manages system resources such as memory, processes, files, and devices.', hints: ['Distinguish application programming from low-level resource software.', 'It provides the stable environment that application software runs on.', 'It interacts directly with hardware and the OS.'], tags: ['os-ch1', 'system-programming'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which component converts assembly language into machine code?', options: [ { label: 'A', text: 'Compiler', isCorrect: false }, { label: 'B', text: 'Loader', isCorrect: false }, { label: 'C', text: 'Assembler', isCorrect: true }, { label: 'D', text: 'Linker', isCorrect: false } ], explanation: 'An assembler translates assembly language instructions into machine code.', hints: ['Do not confuse high-level translation with assembly translation.', 'The tool name directly matches "assembly".', 'Assembler → Assembly to Machine code.'], tags: ['os-ch1', 'system-programming'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is the main function of a linker?', options: [ { label: 'A', text: 'Loads programs into memory.', isCorrect: false }, { label: 'B', text: 'Links object files to libraries.', isCorrect: true }, { label: 'C', text: 'Converts source code into assembly language.', isCorrect: false }, { label: 'D', text: 'Manages computer memory.', isCorrect: false } ], explanation: 'A linker combines object files and required libraries to produce executable code.', hints: ['Loader puts the executable into RAM; Compiler translates source code.', 'What joins multiple compiled object files together?', 'Linker attaches libraries to object files.'], tags: ['os-ch1', 'system-programming'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is an operating system?', options: [ { label: 'A', text: 'An application program.', isCorrect: false }, { label: 'B', text: 'An interface between the user and computer hardware.', isCorrect: true }, { label: 'C', text: 'A physical component of a computer.', isCorrect: false }, { label: 'D', text: 'A programming language.', isCorrect: false } ], explanation: 'An operating system manages computer hardware and provides an interface between users, applications, and hardware.', hints: ['It is system software, not hardware or an end-user app.', 'Think of the layer connecting people and physical machines.', 'It acts as an interface between user and hardware.'], tags: ['os-ch1', 'os-fundamentals'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which of the following is the heart of an operating system?', options: [ { label: 'A', text: 'Shell', isCorrect: false }, { label: 'B', text: 'Compiler', isCorrect: false }, { label: 'C', text: 'Kernel', isCorrect: true }, { label: 'D', text: 'Loader', isCorrect: false } ], explanation: 'The kernel is the core component of an OS. It manages memory, processes, files, input/output, and communication.', hints: ['The shell is the outer user-facing layer.', 'Which resident component interacts directly with hardware?', 'Kernel = Heart of OS.'], tags: ['os-ch1', 'kernel'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is the function of a shell?', options: [ { label: 'A', text: 'It directly manufactures hardware.', isCorrect: false }, { label: 'B', text: 'It acts as an interface between the user and the kernel.', isCorrect: true }, { label: 'C', text: 'It stores all computer files permanently.', isCorrect: false }, { label: 'D', text: 'It converts programs into machine code.', isCorrect: false } ], explanation: 'The shell allows users to communicate with the operating system and execute commands without directly interacting with the kernel.', hints: ['Think of CLI/bash/GUI sitting around the kernel.', 'It interprets user commands and forwards them inward.', 'Shell = interface between user and kernel.'], tags: ['os-ch1', 'shell'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is a system call?', options: [ { label: 'A', text: 'A call made between two users.', isCorrect: false }, { label: 'B', text: 'A request made by a program for a service from the OS kernel.', isCorrect: true }, { label: 'C', text: 'A hardware failure.', isCorrect: false }, { label: 'D', text: 'A programming language instruction.', isCorrect: false } ], explanation: 'A system call provides an interface through which programs request operating system services, such as creating processes or accessing files.', hints: ['How does user-space code ask the kernel to open a file or fork a process?', 'It crosses the boundary from user program to OS kernel.', 'It is a formal request for a kernel service.'], tags: ['os-ch1', 'system-call'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'D', questionText: 'Which of the following is NOT a main goal of an operating system?', options: [ { label: 'A', text: 'Convenience', isCorrect: false }, { label: 'B', text: 'Efficiency', isCorrect: false }, { label: 'C', text: 'Ability to evolve', isCorrect: false }, { label: 'D', text: 'Manufacturing hardware', isCorrect: true } ], explanation: 'The three main goals described in the chapter are convenience, efficiency, and the ability to evolve.', hints: ['Recall the 3 words: Convenience, Efficiency, Ability to evolve.', 'Software cannot physically manufacture components.', 'Option D is outside OS goals.'], tags: ['os-ch1', 'os-fundamentals'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which OS management function decides which process gets the CPU?', options: [ { label: 'A', text: 'File management', isCorrect: false }, { label: 'B', text: 'Device management', isCorrect: false }, { label: 'C', text: 'Processor management', isCorrect: true }, { label: 'D', text: 'Security management', isCorrect: false } ], explanation: 'Processor management uses process scheduling to allocate CPU time to processes.', hints: ['Think about the exact resource being scheduled: CPU time.', 'File manages storage; Device manages I/O.', 'Processor management allocates the CPU.'], tags: ['os-ch1', 'management'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'C', questionText: 'Which generation of operating systems introduced multiprogramming?', options: [ { label: 'A', text: 'First generation', isCorrect: false }, { label: 'B', text: 'Second generation', isCorrect: false }, { label: 'C', text: 'Third generation', isCorrect: true }, { label: 'D', text: 'Fourth generation', isCorrect: false } ], explanation: 'The third generation (1965–1980) introduced multiprogramming and saw the development of virtual memory and DBMS.', hints: ['1st = no OS; 2nd = batch processing; 4th = personal computers.', 'Which era used integrated circuits (1965–1980)?', 'Third generation introduced multiprogramming.'], tags: ['os-ch1', 'history'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which operating system executes similar jobs together in batches?', options: [ { label: 'A', text: 'Real-time OS', isCorrect: false }, { label: 'B', text: 'Batch OS', isCorrect: true }, { label: 'C', text: 'Distributed OS', isCorrect: false }, { label: 'D', text: 'Mobile OS', isCorrect: false } ], explanation: 'A batch operating system groups similar jobs and executes them together without direct user interaction.', hints: ['Payroll and bank statements are classic examples.', 'Users submit jobs to an operator rather than interacting live.', 'Batch OS groups similar jobs.'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'A', questionText: 'Which operating system allows multiple jobs to remain in memory and improves CPU utilization?', options: [ { label: 'A', text: 'Multiprogramming OS', isCorrect: true }, { label: 'B', text: 'Batch OS', isCorrect: false }, { label: 'C', text: 'Mobile OS', isCorrect: false }, { label: 'D', text: 'Single-user OS', isCorrect: false } ], explanation: 'Multiprogramming keeps several jobs in memory so that when one job waits for I/O, the CPU can execute another.', hints: ['Its primary goal is minimizing CPU idle time during I/O waits.', 'Multiple programs sit resident in RAM simultaneously.', 'Multiprogramming OS.'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which operating system uses frequent switching between processes to provide quick responses?', options: [ { label: 'A', text: 'Batch OS', isCorrect: false }, { label: 'B', text: 'Timesharing OS', isCorrect: true }, { label: 'C', text: 'Distributed OS', isCorrect: false }, { label: 'D', text: 'Network OS', isCorrect: false } ], explanation: 'A timesharing OS gives processes CPU time in small intervals, switching frequently between them.', hints: ['Uses small time slices / quanta for interactive responsiveness.', 'Also closely tied to multitasking.', 'Timesharing OS.'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'What is the main characteristic of a multiprocessing operating system?', options: [ { label: 'A', text: 'It uses only one CPU.', isCorrect: false }, { label: 'B', text: 'It uses more than one CPU.', isCorrect: true }, { label: 'C', text: 'It does not support memory management.', isCorrect: false }, { label: 'D', text: 'It allows only one user.', isCorrect: false } ], explanation: 'Multiprocessing uses multiple CPUs to execute processes, increasing system throughput and allowing parallel processing.', hints: ['Contrast "multi-programming" (jobs in RAM) with "multi-processing".', '"Processing" refers to physical processors/CPU cores.', 'Uses more than one CPU.'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which operating system allows computers to share their workload through a network?', options: [ { label: 'A', text: 'Batch OS', isCorrect: false }, { label: 'B', text: 'Distributed OS', isCorrect: true }, { label: 'C', text: 'Mobile OS', isCorrect: false }, { label: 'D', text: 'Real-time OS', isCorrect: false } ], explanation: 'A distributed OS connects multiple computers and distributes workloads among different network nodes.', hints: ['Coordinates multiple autonomous machines to cooperate on workloads.', 'Spread across network nodes for reliability and sharing.', 'Distributed OS.'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS History & Types', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'B', questionText: 'Which operating system is designed to respond to inputs within a very short time interval?', options: [ { label: 'A', text: 'Batch OS', isCorrect: false }, { label: 'B', text: 'Real-time OS', isCorrect: true }, { label: 'C', text: 'Network OS', isCorrect: false }, { label: 'D', text: 'Multiprogramming OS', isCorrect: false } ], explanation: 'A real-time OS is designed for quick and timely responses. Examples include robotics, military, and space systems.', hints: ['Used in safety- and timing-critical domains like robotics and spacecraft.', 'Strict response deadlines are mandatory.', 'Real-time OS (RTOS).'], tags: ['os-ch1', 'os-types'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'MCQ', difficulty: 'HARD', marks: 1, correctAnswer: 'C', questionText: 'Which architecture moves most non-essential services from kernel space to user space?', options: [ { label: 'A', text: 'Simple architecture', isCorrect: false }, { label: 'B', text: 'Monolithic architecture', isCorrect: false }, { label: 'C', text: 'Microkernel architecture', isCorrect: true }, { label: 'D', text: 'Layered architecture', isCorrect: false } ], explanation: 'Microkernel architecture minimizes the code running in kernel space and moves many services to user space, improving reliability and security.', hints: ['Contrast "Mono" (one giant kernel) with "Micro" (tiny kernel).', 'Moves drivers/file systems out to user space.', 'Microkernel architecture.'], tags: ['os-ch1', 'architecture'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'MCQ', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'A', questionText: 'Which of the following is an open-source operating system?', options: [ { label: 'A', text: 'Linux', isCorrect: true }, { label: 'B', text: 'Microsoft Office', isCorrect: false }, { label: 'C', text: 'Adobe Premiere', isCorrect: false }, { label: 'D', text: 'Notepad', isCorrect: false } ], explanation: 'Linux is an open-source operating system that supports multiple users and multitasking.', hints: ['Three choices are application programs, not operating systems.', 'Only one choice is a multi-user open-source OS.', 'Linux.'], tags: ['os-ch1', 'linux'] },
  // 10 FILL BLANK
  { topic: 'OS Fundamentals & System Programming', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Hardware', questionText: 'The physical and tangible components of a computer are called ________.', explanation: 'Hardware includes physical components that can be seen and touched, such as the CPU, keyboard, mouse, and monitor.', hints: ['Contrast with Software and Liveware.', 'You can physically touch these parts.', 'Starts with H.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Software', questionText: 'A set of programs that tells a computer what to do, when to do it, and how to do it is called ________.', explanation: 'Software consists of programs and instructions that control computer operations.', hints: ['Non-physical instructions.', 'Includes OS and applications.', 'Starts with S.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Kernel', questionText: 'The core component and heart of an operating system is called the ________.', explanation: 'The kernel manages essential operating system functions and remains resident in main memory.', hints: ['Inner core, not the outer shell.', 'Manages CPU, memory, files, I/O.', 'Starts with K.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Shell', questionText: 'The interface between the user and the kernel is called the ________.', explanation: 'The shell allows users to communicate with the kernel using commands.', hints: ['Outer command interpreter layer.', 'Surrounds the kernel.', 'Starts with Sh...'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Loader', questionText: 'A program that loads an executable file into memory is called a ________.', explanation: 'The loader places executable programs into memory so they can be executed.', hints: ['Comes right after the Linker in the pipeline.', 'Moves executables from disk into RAM.', 'Starts with L.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Process scheduling|Scheduling', questionText: 'The process of assigning CPU time to different processes is called ________.', explanation: 'Process scheduling determines which process gets the CPU and for how long.', hints: ['Two words under processor management.', 'Decides execution order on CPU.', 'Process ________.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS History & Types', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Vacuum tube|Vacuum tubes', questionText: 'The first generation of computers used ________ technology.', explanation: 'First-generation computers (1945–1955) used vacuum tubes and did not have operating systems.', hints: ['Predecessor to transistors.', 'Used between 1945 and 1955.', 'Two words starting with V.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS History & Types', questionType: 'FILL_BLANK', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'Batch|Batch OS', questionText: 'An operating system that executes a series of similar jobs together is called a ________ operating system.', explanation: 'Batch operating systems collect and execute similar jobs together.', hints: ['Introduced in the 2nd generation.', 'No direct user interaction during execution.', 'Starts with B.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'FILL_BLANK', difficulty: 'HARD', marks: 1, correctAnswer: 'Time-sharing|Timesharing|Time sharing', questionText: 'UNIX is a portable, multitasking, multiuser, and ________ operating system.', explanation: 'UNIX supports multiple users and allows CPU time to be shared among processes.', hints: ['Multiple users share CPU time slices.', 'Hyphenated term starting with Time.', 'Time-________.'], tags: ['os-ch1', 'fill-blank'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'FILL_BLANK', difficulty: 'EASY', marks: 1, correctAnswer: 'Open-source|Open source', questionText: 'Linux is an ________ operating system.', explanation: 'Linux is open-source, meaning its source code is available for use, modification, and distribution under its licenses.', hints: ['Its source code is publicly available and modifiable.', 'Hyphenated term starting with Open.', 'Open-________.'], tags: ['os-ch1', 'fill-blank'] },
  // 10 TRUE / FALSE
  { topic: 'Kernel, Shell & Management Functions', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'An operating system acts as an interface between users and computer hardware.', explanation: 'The operating system connects users and applications with computer hardware and manages system resources.', hints: ['Core definition of an OS.', 'Connects users/apps to hardware.', 'True or False?'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS Fundamentals & System Programming', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'A compiler converts assembly language into machine code.', explanation: 'An assembler converts assembly language into machine code. A compiler translates high-level programming code.', hints: ['Watch out for the classic Assembler vs Compiler swap.', 'Compilers translate high-level languages.', 'Therefore this statement is False.'], tags: ['os-ch1', 'true-false'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'The kernel is the outer protective part of an operating system.', explanation: 'The shell is the outer interface. The kernel is the inner core of the operating system.', hints: ['Shell = outer layer; Kernel = inner core.', 'This statement swaps the two.', 'Check which is inside and which faces the user.'], tags: ['os-ch1', 'true-false'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Memory management is responsible for allocating and de-allocating main memory.', explanation: 'The OS tracks memory usage and allocates or releases memory when processes need it or finish executing.', hints: ['RAM tracking belongs to memory management.', 'Handles both allocation and release.', 'Matches the slide definition.'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS History & Types', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'In a batch operating system, users interact directly with the computer while their jobs are executing.', explanation: 'In batch processing, users submit jobs to an operator or job sequencer and do not interact directly with the computer during execution.', hints: ['Batch jobs execute offline in groups.', 'Interactive execution belongs to time-sharing/multitasking.', 'No direct interaction occurs during batch execution.'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS History & Types', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'Multiprocessing operating systems use more than one CPU.', explanation: 'Multiprocessing uses multiple processors to execute processes and improve throughput.', hints: ['More than one processor/core.', 'Enables real parallel processing.', 'True!'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS History & Types', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'A real-time operating system is designed to provide quick responses.', explanation: 'Real-time systems require short response times, especially in systems such as robotics and military applications.', hints: ['Think robotics, medical, military systems.', 'Predictable, timely response.', 'True!'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS History & Types', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'True', questionText: 'A distributed operating system connects multiple computers through a network.', explanation: 'Distributed systems connect multiple computers to share workloads and computing resources.', hints: ['Networked nodes sharing workloads.', 'True!'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'TRUE_FALSE', difficulty: 'MEDIUM', marks: 1, correctAnswer: 'False', questionText: 'Microkernel architecture places all operating system services inside the kernel.', explanation: 'Microkernel architecture keeps only essential components in the kernel and moves many other services to user space.', hints: ['That describes Monolithic, not Microkernel.', 'Micro means minimal kernel.', 'Services live in user space.'], tags: ['os-ch1', 'true-false'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'TRUE_FALSE', difficulty: 'EASY', marks: 1, correctAnswer: 'False', questionText: 'Linux is a closed-source operating system.', explanation: 'Linux is an open-source operating system.', hints: ['Linux source code is open under its licenses.', 'Opposite of closed-source.', 'False!'], tags: ['os-ch1', 'true-false'] },
  // 5 SHORT ANSWER
  { topic: 'Kernel, Shell & Management Functions', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'Define an operating system and explain its main purposes.', correctAnswer: 'An operating system (OS) is system software that acts as an interface between the user and computer hardware. It controls the execution of application programs and manages computer resources.\n\nThree main goals:\n1. Convenience: Makes the computer system easy to use.\n2. Efficiency: Ensures computer resources are used efficiently.\n3. Ability to evolve: Allows new system functions to be developed and introduced without interfering with existing services.', rubricKeywords: ['interface', 'hardware', 'convenience', 'efficiency', 'evolve', 'resources'], explanation: 'Always include both the definition (user-hardware interface & resource manager) and all three goals: Convenience, Efficiency, and Ability to evolve.', hints: ['Define OS as system software interfacing user and hardware.', 'Recall the three goals: Convenience, Efficiency, Ability to evolve.', 'Explain briefly what each goal achieves.'], tags: ['os-ch1', 'short-answer'] },
  { topic: 'Kernel, Shell & Management Functions', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, questionText: 'Explain the main components of an operating system.', correctAnswer: 'The two main components of an operating system are:\n1. Kernel: The inner core of the operating system. It manages memory, processes, files, input/output operations, and communication.\n2. Shell: The interface between the user and the kernel. It accepts user commands and allows users to communicate with the operating system.', rubricKeywords: ['kernel', 'shell', 'core', 'interface', 'memory', 'commands'], explanation: 'Contrast inner resource management (Kernel) against outer user command interface (Shell).', hints: ['Name the inner core component.', 'Name the outer user-facing component.', 'List core functions of each.'], tags: ['os-ch1', 'short-answer'] },
  { topic: 'OS History & Types', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'Explain the four generations of operating system development.', correctAnswer: 'First (1945–1955): No OS, vacuum tubes, manual program entry.\nSecond (1955–1965): First OS development, batch processing, transistors.\nThird (1965–1980): Integrated circuits, multiprogramming, virtual memory development.\nFourth (1980–Present): Personal computers, large-scale integration (LSI) circuits, lower cost.', rubricKeywords: ['vacuum', 'transistor', 'batch', 'integrated', 'multiprogramming', 'personal', 'lsi'], explanation: 'Include period, hardware technology, and OS milestone for all four generations.', hints: ['Recall the years: 1945–55, 1955–65, 1965–80, 1980–Present.', 'Pair hardware: vacuum tubes, transistors, ICs, LSI.', 'Pair OS milestone: no OS, batch, multiprogramming, PCs.'], tags: ['os-ch1', 'short-answer'] },
  { topic: 'OS History & Types', questionType: 'SHORT_ANSWER', difficulty: 'HARD', marks: 5, questionText: 'Differentiate between multiprogramming and multitasking operating systems.', correctAnswer: 'Multiprogramming: Keeps multiple jobs in memory; switches when one waits for I/O; main goal is better CPU utilization and reducing idle time.\nMultitasking: Switches frequently between multiple tasks using time intervals; main goal is quick response and interactive execution while also reducing CPU idle time.', rubricKeywords: ['memory', 'utilization', 'switching', 'time', 'response', 'interactive', 'idle'], explanation: 'Both reduce CPU idle time, but multiprogramming focuses on utilization while multitasking focuses on interactive responsiveness.', hints: ['Contrast what sits in memory vs frequent time-slice switching.', 'Highlight the distinct primary goal of each.', 'Note that both reduce CPU idle time.'], tags: ['os-ch1', 'short-answer'] },
  { topic: 'OS Architectures & UNIX/Linux', questionType: 'SHORT_ANSWER', difficulty: 'MEDIUM', marks: 5, questionText: 'Explain the advantages and disadvantages of Linux.', correctAnswer: 'Advantages of Linux:\n• Free to use\n• Open-source\n• Reliable\n• Provides security\n\nDisadvantages of Linux:\n• High learning curve\n• No standard editions\n• Some hardware may have driver or compatibility problems.', rubricKeywords: ['free', 'open-source', 'reliable', 'security', 'learning curve', 'driver', 'compatibility'], explanation: 'Cover at least 3–4 advantages (free, open-source, reliable, secure) and 3 disadvantages (learning curve, no standard editions, drivers).', hints: ['Think about cost, source license, reliability, and security.', 'Think about usability, fragmentation, and hardware support.'], tags: ['os-ch1', 'short-answer'] },
];
