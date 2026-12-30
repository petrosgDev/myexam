import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

const CH4_PPT_NOTE = {
  title: 'Chapter 4 · Device Management',
  subtitle: '11 clean study slides',
  estimatedMin: 12,
  sectionsJson: [
    {
      id: 'ch4-s1',
      badge: 'Slide 1 · Overview',
      title: 'Device Management',
      summary: 'Controlling input/output (I/O) devices such as keyboard, mouse, printer, scanner, microphone, HDD, USB, magnetic tape, and camcorder.',
      keyPoints: [
        'Keeps track of all devices using an I/O controller.',
        'Decides which process gets a device and for how long.',
        'Connects devices to programs efficiently.',
        'Allocates devices and deallocates them when finished.',
      ],
    },
    {
      id: 'ch4-s2',
      badge: 'Slide 2 · Software',
      title: 'Device Driver',
      summary: 'Device-specific software module that lets the OS communicate with and control a particular hardware device.',
      keyPoints: [
        'Interacts directly with device hardware.',
        'Each device needs its respective driver (e.g., printer driver).',
        'Without the proper driver, the OS cannot communicate correctly with the device.',
      ],
    },
    {
      id: 'ch4-s3',
      badge: 'Slide 3 · Classification',
      title: 'Block vs Character Devices',
      tables: [
        {
          headers: ['Block Device', 'Character Device'],
          rows: [
            ['Fixed-size addressable blocks', 'Stream of characters'],
            ['Independent block read/write', 'Not individually addressable'],
            ['Supports seek operations', 'No seek operation'],
            ['HDD, CD-ROM, USB stick', 'Printer, mouse, network interface'],
          ],
        },
      ],
    },
    {
      id: 'ch4-s4',
      badge: 'Slide 4 · Interface',
      title: 'Device Controller',
      summary: 'Interface between the operating system and I/O devices over the system bus.',
      flow: {
        steps: [
          { label: 'OS', detail: 'Issues I/O requests through drivers — rarely touches physical devices directly.' },
          { label: 'Device Driver', detail: 'Translates OS requests into device-specific commands.' },
          { label: 'Device Controller', detail: 'Connects OS to hardware over the system bus and manages device operations.' },
          { label: 'I/O Hardware', detail: 'Executes the physical read/write operation.' },
        ],
      },
    },
    {
      id: 'ch4-s5',
      badge: 'Slide 5 · Peripherals',
      title: 'Dedicated, Shared & Virtual Devices',
      tables: [
        {
          headers: ['Dedicated', 'Shared', 'Virtual'],
          rows: [
            ['1 process at a time', 'Multiple processes (interleaved)', 'Dedicated made shareable by software'],
            ['Others must wait', 'Organized concurrent requests', 'Useful in multi-user systems'],
            ['Scanner, printer, tape', 'Hard disk', 'Printer with spooling (disk queue)'],
          ],
        },
      ],
    },
    {
      id: 'ch4-s6',
      badge: 'Slide 6 · Transmission',
      title: 'Serial vs Parallel Devices',
      tables: [
        {
          headers: ['Serial', 'Parallel'],
          rows: [
            ['1 bit at a time', 'Multiple bits simultaneously'],
            ['Single channel', 'Multiple channels'],
            ['Slower, fewer wires, cheaper', 'Faster, more wires, bulky/expensive'],
            ['Long distances (PC → Modem)', 'Traditional PC → Printer'],
          ],
        },
      ],
    },
    {
      id: 'ch4-s7',
      badge: 'Slide 7 · Memory',
      title: 'Buffering & Why It Is Needed',
      summary: 'A buffer is temporary main memory used to hold data while transferring between two devices or a device and an application.',
      keyPoints: [
        '1. Speed mismatch — e.g., fast CPU sending data to a slower printer.',
        '2. Different transfer sizes between communicating devices.',
        '3. Copy semantics — holds application data safely during I/O.',
      ],
    },
    {
      id: 'ch4-s8',
      badge: 'Slide 8 · Memory',
      title: 'Single, Double & Circular Buffering',
      tables: [
        {
          headers: ['Single', 'Double (Swapping)', 'Circular'],
          rows: [
            ['1 buffer', '2 buffers', 'More than 2 buffers'],
            ['Sender waits until empty', 'Fill one while consuming other', 'Continuous cycle'],
            ['Simple', 'Simultaneous operations', 'Higher transfer rate'],
          ],
        },
      ],
    },
    {
      id: 'ch4-s9',
      badge: 'Slide 9 · Performance',
      title: 'Direct Memory Access (DMA)',
      summary: 'Allows disk, GPU, network, and sound cards to transfer data directly with memory without continuous CPU involvement.',
      flow: {
        steps: [
          { label: '1. CPU Programs', detail: 'Sets byte count, memory address, device address, and direction in DMA registers.' },
          { label: '2. Command', detail: 'CPU sends command to the disk controller.' },
          { label: '3. Bus Request', detail: 'DMA controller initiates read request over the system bus.' },
          { label: '4. Transfer', detail: 'Data moves directly to/from memory; disk controller sends ack.' },
          { label: '5. Update', detail: 'DMA increments memory address and decrements byte count.' },
          { label: '6. Interrupt', detail: 'DMA interrupts the CPU once transfer completes.' },
        ],
      },
    },
    {
      id: 'ch4-s10',
      badge: 'Slide 10 · Reliability',
      title: 'Recovery & Quick Self-Test',
      keyPoints: [
        'Recover inoperable devices using bootable recovery media, bootable backups, or OS restore points.',
      ],
      tables: [
        {
          headers: ['Comparison', 'Key Difference'],
          selfTest: true,
          rows: [
            ['Block vs Character', 'Fixed-size blocks vs character streams'],
            ['Dedicated vs Shared', 'One process vs multiple interleaved'],
            ['Virtual vs Dedicated', 'Software-managed sharing vs exclusive use'],
            ['Serial vs Parallel', 'One bit vs multiple bits at a time'],
            ['Single / Double / Circular', '1 / 2 / >2 buffers'],
            ['CPU vs DMA controller', 'CPU configures; DMA transfers'],
          ],
        },
      ],
    },
    {
      id: 'ch4-s11',
      badge: 'Slide 11 · Checklist',
      title: 'Chapter 4 Revision Checklist',
      checklist: [
        'Device management & functions',
        'Device drivers',
        'Block vs character devices',
        'Device controller',
        'Dedicated, shared & virtual devices',
        'Serial vs parallel devices',
        'Buffering purpose',
        'Single buffering',
        'Double buffering',
        'Circular buffering',
        'DMA definition & advantages',
        'DMA operation steps',
        'Recovery from failure',
      ],
    },
  ] satisfies NoteSection[],
};

