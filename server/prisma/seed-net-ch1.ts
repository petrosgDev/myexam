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

const NET_CH1_SLIDES: NoteSection[] = [
  {
    id: 'n1-01',
    badge: 'Summary · Slide 1',
    title: 'Chapter 1: Data Communications (Overview)',
    summary: 'Summarized from all 48 slides with repetition removed — exact lecture terminology preserved.',
    flow: {
      steps: [
        { label: 'Data Comm & Modes', detail: '5 components + Simplex, Half-Duplex & Full-Duplex.' },
        { label: 'Networks & Criteria', detail: 'Nodes/links, resource sharing, apps, Performance, Reliability & Security.' },
        { label: 'Types & Wireless', detail: 'LAN, MAN, WAN + IR (IrDA), RF, Bluetooth & IEEE 802.11.' },
        { label: 'Hardware & Devices', detail: 'Hosts/clients/servers, NIC, Transceiver, Repeater, Hub, Bridge, Switch, Router.' },
        { label: 'Topologies & Arch', detail: 'Bus, Star, Ring, Mesh, Tree, Hybrid, Logical + P2P vs Client/Server.' },
        { label: 'Protocols & Standards', detail: 'Syntax, Semantics, Timing + De facto, De jure & ISO.' },
      ],
    },
  },
  {
    id: 'n1-02',
    badge: 'Slides 1–2 · Basics',
    title: 'Data Communications & 5 Components',
    summary: 'Telecommunication = communication at a distance. Data communications = exchange of data between two devices via a transmission medium.',
    tables: [
      {
        headers: ['Component', 'Definition & Examples'],
        rows: [
          ['1. Message', 'Information (data) to be communicated: text, numbers, pictures, audio, video.'],
          ['2. Sender', 'Device sending the data message (computer, workstation, telephone, camera).'],
          ['3. Receiver', 'Device receiving the message (computer, workstation, telephone, television).'],
          ['4. Transmission Medium', 'Path message travels along (twisted-pair, coaxial, fiber-optic cable, radio waves).'],
          ['5. Protocol', 'Set of rules governing data communications (without it, devices are connected but not communicating — like French vs Japanese).'],
        ],
      },
    ],
  },
  {
    id: 'net1-modes',
    badge: 'Slides 3–6 · Interactive Visualizer',
    title: 'Transmission Modes: Simplex, Half-Duplex & Full-Duplex',
    summary: 'Applies to both digital and analog transmission. Click each mode or step through!',
  },
  {
    id: 'n1-04',
    badge: 'Slides 7–9 · Networks',
    title: 'Networking, Resource Sharing & Applications',
    summary: 'A network is a set of devices (nodes) connected by communication links (cable, air, optical fiber).',
    splitCards: [
      {
        title: 'Why Study Networks? (Resource Sharing)',
        points: [
          'Hardware (e.g., print server sharing one printer across many PCs).',
          'Software.',
          'File / data.',
          'Node: computer, printer, or any device capable of sending/receiving data.',
        ],
      },
      {
        title: '8 Network Applications',
        points: [
          'Business (remote access, shared resources) · Education (learning, collaboration).',
          'Healthcare (patient details) · Entertainment (games, streaming, social media).',
          'Military (closed/secure) · Scientific (research collaboration).',
          'Transportation (traffic, tracking) · Banking & Finance (transactions).',
        ],
      },
    ],
  },
  {
    id: 'n1-05',
    badge: 'Slides 10–11 · Criteria',
    title: '3 Network Criteria (Typo Fixed: breach/attack)',
    summary: 'A network must satisfy Performance, Reliability, and Security. (Note: Slide 11 says "crack" meaning security breach.)',
    tables: [
      {
        headers: ['Criterion', 'Key Metrics & Factors'],
        rows: [
          ['Performance', 'Transit time (travel time) & Response time (inquiry → response). Also Throughput vs Delay (more data → higher throughput, higher delay from congestion). Factors: # users, medium, HW capabilities, SW efficiency.'],
          ['Reliability', 'Accuracy of delivery, frequency of failure, recovery time from link failure, robustness in a catastrophe.'],
          ['Security', 'Protecting data from unauthorized access & damage; policies/procedures for recovery from breaches and data losses.'],
        ],
      },
    ],
  },
  {
    id: 'n1-06',
    badge: 'Slides 12–14 · Coverage',
    title: 'Network Types: LAN, MAN & WAN',
    summary: 'Classified primarily by geographical area and ownership.',
    tables: [
      {
        headers: ['Type', 'Scope & Key Details'],
        rows: [
          ['LAN (Local Area Network)', 'Privately owned; links devices in a single office, building, or campus. Size limited to a few km (2 PCs + printer up to company-wide).'],
          ['MAN (Metropolitan Area Network)', 'Size between LAN & WAN; covers a town or city for high-speed connectivity. Example: telephone network DSL (Digital Subscriber Line).'],
          ['WAN (Wide Area Network)', 'Long-distance transmission spanning a country, continent, or the whole world. As complex as Internet backbones or simple as a dial-up line.'],
        ],
      },
    ],
  },
  {
    id: 'n1-07',
    badge: 'Slides 15–16 · Wireless',
    title: 'Wireless Networks (IEEE Fixed: Institute)',
    summary: 'Transmits information without cables using electromagnetic waves. (Fixed Slide 16 "Institution" → "Institute".)',
    tables: [
      {
        headers: ['Technology', 'Key Characteristics'],
        rows: [
          ['Infrared (IR)', 'Low energy; CANNOT penetrate walls/obstacles. Uses IrDA port; one-to-one, short-range line-of-sight (remotes, wireless mice/keyboards).'],
          ['Radio Frequency (RF)', 'Penetrates walls/obstacles; much greater range than IR.'],
          ['Bluetooth', '2.4 GHz band; low-speed, short-range, communicates with MANY devices at the same time.'],
          ['Modern Wireless LAN', '2.4 GHz & 5 GHz; IEEE 802.11 standards; much higher power → greater range than Bluetooth.'],
        ],
      },
    ],
  },
  {
    id: 'n1-08',
    badge: 'Slides 17–20 · Hardware Roles',
    title: '4 Hardware Categories, Clients & Servers',
    summary: 'Components group into: Hosts, Shared Peripherals, Networking Devices, and Networking Media.',
    keyPoints: [
      'Hosts: send & receive messages directly on the network (PCs, servers). Can act as client, server, or both — installed software determines the role.',
      'Shared peripherals: NOT directly connected to the network; attached to a host that shares them (e.g., local printer/scanner).',
      'Clients: run software (e.g., web browser, Outlook) to request and display info from servers.',
      'Servers: provide services simultaneously to many clients. One PC can run multiple server services (file + web + email) or multiple client apps.',
    ],
  },
  {
    id: 'n1-09',
    badge: 'Slides 21–25 · Devices (1/2)',
    title: 'Network Devices: NIC, Transceiver, Repeater & Hub',
    summary: 'Core physical-layer and connecting hardware from Slides 21–23:',
    tables: [
      {
        headers: ['Device', 'Core Function'],
        rows: [
          ['NIC (Network Interface Card)', 'Also LAN adapter / physical interface. Connects PC to network; transmits signals (Physical) & delivers packets (Network).'],
          ['Transceiver', 'Converts from one cabling technology to another (e.g., coaxial ↔ fiber-optic cable).'],
          ['Repeater', 'Amplifies weak signals to overcome signal loss on long bus segments and extend usable length.'],
          ['Hub', 'Central star component (4/8/16+ ports). Called multiport repeaters. Active (powered, regenerates), Passive (unpowered, pass-through), Hybrid (multiple cable types).'],
        ],
      },
    ],
  },
  {
    id: 'n1-10',
    badge: 'Slides 24–25 · Devices (2/2)',
    title: 'Network Devices: Bridge, Switch & Router',
    summary: 'Intelligent traffic-filtering and internetworking devices:',
    tables: [
      {
        headers: ['Device', 'How It Handles Traffic'],
        rows: [
          ['Bridge', 'Partitions large networks into smaller subnets to isolate traffic & improve performance. Filters same-subnet traffic (sales→sales stays); forwards cross-subnet traffic (sales→admin passes).'],
          ['Switch', 'Like a multiport bridge or intelligent hub. Sends data ONLY to the intended port (unlike a hub, which broadcasts to every port).'],
          ['Router', 'Connects multiple networks together — including networks using DIFFERENT network technologies. Forms the basis of the Internet.'],
        ],
      },
    ],
  },
  {
    id: 'n1-11',
    badge: 'Slides 26–27 · Topology Intro',
    title: 'Physical vs Logical Topology',
    summary: 'Geometric representation of links and linking devices (nodes). Two or more links form a topology.',
    splitCards: [
      {
        title: 'Physical Topology',
        points: [
          'How a network is laid out physically (configuration of cables, computers & peripherals).',
          '4 basic physical topologies: Mesh, Star, Bus, and Ring (+ Tree & Hybrid).',
        ],
      },
      {
        title: 'Logical Topology (Slide 38)',
        points: [
          'Defines how devices communicate, manage data flow & handle protocols.',
          'Independent of physical layout (a physical star can run as a logical bus!).',
          'Protocol-driven: broadcast (bus / CSMA/CD Ethernet), token passing (ring / Token Ring), or direct point-to-point.',
        ],
      },
    ],
  },
  {
    id: 'n1-12',
    badge: 'Slides 28–32 · Bus, Star, Ring',
    title: 'Physical Topologies: Bus, Star & Ring',
    summary: 'Filtered comparison of layout, advantages, and disadvantages:',
    tables: [
      {
        headers: ['Topology', 'Advantages', 'Disadvantages'],
        rows: [
          ['Bus (linear cable + 2 terminators)', 'Easy to connect; less cable than star; single-node failure doesn’t halt network.', 'Break in main backbone shuts down entire network; needs terminators; hard to locate faults.'],
          ['Star (central hub/concentrator)', 'Easy install; no disruption adding/removing; easy fault detection & scaling; 1 PC fail is isolated.', 'More cable than bus; central hub failure disables attached nodes; costlier; hub broadcasting adds traffic.'],
          ['Ring (continuous loop; 1 direction, each node repeats)', 'Less signal attenuation (each node is a repeater); >1 PC can send at once.', 'Difficult to set up; ANY single computer or cable failure brings down whole network.'],
        ],
      },
    ],
  },
  {
    id: 'n1-13',
    badge: 'Slides 33–37 · Mesh, Tree, Hybrid',
    title: 'Physical Topologies: Mesh, Tree & Hybrid',
    summary: 'Key formula for full Mesh with n computers: n(n−1)/2 cables required!',
    tables: [
      {
        headers: ['Topology', 'Advantages', 'Disadvantages'],
        rows: [
          ['Mesh (every PC links to every other)', 'Simultaneous transfers; fault-tolerant (alternate paths); expand without disrupting others.', 'High redundancy in links; highest overall cost; very difficult setup/maintenance/admin.'],
          ['Tree (Expanded Star: stars on a bus)', 'Easy expansion; segmented star branches easy to manage; damaged branch doesn’t affect others.', 'Relies heavily on main bus backbone; harder maintenance as nodes grow; scalability limited by cable.'],
          ['Hybrid (mix of 2+ topologies)', 'Extremely flexible; very reliable.', 'Expensive.'],
        ],
      },
    ],
  },
  {
    id: 'n1-14',
    badge: 'Slides 39–41 · Architecture',
    title: 'Peer-to-Peer (P2P) vs Client/Server Networks',
    summary: 'Two fundamental network architectures compared:',
    tables: [
      {
        headers: ['Feature', 'Peer-to-Peer (P2P)', 'Client / Server'],
        rows: [
          ['Node Role', 'Every PC acts as both server & client.', 'Distinct client or dedicated server (faster CPU, more RAM & storage).'],
          ['Security & Backup', 'Not centralized; local backup per user.', 'Centralized, tighter security (same DB) & centralized backup.'],
          ['Scalability', 'Not scalable (mostly ≤ 10 computers).', 'Highly scalable (tens of thousands of workstations).'],
          ['OS & Cost / Risk', 'No specialized OS needed; more robust against single failure.', 'Needs specialized network OS & IT pros; costly; server failure/overload drops whole network.'],
        ],
      },
    ],
  },
  {
    id: 'n1-15',
    badge: 'Slides 42–44 · Protocols',
    title: 'Protocols: Syntax, Semantics & Timing',
    summary: 'A protocol defines WHAT is communicated, HOW it is communicated, and WHEN it is communicated between entities.',
    tables: [
      {
        headers: ['Element', 'Meaning & Slide Example'],
        rows: [
          ['Syntax', 'Structure or format (order of bits). Ex: first 8 bits = sender addr, next 8 = receiver addr, rest = message.'],
          ['Semantics', 'Meaning of each section of bits & action to take. Ex: does address mean route or final destination?'],
          ['Timing', 'WHEN data should be sent & HOW FAST. Ex: 100 Mbps sender → 1 Mbps receiver overloads & loses data.'],
        ],
      },
    ],
  },
  {
    id: 'n1-16',
    badge: 'Slides 45–47 · Standards',
    title: 'Standards (De Facto vs De Jure) & ISO (Typo Fixed)',
    summary: 'Standards guarantee international interoperability & open competitive markets. (Fixed Slide 45 "guaranty" → "guarantee".)',
    splitCards: [
      {
        title: 'Two Categories of Standards',
        points: [
          'De facto ("by fact / convention"): NOT approved by an organized body; adopted via widespread use (often set by manufacturers).',
          'De jure ("by law / regulation"): legislated by an officially recognized body.',
        ],
      },
      {
        title: 'ISO (International Organization for Standardization)',
        points: [
          'Multinational body drawn from government standards committees worldwide.',
          'Develops cooperation in scientific, technological & economic activity.',
        ],
      },
    ],
  },
];

