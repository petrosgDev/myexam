import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

const NET_CH4_SLIDES: NoteSection[] = [
  {
    id: 'n4-01',
    badge: 'Slide 1 · Overview',
    title: 'Chapter 4: Physical & Data Link Layer Concepts',
    summary: 'Complete coverage of Multiplexing, Framing, Flow & Error Control, Multiple Access Protocols, LAN/WAN Technologies, and Switching Techniques.',
    flow: {
      steps: [
        { label: 'Multiplexing', detail: 'FDM, WDM, and TDM share one physical link across n channels.' },
        { label: 'Data Link Control', detail: 'Framing (fixed/variable, byte/bit stuffing), Flow Control & Error Control.' },
        { label: 'Multiple Access', detail: 'Random (ALOHA, CSMA, CD, CA), Controlled, and Channelization (FDMA, TDMA, CDMA).' },
        { label: 'LAN & WAN Tech', detail: 'Ethernet (10M–10G, PoE), Token Ring, ATM, HDLC, PPP, Frame Relay.' },
        { label: 'Switching', detail: 'Message, Circuit, and Packet Switching (Datagram & Virtual-Circuit).' },
      ],
    },
  },
  {
    id: 'n4-02',
    badge: 'Slide 2 · Multiplexing',
    title: 'Multiplexing & DEMUX (Demultiplexer)',
    summary: 'Multiplexing is a technique used to combine and send multiple data streams over a single medium.',
    keyPoints: [
      'The process of combining data streams is multiplexing; the hardware is a Multiplexer (MUX).',
      'Multiplexing follows many-to-one: n input lines and one output line.',
      'Demultiplexing is achieved by a Demultiplexer (DEMUX) at the receiving end.',
      'DEMUX separates a signal into its component signals (one input and n outputs) — one-to-many approach.',
    ],
  },
  {
    id: 'n4-03',
    badge: 'Slide 3 · Rationale',
    title: 'Why Multiplexing?',
    summary: 'The transmission medium carries signals from sender to receiver — normally only one signal at a time.',
    keyPoints: [
      'If multiple signals share one medium, the medium must be divided.',
      'Example: 10 signals sharing a 100-unit bandwidth medium → each signal gets 10 units.',
      'Without proper division, sharing a common medium creates a possibility of collision.',
      'Widely used in telecommunications where several telephone calls travel through a single wire.',
    ],
  },
  {
    id: 'net4-mux',
    badge: 'Slides 4–13 · Interactive Visualizer',
    title: 'MUX (Multiplexer) → Single Link → DEMUX (Demultiplexer)',
    summary: 'Whenever a medium’s bandwidth is greater than device needs, n lines share one link. Toggle FDM / WDM / TDM and click Next Step!',
  },
  {
    id: 'n4-05',
    badge: 'Slides 4–6 · Concepts',
    title: 'Link vs Channel & Advantages of Multiplexing',
    splitCards: [
      {
        title: 'Link vs Channel',
        points: [
          'Link: the physical path connecting two devices.',
          'Channel: the portion of a link that carries a transmission between a given pair of lines.',
          'One link can have many (n) channels.',
        ],
      },
      {
        title: 'Advantages & 3 Techniques',
        points: [
          'More than one signal can be sent over a single medium.',
          'Bandwidth of a medium is utilized effectively.',
          'FDM & WDM → designed for ANALOG signals.',
          'TDM → designed for DIGITAL signals.',
        ],
      },
    ],
  },
  {
    id: 'n4-06',
    badge: 'Slides 7–9 · Analog',
    title: 'FDM (Frequency Division Multiplexing)',
    summary: 'An analog technique in which the available bandwidth of a single transmission medium is subdivided into several frequency channels.',
    keyPoints: [
      'Each frequency channel is allocated to a different device (e.g., Device 1: 1–5, Device 2: 7–12, Device 3: 14–19 with guard bands between).',
      'Input signals are modulated into frequency bands using sub-carriers, then combined into a composite signal.',
      'At the receiver, filters separate each band and demodulators recover the baseband analog signals.',
      'Mainly used in radio broadcasts and TV networks.',
    ],
  },
  {
    id: 'n4-07',
    badge: 'Slides 10–11 · Analog Optical',
    title: 'WDM (Wavelength Division Multiplexing)',
    summary: 'Same as FDM except optical (light) signals are transmitted through fiber optic cable.',
    keyPoints: [
      'An analog multiplexing technique used on fiber optics to increase the capacity of a single fiber.',
      'Utilizes the high data-rate capability of fiber optic cable.',
      'Optical signals (different wavelengths) from different sources combine via a prism/MUX into a wider band of light.',
      'At the receiving end, a DEMUX prism separates the wavelengths to their respective destinations.',
    ],
  },
  {
    id: 'n4-08',
    badge: 'Slides 12–13 · Digital',
    title: 'TDM (Time Division Multiplexing)',
    summary: 'A digital technique where the total time available in a channel is distributed among different users.',
    splitCards: [
      {
        title: 'FDM vs TDM (Exam Classic)',
        points: [
          'FDM: All signals operate at the SAME TIME with DIFFERENT frequencies.',
          'TDM: All signals operate at the SAME FREQUENCY with DIFFERENT time slots.',
        ],
      },
      {
        title: 'How TDM Works',
        points: [
          'Each user gets a fixed interval called a Time Slot.',
          'A user takes full control of the channel for its fixed time slot.',
        ],
      },
    ],
  },
  {
    id: 'n4-09',
    badge: 'Slide 14 · Data Link Control',
    title: 'Framing & Bit Synchronization',
    summary: 'Physical layer moves bits as signals with bit synchronization (same bit durations & timing). Data Link layer packs bits into distinguishable frames.',
    keyPoints: [
      'Packing bits into frames lets the receiver distinguish where one message ends and another begins.',
      'When a message is divided into smaller frames, a single-bit error affects ONLY that small frame.',
      'Frames can be either Fixed-Size or Variable-Size.',
    ],
  },
  {
    id: 'n4-10',
    badge: 'Slide 15 · Framing Types',
    title: 'Fixed-Size vs Variable-Size Framing',
    splitCards: [
      {
        title: 'Fixed-Size Framing',
        points: [
          'No need to define frame boundaries; the size itself acts as the delimiter.',
          'Example: ATM (Asynchronous Transfer Mode) wide-area network uses fixed-size frames called cells.',
        ],
      },
      {
        title: 'Variable-Size Framing',
        points: [
          'Needs a way to define the end of one frame and the beginning of the next.',
          'Two historical approaches:',
          '1. Character-oriented (byte-oriented) approach',
          '2. Bit-oriented approach',
        ],
      },
    ],
  },
  {
    id: 'n4-11',
    badge: 'Slides 16–17 · Character-Oriented',
    title: 'Character-Oriented Protocols & Flag Problem',
    summary: 'Data carried are 8-bit characters from a coding system such as ASCII. Header, trailer, and flag are all multiples of 8 bits (1 byte).',
    keyPoints: [
      'Header: carries source and destination addresses and other control information.',
      'Trailer: carries error detection or error correction redundant bits.',
      'Flag (8-bit / 1-byte): added at beginning and end of a frame to signal start/end.',
      'Problem: Modern data sends graphs, audio, and video — the flag pattern can appear inside data, tricking the receiver into ending the frame early!',
    ],
  },
  {
    id: 'net4-stuffing',
    badge: 'Slides 18–19 · Interactive Demo',
    title: 'Byte Stuffing (ESC) vs Bit Stuffing (01111110)',
    summary: 'Toggle between Byte Stuffing and Bit Stuffing, then click Next Step to watch the sender stuff the escape byte or 0 bit!',
  },
  {
    id: 'n4-13',
    badge: 'Slides 18–19 · Exact Rules',
    title: 'Byte Stuffing vs Bit Stuffing Rules',
    splitCards: [
      {
        title: 'Byte (Character) Stuffing',
        points: [
          'Sender inserts a special escape byte (ESC) just before each accidental flag (or ESC) byte in the data.',
          'Receiver removes the ESC byte before passing data to the Network layer.',
        ],
      },
      {
        title: 'Bit-Oriented & Bit Stuffing',
        points: [
          'Frame holds an arbitrary number of bits.',
          'Starts & ends with special flag bit pattern: 01111110.',
          'Whenever sender sees five consecutive 1s in data, it automatically stuffs a 0 bit.',
        ],
      },
    ],
  },
  {
    id: 'n4-14',
    badge: 'Slides 20–21 · DLC',
    title: 'Flow Control & Receiver Buffer',
    summary: 'Data Link Control (DLC) combines Flow Control and Error Control. Flow control tells the sender how much data it can send before waiting for an acknowledgment (ACK).',
    keyPoints: [
      'The flow of data must NOT overwhelm the receiver.',
      'Every receiver has limited processing speed and limited memory.',
      'Receiver uses a block of memory called a buffer to store incoming data until processed.',
      'If the buffer begins to fill up, the receiver tells the sender to send fewer frames or halt temporarily.',
    ],
  },
  {
    id: 'n4-15',
    badge: 'Slide 22 · Error Control',
    title: 'Error Control & ARQ (Automatic Repeat Request)',
    summary: 'Error control includes both error detection and error correction — letting the receiver notify the sender of lost or damaged frames and coordinate retransmission.',
    keyPoints: [
      'In the Data Link layer, error control refers primarily to error detection and retransmission.',
      'Whenever an error is detected in an exchange, specified frames are retransmitted.',
      'This simple process is called ARQ (Automatic Repeat Request).',
    ],
  },
  {
    id: 'net4-errors',
    badge: 'Slides 23–24 · Interactive Visualizer',
    title: 'Single-Bit Error vs Burst Error',
    summary: 'Toggle to inspect how a single-bit error differs from a burst error of length 8!',
  },
  {
    id: 'n4-17',
    badge: 'Slides 25–26 · Error Handling',
    title: 'Detection vs Correction & FEC (Forward Error Correction)',
    splitCards: [
      {
        title: 'Detection vs Correction',
        points: [
          'Correction is MORE difficult than detection.',
          'Detection: only asks "did any error occur?" (simple yes/no).',
          'Correction: must know EXACT number of corrupted bits AND their exact location.',
        ],
      },
      {
        title: '2 Error Correction Methods',
        points: [
          'FEC (Forward Error Correction): receiver tries to guess the message using redundant bits (works when errors are small).',
          'Correction by Retransmission: receiver detects error and asks sender to resend until error-free.',
        ],
      },
    ],
  },
  {
    id: 'n4-18',
    badge: 'Slides 27–28 · Sub-Layers',
    title: 'LLC (Logical Link Control) vs MAC (Media Access Control)',
    summary: 'The Data Link layer divides into two sub-layers. (Note: slide says "logical of data link control" — standard term is Logical Link Control / LLC.)',
    splitCards: [
      {
        title: 'Upper: DLC / LLC',
        points: [
          'Handles Flow Control and Error Control.',
          'Enough by itself when a dedicated link exists between sender and receiver.',
        ],
      },
      {
        title: 'Lower: MAC',
        points: [
          'Media Access Control / Multiple Access Resolution.',
          'Needed when NO dedicated path exists and multiple stations share a channel.',
          'Reduces collisions and avoids crosstalk.',
        ],
      },
    ],
  },
  {
    id: 'net4-mac',
    badge: 'Slide 29 · Interactive Protocol Tree',
    title: 'Multiple Access Protocols (3 Categories)',
    summary: 'Click each category tab to explore Random Access, Controlled Access, and Channelization protocols!',
  },
  {
    id: 'n4-20',
    badge: 'Slides 30–32 · Random Access',
    title: 'ALOHA Random Access Protocol & 5 Rules',
    summary: 'In random access, all stations have equal priority; no station controls or depends on another. Designed for wireless LANs and shared media.',
    keyPoints: [
      '1. Any station can transmit data to a channel at any time.',
      '2. It does NOT require any carrier sensing.',
      '3. Collisions and lost data frames may occur when multiple stations transmit simultaneously.',
      '4. Acknowledgment exists in ALOHA — there is NO collision detection.',
      '5. Requires retransmission after a random amount of time (random backoff).',
    ],
  },
  {
    id: 'n4-21',
    badge: 'Slides 33–35 · CSMA Family',
    title: 'CSMA, CSMA/CD & CSMA/CA (Mistake Fixed)',
    tables: [
      {
        headers: ['Protocol', 'Full Name', 'Key Behavior'],
        rows: [
          ['CSMA', 'Carrier Sense Multiple Access', 'Senses channel (idle/busy) before sending; waits if busy to reduce collisions.'],
          ['CSMA/CD', 'Carrier Sense Multiple Access / Collision Detection', 'Senses, transmits, detects collision; sends jam/stop signal to terminate, waits random time.'],
          ['CSMA/CA', 'Carrier Sense Multiple Access / Collision Avoidance', 'Prevents collisions before sending using IFS, RTS/CTS & ACKs (common on wireless Wi-Fi).'],
        ],
      },
    ],
    callout: {
      tone: 'trap',
      title: 'Slide 35 Typo Fixed',
      content: 'Slide wrote "collision voidance" — correct term is Collision Avoidance (CA). Note: listening for own ACK + colliding signal describes collision detection; standard CSMA/CA actively avoids collisions beforehand via backoff, IFS, and RTS/CTS.',
    },
  },
  {
    id: 'n4-22',
    badge: 'Slides 36–37 · Controlled & Channelization',
    title: 'Controlled Access & Channelization Protocols',
    splitCards: [
      {
        title: 'Controlled Access Protocol',
        points: [
          'Reduces data frame collisions on a shared channel.',
          'A station cannot send unless approved by other stations.',
          '3 methods: Reservation, Polling, Token Passing.',
        ],
      },
      {
        title: 'Channelization Protocols',
        points: [
          'Shares total usable bandwidth across stations by frequency, time, or codes.',
          'All stations can access the channel simultaneously.',
          '3 methods: FDMA, TDMA, CDMA.',
        ],
      },
    ],
  },
  {
    id: 'n4-23',
    badge: 'Slides 38–40 · Channelization',
    title: 'FDMA vs TDMA vs CDMA (Slide 39 Fixed)',
    tables: [
      {
        headers: ['Protocol', 'Full Name', 'How Channel Is Shared & Key Note'],
        rows: [
          ['FDMA', 'Frequency Division Multiple Access', 'Divides bandwidth into equal frequency bands per user to prevent crosstalk & interference.'],
          ['TDMA', 'Time Division Multiple Access', 'Same frequency divided into TIME slots (Slide 39 mistakenly said "frequency slots"). Needs sync bits overhead.'],
          ['CDMA', 'Code Division Multiple Access', 'Full frequency at all times simultaneously; frames separated by a unique code sequence per station.'],
        ],
      },
    ],
  },
  {
    id: 'n4-24',
    badge: 'Slide 41 · LAN Overview',
    title: 'LAN (Local Area Network) Technology',
    summary: 'A data communication network interconnecting terminals or computers within a building or limited geographical area (wired or wireless). (Slide 41 typo: "lanes" → LANs.)',
    keyPoints: [
      'I. Ethernet — most popular LAN technology.',
      'II. Token Ring — IBM ring technology using 3-byte tokens.',
      'III. ATM (Asynchronous Transfer Mode) — fast cell-based technology.',
    ],
  },
  {
    id: 'n4-25',
    badge: 'Slides 42–44 · Ethernet',
    title: 'Ethernet Standards & PoE (Power over Ethernet)',
    summary: 'Works on BOTH Layer 1 (Physical) and Layer 2 (Data Link) of the OSI model. Popular for simplicity, low cost, backward compatibility, and noise resistance.',
    tables: [
      {
        headers: ['Standard', 'Year / Speed', 'Key Medium & Details'],
        rows: [
          ['Ethernet (10Base5)', '1983 · 10 Mbit/s', 'First iteration of Ethernet.'],
          ['Fast Ethernet (100Base-TX)', '1995 · 100 Mbit/s', 'BASE = baseband; T = Twisted Pair, F = Fiber Optic.'],
          ['Gigabit Ethernet (1000BASE-T)', '1999 · 1 Gbps (10⁹ bps)', 'Built for VoIP and multimedia networks.'],
          ['10 Gigabit Ethernet', '10 Gbit/s', 'Uses fiber optic cables.'],
          ['PoE (Power over Ethernet)', 'Power + Data', 'Cat5 (Category 5) or higher; powers IP cameras & VoIP phones without AC cord.'],
        ],
      },
    ],
  },
  {
    id: 'n4-26',
    badge: 'Slide 45 · Token Ring & ATM',
    title: 'Token Ring & ATM (Asynchronous Transfer Mode)',
    splitCards: [
      {
        title: 'Token Ring (IBM)',
        points: [
          'Uses three-byte frames called tokens.',
          'Tokens travel along computers forming a logical ring structure.',
          'Data transfer rates: 4, 16, and 100 Mbps.',
        ],
      },
      {
        title: 'ATM (Asynchronous Transfer Mode)',
        points: [
          'Fast, cell-based communication technique (fixed-size cells).',
          'Transfers various types of signals with NO separate overlay networks.',
          'Connects both close and distant geographical locations.',
        ],
      },
    ],
  },
  {
    id: 'n4-27',
    badge: 'Slides 46–48 · WAN',
    title: 'WAN (Wide Area Network): Synchronous vs Asynchronous',
    summary: 'Connects geographically far areas (branch offices, corporate networks). Operates at the bottom two layers (Physical & Data Link) of the OSI Model.',
    splitCards: [
      {
        title: 'Synchronous Communication',
        points: [
          'Uses clocks (timing) — sender & receiver are synchronized.',
          'Faster and LESS OVERHEAD (slide typo: "overheated").',
          'Sends a block of characters at a time.',
        ],
      },
      {
        title: 'Asynchronous Communication',
        points: [
          'Does NOT use shared clock timing; not synchronized.',
          'Sends ONE character at a time.',
          'Serial interfaces: DTE (Data Terminal Equipment) or DCE (Data Communications Equipment — provides clocking).',
        ],
      },
    ],
  },
  {
    id: 'n4-28',
    badge: 'Slide 49 · WAN Protocols',
    title: 'HDLC, PPP, Frame Relay & ATM (Gap Filled)',
    tables: [
      {
        headers: ['Protocol', 'Full Name', 'Key Features'],
        rows: [
          ['HDLC', 'High-Level Data Link Control', 'Simplest Layer 2 WAN protocol for synchronous leased lines.'],
          ['PPP', 'Point-to-Point Protocol', 'Enhanced version of HDLC: adds Authentication, Multilink, Error Detection, Quality Check.'],
          ['Frame Relay', 'Layer 2 Virtual Circuit', 'Provides virtual-circuit connections; popular before, rarely used today.'],
          ['ATM', 'Asynchronous Transfer Mode', 'Cell-based Layer 2 WAN protocol for high-speed media like SONET / SDH & fiber optics (gap filled!).'],
        ],
      },
    ],
  },
  {
    id: 'n4-29',
    badge: 'Slides 50–51 · Switching',
    title: 'Switching Techniques: Message vs Circuit Switching',
    summary: 'Switching transfers data packets from one device/network to another using switches for one-to-one communication. (Note: Layer 2 switches forward frames; Layer 3 routers route packets.)',
    splitCards: [
      {
        title: 'Message Switching',
        points: [
          'Older technique — now obsolete.',
          'Forwards the ENTIRE data block/message across the network.',
          'Highly inefficient.',
        ],
      },
      {
        title: 'Circuit Switching',
        points: [
          'Dedicated connection established beforehand between source & destination.',
          'Gets complete bandwidth until transfer finishes.',
          'Better than message switching — sends to destination only.',
        ],
      },
    ],
  },
  {
    id: 'n4-30',
    badge: 'Slides 52–53 · Packet Switching',
    title: 'Packet Switching: Datagram vs Virtual-Circuit',
    summary: 'Breaks data into smaller components (data frames or packets) transferred using available network resources. Used in modern computers and the Internet.',
    splitCards: [
      {
        title: 'Datagram Packet Switching',
        points: [
          'Each frame is treated as an individual entity and processed separately.',
          'NO connection established beforehand.',
          'Flexible, but may cause frame loss or late/out-of-order delivery.',
        ],
      },
      {
        title: 'Virtual-Circuit Packet Switching',
        points: [
          'A logical connection (virtual circuit) is made before transmitting data.',
          'Every frame follows the same logical path.',
          'Reliable, with less chance of data loss.',
        ],
      },
    ],
  },
];

