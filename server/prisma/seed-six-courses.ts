import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, type Difficulty, type QuestionType } from '@prisma/client';
import { OS_CH1_NOTE, OS_CH1_QUESTIONS, type NoteSection } from './seed-os-ch1-data.js';
import { OS_CH2_NOTE, OS_CH2_QUESTIONS } from './seed-os-ch2-data.js';

const prisma = new PrismaClient();

const OS_CH5_NOTE = {
  title: 'File Systems & Disk Scheduling',
  subtitle: 'Interactive summary of OS Chapter 5: file attributes, organization methods, directories, partitioning/mounting/VFS, disk access time, and scheduling algorithms.',
  estimatedMin: 20,
  sectionsJson: [
    {
      id: 'ch5-lifecycle',
      badge: 'Section 1',
      title: 'Storage & Mounting Lifecycle',
      flow: {
        title: 'Partition → Format → Mount → VFS → Unmount',
        direction: 'horizontal',
        steps: [
          { label: 'Partition', detail: 'Divides one physical hard disk into logical sections treated as separate units.' },
          { label: 'Format', detail: 'Writes a file system structure (e.g., NTFS, Ext4) onto the partition before storing files.' },
          { label: 'Mount', detail: 'Registers the storage medium at a VFS mount point so files become accessible.' },
          { label: 'VFS', detail: 'Virtual File System abstraction exposing one uniform system-call interface across file systems.' },
          { label: 'Unmount', detail: 'Flushes queued writes, refreshes metadata, and disconnects safely.' },
        ],
      },
    },
    {
      id: 'ch5-org',
      badge: 'Section 2',
      title: 'File Organization & Directory Structures',
      tables: [
        {
          caption: 'Four File Organization Methods',
          headers: ['Method', 'Ordering / Access', 'Best Use / Key Note'],
          rows: [
            ['Sequential', 'Sorted by key field', 'Supports binary search'],
            ['Random / Direct', 'Mapped via record key', 'Fast direct retrieval'],
            ['Serial', 'One after another (unordered)', 'Magnetic tapes; slow search'],
            ['Indexed-Sequential', 'Sequential + index lookup', 'Fast access; extra index storage'],
          ],
        },
        {
          caption: 'Directory Structures',
          headers: ['Structure', 'Main Benefit', 'Limitation'],
          rows: [
            ['Single-level', 'Simplest common directory', 'Naming & grouping problems'],
            ['Two-level', 'Separate directory per user', 'No logical grouping (no subdirs)'],
            ['Tree-structured', 'Hierarchical subdirectories', 'Supports grouping & efficient search'],
          ],
        },
      ],
    },
    {
      id: 'ch5-disk',
      badge: 'Section 3',
      title: 'Disk Access Time & Scheduling',
      callout: {
        tone: 'formula',
        title: 'Formulas to Memorize',
        content: 'T_access = Ts (Seek Time) + Tr (Rotational Latency) + Tt (Transfer Time) + Tc (Controller Time)   |   Total Head Movement = Σ |Next Track − Current Track|',
      },
      tables: [
        {
          caption: 'Disk Scheduling Algorithms',
          headers: ['Algorithm', 'Behavior', 'Key Trade-off'],
          rows: [
            ['FCFS', 'Processes in exact arrival order', 'Fair; poor seek optimization'],
            ['SSTF', 'Selects closest pending request', 'Low avg seek; risks starvation'],
            ['SCAN (Elevator)', 'Sweeps one way, reverses at end', 'Serves on both directions'],
            ['C-SCAN', 'Circular sweep; jumps back without serving', 'More uniform wait time'],
          ],
        },
      ],
    },
    {
      id: 'ch5-traps',
      badge: 'Section 4',
      title: 'Chapter 5 Exam Traps (Self-Test)',
      tables: [
        {
          headers: ['Pair', 'Key Distinction'],
          selfTest: true,
          rows: [
            ['Name vs Identifier', 'Human-readable name vs unique internal tag'],
            ['Write vs Append', 'Add/change data vs add only at the end'],
            ['Sequential vs Serial', 'Ordered records vs one-after-another (unordered)'],
            ['Random vs Indexed-Sequential', 'Direct key mapping vs sequential + index'],
            ['Single-level vs Two-level', 'One shared directory vs separate directory per user'],
            ['Two-level vs Tree-structured', 'User separation vs hierarchical grouping'],
            ['Mounting vs Unmounting', 'Make accessible vs flush queued data & disconnect'],
            ['Seek Time vs Rotational Latency', 'Move arm to track vs wait for sector spin'],
            ['SCAN vs C-SCAN', 'Reverses direction vs circular return without serving'],
            ['FCFS vs SSTF', 'Arrival order vs closest request (starvation risk)'],
          ],
        },
      ],
    },
  ] satisfies NoteSection[],
};

