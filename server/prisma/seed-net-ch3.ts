import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

interface QDef {
  text: string;
  options?: string[];
  answer: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  explanation: string;
  hints: [string, string, string];
}

const NET_CH3_SLIDES: NoteSection[] = [
  {
    id: 'n3-01',
    badge: 'Summary · Slide 1',
    title: 'Chapter 3: Network Models & Protocols (Summary)',
    summary: 'Condensed from 54 slides (duplicate slides 15–16, 21, 25 merged!) — exact terminology preserved & typos fixed.',
    flow: {
      steps: [
        { label: 'Layered Tasks', detail: 'HW + SW, postal-mail hierarchy, sender/receiver/carrier.' },
        { label: 'OSI 7-Layer Model', detail: 'ISO 1984, 3 subgroups, peer-to-peer, interfaces & encapsulation.' },
        { label: 'Each OSI Layer', detail: 'L1 Physical through L7 Application (zero repetition!).' },
        { label: 'TCP/IP 4-Layer Model', detail: 'Open protocol suite, interoperability, layer protocols.' },
        { label: 'Data Units (PDUs)', detail: 'Bit, Datagram, Packet & Frame (fixed vs variable).' },
      ],
    },
  },
  {
    id: 'n3-02',
    badge: 'Slides 2–5 · Concept',
    title: 'Network Models & Layered Tasks (Postal Analogy)',
    summary: 'A network combines hardware (carries signals) and software (instruction sets enabling services).',
    keyPoints: [
      'Postal mail analogy shows a hierarchy of 3 tasks at Sender site, a Carrier (truck/train/plane/boat), and 3 mirrored tasks at Receiver site.',
      'Sender: Higher (write letter, address envelope, drop in box) → Middle (carrier to post office) → Lower (sorted & transported).',
      'Receiver: Lower (carrier to post office) → Middle (sorted & delivered to box) → Higher (pick up, open & read).',
      'Tasks must be performed strictly in the order given in the hierarchy.',
    ],
  },
  {
    id: 'n3-03',
    badge: 'Slides 6–10 · OSI Architecture',
    title: 'OSI Model (ISO, 1984), Peer-to-Peer & Subgroups',
    summary: 'Open Systems Interconnection divides network communication into 7 layers separated by interfaces.',
    splitCards: [
      {
        title: 'Peer-to-Peer & Interfaces',
        points: [
          'Corresponding layers ("peers") logically interact across systems.',
          'Physical layer communication is direct; higher layers pass down A → across → up B.',
          'Boundaries between adjacent layers are interfaces (higher layer = more complex task).',
        ],
      },
      {
        title: '3 Subgroups of the 7 Layers',
        points: [
          'Layers 1–3 (Physical, Data Link, Network): Network model support layers (physical movement of data).',
          'Layer 4 (Transport): Links the two subgroups; ensures lower output is usable by upper layers.',
          'Layers 5–7 (Session, Presentation, Application): User support layers (interoperability).',
        ],
      },
    ],
  },
  {
    id: 'n3-04',
    badge: 'Slides 11–12 · Encapsulation',
    title: 'Encapsulation & Decapsulation',
    summary: 'As data moves down the sender’s stack, each layer adds headers (and trailer at L2). Receiver strips them moving up.',
    keyPoints: [
      'Encapsulation: a packet (header + data) at level N is packaged inside the data portion of level N−1.',
      'Level N−1 treats the whole incoming packet from level N as ONE integral unit — it cannot tell header from data.',
      'Decapsulation: peer layer at the receiver removes headers/trailers to process its payload.',
      'Routers examine up to Layer 3 (Network); end hosts process all 7 layers.',
    ],
  },
  {
    id: 'net3-osi-tcp',
    badge: 'Slides 7, 37–40 · Interactive Visualizer',
    title: 'OSI (7 Layers) ↔ TCP/IP (4 Layers) Interactive Mapper',
    summary: 'Click any row or step through to see exact layer mappings, responsibilities, and Protocol Data Units (PDUs)!',
  },
  {
    id: 'n3-06',
    badge: 'Slides 13–16 · Layer 1',
    title: 'Layer 1: Physical Layer (Merged)',
    summary: 'Coordinates functions to transmit a bit stream over a physical medium (mechanical & electrical specs).',
    keyPoints: [
      'Physical characteristics of interfaces & medium (defines interface + medium type).',
      'Representation of bits: stream of 0s/1s with no interpretation; encoded into electrical or optical signals.',
      'Data rate (bps): defines duration of a bit (how long it lasts).',
      'Synchronization of bits: sender and receiver clocks must be synchronized at bit level.',
      'Line configuration (point-to-point dedicated vs multipoint shared), Physical topology & Transmission mode (simplex/half/full-duplex).',
    ],
  },
  {
    id: 'n3-07',
    badge: 'Slides 17–21 · Layer 2',
    title: 'Layer 2: Data Link Layer (Merged)',
    summary: 'Transforms raw Physical transmission into a reliable, error-free link — responsible for NODE-TO-NODE delivery.',
    tables: [
      {
        headers: ['Responsibility', 'Meaning'],
        rows: [
          ['Framing', 'Divides bit stream from Network layer into manageable units called frames.'],
          ['Physical Addressing', 'Adds header with sender/receiver physical (MAC) addresses (e.g., node 10 → 87). Outside sender’s LAN, receiver addr = next connecting device.'],
          ['Flow Control', 'Prevents overwhelming a slower receiver when receiver absorbs slower than sender produces.'],
          ['Error Control', 'Detects & retransmits damaged/lost frames + spots duplicates via a trailer added to frame end.'],
          ['Access Control', 'When 2+ devices share one link, decides which device has control at any given time.'],
        ],
      },
    ],
  },
  {
    id: 'n3-08',
    badge: 'Slides 22–25 · Layer 3',
    title: 'Layer 3: Network Layer (Merged)',
    summary: 'Responsible for SOURCE-TO-DESTINATION delivery of individual packets across multiple networks (internetwork).',
    keyPoints: [
      'If two hosts are on the SAME network, Data Link node-to-node delivery is enough (no Network layer needed).',
      'Logical Addressing: adds header with sender/receiver logical (IP) addresses that remain the SAME from source to destination (e.g., Network A/MAC 10 → Network P/MAC 95).',
      'Routing: routers (connecting devices) select the path/route packets take across independent networks to their final destination.',
    ],
  },
  {
    id: 'n3-09',
    badge: 'Slides 26–29 · Layer 4',
    title: 'Layer 4: Transport Layer (Merged)',
    summary: 'Ensures the ENTIRE message arrives completely, in order, between SPECIFIC PROCESSES (not just computers).',
    tables: [
      {
        headers: ['Responsibility', 'Key Detail'],
        rows: [
          ['Service-Point (Port) Addressing', 'Delivers to the exact running process/program on each host (Network = computer; Transport = process).'],
          ['Segmentation & Reassembly', 'Splits message into numbered segments; sequence numbers reorder & replace lost packets.'],
          ['Connection Control', 'Connectionless (independent segments) OR Connection-oriented (establish → transfer → disconnect).'],
          ['Flow Control', 'End-to-end (unlike Data Link single-link flow control).'],
          ['Error Control', 'Process-to-process: whole message arrives without damage, loss, or duplication (via retransmission).'],
        ],
      },
    ],
  },
  {
    id: 'n3-10',
    badge: 'Slides 30–31 · Layer 5',
    title: 'Layer 5: Session Layer',
    summary: 'The Network Dialog Controller — establishes, maintains, and synchronizes interaction between communicating systems.',
    splitCards: [
      {
        title: 'Dialog Control',
        points: [
          'Allows two systems to enter into a dialog.',
          'Communication between processes in half-duplex (one way at a time) or full-duplex (both ways).',
        ],
      },
      {
        title: 'Synchronization (Checkpoints)',
        points: [
          'Adds checkpoints (synchronization points) into a data stream.',
          'Example: 2,000-page file → insert checkpoints every 100 pages so each 100-page unit is acknowledged independently.',
        ],
      },
    ],
  },
  {
    id: 'n3-11',
    badge: 'Slides 32–34 · Layer 6',
    title: 'Layer 6: Presentation Layer',
    summary: 'Concerned with syntax and semantics of information exchanged between two systems.',
    keyPoints: [
      'Translation: interoperability between different encoding systems (sender format → common format → receiver format; strings/numbers ↔ bit streams).',
      'Encryption / Decryption: assures privacy by transforming original data on send and reversing it on receive.',
      'Compression: reduces the number of bits transmitted (critical for multimedia: text, audio, video).',
    ],
  },
  {
    id: 'n3-12',
    badge: 'Slides 35–36 · Layer 7',
    title: 'Layer 7: Application Layer',
    summary: 'Enables human or software users to access the network (user interface & support for network services).',
    keyPoints: [
      'FTAM (File Transfer, Access & Management): retrieve, manage, or control files on a remote computer.',
      'Mail Service (X.400): basis for email forwarding and storage.',
      'Directory Services (X.500): distributed database sources providing global info on objects and services.',
      'Also includes remote file access, transfer, shared database management, etc.',
    ],
  },
  {
    id: 'n3-13',
    badge: 'Slides 38–40 · TCP/IP',
    title: 'TCP/IP Model (4 Layers, Open Standard)',
    summary: 'Transmission Control Protocol / Internet Protocol — an open protocol suite (NOT controlled by a single company).',
    keyPoints: [
      'Primary advantage: INTEROPERABILITY — different types of computers communicating across the Internet.',
      '4 layers mapping to OSI: Application (L5–L7), Transport (L4), Internet (L3), Network Interface (L1–L2).',
      'Protocols per layer: App (SMTP, FTP, TELNET, DNS, SNMP, NFS, RPC, TFTP); Transport (TCP, UDP); Internet (IP, ICMP, IGMP, ARP, RARP).',
    ],
  },
  {
    id: 'n3-14',
    badge: 'Slides 41–42 · TCP/IP Internet',
    title: 'TCP/IP Internet / Network Layer Protocols',
    summary: 'Functions: Packaging (packets), Addressing (logical IP), Routing (choosing path).',
    tables: [
      {
        headers: ['Protocol', 'Function'],
        rows: [
          ['IP (IPv4)', 'Unique numeric label of 4 octets (0–255 each): full range 0.0.0.0 to 255.255.255.255 (e.g., 192.158.1.38).'],
          ['ARP (Address Resolution Protocol)', 'Resolves IP addresses to MAC addresses.'],
          ['ICMP (Internet Control Message Protocol)', 'Diagnostics and error reporting.'],
          ['IGMP (Internet Group Management Protocol)', 'Management of group multicast.'],
        ],
      },
    ],
  },
  {
    id: 'n3-15',
    badge: 'Slides 43–46 · TCP/IP Upper',
    title: 'TCP/IP Transport & Application Protocols',
    splitCards: [
      {
        title: 'Transport Layer (TCP vs UDP)',
        points: [
          'Jobs: sequencing, ACK, recovery, flow control, host-to-host delivery.',
          'TCP: 1-to-1, connection-oriented, reliable, large accurate data, slower (extra error checks).',
          'UDP: 1-to-1 or 1-to-many, connectionless, unreliable, small data (video/audio casting).',
        ],
      },
      {
        title: 'Application Layer Protocols',
        points: [
          'HTTP (Hypertext Transfer Protocol): foundation of WWW; loads webpages via hypertext links.',
          'FTP: transfers files between hosts using TWO connections.',
          'SMTP: sends/receives/relays email (used by MTAs).',
          'Telnet: client-server virtual terminal access for text-based remote login.',
        ],
      },
    ],
  },
  {
    id: 'n3-16',
    badge: 'Slides 47–53 · Data Units',
    title: 'Bits, Datagram, Packet & Frame (Typo Fixed)',
    summary: 'Fixed Slide 49 "Use Datagram Protocol" → "User Datagram Protocol (UDP)".',
    tables: [
      {
        headers: ['Unit', 'OSI Layer & Key Details'],
        rows: [
          ['Bit (binary digit)', 'Smallest unit of data; physical on/off state represented as 0 or 1.'],
          ['Datagram', 'Self-contained, independent unit (header: src/dst/protocol/length + payload). Used by IP / UDP.'],
          ['Packet', 'Network layer data unit (header w/ src/dst IP, protocol, data, trailer w/ error correction). Example diagram: 96B hdr + 896B data + 32B EC.'],
          ['Frame', 'Data Link layer unit (contains more info than packet: extra flags & bytes). Fixed-length (size = delimiter) vs Variable-length (needs explicit start/end).'],
        ],
      },
    ],
  },
];