interface QDef {
  text: string;
  options?: [string, string, string, string];
  answer: string; // 'A'|'B'|'C'|'D' for MCQ, exact term(s) separated by | for FILL_BLANK
  explanation: string;
  hints: [string, string, string];
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  tags?: string[];
}

const CH4_MCQS: QDef[] = [
  { text: 'Multiplexing is a technique used to:', options: ['Separate one signal into multiple mediums', 'Combine and send multiple data streams over a single medium', 'Convert analog signals into frames', 'Encrypt frames at the receiving end'], answer: 'B', explanation: 'Multiplexing combines multiple data streams and sends them simultaneously over a single shared medium.', hints: ['Think of combining n input streams.', 'Opposite of demultiplexing.', 'Many-to-one over one link.'], difficulty: 'EASY' },
  { text: 'What hardware device performs multiplexing at the sending end?', options: ['DEMUX (Demultiplexer)', 'Repeater', 'Multiplexer (MUX)', 'Switch'], answer: 'C', explanation: 'The hardware used for combining data streams is known as a Multiplexer (MUX).', hints: ['Located at the sending side.', 'Accepts n input lines.', 'Abbreviated MUX.'], difficulty: 'EASY' },
  { text: 'Multiplexing follows which approach?', options: ['One-to-many', 'Many-to-many', 'Many-to-one', 'One-to-one'], answer: 'C', explanation: 'Multiplexing combines n input lines into one output line — many-to-one.', hints: ['Count inputs vs outputs on a MUX.', 'Multiple lines feed one link.', 'Opposite of DEMUX.'], difficulty: 'EASY' },
  { text: 'At the receiving end, a Demultiplexer (DEMUX) follows which approach?', options: ['One-to-many', 'Many-to-one', 'Many-to-many', 'Peer-to-peer'], answer: 'A', explanation: 'DEMUX takes one input composite signal and separates it into n outputs (one-to-many).', hints: ['It separates the combined stream.', 'One link goes in, n lines come out.', 'Opposite of MUX.'], difficulty: 'EASY' },
  { text: 'If 10 signals share a single medium whose total bandwidth is 100 units, how much bandwidth does each signal share equally?', options: ['5 units', '10 units', '20 units', '100 units'], answer: 'B', explanation: '100 units ÷ 10 signals = 10 units shared by each signal.', hints: ['Divide total bandwidth by number of signals.', '100 ÷ 10.', 'Simple equal split from Slide 3.'], difficulty: 'EASY' },
  { text: 'In a multiplexed system, what is the difference between a link and a channel?', options: ['They mean the exact same thing', 'Link is software; channel is hardware', 'Link is the physical path; channel is the portion of a link between a pair of lines', 'Channel is the physical cable; link is the logical division'], answer: 'C', explanation: 'Link refers to the physical path, while channel refers to the portion of a link carrying a transmission between a given pair of lines.', hints: ['One link can contain n of the other.', 'Link = physical.', 'Channel = portion of the link.'], difficulty: 'MEDIUM' },
  { text: 'Which condition allows a link between two devices to be shared via multiplexing?', options: ['Medium bandwidth is less than device needs', 'Medium bandwidth is greater than the bandwidth needs of the devices', 'Devices must use identical IP addresses', 'Only digital signals may be sent'], answer: 'B', explanation: 'Whenever the bandwidth of a medium linking two devices is greater than the bandwidth needs of the devices, the link can be shared.', hints: ['Think about excess capacity.', 'Greater than vs less than.', 'Leftover bandwidth allows sharing.'], difficulty: 'MEDIUM' },
  { text: 'Which two basic multiplexing techniques are designed for analog signals?', options: ['TDM and CDMA', 'FDM and WDM', 'FDM and TDM', 'WDM and TDM'], answer: 'B', explanation: 'FDM (Frequency Division Multiplexing) and WDM (Wavelength Division Multiplexing) are analog techniques; TDM is digital.', hints: ['Exclude the digital one (TDM).', 'Both split frequency/wavelength.', 'Radio/TV and fiber light waves.'], difficulty: 'EASY' },
  { text: 'Which multiplexing technique is designed for digital signals?', options: ['FDM', 'WDM', 'TDM', 'Analog AM'], answer: 'C', explanation: 'TDM (Time Division Multiplexing) is a digital multiplexing technique.', hints: ['Shares time slots.', 'Not frequency or wavelength.', 'Three letters starting with T.'], difficulty: 'EASY' },
  { text: 'In FDM (Frequency Division Multiplexing), the carriers used for modulating input signals are known as:', options: ['Time slots', 'Sub-carriers', 'Tokens', 'Frames'], answer: 'B', explanation: 'In FDM, the carriers used to modulate input signals into separate frequency bands are called sub-carriers.', hints: ['Used during modulation.', 'Combine into a composite signal.', 'Starts with "sub-".'], difficulty: 'MEDIUM' },
  { text: 'FDM is mainly used in which of the following applications?', options: ['Radio broadcasts and TV networks', 'Token Ring LANs', 'MAC address tables', 'IPv6 routing'], answer: 'A', explanation: 'FDM is mainly used in radio broadcasts and TV networks where channels occupy separate frequency bands.', hints: ['Think of tuning to different stations.', 'Broadcast analog media.', 'Radio & TV.'], difficulty: 'EASY' },
  { text: 'How does WDM (Wavelength Division Multiplexing) differ from FDM?', options: ['WDM is digital while FDM is analog', 'WDM transmits optical light signals through fiber optic cable', 'WDM uses time slots instead of frequency', 'WDM only supports one channel'], answer: 'B', explanation: 'WDM is conceptually the same as FDM except it combines optical (light) signals through a fiber optic cable.', hints: ['Uses prisms.', 'Light instead of radio waves.', 'Fiber optic cable.'], difficulty: 'MEDIUM' },
  { text: 'Which statement correctly contrasts FDM and TDM?', options: ['FDM shares time; TDM shares frequency', 'In FDM signals operate at the same time with different frequencies; in TDM they operate at the same frequency with different time slots', 'Both transmit all users at the same frequency and same time', 'TDM is analog; FDM is digital'], answer: 'B', explanation: 'FDM = same time, different frequencies. TDM = same frequency, different time intervals (time slots).', hints: ['Compare what is held constant vs divided.', 'Frequency vs Time.', 'Opposite pairs.'], difficulty: 'MEDIUM' },
  { text: 'In TDM, the fixed time interval allocated to each user to transmit data is called a:', options: ['Guard band', 'Sub-carrier', 'Time slot', 'Frame flag'], answer: 'C', explanation: 'Each user in TDM is allocated a fixed interval called a time slot during which it controls the channel.', hints: ['User controls the channel during it.', 'Contains the word "time".', 'Time ____.'], difficulty: 'EASY' },
  { text: 'What is the role of bit synchronization in the Physical layer?', options: ['To divide packets into IP subnets', 'To ensure sender and receiver use the same bit durations and timing', 'To assign MAC addresses', 'To detect burst errors'], answer: 'B', explanation: 'Physical layer provides bit synchronization so sender and receiver agree on bit durations and timing.', hints: ['Concerned with individual bits.', 'Timing & duration.', 'Happens below Data Link layer.'], difficulty: 'MEDIUM' },
  { text: 'Why does the Data Link layer pack bits into frames?', options: ['So each frame is distinguishable and a single-bit error affects only that small frame', 'To remove the need for headers', 'To increase collision probability', 'To bypass the physical layer'], answer: 'A', explanation: 'Packing bits into frames separates messages cleanly and limits a single-bit error to only that small frame.', hints: ['Distinguishable units.', 'Limits blast radius of errors.', 'Smaller frames = smaller retransmission.'], difficulty: 'MEDIUM' },
  { text: 'In fixed-size framing, what serves as the delimiter between frames?', options: ['An ESC byte', 'The 01111110 bit flag', 'The fixed size itself', 'A 3-byte token'], answer: 'C', explanation: 'In fixed-size framing there is no need to define boundaries; the size itself acts as the delimiter.', hints: ['No special start/end flag needed.', 'Every frame has identical length.', 'Size = delimiter.'], difficulty: 'MEDIUM' },
  { text: 'Which wide-area network is given as an example of fixed-size framing using cells?', options: ['Ethernet', 'ATM (Asynchronous Transfer Mode)', 'ALOHA', 'Token Ring'], answer: 'B', explanation: 'ATM uses fixed-size frames called cells.', hints: ['Cell-based network.', 'Three-letter acronym starting with A.', 'Not variable-size.'], difficulty: 'MEDIUM' },
  { text: 'In a character-oriented protocol, data carried are:', options: ['8-bit characters such as ASCII', 'Arbitrary non-byte bit streams', 'Optical wavelengths', '53-byte analog pulses'], answer: 'A', explanation: 'Character-oriented protocols carry 8-bit characters from coding systems such as ASCII; headers/trailers/flags are also multiples of 8 bits.', hints: ['Byte-oriented.', 'Standard text coding system.', '8 bits = 1 byte.'], difficulty: 'EASY' },
  { text: 'What does the trailer in a character-oriented frame normally carry?', options: ['Source and destination IP addresses', 'Error detection or error correction redundant bits', 'DNS server records', 'Clock frequency'], answer: 'B', explanation: 'The header carries addresses/control info, while the trailer carries redundant bits for error detection or correction.', hints: ['Located at the end of the frame (before closing flag).', 'Used for checking corruption.', 'Redundant bits.'], difficulty: 'MEDIUM' },
  { text: 'In character-oriented framing, why was byte stuffing introduced?', options: ['To compress video streams', 'Because non-text data (graphs, audio, video) can accidentally contain the flag pattern inside the payload', 'To replace the header address', 'To convert ASCII to analog'], answer: 'B', explanation: 'When sending graphs, audio, or video, the flag pattern can appear inside data and fool the receiver into thinking the frame ended.', hints: ['Think about accidental flag bytes.', 'Modern media vs plain text.', 'Prevents premature frame end.'], difficulty: 'MEDIUM' },
  { text: 'During byte (character) stuffing, what does the sender insert before an accidental flag byte inside data?', options: ['A 0 bit', 'A special escape byte (ESC)', 'A jam signal', 'A time slot'], answer: 'B', explanation: 'The sender inserts a special escape byte (ESC) just before each accidental flag byte; the receiver removes it before giving data to the Network layer.', hints: ['Three-letter control byte.', 'Removed by the receiving DLL.', 'Escape byte.'], difficulty: 'EASY' },
  { text: 'In byte stuffing, when does the receiver remove the escape byte (ESC)?', options: ['After routing to the Application layer', 'Before the data are given to the Network layer', 'Before entering the Physical layer', 'Never — it stays permanently'], answer: 'B', explanation: 'The receiving Data Link layer strips the ESC byte before passing the clean data upward to the Network layer.', hints: ['Occurs at the receiving end.', 'Just above Data Link layer in OSI.', 'Layer 3.'], difficulty: 'MEDIUM' },
  { text: 'What is the special flag bit pattern that marks the beginning and end of each frame in bit-oriented protocols?', options: ['10101010', '01111110', '11111111', '00000000'], answer: 'B', explanation: 'Bit-oriented frames begin and end with the 8-bit flag pattern 01111110 (zero, six ones, zero).', hints: ['Starts and ends with 0.', 'Has six consecutive 1s in the middle.', '0 + 111111 + 0.'], difficulty: 'EASY' },
  { text: 'In bit stuffing, whenever the sender encounters five consecutive 1s in the data, what does it automatically stuff?', options: ['Another 1 bit', 'A 0 bit', 'An ESC byte', 'Two 0 bits'], answer: 'B', explanation: 'Stuffing a 0 bit after five consecutive 1s ensures the data payload can never mimic the 01111110 flag.', hints: ['Prevents six consecutive 1s.', 'Single binary digit.', 'Opposite of 1.'], difficulty: 'EASY' },
  { text: 'Which two responsibilities are collectively known as Data Link Control (DLC)?', options: ['Routing and addressing', 'Flow control and error control', 'Multiplexing and modulation', 'Encryption and decryption'], answer: 'B', explanation: 'The two most important responsibilities of the Data Link layer — flow control and error control — are collectively called Data Link Control.', hints: ['Prevents overwhelming receiver & fixes corruption.', 'Control #1 + Control #2.', 'Upper sub-layer of DLL.'], difficulty: 'EASY' },
  { text: 'What is the primary purpose of Flow Control?', options: ['To tell the sender how much data it can send before waiting for an acknowledgment so it does not overwhelm the receiver', 'To detect corrupted bits in transit', 'To elect a designated router', 'To divide frequency bands'], answer: 'A', explanation: 'Flow control coordinates how much data a sender may transmit before receiving an ACK, preventing receiver buffer overflow.', hints: ['Protects limited receiver speed & memory.', 'Uses a buffer.', 'Coordinates sender vs receiver pace.'], difficulty: 'EASY' },
  { text: 'The block of memory reserved at the receiving device to store incoming data until processed is called a:', options: ['Register', 'Buffer', 'Carrier', 'Gateway'], answer: 'B', explanation: 'Each receiving device reserves a block of memory called a buffer; when it begins to fill up, flow control halts the sender.', hints: ['Temporary holding memory.', 'Starts with B.', 'Triggers sender halt when nearly full.'], difficulty: 'EASY' },
  { text: 'In the Data Link layer, the simple process of retransmitting specified frames whenever an error is detected is called:', options: ['FEC (Forward Error Correction)', 'ARQ (Automatic Repeat Request)', 'WDM (Wavelength Division Multiplexing)', 'PoE (Power over Ethernet)'], answer: 'B', explanation: 'ARQ (Automatic Repeat Request) handles error control by retransmitting frames whenever an error is detected.', hints: ['Repeat request.', 'Not guessing via redundant bits.', 'Three-letter acronym starting with A.'], difficulty: 'EASY' },
  { text: 'A single-bit error means:', options: ['Exactly 1 bit of a data unit changed from 1 to 0 or 0 to 1', 'Two or more bits changed in a frame', 'The entire frame was dropped', 'An ACK was lost'], answer: 'A', explanation: 'In a single-bit error, only 1 bit of a given data unit flips from 1 to 0 or 0 to 1.', hints: ['Contrast with burst error.', 'Only one bit flips.', '1→0 or 0→1.'], difficulty: 'EASY' },
  { text: 'A burst error means:', options: ['Only the last bit flipped', '2 or more bits in the data unit have changed from 1 to 0 or 0 to 1', 'No bits were corrupted', 'Only ASCII text is affected'], answer: 'B', explanation: 'A burst error corrupts 2 or more bits in a data unit; its length spans from the first corrupted bit to the last.', hints: ['More than one bit.', '2 or more bits.', 'Measured from first bad bit to last bad bit.'], difficulty: 'EASY' },
  { text: 'Why is error correction more difficult than error detection?', options: ['Detection needs the exact bit locations while correction only answers yes/no', 'Correction requires knowing both the exact number of corrupted bits AND their location in the message', 'Detection requires retransmission', 'Correction only works on optical fiber'], answer: 'B', explanation: 'Error detection simply answers yes or no; error correction must know exactly how many bits are corrupted and where they are located.', hints: ['Simple yes/no vs exact count + location.', 'Where did the error happen?', 'Harder to fix than spot.'], difficulty: 'MEDIUM' },
  { text: 'In Forward Error Correction (FEC), how does the receiver handle errors?', options: ['It asks the sender to resend every frame', 'It tries to guess/reconstruct the message using redundant bits', 'It drops the entire connection', 'It inserts an ESC byte'], answer: 'B', explanation: 'FEC attempts to recover the message using redundant bits, which is feasible when the number of errors is small.', hints: ['No retransmission needed.', 'Uses redundant bits.', 'Best when error count is small.'], difficulty: 'MEDIUM' },
  { text: 'Which sub-layer of the Data Link layer handles reducing collisions on a shared channel?', options: ['LLC (Logical Link Control)', 'MAC (Media Access Control)', 'Physical layer', 'Transport layer'], answer: 'B', explanation: 'The lower sub-layer — MAC (Media Access Control) — handles multiple access resolution and reduces collisions.', hints: ['Lower sub-layer.', 'Manages access to the shared medium.', 'Three-letter acronym M__.'], difficulty: 'EASY' },
  { text: 'Which of the following is NOT a Random Access protocol?', options: ['ALOHA', 'CSMA', 'CSMA/CD', 'TDMA'], answer: 'D', explanation: 'TDMA is a Channelization protocol, whereas ALOHA, CSMA, CSMA/CD, and CSMA/CA are Random Access protocols.', hints: ['Group from Slide 29.', 'Time slots belong to Channelization.', 'Four letters ending in MA.'], difficulty: 'EASY' },
  { text: 'Which of the following belongs to Controlled Access protocols?', options: ['FDMA, TDMA, CDMA', 'Reservation, Polling, Token Passing', 'ALOHA, CSMA, CSMA/CD', 'HDLC, PPP, ATM'], answer: 'B', explanation: 'Controlled access protocols are Reservation, Polling, and Token Passing.', hints: ['Stations approve who transmits.', 'One uses a 3-byte token.', 'Starts with Reservation.'], difficulty: 'EASY' },
  { text: 'Which statement is TRUE about the ALOHA protocol?', options: ['It senses the carrier before transmitting', 'It uses collision detection jam signals', 'Any station can transmit at any time without carrier sensing, using ACKs and random backoff on loss', 'It requires centralized polling'], answer: 'C', explanation: 'ALOHA transmits at any time with no carrier sensing and no collision detection; acknowledgments trigger retransmission after a random time.', hints: ['No listening before sending.', 'Uses random retransmission wait.', 'Has ACK, no collision detection.'], difficulty: 'MEDIUM' },
  { text: 'What does CSMA (Carrier Sense Multiple Access) do before transmitting a frame?', options: ['Sends a jam signal', 'Senses the traffic on the channel to check if it is idle or busy', 'Reserves a frequency band', 'Passes a token'], answer: 'B', explanation: 'CSMA senses the channel first: if idle, transmit; if busy, wait until idle — reducing collision chances.', hints: ['"Carrier Sense" = listen first.', 'Checks idle vs busy.', 'Reduces collisions.'], difficulty: 'EASY' },
  { text: 'In CSMA/CD, what does a station transmit immediately when a collision is detected?', options: ['An ACK frame', 'A jam / stop signal to terminate data transmission', 'A route advertisement', 'A token frame'], answer: 'B', explanation: 'When CSMA/CD detects a collision, it sends a jam/stop signal on the shared channel, stops transmitting, and waits a random time.', hints: ['Alerts all stations to stop.', 'Notifies collision occurred.', 'Jam/stop ____.'], difficulty: 'EASY' },
  { text: 'What does CSMA/CA correctly stand for?', options: ['Carrier Sense Multiple Access / Collision Acknowledgement', 'Carrier Sense Multiple Access / Collision Avoidance', 'Channel Sense Multiple Access / Control Access', 'Carrier Signal Multiple Access / Collision Allocation'], answer: 'B', explanation: 'CSMA/CA stands for Carrier Sense Multiple Access / Collision Avoidance (Slide 35 had a typo "voidance"). It avoids collisions before transmitting on wireless links.', hints: ['Not detection — prevention!', 'Starts with A.', 'Wireless Wi-Fi standard.'], difficulty: 'EASY' },
  { text: 'Which channelization protocol allows ALL stations to transmit simultaneously on the FULL frequency using a unique code sequence?', options: ['FDMA', 'TDMA', 'CDMA', 'ALOHA'], answer: 'C', explanation: 'CDMA (Code Division Multiple Access) separates simultaneous full-frequency transmissions using a unique code sequence per station.', hints: ['No frequency or time-slot division.', 'Uses unique codes.', 'C stands for Code.'], difficulty: 'EASY' },
  { text: 'What is the main overhead associated with TDMA (Time Division Multiple Access)?', options: ['Modulating optical prisms', 'Synchronization bits needed to specify each station’s time slot', 'Sending jam signals', 'Storing BGP tables'], answer: 'B', explanation: 'TDMA requires synchronization overhead — adding synchronization bits so every station knows its exact time slot. (Slide 39 fixed: TDMA divides into TIME slots, not frequency slots.)', hints: ['Stations must stay aligned in time.', 'Extra bits per slot.', 'Synchronization overhead.'], difficulty: 'MEDIUM' },
  { text: 'Ethernet operates on which layer(s) of the OSI model?', options: ['Layer 3 only', 'Layer 1 (Physical) and Layer 2 (Data Link)', 'Layer 2 and Layer 4', 'Layer 7 (Application)'], answer: 'B', explanation: 'Ethernet operates on both Layer 1 (Physical) and Layer 2 (Data Link) of the OSI model.', hints: ['Cabling + MAC framing.', 'Bottom two layers.', 'Layers 1 & 2.'], difficulty: 'EASY' },
  { text: 'In 100Base-TX Fast Ethernet (introduced in 1995), what do "100" and "BASE" stand for?', options: ['100 meters and Base station', '100 Mbit/s speed and Baseband signalling', '100 nodes and Basic access', '100 GHz and Balanced error'], answer: 'B', explanation: '100 = 100 Mbit/s transmission speed; BASE = baseband signalling; T/F = Twisted Pair / Fiber Optic cable.', hints: ['Speed + signalling type.', 'Megabits per second.', 'Baseband.'], difficulty: 'MEDIUM' },
  { text: 'Which Ethernet standard transmits electric power AND data over the same Cat5 (or higher) cable?', options: ['10Base5', '10 Gigabit Ethernet', 'PoE (Power over Ethernet)', 'Token Ring'], answer: 'C', explanation: 'PoE (Power over Ethernet) carries both electric power and data over Cat5+ cables for IP cameras and VoIP phones without external AC cords.', hints: ['No AC adapter needed.', 'Powers IP cameras & VoIP phones.', 'Three letters P_E.'], difficulty: 'EASY' },
  { text: 'Token Ring, developed by IBM, uses how many bytes for each token frame and supports which speeds?', options: ['1-byte tokens; 1 & 10 Mbps', '3-byte tokens; 4, 16, and 100 Mbps', '8-byte tokens; 10 & 1000 Mbps', '53-byte cells; 10 Gbps'], answer: 'B', explanation: 'IBM’s Token Ring uses 3-byte frames called tokens traveling in a logical ring at 4, 16, and 100 Mbps.', hints: ['Small fixed token size.', 'Three bytes.', '4, 16, 100 Mbps.'], difficulty: 'MEDIUM' },
  { text: 'Which serial WAN interface device provides clocking and converts user data into the service provider’s format?', options: ['DTE (Data Terminal Equipment)', 'DCE (Data Communications Equipment)', 'NIC (Network Interface Card)', 'HUB'], answer: 'B', explanation: 'DCE (Data Communications Equipment) provides clocking and converts user data into the service provider’s format.', hints: ['Not the customer terminal.', 'C stands for Communications.', 'Provides clocking signal.'], difficulty: 'MEDIUM' },
  { text: 'Which Layer 2 WAN encapsulation protocol is an enhanced version of HDLC that adds Authentication, Multilink support, Error Detection, and Quality Check?', options: ['Frame Relay', 'PPP (Point-to-Point Protocol)', 'ALOHA', 'CSMA/CD'], answer: 'B', explanation: 'PPP (Point-to-Point Protocol) is based on HDLC and adds Authentication, Multilink, Error Detection, and Quality Check.', hints: ['Three Ps.', 'Direct enhancement of HDLC.', 'Adds Authentication.'], difficulty: 'EASY' },
  { text: 'Which switching technique establishes a dedicated path beforehand and keeps complete bandwidth until data transfer finishes?', options: ['Message Switching', 'Circuit Switching', 'Datagram Packet Switching', 'ALOHA Switching'], answer: 'B', explanation: 'Circuit switching establishes a connection beforehand between source and destination and reserves complete bandwidth until finished.', hints: ['Think of a traditional phone call.', 'Connection established beforehand.', 'Not message or packet.'], difficulty: 'EASY' },
  { text: 'Which packet-switching method treats each frame individually with NO prior connection, offering flexibility but risking loss or late delivery?', options: ['Circuit Switching', 'Virtual-Circuit Packet Switching', 'Datagram Packet Switching', 'Message Switching'], answer: 'C', explanation: 'Datagram packet switching processes each frame independently without establishing a connection beforehand, which may cause frame loss or late delivery.', hints: ['Connectionless packet switching.', 'Contrast with Virtual-Circuit.', 'Starts with D.'], difficulty: 'MEDIUM' },
];

