import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import bcrypt from 'bcryptjs';
import { PrismaClient, type Difficulty, type QuestionType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Seeding ExamForge AI database...');

  const demoEmail = 'student@examforge.local';
  const passwordHash = await bcrypt.hash('ExamForge2026!', 12);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      name: 'Alex Morgan',
      passwordHash,
      role: 'USER',
      preferencesJson: {
        theme: 'light',
        defaultExamDuration: 30,
        defaultPassingScore: 65,
      },
    },
  });

  // Skip duplicating data if courses already seeded for demo user
  const existingCourses = await prisma.course.count({ where: { userId: user.id } });
  if (existingCourses > 0) {
    console.log('[seed] Demo dataset already exists. Skipping duplicate creation.');
    return;
  }

  const courseSpecs = [
    {
      code: 'CS301',
      title: 'Operating Systems',
      description: 'Processes, CPU scheduling, synchronization, deadlocks, memory management, and file systems.',
      color: '#2563eb',
      icon: 'Cpu',
      targetScore: 85,
      chapters: [
        { title: 'Process Scheduling', topics: ['Preemptive Scheduling', 'Round Robin & Turnaround'] },
        { title: 'Concurrency & Deadlocks', topics: ['Mutex & Semaphores', 'Banker Algorithm'] },
        { title: 'Virtual Memory', topics: ['Paging & TLB', 'Page Replacement'] },
      ],
    },
    {
      code: 'CS320',
      title: 'Computer Networks',
      description: 'Layered architectures, TCP/UDP transport, congestion control, routing, and subnetting.',
      color: '#0891b2',
      icon: 'Network',
      targetScore: 82,
      chapters: [
        { title: 'Transport Layer', topics: ['TCP Congestion Control', 'UDP & Multiplexing'] },
        { title: 'Network Layer', topics: ['CIDR Subnetting', 'Dijkstra & OSPF'] },
        { title: 'Application Layer', topics: ['DNS & HTTP', 'TLS Handshake'] },
      ],
    },
    {
      code: 'CS310',
      title: 'Database Systems',
      description: 'Relational algebra, SQL optimization, normalization, ACID transactions, and B+ tree indexing.',
      color: '#059669',
      icon: 'Database',
      targetScore: 85,
      chapters: [
        { title: 'Relational Design', topics: ['Normalization (3NF/BCNF)', 'Functional Dependencies'] },
        { title: 'Transactions & Concurrency', topics: ['ACID & Isolation Levels', 'Two-Phase Locking'] },
        { title: 'Indexing & Storage', topics: ['B+ Trees', 'Query Optimization'] },
      ],
    },
    {
      code: 'CS210',
      title: 'Data Structures and Algorithms',
      description: 'Asymptotic analysis, trees, graphs, dynamic programming, and greedy algorithms.',
      color: '#7c3aed',
      icon: 'GitBranch',
      targetScore: 88,
      chapters: [
        { title: 'Algorithm Analysis', topics: ['Master Theorem', 'Big-O Bounds'] },
        { title: 'Graph Algorithms', topics: ['Shortest Paths', 'Minimum Spanning Trees'] },
        { title: 'Dynamic Programming', topics: ['Memoization & Tabulation', 'Knapsack Problems'] },
      ],
    },
    {
      code: 'CS340',
      title: 'Software Engineering',
      description: 'Requirements engineering, architectural patterns, testing strategies, and DevOps practices.',
      color: '#d97706',
      icon: 'Layers',
      targetScore: 80,
      chapters: [
        { title: 'Software Architecture', topics: ['SOLID Principles', 'Design Patterns'] },
        { title: 'Testing & QA', topics: ['Unit & Integration Testing', 'Cyclomatic Complexity'] },
      ],
    },
  ];

  const courseMap = new Map<string, string>();
  const chapterMap = new Map<string, string>();
  const topicMap = new Map<string, string>();

  for (const spec of courseSpecs) {
    const course = await prisma.course.create({
      data: {
        userId: user.id,
        code: spec.code,
        title: spec.title,
        description: spec.description,
        color: spec.color,
        icon: spec.icon,
        targetScore: spec.targetScore,
      },
    });
    courseMap.set(spec.title, course.id);

    for (let ci = 0; ci < spec.chapters.length; ci += 1) {
      const chSpec = spec.chapters[ci];
      const chapter = await prisma.chapter.create({
        data: {
          courseId: course.id,
          title: chSpec.title,
          orderIndex: ci,
        },
      });
      chapterMap.set(`${spec.title}::${chSpec.title}`, chapter.id);

      for (let ti = 0; ti < chSpec.topics.length; ti += 1) {
        const topic = await prisma.topic.create({
          data: {
            chapterId: chapter.id,
            title: chSpec.topics[ti],
            orderIndex: ti,
          },
        });
        topicMap.set(`${spec.title}::${chSpec.topics[ti]}`, topic.id);
      }
    }
  }

  interface SeedQuestion {
    course: string;
    chapter: string;
    topic: string;
    text: string;
    type: QuestionType;
    difficulty: Difficulty;
    marks: number;
    correctAnswer?: string;
    answerTolerance?: number;
    unit?: string;
    matchingPairs?: Array<{ left: string; right: string }>;
    rubricKeywords?: string[];
    explanation: string;
    explanationMeta: Record<string, unknown>;
    options?: Array<{ label: string; text: string; isCorrect: boolean; explanation?: string }>;
    hints: [string, string, string];
    tags: string[];
    isSavedDifficult?: boolean;
    provenance?: 'VERIFIED_SOURCE' | 'MANUAL' | 'AI_GENERATED_UNVERIFIED';
  }

  const seedQuestions: SeedQuestion[] = [
    // Operating Systems
    {
      course: 'Operating Systems',
      chapter: 'Concurrency & Deadlocks',
      topic: 'Banker Algorithm',
      text: 'Which of the following is NOT one of the four Coffman conditions necessary for a deadlock to occur?',
      type: 'MCQ',
      difficulty: 'EASY',
      marks: 1,
      correctAnswer: 'C',
      options: [
        { label: 'A', text: 'Mutual exclusion', isCorrect: false, explanation: 'Required: at least one resource must be non-shareable.' },
        { label: 'B', text: 'Hold and wait', isCorrect: false, explanation: 'Required: a process holds one resource while waiting for another.' },
        { label: 'C', text: 'Preemption allowed', isCorrect: true, explanation: 'Deadlock requires NO preemption, not preemption allowed.' },
        { label: 'D', text: 'Circular wait', isCorrect: false, explanation: 'Required: a closed chain of waiting processes exists.' },
      ],
      explanation: 'Deadlock occurs only when all four Coffman conditions hold simultaneously: mutual exclusion, hold and wait, NO preemption, and circular wait.',
      explanationMeta: {
        whyCorrect: 'Preemption breaks a potential deadlock because resources can be forcibly reclaimed from a waiting process.',
        whyOthersIncorrect: [
          { option: 'A: Mutual exclusion', reason: 'A genuine Coffman condition.' },
          { option: 'B: Hold and wait', reason: 'A genuine Coffman condition.' },
          { option: 'D: Circular wait', reason: 'A genuine Coffman condition.' },
        ],
        conceptExplanation: 'Breaking any single one of the four Coffman conditions guarantees deadlock prevention.',
        practicalExample: 'Database engines detect circular wait graphs and abort one transaction (preemption) to resolve deadlock.',
        commonMistakes: ['Misreading "preemption allowed" as "no preemption".'],
        relatedConcepts: ['Deadlock prevention', 'Resource allocation graph', 'Banker algorithm'],
        recommendedRevisionTopic: 'Banker Algorithm',
        sourceGrounded: true,
      },
      hints: [
        'Think about what allows the OS to forcefully reclaim a resource.',
        'Recall the four Coffman conditions: mutual exclusion, hold-and-wait, circular wait, and one about taking resources back.',
        'Deadlock requires the *absence* of preemption, so which option reverses that?',
      ],
      tags: ['deadlock', 'coffman', 'concurrency'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Operating Systems',
      chapter: 'Virtual Memory',
      topic: 'Paging & TLB',
      text: 'A system has a TLB hit ratio of 90%, TLB lookup time of 10 ns, and main memory access time of 100 ns. Calculate the Effective Memory Access Time (EMAT) in nanoseconds.',
      type: 'NUMERICAL',
      difficulty: 'MEDIUM',
      marks: 4,
      correctAnswer: '120',
      answerTolerance: 0.5,
      unit: 'ns',
      explanation: 'EMAT = h(t_TLB + t_mem) + (1 - h)(t_TLB + 2*t_mem) = 0.9*(110) + 0.1*(210) = 99 + 21 = 120 ns.',
      explanationMeta: {
        whyCorrect: 'On a TLB hit you pay 1 TLB + 1 memory access; on a miss you pay 1 TLB + 1 page-table access + 1 data access.',
        whyOthersIncorrect: [],
        conceptExplanation: 'The TLB caches recent virtual-to-physical translations to avoid doubling every memory reference.',
        practicalExample: 'Modern CPUs use multi-level TLBs with >98% hit rates to keep EMAT close to DRAM latency.',
        commonMistakes: ['Forgetting to include TLB lookup time on a TLB miss.', 'Using only 1 memory access instead of 2 on a TLB miss.'],
        relatedConcepts: ['TLB', 'Paging', 'Page table'],
        recommendedRevisionTopic: 'Paging & TLB',
        calculation: {
          given: 'Hit ratio h = 0.90, TLB time t_TLB = 10 ns, Memory access t_mem = 100 ns',
          required: 'Effective Memory Access Time (EMAT) in ns',
          formula: 'EMAT = h × (t_TLB + t_mem) + (1 − h) × (t_TLB + 2 × t_mem)',
          substitution: 'EMAT = 0.90 × (10 + 100) + 0.10 × (10 + 200)',
          steps: [
            '1. Hit case: 10 ns + 100 ns = 110 ns',
            '2. Miss case: 10 ns + 100 ns (page table) + 100 ns (frame) = 210 ns',
            '3. Weighted average: 0.90 × 110 + 0.10 × 210 = 99 + 21 = 120 ns',
          ],
          finalAnswer: '120 ns',
        },
        sourceGrounded: true,
      },
      hints: [
        'Break memory access into two cases: TLB hit and TLB miss.',
        'On a miss, you access memory twice after checking the TLB (once for the page table, once for the actual word).',
        'Compute 0.9*(10 + 100) + 0.1*(10 + 200).',
      ],
      tags: ['tlb', 'paging', 'emat', 'calculation'],
      isSavedDifficult: true,
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Operating Systems',
      chapter: 'Virtual Memory',
      topic: 'Page Replacement',
      text: 'Belady’s anomaly can occur when using the Least Recently Used (LRU) page replacement algorithm.',
      type: 'TRUE_FALSE',
      difficulty: 'MEDIUM',
      marks: 1,
      correctAnswer: 'False',
      explanation: 'LRU is a stack algorithm, so allocating more frames can never increase page faults. Belady’s anomaly occurs in FIFO.',
      explanationMeta: {
        whyCorrect: 'Stack algorithms satisfy the inclusion property: pages in memory with n frames are always a subset of those with n+1 frames.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Optimal and LRU belong to stack algorithms; FIFO does not and exhibits Belady’s anomaly.',
        practicalExample: 'Reference string 1,2,3,4,1,2,5,1,2,3,4,5 gives 9 faults with 3 frames and 10 faults with 4 frames under FIFO.',
        commonMistakes: ['Assuming any practical replacement algorithm suffers from Belady’s anomaly.'],
        relatedConcepts: ['FIFO', 'Stack algorithms', 'Optimal replacement'],
        recommendedRevisionTopic: 'Page Replacement',
        sourceGrounded: true,
      },
      hints: [
        'Think about whether LRU satisfies the stack inclusion property.',
        'Which classic algorithm actually suffers from more frames causing more faults?',
        'FIFO exhibits Belady’s anomaly; LRU and Optimal are immune to it.',
      ],
      tags: ['paging', 'lru', 'belady'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Operating Systems',
      chapter: 'Process Scheduling',
      topic: 'Preemptive Scheduling',
      text: 'Match each CPU scheduling algorithm with its primary characteristic or risk.',
      type: 'MATCHING',
      difficulty: 'MEDIUM',
      marks: 4,
      matchingPairs: [
        { left: 'Shortest Job First (SJF)', right: 'Optimal average waiting time but risks starvation' },
        { left: 'Round Robin (RR)', right: 'Fair time-sharing controlled by time quantum' },
        { left: 'First-Come First-Served (FCFS)', right: 'Suffers from the convoy effect' },
        { left: 'Multi-Level Feedback Queue', right: 'Adapts priority based on past CPU burst behavior' },
      ],
      explanation: 'SJF minimizes average wait time when bursts are known, RR uses a quantum for responsiveness, FCFS suffers from convoy effect, and MLFQ demotes CPU-bound jobs.',
      explanationMeta: {
        whyCorrect: 'Each algorithm trades fairness, turnaround time, and implementation complexity differently.',
        whyOthersIncorrect: [],
        conceptExplanation: 'OS schedulers balance throughput, turnaround time, waiting time, and response time.',
        practicalExample: 'Linux CFS borrows fairness principles similar to proportional-share Round Robin.',
        commonMistakes: ['Confusing convoy effect (FCFS) with starvation (SJF/priority).'],
        relatedConcepts: ['Time quantum', 'Starvation', 'Aging'],
        recommendedRevisionTopic: 'Preemptive Scheduling',
        sourceGrounded: true,
      },
      hints: [
        'Recall which algorithm gets stuck behind one long CPU-bound job at the front of the queue.',
        'Time quantum belongs to Round Robin; dynamic priority adjustment belongs to MLFQ.',
        'SJF achieves provably minimal average wait time among non-preemptive schedules.',
      ],
      tags: ['scheduling', 'sjf', 'round-robin'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Operating Systems',
      chapter: 'Process Scheduling',
      topic: 'Round Robin & Turnaround',
      text: 'In CPU scheduling, the time from submission of a process to its completion is called ________ time.',
      type: 'FILL_BLANK',
      difficulty: 'EASY',
      marks: 1,
      correctAnswer: 'turnaround',
      explanation: 'Turnaround time = Completion time − Arrival time.',
      explanationMeta: {
        whyCorrect: 'Turnaround time measures total elapsed time including waiting and execution.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Waiting time excludes CPU execution time; response time stops at the first output.',
        practicalExample: 'If a job arrives at t=2 and finishes at t=11, its turnaround time is 9 units.',
        commonMistakes: ['Confusing turnaround time with waiting time or response time.'],
        relatedConcepts: ['Waiting time', 'Response time', 'Throughput'],
        recommendedRevisionTopic: 'Round Robin & Turnaround',
        sourceGrounded: true,
      },
      hints: [
        'It is not waiting time (which only counts time in the ready queue).',
        'Formula: Completion Time − Arrival Time.',
        'The term starts with the letter "t" and describes the complete "turn around" of a job.',
      ],
      tags: ['scheduling', 'turnaround'],
      provenance: 'MANUAL',
    },
    {
      course: 'Operating Systems',
      chapter: 'Concurrency & Deadlocks',
      topic: 'Mutex & Semaphores',
      text: 'Explain the key difference between a binary semaphore and a mutex, including ownership semantics and priority inversion mitigation.',
      type: 'ESSAY',
      difficulty: 'HARD',
      marks: 10,
      correctAnswer: 'A mutex enforces thread ownership (only the locking thread may unlock it) and supports priority inheritance to mitigate priority inversion. A binary semaphore is a signaling mechanism without ownership so any thread can call signal/post.',
      rubricKeywords: ['ownership', 'mutex', 'semaphore', 'signaling', 'priority inversion', 'priority inheritance', 'lock', 'unlock'],
      explanation: 'A mutex is a locking mechanism with strict thread ownership that enables priority inheritance protocols. A binary semaphore acts as a signaling primitive without ownership, making it suitable for cross-thread event notification.',
      explanationMeta: {
        whyCorrect: 'Strong answers contrast ownership, intended use case (mutual exclusion vs signaling), and real-time priority inheritance.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Ownership lets the kernel identify which thread currently holds the lock so it can temporarily boost that thread’s priority.',
        practicalExample: 'The Mars Pathfinder mission experienced priority inversion on a mutex before enabling priority inheritance.',
        commonMistakes: ['Saying mutexes and binary semaphores are completely identical.'],
        relatedConcepts: ['Condition variables', 'Critical section', 'Spinlock'],
        recommendedRevisionTopic: 'Mutex & Semaphores',
        sourceGrounded: true,
      },
      hints: [
        'Think about which thread is allowed to call unlock/signal.',
        'Consider the difference between mutual exclusion (protecting data) and event signaling.',
        'Mention priority inversion and how ownership allows priority inheritance.',
      ],
      tags: ['mutex', 'semaphore', 'concurrency', 'priority-inversion'],
      isSavedDifficult: true,
      provenance: 'VERIFIED_SOURCE',
    },
    // Computer Networks
    {
      course: 'Computer Networks',
      chapter: 'Transport Layer',
      topic: 'TCP Congestion Control',
      text: 'During TCP Reno congestion control, what happens to cwnd and ssthresh upon receiving 3 duplicate ACKs?',
      type: 'MCQ',
      difficulty: 'MEDIUM',
      marks: 2,
      correctAnswer: 'B',
      options: [
        { label: 'A', text: 'cwnd resets to 1 MSS; ssthresh stays unchanged', isCorrect: false, explanation: 'Resetting cwnd to 1 MSS occurs on a timeout, not 3 duplicate ACKs.' },
        { label: 'B', text: 'ssthresh = cwnd / 2; cwnd enters Fast Recovery (~ssthresh + 3 MSS)', isCorrect: true, explanation: '3 duplicate ACKs signal mild congestion, triggering Fast Retransmit & Fast Recovery.' },
        { label: 'C', text: 'Both cwnd and ssthresh double immediately', isCorrect: false, explanation: 'Doubling happens only per RTT during Slow Start.' },
        { label: 'D', text: 'Connection terminates with RST', isCorrect: false, explanation: 'RST is for invalid/aborted connections.' },
      ],
      explanation: 'Unlike timeouts (which drop cwnd to 1 MSS), 3 duplicate ACKs prove packets are still flowing, so TCP Reno halves ssthresh and enters Fast Recovery.',
      explanationMeta: {
        whyCorrect: '3 dup ACKs trigger multiplicative decrease by half rather than a full slow-start reset.',
        whyOthersIncorrect: [
          { option: 'A', reason: 'Describes timeout handling (and ssthresh still halves on timeout).' },
          { option: 'C', reason: 'Slow Start increases cwnd exponentially.' },
          { option: 'D', reason: 'Duplicate ACKs never send RST.' },
        ],
        conceptExplanation: 'AIMD (Additive Increase Multiplicative Decrease) keeps throughput high while backing off promptly on loss.',
        practicalExample: 'If cwnd = 32 MSS when 3 dup ACKs arrive, ssthresh becomes 16 MSS and fast recovery avoids resetting to 1.',
        commonMistakes: ['Confusing TCP Tahoe (always resets to 1) with TCP Reno (Fast Recovery).'],
        relatedConcepts: ['Slow Start', 'Fast Retransmit', 'AIMD'],
        recommendedRevisionTopic: 'TCP Congestion Control',
        sourceGrounded: true,
      },
      hints: [
        'Compare how TCP Reno treats a timeout versus 3 duplicate ACKs.',
        '3 duplicate ACKs imply later packets are still reaching the receiver.',
        'TCP Reno uses Fast Recovery, halving ssthresh rather than dropping cwnd to 1 MSS.',
      ],
      tags: ['tcp', 'reno', 'congestion-control'],
      isSavedDifficult: true,
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Computer Networks',
      chapter: 'Network Layer',
      topic: 'CIDR Subnetting',
      text: 'How many usable host IPv4 addresses are available in a /26 subnet?',
      type: 'NUMERICAL',
      difficulty: 'EASY',
      marks: 2,
      correctAnswer: '62',
      answerTolerance: 0,
      unit: 'hosts',
      explanation: 'A /26 leaves 32 − 26 = 6 host bits → 2^6 = 64 total addresses, minus 2 (network & broadcast) = 62 usable hosts.',
      explanationMeta: {
        whyCorrect: 'Network address (.0) and broadcast address (.63) cannot be assigned to hosts.',
        whyOthersIncorrect: [],
        conceptExplanation: 'CIDR subnetting allocates a prefix of length n and leaves (32 − n) host bits.',
        practicalExample: '192.168.10.0/26 assigns hosts 192.168.10.1 through 192.168.10.62.',
        commonMistakes: ['Forgetting to subtract 2 for network and broadcast addresses (answering 64).'],
        relatedConcepts: ['Subnet mask', 'VLSM', 'Broadcast address'],
        recommendedRevisionTopic: 'CIDR Subnetting',
        calculation: {
          given: 'IPv4 CIDR prefix /26 (total address length = 32 bits)',
          required: 'Number of usable host addresses',
          formula: 'Usable hosts = 2^(32 − prefix) − 2',
          substitution: '2^(32 − 26) − 2 = 2^6 − 2',
          steps: [
            '1. Host bits = 32 − 26 = 6 bits',
            '2. Total addresses = 2^6 = 64',
            '3. Subtract network and broadcast addresses: 64 − 2 = 62',
          ],
          finalAnswer: '62 hosts',
        },
        sourceGrounded: true,
      },
      hints: [
        'IPv4 addresses contain 32 bits total.',
        'Find the remaining host bits: 32 − 26.',
        'Compute 2^6 and subtract the network and broadcast addresses.',
      ],
      tags: ['cidr', 'subnetting', 'ipv4', 'calculation'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Computer Networks',
      chapter: 'Application Layer',
      topic: 'DNS & HTTP',
      text: 'DNS primarily uses UDP port ________ for standard name resolution queries.',
      type: 'FILL_BLANK',
      difficulty: 'EASY',
      marks: 1,
      correctAnswer: '53',
      explanation: 'DNS uses port 53 (UDP for standard small queries, TCP for zone transfers and large responses).',
      explanationMeta: {
        whyCorrect: 'Well-known port 53 is reserved by IANA for DNS.',
        whyOthersIncorrect: [],
        conceptExplanation: 'UDP avoids 3-way handshake overhead for small single-packet DNS lookups.',
        practicalExample: 'A DNSSEC response exceeding 512 bytes may fall back to TCP port 53.',
        commonMistakes: ['Confusing port 53 (DNS) with port 67/68 (DHCP) or port 80 (HTTP).'],
        relatedConcepts: ['UDP', 'Zone transfer', 'Recursive resolver'],
        recommendedRevisionTopic: 'DNS & HTTP',
        sourceGrounded: true,
      },
      hints: [
        'It is a two-digit well-known port below 100.',
        'Smaller than HTTP (80) and DHCP (67/68), larger than SSH (22).',
        'DNS listens on port 5x.',
      ],
      tags: ['dns', 'ports', 'udp'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Computer Networks',
      chapter: 'Transport Layer',
      topic: 'UDP & Multiplexing',
      text: 'Why is UDP preferred over TCP for real-time VoIP audio streaming?',
      type: 'SHORT_ANSWER',
      difficulty: 'MEDIUM',
      marks: 3,
      correctAnswer: 'UDP has lower latency and avoids head-of-line blocking because it does not perform handshakes, congestion backoff, or retransmissions of stale audio packets.',
      rubricKeywords: ['latency', 'retransmission', 'handshake', 'overhead', 'head-of-line'],
      explanation: 'For live voice, late retransmitted packets are useless. UDP provides low overhead without connection setup or blocking retransmissions.',
      explanationMeta: {
        whyCorrect: 'Addresses latency sensitivity, lack of retransmissions, and smaller header overhead (8 bytes vs 20 bytes).',
        whyOthersIncorrect: [],
        conceptExplanation: 'Application-layer protocols like RTP run over UDP to handle jitter buffering gracefully.',
        practicalExample: 'WebRTC media streams run over SRTP/UDP.',
        commonMistakes: ['Saying UDP is faster simply because it encrypts less.'],
        relatedConcepts: ['RTP', 'Jitter', 'Head-of-line blocking'],
        recommendedRevisionTopic: 'UDP & Multiplexing',
        sourceGrounded: true,
      },
      hints: [
        'Think about what happens to a live call when a packet is lost and TCP pauses to retransmit it.',
        'Consider handshake delay, header overhead, and head-of-line blocking.',
        'In real-time audio, a late packet is often worse than a dropped packet.',
      ],
      tags: ['udp', 'voip', 'latency'],
      provenance: 'VERIFIED_SOURCE',
    },
    // Database Systems
    {
      course: 'Database Systems',
      chapter: 'Transactions & Concurrency',
      topic: 'ACID & Isolation Levels',
      text: 'Which SQL isolation level prevents dirty reads and non-repeatable reads, while still permitting phantom reads in the SQL-92 standard?',
      type: 'MCQ',
      difficulty: 'MEDIUM',
      marks: 2,
      correctAnswer: 'C',
      options: [
        { label: 'A', text: 'READ UNCOMMITTED', isCorrect: false },
        { label: 'B', text: 'READ COMMITTED', isCorrect: false },
        { label: 'C', text: 'REPEATABLE READ', isCorrect: true },
        { label: 'D', text: 'SERIALIZABLE', isCorrect: false },
      ],
      explanation: 'SQL-92 defines REPEATABLE READ as eliminating dirty and non-repeatable reads, while allowing phantom reads (though engines like PostgreSQL MVCC prevent phantoms too).',
      explanationMeta: {
        whyCorrect: 'REPEATABLE READ holds read locks/snapshots on accessed rows, preventing updates to them during the transaction.',
        whyOthersIncorrect: [
          { option: 'A', reason: 'Allows all three anomalies.' },
          { option: 'B', reason: 'Prevents dirty reads only.' },
          { option: 'D', reason: 'Prevents all three anomalies including phantom reads.' },
        ],
        conceptExplanation: 'Isolation levels trade concurrency throughput against read consistency anomalies.',
        practicalExample: 'Financial ledger reconciliations often require REPEATABLE READ or SERIALIZABLE.',
        commonMistakes: ['Confusing non-repeatable read (row changed) with phantom read (new row inserted matching predicate).'],
        relatedConcepts: ['MVCC', 'Dirty read', 'Phantom read'],
        recommendedRevisionTopic: 'ACID & Isolation Levels',
        sourceGrounded: true,
      },
      hints: [
        'Recall the four SQL-92 levels ordered weakest to strongest.',
        'Dirty read -> READ COMMITTED; Non-repeatable read -> next level up.',
        'The level sits immediately below SERIALIZABLE.',
      ],
      tags: ['acid', 'isolation', 'sql', 'transactions'],
      isSavedDifficult: true,
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Database Systems',
      chapter: 'Relational Design',
      topic: 'Normalization (3NF/BCNF)',
      text: 'Every relation in Boyce-Codd Normal Form (BCNF) is automatically in Third Normal Form (3NF).',
      type: 'TRUE_FALSE',
      difficulty: 'EASY',
      marks: 1,
      correctAnswer: 'True',
      explanation: 'BCNF is strictly stronger than 3NF: every non-trivial functional dependency X → Y must have X as a superkey.',
      explanationMeta: {
        whyCorrect: '3NF allows Y to be a prime attribute even if X is not a superkey; BCNF removes that exception.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Note that BCNF decomposition always preserves lossless join, though not always every functional dependency.',
        practicalExample: 'A relation with overlapping composite candidate keys can be in 3NF yet violate BCNF.',
        commonMistakes: ['Thinking the converse (every 3NF is BCNF) is true.'],
        relatedConcepts: ['Superkey', 'Functional dependency', 'Lossless join'],
        recommendedRevisionTopic: 'Normalization (3NF/BCNF)',
        sourceGrounded: true,
      },
      hints: [
        'Ask which normal form imposes the stricter rule on determinants.',
        'Compare prime-attribute exceptions between 3NF and BCNF.',
        'BCNF eliminates all transitive and partial anomalies including overlapping key cases.',
      ],
      tags: ['normalization', 'bcnf', '3nf'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Database Systems',
      chapter: 'Indexing & Storage',
      topic: 'B+ Trees',
      text: 'Why do relational databases favor B+ trees over standard B-trees for range queries and disk-backed indexing?',
      type: 'SHORT_ANSWER',
      difficulty: 'MEDIUM',
      marks: 3,
      correctAnswer: 'B+ trees store all data pointers only in leaf nodes and link leaf nodes sequentially, allowing higher fan-out in internal nodes and fast sequential range scans.',
      rubricKeywords: ['leaf', 'linked', 'range', 'fan-out', 'internal', 'sequential'],
      explanation: 'Removing data pointers from internal nodes packs more keys per disk page (higher fan-out, lower tree height), and linked leaves make BETWEEN/range queries sequential.',
      explanationMeta: {
        whyCorrect: 'Mentions leaf-only data storage, linked sibling leaves, and higher branching factor.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Minimizing disk I/O pages read is the dominant goal of database index structures.',
        practicalExample: 'PostgreSQL B-tree indexes are in fact Lehman-Yao variants of B+ trees.',
        commonMistakes: ['Claiming B+ trees have better worst-case height than hashes for equality only.'],
        relatedConcepts: ['Fan-out', 'Disk page I/O', 'Sequential scan'],
        recommendedRevisionTopic: 'B+ Trees',
        sourceGrounded: true,
      },
      hints: [
        'Compare where data records or tuple pointers live in B-trees vs B+ trees.',
        'Think about what extra pointer connects leaf nodes together.',
        'Smaller internal nodes fit more keys per disk block (higher fan-out).',
      ],
      tags: ['b-plus-tree', 'indexing', 'storage'],
      provenance: 'VERIFIED_SOURCE',
    },
    // Data Structures & Algorithms
    {
      course: 'Data Structures and Algorithms',
      chapter: 'Algorithm Analysis',
      topic: 'Master Theorem',
      text: 'Using the Master Theorem, what is the tight asymptotic bound for T(n) = 2T(n/2) + n log n?',
      type: 'MCQ',
      difficulty: 'HARD',
      marks: 2,
      correctAnswer: 'C',
      options: [
        { label: 'A', text: 'Θ(n log n)', isCorrect: false },
        { label: 'B', text: 'Θ(n²)', isCorrect: false },
        { label: 'C', text: 'Θ(n log² n)', isCorrect: true },
        { label: 'D', text: 'Θ(n^(3/2))', isCorrect: false },
      ],
      explanation: 'a=2, b=2 ⇒ n^(log_b a) = n. f(n) = n log n = Θ(n^(log_b a) · log^1 n), which falls under the extended Case 2 giving Θ(n log² n).',
      explanationMeta: {
        whyCorrect: 'Extended Case 2 applies when f(n) = Θ(n^(log_b a) log^k n), yielding Θ(n^(log_b a) log^(k+1) n).',
        whyOthersIncorrect: [
          { option: 'A', reason: 'That would hold for f(n) = Θ(n), like Merge Sort.' },
          { option: 'B', reason: 'Overestimates the work per level.' },
          { option: 'D', reason: 'Not matching n log^k n.' },
        ],
        conceptExplanation: 'Each of the log n recursion levels contributes Θ(n log n) work.',
        practicalExample: 'Divide-and-conquer routines that call an O(n log n) sort inside each merge step.',
        commonMistakes: ['Incorrectly invoking Case 3 (log n is NOT polynomially larger than 1).'],
        relatedConcepts: ['Recurrence relations', 'Recursion tree'],
        recommendedRevisionTopic: 'Master Theorem',
        sourceGrounded: true,
      },
      hints: [
        'Identify a = 2, b = 2, and compute n^(log_b a).',
        'Ask whether log n grows polynomially faster than 1 (n^ε). It does not!',
        'Apply the extended Case 2 of the Master Theorem with k = 1.',
      ],
      tags: ['master-theorem', 'recurrence', 'complexity'],
      isSavedDifficult: true,
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Data Structures and Algorithms',
      chapter: 'Graph Algorithms',
      topic: 'Shortest Paths',
      text: 'Dijkstra’s algorithm always produces correct shortest paths on graphs containing negative edge weights.',
      type: 'TRUE_FALSE',
      difficulty: 'EASY',
      marks: 1,
      correctAnswer: 'False',
      explanation: 'Dijkstra assumes finalized vertices cannot be improved later; negative edges violate that greedy invariant. Use Bellman-Ford instead.',
      explanationMeta: {
        whyCorrect: 'A negative edge encountered later can shorten an already-popped vertex’s distance.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Bellman-Ford runs in O(VE) and handles negative weights while detecting negative cycles.',
        practicalExample: 'Graph A→B (4), A→C (5), C→B (-3): Dijkstra pops B=4 early and misses A→C→B=2.',
        commonMistakes: ['Thinking adding a constant offset to all edges fixes Dijkstra (it changes path weights unevenly by edge count).'],
        relatedConcepts: ['Bellman-Ford', 'Greedy invariant', 'Negative cycle'],
        recommendedRevisionTopic: 'Shortest Paths',
        sourceGrounded: true,
      },
      hints: [
        'Think about Dijkstra’s greedy assumption when popping the minimum vertex.',
        'Can a path through a later unvisited vertex become shorter if an edge reduces distance?',
        'Use Bellman-Ford when negative edge weights exist.',
      ],
      tags: ['dijkstra', 'graphs', 'shortest-path'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Data Structures and Algorithms',
      chapter: 'Dynamic Programming',
      topic: 'Knapsack Problems',
      text: 'For the 0/1 Knapsack problem with n items and capacity W, the standard bottom-up dynamic programming table runs in O(n × W) time. For n = 12 items and W = 50, how many DP states (including row 0 and col 0) exist in the table?',
      type: 'NUMERICAL',
      difficulty: 'MEDIUM',
      marks: 3,
      correctAnswer: '663',
      answerTolerance: 0,
      unit: 'states',
      explanation: 'Including base-case row 0 and column 0, table dimensions are (n + 1) × (W + 1) = 13 × 51 = 663 states.',
      explanationMeta: {
        whyCorrect: 'Base cases require dp[0][w] = 0 and dp[i][0] = 0, adding 1 to each dimension.',
        whyOthersIncorrect: [],
        conceptExplanation: '0/1 Knapsack is pseudo-polynomial because W is exponential in its bit length.',
        practicalExample: 'Space can be reduced to O(W) using a 1D array iterated backward.',
        commonMistakes: ['Computing n × W = 600 and forgetting base row 0 and column 0.'],
        relatedConcepts: ['Pseudo-polynomial time', 'Tabulation'],
        recommendedRevisionTopic: 'Knapsack Problems',
        calculation: {
          given: 'n = 12 items, capacity W = 50, including base row 0 and column 0',
          required: 'Total number of DP table states',
          formula: 'States = (n + 1) × (W + 1)',
          substitution: '(12 + 1) × (50 + 1) = 13 × 51',
          steps: [
            '1. Rows for 0..12 items → 13 rows',
            '2. Columns for capacities 0..50 → 51 columns',
            '3. Product: 13 × 51 = 663 states',
          ],
          finalAnswer: '663 states',
        },
        sourceGrounded: true,
      },
      hints: [
        'Count carefully: indices run from 0 through n and 0 through W inclusive.',
        'Use (n + 1) × (W + 1).',
        'Multiply 13 by 51.',
      ],
      tags: ['dp', 'knapsack', 'calculation'],
      provenance: 'VERIFIED_SOURCE',
    },
    // Software Engineering
    {
      course: 'Software Engineering',
      chapter: 'Software Architecture',
      topic: 'SOLID Principles',
      text: 'Match each SOLID principle to its core design rule.',
      type: 'MATCHING',
      difficulty: 'EASY',
      marks: 4,
      matchingPairs: [
        { left: 'SRP', right: 'A class should have only one reason to change' },
        { left: 'OCP', right: 'Open for extension, closed for modification' },
        { left: 'LSP', right: 'Subtypes must be substitutable for their base types' },
        { left: 'DIP', right: 'Depend on abstractions rather than concretions' },
      ],
      explanation: 'SOLID encourages loosely coupled, maintainable object-oriented modules.',
      explanationMeta: {
        whyCorrect: 'Matches the standard definitions coined by Robert C. Martin.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Separating stable abstractions from volatile details reduces change ripple effects.',
        practicalExample: 'Injecting an AIProvider interface into a service demonstrates DIP and OCP.',
        commonMistakes: ['Confusing ISP (small focused interfaces) with SRP (single actor/reason to change).'],
        relatedConcepts: ['Dependency Injection', 'Polymorphism', 'Clean Architecture'],
        recommendedRevisionTopic: 'SOLID Principles',
        sourceGrounded: true,
      },
      hints: [
        'S stands for Single Responsibility; O stands for Open/Closed.',
        'L deals with subtype substitutability; D deals with Dependency Inversion.',
        'Connect each acronym to its exact verb: change, extend, substitute, abstract.',
      ],
      tags: ['solid', 'architecture', 'design'],
      provenance: 'VERIFIED_SOURCE',
    },
    {
      course: 'Software Engineering',
      chapter: 'Testing & QA',
      topic: 'Cyclomatic Complexity',
      text: 'A control-flow graph has E = 14 edges, N = 11 nodes, and P = 1 connected component. Calculate its McCabe cyclomatic complexity M.',
      type: 'NUMERICAL',
      difficulty: 'MEDIUM',
      marks: 3,
      correctAnswer: '5',
      answerTolerance: 0,
      unit: 'paths',
      explanation: 'M = E − N + 2P = 14 − 11 + 2(1) = 5.',
      explanationMeta: {
        whyCorrect: 'Cyclomatic complexity counts the minimum number of linearly independent paths through code.',
        whyOthersIncorrect: [],
        conceptExplanation: 'Higher cyclomatic complexity correlates with harder testing and higher defect density.',
        practicalExample: 'Teams often flag functions with M > 10 for refactoring.',
        commonMistakes: ['Forgetting the factor of 2 in +2P.'],
        relatedConcepts: ['Basis path testing', 'Branch coverage'],
        recommendedRevisionTopic: 'Cyclomatic Complexity',
        calculation: {
          given: 'E = 14 edges, N = 11 nodes, P = 1 connected component',
          required: 'Cyclomatic complexity M',
          formula: 'M = E − N + 2P',
          substitution: 'M = 14 − 11 + 2(1)',
          steps: ['1. Compute E − N = 14 − 11 = 3', '2. Compute 2P = 2', '3. Add: 3 + 2 = 5'],
          finalAnswer: '5',
        },
        sourceGrounded: true,
      },
      hints: [
        'Recall McCabe’s graph formula involving E, N, and P.',
        'Formula: M = E − N + 2P.',
        'Plug in 14 − 11 + 2 × 1.',
      ],
      tags: ['testing', 'mccabe', 'complexity', 'calculation'],
      provenance: 'VERIFIED_SOURCE',
    },
  ];

  const createdQuestions: Array<{ id: string; course: string; topic: string; chapter: string; type: QuestionType; difficulty: Difficulty; marks: number; text: string }> = [];

  for (const sq of seedQuestions) {
    const courseId = courseMap.get(sq.course)!;
    const chapterId = chapterMap.get(`${sq.course}::${sq.chapter}`)!;
    const topicId = topicMap.get(`${sq.course}::${sq.topic}`)!;

    const q = await prisma.question.create({
      data: {
        userId: user.id,
        courseId,
        chapterId,
        topicId,
        questionText: sq.text,
        questionType: sq.type,
        difficulty: sq.difficulty,
        marks: sq.marks,
        correctAnswer: sq.correctAnswer ?? null,
        answerTolerance: sq.answerTolerance ?? null,
        unit: sq.unit ?? null,
        matchingPairsJson: sq.matchingPairs ?? undefined,
        rubricKeywordsJson: sq.rubricKeywords ?? undefined,
        explanation: sq.explanation,
        explanationMetaJson: sq.explanationMeta as never,
        answerProvenance: sq.provenance ?? 'VERIFIED_SOURCE',
        tags: sq.tags,
        isSavedDifficult: Boolean(sq.isSavedDifficult),
        options: sq.options
          ? {
              create: sq.options.map((o, idx) => ({
                label: o.label,
                text: o.text,
                isCorrect: o.isCorrect,
                explanation: o.explanation ?? null,
                orderIndex: idx,
              })),
            }
          : undefined,
        hints: {
          create: sq.hints.map((content, idx) => ({
            level: idx + 1,
            content,
            isAiGenerated: false,
          })),
        },
      },
    });
    createdQuestions.push({
      id: q.id,
      course: sq.course,
      chapter: sq.chapter,
      topic: sq.topic,
      type: sq.type,
      difficulty: sq.difficulty,
      marks: sq.marks,
      text: sq.text,
    });
  }

  // Create realistic historical completed exams so Analytics & Dashboard have real DB-backed metrics immediately
  const daysAgo = (d: number) => {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() - d);
    return dt;
  };

  const seedExamHistory = [
    {
      title: 'OS Midterm Practice #1',
      course: 'Operating Systems',
      mode: 'PRACTICE' as const,
      daysBack: 5,
      scoreRatio: 0.65,
      durationMin: 25,
      timeSpentSec: 1120,
      wrongIndices: [1, 5],
    },
    {
      title: 'Computer Networks Quiz — Transport & CIDR',
      course: 'Computer Networks',
      mode: 'LEARNING' as const,
      daysBack: 3,
      scoreRatio: 0.78,
      durationMin: 20,
      timeSpentSec: 780,
      wrongIndices: [0],
    },
    {
      title: 'DBMS Transactions & Indexing Check',
      course: 'Database Systems',
      mode: 'EXAM_SIMULATION' as const,
      daysBack: 2,
      scoreRatio: 0.83,
      durationMin: 20,
      timeSpentSec: 890,
      wrongIndices: [],
    },
    {
      title: 'DSA Asymptotics & Graphs Drill',
      course: 'Data Structures and Algorithms',
      mode: 'PRACTICE' as const,
      daysBack: 1,
      scoreRatio: 0.5,
      durationMin: 20,
      timeSpentSec: 940,
      wrongIndices: [0, 2],
    },
    {
      title: 'Software Engineering Design Review',
      course: 'Software Engineering',
      mode: 'EXAM_SIMULATION' as const,
      daysBack: 0,
      scoreRatio: 1.0,
      durationMin: 15,
      timeSpentSec: 540,
      wrongIndices: [],
    },
  ];

  for (const h of seedExamHistory) {
    const cId = courseMap.get(h.course)!;
    const qs = createdQuestions.filter((q) => q.course === h.course);
    const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
    const exam = await prisma.exam.create({
      data: {
        userId: user.id,
        courseId: cId,
        title: h.title,
        mode: h.mode,
        questionTypes: [...new Set(qs.map((q) => q.type))],
        totalMarks,
        durationMinutes: h.durationMin,
        passingScorePercent: 60,
        createdAt: daysAgo(h.daysBack),
      },
    });

    await prisma.examQuestion.createMany({
      data: qs.map((q, idx) => ({ examId: exam.id, questionId: q.id, orderIndex: idx, marks: q.marks })),
    });

    const submittedAt = daysAgo(h.daysBack);
    const startedAt = new Date(submittedAt.getTime() - h.timeSpentSec * 1000);
    const attempt = await prisma.examAttempt.create({
      data: {
        examId: exam.id,
        userId: user.id,
        mode: h.mode,
        status: 'SUBMITTED',
        startedAt,
        expiresAt: new Date(startedAt.getTime() + h.durationMin * 60 * 1000),
        submittedAt,
        timeSpentSeconds: h.timeSpentSec,
      },
    });

    let earned = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    for (let i = 0; i < qs.length; i += 1) {
      const q = qs[i];
      const isWrong = h.wrongIndices.includes(i);
      const isCorrect = !isWrong;
      if (isCorrect) {
        correctCount += 1;
        earned += q.marks;
      } else {
        incorrectCount += 1;
      }

      await prisma.studentAnswer.create({
        data: {
          attemptId: attempt.id,
          questionId: q.id,
          answerText: isCorrect ? 'Reviewed correct response' : 'Incorrect attempt response',
          isCorrect,
          scoreAwarded: isCorrect ? q.marks : 0,
          gradingFeedback: isCorrect
            ? 'Correct! Strong mastery of this concept.'
            : 'Incorrect — review the explanation and retry this topic.',
          answeredAt: submittedAt,
        },
      });

      const dayStart = new Date(Date.UTC(submittedAt.getUTCFullYear(), submittedAt.getUTCMonth(), submittedAt.getUTCDate()));
      const dayKey = dayStart.toISOString().slice(0, 10);
      const tId = topicMap.get(`${q.course}::${q.topic}`)!;
      const bucketKey = `${cId}:${tId}:${dayKey}`;
      await prisma.studyProgress.upsert({
        where: { userId_bucketKey: { userId: user.id, bucketKey } },
        create: {
          userId: user.id,
          courseId: cId,
          chapterId: chapterMap.get(`${q.course}::${q.chapter}`)!,
          topicId: tId,
          date: dayStart,
          bucketKey,
          attemptsCount: 1,
          questionsAnswered: 1,
          correctAnswers: isCorrect ? 1 : 0,
          studySeconds: Math.round(h.timeSpentSec / Math.max(1, qs.length)),
          masteryScore: isCorrect ? 100 : 0,
          lastStudiedAt: submittedAt,
        },
        update: {
          questionsAnswered: { increment: 1 },
          correctAnswers: { increment: isCorrect ? 1 : 0 },
          masteryScore: isCorrect ? 100 : 0,
        },
      });
    }

    const percentage = Math.round((earned / Math.max(1, totalMarks)) * 1000) / 10;
    await prisma.examResult.create({
      data: {
        attemptId: attempt.id,
        examId: exam.id,
        userId: user.id,
        totalQuestions: qs.length,
        answeredCount: qs.length,
        correctCount,
        incorrectCount,
        unansweredCount: 0,
        rawScore: earned,
        negativeDeductions: 0,
        finalScore: earned,
        maxScore: totalMarks,
        percentage,
        passed: percentage >= 60,
        timeSpentSeconds: h.timeSpentSec,
        chapterBreakdownJson: [],
        difficultyBreakdownJson: [],
        topicBreakdownJson: [],
        questionTypeBreakdownJson: [],
        weakTopicsJson: [],
        createdAt: submittedAt,
      },
    });
  }

  // Seed flashcards (due now so Revision Center is immediately actionable)
  const flashcardSeeds = [
    {
      course: 'Operating Systems',
      front: 'What is the Effective Memory Access Time (EMAT) formula with a TLB?',
      back: 'EMAT = h(t_TLB + t_mem) + (1 − h)(t_TLB + 2·t_mem)\n\nRemember to count the TLB lookup on BOTH hits and misses.',
      hint: 'Count memory accesses on a miss (page table + data word).',
      tags: ['tlb', 'paging'],
    },
    {
      course: 'Computer Networks',
      front: 'How does TCP Reno react to 3 duplicate ACKs vs a timeout?',
      back: '3 duplicate ACKs → Fast Recovery: ssthresh = cwnd/2, cwnd ≈ ssthresh + 3 MSS.\nTimeout → Severe congestion: ssthresh = cwnd/2, cwnd = 1 MSS (Slow Start).',
      hint: 'Compare mild vs severe congestion signals.',
      tags: ['tcp', 'reno'],
    },
    {
      course: 'Database Systems',
      front: 'Why does PostgreSQL / RDBMS use B+ trees instead of standard B-trees?',
      back: 'All data pointers live only in leaves (boosting internal node fan-out and shrinking height), and leaves are linked sequentially for fast range scans.',
      hint: 'Think about fan-out and range queries.',
      tags: ['b-plus-tree', 'indexing'],
    },
    {
      course: 'Data Structures and Algorithms',
      front: 'State the extended Case 2 bound of the Master Theorem.',
      back: 'If f(n) = Θ(n^(log_b a) · log^k n) for k ≥ 0, then T(n) = Θ(n^(log_b a) · log^(k+1) n).',
      hint: 'Multiply by one extra log n factor.',
      tags: ['master-theorem'],
    },
  ];

  for (const fc of flashcardSeeds) {
    await prisma.flashcard.create({
      data: {
        userId: user.id,
        courseId: courseMap.get(fc.course)!,
        front: fc.front,
        back: fc.back,
        hint: fc.hint,
        tags: fc.tags,
        nextReviewAt: new Date(Date.now() - 60_000),
      },
    });
  }

  console.log(`[seed] Created ${courseSpecs.length} courses, ${createdQuestions.length} questions, ${seedExamHistory.length} exam results, and ${flashcardSeeds.length} flashcards.`);
  console.log(`[seed] Demo login: ${demoEmail} / ExamForge2026!`);
}

main()
  .catch((err) => {
    console.error('[seed] Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
