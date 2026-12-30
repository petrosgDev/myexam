import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, type Difficulty, type QuestionType } from '@prisma/client';

const prisma = new PrismaClient();

interface OSCh5Question {
  topic: string;
  questionText: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  marks: number;
  correctAnswer: string;
  options?: Array<{ label: string; text: string; isCorrect: boolean }>;
  rubricKeywords?: string[];
  explanation: string;
  calculation?: {
    given: string;
    required: string;
    formula: string;
    substitution: string;
    steps: string[];
    finalAnswer: string;
  };
  hints: [string, string, string];
  tags: string[];
}

const QUESTIONS: OSCh5Question[] = [
  // ===================== PART I – 30 MULTIPLE CHOICE QUESTIONS =====================
  {
    topic: 'File Concepts & Attributes',
    questionText: 'Which statement best describes a file in an operating system?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'A temporary collection of data stored only in RAM.', isCorrect: false },
      { label: 'B', text: 'A collection of related information recorded on secondary storage and treated as a single entity.', isCorrect: true },
      { label: 'C', text: 'A physical section of a hard disk used only by the operating system.', isCorrect: false },
      { label: 'D', text: 'A collection of directories that stores user accounts.', isCorrect: false },
    ],
    explanation: 'A file is a collection of related information recorded on secondary storage. It is treated as a single entity by users and applications.',
    hints: [
      'Consider whether files are volatile (RAM) or persistent (secondary storage).',
      'Think about how users and applications view related data stored on disk.',
      'A file groups related information as a single logical entity on secondary storage.',
    ],
    tags: ['os-ch5', 'file-systems', 'file-concept'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'Which file attribute uniquely identifies a file within the file system?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Name', isCorrect: false },
      { label: 'B', text: 'Location', isCorrect: false },
      { label: 'C', text: 'Identifier', isCorrect: true },
      { label: 'D', text: 'Protection', isCorrect: false },
    ],
    explanation: 'Identifier is a unique tag or number that identifies a file within the file system. A filename is human-readable but is not necessarily unique across directories.',
    hints: [
      'Two different directories can legally contain files with the same human-readable name.',
      'Distinguish between human-readable metadata and internal unique file-system tags.',
      'The attribute is specifically a unique number or tag inside the file system.',
    ],
    tags: ['os-ch5', 'file-attributes', 'identifier'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'A system needs to control who can read, write, and execute a file. Which file attribute is responsible?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Size', isCorrect: false },
      { label: 'B', text: 'Protection', isCorrect: true },
      { label: 'C', text: 'Type', isCorrect: false },
      { label: 'D', text: 'Location', isCorrect: false },
    ],
    explanation: 'Protection controls the access permissions of a file, including reading, writing, and executing.',
    hints: [
      'Think about access-control metadata (rwx permissions).',
      'Location points to the device/address; Type indicates format.',
      'Select the attribute governing read, write, and execute authorization.',
    ],
    tags: ['os-ch5', 'file-attributes', 'protection'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'Which operation allows a process to continue accessing a file after declaring it available for operations?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Create', isCorrect: false },
      { label: 'B', text: 'Close', isCorrect: false },
      { label: 'C', text: 'Open', isCorrect: true },
      { label: 'D', text: 'Rename', isCorrect: false },
    ],
    explanation: 'Open declares an existing file as opened by a process, allowing it to perform file operations.',
    hints: [
      'Create makes a new file; Close ends access.',
      'Which call transitions an existing file into an active session for a process?',
      'A process must declare a file opened before reading/writing through its handle.',
    ],
    tags: ['os-ch5', 'file-operations', 'open'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'What is the main difference between Write and Append operations?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Write only reads data, while Append deletes data.', isCorrect: false },
      { label: 'B', text: 'Write can add or change data, while Append only adds data to the end.', isCorrect: true },
      { label: 'C', text: 'Write changes filenames, while Append changes file attributes.', isCorrect: false },
      { label: 'D', text: 'Both operations only read existing data.', isCorrect: false },
    ],
    explanation: 'Append is a restricted form of writing. It can only add data to the end of a file.',
    hints: [
      'Think of Append as a restricted specialization of Write.',
      'Can Append overwrite bytes in the middle of an existing file?',
      'Write may add or overwrite data; Append exclusively adds at EOF.',
    ],
    tags: ['os-ch5', 'file-operations', 'append'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'A process needs to access a particular position in a file without reading all preceding data. Which operation should it use?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'A',
    options: [
      { label: 'A', text: 'Seek', isCorrect: false },
      { label: 'B', text: 'Close', isCorrect: false },
      { label: 'C', text: 'Append', isCorrect: false },
      { label: 'D', text: 'Delete', isCorrect: false },
    ].map((o) => ({ ...o, isCorrect: o.label === 'A' })),
    explanation: 'Seek repositions the file pointer to a specific place in the file.',
    hints: [
      'Think about moving the file pointer directly.',
      'None of Close, Append, or Delete jumps to an arbitrary byte offset.',
      'This operation explicitly repositions the current file-position pointer.',
    ],
    tags: ['os-ch5', 'file-operations', 'seek'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Which file organization stores records in a particular order using a key field?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Serial', isCorrect: false },
      { label: 'B', text: 'Random', isCorrect: false },
      { label: 'C', text: 'Sequential', isCorrect: true },
      { label: 'D', text: 'Direct', isCorrect: false },
    ],
    explanation: 'Sequential file organization stores records in a particular order, using a key field.',
    hints: [
      'Do not confuse unordered "one after another" storage with key-ordered storage.',
      'Serial has no particular order; Random/Direct maps keys directly to addresses.',
      'Ordered records sorted by a key field define Sequential organization.',
    ],
    tags: ['os-ch5', 'file-organization', 'sequential'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Why can binary search be applied to sequential file organization?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Records are stored randomly.', isCorrect: false },
      { label: 'B', text: 'Records are stored in a particular sorted order.', isCorrect: true },
      { label: 'C', text: 'Records have no key fields.', isCorrect: false },
      { label: 'D', text: 'Records are accessed only through indexes.', isCorrect: false },
    ],
    explanation: 'The sorted order makes binary search possible, reducing the number of records examined during searching.',
    hints: [
      'Recall the prerequisite condition for binary search in algorithms.',
      'Without sorted ordering by key, halving the search space fails.',
      'Sequential files maintain records in sorted order on a key field.',
    ],
    tags: ['os-ch5', 'file-organization', 'sequential'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'A company requires quick retrieval of records using a record key. Which file organization is most suitable?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Serial', isCorrect: false },
      { label: 'B', text: 'Random or Direct', isCorrect: true },
      { label: 'C', text: 'Sequential only', isCorrect: false },
      { label: 'D', text: 'Single-level directory', isCorrect: false },
    ],
    explanation: 'Random or Direct organization uses a record key to determine where a record is stored, allowing direct access.',
    hints: [
      'Which method computes or maps the storage location directly from a record key?',
      'Serial requires scanning preceding records on tape.',
      'Choose the organization built for immediate direct access by key.',
    ],
    tags: ['os-ch5', 'file-organization', 'random-direct'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Which statement correctly describes Serial File Organization?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Records are stored in sorted order.', isCorrect: false },
      { label: 'B', text: 'Records are accessed through an index.', isCorrect: false },
      { label: 'C', text: 'Records are stored and accessed one after another without a particular order.', isCorrect: true },
      { label: 'D', text: 'Records are always accessed directly using a key.', isCorrect: false },
    ],
    explanation: 'Serial organization stores and accesses records one after another. It is mainly used on magnetic tapes.',
    hints: [
      'Contrast Serial vs Sequential: only one enforces sorted order.',
      'Think about how records are appended onto magnetic tapes.',
      'Serial stores records sequentially in time, with no particular key order.',
    ],
    tags: ['os-ch5', 'file-organization', 'serial'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Which is a major disadvantage of Serial File Organization?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'It requires an index for every record.', isCorrect: false },
      { label: 'B', text: 'It requires accessing all preceding records before retrieving a particular record.', isCorrect: true },
      { label: 'C', text: 'It cannot store records of different sizes.', isCorrect: false },
      { label: 'D', text: 'It requires sorting before every retrieval.', isCorrect: false },
    ],
    explanation: 'Serial access is cumbersome because the preceding records must be accessed before reaching the desired record.',
    hints: [
      'Imagine finding record #9,000 on a magnetic tape.',
      'Serial does not use an index and does not sort records.',
      'You must traverse all earlier records sequentially before reaching the target.',
    ],
    tags: ['os-ch5', 'file-organization', 'serial'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'What makes Indexed-Sequential File Organization different from Sequential File Organization?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'It eliminates the use of records.', isCorrect: false },
      { label: 'B', text: 'It uses an index to locate individual records.', isCorrect: true },
      { label: 'C', text: 'It stores all records randomly without keys.', isCorrect: false },
      { label: 'D', text: 'It is used only on magnetic tapes.', isCorrect: false },
    ],
    explanation: 'Indexed-Sequential organization combines sequential storage with an index that supports locating individual records.',
    hints: [
      'Look directly at the compound name of this organization method.',
      'It preserves sequential ordering while adding an auxiliary lookup structure.',
      'An index lets the system jump close to individual records quickly.',
    ],
    tags: ['os-ch5', 'file-organization', 'indexed-sequential'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'Which directory structure allows two different users to have files with the same name?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Single-level directory', isCorrect: false },
      { label: 'B', text: 'Two-level directory', isCorrect: true },
      { label: 'C', text: 'Serial directory', isCorrect: false },
      { label: 'D', text: 'Flat file organization', isCorrect: false },
    ],
    explanation: 'Two-level directory provides a separate directory for each user, avoiding filename conflicts between users.',
    hints: [
      'In a single-level directory, every filename must be globally unique.',
      'Which minimal structure isolates each user in their own directory?',
      'User File Directories sit under a Master File Directory in a two-level layout.',
    ],
    tags: ['os-ch5', 'directories', 'two-level'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'What is the major limitation of a Two-level Directory?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'It cannot separate users.', isCorrect: false },
      { label: 'B', text: 'It has no efficient searching.', isCorrect: false },
      { label: 'C', text: 'It has no grouping capability.', isCorrect: true },
      { label: 'D', text: 'It does not support filenames.', isCorrect: false },
    ],
    explanation: 'Two-level directories separate users but do not support logical grouping through subdirectories.',
    hints: [
      'Users DO get their own directory, so naming collisions across users are solved.',
      'Can a single user create nested folders to group coursework by subject?',
      'The missing capability is logical grouping into subdirectories.',
    ],
    tags: ['os-ch5', 'directories', 'two-level'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'Which directory structure supports hierarchical organization using subdirectories?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Single-level directory', isCorrect: false },
      { label: 'B', text: 'Two-level directory', isCorrect: false },
      { label: 'C', text: 'Tree-structured directory', isCorrect: true },
      { label: 'D', text: 'Serial directory', isCorrect: false },
    ],
    explanation: 'Tree-structured directories allow directories to contain subdirectories, creating a hierarchical structure.',
    hints: [
      'Which structure extends the two-level model to arbitrary depth?',
      'Directories can contain files as well as other directories.',
      'The hierarchy branches like a tree from a root directory.',
    ],
    tags: ['os-ch5', 'directories', 'tree-structured'],
  },
  {
    topic: 'Directory Structures',
    questionText: "A directory structure contains all users' files in one common directory. What problem is most likely to occur?",
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'A',
    options: [
      { label: 'A', text: 'Naming and grouping problems.', isCorrect: true },
      { label: 'B', text: 'Indexing and partitioning problems.', isCorrect: false },
      { label: 'C', text: 'Mounting and unmounting problems.', isCorrect: false },
      { label: 'D', text: 'Seek time and rotational latency problems.', isCorrect: false },
    ],
    explanation: 'Single-level directories have naming problems because filenames must be unique and grouping problems because there are no subdirectories.',
    hints: [
      'If Alice and Bob both create "report.pdf" in the same folder, what happens?',
      'And what happens when you have 500 unrelated files with no folders?',
      'Single-level directories suffer from both naming and grouping limitations.',
    ],
    tags: ['os-ch5', 'directories', 'single-level'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'What is the primary purpose of partitioning a hard disk?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'To convert secondary storage into RAM.', isCorrect: false },
      { label: 'B', text: 'To divide a disk into logical sections treated as separate units.', isCorrect: true },
      { label: 'C', text: 'To eliminate the need for a file system.', isCorrect: false },
      { label: 'D', text: 'To increase the physical size of the disk.', isCorrect: false },
    ],
    explanation: 'Partitioning divides a hard disk into logical sections that operating systems and file systems can manage separately.',
    hints: [
      'Does partitioning physically alter disk platters or RAM?',
      'Think of C: and D: drives on one physical SSD/HDD.',
      'It splits one physical disk into distinct logical sections.',
    ],
    tags: ['os-ch5', 'partitioning'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'After creating a partition, what must generally happen before files can be stored using a particular file system?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'A',
    options: [
      { label: 'A', text: 'The partition must be formatted.', isCorrect: true },
      { label: 'B', text: 'The disk must be converted into RAM.', isCorrect: false },
      { label: 'C', text: 'All other partitions must be deleted.', isCorrect: false },
      { label: 'D', text: 'The file system must be unmounted permanently.', isCorrect: false },
    ],
    explanation: 'A partition is formatted with a file system such as NTFS or Ext4 before files are written to it.',
    hints: [
      'A raw partition lacks file system metadata structures (NTFS, Ext4).',
      'Which step writes the chosen file system layout onto the partition?',
      'Formatting prepares a partition to store files under a specific file system.',
    ],
    tags: ['os-ch5', 'partitioning', 'formatting'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'What is the mount point?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'The physical center of a hard disk.', isCorrect: false },
      { label: 'B', text: 'The location in VFS where a newly mounted medium is registered.', isCorrect: true },
      { label: 'C', text: 'The position of the disk arm.', isCorrect: false },
      { label: 'D', text: 'The index number of a file.', isCorrect: false },
    ],
    explanation: 'The mount point is the exact location in the Virtual File System where the mounted medium becomes accessible.',
    hints: [
      'Think logically (directory hierarchy / VFS), not physically on a platter.',
      'For example, /mnt/usb or /media/drive in Linux.',
      'It is the location in VFS where a mounted medium is registered.',
    ],
    tags: ['os-ch5', 'mounting', 'vfs'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'Why is unmounting important before removing a storage device?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'It increases the rotational speed of the disk.', isCorrect: false },
      { label: 'B', text: 'It writes remaining queued data and refreshes file system metadata.', isCorrect: true },
      { label: 'C', text: 'It converts the storage device into a partition.', isCorrect: false },
      { label: 'D', text: 'It deletes all files from the device.', isCorrect: false },
    ],
    explanation: 'Unmounting ensures pending data is written and file system integrity is preserved before device removal.',
    hints: [
      'Operating systems buffer writes in memory before flushing them to disk.',
      'Yanking out a USB drive risks corruption if buffers and metadata are stale.',
      'Unmounting flushes queued writes and refreshes metadata safely.',
    ],
    tags: ['os-ch5', 'unmounting', 'integrity'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'What is the main purpose of a Virtual File System (VFS)?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'To manage only NTFS file systems.', isCorrect: false },
      { label: 'B', text: 'To provide a common interface for different types of file systems.', isCorrect: true },
      { label: 'C', text: 'To replace the operating system kernel.', isCorrect: false },
      { label: 'D', text: 'To increase disk rotational speed.', isCorrect: false },
    ],
    explanation: 'VFS is an abstraction layer between the kernel and concrete file systems, allowing applications to use the same system call interface.',
    hints: [
      'Think about how Linux seamlessly reads Ext4, FAT32, NTFS, and NFS via open()/read().',
      'It is an abstraction layer rather than a concrete disk format.',
      'VFS exposes one uniform interface across heterogeneous file systems.',
    ],
    tags: ['os-ch5', 'vfs'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'Which component is responsible for locating the disk arm on the required track?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'Rotational Latency', isCorrect: false },
      { label: 'B', text: 'Seek Time', isCorrect: true },
      { label: 'C', text: 'Transfer Time', isCorrect: false },
      { label: 'D', text: 'Controller Time', isCorrect: false },
    ],
    explanation: 'Seek time is the time taken to move the disk arm to a specified track.',
    hints: [
      'Do not confuse moving the arm radially (track) with spinning the platter (sector).',
      'Rotational latency waits for the sector to spin under the head.',
      'Seeking moves the read/write head arm to the target cylinder/track.',
    ],
    tags: ['os-ch5', 'disk-access-time', 'seek-time'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'Which disk access component depends on the rotational speed of the disk and the angle through which it rotates?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'Seek Time', isCorrect: false },
      { label: 'B', text: 'Controller Time', isCorrect: false },
      { label: 'C', text: 'Rotational Latency', isCorrect: true },
      { label: 'D', text: 'Transfer Time', isCorrect: false },
    ],
    explanation: 'Rotational latency is related to the rotation needed to bring the desired sector under the read/write head.',
    hints: [
      'Look at the words "rotational speed" and "angle through which it rotates".',
      'Once the arm is on the right track, it waits for the platter to spin.',
      'That wait time is Rotational Latency.',
    ],
    tags: ['os-ch5', 'disk-access-time', 'rotational-latency'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'Which disk access component is associated with data buffering, request queuing, and error correction?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'D',
    options: [
      { label: 'A', text: 'Seek Time', isCorrect: false },
      { label: 'B', text: 'Transfer Time', isCorrect: false },
      { label: 'C', text: 'Rotational Latency', isCorrect: false },
      { label: 'D', text: 'Controller Time', isCorrect: true },
    ],
    explanation: 'Controller time includes processing I/O commands, data buffering, request queuing, and error correction.',
    hints: [
      'Buffering, queuing, and ECC are electronic/logic overheads rather than mechanical motion.',
      'Which hardware unit orchestrates I/O commands and error correction?',
      'Choose Controller Time.',
    ],
    tags: ['os-ch5', 'disk-access-time', 'controller-time'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'A disk scheduling algorithm processes requests in the exact order they arrive. Which algorithm is used?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'SSTF', isCorrect: false },
      { label: 'B', text: 'SCAN', isCorrect: false },
      { label: 'C', text: 'FCFS', isCorrect: true },
      { label: 'D', text: 'C-SCAN', isCorrect: false },
    ],
    explanation: 'FCFS (First Come First Served) handles requests in their arrival order.',
    hints: [
      'Which scheduling policy behaves like a standard FIFO queue?',
      'It does not reorder requests to minimize arm movement.',
      'First Come First Served (FCFS) strictly follows arrival order.',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'fcfs'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'Which disk scheduling algorithm selects the request requiring the least disk arm movement from the current head position?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'FCFS', isCorrect: false },
      { label: 'B', text: 'SSTF', isCorrect: true },
      { label: 'C', text: 'SCAN', isCorrect: false },
      { label: 'D', text: 'C-SCAN', isCorrect: false },
    ],
    explanation: 'SSTF (Shortest Seek Time First) selects the closest pending request.',
    hints: [
      'Think greedy nearest-neighbor selection from the current head track.',
      'It is the disk-scheduling analogue of Shortest Job First.',
      'SSTF picks the pending request with the smallest |track - head|.',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'sstf'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'What is the major disadvantage of SSTF?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'It always follows arrival order.', isCorrect: false },
      { label: 'B', text: 'It cannot calculate seek time.', isCorrect: false },
      { label: 'C', text: 'It can cause starvation for requests with higher seek times.', isCorrect: true },
      { label: 'D', text: 'It always moves to both ends of the disk.', isCorrect: false },
    ],
    explanation: 'SSTF favors nearby requests. A request far from the current head position may wait indefinitely if closer requests continue arriving.',
    hints: [
      'What happens to a distant request if nearby tracks keep receiving new requests?',
      'Greedy minimization can sacrifice fairness.',
      'Far-away requests can suffer indefinite postponement (starvation).',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'sstf', 'starvation'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'Which algorithm moves the disk arm in one direction, services requests along its path, reaches the end, and then reverses direction?',
    questionType: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'C',
    options: [
      { label: 'A', text: 'FCFS', isCorrect: false },
      { label: 'B', text: 'SSTF', isCorrect: false },
      { label: 'C', text: 'SCAN', isCorrect: true },
      { label: 'D', text: 'C-SCAN', isCorrect: false },
    ],
    explanation: 'SCAN is also known as the Elevator Algorithm because the disk arm moves in one direction and then reverses.',
    hints: [
      'Think of an elevator sweeping up to the top floor and then sweeping back down.',
      'Unlike C-SCAN, it reverses direction and services requests on the return trip.',
      'That is SCAN (Elevator Algorithm).',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'scan'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'What is the major difference between SCAN and C-SCAN?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'B',
    options: [
      { label: 'A', text: 'SCAN uses arrival order, while C-SCAN uses random order.', isCorrect: false },
      { label: 'B', text: 'SCAN reverses direction, while C-SCAN moves to the opposite end without servicing requests on the return journey.', isCorrect: true },
      { label: 'C', text: 'SCAN uses indexes, while C-SCAN uses directories.', isCorrect: false },
      { label: 'D', text: 'SCAN services only one request, while C-SCAN services all requests.', isCorrect: false },
    ],
    explanation: 'C-SCAN provides circular movement. After reaching one end, the disk arm moves to the other end and resumes servicing in the same direction.',
    hints: [
      'What does the "C" in C-SCAN stand for?',
      'On the return sweep, does C-SCAN stop to serve requests?',
      'SCAN reverses and serves both ways; C-SCAN jumps back to the start without servicing.',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'scan', 'c-scan'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'A disk has an initial head position of 50 and requests (82, 170, 43, 140, 24, 16, 190). What is the total head movement using FCFS?',
    questionType: 'MCQ',
    difficulty: 'HARD',
    marks: 3,
    correctAnswer: 'D',
    options: [
      { label: 'A', text: '208 tracks', isCorrect: false },
      { label: 'B', text: '332 tracks', isCorrect: false },
      { label: 'C', text: '391 tracks', isCorrect: false },
      { label: 'D', text: '642 tracks', isCorrect: true },
    ],
    explanation: '|82−50| + |170−82| + |43−170| + |140−43| + |24−140| + |16−24| + |190−16| = 32 + 88 + 127 + 97 + 116 + 8 + 174 = 642 tracks.',
    calculation: {
      given: 'Initial head = 50; Request queue (arrival order) = 82, 170, 43, 140, 24, 16, 190',
      required: 'Total head movement using FCFS',
      formula: 'Total Head Movement = Σ |Next Track − Current Track|',
      substitution: '|82−50| + |170−82| + |43−170| + |140−43| + |24−140| + |16−24| + |190−16|',
      steps: [
        '1. 50 → 82: |82 − 50| = 32',
        '2. 82 → 170: |170 − 82| = 88',
        '3. 170 → 43: |43 − 170| = 127',
        '4. 43 → 140: |140 − 43| = 97',
        '5. 140 → 24: |24 − 140| = 116',
        '6. 24 → 16: |16 − 24| = 8',
        '7. 16 → 190: |190 − 16| = 174',
        '8. Sum: 32 + 88 + 127 + 97 + 116 + 8 + 174 = 642 tracks',
      ],
      finalAnswer: '642 tracks',
    },
    hints: [
      'Process the requests strictly in the exact order given (do NOT sort them).',
      'Compute the absolute difference |next − current| for each consecutive hop starting at 50.',
      'Add the seven step distances: 32 + 88 + 127 + 97 + 116 + 8 + 174.',
    ],
    tags: ['os-ch5', 'disk-scheduling', 'fcfs', 'calculation'],
  },

  // ===================== PART II – 20 FILL IN THE BLANK =====================
  {
    topic: 'File Concepts & Attributes',
    questionText: 'A collection of related information recorded on secondary storage is called a ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'File',
    explanation: 'A file is a collection of related information recorded on secondary storage and treated as a single entity.',
    hints: ['It is the fundamental logical storage unit in Chapter 5.', 'Four letters, starts with F.', 'Users and applications treat it as a single entity.'],
    tags: ['os-ch5', 'fill-blank', 'file-concept'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'The unique tag or number that identifies a file within the file system is called the ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'Identifier',
    explanation: 'The Identifier uniquely identifies a file internally inside the file system, unlike the human-readable Name.',
    hints: ['Do not answer "Name" — names are not unique across directories.', 'It is usually a numeric tag or inode-like identifier.', 'Starts with "Iden...".'],
    tags: ['os-ch5', 'fill-blank', 'identifier'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'The file attribute that controls reading, writing, and executing permissions is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Protection',
    explanation: 'Protection defines access permissions (read, write, execute) for users and processes.',
    hints: ['It governs security/access rights.', 'Think rwx flags.', 'Starts with "Prot...".'],
    tags: ['os-ch5', 'fill-blank', 'protection'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'The operation that repositions the file pointer to a specific place in a file is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Seek',
    explanation: 'Seek repositions the file pointer to a requested location without reading preceding bytes.',
    hints: ['Four-letter file operation.', 'Moves the current-position cursor directly.', 'Starts with S.'],
    tags: ['os-ch5', 'fill-blank', 'seek'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'The restricted form of writing that adds data only to the end of a file is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Append',
    explanation: 'Append is a restricted write operation that only attaches new bytes at the end of a file.',
    hints: ['Commonly used when adding lines to log files.', 'Cannot overwrite existing middle bytes.', 'Starts with "App...".'],
    tags: ['os-ch5', 'fill-blank', 'append'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'The file organization method that stores records in a particular order using a key field is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Sequential File Organization|Sequential',
    explanation: 'Sequential File Organization keeps records ordered by a key field, enabling binary search.',
    hints: ['Contrast with Serial (unordered).', 'Allows binary search because records are sorted.', 'Starts with "Seq...".'],
    tags: ['os-ch5', 'fill-blank', 'sequential'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'The file organization method that uses a record key to determine where a record is stored is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'Random or Direct File Organization|Random File Organization|Direct File Organization|Random|Direct',
    explanation: 'Random or Direct File Organization maps a record key directly to its storage address for quick retrieval.',
    hints: ['Also paired under two synonymous names in the PPT.', 'Provides direct lookup by key.', 'Random or ____ File Organization.'],
    tags: ['os-ch5', 'fill-blank', 'random-direct'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'The file organization method mainly used on magnetic tapes is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Serial File Organization|Serial',
    explanation: 'Serial File Organization stores and accesses records one after another with no particular order — typical for magnetic tapes.',
    hints: ['Do not confuse with Sequential (sorted).', 'Records sit one after another without sorting.', 'Starts with "Ser...".'],
    tags: ['os-ch5', 'fill-blank', 'serial'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'The file organization method that combines sequential storage with an index is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Indexed-Sequential File Organization|Indexed Sequential File Organization|Indexed-Sequential|Indexed Sequential',
    explanation: 'Indexed-Sequential File Organization keeps records ordered sequentially and adds an index for rapid individual lookup.',
    hints: ['Its name literally combines two words with a hyphen.', 'Combines an index + sequential order.', 'Indexed-____ File Organization.'],
    tags: ['os-ch5', 'fill-blank', 'indexed-sequential'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'A directory structure in which all users share one common directory is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Single-level directory|Single level directory|Single-level',
    explanation: 'In a Single-level directory, every file across all users lives in one flat directory.',
    hints: ['Has naming and grouping problems.', 'Simplest directory structure.', 'Single-____ directory.'],
    tags: ['os-ch5', 'fill-blank', 'single-level'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'A directory structure that provides a separate directory for each user is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Two-level directory|Two level directory|Two-level',
    explanation: 'A Two-level directory isolates users in separate user directories, preventing cross-user name clashes.',
    hints: ['Master directory + per-user directories.', 'Still lacks subdirectory grouping.', 'Two-____ directory.'],
    tags: ['os-ch5', 'fill-blank', 'two-level'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'The directory structure that allows directories to contain subdirectories is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Tree-structured directory|Tree structured directory|Tree-structured',
    explanation: 'Tree-structured directories enable full hierarchical grouping through nested subdirectories.',
    hints: ['Supports arbitrary nesting and logical grouping.', 'Named after a branching data structure.', '____-structured directory.'],
    tags: ['os-ch5', 'fill-blank', 'tree-structured'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'A logical division of a hard disk treated as a separate unit by the operating system is called a ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Partition',
    explanation: 'A partition divides a physical disk into independent logical sections.',
    hints: ['Must usually be formatted with NTFS/Ext4 before storing files.', 'Divides one physical disk logically.', 'Starts with "Part...".'],
    tags: ['os-ch5', 'fill-blank', 'partitioning'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'The process of making files and directories on a storage device available through the computer file system is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Mounting',
    explanation: 'Mounting attaches a storage device’s file system into the OS directory hierarchy.',
    hints: ['The opposite operation safely disconnects the device.', 'Attaches a volume at a mount point.', 'Starts with "Mount...".'],
    tags: ['os-ch5', 'fill-blank', 'mounting'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'The location in VFS where a newly mounted medium is registered is called the ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'Mount point',
    explanation: 'The mount point is the directory location inside the VFS where a mounted medium becomes accessible.',
    hints: ['Two words; first word is "Mount".', 'Example: /mnt/usb.', 'Where the device attaches in the VFS tree.'],
    tags: ['os-ch5', 'fill-blank', 'mount-point', 'vfs'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'The abstraction layer that provides a common interface for different file systems is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'Virtual File System (VFS)|Virtual File System|VFS',
    explanation: 'The Virtual File System (VFS) sits between the kernel and concrete file systems to unify system calls.',
    hints: ['Abbreviated as VFS.', 'Three words describing a virtualized file interface.', 'Starts with "Virtual...".'],
    tags: ['os-ch5', 'fill-blank', 'vfs'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'The time taken to move the disk arm to a specified track is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Seek time|Seek',
    explanation: 'Seek time (Ts) measures the radial arm movement to position the read/write head on the required track.',
    hints: ['Symbolized as Ts in T_access = Ts + Tr + Tt + Tc.', 'Radial arm movement, not platter rotation.', 'Two words starting with "Seek".'],
    tags: ['os-ch5', 'fill-blank', 'seek-time'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'The time required for the desired sector to rotate under the read/write head is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'Rotational latency',
    explanation: 'Rotational latency (Tr) depends on RPM and the angle the platter rotates to align the sector.',
    hints: ['Symbolized as Tr.', 'Two words: first is "Rotational".', 'Measures waiting for the sector to spin underneath the head.'],
    tags: ['os-ch5', 'fill-blank', 'rotational-latency'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'The disk scheduling algorithm that selects the closest pending request is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'SSTF (Shortest Seek Time First)|Shortest Seek Time First|SSTF',
    explanation: 'SSTF chooses the request with the smallest seek distance from the current head position.',
    hints: ['Four-letter acronym.', 'Known for potentially causing starvation.', 'Stands for Shortest Seek Time First.'],
    tags: ['os-ch5', 'fill-blank', 'sstf'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'The disk scheduling algorithm also known as the Elevator Algorithm is called ________.',
    questionType: 'FILL_BLANK',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'SCAN',
    explanation: 'SCAN sweeps in one direction to the disk end before reversing, mimicking an elevator.',
    hints: ['Four letters, all uppercase.', 'Unlike C-SCAN, it reverses direction and serves on the way back.', 'Starts with SC...'],
    tags: ['os-ch5', 'fill-blank', 'scan'],
  },

  // ===================== PART III – 10 TRUE OR FALSE =====================
  {
    topic: 'File Concepts & Attributes',
    questionText: "A file's name is the unique numerical identifier used internally by the file system.",
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'The Identifier is the unique tag or number. Name is information kept in human-readable form.',
    hints: ['Can two folders hold files with the same name?', 'Recall Name vs Identifier in the exam traps.', 'One is human-readable; the other is the unique internal tag.'],
    tags: ['os-ch5', 'true-false', 'identifier'],
  },
  {
    topic: 'File Concepts & Attributes',
    questionText: 'The Append operation can add data only to the end of a file.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'True',
    explanation: 'Append is a restricted form of writing.',
    hints: ['Compare Write vs Append.', 'Append restricts where new bytes may be placed.', 'Can Append modify the middle of a file? No.'],
    tags: ['os-ch5', 'true-false', 'append'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Sequential File Organization eliminates the need to access other records when searching for a particular record.',
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'Other records may still need to be accessed. Sorting makes searching easier but does not eliminate all record access.',
    hints: ['Even binary search checks middle/neighboring records.', 'Does sorted order equal direct address calculation?', 'Distinguish reduced comparisons from zero intermediate accesses.'],
    tags: ['os-ch5', 'true-false', 'sequential'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Random or Direct File Organization allows records to be accessed directly using a record key.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'True',
    explanation: 'The record key determines where the record is stored on the storage medium.',
    hints: ['How is the storage address found in Direct/Random organization?', 'No sequential scan is required.', 'The record key directly points to storage location.'],
    tags: ['os-ch5', 'true-false', 'random-direct'],
  },
  {
    topic: 'File Organization Methods',
    questionText: 'Serial File Organization is mainly used on magnetic tapes because records are stored and accessed one after another.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'True',
    explanation: 'Serial organization requires accessing preceding records before reaching the desired record.',
    hints: ['Magnetic tape is a classic sequential-medium device.', 'Serial stores records one after another with no key ordering.', 'Yes — this directly matches the PPT definition.'],
    tags: ['os-ch5', 'true-false', 'serial'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'Two-level directory structures support logical grouping of files using subdirectories.',
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'Two-level directories separate users but have no grouping capability.',
    hints: ['Check the exam trap: Two-level vs Tree-structured.', 'Two-level solves naming conflicts between users only.', 'Subdirectory grouping belongs to Tree-structured directories.'],
    tags: ['os-ch5', 'true-false', 'two-level'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'Partitioning allows one physical hard disk to operate as several logical sections.',
    questionType: 'TRUE_FALSE',
    difficulty: 'MEDIUM',
    marks: 1,
    correctAnswer: 'True',
    explanation: 'Each partition can be managed as a distinct unit.',
    hints: ['Think of splitting one HDD into separate OS/data volumes.', 'Logical sections behave as independent units.', 'Yes, that is the core purpose of partitioning.'],
    tags: ['os-ch5', 'true-false', 'partitioning'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'Unmounting immediately removes a storage device without writing remaining queued data.',
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'Unmounting writes remaining queued data, refreshes file system metadata, and relinquishes access to the device.',
    hints: ['Why do OSes warn you to safely eject USB drives?', 'Skipping buffered write flushes corrupts metadata.', 'Unmounting specifically flushes queued data first.'],
    tags: ['os-ch5', 'true-false', 'unmounting'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'SSTF guarantees that every disk request receives a fair chance of being serviced.',
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'SSTF can cause starvation because it favors requests requiring the least disk arm movement.',
    hints: ['Think about fairness vs seek minimization.', 'If close requests continuously arrive, what happens to far requests?', 'Starvation means fairness is NOT guaranteed.'],
    tags: ['os-ch5', 'true-false', 'sstf', 'starvation'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: "C-SCAN reverses the disk arm's direction after reaching the end of the disk, just like SCAN.",
    questionType: 'TRUE_FALSE',
    difficulty: 'HARD',
    marks: 1,
    correctAnswer: 'False',
    explanation: 'C-SCAN moves to the opposite end of the disk and continues servicing in the same direction.',
    hints: ['Compare SCAN (bidirectional servicing) vs C-SCAN (circular).', 'Does C-SCAN service requests while returning to the opposite end?', 'No — it jumps back to the opposite end and resumes in the same direction.'],
    tags: ['os-ch5', 'true-false', 'c-scan'],
  },

  // ===================== PART IV – 5 SHORT ANSWER QUESTIONS =====================
  {
    topic: 'File Organization Methods',
    questionText: 'Explain the four file organization methods and distinguish between them.',
    questionType: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 5,
    correctAnswer:
      '1. Sequential File Organization: Records are stored and accessed in a particular order using a key field; searching can use binary search.\n2. Random or Direct File Organization: Records are stored randomly and accessed directly via a record key for quick retrieval.\n3. Serial File Organization: Records are stored and accessed one after another without a particular order; simple, cheap, mainly used on magnetic tapes.\n4. Indexed-Sequential File Organization: Records are stored sequentially with an index used to locate individual records directly; fast even for large data, but requires extra storage for the index.\n\nKey distinction: Sequential uses ordered records, Random uses direct access, Serial uses one-after-another access, and Indexed-Sequential combines sequential storage with an index.',
    rubricKeywords: ['sequential', 'random', 'direct', 'serial', 'indexed-sequential', 'key', 'index', 'magnetic tape', 'binary search'],
    explanation: 'Sequential stores sorted records (binary search), Random/Direct maps record keys straight to locations, Serial stores unordered records one after another (magnetic tapes), and Indexed-Sequential combines ordered storage with an index for fast individual lookup.',
    hints: [
      'List all four methods covered in the PPT.',
      'Be explicit about Sequential (ordered) vs Serial (unordered, tape).',
      'Highlight how Indexed-Sequential combines sequential order with extra index storage.',
    ],
    tags: ['os-ch5', 'short-answer', 'file-organization'],
  },
  {
    topic: 'Directory Structures',
    questionText: 'Compare Single-level, Two-level, and Tree-structured directories.',
    questionType: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 5,
    correctAnswer:
      'Single-level directory: All users share one common directory; suffers from naming and grouping problems.\nTwo-level directory: Each user gets a separate directory; allows different users to use the same filename and offers efficient searching, but has no grouping capability.\nTree-structured directory: Directories can contain subdirectories, creating a hierarchical structure; supports efficient searching and logical grouping of files.',
    rubricKeywords: ['single-level', 'two-level', 'tree-structured', 'naming', 'grouping', 'subdirectories', 'hierarchical', 'separate directory'],
    explanation: 'Progression solves one limitation at a time: Single-level has naming & grouping issues → Two-level separates users (fixes naming) → Tree-structured adds subdirectories (fixes grouping).',
    hints: [
      'Contrast naming conflicts across users.',
      'Contrast logical grouping capability via subdirectories.',
      'State the pros and limitations of each of the three structures.',
    ],
    tags: ['os-ch5', 'short-answer', 'directories'],
  },
  {
    topic: 'Disk Access Time',
    questionText: 'Explain the four components of disk access time.',
    questionType: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 5,
    correctAnswer:
      'Seek Time (Ts): Time taken to locate the disk arm on the specified track where data is to be read or written.\nRotational Latency (Tr): Time required for the desired sector to rotate under the read/write head.\nTransfer Time (Tt): Time required to transfer data, depending on disk rotational speed and the number of bytes transferred.\nController Time (Tc): Time taken by the disk controller to manage the transfer process, including I/O commands, data buffering, request queuing, and error correction.\n\nTotal: T_access = Ts + Tr + Tt + Tc',
    rubricKeywords: ['seek', 'rotational latency', 'transfer', 'controller', 'track', 'sector', 'buffering', 'error correction'],
    explanation: 'Total disk access time equals the sum of Seek Time (Ts), Rotational Latency (Tr), Transfer Time (Tt), and Controller Time (Tc).',
    hints: [
      'Recall the four terms in T_access = Ts + Tr + Tt + Tc.',
      'Distinguish moving the arm (track) from spinning the platter (sector).',
      'Include controller tasks: I/O commands, buffering, queuing, and error correction.',
    ],
    tags: ['os-ch5', 'short-answer', 'disk-access-time'],
  },
  {
    topic: 'Disk Scheduling Algorithms',
    questionText: 'Explain the difference between FCFS, SSTF, SCAN, and C-SCAN disk scheduling algorithms.',
    questionType: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 5,
    correctAnswer:
      'FCFS (First Come First Served): Services disk requests in arrival order. Fair, but does not optimize seek time.\nSSTF (Shortest Seek Time First): Services the closest request first. Reduces average response time and increases throughput, but can cause starvation.\nSCAN (Elevator Algorithm): Moves in one direction servicing requests along its path, reaches the disk end, and reverses direction.\nC-SCAN (Circular SCAN): Services requests in one direction; after reaching the disk end, moves to the opposite end without servicing requests on the return journey.',
    rubricKeywords: ['fcfs', 'sstf', 'scan', 'c-scan', 'arrival', 'starvation', 'elevator', 'reverses', 'opposite end'],
    explanation: 'Focus on scheduling behavior and trade-offs: fairness (FCFS), seek efficiency vs starvation (SSTF), bidirectional sweep (SCAN), and uniform circular sweep (C-SCAN).',
    hints: [
      'Cover all four acronyms and their full meanings.',
      'Mention starvation in SSTF and arrival-order fairness in FCFS.',
      'Clearly contrast SCAN reversing vs C-SCAN jumping without servicing on return.',
    ],
    tags: ['os-ch5', 'short-answer', 'disk-scheduling'],
  },
  {
    topic: 'Partitioning, Mounting & VFS',
    questionText: 'Explain the relationship between Partitioning, Mounting, Unmounting, and VFS.',
    questionType: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 5,
    correctAnswer:
      'Partitioning divides a hard disk into logical sections that can be managed separately.\nMounting makes files and directories on a storage device accessible through the file system.\nUnmounting stops access to the mounted storage, writes remaining queued data, and refreshes file system metadata before safe removal.\nVFS (Virtual File System) provides an abstraction layer that allows applications to access different file systems through the same system call interface.\n\nTogether, these organize physical storage, attach volumes at mount points, disconnect devices safely, and unify heterogeneous file systems.',
    rubricKeywords: ['partitioning', 'mounting', 'unmounting', 'vfs', 'logical', 'metadata', 'queued', 'abstraction', 'interface'],
    explanation: 'These four mechanisms form the storage lifecycle from dividing disks logically, exposing them through a uniform VFS mount point, to safely flushing metadata before removal.',
    hints: [
      'Describe the lifecycle role of each of the four terms.',
      'Mention flushing remaining queued data and refreshing metadata on unmount.',
      'Explain VFS as an abstraction layer unifying system calls across file systems.',
    ],
    tags: ['os-ch5', 'short-answer', 'vfs', 'partitioning', 'mounting'],
  },
];

const EXAM_TRAP_FLASHCARDS = [
  {
    front: 'Exam Trap: Name vs Identifier',
    back: 'Name: Human-readable filename (need not be unique across directories).\nIdentifier: Unique tag or number that identifies a file internally within the file system.',
    hint: 'One is for humans; the other is globally unique inside the file system.',
  },
  {
    front: 'Exam Trap: Write vs Append',
    back: 'Write: Can add or change/overwrite data in a file.\nAppend: Restricted form of writing that ONLY adds data to the end of a file.',
    hint: 'Which one cannot overwrite existing middle bytes?',
  },
  {
    front: 'Exam Trap: Sequential vs Serial File Organization',
    back: 'Sequential: Records stored in a particular SORTED order by a key field (supports binary search).\nSerial: Records stored and accessed one after another WITHOUT a particular order (mainly magnetic tapes).',
    hint: 'Only one maintains key-sorted order.',
  },
  {
    front: 'Exam Trap: Random/Direct vs Indexed-Sequential',
    back: 'Random / Direct: Record key directly determines storage location for immediate lookup.\nIndexed-Sequential: Records remain stored sequentially, paired with an index for faster individual record lookup.',
    hint: 'Which keeps sequential ordering alongside an index?',
  },
  {
    front: 'Exam Trap: Single-level vs Two-level Directory',
    back: 'Single-level: All users share ONE common directory (naming & grouping problems).\nTwo-level: Separate directory per user (avoids name clashes between users, efficient search, still no grouping).',
    hint: 'User separation solves naming collisions across users.',
  },
  {
    front: 'Exam Trap: Two-level vs Tree-structured Directory',
    back: 'Two-level: Separates users, NO grouping via subdirectories.\nTree-structured: Directories contain subdirectories, creating a hierarchical grouping structure.',
    hint: 'Which adds nested subdirectories?',
  },
  {
    front: 'Exam Trap: Mounting vs Unmounting',
    back: 'Mounting: Registers a medium at a VFS mount point to make files accessible.\nUnmounting: Stops access, writes remaining queued data, and refreshes file system metadata for safe removal.',
    hint: 'Focus on flushing queued writes and metadata integrity.',
  },
  {
    front: 'Exam Trap: Seek Time vs Rotational Latency',
    back: 'Seek Time (Ts): Moving the disk arm radially to the required track.\nRotational Latency (Tr): Waiting for the desired sector to rotate under the read/write head.',
    hint: 'Arm to track vs platter spin to sector.',
  },
  {
    front: 'Exam Trap: SCAN vs C-SCAN',
    back: 'SCAN (Elevator): Moves in one direction servicing requests, reaches the end, REVERSES direction and services on return.\nC-SCAN: Reaches one end, jumps to the opposite end WITHOUT servicing on return, continues in the same direction.',
    hint: 'Only one services requests on the return journey.',
  },
  {
    front: 'Exam Trap: FCFS vs SSTF & Key Chapter 5 Formulas',
    back: 'FCFS: Arrival order (fair, poor seek optimization).\nSSTF: Closest pending request (high throughput, risks starvation).\n\nFormulas:\n• Total Head Movement = Σ |Next Track − Current Track|\n• T_access = Ts + Tr + Tt + Tc',
    hint: 'Compare fairness vs seek-distance greediness.',
  },
];

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'student@examforge.local' } });
  if (!user) {
    throw new Error('Demo user student@examforge.local not found. Run main seed first.');
  }

  let osCourse = await prisma.course.findFirst({
    where: { userId: user.id, title: { in: ['OS', 'Operating Systems'] } },
  });
  if (!osCourse) {
    osCourse = await prisma.course.create({
      data: {
        userId: user.id,
        code: 'CS301',
        title: 'Operating Systems',
        description: 'Processes, CPU scheduling, synchronization, deadlocks, memory management, and file systems.',
        color: '#2563eb',
        targetScore: 85,
      },
    });
  }

  // Ensure Chapter 5: File Systems exists
  let chapter = await prisma.chapter.findFirst({
    where: { courseId: osCourse.id, title: 'Chapter 5: File Systems' },
  });
  if (!chapter) {
    const chCount = await prisma.chapter.count({ where: { courseId: osCourse.id } });
    chapter = await prisma.chapter.create({
      data: {
        courseId: osCourse.id,
        title: 'Chapter 5: File Systems',
        description: 'Hard exam practice (65 questions) based on OS-CH-5-five.pptx: file concepts, organizations, directories, partitioning, mounting, VFS, disk access time, and disk scheduling.',
        orderIndex: chCount,
      },
    });
  }

  // Ensure topics exist
  const topicNames = [
    'File Concepts & Attributes',
    'File Organization Methods',
    'Directory Structures',
    'Partitioning, Mounting & VFS',
    'Disk Access Time',
    'Disk Scheduling Algorithms',
  ];
  const topicMap = new Map<string, string>();
  for (let i = 0; i < topicNames.length; i += 1) {
    const tName = topicNames[i];
    let topic = await prisma.topic.findFirst({ where: { chapterId: chapter.id, title: tName } });
    if (!topic) {
      topic = await prisma.topic.create({
        data: { chapterId: chapter.id, title: tName, orderIndex: i },
      });
    }
    topicMap.set(tName, topic.id);
  }

  // Remove existing OS-CH-5 seeded questions ONLY if re-running cleanly
  const existingCh5Count = await prisma.question.count({ where: { chapterId: chapter.id } });
  let createdQuestionIds: Array<{ id: string; marks: number; type: QuestionType }> = [];

  if (existingCh5Count >= 65) {
    console.log(`[seed-os-ch5] Chapter 5 already contains ${existingCh5Count} questions. Skipping duplicate inserts.`);
    const qs = await prisma.question.findMany({
      where: { chapterId: chapter.id },
      select: { id: true, marks: true, questionType: true },
      orderBy: { createdAt: 'asc' },
    });
    createdQuestionIds = qs.map((q) => ({ id: q.id, marks: q.marks, type: q.questionType }));
  } else {
    if (existingCh5Count > 0) {
      await prisma.question.deleteMany({ where: { chapterId: chapter.id } });
    }

    for (const q of QUESTIONS) {
      const topicId = topicMap.get(q.topic)!;
      const explanationMeta = {
        whyCorrect: q.explanation,
        whyOthersIncorrect:
          q.options
            ?.filter((o) => !o.isCorrect)
            .map((o) => ({ option: `${o.label}. ${o.text}`, reason: 'Does not match the OS-CH-5 definition or behavior.' })) ?? [],
        conceptExplanation: `From Operating Systems – Chapter 5: File Systems (${q.topic}).`,
        practicalExample: '',
        commonMistakes: ['Review the Final Revision Exam Traps flashcards for closely paired terminology.'],
        relatedConcepts: q.tags.filter((t) => t !== 'os-ch5' && t !== 'fill-blank' && t !== 'true-false' && t !== 'short-answer'),
        recommendedRevisionTopic: q.topic,
        ...(q.calculation ? { calculation: q.calculation } : {}),
        sourceGrounded: true,
        provenanceNote: 'Sourced directly from user-provided OS-CH-5-five.pptx exam practice set.',
      };

      const created = await prisma.question.create({
        data: {
          userId: user.id,
          courseId: osCourse.id,
          chapterId: chapter.id,
          topicId,
          questionText: q.questionText,
          questionType: q.questionType,
          difficulty: q.difficulty,
          marks: q.marks,
          correctAnswer: q.correctAnswer,
          rubricKeywordsJson: q.rubricKeywords ?? undefined,
          explanation: q.explanation,
          explanationMetaJson: explanationMeta as never,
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
            create: q.hints.map((content, idx) => ({
              level: idx + 1,
              content,
              isAiGenerated: false,
            })),
          },
        },
      });
      createdQuestionIds.push({ id: created.id, marks: created.marks, type: created.questionType });
    }
    console.log(`[seed-os-ch5] Inserted ${createdQuestionIds.length} questions into OS -> Chapter 5: File Systems.`);
  }

  // Ensure Exam Trap flashcards exist
  let cardsAdded = 0;
  for (const fc of EXAM_TRAP_FLASHCARDS) {
    const exists = await prisma.flashcard.findFirst({
      where: { userId: user.id, chapterId: chapter.id, front: fc.front },
    });
    if (!exists) {
      await prisma.flashcard.create({
        data: {
          userId: user.id,
          courseId: osCourse.id,
          chapterId: chapter.id,
          front: fc.front,
          back: fc.back,
          hint: fc.hint,
          tags: ['os-ch5', 'exam-trap', 'file-systems'],
          nextReviewAt: new Date(Date.now() - 60_000),
        },
      });
      cardsAdded += 1;
    }
  }
  console.log(`[seed-os-ch5] Added ${cardsAdded} Exam Trap flashcards.`);

  // Ensure ready-to-launch 65-question exams exist
  const totalMarks = createdQuestionIds.reduce((s, q) => s + q.marks, 0);
  const examConfigs = [
    {
      title: 'OS Ch.5: File Systems — Full 65-Question Simulation',
      mode: 'EXAM_SIMULATION' as const,
      durationMinutes: 90,
      description: 'Complete 65-question exam (30 MCQ, 20 Fill Blank, 10 T/F, 5 Short Answer) sourced from OS-CH-5-five.pptx. No hints before submission.',
    },
    {
      title: 'OS Ch.5: File Systems — Learning & Hints Practice',
      mode: 'LEARNING' as const,
      durationMinutes: 120,
      description: 'Practice all 65 hard Chapter 5 questions with progressive hints and immediate step-by-step explanations.',
    },
  ];

  for (const cfg of examConfigs) {
    const existingExam = await prisma.exam.findFirst({
      where: { userId: user.id, courseId: osCourse.id, title: cfg.title },
    });
    if (!existingExam) {
      const exam = await prisma.exam.create({
        data: {
          userId: user.id,
          courseId: osCourse.id,
          title: cfg.title,
          description: cfg.description,
          mode: cfg.mode,
          selectedChapterIds: [chapter.id],
          questionTypes: ['MCQ', 'FILL_BLANK', 'TRUE_FALSE', 'SHORT_ANSWER'],
          totalMarks,
          durationMinutes: cfg.durationMinutes,
          randomizeQuestions: false,
          passingScorePercent: 60,
        },
      });
      await prisma.examQuestion.createMany({
        data: createdQuestionIds.map((q, idx) => ({
          examId: exam.id,
          questionId: q.id,
          orderIndex: idx,
          marks: q.marks,
        })),
      });
      console.log(`[seed-os-ch5] Created exam: "${cfg.title}" (${createdQuestionIds.length} questions, ${totalMarks} marks).`);
    }
  }

  // Verification counts
  const counts = await prisma.question.groupBy({
    by: ['questionType'],
    where: { chapterId: chapter.id },
    _count: true,
  });
  console.log('[seed-os-ch5] Verification breakdown:', counts);
}

main()
  .catch((err) => {
    console.error('[seed-os-ch5] Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
