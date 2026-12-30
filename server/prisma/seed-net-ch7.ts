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

const NET_CH7_SLIDES: NoteSection[] = [
  {
    id: 'n7-01',
    badge: 'Slide 1 · Overview',
    title: 'Chapter 7: Network Design Methodology & Hierarchical Design',
    summary: 'Complete coverage of Design Goals & Requirements, Systematic Methodology (Steps I–III), Top-Down vs Bottom-Up, PPDIOO Lifecycle, and Hierarchical 3-Layer Design.',
    flow: {
      steps: [
        { label: 'Goals & Requirements', detail: 'Scalability, Availability, Security, Manageability; Business, Functional, App & Technical.' },
        { label: 'Systematic Steps I–III', detail: 'Identify requirements (RFP/RFI) → Characterize existing network → Design topology.' },
        { label: 'Top-Down vs Bottom-Up', detail: 'Applications-first ("big picture") vs devices-first (high redesign risk).' },
        { label: 'PPDIOO Lifecycle', detail: 'Prepare, Plan, Design, Implement, Operate, Optimize.' },
        { label: 'Hierarchical 3 Layers', detail: 'Access, Distribution & Core + 5 key benefits.' },
      ],
    },
  },
  {
    id: 'n7-02',
    badge: 'Slide 2 · Scope',
    title: 'Network Design Overview',
    summary: 'Network design is the practice of planning and designing a communications network.',
    keyPoints: [
      'Starts with identifying business and technical requirements.',
      'Continues until just before the network implementation stage.',
      'Includes four core activities: network analysis, IP addressing, hardware selection, and implementation planning.',
    ],
  },
  {
    id: 'n7-03',
    badge: 'Slides 3–4 · Design Goals',
    title: 'Four Fundamental Network Design Goals',
    summary: 'Generally, there are four fundamental network design goals:',
    splitCards: [
      {
        title: 'Scalability & Availability',
        points: [
          'Scalability: can grow to include new user groups, remote sites, and support new applications without impacting existing users.',
          'Availability: delivers consistent, reliable performance 24/7. Failure of a single link should not significantly impact network performance.',
        ],
      },
      {
        title: 'Security & Manageability',
        points: [
          'Security: MUST be designed INTO the network — not added on after completion. Plan locations of security devices, filters, and firewalls.',
          'Manageability: available network staff must be able to manage and support it. A network that is too complex cannot function effectively.',
        ],
      },
    ],
  },
  {
    id: 'n7-04',
    badge: 'Slide 5 · Business Req',
    title: 'Business Requirements (Grammar Fixed)',
    summary: 'Most businesses actually have only a few requirements. (Fixed Slide 5 cut-off: "should reliably - reasonable response times".)',
    keyPoints: [
      'The network should stay up all the time.',
      'The network should perform reliably with reasonable response times.',
      'The network should be secure.',
      'The network should be easy to modify to adapt to network growth.',
      'Because failures occasionally occur, troubleshooting should be easy.',
    ],
  },
  {
    id: 'n7-05',
    badge: 'Slide 6 · Functional Req',
    title: 'Functional Requirements',
    summary: 'Compose the foundation of any system design because they define system and technology functions.',
    keyPoints: [
      'Identify what technologies or systems will deliver to the business from a technological point of view.',
      'Example (MPLS service provider): "The provider edge routers must send VoIP traffic over 10G fiber link."',
    ],
  },
  {
    id: 'n7-06',
    badge: 'Slides 7–8 · Application Req',
    title: 'Application Requirements & End-User Categories',
    summary: 'End users fall into three categories: Customers (e.g., bank customers), Internal users, and Business partners.',
    keyPoints: [
      'How much network traffic does the application require?',
      'What is the level of criticality of this application?',
      'Does it have any separation requirements to meet industry regulations and corporate security policies?',
      'What are the characteristics of the application?',
      'How long does it need after losing connectivity to reset its state or session?',
    ],
  },
  {
    id: 'n7-07',
    badge: 'Slides 9–10 · Technical Req',
    title: 'Technical Requirements',
    summary: 'To achieve functional and application requirements considering ultimate business goals, the design must cater to five items:',
    keyPoints: [
      'High availability: support critical traffic such as voice (e.g., redundant nodes).',
      'Quality of Service (QoS): improve users’ quality of experience.',
      'Security: optimize network security to accommodate the new design.',
      'Traffic isolation: meet information security requirements.',
      'Scalability: scalable network (WAN) design to support projected business growth.',
    ],
  },
  {
    id: 'n7-08',
    badge: 'Slide 11 · Traditional',
    title: 'Traditional Network Design',
    summary: 'Centered on the network analysis phase — effective only for static, slowly evolving networks.',
    keyPoints: [
      'Meeting with users to determine needs and applications.',
      'Estimating data traffic on each part of the network.',
      'Designing circuits needed to support traffic and obtaining cost estimates.',
      'Limitation: works well for static and slowly evolving networks, although costly and time-consuming.',
    ],
  },
  {
    id: 'n7-09',
    badge: 'Slides 12–13 · Systematic',
    title: 'Systematic Network Design Methodology',
    summary: 'A methodology is a documented, systematic way of doing something — with 4 major advantages and 3 basic steps.',
    splitCards: [
      {
        title: '4 Advantages',
        points: [
          'Ensures no step is missed when followed.',
          'Provides a framework for design process deliverables.',
          'Encourages consistency.',
          'Allows customers and managers to validate designers met requirements.',
        ],
      },
      {
        title: '3 Basic Steps',
        points: [
          'Step I: Identify customer requirements.',
          'Step II: Characterize the existing network and sites.',
          'Step III: Design the network topology and solutions.',
        ],
      },
    ],
  },
  {
    id: 'n7-10',
    badge: 'Slide 14 · Step I',
    title: 'Step I: Identify Customer Requirements (Grammar Fixed)',
    summary: 'To design a network meeting customer needs, we must identify four items. (Fixed "have to identified" → "have to identify".)',
    flow: {
      steps: [
        { label: '1. Organizational Goals', detail: 'What business outcomes the project aims to accomplish.' },
        { label: '2. Organizational Constraints', detail: 'Budget, personnel, policies, and schedule limits.' },
        { label: '3. Technical Goals', detail: 'Performance, security, reliability, scalability & management targets.' },
        { label: '4. Technical Constraints', detail: 'Existing equipment, bandwidth, compatibility & skill trade-offs.' },
      ],
    },
  },
  {
    id: 'n7-11',
    badge: 'Slides 15–16 · RFP & RFI',
    title: 'RFP / RFI & Iterative 5-Step Requirements Approach',
    summary: 'Initial design requirements are typically extracted from the RFP (Request for Proposal) or RFI (Request for Information) issued by the customer.',
    keyPoints: [
      'RFP: a formal request to vendors for proposals that meet the requirements identified in the document.',
      'Step 1: Extract initial customer requirements (from the RFP or RFI).',
      'Step 2: Request the customer for a verbal description of initial requirements.',
      'Step 3: Produce a draft document describing the design requirements.',
      'Step 4: Verify design requirements with the customer and obtain customer approval.',
      'Step 5: Revise the document as necessary to eliminate errors.',
    ],
  },
  {
    id: 'n7-12',
    badge: 'Slides 17–18 · Org Goals',
    title: '1. Determine Organizational Goals',
    summary: 'Every design project should begin by determining organizational goals.',
    splitCards: [
      {
        title: 'Key Sample Questions',
        points: [
          'What are you trying to accomplish? What business challenges exist?',
          'Consequences of not resolving? How would you measure success?',
          'Which applications are most critical? Major project objective?',
          'Current technical staff skill sets? Goal for ROI?',
        ],
      },
      {
        title: '4 Common Organizational Goals',
        points: [
          'Increase competitiveness.',
          'Reduce costs.',
          'Improve customer support.',
          'Add new customer services.',
        ],
      },
    ],
  },
  {
    id: 'n7-13',
    badge: 'Slides 19–20 · Org Constraints',
    title: '2. Determine Organizational Constraints (Layout Fixed)',
    summary: 'Analyze constraints affecting design — financial, timing, and infrastructure compatibility. (Fixed Slide 20 split sentence.)',
    splitCards: [
      {
        title: 'Sample Questions',
        points: [
          'What works well / does not work well in current processes?',
          'Which processes are labor-intensive?',
          'Barriers for implementation & major concerns?',
          'Financial/timing elements, approved budgets & compatibility with planned projects?',
        ],
      },
      {
        title: '4 Typical Constraints',
        points: [
          'Budget',
          'Personnel',
          'Policies',
          'Schedule',
        ],
      },
    ],
  },
  {
    id: 'n7-14',
    badge: 'Slides 21–22 · Technical Goals',
    title: '3. Determine Technical Goals',
    summary: 'Technical goals must be determined before the design starts.',
    splitCards: [
      {
        title: 'Sample Questions',
        points: [
          'Technology priorities & infrastructure issues for app rollouts?',
          'Skill sets technical staff need to acquire?',
          'Current performance issues? Projected user growth?',
          'How is the network managed now?',
        ],
      },
      {
        title: '6 Common Technical Goals',
        points: [
          'Improve network performance.',
          'Improve security and reliability.',
          'Decrease expected downtime and related expenses.',
          'Modernize outdated technologies.',
          'Improve scalability of the network.',
          'Simplify network management.',
        ],
      },
    ],
  },
  {
    id: 'n7-15',
    badge: 'Slide 23 · Technical Constraints',
    title: '4. Technical Constraints & Trade-Offs (Fixed 5. → 4.)',
    summary: 'Fixed Slide 23 heading typo ("5." → "4."). Good network design addresses constraints by identifying possible trade-offs.',
    splitCards: [
      {
        title: 'Sample Questions',
        points: [
          'How do you determine technology priorities?',
          'What urgent technical problems require immediate resolution?',
          'Is there a technical development plan for staff?',
          'Do applications require special network features/protocols?',
        ],
      },
      {
        title: '4 Typical Trade-Offs / Constraints',
        points: [
          'Existing equipment',
          'Bandwidth availability',
          'Application compatibility',
          'Lack of qualified personnel',
        ],
      },
    ],
  },
  {
    id: 'n7-16',
    badge: 'Slide 24 · Step II',
    title: 'Step II: Characterizing Existing Network (Fixed Duplicate Step 2)',
    summary: 'Gather as much information as possible about existing sites and networks. (Fixed duplicate "Step 1, Step 2, Step 2" → Steps 1, 2, 3.)',
    flow: {
      steps: [
        { label: 'Step 1: Customer Input', detail: 'Site contacts, physical diagrams, site surveys, cabling, WAN feeds, power & logical topology.' },
        { label: 'Step 2: Network Audit', detail: 'Assess device inventory, HW/SW versions, configs, link/CPU/RAM utilization & unused ports.' },
        { label: 'Step 3: Traffic Analysis', detail: 'Measure actual traffic flows, protocols, and bottlenecks across links.' },
      ],
    },
  },
  {
    id: 'n7-17',
    badge: 'Slide 25 · Customer Input',
    title: 'Step II · 1. Customer Input (Physical Infra, Fixed Typo)',
    summary: 'Collected from site contacts, physical diagrams/documents, and site surveys. (Fixed "types network device" → "types of network devices".)',
    keyPoints: [
      'Site contact information (especially needed if remote deployments are planned).',
      'Locations and types of network devices, including supported network applications.',
      'Current cabling, including network interface connection tables and worksheets.',
      'WAN speeds and locations of WAN connection feeds.',
      'Locations of power receptacles, and availability of additional receptacles and power sources.',
    ],
  },
  {
    id: 'n7-18',
    badge: 'Slides 26–27 · Logical Topology',
    title: 'Logical Topology & Questions Remaining (Grammar Fixed)',
    summary: 'Logical topology diagrams document the addressing scheme and routing protocols in use. (Fixed "allow" → "allows".)',
    splitCards: [
      {
        title: '6 Topology Documentation Items',
        points: [
          'Devices',
          'Physical and logical links',
          'External connections',
          'Bandwidth of connections',
          'Frame types (data link encapsulations)',
          'IP addressing, routing protocols, etc.',
        ],
      },
      {
        title: 'Key Open Questions (Slide 27)',
        points: [
          'IP addressing, redundancy/HA (current & required), security design.',
          'Link types & speeds, Layer 2/Layer 3 topologies, remote-site links.',
          'Voice/video services, routing protocols, server farm/DC connectivity & management tools.',
        ],
      },
    ],
  },
  {
    id: 'n7-19',
    badge: 'Slides 28–29 · Network Audit',
    title: '2. Auditing Existing Network & Draft Design Index',
    summary: 'An audit verifies and augments existing documentation and checks expandability.',
    splitCards: [
      {
        title: '6 Audit Details (Slide 28)',
        points: [
          'List of network devices.',
          'Hardware specs/versions & software (IOS) versions.',
          'Configurations of network devices.',
          'Output of auditing tools verifying documentation.',
          'Link, CPU, and memory utilization.',
          'Unused ports, modules, and slots (for expandability).',
        ],
      },
      {
        title: 'Draft Design Document Index (Slide 29)',
        points: [
          'Introduction & Design Requirements.',
          'Existing Network Infrastructure.',
          'Appendix A: Existing network devices list.',
          'Appendix B: Existing device configurations.',
        ],
      },
    ],
  },
  {
    id: 'n7-20',
    badge: 'Slides 30–32 · Step III',
    title: 'Step III: Top-Down vs Bottom-Up Approach (Cut-Off Filled)',
    summary: 'Filled Slide 30 cut-off: devices are selected ONLY after thorough requirements analysis in Top-Down design.',
    tables: [
      {
        headers: ['Aspect', 'Top-Down Approach', 'Bottom-Up Approach'],
        rows: [
          ['Starting Point', 'Starts from required applications & org goals ("big picture")', 'Selects network devices & technologies FIRST'],
          ['Device Selection', 'Adapts physical infra; chooses devices AFTER analysis', 'Devices chosen before full requirements analysis'],
          ['Best For', 'Current needs + future development', 'Only when a very quick response is needed'],
          ['Trade-Off / Risk', 'Advantage: aligns with customer needs · Disadvantage: more time-consuming', 'Often inappropriate for required services · HIGH risk of redesign'],
        ],
      },
    ],
  },
  {
    id: 'n7-21',
    badge: 'Slide 33 · Documentation',
    title: 'Final Design Document (7 Sections, Cut-Off Filled)',
    summary: 'Lists design requirements, existing network, proposed design, proof-of-concept & implementation plan. (Filled "it describe pi..." → pilot/prototype network.)',
    keyPoints: [
      '1. Introduction · 2. Design requirements · 3. Existing network infrastructure.',
      '4. Design (the detailed proposed topology and technologies).',
      '5. Proof of concept (describes a pilot or prototype network and test results).',
      '6. Implementation plan · 7. Appendixes (supporting configs, tables & inventories).',
    ],
  },
  {
    id: 'net7-ppdioo',
    badge: 'Slides 34–37 · Interactive Visualizer',
    title: 'Cisco PPDIOO Network Lifecycle (6 Phases)',
    summary: 'Step through Prepare → Plan → Design → Implement → Operate → Optimize and see how Optimize feeds back into redesign!',
  },
  {
    id: 'n7-23',
    badge: 'Slides 35–37 · PPDIOO Details',
    title: 'PPDIOO Phases Explained (Grammar Fixed)',
    summary: 'Fixed Slide 37 "based on identify" → "based on identifying".',
    tables: [
      {
        headers: ['Phase', 'Core Activities'],
        rows: [
          ['Prepare', 'Organizational requirements, network strategy, high-level conceptual architecture & supporting technologies.'],
          ['Plan', 'Identify network requirements, where/who needs services, assess sites, and perform a gap analysis.'],
          ['Design', 'Detailed design by specialists for availability, reliability, security, scalability & performance.'],
          ['Implement', 'Begins after approval; integrate & verify devices without disrupting the existing network.'],
          ['Operate', 'Final test of appropriateness: day-to-day health, fault detection/correction & performance monitoring.'],
          ['Optimize', 'Proactively identify & resolve issues before real problems occur. May trigger redesign if problems/errors arise, performance fails, or new apps emerge.'],
        ],
      },
    ],
  },
  {
    id: 'net7-layers',
    badge: 'Slides 38–43 · Interactive Visualizer',
    title: 'Hierarchical Network Design: 3 Layers',
    summary: 'Explore Access (edge devices & port security), Distribution (VLAN routing & policy), and Core (high-speed backbone)!',
  },
  {
    id: 'n7-25',
    badge: 'Slides 40–42 · Layer Roles',
    title: 'Access, Distribution & Core Layer Details (Grammar Fixed)',
    summary: 'Fixed "purpose are" → "purposes are" & "all the distribution layer" → "all distribution layer devices".',
    tables: [
      {
        headers: ['Layer', 'Devices & Core Functions'],
        rows: [
          ['Access Layer', 'Connects PCs, printers & IP phones. Includes routers, switches, bridges, hubs & wireless APs. Purposes: connect devices & control which devices may communicate.'],
          ['Distribution Layer', 'Aggregates access layer switches before core. Performs routing between VLANs defined at Access. High-performance devices with redundancy.'],
          ['Core (Backbone) Layer', 'High-speed backbone interconnecting distribution devices & connecting Internet resources. Highly available, redundant & forwards large volumes fast.'],
        ],
      },
    ],
  },
  {
    id: 'n7-26',
    badge: 'Slides 44–45 · Benefit 1',
    title: '5 Benefits & Benefit 1: Scalability',
    summary: 'Five benefits of hierarchical design: Scalability, Redundancy, Performance, Security, and Manageability.',
    keyPoints: [
      'Scalability relies on modularity — replicate consistent design elements as the network grows.',
      'Expansion is easy to plan and implement because each module instance is consistent.',
      'Add distribution switches for access load, and add core switches to handle added core load.',
    ],
  },
  {
    id: 'n7-27',
    badge: 'Slides 46–47 · Benefit 2',
    title: 'Benefit 2: Redundancy (& Access Layer Limitation)',
    summary: 'Primary purpose: meet availability requirements. Secondary goal: improve performance via load sharing across parallel links.',
    keyPoints: [
      'Access switches connect to TWO different distribution switches for path redundancy.',
      'Distribution switches connect to TWO or more core switches in case a core switch fails.',
      'CRITICAL EXAM FACT: The ONLY layer where redundancy is limited is the ACCESS layer.',
      'Why? End nodes (PCs, printers, IP phones) cannot connect to multiple access layer switches for redundancy.',
    ],
  },
  {
    id: 'n7-28',
    badge: 'Slides 48–50 · Benefits 3–5',
    title: 'Performance, Security ("heretical" Fixed!) & Manageability',
    summary: 'Fixed Slide 49 major typo: "in heretical design" → "in hierarchical design"!',
    splitCards: [
      {
        title: 'Performance & Manageability',
        points: [
          'Performance: data uses aggregated switch port links (Access → Distribution → high-speed Core).',
          'Manageability: each layer has consistent functions; new switch configs can be copied with few edits. Document all configurations!',
        ],
      },
      {
        title: 'Security (Hierarchical Design)',
        points: [
          'Access layer switches: configure port security controlling which devices may connect.',
          'Distribution layer: apply access control policies defining which protocols are deployed and where they may go.',
        ],
      },
    ],
  },
];