const CH3_MCQS: QDef[] = [
  { text: 'Who developed the OSI (Open Systems Interconnection) reference model, and in what year?', options: ['IEEE in 1995', 'ISO in 1984', 'IETF in 1974', 'Cisco in 2000'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 6: OSI was developed by the International Organization for Standardization (ISO) in 1984.', hints: ['Slide 6.', 'Multinational standards body.', 'ISO in 1984.'] },
  { text: 'Which three OSI layers are grouped together as the "network model support layers"?', options: ['Layers 5, 6, 7 (Session, Presentation, Application)', 'Layers 1, 2, 3 (Physical, Data Link, Network)', 'Layers 2, 3, 4', 'Layers 4, 5, 6'], answer: 'B', difficulty: 'MEDIUM', explanation: 'L1–3 deal with physical movement of data; L5–7 are user support layers; L4 links both subgroups.', hints: ['Bottom three layers.', 'Move data across network.', 'Layers 1, 2, 3.'] },
  { text: 'Which OSI layer links the network support subgroup (L1–3) and user support subgroup (L5–7)?', options: ['Data Link (L2)', 'Network (L3)', 'Transport (L4)', 'Session (L5)'], answer: 'C', difficulty: 'EASY', explanation: 'Layer 4 (Transport) ensures what lower layers transmitted is in a form usable by upper layers.', hints: ['Middle layer of 7.', 'Layer 4.', 'Transport.'] },
  { text: 'In encapsulation, how does layer N−1 treat the entire packet (header + data) coming from layer N?', options: ['It deletes the layer N header', 'It treats the whole packet as one integral unit', 'It encrypts only the trailer', 'It broadcasts it to layer 7'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Level N−1 cannot distinguish header from data in level N’s packet and treats it as one integral unit.', hints: ['Slide 11.', 'Does not inspect inside.', 'One integral unit.'] },
  { text: 'Which OSI layer is responsible for representation of bits, data rate (bit duration), bit synchronization, and line configuration?', options: ['Physical (L1)', 'Data Link (L2)', 'Network (L3)', 'Transport (L4)'], answer: 'A', difficulty: 'EASY', explanation: 'Physical layer defines encoding, data rate, bit-level clock sync, point-to-point/multipoint, topology, and mode.', hints: ['Lowest layer.', 'Deals with bits & signals.', 'Physical (L1).'] },
  { text: 'Which OSI layer is responsible for NODE-TO-NODE delivery using framing and physical (MAC) addressing?', options: ['Physical (L1)', 'Data Link (L2)', 'Network (L3)', 'Session (L5)'], answer: 'B', difficulty: 'EASY', explanation: 'Data Link transforms raw physical transmission into a reliable node-to-node link using frames, MACs, flow/error/access control.', hints: ['Layer 2.', 'Frames + trailer.', 'Data Link (L2).'] },
  { text: 'At the Data Link layer, where is error control information normally placed?', options: ['Inside the application body', 'In a trailer added to the end of the frame', 'Only in DNS', 'Inside the Session checkpoint'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 19: error control is normally achieved through a trailer added to the end of the frame.', hints: ['Opposite of header.', 'End of the frame.', 'Trailer.'] },
  { text: 'Which OSI layer adds a header with logical (IP) addresses that REMAIN THE SAME from source to destination?', options: ['Data Link (L2)', 'Network (L3)', 'Transport (L4)', 'Presentation (L6)'], answer: 'B', difficulty: 'EASY', explanation: 'Network layer provides source-to-destination packet delivery and routing with logical addresses.', hints: ['Layer 3.', 'Crosses network boundaries.', 'Network (L3).'] },
  { text: 'How does Transport layer addressing differ from Network layer addressing?', options: ['Network delivers to the computer; Transport delivers to the specific process/program using a port (service-point) address', 'Both use MAC addresses only', 'Transport chooses router paths', 'Network numbers bytes in segments'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Slide 27: Network gets packets to the right computer; Transport gets the entire message to the right process.', hints: ['Port = service-point address.', 'Host vs running program.', 'Network → computer; Transport → process.'] },
  { text: 'Which OSI layer acts as the "Network Dialog Controller" and inserts synchronization checkpoints (e.g., every 100 pages)?', options: ['Transport (L4)', 'Session (L5)', 'Presentation (L6)', 'Application (L7)'], answer: 'B', difficulty: 'EASY', explanation: 'Session layer handles dialog control (half/full-duplex) and synchronization checkpoints.', hints: ['Layer 5.', 'Manages dialogs & checkpoints.', 'Session (L5).'] },
  { text: 'Translation (common format), encryption/decryption, and data compression are the three main functions of which layer?', options: ['Session (L5)', 'Presentation (L6)', 'Application (L7)', 'Network (L3)'], answer: 'B', difficulty: 'EASY', explanation: 'Presentation handles syntax & semantics: translation, encryption/decryption, and compression.', hints: ['Layer 6.', 'Privacy & bit reduction.', 'Presentation (L6).'] },
  { text: 'Which OSI Application layer service (FTAM) lets a user retrieve, manage, or control files on a remote computer?', options: ['Directory Services (X.500)', 'Mail Service (X.400)', 'File Transfer, Access & Management (FTAM)', 'ARP'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Slide 36 covers FTAM, Mail Service, and Directory Services under Application layer.', hints: ['Starts with File Transfer.', 'Acronym ends in M.', 'FTAM.'] },
  { text: 'How many layers does the TCP/IP model specify instead of OSI’s seven?', options: ['Three', 'Four', 'Five', 'Six'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 39: Application, Transport, Internet, and Network Interface (4 layers).', hints: ['Combined top 3 & bottom 2.', 'App, Transport, Internet, Network Interface.', 'Four.'] },
  { text: 'In the TCP/IP model, which layer corresponds to OSI’s Network layer (Layer 3)?', options: ['Network Interface', 'Internet layer', 'Transport layer', 'Application layer'], answer: 'B', difficulty: 'EASY', explanation: 'OSI Network ↔ TCP/IP Internet layer.', hints: ['IP runs here.', 'Starts with I.', 'Internet layer.'] },
  { text: 'What is the primary advantage of TCP/IP as an open protocol suite?', options: ['Controlled by a single company', 'Interoperability among different types of computers', 'Eliminates all headers', 'Replaces fiber optics'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 38: TCP/IP is not controlled by a single company and enables interoperability across diverse computers.', hints: ['Different computers talking together.', 'Starts with I.', 'Interoperability.'] },
  { text: 'What is the full range of IPv4 addresses given on Slide 41?', options: ['1.1.1.1 to 100.100.100.100', '0.0.0.0 to 255.255.255.255', '0.0.0.0 to 127.127.127.127', '192.0.0.0 to 255.0.0.0'], answer: 'B', difficulty: 'EASY', explanation: 'Each of the 4 octets ranges from 0 to 255 → 0.0.0.0 to 255.255.255.255.', hints: ['8 bits per number → max 255.', 'Min 0, max 255.', '0.0.0.0 to 255.255.255.255.'] },
  { text: 'Which Internet layer protocol manages group multicast?', options: ['ARP', 'ICMP', 'IGMP', 'HTTP'], answer: 'C', difficulty: 'MEDIUM', explanation: 'ARP = IP→MAC; ICMP = diagnostics/errors; IGMP = Internet Group Management Protocol (multicast).', hints: ['G stands for Group.', 'Starts with I.', 'IGMP.'] },
  { text: 'Which Transport protocol in TCP/IP is 1-to-1 or 1-to-many, connectionless, unreliable, and used for video/audio casting?', options: ['TCP', 'UDP', 'FTP', 'SMTP'], answer: 'B', difficulty: 'EASY', explanation: 'UDP (User Datagram Protocol) sends small datagrams where accuracy is not the prime concern.', hints: ['Unreliable, fast.', 'Starts with U.', 'UDP.'] },
  { text: 'Which Application protocol is the foundation of the World Wide Web and loads webpages via hypertext links?', options: ['FTP', 'HTTP', 'SMTP', 'Telnet'], answer: 'B', difficulty: 'EASY', explanation: 'HTTP (Hypertext Transfer Protocol) is the foundation of the WWW.', hints: ['In every URL.', 'Starts with H.', 'HTTP.'] },
  { text: 'In fixed-length framing, what works as the delimiter between frames?', options: ['A special 01111110 flag', 'The size of the frame itself', 'An HTTP header', 'A Session checkpoint'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 52: in fixed-length framing, frame size works as the delimiter — no explicit boundary needed.', hints: ['Every frame is identical length.', 'Size = boundary.', 'Size of the frame.'] },
];

const CH3_BLANKS: QDef[] = [
  { text: 'The boundaries that separate adjacent OSI layers from each other are called __________.', answer: 'interfaces|Interfaces|interface', explanation: 'Each interface defines the services a layer provides to the layer above it.', hints: ['Starts with I.', 'Plural noun.', 'interfaces.'] },
  { text: 'On the receiving system, the peer layer __________ data by removing headers and trailers.', answer: 'decapsulates|Decapsulates|decapsulation', explanation: 'Opposite of encapsulation (adding headers/trailers on the sender).', hints: ['Starts with de-.', 'Opposite of encapsulates.', 'decapsulates.'] },
  { text: 'Layer 2 (Data Link) divides the bit stream into manageable data units called __________.', answer: 'frames|Frames|frame', explanation: 'Frames add physical addresses (header) and error detection (trailer).', hints: ['Starts with F.', 'PDU of Layer 2.', 'frames.'] },
  { text: 'The Transport layer header uses a __________-point address (or port address) to identify a specific process.', answer: 'service|Service', explanation: 'Ensures delivery from a specific running program on source to destination.', hints: ['______-point address.', 'Starts with S.', 'service.'] },
  { text: 'The Session layer adds synchronization points called __________ (e.g., every 100 pages of a 2,000-page file).', answer: 'checkpoints|Checkpoints|checkpoint', explanation: 'Allows each unit to be acknowledged independently.', hints: ['Save points.', 'Starts with C.', 'checkpoints.'] },
  { text: 'In TCP/IP, __________ resolves IP addresses to MAC addresses.', answer: 'ARP|Address Resolution Protocol', explanation: 'Operates at the Internet/Network layer.', hints: ['Three uppercase letters.', 'Starts with A.', 'ARP.'] },
  { text: 'In TCP/IP, __________ is used for diagnostics and error reporting.', answer: 'ICMP|Internet Control Message Protocol', explanation: 'Reports errors and supports ping diagnostics.', hints: ['Four uppercase letters.', 'C = Control.', 'ICMP.'] },
  { text: 'FTP works by opening __________ connections to link the communicating computers.', answer: 'two|2', explanation: 'Control connection + data transfer connection.', hints: ['Digit or word.', 'Not one.', 'two.'] },
  { text: 'A self-contained, independent data unit consisting of a header and a payload (used by IP/UDP) is a __________.', answer: 'datagram|Datagram', explanation: 'Broken into smaller packets if needed and reassembled at destination.', hints: ['D in UDP.', 'Starts with D.', 'datagram.'] },
  { text: 'The smallest unit of data a computer can process and store (0 or 1) is a __________.', answer: 'bit|Bit|binary digit', explanation: 'Physical layer transmits streams of bits.', hints: ['3 letters.', 'Binary digit.', 'bit.'] },
];

async function seedQuestions(userId: string, courseId: string, chapterId: string, tag: string, mcqs: QDef[], blanks: QDef[]) {
  await prisma.question.deleteMany({ where: { chapterId, tags: { has: tag } } });
  const labels = ['A', 'B', 'C', 'D'];
  for (const q of mcqs) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.MCQ,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch3'],
        options: { create: (q.options || []).map((text, i) => ({ label: labels[i], text, isCorrect: labels[i] === q.answer, orderIndex: i })) },
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  for (const q of blanks) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.FILL_BLANK,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch3'],
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH3_MCQS.length !== 20 || CH3_BLANKS.length !== 10) throw new Error(`Expected 20/10, got ${CH3_MCQS.length}/${CH3_BLANKS.length}`);
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 3: Network Models and Protocols';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Summarized from 54 slides (duplicates merged): Layered Tasks, OSI 7-Layer Model, Encapsulation, TCP/IP 4-Layer Suite & Data Units (Bit/Datagram/Packet/Frame).',
        orderIndex: 3,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 3 · Network Models & Protocols (Summary)',
      subtitle: `${NET_CH3_SLIDES.length} summarized slides · duplicates merged + exact terminology`,
      estimatedMin: 22,
      sectionsJson: NET_CH3_SLIDES as never,
    },
    update: {
      title: 'Chapter 3 · Network Models & Protocols (Summary)',
      subtitle: `${NET_CH3_SLIDES.length} summarized slides · duplicates merged + exact terminology`,
      estimatedMin: 22,
      sectionsJson: NET_CH3_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH3_SLIDES.length} slides`);
  await seedQuestions(user.id, net.id, ch.id, 'net-ch3', CH3_MCQS, CH3_BLANKS);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