const CH1_MCQS: QDef[] = [
  { text: 'Which of the following is NOT one of the five basic components of a data communication system?', options: ['Message', 'Sender', 'Protocol', 'Router'], answer: 'D', difficulty: 'EASY', explanation: 'The five components are Message, Sender, Receiver, Transmission medium, and Protocol.', hints: ['Slide 2 lists 1–5.', 'Look for a specific network device.', 'Router.'] },
  { text: 'A protocol represents an agreement between communicating devices because without it:', options: ['Cables physically break', 'Two devices may be connected but not communicating', 'Electricity stops flowing', 'Only fiber optics work'], answer: 'B', difficulty: 'EASY', explanation: 'Like a person speaking French to one who speaks only Japanese, devices connected without a shared protocol cannot communicate.', hints: ['French vs Japanese analogy.', 'Connected ≠ communicating.', 'Connected but not communicating.'] },
  { text: 'Which transmission mode allows communication in BOTH directions, but only one direction at a time (e.g., walkie-talkies)?', options: ['Simplex', 'Half-duplex', 'Full-duplex', 'Parallel'], answer: 'B', difficulty: 'EASY', explanation: 'In half-duplex mode, each station can transmit and receive, but not at the same time.', hints: ['Alternating directions.', 'Walkie-talkies.', 'Half-duplex.'] },
  { text: 'A keyboard and a monitor are classic examples of which transmission mode?', options: ['Simplex', 'Half-duplex', 'Full-duplex', 'Isochronous'], answer: 'A', difficulty: 'EASY', explanation: 'Simplex is unidirectional: keyboard is input-only and monitor is output-only.', hints: ['One direction only.', 'Unidirectional.', 'Simplex.'] },
  { text: 'What is the main advantage of computer networks highlighted in Slide 8?', options: ['Resource sharing (hardware, software, file/data)', 'Eliminating electricity', 'Replacing all monitors', 'Removing protocols'], answer: 'A', difficulty: 'EASY', explanation: 'Networks offer resource sharing — hardware (e.g., print server), software, and files/data.', hints: ['Print server example.', 'Sharing across PCs.', 'Resource sharing.'] },
  { text: 'Under Performance criteria, what is "transit time"?', options: ['Time between an inquiry and a response', 'Time required for a message to travel from one device to another', 'Time to repair a broken cable', 'Time to boot a server'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Transit time is travel time from one device to another; response time is elapsed time between inquiry and response.', hints: ['Contrast with response time.', 'Travel time across link.', 'Travel time from one device to another.'] },
  { text: 'Why are throughput and delay often contradictory performance metrics?', options: ['Sending more data can raise throughput but also increase delay due to congestion', 'Zero delay means zero users', 'Higher delay always eliminates congestion', 'Throughput only applies to analog audio'], answer: 'A', difficulty: 'MEDIUM', explanation: 'We want more throughput and less delay, but pushing more traffic causes congestion that raises delay.', hints: ['Traffic congestion trade-off.', 'More data sent → queue builds.', 'Higher throughput increases delay.'] },
  { text: 'Which network type spans between a LAN and a WAN, normally inside a town or city (e.g., high-speed DSL)?', options: ['PAN', 'LAN', 'MAN', 'SAN'], answer: 'C', difficulty: 'EASY', explanation: 'A Metropolitan Area Network (MAN) covers a town or city between LAN and WAN scale.', hints: ['M = Metropolitan.', 'Town or city.', 'MAN.'] },
  { text: 'Which wireless technology is low-energy, cannot penetrate walls, uses an IrDA port, and allows only one-to-one connections?', options: ['Bluetooth', 'Radio Frequency (RF)', 'Infrared (IR)', 'IEEE 802.11 WLAN'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Infrared (IR) is short-range, line-of-sight, one-to-one (remotes, wireless mice/keyboards).', hints: ['TV remote controls.', 'IrDA port.', 'Infrared (IR).'] },
  { text: 'How does Bluetooth compare to modern IEEE 802.11 wireless LANs?', options: ['Bluetooth runs at 5 GHz only with longer range', 'Bluetooth uses 2.4 GHz, is low-speed/short-range, and connects many devices simultaneously; WLAN uses higher power (2.4 & 5 GHz)', 'Bluetooth penetrates walls better than RF', 'WLAN cannot exceed 1 meter'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Bluetooth = 2.4 GHz, low-speed, short-range, multi-device; WLAN = IEEE 802.11, 2.4 & 5 GHz, higher power & range.', hints: ['Compare power levels & bands.', 'WLAN uses higher power.', 'Bluetooth 2.4 GHz low-speed; WLAN higher power.'] },
  { text: 'In a network, how are "shared peripherals" connected?', options: ['Directly to the Internet backbone', 'Not directly to the network — attached to a host that shares them', 'Directly inside the router RAM', 'Via microwave only'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 17 states shared peripherals connect to hosts, which then share them across the network.', hints: ['Not directly wired to switch/hub.', 'Need a host PC.', 'Connected to hosts.'] },
  { text: 'What determines whether a computer host acts as a client, a server, or both?', options: ['Its physical case color', 'The software installed on the computer', 'The wall outlet voltage', 'The cable length'], answer: 'B', difficulty: 'EASY', explanation: 'Installed software (e.g., web server vs browser) determines a host’s role.', hints: ['Hardware can be identical.', 'Web server software vs browser.', 'Installed software.'] },
  { text: 'Which device converts from one cabling technology to another (e.g., coaxial to fiber-optic)?', options: ['Repeater', 'Transceiver', 'Bridge', 'Client'], answer: 'B', difficulty: 'MEDIUM', explanation: 'A transceiver converts signals between two different cabling technologies.', hints: ['Transmitter + receiver.', 'Coax ↔ fiber.', 'Transceiver.'] },
  { text: 'What is the key difference between an active hub and a passive hub?', options: ['Active hubs require power and regenerate signals; passive hubs do not amplify or need power', 'Passive hubs are routers', 'Active hubs block all traffic', 'Passive hubs use fiber only'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Active hubs (multiport repeaters) require electrical power and regenerate signals; passive hubs just pass signals through.', hints: ['Power & signal regeneration.', 'Multiport repeater = active.', 'Active regenerates w/ power; passive does not.'] },
  { text: 'If a computer on the sales subnet sends data to another PC on the sales subnet, what does a bridge do?', options: ['Broadcasts it to the administration subnet', 'Does NOT pass it onto the administration subnet', 'Deletes the PC account', 'Converts it into wireless IR'], answer: 'B', difficulty: 'MEDIUM', explanation: 'A bridge isolates same-subnet traffic to reduce overall traffic, forwarding only cross-subnet frames.', hints: ['Traffic isolation.', 'Same subnet stays local.', 'Does not pass to admin subnet.'] },
  { text: 'How many cables are required to connect n computers in a full Mesh topology?', options: ['n − 1', 'n²', 'n(n − 1) / 2', '2n'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Formula from Slide 33: n(n − 1) / 2 cables (e.g., 5 PCs = 10 cables).', hints: ['Every pair shares one cable.', 'Divide by 2.', 'n(n−1)/2.'] },
  { text: 'Which physical topology integrates characteristics of Star and Bus and is also called Expanded Star Topology?', options: ['Ring', 'Mesh', 'Tree', 'Point-to-point'], answer: 'C', difficulty: 'EASY', explanation: 'Tree topology connects multiple Star networks via a main Bus backbone cable.', hints: ['Stem + branches.', 'Expanded Star.', 'Tree topology.'] },
  { text: 'Which statement is TRUE about Logical Topology?', options: ['It is always identical to the physical cable layout', 'It defines how devices communicate/pass data and can differ from physical layout (e.g., physical star as logical bus)', 'It describes only cable jacket colors', 'It applies only to power cables'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Logical topology is protocol-driven (e.g., CSMA/CD Ethernet, Token Ring) and independent of physical layout.', hints: ['Independence from physical layout.', 'Physical star can act as logical bus.', 'Independent & protocol-driven.'] },
  { text: 'A Peer-to-Peer (P2P) network is typically best suited for how many computers?', options: ['Mostly ≤ 10 computers', '1,000–5,000 computers', 'Tens of thousands', 'Only 1 computer'], answer: 'A', difficulty: 'EASY', explanation: 'Slide 39 states P2P is not scalable and is good only for a few computers (mostly ≤ 10).', hints: ['Single-digit/small limit.', 'Compare with Client/Server.', 'Mostly ≤ 10.'] },
  { text: 'Which protocol element defines WHEN data should be sent and HOW FAST it can be sent?', options: ['Syntax', 'Semantics', 'Timing', 'Standard'], answer: 'C', difficulty: 'EASY', explanation: 'Syntax = format/order; Semantics = meaning of bits; Timing = when & how fast (e.g., 100 Mbps → 1 Mbps overload).', hints: ['Speed matching.', '100 Mbps vs 1 Mbps example.', 'Timing.'] },
];

const CH1_BLANKS: QDef[] = [
  { text: 'The five components of data communication are message, sender, receiver, transmission medium, and __________.', answer: 'protocol|Protocol', explanation: 'A protocol is a set of rules governing data communications.', hints: ['Starts with P.', 'Set of rules.', 'protocol.'] },
  { text: 'In __________ transmission mode, both stations can transmit and receive simultaneously.', answer: 'Full-duplex|full-duplex|Full duplex|full duplex', explanation: 'Telephone networks operate in full-duplex mode.', hints: ['Opposite of simplex.', 'Both directions at once.', 'full-duplex.'] },
  { text: '__________ time is the elapsed time between an inquiry and a response.', answer: 'Response|response', explanation: 'Transit time = travel time; response time = inquiry to response.', hints: ['Starts with R.', 'Pairs with transit time.', 'Response.'] },
  { text: 'A __________ is usually privately owned and limited to a few kilometers (single office, building, or campus).', answer: 'LAN|Local Area Network|local area network', explanation: 'LAN = Local Area Network.', hints: ['Three-letter acronym.', 'Starts with L.', 'LAN.'] },
  { text: 'Infrared (IR) uses a specialized port known as __________ to exchange short-range one-to-one data.', answer: 'IrDA|Infrared Direct Access', explanation: 'IrDA = Infrared Direct Access port.', hints: ['4 letters.', 'Starts with Ir.', 'IrDA.'] },
  { text: 'A __________ amplifies a weakened signal to extend the usable length of a bus topology.', answer: 'repeater|Repeater', explanation: 'Repeaters overcome signal loss on long segments.', hints: ['Starts with R.', 'Boosts signal.', 'repeater.'] },
  { text: 'Hubs are commonly called multiport __________.', answer: 'repeaters|Repeater|repeater', explanation: 'Active hubs regenerate and retransmit signals like repeaters across multiple ports.', hints: ['Plural form.', 'From Slide 23.', 'repeaters.'] },
  { text: 'A linear bus topology requires __________ at both ends of the main backbone cable.', answer: 'terminators|Terminators|terminator', explanation: 'Terminators sit at each end of the linear bus cable.', hints: ['Starts with T.', 'Stops signals at ends.', 'terminators.'] },
  { text: 'In a __________ topology, messages travel in one direction and each node serves as a repeater.', answer: 'ring|Ring', explanation: 'Ring topology links devices in a continuous loop with less signal attenuation.', hints: ['4 letters.', 'Continuous loop.', 'ring.'] },
  { text: 'Standards established through widespread use rather than approved by an official body are called __________ standards.', answer: 'de facto|De facto|De Facto', explanation: 'De facto = "by fact/convention"; de jure = "by law/regulation".', hints: ['Two Latin words.', 'Starts with de f___.', 'de facto.'] },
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
        tags: [tag, 'networking', 'ch1'],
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
        tags: [tag, 'networking', 'ch1'],
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH1_MCQS.length !== 20 || CH1_BLANKS.length !== 10) throw new Error(`Expected 20/10, got ${CH1_MCQS.length}/${CH1_BLANKS.length}`);
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 1: Introduction — Data Communications';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Summarized from 48 slides (repetition filtered): Data Comm, Modes, Criteria, Types, Wireless, Devices, Topologies, P2P vs C/S, Protocols & Standards.',
        orderIndex: 1,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 1 · Introduction — Data Communications (Summary)',
      subtitle: `${NET_CH1_SLIDES.length} summarized slides · repetition filtered + exact terminology`,
      estimatedMin: 20,
      sectionsJson: NET_CH1_SLIDES as never,
    },
    update: {
      title: 'Chapter 1 · Introduction — Data Communications (Summary)',
      subtitle: `${NET_CH1_SLIDES.length} summarized slides · repetition filtered + exact terminology`,
      estimatedMin: 20,
      sectionsJson: NET_CH1_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH1_SLIDES.length} slides`);
  await seedQuestions(user.id, net.id, ch.id, 'net-ch1', CH1_MCQS, CH1_BLANKS);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