const SIX_COURSES = [
  {
    title: 'OS',
    code: 'OS',
    description: 'Operating systems fundamentals, processes, threads, IPC, synchronization, and file systems.',
    color: '#111315',
    icon: 'Cpu',
  },
  {
    title: 'Web',
    code: 'WEB',
    description: 'HTML, CSS, JavaScript, responsive UI, REST APIs, and modern web application development.',
    color: '#d97706',
    icon: 'Globe',
  },
  {
    title: 'Networking',
    code: 'NET',
    description: 'OSI/TCP-IP models, transport protocols, routing, CIDR subnetting, DNS, and HTTP.',
    color: '#0891b2',
    icon: 'Network',
  },
  {
    title: 'Advanced Java',
    code: 'JAVA',
    description: 'Collections, concurrency, JDBC, Servlets/JSP, networking, and enterprise Java patterns.',
    color: '#dc2626',
    icon: 'Coffee',
  },
  {
    title: 'Requirement',
    code: 'REQ',
    description: 'Requirements elicitation, SRS specification, use cases, validation, and traceability.',
    color: '#059669',
    icon: 'FileCheck',
  },
  {
    title: 'Tools',
    code: 'TLS',
    description: 'Git, build automation, testing frameworks, containers, CI/CD, and developer tooling.',
    color: '#7c3aed',
    icon: 'Wrench',
  },
];

