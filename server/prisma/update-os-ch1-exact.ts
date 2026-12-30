import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

const CH1_CLEAN_SLIDES = {
  title: 'Chapter 1 · Operating System and Systems Programming',
  subtitle: '33 clean bite-sized slides · exact OS-CH-1 wording',
  estimatedMin: 20,
  sectionsJson: [
    {
      id: 'c1-01',
      badge: 'Slide 1 · Introduction',
      title: 'What is a Computer?',
      summary: 'An electronic device, operating under the control of instructions stored in its own memory, that can:',
      keyPoints: [
        'Accept data (input)',
        'Process the data according to specified rules (process)',
        'Produce results (output)',
        'Store the results (storage) for future use',
      ],
    },
    {
      id: 'c1-02',
      badge: 'Slide 2 · Introduction',
      title: 'Computer System Structure',
      summary: 'Computer system structure can be divided into three components:',
      flow: {
        steps: [
          { label: 'Hardware', detail: 'The physical and tangible components of a computer.' },
          { label: 'Software', detail: 'A set of programs that tells a computer what to do, when to do and how to do.' },
          { label: 'Liveware / user', detail: 'People who use, operate, and interact with the computer system.' },
        ],
      },
    },
    {
      id: 'c1-03',
      badge: 'Slide 3 · Hardware',
      title: 'Computer Hardware',
      summary: 'Physical and tangible components that can be seen and touched.',
      keyPoints: [
        'Input devices: keyboard, mouse etc.',
        'Output devices: printer, monitor, speaker etc.',
        'Secondary storage devices: Hard disk, CD, DVD etc.',
        'Internal components: CPU, motherboard, RAM etc.',
      ],
    },
    {
      id: 'c1-04',
      badge: 'Slide 4 · Software',
      title: 'Computer Software & Program',
      keyPoints: [
        'Software: a set of programs that tells a computer what to do, when to do and how to do.',
        'Program: a sequence of instructions written to solve a particular problem.',
      ],
    },
    {
      id: 'c1-05',
      badge: 'Slide 5 · Software Types',
      title: 'Application vs System Software',
      splitCards: [
        {
          title: 'Application Software',
          subtitle: 'Specific user tasks',
          points: [
            'Single program (Microsoft Notepad) or collection (spreadsheet)',
            'Examples: Student Record Software, Microsoft Office Suite, Adobe Premiere suites',
          ],
        },
        {
          title: 'System Software',
          subtitle: 'Controls computer H/W',
          points: [
            'Platform for running application S/W',
            'Interface between hardware and end users',
            'Examples: Operating System, Compilers, Interpreter, Assemblers',
          ],
        },
      ],
    },
    {
      id: 'c1-06',
      badge: 'Slide 6 · System Programming',
      title: 'What is System Programming?',
      summary: 'The process of writing software that interacts directly with the hardware and operating system to provide essential functionality.',
      keyPoints: [
        'It is the activity of programming system software.',
        'Manages memory, processes, file systems, and devices.',
        'Goal: create a stable, reliable, and efficient foundation for application software.',
        'Examples: Operating systems, compilers, assemblers, linkers, debuggers, and device drivers.',
      ],
    },
    {
      id: 'c1-07',
      badge: 'Slide 7 · System Programming',
      title: 'Characteristics of System Programming',
      keyPoints: [
        'Hardware Awareness: deep understanding of underlying hardware to optimize resource usage.',
        'Performance Critical: directly impacts overall system speed and efficiency.',
        'Resource Management: manages and allocates memory, CPU time, and I/O devices.',
        'Low-Level Languages: written mostly in C, C++, or Assembly.',
      ],
    },
    {
      id: 'c1-08',
      badge: 'Slide 8 · System Programming',
      title: 'Components of System Programming',
      flow: {
        steps: [
          { label: 'Assembler', detail: 'Converts assembly language to machine code.' },
          { label: 'Compiler', detail: 'Converts high-level code into machine code.' },
          { label: 'Linker', detail: 'Links object files to the libraries.' },
          { label: 'Loader', detail: 'Loads the executable file into memory so as to be executed.' },
          { label: 'Operating System', detail: 'An interface between user and computer hardware.' },
        ],
      },
      callout: {
        tone: 'tip',
        title: 'Translator',
        content: 'Translator = Assembler / Compiler',
      },
    },
    {
      id: 'c1-09',
      badge: 'Slide 9 · Operating System',
      title: 'What is an Operating System?',
      keyPoints: [
        'An interface between the user and the computer hardware.',
        'A program that controls the execution of application programs.',
        'A system software that manages the systems hardware.',
        'Coordinates activities and sharing of computer resources.',
        'Provides a basis or platform for application programs.',
      ],
    },
    {
      id: 'ch1-components',
      badge: 'Slide 10 · Components of OS',
      title: 'Kernel and Shell',
      summary: 'Kernel = inner core (always resident in RAM). Shell = outer interface (normally on disk, loaded when needed).',
    },
    {
      id: 'c1-11',
      badge: 'Slide 11 · Kernel Interface',
      title: 'System Call',
      summary: 'A way that a program interacts and requests a service from an operating system\'s kernel.',
      keyPoints: [
        'Includes hardware-related services (e.g. accessing the hard disk).',
        'Creating and executing new processes.',
        'Communicating with integral kernel services (like scheduling).',
        'Provides an essential interface between a process and the operating system.',
      ],
    },
    {
      id: 'c1-12',
      badge: 'Slide 12 · Goals',
      title: 'Goals of an Operating System',
      splitCards: [
        { title: 'Convenience', points: ['To make the computer system convenient to use.'] },
        { title: 'Efficiency', points: ['Allows computer system resources to be used in an efficient manner.'] },
        { title: 'Ability to Evolve', points: ['Permit effective development, testing and introduction of new functions without interfering with current services.'] },
      ],
    },
    {
      id: 'c1-13',
      badge: 'Slide 13 · Role & Purpose',
      title: 'Processor Management',
      summary: 'In multiprogramming, decides which process gets the processor when and for how much time (process scheduling).',
      keyPoints: [
        'Keeps tracks of processor and status of process (traffic controller).',
        'Allocates the processor (CPU) to a process.',
        'De-allocates processor when no longer required.',
      ],
    },
    {
      id: 'c1-14',
      badge: 'Slide 14 · Role & Purpose',
      title: 'Memory Management',
      summary: 'Manages Main Memory — fast storage accessed directly by the CPU.',
      keyPoints: [
        'Keeps tracks of primary memory (what part is in use by whom, what is free).',
        'Decides which process gets memory when and how much.',
        'Allocates memory when a process requests it.',
        'De-allocates memory when no longer needed or terminated.',
      ],
    },
    {
      id: 'c1-15',
      badge: 'Slide 15 · Role & Purpose',
      title: 'Device Management',
      summary: 'Manages device communication via their respective drivers.',
      keyPoints: [
        'Keeps tracks of all devices (I/O controller).',
        'Decides which process gets the device when and for how much time.',
        'Allocates the device in the efficient way.',
        'De-allocates devices.',
      ],
    },
    {
      id: 'c1-16',
      badge: 'Slide 16 · Role & Purpose',
      title: 'File Management',
      summary: 'Collective facilities are often known as file system.',
      keyPoints: [
        'Keeps track of information, location, uses, status etc.',
        'Decides who gets the resources.',
        'Allocates the resources.',
        'De-allocates the resources.',
      ],
    },
    {
      id: 'c1-17',
      badge: 'Slide 17 · Role & Purpose',
      title: 'Protection and Security',
      splitCards: [
        {
          title: 'Protection',
          points: ['Any mechanism for controlling access of processes or users to resources defined by the OS.'],
        },
        {
          title: 'Security',
          points: [
            'Defence against internal and external attacks.',
            'Denial-of-service, worms, viruses, identity theft, theft of service.',
            'Distinguish among users to determine who can do what.',
          ],
        },
      ],
    },
    {
      id: 'c1-18',
      badge: 'Slide 18 · History',
      title: '1st & 2nd Generation',
      splitCards: [
        {
          title: 'First Generation (1945–1955)',
          points: ['No OS', 'Vacuum tube technology', 'Micro switches for direct entry', 'Mathematical computations'],
        },
        {
          title: 'Second Generation (1955–1965)',
          points: ['First OS by General Motors for IBM', 'Batch processing system', 'Transistors were used', 'High cost'],
        },
      ],
    },
    {
      id: 'c1-19',
      badge: 'Slide 19 · History',
      title: '3rd & 4th Generation',
      splitCards: [
        {
          title: 'Third Generation (1965–1980)',
          points: ['Integrated circuits', 'Much faster CPU', 'Multiprogramming introduced', 'Virtual memory & DBMS started'],
        },
        {
          title: 'Fourth Generation (1980–Present)',
          points: ['Personal computers', 'Large Scale Integration Circuits', 'Low cost'],
        },
      ],
    },
    {
      id: 'c1-20',
      badge: 'Slide 20 · Types of OS',
      title: 'Batch Operating Systems',
      summary: 'Executes a series (batch) of similar jobs together using an operator or automatic job sequencer. No direct user interaction (punch cards).',
      keyPoints: [
        'Examples: Payroll System, Bank Statements.',
        'Advantage: useful when working with large files.',
        'Disadvantage: CPU is often idle; difficult to provide desired priority.',
      ],
    },
    {
      id: 'c1-21',
      badge: 'Slide 21 · Types of OS',
      title: 'Multi-programming Operating System',
      summary: 'Executes more than one job simultaneously on a single processor — executes one process while another is in the I/O phase.',
      keyPoints: [
        'Advantage: CPU is better utilized; improves performance; reduces response time.',
        'Disadvantage: CPU and memory management is required.',
      ],
    },
    {
      id: 'c1-22',
      badge: 'Slide 22 · Types of OS',
      title: 'Multitasking / Timesharing OS',
      summary: 'CPU gives the same time period to each process; frequent switches let the user receive an immediate response.',
      keyPoints: [
        'Advantage: quick response; reduces CPU idle time.',
        'Disadvantage: problem of data communication.',
      ],
    },
    {
      id: 'c1-23',
      badge: 'Slide 23 · Types of OS',
      title: 'Multi-Processing Operating System',
      summary: 'More than one CPU is used for the execution of resources.',
      keyPoints: [
        'Increases throughput as processes can be parallelized.',
        'If one processor fails, we can proceed with another processor.',
      ],
    },
    {
      id: 'c1-24',
      badge: 'Slide 24 · Types of OS',
      title: 'Multi-User Operating Systems',
      summary: 'Allows multiple users to be active at the same time (multiprocessor or single processor).',
      keyPoints: [
        'Advantages: efficient utilization, no conflicts, centralized data management & security.',
        'Disadvantages: requires powerful hardware; more complex to manage.',
      ],
    },
    {
      id: 'c1-25',
      badge: 'Slide 25 · Types of OS',
      title: 'Distributed vs Network OS',
      splitCards: [
        {
          title: 'Distributed OS (DOS)',
          subtitle: 'Loosely coupled systems',
          points: [
            'Many computers interconnected to share task load',
            '+ Load sharing; surviving sites continue',
            '− If network spreads, communication broken',
          ],
        },
        {
          title: 'Network OS',
          subtitle: 'Client–Server model',
          points: [
            'Runs on a server connecting client computers',
            '+ Security; upgrade only server',
            '− If server crashes, entire network fails',
          ],
        },
      ],
    },
    {
      id: 'c1-26',
      badge: 'Slide 26 · Types of OS',
      title: 'Real-Time & Mobile OS',
      splitCards: [
        {
          title: 'Real-time OS',
          points: [
            'Very small time interval to process & respond',
            'Examples: Military, Space, robotics, missile, health systems',
            '+ Quick response · − Very costly',
          ],
        },
        {
          title: 'Mobile OS',
          points: [
            'Powers smartphones, tablets, and wearable devices',
            'Examples: Android, iOS, BlackBerry, Web, watchOS',
          ],
        },
      ],
    },
    {
      id: 'c1-27',
      badge: 'Slide 27 · OS Architecture',
      title: 'Simple & Monolithic Architecture',
      splitCards: [
        {
          title: 'Simple Architecture',
          subtitle: 'Example: MS-DOS',
          points: [
            'No well-defined separation; one failure crashes all',
            '+ Easy development, better performance',
            '− Very complicated, no data hiding',
          ],
        },
        {
          title: 'Monolithic Architecture',
          subtitle: 'Single large kernel process',
          points: [
            'Entire OS implemented in kernel mode',
            '+ Fast performance, easier to build',
            '− Hard to maintain, security risks',
          ],
        },
      ],
    },
    {
      id: 'c1-28',
      badge: 'Slide 28 · OS Architecture',
      title: 'Micro-Kernel & Layered Architecture',
      splitCards: [
        {
          title: 'Micro-Kernel',
          subtitle: 'Example: Mac OS',
          points: [
            'Removes non-essential services to user space',
            '+ Secure, reliable, easy to add & test services',
            '− Inter-module communication degrades speed',
          ],
        },
        {
          title: 'Layered Architecture',
          subtitle: 'Example: UNIX',
          points: [
            'Layer 0 = hardware, Layer N = user interface',
            '+ Easy to enhance, debug & verify',
            '− Lower performance; careful planning',
          ],
        },
      ],
    },
    {
      id: 'c1-29',
      badge: 'Slide 29 · OS Architecture',
      title: 'Modular & Hybrid Systems',
      splitCards: [
        {
          title: 'Modular Architecture',
          subtitle: 'Example: Solaris OS',
          points: [
            'Core kernel + dynamically loadable modules',
            '+ High customizable, verifiable',
            '− Less performant, complex designing',
          ],
        },
        {
          title: 'Hybrid Systems',
          subtitle: 'Windows, Linux, Solaris',
          points: [
            'Linux/Solaris: monolithic + modular',
            'Windows: mostly monolithic + microkernel',
            '− Complex to design and maintain',
          ],
        },
      ],
    },
    {
      id: 'c1-30',
      badge: 'Slide 30 · UNIX / Linux',
      title: 'UNIX & Linux Four-Layer Architecture',
      summary: 'UNIX (1969): portable, multitasking, multiuser, time sharing. Linux: free, opensource, reliable, secure (− high learning curve, no standard editions, driver problems).',
      flow: {
        steps: [
          { label: 'Utilities', detail: 'Utility programs providing most OS functionalities.' },
          { label: 'Shell', detail: 'Interface to kernel, hiding complexity of kernel functions.' },
          { label: 'Kernel', detail: 'Core component interacting directly with hardware.' },
          { label: 'Hardware', detail: 'All peripheral devices (RAM / HDD / CPU etc).' },
        ],
      },
    },
    {
      id: 'c1-31',
      badge: 'Slide 31 · UNIX File Structure',
      title: 'UNIX File Structure Terminology',
      summary: 'Hierarchical arrangement of directories and files starting at root (/).',
      tables: [
        {
          headers: ['Term', 'Definition'],
          rows: [
            ['Directory', 'A file that contains directory entries.'],
            ['Filename', 'The names in a directory.'],
            ['Pathname', 'Sequence of filenames separated by slashes (/).'],
            ['Working Directory', 'Current directory of every process.'],
            ['Home Directory', 'Starting dir on login (from password file).'],
          ],
        },
      ],
    },
    {
      id: 'c1-32',
      badge: 'Slide 32 · Comparison (1/2)',
      title: 'Windows vs Linux',
      tables: [
        {
          headers: ['Feature', 'Windows', 'Linux'],
          rows: [
            ['Developer', 'Microsoft (1985)', 'Linus Torvalds (1991)'],
            ['Source Code', 'Closed-source (proprietary)', 'Open-source (GNU GPL)'],
            ['User Interface', 'GUI-based desktop', 'CLI-based by default'],
            ['Customization', 'Limited', 'Highly customizable'],
            ['Security', 'More vulnerable to malware', 'More secure by design'],
          ],
        },
      ],
    },
    {
      id: 'c1-33',
      badge: 'Slide 33 · Comparison (2/2)',
      title: 'Windows vs Linux (cont.)',
      tables: [
        {
          headers: ['Feature', 'Windows', 'Linux'],
          rows: [
            ['Driver Support', 'Official drivers auto-installed', 'Some require manual install'],
            ['Usage in Servers', 'Less common in web/cloud', 'Dominates server market'],
            ['Target Audience', 'General users, gamers, enterprises', 'Developers, IT, servers, embedded'],
            ['System Requirements', 'Higher CPU & RAM', 'Runs on older/low-end hardware'],
          ],
        },
      ],
    },
  ] satisfies NoteSection[],
};

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'student@examforge.local' } });
  if (!user) throw new Error('Demo user not found');
  const os = await prisma.course.findFirst({ where: { userId: user.id, title: 'OS' } });
  if (!os) throw new Error('OS course not found');
  const ch1 = await prisma.chapter.findFirst({
    where: { courseId: os.id, title: { startsWith: 'Chapter 1' } },
  });
  if (!ch1) throw new Error('Chapter 1 not found');

  await prisma.studyNote.upsert({
    where: { chapterId: ch1.id },
    create: { chapterId: ch1.id, ...CH1_CLEAN_SLIDES },
    update: { ...CH1_CLEAN_SLIDES },
  });

  console.log(`[update-os-ch1] Updated with ${CH1_CLEAN_SLIDES.sectionsJson.length} clean bite-sized slides.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
