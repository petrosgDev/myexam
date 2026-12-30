import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

const NET_CH5_SLIDES: NoteSection[] = [
  {
    id: 'n5-01',
    badge: 'Slide 1 · Overview',
    title: 'Chapter 5: Network Layer & IP (Internet Protocol) Addressing',
    summary: 'Complete coverage of IPv4, Classful/Classless Subnetting, IPv6, ICMP, IGMP, ARP/RARP, NAT/PAT, Static/Dynamic Routing, RIP, EIGRP, OSPF, and BGP.',
    flow: {
      steps: [
        { label: 'IPv4 & Classes', detail: '32-bit binary/dotted decimal, Classes A–E, masks.' },
        { label: 'Subnetting & CIDR', detail: 'VLSM, /26 & /22 worked math (slide typos fixed!), IPv6.' },
        { label: 'ICMP, IGMP, ARP', detail: 'Error/query messages, multicast groups, IP↔MAC resolution.' },
        { label: 'NAT & PAT', detail: 'Private ranges, Static/Dynamic NAT, PAT (Overload).' },
        { label: 'Routing Protocols', detail: 'Static, RIP, EIGRP, OSPF (Areas/ABR/ASBR), BGP.' },
      ],
    },
  },
  {
    id: 'n5-02',
    badge: 'Slides 2–3 · Layer 3 Role',
    title: 'Network Layer: Logical Addressing & Routing',
    summary: 'Layer 3 in the OSI model is the Network layer — manages host & network addressing, sub-networks, and internetworking.',
    keyPoints: [
      'Takes responsibility for routing packets from source to destination within or outside a subnet.',
      'Network addresses are ALWAYS logical (software-based addresses changeable by configuration).',
      'Physical addressing (Data Link layer) handles addressing locally; passing a network boundary requires logical sender & receiver IP addresses.',
      'Connecting devices (routers or Layer 3 switches) route packets across internetworks (network of networks).',
    ],
  },
  {
    id: 'n5-03',
    badge: 'Slide 4 · Addressing Types',
    title: '4 Network Address Delivery Types',
    summary: 'One of the most important protocols in the TCP/IP suite is IP (Internet Protocol). A host communicating outside its subnet needs the destination network address.',
    tables: [
      {
        headers: ['Type', 'Destination'],
        rows: [
          ['Unicast', 'Destined to ONE host'],
          ['Multicast', 'Destined to a GROUP of hosts'],
          ['Broadcast', 'Destined to ALL hosts'],
          ['Anycast', 'Destined to the NEAREST one'],
        ],
      },
    ],
  },
  {
    id: 'n5-04',
    badge: 'Slides 5–6 · IPv4',
    title: 'IPv4 (Internet Protocol Version 4) & Notations',
    summary: 'IPv4 is a 32-bit (4-byte) addressing scheme enabling every host on a TCP/IP network to be uniquely identifiable.',
    keyPoints: [
      'Consists of 4 numbers (octets) between 0 and 255 separated by dots (e.g., 146.23.0.194).',
      'Every Internet domain (e.g., Yahoo or Google) has at least one IP address.',
      'Two notations: Binary notation (32 bits, e.g., 01110101 10010101 00011101 00000010) and Dotted-Decimal notation (117.149.29.2).',
      'Each octet = 8 bits = 1 byte.',
    ],
  },
  {
    id: 'net5-binary',
    badge: 'Slides 7–8 · Interactive Converter',
    title: 'Interactive IPv4 Octet (Binary ↔ Dotted-Decimal)',
    summary: 'Click any bit (128, 64, 32, 16, 8, 4, 2, 1) or choose a slide preset (00100111 = 39, 192, 168, 255)!',
  },
  {
    id: 'n5-06',
    badge: 'Slides 9–13 · Classes',
    title: 'IPv4 Address Classes (A–E) & Fixed Table',
    summary: 'An IP address splits into Network ID (prefix) and Host/Computer ID (suffix). Classes A, B, C are commercial host addresses; D = multicast; E = experimental.',
    tables: [
      {
        headers: ['Class', '1st Octet', 'Leading Bits', 'Default Mask', 'Nets / Usable Hosts'],
        rows: [
          ['A', '1–127', '0...', '255.0.0.0 (/8)', '126 nets (2⁷−2) · 16,777,214 hosts (2²⁴−2)'],
          ['B', '128–191', '10...', '255.255.0.0 (/16)', '16,384 (16,382 in table) · 65,534 hosts (2¹⁶−2)'],
          ['C', '192–223', '110...', '255.255.255.0 (/24)', '2,097,152 (2²¹) · 254 hosts (2⁸−2)'],
          ['D', '224–239', '1110...', 'N/A', 'Reserved for Multicast (not host)'],
          ['E', '240–255', '1111...', 'N/A', 'Reserved for Experimental use'],
        ],
      },
    ],
    callout: {
      tone: 'trap',
      title: 'Slides 9–12 Math Fixes',
      content: 'Class C has 2⁸ = 256 total (254 usable hosts, NOT 255) and 2²¹ = 2,097,152 networks (slide wrote 2,097,157). All-0s and all-1s host IDs are invalid for hosts!',
    },
  },
  {
    id: 'n5-07',
    badge: 'Slides 10 & 14 · Masks & Reserved',
    title: 'Subnet Mask & Reserved IP Addresses',
    splitCards: [
      {
        title: 'Subnet Mask',
        points: [
          '32-bit number dividing IP into network portion & host portion.',
          'Consecutive 1s (network prefix) followed by consecutive 0s (host identifier).',
          'Example: 255.255.255.0 = 11111111.11111111.11111111.00000000.',
        ],
      },
      {
        title: 'Reserved IP Addresses',
        points: [
          'NOT assigned to individual devices on the public Internet.',
          'Used for: private networks, testing (e.g., 127.0.0.1 loopback), multicast, and broadcast communications.',
        ],
      },
    ],
  },
  {
    id: 'n5-08',
    badge: 'Slides 15–16 · CIDR & Network Address',
    title: 'Classful vs Classless Addressing (CIDR & VLSM)',
    splitCards: [
      {
        title: 'Classful vs Classless (CIDR)',
        points: [
          'Classful: fixed A–E classes — inflexible & inefficient.',
          'Classless / CIDR (Classless Inter-Domain Routing, 1993): efficient allocation, supports VLSM (Variable-Length Subnet Masks).',
          'Format: a.b.c.d/x (slash notation).',
        ],
      },
      {
        title: '4 Network Address Properties',
        points: [
          'Defines the network itself to the rest of the Internet.',
          '1. All host-ID bits are 0s.',
          '2. It is the FIRST address in the block.',
          '3. It CANNOT be assigned to a host.',
          '4. Reveals the class of the address.',
        ],
      },
    ],
  },
  {
    id: 'n5-09',
    badge: 'Slide 17 · Subnetting vs Supernetting',
    title: 'Subnetting vs Supernetting (Route Aggregation)',
    splitCards: [
      {
        title: 'Subnetting',
        points: [
          'Dividing a LARGER network into smaller, manageable subnets.',
          'Improves performance, enhances security, efficient IP usage.',
          'Reduces congestion and isolates network issues.',
        ],
      },
      {
        title: 'Supernetting',
        points: [
          'Combining multiple SMALLER networks into a larger one.',
          'Also called route aggregation or prefix aggregation.',
          'Reduces routing table size → more efficient routing.',
        ],
      },
    ],
  },
  {
    id: 'net5-subnet',
    badge: 'Slides 18–20 · Interactive Calculator',
    title: 'Subnetting Worked Math: /26 & /22 (Typos Fixed!)',
    summary: 'Switch between Example 1 (192.168.10.0/26) and Example 2 (172.16.0.0/22 for 1,000 hosts) to inspect every corrected block!',
  },
  {
    id: 'n5-11',
    badge: 'Slides 19–20 · Exact Fixes',
    title: 'Important Corrections in Lecture Subnet Examples',
    tables: [
      {
        headers: ['Slide & Mistake in Lecture PDF', 'Corrected Exact Value'],
        rows: [
          ['Slide 19 · 3rd block broadcast written 192.168.10.192', '192.168.10.191 (192 is start of 4th block!)'],
          ['Slide 20 · 2¹⁰ = 1020 − 2 = 118 hosts', '2¹⁰ = 1,024 − 2 = 1,022 usable hosts per subnet!'],
          ['Slide 20 · 2nd block broadcast written 172.16.3.255', '172.16.7.255 (block covers 172.16.4.0 – 7.255)'],
          ['Slide 20 · New prefix / mask omitted', '16 + 6 = /22 · Mask = 255.255.252.0 · Block = 4'],
        ],
      },
    ],
  },
  {
    id: 'n5-12',
    badge: 'Slide 21 · IPv6',
    title: 'IPv6 (Internet Protocol Version 6) — Gap Filled',
    summary: 'Latest IP version designed to overcome IPv4 limitations.',
    keyPoints: [
      'Expanded Address Space: 128-bit addresses → approximately 3.4 × 10³⁸ (2¹²⁸) unique addresses (gap filled!).',
      'Simplified Header Structure: streamlined fixed header size of 40 bytes for faster processing.',
      'Enhanced Security: built-in IPsec (Internet Protocol Security) for integrity & confidentiality.',
    ],
  },
  {
    id: 'n5-13',
    badge: 'Slides 22–25 · ICMP Errors',
    title: 'ICMP (Internet Control Message Protocol) — 5 Error Types',
    summary: 'Transmits status and error messages between network stations (e.g., "Page cannot be displayed"). Note: Slide 22 swapped words as "Internet Message Control Protocol".',
    tables: [
      {
        headers: ['Error Message', 'When Sent'],
        rows: [
          ['1. Destination Unreachable', 'Router cannot route datagram (sent by router or destination host).'],
          ['2. Source Quench', 'Buffer overflow / congestion — tells sender packet was dropped & to slow down.'],
          ['3. Time Exceeded', 'TTL (Time To Live) hits 0 in loop, OR not all fragments arrive within time limit.'],
          ['4. Parameter Problem', 'Ambiguous or missing value in datagram header → discarded & notified.'],
          ['5. Redirection', 'Host sent packet to wrong router; router forwards it & tells host to update table.'],
        ],
      },
    ],
  },
  {
    id: 'n5-14',
    badge: 'Slides 26–28 · ICMP Queries',
    title: 'ICMP Query Messages (4 Diagnostic Pairs)',
    summary: 'Encapsulated inside an IP packet, which is encapsulated inside a Data Link frame.',
    tables: [
      {
        headers: ['Query Pair', 'Purpose'],
        rows: [
          ['1. Echo Request & Reply', 'Diagnostic check using ping command (tests reachability).'],
          ['2. Timestamp Request & Reply', 'Determines RTT (Round-Trip Time) & synchronizes clocks.'],
          ['3. Address-Mask Request & Reply', 'Host knows its IP but learns its subnet mask from router (unicast or broadcast).'],
          ['4. Router Solicitation & Advertisement', 'Host finds local routers & checks if alive (routers also advertise periodically).'],
        ],
      },
    ],
  },
  {
    id: 'n5-15',
    badge: 'Slide 29 · IGMP',
    title: 'IGMP (Internet Group Management Protocol)',
    summary: 'Involved in multicasting — NOT a multicast routing protocol; it manages GROUP MEMBERSHIP.',
    keyPoints: [
      'Gives multicast routers membership status of connected hosts/routers.',
      'Without IGMP, routers would broadcast thousands of multicast packets, wasting bandwidth & creating traffic.',
      'Helps maintain a list of groups with at least one loyal member.',
    ],
  },
  {
    id: 'net5-arp',
    badge: 'Slides 30–32 · Interactive Flow',
    title: 'ARP (Address Resolution Protocol) vs RARP',
    summary: 'Toggle ARP (Logical IP → Physical MAC) vs RARP (Physical MAC → Logical IP) and click Next Step!',
  },
  {
    id: 'n5-17',
    badge: 'Slides 30–32 · Details',
    title: 'ARP vs RARP Key Exam Rules',
    splitCards: [
      {
        title: 'ARP (IP → MAC)',
        points: [
          'ARP Query packet is BROADCAST to everyone on the LAN.',
          'Only intended recipient sends back ARP Response (contains its IP & MAC).',
          'ARP Reply is UNICAST directly to the inquirer.',
        ],
      },
      {
        title: 'RARP (MAC → IP)',
        points: [
          'Used when host knows its physical address (MAC) but needs its IP.',
          '2 cases: (1) Just booted (reads NIC MAC); (2) Organization assigns IPs on demand.',
          'RARP request is broadcast; RARP server replies.',
        ],
      },
    ],
  },
  {
    id: 'n5-18',
    badge: 'Slides 33–35 · NAT',
    title: 'NAT (Network Address Translation) & Private Ranges',
    summary: 'Translates internal private addresses into one or more public addresses on the border/edge router connecting to the ISP.',
    tables: [
      {
        headers: ['Class', 'Private IP Range'],
        rows: [
          ['Class A', '10.0.0.0 – 10.255.255.255'],
          ['Class B', '172.16.0.0 – 172.31.255.255'],
          ['Class C', '192.168.0.0 – 192.168.255.255'],
        ],
      },
    ],
    callout: {
      tone: 'tip',
      title: '4 NAT Address Terms',
      content: 'Inside (company device being translated) · Outside (destination device) · Local (appears on inside network) · Global (appears on outside network). Benefits: saves public IPs, many employees share few publics, adds security by hiding internal IPs.',
    },
  },
  {
    id: 'net5-nat',
    badge: 'Slides 36–38 · Interactive Switcher',
    title: 'Static NAT vs Dynamic NAT vs PAT (Port Address Translation)',
    summary: 'Toggle each NAT mode to compare 1:1, pool-based, and many:1 port overloading (65,536 total ports)!',
  },
  {
    id: 'n5-20',
    badge: 'Slides 39–40 · Routing & AD',
    title: 'Routing, Load Balancing & AD (Administrative Distance)',
    summary: 'Router directs messages between networks. Equal-cost paths → Load Balancing. Multiple configured protocols → lowest AD wins (more trustworthy!).',
    tables: [
      {
        headers: ['Route Source', 'AD', 'Route Source', 'AD'],
        rows: [
          ['Connected', '0', 'IGRP', '100'],
          ['Static', '1', 'OSPF', '110'],
          ['EIGRP summary route', '5', 'IS-IS', '115'],
          ['External BGP', '20', 'RIP (Slide 50)', '120'],
          ['Internal EIGRP', '90', 'External EIGRP / Int BGP', '170 / 200'],
        ],
      },
    ],
  },
  {
    id: 'n5-21',
    badge: 'Slides 41–43 · Routing Table & Static',
    title: 'Routing Table & Static Route Configuration',
    summary: 'Routing Table is stored in RAM (holds Directly Connected [prefix C], Remote Routes, Next-hop). Viewed with: show ip route.',
    keyPoints: [
      'Two ways to learn remote networks: Manually (Static) or Dynamically (Routing Protocols).',
      'Static advantages: Better security (not advertised), less bandwidth & CPU cycles, known path.',
      'Add static route: ip route [destination_network] [subnet_mask] [next-hop IP | exit-interface]',
      'Remove static route: no ip route [destination_network] [subnet_mask] [next-hop IP | exit-interface]',
    ],
  },
  {
    id: 'n5-22',
    badge: 'Slides 44–49 · Dynamic Routing',
    title: 'Distance Vector vs Link-State Routing Protocols',
    summary: 'Dynamic routing automatically adapts to link failures without admin intervention. When all routers update tables to match, the network has converged.',
    splitCards: [
      {
        title: 'Distance Vector (RIP, IGRP, EIGRP)',
        points: [
          'Passes periodic routing table copies neighbor-to-neighbor.',
          'Distance = how far; Vector = which direction.',
          'Not aware of full topology; periodic broadcasts consume bandwidth & CPU.',
          'RIPv2 & EIGRP use multicast; EIGRP updates only on change.',
        ],
      },
      {
        title: 'Link-State (OSPF, IS-IS)',
        points: [
          'Hierarchical design — scales well for large enterprise & ISPs.',
          'Does NOT flood entire routing table periodically.',
          'After convergence, sends updates ONLY when topology changes (e.g., link down).',
        ],
      },
    ],
  },
  {
    id: 'n5-23',
    badge: 'Slides 50–53 · RIP',
    title: 'RIP (Routing Information Protocol) — v1 vs v2 & CLI Fix',
    keyPoints: [
      'First distance-vector protocol; uses Bellman-Ford algorithm, hop-count metric (max 15 hops; 16 = unreachable).',
      'Default update every 30 seconds over UDP port 520 · AD = 120.',
      'RIPv1 = classful, broadcasts to 255.255.255.255 · RIPv2 = classless, multicasts to 224.0.0.9 (saves bandwidth!), can disable auto-summarization.',
      'CLI (Slide 52 FIX!): Router(config)# router rip → Router(config-router)# version 2 → Router(config-router)# network [address].',
      'Verify: show ip protocols · show ip route · show ip rip database · debug ip rip / undebug all.',
    ],
  },
  {
    id: 'n5-24',
    badge: 'Slides 54–58 · EIGRP',
    title: 'EIGRP (Enhanced Interior Gateway Routing Protocol)',
    summary: 'Advanced Cisco-friendly protocol overcoming RIP limits. Goals: loop-free routing & rapid convergence via DUAL (Diffusing Update Algorithm).',
    keyPoints: [
      'Max hop count: 255 (supports large networks).',
      '3 interconnected tables in RAM: (1) Neighbor table (directly connected neighbors + interface), (2) Topology table (all learned routes, up to 4 loop-free paths for load balancing), (3) Routing table (best paths only).',
      'Routing table codes: D = internal EIGRP · D EX = external routes from other protocols.',
      'Config: R1(config)# router eigrp <AS 1–65535> → R1(config-router)# network <address>.',
    ],
  },
  {
    id: 'n5-25',
    badge: 'Slides 59–60 · OSPF',
    title: 'OSPF (Open Shortest Path First) — DR & BDR Election',
    summary: 'Link-state protocol dividing networks into areas for scalability. Advertises status using LSAs (Link State Advertisements) & computes shortest-path tree with Dijkstra’s (SPF) Algorithm.',
    keyPoints: [
      'DR (Designated Router): receives LSAs from neighbors and relays to all others (reduces update traffic & overhead).',
      'BDR (Backup Designated Router): takes over if DR fails.',
      'Priority: default = 1, max = 255, value 0 = ineligible. Command: ip ospf priority <number>.',
      'Election rule (clarified!): highest OSPF Priority wins first; highest Router ID breaks ties (2nd highest = BDR).',
    ],
  },
  {
    id: 'net5-ospf',
    badge: 'Slides 61–62 · Interactive Hierarchy',
    title: 'OSPF Two-Layer Areas, ABR & ASBR',
    summary: 'Click Next Step to reveal Area 0 (Backbone), ABRs (Area Border Routers), and ASBR (Autonomous System Border Router)!',
  },
  {
    id: 'n5-27',
    badge: 'Slide 63 · OSPF CLI & Wildcard Math',
    title: 'OSPF Configuration & Wildcard Mask Formula',
    summary: 'Wildcard mask is the INVERSE of the subnet mask — subtract subnet mask FROM 255.255.255.255 (Slide 63 grammar clarified).',
    flow: {
      steps: [
        { label: 'Step 1: Enable', detail: 'Router(config)# router ospf <process-id 1–65535>' },
        { label: 'Wildcard Math', detail: '255.255.255.255 − 255.255.255.0 = 0.0.0.255' },
        { label: 'Step 2: Advertise', detail: 'Router(config-router)# network 192.168.10.0 0.0.0.255 area 0' },
      ],
    },
  },
  {
    id: 'n5-28',
    badge: 'Slide 64 · BGP',
    title: 'BGP (Border Gateway Protocol) — Exterior Routing',
    summary: 'Most common exterior routing protocol (EGP) on the Internet today — exchanges reachability between Autonomous Systems (AS).',
    keyPoints: [
      'Step 1 — Enable BGP with AS number: router bgp [AS number]',
      'Step 2 — Identify ISP neighbor: neighbor [IP Address] remote-as [AS number]',
      'Step 3 — Advertise internal route: network [network address]',
    ],
  },
];