async function insertChapterQuestions(params: {
  userId: string;
  courseId: string;
  chapterId: string;
  questions: Array<{
    topic: string;
    questionType: string;
    difficulty: string;
    marks: number;
    correctAnswer: string;
    questionText: string;
    options?: Array<{ label: string; text: string; isCorrect: boolean }>;
    rubricKeywords?: string[];
    explanation: string;
    hints: string[];
    tags: string[];
  }>;
}) {
  const topicNames = [...new Set(params.questions.map((q) => q.topic))];
  const topicMap = new Map<string, string>();
  for (let i = 0; i < topicNames.length; i += 1) {
    const t = await prisma.topic.create({
      data: { chapterId: params.chapterId, title: topicNames[i], orderIndex: i },
    });
    topicMap.set(topicNames[i], t.id);
  }

  for (const q of params.questions) {
    await prisma.question.create({
      data: {
        userId: params.userId,
        courseId: params.courseId,
        chapterId: params.chapterId,
        topicId: topicMap.get(q.topic)!,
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
            q.options
              ?.filter((o) => !o.isCorrect)
              .map((o) => ({ option: `${o.label}. ${o.text}`, reason: 'Does not match the lecture definition.' })) ?? [],
          conceptExplanation: `Topic: ${q.topic}.`,
          relatedConcepts: q.tags,
          recommendedRevisionTopic: q.topic,
          sourceGrounded: true,
        } as never,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: q.tags,
        options: q.options
          ? {
              create: q.options.map((o, idx) => ({
                label: o.label,
                text: o.text,
                isCorrect: o.isCorrect,
                orderIndex: idx,
              })),
            }
          : undefined,
        hints: {
          create: q.hints.slice(0, 3).map((content, idx) => ({
            level: idx + 1,
            content,
            isAiGenerated: false,
          })),
        },
      },
    });
  }
}

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'student@examforge.local' } });
  if (!user) throw new Error('Demo user not found.');

  // Preserve OS Chapter 5: File Systems questions (65 items) if present
  const oldCh5 = await prisma.chapter.findFirst({
    where: {
      title: 'Chapter 5: File Systems',
      course: { userId: user.id },
    },
    include: {
      topics: { orderBy: { orderIndex: 'asc' } },
      questions: {
        include: {
          topic: true,
          options: { orderBy: { orderIndex: 'asc' } },
          hints: { orderBy: { level: 'asc' } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  const savedCh5Questions = oldCh5
    ? oldCh5.questions.map((q) => ({
        topic: q.topic?.title || 'File Systems',
        questionText: q.questionText,
        questionType: q.questionType,
        difficulty: q.difficulty,
        marks: q.marks,
        correctAnswer: q.correctAnswer,
        rubricKeywordsJson: q.rubricKeywordsJson,
        explanation: q.explanation,
        explanationMetaJson: q.explanationMetaJson,
        answerProvenance: q.answerProvenance,
        tags: q.tags,
        options: q.options.map((o) => ({ label: o.label, text: o.text, isCorrect: o.isCorrect, orderIndex: o.orderIndex })),
        hints: q.hints.map((h) => ({ level: h.level, content: h.content, isAiGenerated: h.isAiGenerated })),
      }))
    : [];

  // Clean slate for this user: remove all old courses, exams, attempts, results, flashcards, progress
  await prisma.$transaction([
    prisma.examResult.deleteMany({ where: { userId: user.id } }),
    prisma.examAttempt.deleteMany({ where: { userId: user.id } }),
    prisma.exam.deleteMany({ where: { userId: user.id } }),
    prisma.flashcard.deleteMany({ where: { userId: user.id } }),
    prisma.studyProgress.deleteMany({ where: { userId: user.id } }),
    prisma.question.deleteMany({ where: { userId: user.id } }),
    prisma.course.deleteMany({ where: { userId: user.id } }),
  ]);

  // Create ONLY the 6 courses
  const courseMap = new Map<string, string>();
  for (const c of SIX_COURSES) {
    const created = await prisma.course.create({
      data: { userId: user.id, ...c, targetScore: 80 },
    });
    courseMap.set(c.title, created.id);
  }

  const osCourseId = courseMap.get('OS')!;

  // OS Chapter 1: OS and Systems Programming (45 Qs + interactive flow note)
  const ch1 = await prisma.chapter.create({
    data: {
      courseId: osCourseId,
      title: 'Chapter 1: Operating System and Systems Programming',
      description: 'OS fundamentals, system programming pipeline, kernel vs shell, generations, types, architectures, and UNIX/Linux.',
      orderIndex: 0,
    },
  });
  await prisma.studyNote.create({ data: { chapterId: ch1.id, ...OS_CH1_NOTE } });
  await insertChapterQuestions({ userId: user.id, courseId: osCourseId, chapterId: ch1.id, questions: OS_CH1_QUESTIONS });

  // OS Chapter 2: Processes and Process Management (Part I) (45 Qs + interactive flow note)
  const ch2 = await prisma.chapter.create({
    data: {
      courseId: osCourseId,
      title: 'Chapter 2: Processes and Process Management (Part I)',
      description: 'Process concepts, memory segments, states, zombie vs orphan, PCB, context switching, threads, IPC, and synchronization.',
      orderIndex: 1,
    },
  });
  await prisma.studyNote.create({ data: { chapterId: ch2.id, ...OS_CH2_NOTE } });
  await insertChapterQuestions({ userId: user.id, courseId: osCourseId, chapterId: ch2.id, questions: OS_CH2_QUESTIONS });

  // Always seed OS Chapter 5: File Systems note if Chapter 5 exists
  const ch5Ref = await prisma.chapter.findFirst({
    where: { courseId: osCourseId, title: 'Chapter 5: File Systems' },
  });
  if (ch5Ref) {
    await prisma.studyNote.upsert({
      where: { chapterId: ch5Ref.id },
      create: { chapterId: ch5Ref.id, ...OS_CH5_NOTE },
      update: { ...OS_CH5_NOTE },
    });
  } else if (savedCh5Questions.length > 0) {
    const ch5 = await prisma.chapter.create({
      data: {
        courseId: osCourseId,
        title: 'Chapter 5: File Systems',
        description: 'File concepts, organization methods, directories, partitioning/mounting/VFS, disk access time, and scheduling algorithms.',
        orderIndex: 2,
      },
    });
    await prisma.studyNote.create({ data: { chapterId: ch5.id, ...OS_CH5_NOTE } });

    const ch5Topics = [...new Set(savedCh5Questions.map((q) => q.topic))];
    const topicMap = new Map<string, string>();
    for (let i = 0; i < ch5Topics.length; i += 1) {
      const t = await prisma.topic.create({
        data: { chapterId: ch5.id, title: ch5Topics[i], orderIndex: i },
      });
      topicMap.set(ch5Topics[i], t.id);
    }

    for (const q of savedCh5Questions) {
      await prisma.question.create({
        data: {
          userId: user.id,
          courseId: osCourseId,
          chapterId: ch5.id,
          topicId: topicMap.get(q.topic)!,
          questionText: q.questionText,
          questionType: q.questionType,
          difficulty: q.difficulty,
          marks: q.marks,
          correctAnswer: q.correctAnswer,
          rubricKeywordsJson: q.rubricKeywordsJson ?? undefined,
          explanation: q.explanation,
          explanationMetaJson: q.explanationMetaJson ?? undefined,
          answerProvenance: q.answerProvenance,
          tags: q.tags,
          options: q.options.length > 0 ? { create: q.options } : undefined,
          hints: q.hints.length > 0 ? { create: q.hints } : undefined,
        },
      });
    }
  }

  const finalCourses = await prisma.course.findMany({
    where: { userId: user.id },
    include: {
      chapters: {
        orderBy: { orderIndex: 'asc' },
        include: { _count: { select: { questions: true, notes: true } } },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  console.log('[seed-six-courses] Done! Courses:', finalCourses.length);
  for (const c of finalCourses) {
    console.log(`  - ${c.title}: ${c.chapters.length} chapter(s)`);
    for (const ch of c.chapters) {
      console.log(`      • ${ch.title}: ${ch._count.questions} Qs, ${ch._count.notes} Note`);
    }
  }
}

main()
  .catch((err) => {
    console.error('[seed-six-courses] Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
