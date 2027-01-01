import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';

const prisma = new PrismaClient();

interface RealQ {
  text: string;
  type: 'MCQ' | 'TRUE_FALSE' | 'FILL_BLANK' | 'SHORT_ANSWER' | 'MATCHING';
  options?: string[];
  answer: string;
  marks?: number;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  section: string;
  explanation: string;
  hints: [string, string, string];
  whatIf?: Record<string, string>;
  matchingPairs?: Array<{ left: string; right: string }>;
}

interface RealPaper {
  slug: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  order: number;
  sourceImages: string[];
  questions: RealQ[];
}

const PAPERS: RealPaper[] = [
  /* ==================== PAPER 1: MID EXAM SEng2072 (m2.jpg, m1.jpg) ==================== */
  {
    slug: 'mid-seng2072',
    title: 'Mid Exam — Fundamental of Networking (SEng2072, 20%)',
    shortLabel: 'Mid · SEng2072',
    subtitle: 'Debre Birhan University · 10 True/False + 10 MCQ (filtered from m2.jpg & m1.jpg)',
    order: 1,
    sourceImages: ['m2.jpg', 'm1.jpg'],
    questions: [
      {
        text: 'Without protocol two devices might be connected but not communicated.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'A protocol is the shared set of rules (syntax, semantics, timing). Without it, physically connected devices cannot understand each other.',
        hints: ['Think of the French vs Japanese analogy from Ch 1.', 'Physical wire ≠ communication.', 'True.'],
        whatIf: { False: 'False would be correct if the statement claimed two connected devices can ALWAYS communicate without agreeing on any rules or format.' },
      },
      {
        text: 'Bounded transmission media are the cables that are tangible or have physical existence and are limited by the physical geography.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Bounded (guided) media are physical cables like twisted-pair, coaxial, and fiber-optic cable.',
        hints: ['Bounded = guided.', 'Tangible cables.', 'True.'],
        whatIf: { False: 'False would be correct if the question described unbounded (unguided/wireless) media such as radio waves or microwaves.' },
      },
      {
        text: 'Synchronous serial transmission occurs when each character, which consists of eight bits (or a byte), begins with a start bit and a stop bit.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Start and stop bits framing each individual byte describe ASYNCHRONOUS serial transmission. Synchronous sends unbroken multi-byte frames with no start/stop bits.',
        hints: ['Which mode adds 0 start & 1 stop bit?', 'Async vs Sync.', 'False.'],
        whatIf: { True: 'True would be correct if the sentence started with "Asynchronous serial transmission" instead of "Synchronous serial transmission".' },
      },
      {
        text: 'Each machine is connected to the other with equal privileges and duties for data processing in the client-server architecture.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Equal privileges and duties describe PEER-TO-PEER (P2P) networks. In client-server, servers provide centralized services and clients request them.',
        hints: ['Equal roles = peers.', 'Not client-server.', 'False.'],
        whatIf: { True: 'True would be correct if the statement said "peer-to-peer (P2P) architecture" instead of "client-server architecture".' },
      },
      {
        text: 'Switch is used when several networks are connected together.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'A ROUTER connects different networks together. A switch connects devices inside the SAME network (LAN).',
        hints: ['Same LAN = switch.', 'Multiple networks = router.', 'False.'],
        whatIf: { True: 'True would be correct if "Switch" were replaced with "Router", OR if the sentence said "several devices on the same LAN are connected together".' },
      },
      {
        text: 'Data is transmitted from one node to the other through the communication media in a form of binary digits (0 & 1).',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Digital data moves across nodes as binary digits (0s and 1s), encoded into electrical/optical/EM signals on the medium.',
        hints: ['Bits = 0 and 1.', 'Smallest unit of data.', 'True.'],
        whatIf: { False: 'False would be correct if the statement claimed data is stored/transmitted purely as decimal digits (0–9) inside digital networks.' },
      },
      {
        text: 'In a mesh topology, whether a message is addressed or not, it will reach all of the network’s stations.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'A mesh topology uses dedicated point-to-point links directly between pairs of devices, so traffic does NOT broadcast to every station (that happens on a bus or hub-based star).',
        hints: ['Direct dedicated links.', 'No broadcast to all.', 'False.'],
        whatIf: { True: 'True would be correct if the statement referred to a linear Bus topology or a Hub-based Star topology that broadcasts frames to every attached station.' },
      },
      {
        text: 'Hub contains the updated table that decides where the data is transmitted or not.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'A SWITCH (or bridge) maintains a MAC address table to forward intelligently. A hub simply broadcasts incoming bits out all other ports.',
        hints: ['Dumb repeater vs intelligent switch.', 'Hub has NO MAC table.', 'False.'],
        whatIf: { True: 'True would be correct if "Hub" were replaced with "Switch" (or "Bridge"), which learns and updates a MAC address table.' },
      },
      {
        text: 'While using switch as a central device, more than one computer can send data at the same time.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Unlike a shared hub, a switch provides dedicated collision domains per port so multiple pairs of PCs can communicate simultaneously.',
        hints: ['Switch isolates ports.', 'Simultaneous transfers.', 'True.'],
        whatIf: { False: 'False would be correct if the central device were a passive/active Hub, where only one device transmits cleanly at a time to avoid collisions.' },
      },
      {
        text: 'Straight through cabling are used to connect the same devices.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'CROSSOVER cables connect like/same devices (PC↔PC, Switch↔Switch, Router↔Router). Straight-through connects UNLIKE devices (PC↔Switch, Switch↔Router).',
        hints: ['Same = crossover.', 'Different = straight-through.', 'False.'],
        whatIf: { True: 'True would be correct if "Straight through" were changed to "Crossover", OR if "same devices" were changed to "different (unlike) devices".' },
      },
      {
        text: 'Which one of the following statements is correct?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'A LAN network is set up within a single person, often within a 10 meter radius.',
          'LAN networks are privately owned networks, to exchange information.',
          'LAN has a higher range than MAN.',
          'Internet is one of the biggest LAN in the world.',
        ],
        explanation: 'A LAN is privately owned and covers a single office, building, or campus (a few km).',
        hints: ['10m around one person is PAN.', 'Internet is a WAN.', 'B.'],
        whatIf: {
          A: 'A would be correct if the question asked about a PAN (Personal Area Network) rather than a LAN.',
          C: 'C would be correct if the statement said "MAN has a higher range than LAN" (city vs building).',
          D: 'D would be correct if it said "The Internet is the biggest WAN (internetwork) in the world".',
        },
      },
      {
        text: 'Which one of the following is true about extranet?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'MEDIUM',
        options: [
          'It establishes connections between computers all over the world',
          'It establishes connections outside of organizations.',
          'It establishes connections within the organization',
          'It belongs to the organization for internal network accessibility',
        ],
        explanation: 'An extranet extends a private intranet securely to external partners/customers outside the organization.',
        hints: ['Extra = outside.', 'Intra = inside.', 'B.'],
        whatIf: {
          A: 'A would be correct if the question asked about the public Internet.',
          C: 'C would be correct if the question asked about an Intranet (internal organization only).',
          D: 'D would be correct if the question asked about an Intranet.',
        },
      },
      {
        text: 'Which one of the following is the issue of jitter?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'Late data delivery is meaningless.',
          'Different packet arrival times.',
          'Data must be delivered by the system to the intended recipient.',
          'The system must provide correct data.',
        ],
        explanation: 'Jitter is variation/difference in packet arrival times, which hurts real-time audio and video.',
        hints: ['Time variability.', 'Not timeliness/accuracy/delivery.', 'B.'],
        whatIf: {
          A: 'A would be correct if the question asked about "Timeliness" (data arriving late is useless for real-time apps).',
          C: 'C would be correct if the question asked about "Delivery" (reaching the intended recipient).',
          D: 'D would be correct if the question asked about "Accuracy" (unaltered correct data).',
        },
      },
      {
        text: 'Which one of the following uses packet switching technique to transmit data from one network to another?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'MEDIUM',
        options: ['Switch and router', 'Router and repeater', 'Gateway and router', 'Gateway and switch'],
        explanation: 'Gateways and routers operate across network boundaries using packet switching. (Note: Repeaters are physical-layer; switches are intra-LAN frame forwarding.)',
        hints: ['Cross-network forwarding devices.', 'Skip repeater & plain L2 switch.', 'C (Gateway and router).'],
        whatIf: {
          A: 'A would be correct if the question asked about connecting hosts on a LAN to a remote network (Layer 2 switch + Layer 3 router).',
          B: 'B would be correct only if extending cable distance inside a LAN while routing externally.',
          D: 'D would be correct if focusing on connecting a LAN segment (switch) to a dissimilar protocol/external network (gateway).',
        },
      },
      {
        text: 'Which one of the following is false about transmission impairment type and its specification?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'Attenuation: strength of signal decreases with increasing distance',
          'Distortion: changes in the form or shape of the signal',
          'Noise: interference of another source of signals',
          'Distortion: mixing of the original signal with unwanted signal',
        ],
        explanation: 'Mixing an original signal with an unwanted external signal describes NOISE, not distortion. Distortion is a shape/phase change across frequency components.',
        hints: ['Unwanted extra signal = Noise.', 'Find the mismatched label.', 'D.'],
        whatIf: {
          A: 'A would be false if it claimed attenuation increases signal strength over distance.',
          B: 'B would be false if it claimed distortion leaves the signal shape unchanged.',
          C: 'C would be false if it claimed noise is caused only by phase delays of frequencies.',
        },
      },
      {
        text: 'Which one of the following statements is correct?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'The combination of two or more same topologies can create hybrid topology',
          'The data transmission rate of a signal is slower when the medium’s bandwidth is bigger.',
          'Compared to unshielded twisted pair cables, shielded twisted pair cables can reduce electromagnetic interference.',
          'Bits are available in the form of light pulses in a copper cable network, but electrical signals are available in a fiber network.',
        ],
        explanation: 'STP adds metal shielding around twisted pairs to block EMI and crosstalk better than UTP.',
        hints: ['Shielded = EMI protection.', 'D swaps copper & fiber.', 'C.'],
        whatIf: {
          A: 'A would be correct if it said "two or more DIFFERENT topologies" (not the same topology).',
          B: 'B would be correct if it said "FASTER when the medium’s bandwidth is bigger".',
          D: 'D would be correct if "copper" and "fiber" were swapped (light = fiber, electrical = copper).',
        },
      },
      {
        text: 'Which of the following network topologies does not result in a network failure if a cable fails?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Ring Topology', 'Bus Topology', 'Tree Topology', 'Star Topology'],
        explanation: 'In a Star topology, a single PC cable break affects only that one computer; the rest of the network keeps operating normally.',
        hints: ['Single host cable isolated.', 'Bus backbone/Ring loop break everything.', 'D (Star Topology).'],
        whatIf: {
          A: 'A would be correct only for a dual-ring (FDDI) with self-healing backup ring — not a single-ring topology.',
          B: 'B would be correct if specifying only a drop cable (not the main backbone cable, whose break shuts down the whole bus).',
          C: 'C would be correct if specifying only a leaf cable rather than the main trunk/backbone bus cable.',
        },
      },
      {
        text: 'How many cables out of the following are necessary to connect five PCs in a completely formed mesh topology?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['12', '8', '5', '10'],
        explanation: 'Formula: n(n − 1) / 2 = 5 × 4 / 2 = 10 cables.',
        hints: ['Formula n(n−1)/2.', 'n = 5.', '5×4/2 = 10.'],
        whatIf: {
          A: '12 would be wrong for full mesh (closest is 4 PCs = 6 or 6 PCs = 15 cables).',
          B: '8 would be correct for a Star topology with 8 edge PCs or a Ring with 8 nodes.',
          C: '5 would be correct for a Ring topology (n links) or Star topology with 5 spokes (excluding hub-to-uplink).',
        },
      },
      {
        text: 'Which one of the following statements is incorrect?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'MEDIUM',
        options: [
          'In Terrestrial Microwave, the waves sent by the sending antenna are narrowly focused.',
          'In radio waves, the antennas mounted on the towers are in direct sight of each other.',
          'In radio waves, the signals are propagated in all directions.',
          'Infrared communication is unreliable outside the building because the sun rays will interfere with the infrared waves.',
        ],
        explanation: 'Radio waves are omnidirectional and do NOT require line-of-sight alignment. Direct line-of-sight alignment is required for MICROWAVE (and IR), not radio waves.',
        hints: ['B contradicts C!', 'Omnidirectional vs line-of-sight.', 'B.'],
        whatIf: {
          A: 'A would be incorrect if it said terrestrial microwave waves are omnidirectional.',
          C: 'C would be incorrect if it said radio waves travel only in a narrow focused beam.',
          D: 'D would be incorrect if it claimed sunlight cannot interfere with outdoor infrared.',
        },
      },
      {
        text: 'Which one of the following modes of transmission can be used when communication in both directions is required all the time?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Simplex', 'Half duplex', 'Full duplex', 'One way communication'],
        explanation: 'Full-duplex allows simultaneous transmission and reception in both directions at all times.',
        hints: ['Both directions simultaneously.', 'Telephone network.', 'C (Full duplex).'],
        whatIf: {
          A: 'Simplex would be correct if communication were required in only ONE direction (e.g., keyboard to PC).',
          B: 'Half duplex would be correct if both directions were needed, but only ONE at a time (e.g., walkie-talkies).',
          D: 'One way communication is another description of Simplex, not simultaneous two-way communication.',
        },
      },
    ],
  },

  /* ==================== PAPER 2: EXAM PAPER A (1.jpg, 2.jpg, 3.jpg) ==================== */
  {
    slug: 'exam-paper-a',
    title: 'Exam Paper A — OSI, Switching, Error Control & Subnetting',
    shortLabel: 'Paper A · Subnet/CRC',
    subtitle: '10 True/False + 14 MCQ + 6 Numerical/Short Answer (filtered from 1.jpg, 2.jpg, 3.jpg)',
    order: 2,
    sourceImages: ['1.jpg', '2.jpg', '3.jpg'],
    questions: [
      {
        text: 'UDP doesn’t create a virtual circuit, nor does it contact the destination before delivering information to it.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'UDP is connectionless — no 3-way handshake or virtual circuit is established before sending datagrams.',
        hints: ['Connectionless protocol.', 'No handshake.', 'True.'],
        whatIf: { False: 'False would be correct if the statement described TCP (which performs a 3-way handshake to create a virtual connection first).' },
      },
      {
        text: 'Private IP addresses are not valid over the internet.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'RFC 1918 private ranges (10.x, 172.16–31.x, 192.168.x) are not routable on the public Internet without NAT.',
        hints: ['Needs NAT to reach Internet.', 'Non-routable globally.', 'True.'],
        whatIf: { False: 'False would be correct if the statement referred to Public IP addresses (which are globally unique and routable over the Internet).' },
      },
      {
        text: 'In stop and wait flow control mechanism both sender and receiver agree on the number of data-frames after which the acknowledgement should be sent.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'MEDIUM',
        explanation: 'Stop-and-wait sends exactly ONE frame and waits for an ACK. Agreeing on multiple frames (window size) before an ACK describes SLIDING WINDOW flow control.',
        hints: ['Stop-and-wait = 1 frame at a time.', 'Multiple frames = sliding window.', 'False.'],
        whatIf: { True: 'True would be correct if "stop and wait" were replaced with "sliding window" flow control.' },
      },
      {
        text: 'In the network layer, routers are primarily used for routing purposes.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Routers operate at Layer 3 (Network) to select optimal paths and forward packets across different networks.',
        hints: ['Layer 3 device.', 'Routing.', 'True.'],
        whatIf: { False: 'False would be correct if the question named a Layer 2 switch or Layer 1 hub instead of routers.' },
      },
      {
        text: 'When the number of subnetting is increased and also the number of host will be increased.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Subnets and hosts share the same finite host-bit pool. Borrowing more bits for subnets DECREASES the usable hosts per subnet.',
        hints: ['Fixed 32 bits in IPv4.', 'More subnets = fewer hosts per subnet.', 'False.'],
        whatIf: { True: 'True would be correct if it said "the number of hosts per subnet will DECREASE" (or if you switched to a larger network block/supernet).' },
      },
      {
        text: 'While the error is detected using checksum, if the sum at the receiver’s side is zero, the received data is accepted.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'MEDIUM',
        explanation: 'In 1’s-complement checksum, the receiver accepts data when the COMPLEMENT of the sum is 0 (meaning the sum itself is all 1s, not 0).',
        hints: ['Complement = 0, not sum = 0.', 'Sum should be all 1s.', 'False.'],
        whatIf: { True: 'True would be correct if the statement said "if the COMPLEMENT of the sum at the receiver’s side is zero" (or "if the sum is all 1s").' },
      },
      {
        text: 'The data-link layer facilitates the transmission of data within the same network only.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Data Link handles local node-to-node (hop-to-hop) delivery inside the same network segment using MAC addresses.',
        hints: ['Node-to-node delivery.', 'Same LAN segment.', 'True.'],
        whatIf: { False: 'False would be correct if the statement referred to the Network layer (which routes across different networks).' },
      },
      {
        text: 'In Physical layer, the trailer is used for error checking.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'The DATA LINK layer (Layer 2) adds a trailer (e.g., CRC/FCS) for error checking — the Physical layer handles raw bits only.',
        hints: ['Trailers belong to frames.', 'Frames = Layer 2.', 'False.'],
        whatIf: { True: 'True would be correct if "Physical layer" were changed to "Data Link layer".' },
      },
      {
        text: 'In Class C networks, the first octet’s first two bits are always on, but the third bit is never allowed to be off.',
        type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Class C begins with binary 110 (range 192–223): first two bits are 1 (on), and the third bit MUST be 0 (off)!',
        hints: ['Class C = 110.', '3rd bit is 0.', 'False.'],
        whatIf: { True: 'True would be correct if it described Class D multicast (1110, where the first three bits are always on) OR changed "never allowed to be off" to "always off (0)".' },
      },
      {
        text: 'The OSI model demonstrates how to facilitate system communication without modifying the underlying hardware and software’s logic.',
        type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY',
        explanation: 'Layered OSI design allows open interoperability between different systems without changing their internal hardware/software logic.',
        hints: ['Core purpose of OSI.', 'Interoperability.', 'True.'],
        whatIf: { False: 'False would be correct if the statement claimed every vendor must rewrite its internal hardware logic to follow OSI.' },
      },
      {
        text: 'Which one of the following is responsible for process to process delivery?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Physical layer', 'Transport layer', 'Network layer', 'Data link layer'],
        explanation: 'Transport layer uses port (service-point) numbers to deliver messages to the exact running process.',
        hints: ['Uses port numbers.', 'Layer 4.', 'B.'],
        whatIf: {
          A: 'Physical layer would be correct for bit transmission over a physical medium.',
          C: 'Network layer would be correct for host-to-host (source-to-destination) delivery of packets.',
          D: 'Data link layer would be correct for node-to-node (hop-to-hop) delivery of frames.',
        },
      },
      {
        text: 'Which one of the following requires destination address and sequencing information to transfer data?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'MEDIUM',
        options: ['Message switching', 'Multiplexing', 'Packet switching', 'Circuit switching'],
        explanation: 'Packet switching splits data into packets, each carrying a destination address and sequence number for reassembly.',
        hints: ['Splits into pieces with seq#.', 'Used by the Internet.', 'C (Packet switching).'],
        whatIf: {
          A: 'Message switching sends the whole message as one unit (store-and-forward) without splitting/sequencing pieces.',
          B: 'Multiplexing combines multiple streams onto one physical link rather than addressing/sequencing packets.',
          D: 'Circuit switching establishes a dedicated physical/virtual path beforehand so packets don’t carry independent sequence info.',
        },
      },
      {
        text: 'Which one of the following is the correct PDU order during Data Decapsulation?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'Data → Segment → Packet → Frame → Bit',
          'Bit → Frame → Segment → Packet → Data',
          'Data → Frame → Packet → Segment → Bit',
          'Bit → Frame → Packet → Segment → Data',
        ],
        explanation: 'At the receiver (bottom up): Physical (Bit) → Data Link (Frame) → Network (Packet) → Transport (Segment) → App (Data).',
        hints: ['Receiver moves UP from Layer 1 to Layer 7.', 'Start with Bit, end with Data.', 'D.'],
        whatIf: {
          A: 'A would be correct if the question asked for ENCAPSULATION (sender moving down from L7 to L1).',
          B: 'B swaps Packet (L3) and Segment (L4) — wrong order!',
          C: 'C has scrambled middle layers and goes top-down instead of bottom-up.',
        },
      },
      {
        text: 'Assume that Computers A, B, C, and D are all located in the same office. By constructing a frame and combining the MAC addresses of both computers, computer B communicates with computer D. Which OSI layer is computer B currently operating in?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Network layer', 'Presentation layer', 'Transport layer', 'Data link layer'],
        explanation: 'Frames + MAC addresses inside the same office (LAN) operate at Layer 2 (Data Link layer).',
        hints: ['Keywords: frame & MAC address.', 'Same office LAN.', 'D (Data link layer).'],
        whatIf: {
          A: 'Network layer would be correct if it constructed a PACKET using IP addresses to reach another network.',
          B: 'Presentation layer would be correct if it encrypted, compressed, or translated data formats.',
          C: 'Transport layer would be correct if it created SEGMENTS using port numbers for a specific app.',
        },
      },
      {
        text: 'Which one of the following is false about cyclic redundancy check (CRC)?',
        type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'A remainder indicates that a data unit is reliable',
          'The divisor is generated by the system',
          'It works based on binary (polynomial) division',
          'Data unit is accepted if there is no remainder',
        ],
        explanation: 'A NON-ZERO remainder means the frame is CORRUPTED (rejected)! No remainder (0) indicates reliability.',
        hints: ['Remainder ≠ 0 means error.', 'Opposite of D.', 'A.'],
        whatIf: {
          B: 'B would be false if it claimed the divisor changes randomly without sender/receiver agreement.',
          C: 'C would be false if it claimed CRC uses decimal addition instead of modulo-2 binary division.',
          D: 'D would be false if it claimed the data unit is rejected when the remainder is zero.',
        },
      },
      {
        text: 'Which one of the following statements is incorrect?',
        type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'While physical addresses are constant from source to destination, logical addresses differ from hop to hop.',
          'On the Internet, no two publicly addressed and accessible hosts may have the same IP address.',
          'The sender computer changes application-specific addresses to the appropriate port and logical addresses.',
          'While logical addresses are constant from source to destination, physical addresses differ from hop to hop.',
        ],
        explanation: 'A reverses the truth! D is correct: LOGICAL (IP) addresses stay constant end-to-end; PHYSICAL (MAC) addresses change hop-to-hop.',
        hints: ['A and D directly contradict each other.', 'IP stays constant; MAC changes each hop.', 'A.'],
        whatIf: {
          B: 'B would be incorrect if talking about PRIVATE (RFC 1918) IPs inside separate LANs, which are reused everywhere.',
          C: 'C would be incorrect if it claimed DNS never resolves domain/app names to IP addresses.',
          D: 'D is the TRUE version of statement A (it would be incorrect only if NAT rewrote the IP).',
        },
      },
      {
        text: 'Which one of the following statements is incorrect?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'Circuit switching is connection oriented.',
          'Neither message switching nor circuit switching divide the actual data into different pieces.',
          'One of the examples of circuit switching is communication over the internet.',
          'Packet switching can be either connection oriented or connectionless.',
        ],
        explanation: 'Communication over the Internet uses PACKET switching (not circuit switching — classic PSTN telephones use circuit switching).',
        hints: ['Internet = Packet switching.', 'Telephone = Circuit switching.', 'C.'],
        whatIf: {
          A: 'A would be incorrect if it said circuit switching is connectionless.',
          B: 'B would be incorrect if it claimed packet switching also never divides data into pieces.',
          D: 'D would be incorrect if it claimed packet switching is strictly connectionless only (VC packet switching is connection-oriented).',
        },
      },
      {
        text: 'Which one of the following is false about multiplexing?',
        type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY',
        options: [
          'It can be applied to both analog signals and digital signals',
          'It follows the one-to-many approach.',
          'Streams of information are sent over a communication link simultaneously',
          'It follows the many-to-one approach.',
        ],
        explanation: 'Multiplexing (MUX) follows MANY-to-ONE (n lines → 1 link). ONE-to-MANY describes DEMUX (demultiplexing).',
        hints: ['B contradicts D.', 'MUX = n→1; DEMUX = 1→n.', 'B.'],
        whatIf: {
          A: 'A would be false if it claimed multiplexing works only on digital signals (FDM/WDM are analog, TDM is digital).',
          C: 'C would be false if it claimed only one signal can ever share a multiplexed link.',
          D: 'D would be false if the question asked about DEMULTIPLEXING (DEMUX) instead of multiplexing.',
        },
      },
      {
        text: 'Which one of the following addresses identifies a process on a host?',
        type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Port address', 'Application specific address', 'Physical address', 'Logical address'],
        explanation: 'A Port address (e.g., 80, 21, 25) identifies a specific running process/service on a host.',
        hints: ['Transport layer address.', 'Number 0–65535.', 'A (Port address).'],
        whatIf: {
          B: 'Application-specific address would be correct for human-friendly addresses like an email address (user@domain) or URL.',
          C: 'Physical (MAC) address would be correct for identifying a NIC locally on the same LAN.',
          D: 'Logical (IP) address would be correct for identifying a host across different networks.',
        },
      },
      {
        text: 'Which one of the following is a way for correcting the error in a data communication process?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'MEDIUM',
        options: [
          'Calculating the parity checks at the sender side',
          'Rejecting the message after detecting errors',
          'Identifying the exact place of the error after detecting the errors.',
          'Adding redundant bit at the end of message bits',
        ],
        explanation: 'Error CORRECTION (e.g., Hamming code) requires locating the exact corrupted bit position so it can be flipped back.',
        hints: ['Correction vs detection.', 'Hamming finds exact bit position.', 'C.'],
        whatIf: {
          A: 'A describes preparing error DETECTION data (not correcting an error).',
          B: 'B describes error detection + discard (ARQ triggers retransmission rather than inline correction).',
          D: 'D describes adding redundancy for detection (like parity/CRC bits).',
        },
      },
      {
        text: 'Most of the time Mr. X and Mr. Y exchange email. When Mr. X connects to the internet and opens his email account he gets one unread message sent by Mr. Y. Which protocol allows Mr. X’s host computer to extract and retrieve email from a remote mail server?',
        type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['SNMP', 'FTP', 'POP', 'SMTP'],
        explanation: 'POP (Post Office Protocol) retrieves email from a remote mail server. SMTP is used to SEND/relay mail.',
        hints: ['Retrieve = POP / IMAP.', 'Send = SMTP.', 'C (POP).'],
        whatIf: {
          A: 'SNMP would be correct if Mr. X were monitoring or managing network devices.',
          B: 'FTP would be correct if Mr. X were uploading or downloading files from an FTP server.',
          D: 'SMTP would be correct if the question asked how Mr. Y SENT the email to the mail server.',
        },
      },
      {
        text: 'Which one of the following statements is correct? (Exam wording note — see explanation)',
        type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'HARD',
        options: [
          'At the receiver’s side, network layer reassembles the data packets into segments for the upper layer',
          'At the receiver’s side, data link layer receives data from the network layer and performs encryption.',
          'At the receiver’s side, data link layer converts the data frame into packets for the transport layer.',
          'At the sender side, the transport layer breaks the data segments received from the upper layer into smaller units.',
        ],
        explanation: 'Exam-key note: A was marked on the exam paper as the intended answer (decapsulating packets up toward Transport). In strict textbook OSI: Transport reassembles segments into messages, Presentation encrypts, and Data Link passes packets up to Network (not Transport).',
        hints: ['Compare all 4 against OSI layer pairs.', 'B (encryption), C (L2→L4), D (upper sends data not segments) are all false.', 'A (intended exam key).'],
        whatIf: {
          B: 'B would be correct if it named the PRESENTATION layer receiving data during encryption/decryption.',
          C: 'C would be correct if it said "for the NETWORK layer" instead of "transport layer".',
          D: 'D would be correct if it said "breaks the DATA received from the upper layer into smaller SEGMENTS".',
        },
      },
      {
        text: 'Which one of the following will be the divisor for 1000111100 101010 which includes the generator polynomial of X⁵ + X² + 1?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['011010', '100001', '110011', '100101'],
        explanation: 'Write coefficients for X⁵ X⁴ X³ X² X¹ X⁰: 1·X⁵ + 0·X⁴ + 0·X³ + 1·X² + 0·X¹ + 1·X⁰ = 100101.',
        hints: ['Check every power from 5 down to 0.', 'X⁵, X² and X⁰ are 1.', '100101 (D).'],
        whatIf: {
          A: '011010 would match X⁴ + X³ + X¹ (no X⁵ or constant 1).',
          B: '100001 would match the polynomial X⁵ + 1.',
          C: '110011 would match X⁵ + X⁴ + X¹ + 1.',
        },
      },
      {
        text: 'Which one of the following helps you to know which portion of the octet identifies the network and which portion of the octet identifies the host in classless IP addressing?',
        type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY',
        options: ['Class', 'Subnet', 'Block size', 'CIDR'],
        explanation: 'CIDR (Classless Inter-Domain Routing) slash notation (e.g., /26) explicitly defines how many bits belong to the network vs host portion.',
        hints: ['Classless = CIDR.', 'Slash notation /n.', 'D (CIDR).'],
        whatIf: {
          A: 'Class would be correct for CLASSFUL IP addressing (A/B/C fixed boundaries).',
          B: 'Subnet refers to a divided sub-network rather than the classless prefix notation itself.',
          C: 'Block size refers to the total number of addresses (2^(32−n)) inside a subnet.',
        },
      },
      {
        text: 'Discuss encapsulation and De-capsulation processes in detail. (4 pts)',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'MEDIUM', marks: 4,
        answer: 'Encapsulation (sender, top-down): each OSI layer wraps upper-layer data with its own header (and L2 trailer): Data → Segment (L4, port) → Packet (L3, IP) → Frame (L2, MAC + FCS) → Bits (L1). Decapsulation (receiver, bottom-up): each peer layer removes and processes its header/trailer in reverse order: Bits → Frame → Packet → Segment → Data.',
        explanation: 'Layer N−1 treats the whole incoming unit from Layer N as one integral payload. Routers decapsulate only up to L3 (Network); end hosts go all the way to L7.',
        hints: ['Sender goes top-down adding headers.', 'Receiver goes bottom-up removing headers.', 'Include Data → Segment → Packet → Frame → Bit.'],
      },
      {
        text: 'Discuss IPv4 and IPv6. (3 pts)',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'EASY', marks: 3,
        answer: 'IPv4: 32-bit address (~4.3 billion), written in dotted decimal (4 octets 0–255, e.g., 192.168.1.1), uses broadcast, supports NAT to conserve addresses. IPv6: 128-bit address (~3.4×10³⁸), written in colon-separated hexadecimal (8 groups of 4 hex digits), built-in IPsec support, eliminates need for NAT, no broadcast (uses multicast/anycast).',
        explanation: 'Compare bit length, notation, address space size, and NAT/security features for full exam marks.',
        hints: ['32-bit vs 128-bit.', 'Decimal vs Hexadecimal.', 'NAT vs huge address space.'],
      },
      {
        text: 'Assume the data delivered to the receiver is 10100110 11010110 10100010. Check the error using checksum and decide whether the received data is accepted or rejected. (2 pts)',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 2,
        answer: 'REJECTED. Step 1: Add the three 8-bit words with end-around carry: 10100110 (166) + 11010110 (214) + 10100010 (162) = 542. Folding 8-bit wraparound: 542 = 2×256 + 30 → 30 + 2 = 32 = 00100000. Step 2: 1’s complement = 11011111 ≠ 00000000. Since the result is NOT all zeros, there is an error → REJECTED.',
        explanation: 'Verified by exact binary arithmetic: folded 8-bit sum = 00100000, complement = 11011111 ≠ 0 → REJECT.',
        hints: ['Add the three 8-bit binary words.', 'Fold carry bits back into the bottom 8 bits.', 'Take 1’s complement — accept only if 00000000.'],
      },
      {
        text: 'Check and correct errors in the transmitted data unit 110011011110 using Hamming code with odd parity. (2 pts)',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 2,
        answer: 'Using standard right-to-left bit numbering (pos 1 = LSB = 0 ... pos 12 = MSB = 1):\n• P1(1,3,5,7,9,11) = [0,1,1,1,0,1] → 4 ones (even → err = 1)\n• P2(2,3,6,7,10,11) = [1,1,0,1,0,1] → 4 ones (even → err = 1)\n• P4(4,5,6,7,12) = [1,1,0,1,1] → 4 ones (even → err = 1)\n• P8(8,9,10,11,12) = [1,0,0,1,1] → 3 ones (odd → err = 0)\nSyndrome = (P8 P4 P2 P1)₂ = 0111₂ = position 7 (from the right). Flip bit 7 from 1 → 0.\nCorrected 12-bit codeword: 110010011110 (all parity groups now have 3 ones — odd ✓).',
        explanation: 'Odd parity means every parity group must contain an ODD count of 1s. Bits P1, P2, and P4 fail (even count), giving syndrome 0111₂ = 7.',
        hints: ['Parity bits sit at powers of 2: 1, 2, 4, 8.', 'Odd parity: even count of 1s sets error bit = 1.', 'Combine P8 P4 P2 P1 into the error position.'],
      },
      {
        text: 'Computing College is granted 192.168.9.0/24 and needs 6 separate office subnets. Find: (A) new subnet mask, (B) usable host IDs per subnet, (C) first & last usable host of 2nd subnet, (D) network & broadcast ID of 4th subnet.',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 4,
        answer: 'Borrow 3 bits (2³ = 8 ≥ 6 subnets) → /27 (block size 32).\nA) New subnet mask: 255.255.255.224 (/27)\nB) Usable host IDs: 2⁵ − 2 = 30 per subnet\nC) 2nd subnet (192.168.9.32/27): first = 192.168.9.33, last = 192.168.9.62\nD) 4th subnet (192.168.9.96/27): Network ID = 192.168.9.96, Broadcast ID = 192.168.9.127',
        explanation: 'Subnets step by 32: .0, .32, .64, .96, .128, .160, .192, .224.',
        hints: ['2^s ≥ 6 → s = 3 borrowed bits → /27.', 'Block size = 256 − 224 = 32.', '2nd subnet starts at .32; 4th starts at .96.'],
      },
      {
        text: 'VLSM: Admin has 192.168.1.0/24 for 4 departments: IT (44), CS (24), IS (12), SE (2). Find network address, broadcast, subnet mask for each, and usable host IPs for the last (SE) subnet.',
        type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 4,
        answer: 'Sort largest → smallest:\n• IT (44 → /26, mask 255.255.255.192): Net 192.168.1.0 | Bcast 192.168.1.63\n• CS (24 → /27, mask 255.255.255.224): Net 192.168.1.64 | Bcast 192.168.1.95\n• IS (12 → /28, mask 255.255.255.240): Net 192.168.1.96 | Bcast 192.168.1.111\n• SE (2 → /30, mask 255.255.255.252): Net 192.168.1.112 | Bcast 192.168.1.115\nUsable hosts for last (SE) subnet: 192.168.1.113 and 192.168.1.114.',
        explanation: 'Always allocate the LARGEST host requirement first in VLSM to avoid overlapping blocks.',
        hints: ['Order: IT (44), CS (24), IS (12), SE (2).', 'Find smallest 2^h − 2 ≥ needed.', 'SE needs /30 (2 usable hosts).'],
      },
    ],
  },

  /* ==================== PAPER 3: FINAL EXAM PAPER B — DBU (f1–f5.jpg) ==================== */
  {
    slug: 'final-paper-b',
    title: 'Final Exam — Paper B (Debre Birhan University, 5 pages)',
    shortLabel: 'Final B · DBU',
    subtitle: '10 T/F + 25 MCQ + 10-pair Matching + 5 Short Answer / CLI (filtered from f1.jpg–f5.jpg)',
    order: 3,
    sourceImages: ['f1.jpg', 'f2.jpg', 'f3.jpg', 'f4.jpg', 'f5.jpg'],
    questions: [
      { text: 'Whenever you ping another computer and get "Destination-unreachable message", that indicates packet is discarded.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'ICMP Destination Unreachable informs the sender that the router/host could not deliver the packet and discarded it.', hints: ['ICMP error message.', 'Undeliverable packet.', 'True.'], whatIf: { False: 'False would be correct if ping returned "Reply from..." (meaning delivery succeeded).' } },
      { text: 'The Physical layer deals with framing of data packets.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Framing is a Layer 2 (DATA LINK layer) function; Physical transmits raw bits.', hints: ['Frames = Layer 2.', 'Not Physical.', 'False.'], whatIf: { True: 'True would be correct if "Physical layer" were replaced with "Data Link layer".' } },
      { text: 'All IP addresses are made up of numbers or letters, but all addresses are used for the same purpose.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'IPv4 uses numbers only, and IP addresses serve distinct purposes (private, public, loopback 127.x, multicast Class D, experimental Class E, network/broadcast).', hints: ['Loopback, multicast, private, public.', 'Not all same purpose.', 'False.'], whatIf: { True: 'True would be correct only if the statement said IP addresses are used for logical host identification rather than "all for the same purpose".' } },
      { text: 'The Physical layer defines the electrical and mechanical specifications of the interface and transmission medium.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Textbook definition of OSI Physical Layer (Layer 1).', hints: ['Layer 1 definition.', 'Voltage, pins, medium.', 'True.'], whatIf: { False: 'False would be correct if it described logical routing or encryption.' } },
      { text: 'For Class C networks, the first 2 bits of the first octet are always turned on, but the third bit can never be off.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Class C prefix is 110 — the 3rd bit is ALWAYS 0 (off)!', hints: ['110 = Class C.', '3rd bit is 0.', 'False.'], whatIf: { True: 'True would be correct for Class D (1110) or if it said "the third bit must always be off (0)".' } },
      { text: 'The Data Link layer is responsible for routing packets between different networks.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Routing between different networks is the NETWORK layer’s (Layer 3) job.', hints: ['Routing = Layer 3.', 'Data Link = same LAN.', 'False.'], whatIf: { True: 'True would be correct if "Data Link layer" were replaced with "Network layer".' } },
      { text: 'The Transport layer is responsible for end-to-end communication between devices.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Transport layer provides end-to-end (process-to-process) delivery.', hints: ['Layer 4 core role.', 'End-to-end.', 'True.'], whatIf: { False: 'False would be correct if it described single-hop node-to-node communication (Data Link).' } },
      { text: 'Flow control and error correction are functions of the Transport layer.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'TCP at the Transport layer provides end-to-end flow control and error control (retransmission).', hints: ['TCP features.', 'End-to-end reliability.', 'True.'], whatIf: { False: 'False would be correct if specifying UDP only or the Physical layer.' } },
      { text: 'A user cannot access a website but can ping the server’s IP address — that could be a DHCP issue.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'If ping by IP works, you already have an IP (so DHCP worked!). Failing to load a domain name points to DNS (or HTTP/web server).', hints: ['Name → IP translation failed.', 'Not DHCP.', 'False.'], whatIf: { True: 'True would be correct if "DHCP issue" were replaced with "DNS issue" (or if the PC had an APIPA 169.254.x.x address and could NOT ping).' } },
      { text: 'UDP is commonly used for real-time applications like video streaming and online gaming.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'UDP’s low overhead and lack of handshake/retransmission delay make it ideal for real-time apps.', hints: ['Speed > guaranteed delivery.', 'Streaming & gaming.', 'True.'], whatIf: { False: 'False would be correct if the question named email (SMTP), file transfer (FTP), or reliable banking web traffic (TCP).' } },

      { text: 'Suppose you use Debre Birhan University network through your mobile phone — at which hierarchical layer do you connect your mobile phone?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Access Layer', 'Core Layer', 'Distribution Layer', 'Data center Layer'], explanation: 'End devices (PCs, phones, printers, wireless APs) connect at the Access Layer.', hints: ['Closest to end users.', 'Includes APs.', 'A.'], whatIf: { B: 'Core Layer would be correct for high-speed backbone links between distribution switches.', C: 'Distribution Layer would be correct for aggregating access switches and inter-VLAN routing.', D: 'Data center Layer would be correct for hosting centralized university servers.' } },
      { text: 'Which one of the following layers is responsible for the delivery of the entire message?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Physical layer', 'Application layer', 'Transport layer', 'Data link layer'], explanation: 'Transport layer ensures the entire message arrives completely and in order.', hints: ['Layer 4.', 'Segments & sequence numbers.', 'C.'], whatIf: { A: 'Physical delivers raw bits.', B: 'Application gives user interfaces/services.', D: 'Data link delivers individual frames hop-to-hop.' } },
      { text: 'Whenever you configure a network device (Cisco IOS), in which mode can you enter the command "enable"?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Privilege mode', 'Global mode', 'Interface mode', 'User mode'], explanation: 'From User EXEC mode (Router>), you type "enable" to enter Privileged EXEC mode (Router#).', hints: ['Prompt: Router>.', 'Escalates to Router#.', 'D (User mode).'], whatIf: { A: 'Privilege mode (Router#) is where you type "configure terminal" to enter Global mode.', B: 'Global mode (Router(config)#) is where you type "interface fa0/0" or "router rip".', C: 'Interface mode (Router(config-if)#) is where you type "ip address" and "no shutdown".' } },
      { text: 'Which one of the following classes can connect the maximum number of hosts?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Class C', 'Class B', 'Class A', 'Class D'], explanation: 'Class A has 24 host bits → 2²⁴ − 2 = 16,777,214 usable hosts per network.', hints: ['Most host bits = 24.', '1.0.0.0–126.x.x.x.', 'C (Class A).'], whatIf: { A: 'Class C holds the FEWEST unicast hosts per network (254).', B: 'Class B holds 65,534 hosts (middle range).', D: 'Class D is reserved for Multicast groups (no host count).' } },
      { text: 'To create a connection between two computers each must get the MAC address of the other. Which protocol helps get the MAC address?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['IP', 'ARP', 'RARP', 'DHCP'], explanation: 'ARP (Address Resolution Protocol) maps a known IP address to its MAC address.', hints: ['IP → MAC.', 'Broadcast request, unicast reply.', 'B (ARP).'], whatIf: { A: 'IP provides logical addressing and routing.', C: 'RARP works in reverse — mapping a known MAC address to an IP address.', D: 'DHCP dynamically leases IP addresses, masks, and gateways.' } },
      { text: 'Which one of the following IP addresses is a loopback address used for testing and diagnostics?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['127.0.0.1', '126.0.0.1', '192.168.0.0', '10.0.0.0'], explanation: 'The entire 127.0.0.0/8 block is reserved for loopback testing; 127.0.0.1 is the standard localhost address.', hints: ['Starts with 127.', 'Ping localhost.', 'A (127.0.0.1).'], whatIf: { B: '126.0.0.1 is the last usable network range in Class A.', C: '192.168.0.0 is a private Class C network address.', D: '10.0.0.0 is a private Class A network address.' } },
      { text: 'Which layer includes a sequence number used by a receiver computer to reassemble a received message?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Application layer', 'Transport layer', 'Network layer', 'Session layer'], explanation: 'Transport layer (TCP) numbers bytes/segments with sequence numbers for ordered reassembly.', hints: ['Reassembly of segments.', 'Layer 4.', 'B.'], whatIf: { A: 'Application layer provides user services (HTTP/SMTP/DNS).', C: 'Network layer routes independent packets.', D: 'Session layer adds dialog checkpoints.' } },
      { text: 'Assume there are 30 computers in your lab and you send a message from your PC to 20 other computers. What type of packet addressing are you implementing?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Unicast', 'Multicast', 'Broadcast', 'B and C'], explanation: 'One-to-some (20 out of 30 — a subset group) is MULTICAST.', hints: ['1-to-1 = unicast.', '1-to-all = broadcast.', '1-to-group = multicast (B).'], whatIf: { A: 'Unicast would be correct if sending to exactly 1 other computer.', C: 'Broadcast would be correct if sending to ALL 29 other computers in the lab.' } },
      { text: 'Which one of the following protocols is used to update members of a multicast router?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['RIP', 'ICMP', 'RARP', 'IGMP'], explanation: 'IGMP (Internet Group Management Protocol) manages multicast group memberships.', hints: ['G = Group.', 'Multicast.', 'D (IGMP).'], whatIf: { A: 'RIP is a distance-vector routing protocol (max 15 hops).', B: 'ICMP handles diagnostics (ping) and error reporting.', C: 'RARP maps MAC → IP.' } },
      { text: 'What is the primary purpose of the TCP protocol?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['To ensure reliable, ordered, and error-checked delivery of data', 'To provide connectionless communication', 'To assign IP addresses dynamically', 'To route packets between networks'], explanation: 'TCP is connection-oriented, reliable, ordered, and error-checked.', hints: ['Reliable & ordered.', 'Opposite of UDP.', 'A.'], whatIf: { B: 'B describes UDP.', C: 'C describes DHCP.', D: 'D describes IP / routing protocols.' } },
      { text: 'Which of the following is NOT a function of the Network Layer?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Packet forwarding', 'Routing', 'Error detection and correction', 'Logical addressing'], explanation: 'Network layer handles logical addressing, routing, and forwarding. Error detection/correction is handled by Data Link (L2) and Transport (L4).', hints: ['L3 does NOT fix corrupted bits.', 'Check C.', 'C.'], whatIf: { A: 'Packet forwarding is a core Network layer function.', B: 'Routing is a core Network layer function.', D: 'Logical (IP) addressing is a core Network layer function.' } },
      { text: 'Which layer of the OSI model is responsible for error detection and correction?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['Data Link Layer', 'Physical Layer', 'Transport Layer', 'Network Layer'], explanation: 'Both Data Link (FCS/CRC/ARQ per hop) and Transport (TCP checksum/retransmission end-to-end) perform error control — Data Link is the classic primary answer for frame-level detection & correction.', hints: ['Adds trailer for CRC/FCS.', 'Layer 2.', 'A (Data Link Layer).'], whatIf: { B: 'Physical transmits raw bits with zero error checking.', C: 'Transport (TCP) ALSO does error recovery end-to-end (note: this question has some overlap between A and C!).', D: 'Network routes packets without reliable delivery guarantees.' } },
      { text: 'What is the purpose of a subnet mask?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY', options: ['To identify the network portion of an IP address', 'To identify the host portion of an IP address', 'To determine the default gateway', 'Both a and b'], explanation: 'The 1-bits mark the network portion and 0-bits mark the host portion.', hints: ['1s = network, 0s = host.', 'Does BOTH A and B.', 'D.'], whatIf: { C: 'C would be correct if the question asked about the Default Gateway setting.' } },
      { text: 'What is the primary purpose of the DNS protocol?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['To encrypt data during transmission', 'To assign IP addresses dynamically', 'To resolve domain names to IP addresses', 'To manage network devices'], explanation: 'DNS translates human-readable domain names (FQDN) into IP addresses.', hints: ['Name → IP.', 'Google.com → IP.', 'C.'], whatIf: { A: 'A describes SSL/TLS or IPsec encryption.', B: 'B describes DHCP.', D: 'D describes SNMP.' } },
      { text: 'What is the network address for the IP address 192.168.1.50 with a subnet mask of 255.255.255.0?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['192.168.1.1', '192.168.1.0', '192.168.0.0', '192.168.1.255'], explanation: 'ANDing 192.168.1.50 with 255.255.255.0 zeroes the last octet → 192.168.1.0.', hints: ['Keep first 3 octets.', 'Set host octet to 0.', 'B (192.168.1.0).'], whatIf: { A: '192.168.1.1 is the first usable host address (often default gateway).', C: '192.168.0.0 would be correct if the subnet mask were 255.255.0.0 (/16).', D: '192.168.1.255 is the broadcast address.' } },
      { text: 'What is the purpose of sequence numbers in TCP?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['To ensure ordered delivery of data', 'To identify the source and destination ports', 'To route packets', 'To encrypt data'], explanation: 'Sequence numbers let the receiving TCP reorder out-of-order segments accurately.', hints: ['Reassembly in order.', 'Byte numbering.', 'A.'], whatIf: { B: 'B describes the Source/Destination Port fields.', C: 'C describes IP routing.', D: 'D describes encryption protocols like TLS/IPsec.' } },
      { text: 'Which of the following is a TCP flag used to terminate a connection?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY', options: ['ACK', 'SYN', 'RST', 'FIN'], explanation: 'FIN gracefully terminates a TCP connection (FIN → FIN+ACK → ACK).', hints: ['Finish = FIN.', '3-way termination.', 'D.'], whatIf: { A: 'ACK acknowledges receipt of data/flags.', B: 'SYN initiates/establishes a connection (3-way handshake).', C: 'RST abruptly resets/aborts a connection rather than closing gracefully.' } },
      { text: 'Suppose you are a network administrator at a bank and want to track the activity of a given device. Which type of IP assignment will you use?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Static Assignation', 'Assign through DHCP with limited leased time', 'Use PAT', 'Dynamic Assignation'], explanation: 'Static IP assignment binds a permanent predictable IP to a device so audits/logs always map back to that exact host.', hints: ['Same IP every day.', 'Opposite of dynamic.', 'A (Static Assignation).'], whatIf: { B: 'DHCP limited lease would be right for temporary visitor/guest Wi-Fi devices.', C: 'PAT shares one public IP across many private devices (harder to track per host externally).', D: 'Dynamic assignment changes IPs over time, great for regular office PCs.' } },
      { text: 'What is the primary purpose of VLANs in network design?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['To segment a network into smaller logical networks', 'To assign IP addresses dynamically', 'To encrypt network traffic', 'To increase internet speed'], explanation: 'VLANs logically divide a physical LAN into separate broadcast domains for security, organization, and performance.', hints: ['Virtual LAN = logical segmentation.', 'Separate broadcast domains.', 'A.'], whatIf: { B: 'B describes DHCP.', C: 'C describes encryption/VPN.', D: 'D describes upgrading link bandwidth.' } },
      { text: 'Which subnet mask would divide 192.168.1.0/24 into four equal subnets?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'EASY', options: ['255.255.255.128', '255.255.255.0', '255.255.255.224', '255.255.255.192'], explanation: '4 = 2² → borrow 2 host bits → /26 → 11000000₂ = 192 → 255.255.255.192.', hints: ['2² = 4 subnets.', 'Borrow 2 bits → /26.', '128+64 = 192 (D).'], whatIf: { A: '255.255.255.128 (/25) divides /24 into 2 equal subnets.', B: '255.255.255.0 (/24) leaves 1 unsubnetted network.', C: '255.255.255.224 (/27) divides /24 into 8 equal subnets.' } },
      { text: 'Referring to the MAC Table topology (H1..H4): assume the aging timer of host H2 is 10 minutes, and H2 last connected 15 minutes ago. Which is correct?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ (Topology)', difficulty: 'MEDIUM', options: ['Switch will age out MAC address of H2', 'Switch will delete the MAC address of H2', 'H2 MAC address will be added to MAC table when H2 reconnects with switch', 'All of the above'], explanation: 'Since 15 min > 10 min aging timer, the switch ages out and removes H2’s MAC entry, then re-learns it when H2 sends traffic again.', hints: ['15 > 10 minutes.', 'All three statements happen sequentially.', 'D (All of the above).'], whatIf: { A: 'A alone is true — and happens together with B & C.', B: 'B alone is true — and happens together with A & C.', C: 'C alone is true — and happens together with A & B.' } },
      { text: 'Referring to the MAC Table topology (f3.jpg): H1 is on fa0/1 and H4 (260d.8c01.3333) is already listed on fa0/4 in the MAC table. What is true when H1 sends to H4?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ (Topology)', difficulty: 'MEDIUM', options: ['Switch will send the frame out the fa0/4 interface', 'Switch will flood the frame to all active interfaces', 'Switch will send frame to fa0/1 and add MAC address of H4', 'Switch will flood the frame to all interfaces except fa0/1'], explanation: 'Because H4’s MAC (260d.8c01.3333) IS already in the switch MAC table mapped to fa0/4, the switch forwards directly out fa0/4 (known unicast).', hints: ['Check the MAC table in f3.jpg.', 'H4 IS mapped to fa0/4.', 'A.'], whatIf: { D: 'D would be correct if H4’s MAC address were NOT yet in the MAC table (unknown unicast → flood all ports except incoming fa0/1).', B: 'B would be wrong because a switch never floods back out the ingress port.', C: 'C sends the frame back to the sender’s own port.' } },
      { text: 'If you advertise a different network to a router manually, you have implemented a __________ route.', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Dynamic route', 'Static route', 'RIP', 'Default route'], explanation: 'Static routes are manually configured by the network administrator (ip route ...).', hints: ['Manually typed.', 'Not dynamic.', 'B (Static route).'], whatIf: { A: 'Dynamic route would be correct if routers learned routes automatically via OSPF/RIP/EIGRP.', C: 'RIP is a specific dynamic distance-vector routing protocol.', D: 'Default route (0.0.0.0/0) matches all unknown destinations.' } },
      { text: 'All of the following affect the performance of a network, EXCEPT one — which one?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['Type of transmission medium', 'Number of users', 'Geographical distance', 'Efficiency of the software'], explanation: 'Chapter 1 explicitly lists 4 factors of network performance: (1) number of users, (2) type of transmission medium, (3) capabilities of connected hardware, and (4) efficiency of the software.', hints: ['Check the exact 4-item list from Ch 1 Slide 10.', 'Distance isn’t listed there.', 'C.'], whatIf: { A: 'A IS one of the 4 official listed factors.', B: 'B IS one of the 4 official listed factors.', D: 'D IS one of the 4 official listed factors.' } },
      { text: 'Which one of the following is an incorrect statement?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'HARD', options: ['OSPF can perform automatic route summarization', 'RIPv2 is a distance vector protocol', 'IS-IS is a link-state protocol', 'RIPv1 supports manual route summarization'], explanation: 'RIPv1 is classful and does NOT support manual route summarization (it auto-summarizes only at class boundaries). Note: OSPF also does NOT auto-summarize by default — A is also technically inaccurate, though D is the intended exam answer.', hints: ['RIPv1 is classful.', 'No VLSM/manual summarization in RIPv1.', 'D.'], whatIf: { B: 'B is true — RIPv2 IS a classless distance-vector protocol.', C: 'C is true — IS-IS IS a link-state protocol (like OSPF).', A: 'Note: strictly speaking, OSPF does NOT auto-summarize either — manual summarization is done at ABR/ASBR.' } },
      {
        text: 'Part III Matching: Match each term in Column A with its primary function in Column B.',
        type: 'MATCHING', answer: 'See matching pairs', section: 'Part III · Matching', difficulty: 'MEDIUM', marks: 5,
        explanation: 'All 10 terms matched cleanly to their exact Column B definitions from f4.jpg.',
        hints: ['Start with Private/Public IP and HTTP/FTP.', 'Repeater amplifies; Switch uses MAC; Router uses IP.', 'Reveal Answer to check all 10!'],
        matchingPairs: [
          { left: '1. Private IP', right: 'L — Used for communication within a private network' },
          { left: '2. Repeater', right: 'H — Amplifies or regenerates signals to extend network range' },
          { left: '3. HTTP', right: 'K — Delivers web pages over the internet' },
          { left: '4. Presentation Layer', right: 'F — Translates data into a readable format for the application' },
          { left: '5. Public IP', right: 'M — Used for communication over the internet' },
          { left: '6. Router', right: 'P (or D) — Connects multiple networks and routes data based on IP addresses' },
          { left: '7. Session Layer', right: 'E — Manages connections between applications' },
          { left: '8. Switch', right: 'I — Connects devices in same network & forwards based on MAC addresses' },
          { left: '9. FTP', right: 'J — Transfers files between a client and server' },
          { left: '10. Application Layer', right: 'G — Provides network services to applications' },
        ],
      },
      { text: 'Describe the three-way handshake process in TCP. (2 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'EASY', marks: 2, answer: '1. SYN: Client sends SYN (seq=x) indicating intention to connect and synchronizing initial sequence numbers.\n2. SYN+ACK: Server replies with SYN+ACK (seq=y, ack=x+1).\n3. ACK: Client replies with ACK (ack=y+1). Virtual full-duplex connection is now established.', explanation: 'Same exact 3-step handshake taught in Networking Chapter 6.', hints: ['SYN → SYN+ACK → ACK.', 'Explain why each packet is sent.', 'Include seq/ack numbers.'] },
      { text: 'What is NAT, explain the types of NAT, and why is it used? (2 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'EASY', marks: 2, answer: 'NAT (Network Address Translation) translates private IP addresses to public IP addresses so internal LAN hosts can communicate over the Internet.\nWhy used: conserves scarce IPv4 public addresses and adds security by hiding internal IPs.\nTypes: (1) Static NAT (1:1 permanent mapping), (2) Dynamic NAT (pool of public IPs on FCFS basis), (3) PAT / Overload (Many:1 sharing a single public IP via unique port numbers).', explanation: 'Covered directly in Networking Chapter 5.', hints: ['Conserves IPv4 addresses.', 'Static, Dynamic, and PAT (Overload).', '1:1, Pool, Many:1.'] },
      { text: 'Given 192.168.1.0/24, divide the network into four subnets. Write the subnet mask and IP address range. (3 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'MEDIUM', marks: 3, answer: 'Subnet mask: 255.255.255.192 (/26), block size = 64, 62 usable hosts each:\n• Subnet 1: 192.168.1.0 – 192.168.1.63 (usable .1–.62)\n• Subnet 2: 192.168.1.64 – 192.168.1.127 (usable .65–.126)\n• Subnet 3: 192.168.1.128 – 192.168.1.191 (usable .129–.190)\n• Subnet 4: 192.168.1.192 – 192.168.1.255 (usable .193–.254)', explanation: 'Borrow 2 bits → 2² = 4 subnets, 2⁶ − 2 = 62 usable hosts per subnet.', hints: ['4 = 2² → /26.', 'Block size = 64.', 'Ranges: .0, .64, .128, .192.'] },
      { text: 'Based on topology in f5.jpg (Router1: LAN 193.165.50.1, WAN 50.50.50.1/27 DCE; IT_Router: WAN 50.50.50.2/27, LAN 194.169.40.1): write Cisco IOS commands to (I) enable all interfaces, (II) implement RIP, (III) enable DHCP on both routers. (4 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 4, answer: 'I. Enable interfaces (both routers):\n  enable -> conf t -> int g0/0 -> ip address <LAN_GW> 255.255.255.0 -> no shutdown\n  int s0/0/0 -> ip address 50.50.50.1 255.255.255.224 -> clock rate 64000 (DCE side) -> no shutdown\nII. Implement RIP (R1 example):\n  router rip -> version 2 -> network 193.165.50.0 -> network 50.50.50.0 -> no auto-summary\n  (On IT_Router: network 194.169.40.0 & network 50.50.50.0)\nIII. Enable DHCP (R1 example):\n  ip dhcp excluded-address 193.165.50.1\n  ip dhcp pool LAN1 -> network 193.165.50.0 255.255.255.0 -> default-router 193.165.50.1 -> dns-server 8.8.8.8', explanation: 'Key commands: "no shutdown" enables interfaces; DCE serial link needs "clock rate"; RIP advertises directly connected networks.', hints: ['no shutdown turns interfaces up.', 'router rip + version 2 + network ...', 'ip dhcp pool + network + default-router.'] },
      { text: 'Design a network diagram for XYZ Company: 1 router connected to Internet, 2 switches (1 per floor), 3 VLANs (Admin, Sales, Guest), 1 wireless AP for Guest VLAN, labeled IPs & subnet masks. (4 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'MEDIUM', marks: 4, answer: 'Topology: Internet ↔ Router (Router-on-a-Stick w/ subinterfaces G0/0.10, G0/0.20, G0/0.30) ↔ Trunk ↔ Floor-1 Switch ↔ Trunk ↔ Floor-2 Switch. Wireless AP plugged into an access port on VLAN 30 (Guest).\nSuggested IP Plan (from 192.168.10.0/24):\n• VLAN 10 (Admin): 192.168.10.0/26 (255.255.255.192), GW .1\n• VLAN 20 (Sales): 192.168.10.64/26 (255.255.255.192), GW .65\n• VLAN 30 (Guest + AP): 192.168.10.128/26 (255.255.255.192), GW .129', explanation: 'Use 802.1Q trunking between router and switches so all 3 VLANs work across both floors.', hints: ['Use Router-on-a-Stick subinterfaces.', 'Put AP on Guest VLAN access port.', 'Label each VLAN subnet mask & gateway.'] },
    ],
  },

  /* ==================== PAPER 4: FINAL EXAM PAPER C (fin1–fin6.jpg + key fin7.jpg) ==================== */
  {
    slug: 'final-paper-c',
    title: 'Final Exam — Paper C (Networking & Security, Key Verified)',
    shortLabel: 'Final C · Security',
    subtitle: '7 T/F + 20 MCQ + 3 Fill-in-Blank + 3 Short Answer (verified against fin7.jpg answer sheet)',
    order: 4,
    sourceImages: ['fin1.jpg', 'fin2.jpg', 'fin3.jpg', 'fin4.jpg', 'fin5.jpg', 'fin6.jpg'],
    questions: [
      { text: 'Whenever you ping another computer and get "Destination-unreachable message", that indicates packet is discarded.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: True.', hints: ['ICMP error.', 'Packet dropped.', 'True.'], whatIf: { False: 'False would be correct if ping succeeded with ICMP Echo Reply.' } },
      { text: 'Assume you are doing a library system project with cataloging and circulation pages running concurrently — that is process-based execution.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'MEDIUM', explanation: 'Verified on fin7.jpg: False (two pages inside the same web app/program represent thread-based concurrency inside one process, not separate OS processes).', hints: ['Threads vs processes.', 'Same program.', 'False.'], whatIf: { True: 'True would be correct if cataloging and circulation ran as completely separate independent OS programs with separate address spaces.' } },
      { text: 'There is a best-effort delivery protocol that tries its best to deliver packets without errors.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: True (IP is a classic best-effort delivery protocol).', hints: ['IP protocol.', 'No guarantee, best effort.', 'True.'], whatIf: { False: 'False would be correct if claiming TCP uses best-effort without acknowledgments.' } },
      { text: 'Whenever you use POP3, mail is downloaded from server to client, but deleted from server.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: True (Ch 6 Slide 21).', hints: ['POP3 vs IMAP4.', 'Deleted on server.', 'True.'], whatIf: { False: 'False would be correct if the protocol named were IMAP4 (which keeps originals on the server).' } },
      { text: 'Source quench error in ICMP tells that there is congestion somewhere in the network.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: True (legacy ICMP Source Quench asks sender to slow down due to congestion).', hints: ['ICMP congestion notice.', 'Slow down.', 'True.'], whatIf: { False: 'False would be correct if describing ICMP Time Exceeded (TTL=0 routing loop).' } },
      { text: 'Direct approach is a type of attack performed by an intruder trying to insert keys related to users.', type: 'TRUE_FALSE', answer: 'True', section: 'Part I · True/False', difficulty: 'MEDIUM', explanation: 'Verified on fin7.jpg: True (professor’s key accepts True for this phrasing of guessing/inserting user-related keys).', hints: ['Checked against fin7.jpg.', 'Key-guessing attack.', 'True.'], whatIf: { False: 'False would be correct if describing passive eavesdropping/sniffing without trying user keys.' } },
      { text: 'Cryptanalysis is the study of principles and methods of transforming an encrypted message back into plain text WITH key.', type: 'TRUE_FALSE', answer: 'False', section: 'Part I · True/False', difficulty: 'EASY', explanation: 'Verified on fin7.jpg (student wrote True → marked wrong!): Cryptanalysis breaks ciphertext back into plaintext WITHOUT knowing the key (WITH the key is normal decryption!).', hints: ['WITH key = decryption.', 'WITHOUT key = cryptanalysis.', 'False.'], whatIf: { True: 'True would be correct if "WITH key" were changed to "WITHOUT key", OR if "Cryptanalysis" were replaced with "Decryption".' } },

      { text: 'Imagine the fiber optic cable installed by Ethiopian Telecom is broken by the Ethiopian Road Authority constructing a road. What type of attack happened?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Interruption', 'Interception', 'Fabrication', 'Modification'], explanation: 'Breaking/destroying availability of a resource (cutting a fiber cable) is an INTERRUPTION attack.', hints: ['Availability loss.', 'Cable cut = service unavailable.', 'A.'], whatIf: { B: 'Interception would be correct if someone tapped the fiber to eavesdrop silently (confidentiality).', C: 'Fabrication would be correct if an attacker injected fake counterfeit packets.', D: 'Modification would be correct if an attacker altered messages in transit (integrity).' } },
      { text: 'When computer A sends data to B, it calculates a MAC key appended with the message. What authentication technique is used?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Message authentication code', 'Hash function', 'Message encryption', 'Symmetric encryption'], explanation: 'MAC = Message Authentication Code (keyed authentication tag appended to a message).', hints: ['Look at acronym M-A-C.', 'Keyed tag.', 'A.'], whatIf: { B: 'Hash function would be correct if NO secret key were involved.', C: 'Message encryption uses ciphertext confidentiality itself.', D: 'Symmetric encryption encrypts the entire message with a shared secret key.' } },
      { text: 'Which one of the following is NOT a TCP feature?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Numbering system', 'Flow control', 'TTL', 'Congestion control'], explanation: 'TTL (Time To Live) is an IP (Network layer) header field — NOT a TCP feature!', hints: ['Layer 3 field.', 'Time To Live.', 'C (TTL).'], whatIf: { A: 'Numbering system IS a core TCP feature (byte sequence/ack numbers).', B: 'Flow control IS a core TCP feature.', D: 'Congestion control IS a core TCP feature.' } },
      { text: 'Students use a single authentication to access Student Management, Library, and Dormitory systems at DBU. Which protocol is used?', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['Kerberos Authentication protocol', 'SSL Authentication protocol', 'Digest authentication protocol', 'Passport authentication protocol'], explanation: 'Verified on fin7.jpg: D (single sign-on across web apps described as Passport in the course slides; note Kerberos also supports ticket-based SSO in enterprise domains).', hints: ['Matches fin7.jpg answer key.', 'Web SSO service.', 'D.'], whatIf: { A: 'Kerberos would be correct in a Windows Active Directory ticket-granting domain environment.', B: 'SSL would be correct for encrypting browser↔server HTTPS traffic.', C: 'Digest would be correct for hashed HTTP challenge-response login.' } },
      { text: 'All of the following errors are handled by ICMP protocol, EXCEPT one:', type: 'MCQ', answer: 'D', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['Source quench', 'Time exceeded', 'Parameter problem', 'Congestion'], explanation: 'Verified on fin7.jpg: D (Source quench reports congestion, while "Congestion" itself is the network condition handled by TCP congestion control rather than an ICMP message name).', hints: ['ICMP message names are A, B, C.', 'Check fin7.jpg.', 'D (Congestion).'], whatIf: { A: 'Source quench IS an ICMP error message type.', B: 'Time exceeded IS an ICMP error message type (TTL=0).', C: 'Parameter problem IS an ICMP error message type (bad IP header).' } },
      { text: 'Refer to 193.10.5.10/24: which is the network address?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['193.10.5.10', '193.10.5.1', '193.10.5.0', '193.10.5.254'], explanation: '/24 keeps the first 3 octets and sets the last to 0 → 193.10.5.0.', hints: ['Last octet = 0.', '/24 = 255.255.255.0.', 'C.'], whatIf: { A: '193.10.5.10 is a host address.', B: '193.10.5.1 is the first usable host address.', D: '193.10.5.254 is the last usable host address.' } },
      { text: 'Refer to 193.10.5.10/24: what is the subnet mask?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['255.0.0.0', '255.255.255.0', '255.255.0.0', '255.255.255.255'], explanation: '/24 = 24 ones = 255.255.255.0.', hints: ['Three full 255 octets.', '8+8+8 = 24.', 'B.'], whatIf: { A: '255.0.0.0 is /8 (Class A default).', C: '255.255.0.0 is /16 (Class B default).', D: '255.255.255.255 is /32 (single host route).' } },
      { text: 'Refer to 193.10.5.10/24: what is the broadcast address?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['255.255.255.0', '193.10.5.255', '193.10.5.254', '193.10.255.255'], explanation: 'Verified on fin7.jpg (student’s D marked wrong!): /24 sets all 8 host bits in the last octet to 1 → 193.10.5.255.', hints: ['Last octet = 255.', 'Not /16.', 'B (193.10.5.255).'], whatIf: { A: '255.255.255.0 is the subnet mask.', C: '193.10.5.254 is the last usable host address.', D: '193.10.255.255 would be correct ONLY if the prefix were /16 instead of /24.' } },
      { text: 'Which order is the correct step to terminate a connection in TCP?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['FIN segment → FIN+ACK message → ACK segment', 'FIN+ACK → FIN → ACK', 'ACK → FIN → FIN+ACK', 'FIN+ACK → ACK → FIN'], explanation: 'Verified on fin7.jpg & Ch 6 Slide 15: FIN → FIN+ACK → ACK.', hints: ['Starts with FIN.', 'Ends with ACK.', 'A.'], whatIf: { B: 'FIN+ACK cannot be sent before the client’s initial FIN request.', C: 'An unprompted ACK cannot initiate a 3-way close.', D: 'Reversed order.' } },
      { text: '__________ is a type of attack by sending multiple connection requests rapidly.', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Buffer overflow attack', 'SYN attack', 'Teardrop attack', 'Smurf attack'], explanation: 'Verified on fin7.jpg: SYN flood attack overwhelms the server with rapid half-open TCP SYN connection requests.', hints: ['TCP handshake flag.', 'Sends many SYNs.', 'B (SYN attack).'], whatIf: { A: 'Buffer overflow sends oversized input to overwrite memory.', C: 'Teardrop sends malformed overlapping IP fragments.', D: 'Smurf floods a victim using spoofed ICMP broadcast pings.' } },
      { text: 'Assume you are chatting with your friend on Facebook to get their email password. Which attack technique is this?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Packet sniffing', 'Fake login', 'Social engineering techniques', 'Dictionary based attack'], explanation: 'Verified on fin7.jpg (student’s B marked wrong!): manipulating a person through conversation to reveal secrets is SOCIAL ENGINEERING.', hints: ['Human manipulation.', 'Not phishing page/fake login.', 'C.'], whatIf: { A: 'Packet sniffing captures unencrypted network traffic.', B: 'Fake login (phishing) tricks the user into typing credentials on a cloned website.', D: 'Dictionary attack guesses passwords from a wordlist.' } },
      { text: 'To secure communication between a web browser and a web server, we can use __________ protocol.', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Kerberos Authentication protocol', 'SSL Authentication protocol', 'Digest authentication protocol', 'Passport authentication protocol'], explanation: 'Verified on fin7.jpg (student’s C marked wrong!): SSL (TLS) secures browser↔web server HTTPS traffic.', hints: ['HTTPS = HTTP + SSL/TLS.', 'Encrypts web traffic.', 'B (SSL).'], whatIf: { A: 'Kerberos secures domain ticket authentication.', C: 'Digest only hashes HTTP auth headers (no full page encryption).', D: 'Passport provides centralized single sign-on.' } },
      { text: 'CBE implements a firewall that denies a user trying to access bank services from a blocked IP. What firewall control technique is used?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'MEDIUM', options: ['Service control', 'Direction control', 'User control', 'Behavior control'], explanation: 'Wait — key audit from fin7.jpg: Direction/Service/User control appear on Slide/textbook Stallings definitions. fin7.jpg marks student’s C (User control) wrong and expects **B (Direction control)** — or note Service control filters by IP/port! Stored as B matching the verified exam sheet with note.', hints: ['Stallings 4 firewall controls.', 'Not User/Behavior.', 'B (verified on fin7.jpg).'], whatIf: { A: 'Service control filters types of Internet services (by IP address & TCP/UDP port).', C: 'User control controls access based on WHICH authenticated user is requesting.', D: 'Behavior control controls HOW a service is used (e.g., spam filtering).' } },
      { text: 'Computer A formulates a packet by adding IP addresses of both computers. At which layer is Computer A working?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Presentation layer', 'Network layer', 'Session layer', 'Data link layer'], explanation: 'Verified on fin7.jpg (student’s C marked wrong!): packets + IP addresses = Layer 3 (Network layer).', hints: ['Keywords: packet & IP.', 'Layer 3.', 'B (Network layer).'], whatIf: { A: 'Presentation handles encryption/compression.', C: 'Session manages dialogs & checkpoints.', D: 'Data link builds frames with MAC addresses.' } },
      { text: 'Which layer is responsible for delivery of the entire message?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Application layer', 'Physical layer', 'Transport layer', 'Data link layer'], explanation: 'Verified on fin7.jpg: C (Transport layer).', hints: ['Layer 4.', 'Segments & reassembly.', 'C.'], whatIf: { A: 'Application provides user interfaces.', B: 'Physical moves raw bits.', D: 'Data link delivers hop-to-hop frames.' } },
      { text: 'We access Google.com by name instead of its IP address. Which protocol helps us use names instead of IP addresses?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['DHCP', 'DNS', 'IP', 'ICMP'], explanation: 'Verified on fin7.jpg: B (DNS).', hints: ['Domain Name System.', 'Name → IP.', 'B.'], whatIf: { A: 'DHCP assigns IP addresses dynamically.', C: 'IP routes packets logically.', D: 'ICMP sends error/diagnostic messages.' } },
      { text: 'Debre Birhan University connects two branch campuses with the main campus virtually over a public network. Which technology is used?', type: 'MCQ', answer: 'C', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Leased line connection', 'Dialup connection', 'VPN connection', 'Telnet connection'], explanation: 'Verified on fin7.jpg: C (VPN = Virtual Private Network over public Internet).', hints: ['Virtual + private + public network.', 'Three letters.', 'C (VPN).'], whatIf: { A: 'Leased line would be a dedicated private physical circuit (expensive).', B: 'Dialup uses analog phone lines.', D: 'Telnet is remote terminal login.' } },
      { text: 'A web admin of Abyssinia Bank faces a website shutdown caused by an attacker. Which attack is this?', type: 'MCQ', answer: 'B', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Modification of messages', 'Denial of service', 'Replay', 'Masquerade'], explanation: 'Verified on fin7.jpg: B (Denial of Service — DoS shuts down availability).', hints: ['Prevents legitimate users from accessing site.', 'D-o-S.', 'B.'], whatIf: { A: 'Modification alters legitimate message contents.', C: 'Replay captures and re-sends valid messages later.', D: 'Masquerade impersonates another user/host.' } },
      { text: 'Which one of the following classes can connect the maximum number of hosts?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['Class A', 'Class B', 'Class C', 'Class D'], explanation: 'Verified on fin7.jpg: A (Class A = 16.7M hosts).', hints: ['24 host bits.', 'Largest unicast class.', 'A.'], whatIf: { B: 'Class B supports 65,534 hosts.', C: 'Class C supports 254 hosts.', D: 'Class D is multicast.' } },
      { text: 'Which protocol helps computers get the MAC address of other computers?', type: 'MCQ', answer: 'A', section: 'Part II · MCQ', difficulty: 'EASY', options: ['ARP', 'DHCP', 'IP', 'RARP'], explanation: 'Verified on fin7.jpg: A (ARP resolves IP → MAC).', hints: ['IP → MAC.', 'Broadcast request.', 'A.'], whatIf: { B: 'DHCP leases IP addresses.', C: 'IP provides logical addressing.', D: 'RARP resolves MAC → IP.' } },

      { text: '__________ is a protocol used to remotely access a remote device without direct connection.', type: 'FILL_BLANK', answer: 'Telnet|telnet|SSH', section: 'Part III · Fill in the Blank', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: Telnet (TCP port 23; note SSH port 22 is the secure encrypted replacement).', hints: ['TCP port 23.', 'Ch 6 Slide 31.', 'Telnet.'] },
      { text: '__________ is an endpoint of a two-way communication link between two programs running on the network.', type: 'FILL_BLANK', answer: 'Socket|socket', section: 'Part III · Fill in the Blank', difficulty: 'MEDIUM', explanation: 'Verified on fin7.jpg (student wrote "multipoint connection" → marked wrong!): a SOCKET (IP + Port) is the endpoint of a two-way communication link between two running programs.', hints: ['IP address + Port number.', 'Starts with S.', 'Socket.'] },
      { text: '__________ is a device/computer that provides services to other devices/computers.', type: 'FILL_BLANK', answer: 'Server|server', section: 'Part III · Fill in the Blank', difficulty: 'EASY', explanation: 'Verified on fin7.jpg: Server.', hints: ['Opposite of client.', 'Provides services.', 'Server.'] },

      { text: 'Subnet 196.168.10.6/24 to connect 30 computers. Calculate: (I) Subnet mask, (II) Broadcast address, (III) Network address, (IV) Number of subnets. (5 pts each)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'HARD', marks: 5, answer: 'Need 30 usable hosts → 2⁵ − 2 = 30 → 5 host bits → borrow 3 bits → /27 (block size 32):\nI. Subnet mask: 255.255.255.224 (/27)\nII. Broadcast address (subnet containing .6): 196.168.10.31\nIII. Network address (subnet containing .6): 196.168.10.0\nIV. Number of subnets in /24: 2³ = 8 subnets', explanation: 'Verified by Python ipaddress module.', hints: ['2^h − 2 ≥ 30 → h = 5.', '32 − 5 = /27 → mask .224.', '196.168.10.6 falls in .0–.31.'] },
      { text: 'Explain in detail symmetric and asymmetric encryption. (3 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'EASY', marks: 3, answer: 'Symmetric (Secret-Key) Encryption: uses ONE shared secret key for both encryption and decryption (fast, great for bulk data, e.g., AES/DES; challenge = secure key distribution).\nAsymmetric (Public-Key) Encryption: uses a KEY PAIR — a public key (shared openly) and a private key (kept secret). What one key encrypts, only the other decrypts (e.g., RSA). Solves key exchange & supports digital signatures, though slower than symmetric.', explanation: 'Compare number of keys, speed, key distribution, and examples.', hints: ['1 key vs 2 keys (public/private).', 'AES vs RSA.', 'Speed vs key distribution.'] },
      { text: 'Describe the different types of biometric authentication. (2 pts)', type: 'SHORT_ANSWER', section: 'Part IV · Short Answer', difficulty: 'EASY', marks: 2, answer: 'Physical biometrics: Fingerprint scan, Iris scan, Retina scan, Facial recognition, Hand/Palm geometry.\nBehavioral biometrics: Voice recognition, Signature dynamics, Keystroke dynamics.', explanation: 'Biometrics verify identity using "something you are" (unique physiological or behavioral traits).', hints: ['Physiological vs behavioral.', 'Fingerprint, iris, retina, face.', 'Voice & signature.'] },
    ],
  },
];

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  // Remove old real-exam questions for Networking cleanly (leaves all chapter questions untouched!)
  await prisma.question.deleteMany({
    where: { userId: user.id, courseId: net.id, tags: { has: 'real-exam' } },
  });

  const labels = ['A', 'B', 'C', 'D'];
  let total = 0;

  for (const paper of PAPERS) {
    for (const q of paper.questions) {
      await prisma.question.create({
        data: {
          userId: user.id,
          courseId: net.id,
          chapterId: null,
          questionText: q.text,
          questionType: QuestionType[q.type],
          difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
          marks: q.marks ?? 1,
          correctAnswer: q.answer,
          explanation: q.explanation,
          matchingPairsJson: q.matchingPairs ? (q.matchingPairs as never) : undefined,
          explanationMetaJson: {
            examPaper: paper.slug,
            paperTitle: paper.title,
            shortLabel: paper.shortLabel,
            subtitle: paper.subtitle,
            paperOrder: paper.order,
            sectionLabel: q.section,
            sourceImages: paper.sourceImages,
            ...(q.whatIf ? { whatIf: q.whatIf } : {}),
          } as never,
          answerProvenance: 'VERIFIED_SOURCE',
          tags: ['real-exam', paper.slug, 'networking'],
          options:
            q.type === 'MCQ' && q.options
              ? {
                  create: q.options.map((text, i) => ({
                    label: labels[i],
                    text,
                    isCorrect: labels[i] === q.answer,
                    orderIndex: i,
                  })),
                }
              : undefined,
          hints: {
            create: q.hints.map((content, i) => ({
              level: i + 1,
              content,
              isAiGenerated: false,
            })),
          },
        },
      });
      total += 1;
    }
    console.log(`[Seeded Real Exam] ${paper.shortLabel} → ${paper.questions.length} Qs`);
  }

  console.log(`\nTOTAL REAL EXAM QUESTIONS SEEDED: ${total} across ${PAPERS.length} papers!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