const CH7_MCQS: QDef[] = [
  { text: 'When does the network design process end?', options: ['After 5 years of operation', 'Just before the network implementation stage', 'After purchasing cables only', 'When users first request a budget'], answer: 'B', difficulty: 'EASY', explanation: 'Network design starts with identifying business/technical requirements and continues until just before network implementation.', hints: ['Right before building it.', 'Precedes implementation.', 'Just before implementation stage.'] },
  { text: 'Which of the following is NOT one of the four fundamental network design goals?', options: ['Scalability', 'Availability', 'Security', 'Virtualization'], answer: 'D', difficulty: 'EASY', explanation: 'The four fundamental design goals are Scalability, Availability, Security, and Manageability.', hints: ['S, A, S, M.', 'Look for the missing Manageability.', 'Virtualization.'] },
  { text: 'A network that can grow to include new user groups, remote sites, and new applications without impacting existing users exhibits:', options: ['Availability', 'Scalability', 'Manageability', 'Redundancy'], answer: 'B', difficulty: 'EASY', explanation: 'Scalability means growing to support new groups, sites, and apps without hurting existing users.', hints: ['Ability to expand/grow.', 'Starts with S.', 'Scalability.'] },
  { text: 'Which design goal requires consistent, reliable 24/7 performance where a single link failure does not significantly impact the network?', options: ['Manageability', 'Availability', 'Security', 'Modularity'], answer: 'B', difficulty: 'EASY', explanation: 'Availability targets 24/7 reliability and resilience against single-link failures.', hints: ['Uptime 24/7.', 'Starts with A.', 'Availability.'] },
  { text: 'According to Slide 4, when must security be incorporated into a network design?', options: ['After the network is complete', 'Designed into the network from the start', 'Only after a breach occurs', 'Only at the Core layer'], answer: 'B', difficulty: 'EASY', explanation: 'Security must be designed INTO the network, not bolted on after completion.', hints: ['Not an afterthought.', 'Built in during design.', 'Designed into the network.'] },
  { text: 'Why is Manageability a fundamental design goal even if the initial design is technically great?', options: ['Too complex a network cannot be effectively supported by available staff', 'It eliminates the need for IP addresses', 'It guarantees zero bandwidth use', 'It removes firewalls'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Available staff must be able to manage and support the network; overly complex networks fail to function effectively.', hints: ['Think about human staff.', 'Complexity hurts support.', 'Staff must manage and support it.'] },
  { text: 'Which statement correctly reflects the corrected business requirement from Slide 5?', options: ['The network should drop packets under load', 'The network should perform reliably with reasonable response times', 'The network should be difficult to modify', 'Troubleshooting should require vendor visits'], answer: 'B', difficulty: 'EASY', explanation: 'Businesses want 24/7 uptime, reliable performance with reasonable response times, security, easy growth, and easy troubleshooting.', hints: ['Filled cut-off wording.', 'Reliable + reasonable response.', 'Perform reliably with reasonable response times.'] },
  { text: 'Which requirement type defines system and technology functions and serves as the foundation of any system design?', options: ['Business requirements', 'Functional requirements', 'Organizational constraints', 'Audit requirements'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Functional requirements compose the foundation of any system design because they define what technologies deliver.', hints: ['Example: VoIP over 10G fiber link.', 'Defines technology functions.', 'Functional requirements.'] },
  { text: 'The MPLS example "provider edge routers must send VoIP traffic over 10G fiber link" illustrates a:', options: ['Business constraint', 'Functional requirement', 'Organizational goal', 'Physical audit'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 6 uses this exact MPLS/VoIP statement as an example of a functional requirement.', hints: ['Specifies exact tech behavior.', 'From Slide 6.', 'Functional requirement.'] },
  { text: 'Which three categories of end users are identified under Application Requirements?', options: ['Admins, hackers, vendors', 'Customers, internal users, and business partners', 'Clients, servers, switches', 'Routers, hubs, bridges'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 7 identifies Customers (e.g., bank customers), Internal users, and Business partners.', hints: ['People/organizations using apps.', 'External + internal + partner.', 'Customers, internal users, business partners.'] },
  { text: 'Which of the following is a question asked under Application Requirements (Slide 8)?', options: ['How many screws are in the rack?', 'How long does the app need after losing connectivity to reset its session?', 'What color are the Ethernet cables?', 'Which vendor sells the cheapest keyboard?'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 8 asks about traffic volume, criticality, regulatory separation, characteristics, and session reset time after disconnection.', hints: ['Behavior after losing connectivity.', 'About session recovery.', 'Reset state/session time.'] },
  { text: 'Which technical requirement directly targets improving users’ quality of experience for traffic like voice/video?', options: ['Traffic isolation', 'Quality of Service (QoS)', 'RFP extraction', 'Site contact list'], answer: 'B', difficulty: 'EASY', explanation: 'QoS improves users’ quality of experience by prioritizing critical traffic.', hints: ['3-letter acronym.', 'Q-o-S.', 'Quality of Service.'] },
  { text: 'For what type of network does Traditional Network Design work best?', options: ['Rapidly changing global clouds', 'Static and slowly evolving networks', 'Fully wireless ad-hoc networks', 'Emergency disaster deployments'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Traditional network design works well for static and slowly evolving networks, though it is costly and time-consuming.', hints: ['Not fast-changing.', 'Slow and steady.', 'Static and slowly evolving.'] },
  { text: 'Which of the following is NOT an advantage of following a systematic network design methodology?', options: ['Ensures no step is missed', 'Provides a framework for deliverables', 'Encourages consistency', 'Eliminates the need for any customer input'], answer: 'D', difficulty: 'EASY', explanation: 'Systematic methodology actually helps customers and managers validate that requirements were met.', hints: ['Customers ARE involved.', 'Look for the anti-customer claim.', 'Eliminates customer input.'] },
  { text: 'What are the three basic steps of the systematic network design methodology (Slide 13)?', options: ['Plan, Buy, Install', 'Identify customer requirements; Characterize existing network & sites; Design topology & solutions', 'Audit, Cable, Reboot', 'Prepare, Ping, Optimize'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Step I: Identify customer requirements; Step II: Characterize existing network & sites; Step III: Design network topology & solutions.', hints: ['Steps I, II, III.', 'First know needs, then current state, then design.', 'Identify → Characterize → Design.'] },
  { text: 'Which four items must be identified in Step I (Identify Customer Requirements)?', options: ['Org goals, org constraints, technical goals, technical constraints', 'IP, MAC, VLAN, SSID', 'RAM, CPU, HDD, NIC', 'TCP, UDP, IP, ICMP'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Step I captures organizational goals, organizational constraints, technical goals, and technical constraints.', hints: ['2×2 grid: Org/Tech × Goals/Constraints.', 'Goals and limits.', 'Org & technical goals/constraints.'] },
  { text: 'From which customer-issued documents are initial design requirements typically extracted?', options: ['RFP or RFI', 'DNS zone files', 'ARP tables', 'DHCP leases'], answer: 'A', difficulty: 'EASY', explanation: 'Initial requirements are extracted from the Request for Proposal (RFP) or Request for Information (RFI).', hints: ['Request for ___.', 'Two 3-letter acronyms.', 'RFP or RFI.'] },
  { text: 'In the 5-step iterative approach to identifying requirements (Slide 16), what happens right AFTER producing a draft requirements document?', options: ['Order hardware immediately', 'Verify the requirements with the customer and obtain approval', 'Delete the RFP', 'Deploy the core switches'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Step 4 is verifying the draft requirements document with the customer and obtaining approval before revising errors (Step 5).', hints: ['Customer must confirm.', 'Approval comes before Step 5 revise.', 'Verify and obtain customer approval.'] },
  { text: 'Which of the following is an example of an organizational goal (Slide 18)?', options: ['Upgrade IOS version', 'Increase competitiveness', 'Add unused switch ports', 'Configure port security'], answer: 'B', difficulty: 'EASY', explanation: 'Organizational goals include increasing competitiveness, reducing costs, improving customer support, and adding customer services.', hints: ['Business outcome, not technical.', 'Helps beat rivals.', 'Increase competitiveness.'] },
  { text: 'Which four typical organizational constraints are listed on Slide 20?', options: ['Budget, Personnel, Policies, Schedule', 'CPU, RAM, Disk, Bandwidth', 'Access, Distribution, Core, Edge', 'TCP, UDP, FTP, DNS'], answer: 'A', difficulty: 'EASY', explanation: 'Typical organizational constraints are Budget, Personnel, Policies, and Schedule.', hints: ['Money, people, rules, time.', 'B, P, P, S.', 'Budget, Personnel, Policies, Schedule.'] },
  { text: 'Which of the following is a TECHNICAL goal rather than an organizational goal?', options: ['Increase competitiveness', 'Reduce business marketing costs', 'Decrease expected downtime and modernize outdated technologies', 'Add new customer loyalty discounts'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Technical goals include improving performance/security/reliability/scalability, simplifying management, decreasing downtime, and modernizing tech.', hints: ['Focuses on IT/network systems.', 'Mentions downtime & outdated tech.', 'Decrease downtime & modernize tech.'] },
  { text: 'In Slide 23 (corrected heading 4.), technical constraints are addressed by identifying possible trade-offs such as:', options: ['Existing equipment, bandwidth availability, application compatibility, lack of qualified personnel', 'Customer birthdays and office paint color', 'Domain TLD codes', 'Email headers'], answer: 'A', difficulty: 'MEDIUM', explanation: 'The four technical constraints/trade-offs listed are existing equipment, bandwidth availability, application compatibility, and lack of qualified personnel.', hints: ['Hardware, speed, apps, skills.', 'Real-world IT limits.', 'Existing equipment, bandwidth, compatibility, personnel.'] },
  { text: 'Corrected Slide 24 lists what THREE inputs for Step II (Characterizing the Existing Network and Sites)?', options: ['Customer input, Network audit, Traffic analysis', 'RFP, Invoice, Warranty', 'Access, Distribution, Core', 'Prepare, Plan, Design'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Slide 24 had a duplicate "Step 2" typo; the three inputs are Step 1: Customer input, Step 2: Network audit, Step 3: Traffic analysis.', hints: ['Ask customer, inspect gear, watch traffic.', 'C, N, T.', 'Customer input, Network audit, Traffic analysis.'] },
  { text: 'Which item belongs to PHYSICAL infrastructure collected during Step II Customer Input (Slide 25)?', options: ['Locations of power receptacles and WAN connection feeds', 'Routing protocol timers', 'VLAN IDs', 'QoS marking policies'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Physical site surveys gather device locations/types, cabling/interface tables, WAN speeds/feeds, and power receptacle locations.', hints: ['Something you can physically touch/plug into.', 'Electricity & cables.', 'Power receptacles & WAN feeds.'] },
  { text: 'What does a LOGICAL topology diagram show (Slide 26)?', options: ['Only wall outlet voltage', 'Addressing scheme and routing protocols in use', 'Floor tile layout', 'Employee lunch schedules'], answer: 'B', difficulty: 'EASY', explanation: 'Logical topology diagrams document the addressing scheme and routing protocols in use.', hints: ['Layer 3 info.', 'IPs and routes.', 'Addressing scheme & routing protocols.'] },
  { text: 'Which of these is included in the six network topology documentation items on Slide 26?', options: ['Frame types (data link encapsulations)', 'Server room thermostat warranty', 'Software license color', 'Printer ink inventory'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Slide 26 lists devices, physical/logical links, external connections, bandwidth, frame types (DLL encapsulations), and IP addressing/routing.', hints: ['Related to Layer 2.', 'Data link encapsulations.', 'Frame types.'] },
  { text: 'Why does a network audit collect a list of unused ports, modules, and slots in existing devices?', options: ['To sell them on auction', 'To understand whether the network is expandable', 'To increase jitter', 'To replace TCP with UDP'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 28 explains that unused ports, modules, and slots determine whether existing hardware can expand.', hints: ['Room for growth.', 'Scalability check.', 'Understand expandability.'] },
  { text: 'Which two appendixes are shown in the Draft Design Document Index (Slide 29)?', options: ['Existing network devices list (App A) & existing device configurations (App B)', 'Budget receipts & HR salaries', 'DNS zone files & SMTP logs', 'Cable colors & office maps'], answer: 'A', difficulty: 'HARD', explanation: 'Slide 29’s index includes Appendix A (existing devices list) and Appendix B (existing device configurations).', hints: ['Hardware inventory + configs.', 'A = devices, B = configs.', 'Devices list & configurations.'] },
  { text: 'What is the defining feature of the Top-Down network design approach?', options: ['Selecting switches and routers before talking to users', 'Starting from required applications ("see the big picture") and choosing devices AFTER requirements analysis', 'Skipping documentation completely', 'Eliminating the Access layer'], answer: 'B', difficulty: 'EASY', explanation: 'Top-down design sees the big picture first, adapts physical infra to application needs, and chooses devices only after analysis.', hints: ['Applications → infrastructure → devices.', 'Opposite of hardware-first.', 'Starts from apps; devices chosen after analysis.'] },
  { text: 'When is the Bottom-Up design approach primarily used, and what is its major risk?', options: ['Long-term enterprise strategy; zero risk', 'When a very quick response is needed; HIGH risk of having to redesign', 'Small home networks; lower electricity bills', 'Academic research; too slow'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Bottom-up selects devices first for quick response, risking an inappropriate network and high chance of redesign.', hints: ['Fast but risky.', 'Often must be redone.', 'Quick response; high redesign risk.'] },
  { text: 'What is the stated DISADVANTAGE of the Top-Down design approach compared to Bottom-Up?', options: ['It ignores customer requirements', 'It is more time-consuming', 'It has the highest redesign risk', 'It never scales'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 32 states clearly: the disadvantage of Top-Down is that it is more time-consuming than Bottom-Up.', hints: ['Takes longer upfront.', 'About time.', 'More time-consuming.'] },
  { text: 'What does the "Proof of concept" section in the Final Design Document (Slide 33) describe?', options: ['The pilot or prototype network and its test results', 'The final sales invoice', 'The CEO biography', 'The ISP phone number'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Filled from Slide 33 cut-off ("it describe pi..."): proof of concept describes the pilot/prototype network validating the design.', hints: ['Testing before full rollout.', 'Pilot/prototype.', 'Pilot or prototype network.'] },
  { text: 'What does the Cisco acronym PPDIOO stand for?', options: ['Prepare, Plan, Design, Implement, Operate, Optimize', 'Ping, Packet, Data, IP, Open, Output', 'Protect, Patch, Delete, Install, Order, Own', 'Plan, Purchase, Deploy, Inspect, Override, Output'], answer: 'A', difficulty: 'EASY', explanation: 'PPDIOO = Prepare, Plan, Design, Implement, Operate, Optimize.', hints: ['Two P’s, D, I, two O’s.', 'Starts with Prepare.', 'Prepare, Plan, Design, Implement, Operate, Optimize.'] },
  { text: 'In which PPDIOO phase is a GAP ANALYSIS performed to see if existing infrastructure can support the proposed system?', options: ['Prepare', 'Plan', 'Implement', 'Operate'], answer: 'B', difficulty: 'MEDIUM', explanation: 'The Plan phase assesses existing sites/networks and performs a gap analysis.', hints: ['Second P in PPDIOO.', 'Right after Prepare.', 'Plan phase.'] },
  { text: 'Which PPDIOO phase develops a high-level conceptual architecture and network strategy?', options: ['Prepare', 'Design', 'Operate', 'Optimize'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Prepare covers org requirements, network strategy, high-level conceptual architecture, and supporting technologies.', hints: ['Very first phase.', 'Conceptual, before detailed.', 'Prepare phase.'] },
  { text: 'Which PPDIOO phase must integrate and verify devices WITHOUT disrupting the existing network?', options: ['Prepare', 'Plan', 'Implement', 'Optimize'], answer: 'C', difficulty: 'EASY', explanation: 'Implement begins after design approval and integrates devices without disrupting existing operations.', hints: ['Building phase.', 'Starts with I.', 'Implement phase.'] },
  { text: 'Which PPDIOO phase is described as "the final test of the design’s appropriateness"?', options: ['Design', 'Implement', 'Operate', 'Prepare'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Operate maintains day-to-day health, fault detection, and performance monitoring — the final test of design appropriateness.', hints: ['Daily running phase.', 'First O in PPDIOO.', 'Operate phase.'] },
  { text: 'Which condition in the Optimize phase might lead back to a NETWORK REDESIGN?', options: ['Too many problems/errors, unmet performance, or new applications identified', 'All users are happy and error-free', 'Zero new applications exist', 'Documentation is complete'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Slide 37 lists three redesign triggers: too many errors, performance below expectations, or new applications requiring support.', hints: ['Negative performance or new needs.', 'Proactive redesign triggers.', 'Errors, poor performance, or new apps.'] },
  { text: 'What are the three layers of Hierarchical Network Design (Slide 38)?', options: ['Physical, Data Link, Network', 'Access, Distribution, Core (Backbone)', 'Input, Process, Output', 'Client, Server, Cloud'], answer: 'B', difficulty: 'EASY', explanation: 'The three hierarchical layers are Access, Distribution, and Core (or Backbone).', hints: ['A, D, C.', 'Bottom to top of campus LAN.', 'Access, Distribution, Core.'] },
  { text: 'Which layer connects end devices such as PCs, printers, and IP phones and includes wireless APs?', options: ['Core layer', 'Distribution layer', 'Access layer', 'WAN layer'], answer: 'C', difficulty: 'EASY', explanation: 'The Access layer connects end devices and controls which devices may communicate on the network.', hints: ['Closest to the user.', 'Starts with A.', 'Access layer.'] },
  { text: 'Which hierarchical layer performs routing between VLANs defined at the Access layer?', options: ['Core layer', 'Distribution layer', 'Physical layer', 'Application layer'], answer: 'B', difficulty: 'MEDIUM', explanation: 'The Distribution layer aggregates access switches and performs inter-VLAN routing plus policy enforcement.', hints: ['Middle layer.', 'Starts with D.', 'Distribution layer.'] },
  { text: 'What is the main responsibility of the Core (Backbone) layer?', options: ['Connecting printers directly', 'High-speed interconnectivity & fast forwarding between distribution devices (and Internet)', 'Running DHCP for PCs only', 'Enforcing desktop port security'], answer: 'B', difficulty: 'EASY', explanation: 'The Core aggregates all distribution layer traffic and must forward huge volumes rapidly with high availability.', hints: ['Top backbone layer.', 'Pure speed and reliability.', 'High-speed interconnectivity & forwarding.'] },
  { text: 'Which of the following is NOT one of the five benefits of hierarchical network design (Slide 44)?', options: ['Scalability', 'Redundancy', 'Security', 'Fragmentation'], answer: 'D', difficulty: 'EASY', explanation: 'The 5 benefits are Scalability, Redundancy, Performance, Security, and Manageability.', hints: ['S, R, P, S, M.', 'Look for the negative word.', 'Fragmentation.'] },
  { text: 'How does hierarchical design achieve Scalability?', options: ['By buying one giant router for everything', 'Through modularity that lets you replicate consistent design elements as the network grows', 'By removing all switches', 'By disabling redundancy'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Modularity lets you replicate consistent design modules (adding distribution and core switches as needed).', hints: ['Repeating consistent blocks.', 'Starts with M.', 'Modularity / replicate elements.'] },
  { text: 'What are the PRIMARY and SECONDARY purposes of redundancy in hierarchical networks (Slide 46)?', options: ['Primary: cost cutting; Secondary: security', 'Primary: availability requirements; Secondary: improve performance via load sharing across parallel links', 'Primary: complexity; Secondary: VLAN deletion', 'Primary: speed; Secondary: cable color'], answer: 'B', difficulty: 'HARD', explanation: 'Primary purpose = availability; secondary goal = performance via load sharing across parallel links.', hints: ['Uptime first, parallel speed second.', 'Availability then load sharing.', 'Availability; load sharing.'] },
  { text: 'Which is the ONLY layer where redundancy is limited in a hierarchical network?', options: ['Core layer', 'Distribution layer', 'Access layer', 'Backbone layer'], answer: 'C', difficulty: 'MEDIUM', explanation: 'End nodes (PCs, printers, IP phones) cannot connect to multiple access layer switches for redundancy.', hints: ['Where end devices plug in.', 'Bottom layer.', 'Access layer.'] },
  { text: 'Why is redundancy limited at the Access layer?', options: ['Access switches have no power plugs', 'End nodes (PCs, printers, IP phones) cannot connect to multiple access switches', 'Distribution switches reject duplicate cables', 'Fiber optics forbid redundancy'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 47 specifies that end-node devices lack the ability to connect to multiple access layer switches.', hints: ['Think about a single desktop PC NIC.', 'End nodes.', 'End nodes cannot connect to multiple access switches.'] },
  { text: 'How is data transmitted between the Access layer and Distribution layer to enhance Performance (Slide 48)?', options: ['Over a single half-duplex hub', 'Through aggregated switch port links', 'Via email attachments', 'Through Telnet'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Data moves through aggregated switch port links from Access to Distribution, then high-speed switching to Core.', hints: ['Combined links for higher throughput.', 'Starts with A.', 'Aggregated switch port links.'] },
  { text: 'At which two layers are port security and access control policies respectively applied (Slide 49 — fixing "heretical")?', options: ['Port security at Access; access control policies at Distribution', 'Port security at Core; policies at Internet', 'Both only at Core', 'Both disabled in hierarchical design'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Access layer configures port security (controlling connecting devices); Distribution layer enforces access control policies (protocols & destinations).', hints: ['Device-level at edge; protocol-level in middle.', 'Access → Distribution.', 'Port security at Access; policies at Distribution.'] },
  { text: 'Why is Manageability simplified in a hierarchical network (Slide 50)?', options: ['Every layer has random functions', 'Each layer performs consistent specific functions, so switch configs can be copied with few modifications', 'No documentation is ever needed', 'All layers use the exact same IP address'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Consistent layer roles simplify deployment because configs copy across devices with minimal edits (and all configs should be documented).', hints: ['Predictable roles per layer.', 'Copy with few edits.', 'Consistent functions & copyable configs.'] },
];

const CH7_BLANKS: QDef[] = [
  { text: 'A network designed for __________ delivers consistent, reliable 24/7 performance even if a single link fails.', answer: 'availability|Availability', explanation: 'Availability ensures uptime and resilience to single-link failure.', hints: ['24/7 uptime.', 'Starts with A.', 'Availability.'] },
  { text: '__________ must be designed into the network from the beginning, not added on after completion.', answer: 'Security|security', explanation: 'Plan firewall, filter, and security device locations during design.', hints: ['Protects resources.', 'Starts with S.', 'Security.'] },
  { text: '__________ requirements compose the foundation of any system design because they define system and technology functions.', answer: 'Functional|functional', explanation: 'Functional requirements specify what technologies deliver to the business.', hints: ['MPLS/VoIP 10G fiber example.', 'Starts with F.', 'Functional.'] },
  { text: 'The three categories of end users are customers, internal users, and business __________.', answer: 'partners|Partners', explanation: 'Partners are entities/organizations working together to achieve shared goals.', hints: ['Starts with P.', 'Plural.', 'partners.'] },
  { text: 'QoS stands for Quality of __________.', answer: 'Service|service', explanation: 'QoS improves users’ quality of experience.', hints: ['S in QoS.', 'Starts with S.', 'Service.'] },
  { text: 'A documented, systematic way of doing something is called a __________.', answer: 'methodology|Methodology', explanation: 'A methodology ensures no step is missed and encourages consistency.', hints: ['In the chapter title.', 'Starts with M.', 'methodology.'] },
  { text: 'RFP stands for Request for __________.', answer: 'Proposal|proposal', explanation: 'An RFP is a formal request to vendors for proposals meeting identified requirements.', hints: ['P in RFP.', 'Starts with P.', 'Proposal.'] },
  { text: 'The four typical organizational constraints are budget, personnel, __________, and schedule.', answer: 'policies|Policies', explanation: 'Organizational policies govern acceptable practices and approvals.', hints: ['Rules of the org.', 'Starts with P.', 'policies.'] },
  { text: 'In Step II of systematic design, the three inputs are customer input, network __________, and traffic analysis.', answer: 'audit|Audit', explanation: 'Fixed duplicate Step 2 typo on Slide 24.', hints: ['Checking devices, versions & unused ports.', 'Starts with A.', 'audit.'] },
  { text: 'A network audit checks unused ports, modules, and slots to understand whether the network is __________.', answer: 'expandable|Expandable', explanation: 'Room for growth depends on spare ports, modules, and chassis slots.', hints: ['Can grow.', 'Starts with E.', 'expandable.'] },
  { text: 'The __________ design approach starts from required applications so the designer can "see the big picture."', answer: 'top-down|Top-down|Top-Down', explanation: 'Top-down selects devices only after thorough requirements analysis.', hints: ['Starts from apps at top.', 'Opposite of bottom-up.', 'top-down.'] },
  { text: 'The __________ design approach selects network devices first and carries a HIGH risk of redesign.', answer: 'bottom-up|Bottom-up|Bottom-Up', explanation: 'Used primarily when a very quick response is demanded.', hints: ['Hardware first.', 'Opposite of top-down.', 'bottom-up.'] },
  { text: 'In the Final Design Document, the proof of __________ describes a pilot or prototype network.', answer: 'concept|Concept', explanation: 'Filled from Slide 33 cut-off text.', hints: ['PoC.', 'Starts with C.', 'concept.'] },
  { text: 'In the Cisco PPDIOO lifecycle, a __________ analysis is performed during the Plan phase.', answer: 'gap|Gap', explanation: 'Gap analysis checks whether existing infrastructure can support the proposed system.', hints: ['3 letters.', 'Measures difference between current & needed.', 'gap.'] },
  { text: 'In PPDIOO, the __________ phase is described as the final test of the design’s appropriateness.', answer: 'Operate|operate', explanation: 'Operate covers day-to-day health, fault detection, and performance monitoring.', hints: ['First O in PPDIOO.', 'Starts with O.', 'Operate.'] },
  { text: 'The three layers of hierarchical network design are Access, __________, and Core.', answer: 'Distribution|distribution', explanation: 'Distribution sits between Access and Core, performing inter-VLAN routing.', hints: ['Middle layer.', 'Starts with D.', 'Distribution.'] },
  { text: 'The Distribution layer performs routing between __________ defined at the Access layer.', answer: 'VLANs|virtual LANs|VLAN', explanation: 'Distribution aggregates access switches and routes across virtual LANs.', hints: ['Virtual LANs.', 'Plural acronym.', 'VLANs.'] },
  { text: 'The Core layer is also known as the __________ layer.', answer: 'backbone|Backbone', explanation: 'Provides high-speed interconnectivity across distribution devices.', hints: ['Spine analogy.', 'Starts with B.', 'backbone.'] },
  { text: 'The only layer in hierarchical design where redundancy is limited is the __________ layer.', answer: 'Access|access', explanation: 'End nodes cannot connect to multiple access switches.', hints: ['Closest to PCs/printers.', 'Starts with A.', 'Access.'] },
  { text: 'Access layer switches use __________ security options to control which devices may connect to the network.', answer: 'port|Port', explanation: 'Port security locks down switch ports at the edge (Slide 49, typo "heretical" fixed to hierarchical).', hints: ['Physical switch interface.', '4 letters.', 'port.'] },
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
        tags: [tag, 'networking', 'ch7'],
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
        tags: [tag, 'networking', 'ch7'],
        hints: {
          create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })),
        },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH7_MCQS.length !== 50 || CH7_BLANKS.length !== 20) {
    throw new Error(`Expected 50 MCQs & 20 Blanks, got ${CH7_MCQS.length} & ${CH7_BLANKS.length}`);
  }
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 7: Network Design Methodology and Hierarchical Design';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Design Goals & Requirements, Systematic Steps I–III, Top-Down vs Bottom-Up, PPDIOO Lifecycle & Hierarchical 3-Layer Design (all 51 slides + fixes).',
        orderIndex: 7,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 7 · Network Design Methodology & Hierarchical Design',
      subtitle: `${NET_CH7_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 35,
      sectionsJson: NET_CH7_SLIDES as never,
    },
    update: {
      title: 'Chapter 7 · Network Design Methodology & Hierarchical Design',
      subtitle: `${NET_CH7_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 35,
      sectionsJson: NET_CH7_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH7_SLIDES.length} slides`);

  await seedQuestions(user.id, net.id, ch.id, 'net-ch7', CH7_MCQS, CH7_BLANKS);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