const CH4_BLANKS: QDef[] = [
  { text: 'The hardware used to combine multiple data streams onto one link is called a __________.', answer: 'Multiplexer|MUX|Multiplexer (MUX)', explanation: 'Multiplexing is performed by a Multiplexer (MUX) following a many-to-one approach.', hints: ['Located at the sending side.', 'Short form: MUX.', 'Combines n lines into 1.'] },
  { text: 'Multiplexing follows the __________ approach, whereas demultiplexing follows the one-to-many approach.', answer: 'many-to-one|many to one', explanation: 'A MUX takes n input lines and outputs 1 combined stream (many-to-one).', hints: ['n inputs, 1 output.', 'Reverse of one-to-many.', 'Three words with hyphens.'] },
  { text: 'A __________ refers to the physical path, while a channel refers to the portion of it carrying one transmission.', answer: 'link|Link', explanation: 'Link is the physical path; one link can contain many (n) channels.', hints: ['Starts with L.', 'Physical connection path.', 'Holds n channels.'] },
  { text: 'In FDM, the carriers used to modulate signals into frequency bands are known as __________.', answer: 'sub-carriers|subcarriers', explanation: 'Modulation shifts input signals onto separate sub-carriers to form a composite signal.', hints: ['Carriers below the main composite band.', 'Hyphenated word starting with sub.', 'sub-____.'] },
  { text: '__________ is an analog multiplexing technique that transmits optical light signals through fiber optic cable.', answer: 'WDM|Wavelength Division Multiplexing|Wavelength-Division Multiplexing', explanation: 'WDM combines different wavelengths of light into a single optical fiber.', hints: ['Same idea as FDM, using light.', 'Three-letter acronym starting with W.', 'Uses fiber optic cable.'] },
  { text: 'In TDM, each user is allocated a fixed time interval called a __________.', answer: 'time slot|Time slot', explanation: 'TDM divides channel time into time slots so users share the same frequency at different times.', hints: ['Two words.', 'User controls channel during this interval.', 'time ____.'] },
  { text: 'ATM wide-area networks use fixed-size frames called __________.', answer: 'cells|Cells', explanation: 'Fixed-size framing uses size itself as the delimiter; ATM frames are called cells.', hints: ['Five letters.', 'Also used in biology!', 'Cell-based networking.'] },
  { text: 'In byte stuffing, the sender inserts a special escape byte (__________) before each accidental flag byte.', answer: 'ESC|esc', explanation: 'ESC distinguishes accidental flag bytes inside payload from real frame boundary flags.', hints: ['Three uppercase letters.', 'Short for escape.', 'Removed at receiver.'] },
  { text: 'In bit-oriented protocols, each frame starts and ends with the special bit pattern __________.', answer: '01111110', explanation: 'The 8-bit flag byte 01111110 marks frame boundaries.', hints: ['8 bits long.', 'Begins and ends with 0.', 'Six 1s in the middle.'] },
  { text: 'In bit stuffing, whenever the sender encounters five consecutive 1s, it automatically stuffs a __________ bit.', answer: '0|zero', explanation: 'Stuffing a 0 prevents payload data from mimicking the 01111110 boundary flag.', hints: ['Single binary digit.', 'Breaks up six 1s.', 'Opposite of 1.'] },
  { text: 'Each receiving device reserves a block of memory called a __________ to store incoming data until processed.', answer: 'buffer|Buffer', explanation: 'When the buffer fills up, flow control tells the sender to pause.', hints: ['Temporary memory area.', 'Starts with B.', 'Prevents overflow.'] },
  { text: 'Error control based on error detection and retransmission is called __________.', answer: 'ARQ|Automatic Repeat Request', explanation: 'Whenever an error is detected, ARQ retransmits the damaged or lost frames.', hints: ['Three-letter acronym.', 'Starts with A.', 'Automatic Repeat Request.'] },
  { text: 'In a __________ error, 2 or more bits in the data unit have changed.', answer: 'burst|Burst', explanation: 'Single-bit affects 1 bit; burst error affects 2 or more bits.', hints: ['Opposite of single-bit.', 'Starts with B.', 'Measured from first bad bit to last.'] },
  { text: 'In __________, the receiver tries to guess the message using redundant bits rather than asking for retransmission.', answer: 'FEC|Forward Error Correction|Forward error correction', explanation: 'Forward Error Correction works when the number of errors is small.', hints: ['Three-letter acronym starting with F.', 'Uses redundant bits.', 'Forward ____ ____.'] },
  { text: 'The lower sub-layer of the Data Link layer that reduces collisions is called __________.', answer: 'MAC|Media Access Control', explanation: 'MAC (Media Access Control) handles shared-channel access resolution.', hints: ['Upper is LLC; lower is ____.', 'Three letters.', 'Media Access Control.'] },
  { text: 'CSMA/CD sends a __________ signal on the shared channel when a collision is detected.', answer: 'jam|stop|jam/stop', explanation: 'A jam/stop signal terminates transmission so all stations back off randomly.', hints: ['Short word meaning stop/block.', 'Also put on toast!', 'jam / stop.'] },
  { text: 'CSMA/CA stands for Carrier Sense Multiple Access / Collision __________.', answer: 'Avoidance|avoidance', explanation: 'Correction of Slide 35 typo: CA = Collision Avoidance (prevents collisions before transmitting).', hints: ['Not Detection.', 'Starts with A.', 'Opposite of causing a collision.'] },
  { text: 'In __________, all stations transmit simultaneously with full frequency and are separated by a unique code sequence.', answer: 'CDMA|Code Division Multiple Access', explanation: 'CDMA does not split bandwidth by frequency bands or time slots.', hints: ['Three-letter acronym? No, four!', 'Starts with C.', 'Unique code per station.'] },
  { text: 'Gigabit Ethernet (1000BASE-T) was introduced in __________ to carry 1 billion bits per second.', answer: '1999', explanation: '10Base5 = 1983, Fast Ethernet = 1995, Gigabit Ethernet = 1999.', hints: ['Last year of the 1990s.', 'Four years after Fast Ethernet (1995).', '199_.'] },
  { text: 'In __________ communication, sender and receiver share a clock and transmit a block of characters at a time.', answer: 'Synchronous|synchronous', explanation: 'Synchronous transmission uses clock timing, is faster, and has less overhead than asynchronous.', hints: ['Opposite of asynchronous.', 'Uses timing clock.', 'Starts with S.'] },
];