const CH5_PPT_NOTE = {
  title: 'Chapter 5 · File Systems',
  subtitle: '12 clean study slides',
  estimatedMin: 15,
  sectionsJson: [
    {
      id: 'ch5-s1',
      badge: 'Slide 1 · Basics',
      title: 'File & File Types',
      summary: 'A collection of related information recorded on secondary storage and treated as a single entity.',
      tables: [
        {
          headers: ['Extension', 'Type', 'Extension', 'Type'],
          rows: [
            ['.txt', 'Text file', '.jpg', 'Image file'],
            ['.docx', 'Word document', '.mp3', 'Audio file'],
            ['.pdf', 'PDF document', '.mp4', 'Video file'],
            ['.exe', 'Executable file', '—', '—'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s2',
      badge: 'Slide 2 · Metadata',
      title: 'Seven File Attributes',
      tables: [
        {
          headers: ['Attribute', 'Meaning'],
          rows: [
            ['Name', 'Human-readable file name'],
            ['Identifier', 'Unique tag/number inside the file system'],
            ['Type', 'Specifies the file type'],
            ['Location', 'Pointer to location on storage device'],
            ['Size', 'Current file size'],
            ['Protection', 'Controls read, write, and execute rights'],
            ['Time, date & user ID', 'Protection, security, and usage monitoring'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s3',
      badge: 'Slide 3 · Core',
      title: 'File System Functions',
      summary: 'Manages how files are stored, retrieved, named, and organized on HDD, SSD, and USB drives.',
      keyPoints: [
        'Stores, retrieves, and organizes files.',
        'Manages file names and controls access.',
        'Provides an interface between apps and physical storage.',
      ],
    },
    {
      id: 'ch5-s4',
      badge: 'Slide 4 · Operations',
      title: 'Nine File Operations',
      tables: [
        {
          headers: ['Operation', 'Meaning'],
          rows: [
            ['Create / Delete', 'Creates a new file / removes a file'],
            ['Open / Close', 'Allows operations / ends access until reopened'],
            ['Read', 'Reads all or part of file data'],
            ['Write', 'Adds new data or changes existing data'],
            ['Append', 'Adds data ONLY to the end of the file'],
            ['Rename', 'Changes the file name'],
            ['Seek', 'Repositions file pointer to a specific location'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s5',
      badge: 'Slide 5 · Storage',
      title: 'Four File Organization Methods',
      tables: [
        {
          headers: ['Method', 'How Stored / Accessed', 'Key Note'],
          rows: [
            ['Sequential', 'Ordered by key field', 'Binary search possible; still checks other records'],
            ['Random / Direct', 'Key maps directly to address', 'Quick retrieval; variable record sizes'],
            ['Serial', 'One after another (unordered)', 'Magnetic tapes; simple/cheap but slow'],
            ['Indexed-Sequential', 'Sequential + index', 'Fast lookup; needs extra index space'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s6',
      badge: 'Slide 6 · Folders',
      title: 'Directory Operations & Objectives',
      summary: 'A directory is a collection of nodes holding file information.',
      splitCards: [
        { title: 'Operations', points: ['Search & List', 'Create & Delete', 'Rename', 'Traverse file system'] },
        { title: '5 Objectives', points: ['Efficiency', 'Naming convenience', 'Same name (diff users)', 'Multiple names', 'Grouping'] },
      ],
    },
    {
      id: 'ch5-s7',
      badge: 'Slide 7 · Structures',
      title: 'Three Directory Structures',
      tables: [
        {
          headers: ['Single-Level', 'Two-Level', 'Tree-Structured'],
          rows: [
            ['One shared directory', 'Separate dir per user', 'Hierarchical subdirectories'],
            ['Naming conflicts', 'Same name across users OK', 'Working directory supported'],
            ['Grouping problems', 'No grouping capability', 'Full grouping & fast search'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s8',
      badge: 'Slide 8 · Techniques',
      title: 'Partitioning, Mounting & Unmounting',
      flow: {
        steps: [
          { label: 'Partition', detail: 'Logical division of disk (partition table); formatted with NTFS or Ext4.' },
          { label: 'Mount', detail: 'OS reads metadata, registers medium in VFS at a mount point.' },
          { label: 'Use Files', detail: 'Users access files through the mounted directory.' },
          { label: 'Unmount', detail: 'Stops access, writes queued data, refreshes metadata for safe removal.' },
        ],
      },
    },
    {
      id: 'ch5-s9',
      badge: 'Slide 9 · Abstraction',
      title: 'Virtual File System (VFS)',
      summary: 'Programming interface between the OS kernel and concrete file systems.',
      keyPoints: [
        'Acts as an abstraction layer.',
        'Supports local and network storage devices.',
        'Exposes one common system-call API across different file systems.',
      ],
    },
    {
      id: 'ch5-s10',
      badge: 'Slide 10 · Disk I/O',
      title: 'Disk Access Time Components',
      callout: {
        tone: 'formula',
        title: 'Formula',
        content: 'T_access = Ts + Tr + Tt + Tc',
      },
      tables: [
        {
          headers: ['Component', 'Meaning'],
          rows: [
            ['Seek Time (Ts)', 'Moving disk arm to the specified track'],
            ['Rotational Latency (Tr)', 'Waiting for sector to rotate under head'],
            ['Transfer Time (Tt)', 'Transferring bytes (speed + byte count)'],
            ['Controller Time (Tc)', 'Commands, buffering, queuing, error correction'],
          ],
        },
      ],
    },
    {
      id: 'ch5-s11',
      badge: 'Slide 11 · Algorithms',
      title: 'Disk Scheduling Algorithms',
      tables: [
        {
          headers: ['Algorithm', 'Rule', 'Trade-off'],
          rows: [
            ['FCFS', 'Arrival order', 'Fair; poor seek optimization'],
            ['SSTF', 'Closest pending request', 'Low avg seek; starvation risk'],
            ['SCAN', 'Sweep one way, reverse at end', 'Services both directions'],
            ['C-SCAN', 'Circular; jump to opposite end', 'Services one direction only'],
          ],
        },
      ],
      callout: {
        tone: 'formula',
        title: 'Total Head Movement',
        content: 'Σ |Next Position − Current Position|   ·   FCFS (head 50): 642 tracks   ·   SSTF (head 50): 208 tracks',
      },
    },
    {
      id: 'ch5-s12',
      badge: 'Slide 12 · Checklist',
      title: 'Chapter 5 Revision Checklist',
      checklist: [
        'File & file types',
        '7 file attributes',
        '9 file operations',
        'Sequential, Random, Serial, Indexed-Seq',
        'Directory ops & 3 structures',
        'Partitioning, mounting & unmounting',
        'Virtual File System (VFS)',
        '4 disk access time components',
        'FCFS, SSTF, SCAN & C-SCAN',
        'Disk scheduling calculations',
      ],
    },
  ] satisfies NoteSection[],
};

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'student@examforge.local' } });
  if (!user) throw new Error('User not found');
  const os = await prisma.course.findFirst({ where: { userId: user.id, title: 'OS' } });
  if (!os) throw new Error('OS course not found');

  const ch4 = await prisma.chapter.findFirst({ where: { courseId: os.id, title: 'Chapter 4: Device Management' } });
  if (ch4) {
    await prisma.studyNote.upsert({
      where: { chapterId: ch4.id },
      create: { chapterId: ch4.id, ...CH4_PPT_NOTE },
      update: { ...CH4_PPT_NOTE },
    });
  }

  const ch5 = await prisma.chapter.findFirst({ where: { courseId: os.id, title: 'Chapter 5: File Systems' } });
  if (ch5) {
    await prisma.studyNote.upsert({
      where: { chapterId: ch5.id },
      create: { chapterId: ch5.id, ...CH5_PPT_NOTE },
      update: { ...CH5_PPT_NOTE },
    });
  }

  const chapters = await prisma.chapter.findMany({
    where: { courseId: os.id },
    orderBy: { orderIndex: 'asc' },
    include: { notes: { select: { title: true, sectionsJson: true } }, _count: { select: { questions: true } } },
  });
  for (const ch of chapters) {
    const slides = Array.isArray(ch.notes[0]?.sectionsJson) ? ch.notes[0].sectionsJson.length : 0;
    console.log(`[OS] ${ch.title} — ${slides} slides, ${ch._count.questions} Qs`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