interface QDef {
  text: string;
  options?: [string, string, string, string];
  answer: string;
  explanation: string;
  hints: [string, string, string];
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

const CH5_MCQS: QDef[] = [
  { text: 'Layer 3 of the OSI model is called the:', options: ['Data Link Layer', 'Network Layer', 'Transport Layer', 'Physical Layer'], answer: 'B', explanation: 'Layer 3 in the OSI model is the Network layer, responsible for logical addressing, sub-networks, and routing.', hints: ['Above Data Link (Layer 2).', 'Uses IP addresses & routers.', 'Starts with N.'], difficulty: 'EASY' },
  { text: 'Network (IP) addresses are always:', options: ['Physical and burned into the NIC', 'Logical, software-based addresses that can be changed by configuration', 'Fixed at the factory forever', 'Only 8 bits long'], answer: 'B', explanation: 'Network addresses are logical, software-based addresses that administrators can modify by configuration.', hints: ['Contrast with MAC addresses.', 'Software-based.', 'Starts with L.'], difficulty: 'EASY' },
  { text: 'Which type of network address is destined to the NEAREST host among a group?', options: ['Unicast', 'Multicast', 'Broadcast', 'Anycast'], answer: 'D', explanation: 'Unicast = one host; Multicast = group; Broadcast = all; Anycast = nearest one.', hints: ['Not all, not a specific one.', 'Finds the closest member.', 'Starts with A.'], difficulty: 'MEDIUM' },
  { text: 'How many bits and bytes is an IPv4 address?', options: ['16 bits (2 bytes)', '32 bits (4 bytes)', '64 bits (8 bytes)', '128 bits (16 bytes)'], answer: 'B', explanation: 'IPv4 is a 32-bit (4-byte / 4-octet) addressing scheme.', hints: ['Four octets separated by dots.', '4 × 8 bits.', 'Half of 64.'], difficulty: 'EASY' },
  { text: 'What is the decimal value of the binary octet 00100111?', options: ['35', '39', '47', '63'], answer: 'B', explanation: '00100111 = 32 + 4 + 2 + 1 = 39 (from Slide 7).', hints: ['Weights: 128 64 32 16 8 4 2 1.', 'Add weights where bit = 1.', '32 + 4 + 2 + 1.'], difficulty: 'MEDIUM' },
  { text: 'If all 8 bits in an IPv4 octet are 1s (11111111), what is its decimal value?', options: ['128', '254', '255', '256'], answer: 'C', explanation: '128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.', hints: ['Maximum value of one octet.', '2⁸ − 1.', 'One less than 256.'], difficulty: 'EASY' },
  { text: 'What is the dotted-decimal form of 11000000.10101000.00000001.00000101?', options: ['192.168.1.5', '172.16.1.5', '192.160.1.5', '192.168.1.6'], answer: 'A', explanation: '128+64=192, 128+32+8=168, 1=1, 4+1=5 → 192.168.1.5 (Slide 8).', hints: ['First octet: 128 + 64.', 'Second octet: 128 + 32 + 8.', 'Last octet: 4 + 1.'], difficulty: 'MEDIUM' },
  { text: 'What is the default subnet mask and leading bit pattern of a Class A network?', options: ['255.255.0.0; starts with 10', '255.0.0.0; starts with 0', '255.255.255.0; starts with 110', '255.0.0.0; starts with 1110'], answer: 'B', explanation: 'Class A fixes the first 8 bits (255.0.0.0 /8) and starts with leading bit 0 (1–127 usable range).', hints: ['Only one octet for network.', 'Smallest leading bit.', 'First bit = 0.'], difficulty: 'EASY' },
  { text: 'How many usable host addresses are available in a single Class A network?', options: ['254', '65,534', '16,777,214 (2²⁴ − 2)', '126'], answer: 'C', explanation: 'Class A has 24 host bits → 2²⁴ − 2 = 16,777,214 usable hosts (excluding all-0s network & all-1s broadcast).', hints: ['3 octets = 24 bits.', 'Subtract 2 for network & broadcast.', 'Over 16 million.'], difficulty: 'MEDIUM' },
  { text: 'What are the first 2 bits and default subnet mask of a Class B network?', options: ['0; 255.0.0.0', '10; 255.255.0.0', '110; 255.255.255.0', '1110; none'], answer: 'B', explanation: 'Class B starts with 10 (range 128–191) and has default mask 255.255.0.0 (/16).', hints: ['Two octets for network.', '10xxxxxx.', '16-bit mask.'], difficulty: 'EASY' },
  { text: 'How many usable hosts can a Class B network hold?', options: ['254', '16,384', '65,534 (2¹⁶ − 2)', '65,536 (2¹⁶)'], answer: 'C', explanation: 'Total addresses = 2¹⁶ = 65,536; subtracting network & broadcast leaves 65,534 usable hosts.', hints: ['16 host bits.', 'Total is 65,536.', 'Subtract 2 invalid host IDs.'], difficulty: 'MEDIUM' },
  { text: 'Class C networks start with which 3 leading bits and have how many usable hosts per network?', options: ['110; 254 hosts (2⁸ − 2)', '10; 65,534 hosts', '110; 255 hosts', '1110; 254 hosts'], answer: 'A', explanation: 'Correction of Slide 12: 2⁸ = 256 total, minus 2 = 254 usable hosts. Leading bits are 110 (range 192–223).', hints: ['Three network octets, one host octet.', '256 − 2.', 'Leading bits 110.'], difficulty: 'MEDIUM' },
  { text: 'Which IPv4 address classes are reserved for Multicast and Experimental use respectively?', options: ['A and B', 'C and D', 'D and E', 'B and E'], answer: 'C', explanation: 'Classes A, B, C are commercial host addresses; Class D (224–239) is multicast; Class E (240–255) is experimental.', hints: ['Last two classes.', '224–239 and 240–255.', 'D then E.'], difficulty: 'EASY' },
  { text: 'In a binary subnet mask, what do consecutive 1s and consecutive 0s indicate?', options: ['1s = host ID; 0s = network prefix', '1s = network prefix; 0s = host identifier', '1s = broadcast; 0s = gateway', '1s = MAC; 0s = port'], answer: 'B', explanation: 'Ones mark the network prefix bits; zeros mark the host identifier bits.', hints: ['Network comes first (left).', 'Prefix = 1s.', 'Host = 0s.'], difficulty: 'EASY' },
  { text: 'Classless Inter-Domain Routing (CIDR) was introduced in 1993 to support:', options: ['Fixed A–E classes only', 'VLSM (Variable-Length Subnet Masks) for flexible, efficient IP allocation', 'Token Ring frames', 'Only IPv6'], answer: 'B', explanation: 'CIDR replaces inflexible classful boundaries and allows VLSM using slash notation a.b.c.d/x.', hints: ['More flexible than classful.', 'Four-letter acronym V_SM.', 'Variable-Length Subnet Masks.'], difficulty: 'EASY' },
  { text: 'Which statement is TRUE about a network address?', options: ['All host-ID bits are 1s', 'It is the last address in a block', 'All host-ID bits are 0s, it is the first address in the block, and it cannot be assigned to a host', 'It is used only for broadcast'], answer: 'C', explanation: 'A network address has all host bits set to 0, is the first address in the block, and cannot be assigned to any host.', hints: ['Defines the network itself.', 'First address in the block.', 'Cannot be assigned to a PC.'], difficulty: 'EASY' },
  { text: 'What is Supernetting (route/prefix aggregation)?', options: ['Splitting one network into smaller subnets', 'Combining multiple smaller networks into a larger one to shrink routing tables', 'Assigning private IPs dynamically', 'Blocking multicast traffic'], answer: 'B', explanation: 'Supernetting aggregates multiple smaller prefixes into a larger one, reducing routing table size.', hints: ['Opposite of subnetting.', 'Makes routing tables smaller.', 'Route aggregation.'], difficulty: 'EASY' },
  { text: 'For 192.168.1.75/26 (borrowed 2 host bits from /24), what is the subnet mask, number of subnets, and usable hosts per subnet?', options: ['255.255.255.128; 2 subnets; 126 hosts', '255.255.255.192; 4 subnets; 62 hosts', '255.255.255.224; 8 subnets; 30 hosts', '255.255.255.240; 16 subnets; 14 hosts'], answer: 'B', explanation: '2 borrowed bits = 2² = 4 subnets; 6 host bits left = 2⁶ − 2 = 62 usable hosts; 128+64 = 192 → 255.255.255.192.', hints: ['26 − 24 = 2 borrowed bits.', '2² subnets, 2⁶−2 hosts.', '128 + 64 = 192.'], difficulty: 'HARD' },
  { text: 'In 192.168.10.0/26, what is the CORRECT broadcast address of the THIRD block (192.168.10.128/26)?', options: ['192.168.10.192', '192.168.10.191', '192.168.10.190', '192.168.10.255'], answer: 'B', explanation: 'Block size is 64: blocks are 0–63, 64–127, 128–191, 192–255. So the 3rd block broadcast is 192.168.10.191 (fixing Slide 19 typo .192!).', hints: ['Block size = 64.', '128 + 64 − 1.', '192 is the NEXT network address.'], difficulty: 'HARD' },
  { text: 'When subnetting 172.16.0.0/16 for at least 1,000 hosts per subnet (/22), how many subnets and usable hosts per subnet are created?', options: ['64 subnets; 118 usable hosts', '64 subnets; 1,022 usable hosts', '32 subnets; 2,046 usable hosts', '16 subnets; 4,094 usable hosts'], answer: 'B', explanation: 'Fixing Slide 20 math error: 10 host bits give 2¹⁰ = 1,024 total − 2 = 1,022 usable hosts. 6 borrowed bits give 2⁶ = 64 subnets!', hints: ['Need 2^h − 2 ≥ 1000 → h = 10.', '2¹⁰ = 1,024.', '1,024 − 2 = 1,022.'], difficulty: 'HARD' },
  { text: 'What is the CORRECT subnet mask and broadcast address of the 2nd subnet (172.16.4.0/22) when subnetting 172.16.0.0/16 with block size 4?', options: ['255.255.252.0; 172.16.7.255', '255.255.252.0; 172.16.3.255', '255.255.255.0; 172.16.4.255', '255.255.248.0; 172.16.7.255'], answer: 'A', explanation: 'Fixing Slide 20 typo: 2nd subnet starts at 172.16.4.0 and ends at 172.16.7.255 (next subnet is 172.16.8.0). Mask = 255.255.252.0.', hints: ['Block size = 4 in 3rd octet.', '4 + 4 − 1 = 7.', 'Ends in .255.'], difficulty: 'HARD' },
  { text: 'How large is an IPv6 address and its fixed header size?', options: ['32-bit address; 20-byte header', '64-bit address; 32-byte header', '128-bit address; 40-byte fixed header', '256-bit address; 60-byte header'], answer: 'C', explanation: 'IPv6 uses 128-bit addresses (~3.4 × 10³⁸) and a streamlined fixed 40-byte header.', hints: ['Four times IPv4 bits.', '32 × 4 = 128.', '40-byte header.'], difficulty: 'EASY' },
  { text: 'Which security protocol is fundamentally built into IPv6?', options: ['RIPv1', 'IPsec (Internet Protocol Security)', 'WEP', 'ALOHA'], answer: 'B', explanation: 'IPv6 incorporates IPsec as a fundamental component for data integrity and confidentiality.', hints: ['IP + Security.', 'Starts with IP.', 'Five letters.'], difficulty: 'EASY' },
  { text: 'What is the standard name and role of ICMP?', options: ['Internet Control Message Protocol — transmits status & error messages between stations', 'Internet Connection Management Protocol — assigns MAC addresses', 'Internal Control MAC Protocol — routes BGP traffic', 'Internet Core Multicast Protocol — replaces IP'], answer: 'A', explanation: 'ICMP (Internet Control Message Protocol; note Slide 22 swapped word order) reports errors and diagnostic queries.', hints: ['Used by ping.', 'Reports "Destination unreachable".', 'Control Message Protocol.'], difficulty: 'EASY' },
  { text: 'Which ICMP error message warns a sender that a router discarded packets due to congestion and the sender should slow down?', options: ['Destination Unreachable', 'Source Quench', 'Parameter Problem', 'Redirection'], answer: 'B', explanation: 'Source Quench informs the source that a datagram was discarded due to congestion and advises it to slow down (quench).', hints: ['Literally means "slow down".', 'Triggered by full router queue.', 'Two words: Source ____.'], difficulty: 'EASY' },
  { text: 'When is an ICMP Time Exceeded message generated?', options: ['When TTL reaches 0 OR when all fragments do not arrive within the time limit', 'When a host boots without an IP', 'When ARP cache expires', 'When a password is wrong'], answer: 'A', explanation: 'Time Exceeded is sent both when TTL decrements to 0 (routing loop protection) and when reassembly fragments time out.', hints: ['Two cases in Slides 24–25.', 'Involves TTL = 0.', 'Fragment reassembly timeout.'], difficulty: 'MEDIUM' },
  { text: 'Which ICMP error message tells a host that it sent a packet to the wrong router and should update its routing table?', options: ['Source Quench', 'Redirection', 'Parameter Problem', 'Timestamp Reply'], answer: 'B', explanation: 'When a host sends a packet to its default router instead of a better router, the router forwards it and sends an ICMP Redirection message.', hints: ['Redirects the host.', 'Helps hosts using static routing.', 'Starts with R.'], difficulty: 'EASY' },
  { text: 'Which ICMP query message pair is used by the ping command?', options: ['Timestamp Request & Reply', 'Echo Request & Reply', 'Address-Mask Request & Reply', 'Router Solicitation & Advertisement'], answer: 'B', explanation: 'ping uses Echo Request and Echo Reply messages to verify reachability between two hosts or routers.', hints: ['Like shouting into a cave.', 'Diagnostic connectivity test.', 'Echo ____.'], difficulty: 'EASY' },
  { text: 'What is the purpose of ICMP Timestamp Request and Reply?', options: ['To find a subnet mask', 'To determine round-trip time (RTT) and synchronize clocks between two machines', 'To elect a DR', 'To detect cable faults'], answer: 'B', explanation: 'Timestamp Request & Reply measure RTT for an IP datagram and can synchronize clocks between two machines.', hints: ['Measures time.', 'RTT & clock sync.', 'Contains the word Time.'], difficulty: 'EASY' },
  { text: 'What is the exact role of IGMP (Internet Group Management Protocol)?', options: ['It is a multicast routing protocol', 'It manages multicast group membership for multicast routers', 'It translates private IPs to public IPs', 'It assigns IP addresses at boot'], answer: 'B', explanation: 'IGMP is NOT a multicast routing protocol; it informs multicast routers which groups have at least one loyal member.', hints: ['Prevents broadcasting all multicast traffic.', 'Group membership.', 'Not a routing protocol!'], difficulty: 'MEDIUM' },
  { text: 'How are ARP Query and ARP Reply packets sent across a local network?', options: ['Both are unicast', 'Both are broadcast', 'Query is BROADCAST; Reply is UNICAST', 'Query is UNICAST; Reply is BROADCAST'], answer: 'C', explanation: 'Every host receives the broadcast ARP query, but only the matching IP owner sends a unicast ARP reply directly back.', hints: ['Sender doesn’t know the target MAC yet.', 'Responder DOES know sender’s MAC.', 'Broadcast then Unicast.'], difficulty: 'MEDIUM' },
  { text: 'When is RARP (Reverse Address Resolution Protocol) used?', options: ['When a host knows its IP and needs its MAC', 'When a host knows its physical (MAC) address and needs its logical (IP) address', 'When translating public to private IPs', 'When pinging an external server'], answer: 'B', explanation: 'RARP resolves MAC → IP (e.g., when a station just booted or an org assigns IPs on demand).', hints: ['Reverse of ARP.', 'MAC → IP.', 'Diskless/booted station.'], difficulty: 'EASY' },
  { text: 'Which of the following is the Class B private IP address range?', options: ['10.0.0.0 – 10.255.255.255', '172.16.0.0 – 172.31.255.255', '192.168.0.0 – 192.168.255.255', '224.0.0.0 – 239.255.255.255'], answer: 'B', explanation: 'Private ranges: Class A 10.0.0.0–10.255.255.255; Class B 172.16.0.0–172.31.255.255; Class C 192.168.0.0–192.168.255.255.', hints: ['Starts with 172.', 'Goes from .16 to .31.', 'Middle private range.'], difficulty: 'EASY' },
  { text: 'In NAT terminology, what is the "Inside address"?', options: ['IP address of the external destination server', 'Address of the company network device that is being translated by NAT', 'Any address on the ISP side', 'A multicast address'], answer: 'B', explanation: 'Inside = device in the company network being translated; Outside = destination; Local = inside side; Global = outside side.', hints: ['Company’s internal host.', 'Being translated by NAT.', 'Contrast with Outside.'], difficulty: 'MEDIUM' },
  { text: 'Which NAT type permanently maps one internal host to one fixed public IP (one-to-one)?', options: ['Dynamic NAT', 'Static NAT', 'PAT (NAT Overload)', 'RARP'], answer: 'B', explanation: 'Static NAT provides permanent one-to-one mapping between an inside local and inside global IP.', hints: ['Never changes.', 'One-to-one.', 'Not pool-based.'], difficulty: 'EASY' },
  { text: 'Which NAT variation dynamically translates MULTIPLE inside local addresses to a SINGLE public IP using unique port numbers?', options: ['Static NAT', 'Dynamic NAT', 'PAT (Port Address Translation / NAT Overload)', 'ICMP Redirection'], answer: 'C', explanation: 'PAT translates inside IP + unique source port combinations to a single public IP (over 65,000 / 65,536 total ports).', hints: ['Also called NAT Overload.', 'Uses unique port numbers.', 'Three letters P_T.'], difficulty: 'EASY' },
  { text: 'When a router has multiple configured paths to a destination from different routing sources, which path is installed in the routing table?', options: ['The one with the HIGHEST AD', 'The one with the LOWEST Administrative Distance (AD)', 'The newest route only', 'The one with the fewest characters'], answer: 'B', explanation: 'AD measures trustworthiness of a route source — the LOWER the AD, the more trustworthy the route.', hints: ['Connected = 0 is best.', 'Lower = more trusted.', 'Lowest AD wins.'], difficulty: 'EASY' },
  { text: 'Which Administrative Distance values match Connected, Static, OSPF, and RIP?', options: ['0, 1, 110, 120', '1, 0, 120, 110', '0, 90, 110, 170', '0, 1, 90, 200'], answer: 'A', explanation: 'From Slides 40 & 50: Connected = 0, Static = 1, EIGRP internal = 90, OSPF = 110, RIP = 120, External BGP = 20.', hints: ['Connected is always 0.', 'Static is 1.', 'OSPF 110, RIP 120.'], difficulty: 'MEDIUM' },
  { text: 'Which Cisco IOS command displays the contents of the routing table (stored in RAM)?', options: ['show mac address-table', 'show ip route', 'show version', 'debug ip rip'], answer: 'B', explanation: 'show ip route displays directly connected (prefix C), remote routes, and next-hop associations.', hints: ['Starts with show ip.', 'Three words.', 'Displays routes.'], difficulty: 'EASY' },
  { text: 'What is the correct Cisco IOS syntax to add a static route?', options: ['static [dest] [mask]', 'ip route [destination_network] [subnet_mask] [next hop IP/exit interface]', 'router static [dest]', 'network [dest] area 0'], answer: 'B', explanation: 'Format: ip route [destination_network] [subnet_mask] [next hop IP/exit interface]. Remove with prefix "no".', hints: ['Starts with ip route.', 'Needs dest, mask, next hop.', 'No "router" prefix.'], difficulty: 'MEDIUM' },
  { text: 'When all routers in a network have updated their routing tables to reflect a topology change, the routers are said to have:', options: ['Fragmented', 'Converged', 'Flooded', 'Blocked'], answer: 'B', explanation: 'Convergence occurs when every router agrees on the updated network topology in its routing table.', hints: ['Means coming together to agreement.', 'Starts with C.', 'Key goal of EIGRP & OSPF.'], difficulty: 'EASY' },
  { text: 'Which algorithm and maximum hop count does RIP (Routing Information Protocol) use?', options: ['Dijkstra; 255 hops', 'Bellman-Ford; 15 hops maximum', 'DUAL; 100 hops', 'SPF; 50 hops'], answer: 'B', explanation: 'RIP uses Bellman-Ford, hop-count metric, max 15 hops (16 = unreachable), 30s updates over UDP port 520, AD 120.', hints: ['Not Dijkstra or DUAL.', 'Two hyphenated names.', 'Max 15 hops.'], difficulty: 'MEDIUM' },
  { text: 'Which addresses do RIPv1 and RIPv2 send routing updates to?', options: ['Both broadcast to 255.255.255.255', 'RIPv1 broadcasts to 255.255.255.255; RIPv2 multicasts to 224.0.0.9', 'RIPv1 multicasts to 224.0.0.5; RIPv2 broadcasts', 'Both use TCP port 520'], answer: 'B', explanation: 'RIPv1 broadcasts to 255.255.255.255; RIPv2 (classless) multicasts to 224.0.0.9, consuming less bandwidth.', hints: ['v1 = broadcast, v2 = multicast.', '224.0.0.9.', 'Saves bandwidth.'], difficulty: 'MEDIUM' },
  { text: 'Which command sequence correctly enables RIP version 2 on a Cisco router?', options: ['Router(config)#version 2 → router rip', 'Router(config)#router rip → Router(config-router)#version 2 → network [address]', 'Router#ip rip version 2', 'Router(config-if)#version 2'], answer: 'B', explanation: 'Fixing Slide 52 mode typo: version 2 MUST be entered inside Router(config-router)# mode after "router rip".', hints: ['Enter router rip FIRST.', 'Mode becomes (config-router)#.', 'Then type version 2.'], difficulty: 'HARD' },
  { text: 'Which algorithm does EIGRP use to guarantee loop-free operation and rapid convergence?', options: ['Bellman-Ford', 'DUAL (Diffusing Update Algorithm)', 'Dijkstra SPF', 'CSMA/CD'], answer: 'B', explanation: 'EIGRP uses DUAL (Diffusing Update Algorithm), supports max 255 hops, and maintains 3 RAM tables.', hints: ['Four-letter acronym.', 'Guarantees loop-free paths.', 'Diffusing Update Algorithm.'], difficulty: 'EASY' },
  { text: 'What are the three interconnected tables maintained by EIGRP in RAM?', options: ['ARP, NAT, Routing', 'Neighbor, Topology, and Routing tables', 'MAC, IP, Port tables', 'Area, Link, Host tables'], answer: 'B', explanation: 'EIGRP maintains: Neighbor table (direct neighbors), Topology table (all learned routes, up to 4 loop-free), Routing table (best paths, labeled D / D EX).', hints: ['Direct peers + all routes + best paths.', 'N, T, R.', 'Topology identifies up to 4 paths.'], difficulty: 'EASY' },
  { text: 'Which algorithm and advertisement messages does OSPF use?', options: ['Bellman-Ford & rip updates', 'Dijkstra’s (SPF) Algorithm & LSAs (Link State Advertisements)', 'DUAL & hello frames', 'Random backoff & ACKs'], answer: 'B', explanation: 'OSPF is a link-state protocol using LSAs to advertise link status and Dijkstra’s Shortest Path First (SPF) algorithm.', hints: ['Shortest Path First.', 'Three-letter message L_A.', 'Named after Edsger Dijkstra.'], difficulty: 'MEDIUM' },
  { text: 'In OSPF DR/BDR election, what are the default, maximum, and ineligible priority values?', options: ['Default 0, max 100, ineligible 255', 'Default 1, max 255, ineligible 0', 'Default 10, max 120, ineligible 1', 'Default 100, max 255, ineligible 1'], answer: 'B', explanation: 'OSPF router priority defaults to 1, can be set up to 255 (ip ospf priority <number>), and 0 makes a router ineligible for DR/BDR.', hints: ['0 means cannot participate.', '1-byte max is 255.', 'Default is 1.'], difficulty: 'MEDIUM' },
  { text: 'In OSPF hierarchy, what is an ABR vs an ASBR?', options: ['ABR connects an area to Area 0 (backbone); ASBR connects OSPF to a different routing protocol like EIGRP', 'ABR is the backbone; ASBR is a host', 'Both do the exact same thing', 'ASBR connects non-backbone areas to Area 0'], answer: 'A', explanation: 'ABR = Area Border Router (area ↔ Area 0). ASBR = Autonomous System Border Router (OSPF ↔ external protocol like EIGRP).', hints: ['Area Border vs Autonomous System Border.', 'One stays inside OSPF.', 'One crosses to EIGRP/RIP/BGP.'], difficulty: 'MEDIUM' },
  { text: 'What is the OSPF wildcard mask for subnet mask 255.255.255.0, and which BGP command identifies an ISP neighbor?', options: ['0.0.0.255; neighbor [IP] remote-as [AS]', '255.255.255.0; peer [IP]', '0.0.255.255; router bgp [IP]', '0.0.0.0; network [AS]'], answer: 'A', explanation: 'Wildcard = 255.255.255.255 − 255.255.255.0 = 0.0.0.255. BGP neighbor command: neighbor [IP Address] remote-as [AS number].', hints: ['Subtract mask from all 255s.', 'Invert each octet.', 'neighbor ... remote-as ...'], difficulty: 'HARD' },
];

const CH5_BLANKS: QDef[] = [
  { text: 'Layer 3 of the OSI model is called the __________ layer.', answer: 'Network|network', explanation: 'The Network layer manages logical addressing, sub-networks, and routing.', hints: ['Between Data Link and Transport.', 'Starts with N.', 'Routers operate here.'] },
  { text: 'An IPv4 address consists of 4 numbers (octets) ranging from 0 to __________.', answer: '255', explanation: '8 bits all set to 1 equals 255.', hints: ['128+64+32+16+8+4+2+1.', '2⁸ − 1.', 'Largest 1-byte unsigned integer.'] },
  { text: 'The binary octet 00100111 equals __________ in decimal.', answer: '39', explanation: '32 + 4 + 2 + 1 = 39.', hints: ['Bit positions 32, 4, 2, 1 are ON.', '32 + 7.', 'Less than 40.'] },
  { text: 'The default subnet mask for a Class B address is __________.', answer: '255.255.0.0', explanation: 'Class B uses 16 bits (2 octets) for the network portion.', hints: ['Two 255s, two 0s.', '/16.', 'Between Class A and Class C masks.'] },
  { text: 'Class __________ IPv4 addresses are reserved for multicast use.', answer: 'D|d', explanation: 'Class D (224–239) is reserved for multicast; Class E (240–255) is experimental.', hints: ['Between C and E.', 'Single letter.', '224–239.'] },
  { text: 'CIDR stands for Classless __________ Routing.', answer: 'Inter-Domain|inter-domain|Interdomain', explanation: 'CIDR (Classless Inter-Domain Routing) was introduced in 1993 and allows VLSM.', hints: ['Two hyphenated words.', 'Between networks/domains.', 'I____-D____.'] },
  { text: 'Combining multiple smaller networks into a larger one to shrink routing tables is called __________.', answer: 'Supernetting|supernetting|route aggregation|prefix aggregation', explanation: 'Supernetting is the opposite of subnetting.', hints: ['Starts with Super-.', 'Opposite of subnetting.', 'Also called route aggregation.'] },
  { text: 'For 192.168.10.0/26, each subnet has __________ usable host addresses.', answer: '62', explanation: '6 host bits → 2⁶ − 2 = 64 − 2 = 62 usable hosts.', hints: ['2⁶ = 64 total.', 'Subtract 2 invalid IDs.', '64 − 2.'] },
  { text: 'When subnetting 172.16.0.0/16 for 1,000 hosts (/22), each subnet has __________ usable hosts.', answer: '1022|1,022', explanation: 'Fixed Slide 20 math: 2¹⁰ = 1,024 − 2 = 1,022 usable hosts.', hints: ['2¹⁰ = 1,024 total.', 'Subtract 2.', 'Fix to Slide 20 typo "118"!'] },
  { text: 'An IPv6 address is 128 bits long and uses a fixed header size of __________ bytes.', answer: '40', explanation: 'Streamlined 40-byte fixed header improves router processing efficiency.', hints: ['Double IPv4’s 20 bytes.', 'Multiple of 10.', '20 × 2.'] },
  { text: 'In ICMP, when a packet’s __________ value decrements to 0, a Time Exceeded message is sent.', answer: 'TTL|Time to Live|time to live|Time To Live', explanation: 'Each router decrements TTL by 1 to stop packets from looping forever.', hints: ['Three-letter acronym.', 'Prevents infinite routing loops.', 'Time To ____.'] },
  { text: 'The ping command relies on ICMP __________ Request and Reply messages.', answer: 'Echo|echo', explanation: 'Echo Request & Reply test reachability between hosts/routers.', hints: ['Four letters.', 'Bounces back from destination.', 'Echo ____.'] },
  { text: '__________ is the protocol that manages multicast group membership for multicast routers.', answer: 'IGMP|Internet Group Management Protocol', explanation: 'IGMP informs multicast routers which groups have loyal members.', hints: ['Four letters starting with I.', 'Not a routing protocol.', 'Group Management.'] },
  { text: 'An ARP request is broadcast, whereas an ARP reply is __________ directly to the inquirer.', answer: 'unicast|Unicast', explanation: 'Only the matching host responds directly using the sender’s MAC from the query.', hints: ['One-to-one delivery.', 'Opposite of broadcast.', 'Starts with U.'] },
  { text: 'PAT (Port Address Translation) is also referred to as NAT __________.', answer: 'Overload|overload', explanation: 'PAT translates multiple inside IPs to one public IP using unique ports.', hints: ['One word meaning heavily loaded.', 'Starts with O.', 'NAT ____.'] },
  { text: 'The trustworthiness of a route source in a router is measured by its __________ Distance (AD).', answer: 'Administrative|administrative', explanation: 'Lower AD = more trustworthy (Connected 0, Static 1, OSPF 110, RIP 120).', hints: ['First word of AD.', 'Starts with A.', 'Administrative ____.'] },
  { text: 'Directly connected routes appear in a Cisco routing table with the prefix __________.', answer: 'C', explanation: 'C = connected; D = internal EIGRP; D EX = external EIGRP.', hints: ['Single uppercase letter.', 'First letter of Connected.', 'C.'] },
  { text: 'RIP uses UDP port __________ and broadcasts/multicasts updates every 30 seconds.', answer: '520', explanation: 'RIPv1 broadcasts to 255.255.255.255; RIPv2 multicasts to 224.0.0.9 over UDP 520.', hints: ['Three digits.', '5_0.', 'Between 500 and 550.'] },
  { text: 'In OSPF, all non-backbone areas must directly connect to Area __________ (the backbone area).', answer: '0|zero', explanation: 'Area 0 sits at the top of OSPF’s two-layer hierarchy.', hints: ['Smallest area number.', 'Single digit.', 'Backbone area.'] },
  { text: 'To find the OSPF wildcard mask, subtract the subnet mask from __________.', answer: '255.255.255.255', explanation: 'Inverse mask = 255.255.255.255 − subnet mask (e.g., − 255.255.255.0 = 0.0.0.255).', hints: ['All four octets filled with 1s.', 'All 255s mask.', 'Four 255s separated by dots.'] },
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
        tags: [tag, 'networking', 'ch5'],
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
        tags: [tag, 'networking', 'ch5'],
        hints: {
          create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })),
        },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH5_MCQS.length !== 50 || CH5_BLANKS.length !== 20) {
    throw new Error(`Expected 50 MCQs & 20 Blanks, got ${CH5_MCQS.length} & ${CH5_BLANKS.length}`);
  }
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 5: Network Layer Introduction to IP Addressing';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'IPv4/IPv6, Subnetting, ICMP, IGMP, ARP/RARP, NAT/PAT, Static/Dynamic Routing, RIP, EIGRP, OSPF, BGP (all 65 slides + math fixes).',
        orderIndex: 5,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 5 · Network Layer Introduction to IP Addressing',
      subtitle: `${NET_CH5_SLIDES.length} interactive slides · exact wording + all math fixes`,
      estimatedMin: 45,
      sectionsJson: NET_CH5_SLIDES as never,
    },
    update: {
      title: 'Chapter 5 · Network Layer Introduction to IP Addressing',
      subtitle: `${NET_CH5_SLIDES.length} interactive slides · exact wording + all math fixes`,
      estimatedMin: 45,
      sectionsJson: NET_CH5_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH5_SLIDES.length} slides`);

  await seedQuestions(user.id, net.id, ch.id, 'net-ch5', CH5_MCQS, CH5_BLANKS);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