async function seedQuestions(userId: string, courseId: string, chapterId: string, tag: string, mcqs: QDef[], blanks: QDef[]) {
  await prisma.question.deleteMany({ where: { chapterId, tags: { has: tag } } });
  const labels = ['A', 'B', 'C', 'D'];
  for (const q of mcqs) {
    await prisma.question.create({
      data: {
        userId,
        courseId,
        chapterId,
        questionText: q.text,
        questionType: QuestionType.MCQ,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch4'],
        options: {
          create: (q.options || []).map((text, i) => ({
            label: labels[i],
            text,
            isCorrect: labels[i] === q.answer,
            orderIndex: i,
          })),
        },
        hints: {
          create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })),
        },
      },
    });
  }
  for (const q of blanks) {
    await prisma.question.create({
      data: {
        userId,
        courseId,
        chapterId,
        questionText: q.text,
        questionType: QuestionType.FILL_BLANK,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch4'],
        hints: {
          create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })),
        },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH4_MCQS.length !== 50 || CH4_BLANKS.length !== 20) {
    throw new Error(`Expected 50 MCQs & 20 Blanks, got ${CH4_MCQS.length} & ${CH4_BLANKS.length}`);
  }
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 4: Physical and Data Link Layer Concepts';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Multiplexing, Framing, Flow & Error Control, Multiple Access, LAN/WAN, Switching (all 54 slides + fixes).',
        orderIndex: 4,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 4 · Physical and Data Link Layer Concepts',
      subtitle: `${NET_CH4_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 35,
      sectionsJson: NET_CH4_SLIDES as never,
    },
    update: {
      title: 'Chapter 4 · Physical and Data Link Layer Concepts',
      subtitle: `${NET_CH4_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 35,
      sectionsJson: NET_CH4_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH4_SLIDES.length} slides`);

  await seedQuestions(user.id, net.id, ch.id, 'net-ch4', CH4_MCQS, CH4_BLANKS);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
