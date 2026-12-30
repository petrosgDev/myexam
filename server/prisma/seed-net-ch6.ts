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

const NET_CH6_SLIDES: NoteSection[] = [
  {
    id: 'n6-01',
    badge: 'Slide 1 · Overview',
    title: 'Chapter 6: Transport Layer & Application Layer Protocols',
    summary: 'Complete coverage of Transport Layer functions, TCP (Transmission Control Protocol), UDP (User Datagram Protocol), and 5 key Application Layer protocols.',
    flow: {
      steps: [
        { label: 'Transport Layer', detail: 'Peer-to-peer & end-to-end process connection, segmentation, byte numbering & sequence.' },
        { label: 'TCP (Reliable)', detail: '3-way handshake, stream delivery, full-duplex, flow/error/congestion control, 3-way close.' },
        { label: 'UDP (Fast)', detail: 'Connectionless, low overhead, used by DNS, DHCP, RIP, and TFTP.' },
        { label: 'Email & DNS', detail: 'SMTP (25), POP3 (110), IMAP4 (143), DNS hierarchy, zone files, resolvers & FQDN.' },
        { label: 'FTP, DHCP & Telnet', detail: 'FTP (PI 21 / DTP 20), DHCP DORA lease (UDP 67/68), Telnet remote access (TCP 23).' },
      ],
    },
  },
  {
    id: 'n6-02',
    badge: 'Slide 2 · Introduction',
    title: 'Transport Layer',
    summary: 'Offers peer-to-peer and end-to-end connection between two processes.',
    keyPoints: [
      'The Transport layer offers peer-to-peer and end-to-end connection between two processes.',
      'It takes data from the upper layer (i.e., the Application layer) and breaks it into smaller-size segments.',
      'Bridges application processes across hosts over the underlying network.',
    ],
  },
  {
    id: 'n6-03',
    badge: 'Slide 3 · Core Roles',
    title: 'Transport Layer Functions',
    summary: 'Four essential responsibilities executed at the Transport layer:',
    keyPoints: [
      'This layer is the first one which breaks information into smaller units called segments.',
      'It numbers every byte in the segment and maintains their accounting.',
      'This layer ensures that data must be received in the same sequence in which it was sent.',
      'This layer provides end-to-end delivery of data between hosts.',
    ],
  },
  {
    id: 'n6-04',
    badge: 'Slide 4 · Segmentation',
    title: 'What is Segmentation? (Numbering Fixed: 1, 2, 3)',
    summary: 'In networking, segmentation is the process of breaking down large packets of data into smaller segments. (Fixed slide typo: numbering 1, 1, 2 → 1, 2, 3.)',
    keyPoints: [
      '1. Efficient Data Transfer: allows more efficient data transfer by breaking large packets into smaller segments.',
      '2. Network Congestion Management: large packets contribute to network congestion; smaller segments help manage traffic more effectively.',
      '3. Compatibility with Network Protocols: many network protocols have maximum data packet size limits; segmentation ensures packets comply.',
    ],
  },
  {
    id: 'n6-05',
    badge: 'Slide 5 · Protocols',
    title: 'Transport Layer Protocols (Numbering Fixed: 1, 2)',
    summary: 'Two main protocols operate at the Transport layer. (Fixed slide typo: 1. UDP, 1. TCP → 1. UDP, 2. TCP.)',
    splitCards: [
      {
        title: '1. UDP (User Datagram Protocol)',
        points: [
          'Simple, connectionless protocol.',
          'Low overhead data delivery.',
          'No guaranteed delivery, flow control, or error control.',
        ],
      },
      {
        title: '2. TCP (Transmission Control Protocol)',
        points: [
          'Reliable, guaranteed-delivery protocol.',
          'Connection-oriented (creates a virtual connection).',
          'Uses acknowledgments, retransmission, flow & congestion control.',
        ],
      },
    ],
  },
  {
    id: 'n6-06',
    badge: 'Slide 6 · TCP Basics',
    title: 'TCP (Transmission Control Protocol)',
    summary: 'A reliable, guaranteed-delivery, connection-oriented protocol that creates a virtual connection between two TCPs.',
    keyPoints: [
      'TCP specifies methods hosts use to acknowledge receipt of packets and requires the source host to resend packets that are not acknowledged.',
      'Often compared to a pipeline (or persistent connection) between hosts — called a connection-oriented protocol.',
      'Before a TCP session can be used, source and destination hosts exchange messages to set up the connection.',
      'To set up a connection, TCP uses a three-step process (three-way handshake).',
    ],
  },
  {
    id: 'n6-07',
    badge: 'Slides 7–8 · Setup & Order',
    title: 'Three-Way Handshake, Timer & Reassembly',
    summary: 'The SYN, SYN-ACK, ACK exchange between two TCP processes establishes a session before data flows.',
    keyPoints: [
      'Step 1 (SYN): serves two purposes — (1) indicates the intention of the source host to establish a connection, and (2) synchronizes TCP sequence numbers.',
      'Step 2 (SYN-ACK): destination host replies to the SYN message with a synchronization acknowledgment.',
      'Step 3 (ACK): sender host sends an ACK message back to destination to complete connection setup.',
      'Timer: if no acknowledgment arrives within the allocated timer, the sender considers the message lost and re-sends it.',
      'Reassembly: each TCP segment contains a sequence number used to reorder out-of-order messages at the destination.',
    ],
  },
  {
    id: 'net6-handshake',
    badge: 'Slides 7–8 & 13–15 · Interactive Visualizer',
    title: 'TCP Connection Lifecycle: Establish & Terminate',
    summary: 'Toggle between 3-Way Handshake (SYN / SYN+ACK / ACK) and 3-Way Termination (FIN / FIN+ACK / ACK) and step through each packet!',
  },
  {
    id: 'n6-09',
    badge: 'Slide 9 · TCP Services (1/2)',
    title: 'TCP Services: Stream Delivery & Full-Duplex',
    summary: 'Two core data-transfer abstractions provided by TCP:',
    splitCards: [
      {
        title: 'Stream Delivery Service',
        points: [
          'TCP is a stream-oriented protocol: sending and receiving processes handle data as a stream of bytes.',
          'Creates an imaginary "tube" connecting the two processes across the Internet.',
          'Sending process produces (writes to) the byte stream; receiving process consumes (reads from) it.',
        ],
      },
      {
        title: 'Full-Duplex Communication',
        points: [
          'Data can flow in both directions at the same time.',
          'Each TCP has both a sending buffer and a receiving buffer.',
          'Segments move in both directions simultaneously.',
        ],
      },
    ],
  },
  {
    id: 'n6-10',
    badge: 'Slide 10 · TCP Services (2/2)',
    title: 'TCP Services: Connection-Oriented & Reliable',
    summary: 'Every TCP session follows three phases over a virtual (not physical) connection.',
    splitCards: [
      {
        title: 'Connection-Oriented Service',
        points: [
          '1. The two TCPs establish a connection between them.',
          '2. Data are exchanged in both directions.',
          '3. The connection is terminated.',
          'Note: this is a virtual connection, not a physical connection.',
        ],
      },
      {
        title: 'Reliable Service',
        points: [
          'TCP is a reliable transport protocol.',
          'Uses an acknowledgment mechanism to check the safe and sound arrival of data.',
          'Ensures lost or corrupted segments are detected and resent.',
        ],
      },
    ],
  },
  {
    id: 'n6-11',
    badge: 'Slide 11 · TCP Features (1/2)',
    title: 'TCP Features: Numbering System & Flow Control',
    summary: 'Crucial exam point: TCP numbers BYTES, not segments!',
    splitCards: [
      {
        title: 'Numbering System',
        points: [
          'There is NO field for a segment number value in the TCP segment header.',
          'Instead, two fields exist: sequence number and acknowledgment number.',
          'These two fields refer to the BYTE number, NOT the segment number.',
        ],
      },
      {
        title: 'Flow Control',
        points: [
          'Unlike UDP, TCP provides flow control.',
          'The receiver controls the amount of data sent by the sender.',
          'The byte-numbering system allows TCP to use byte-oriented flow control.',
        ],
      },
    ],
  },
  {
    id: 'n6-12',
    badge: 'Slide 12 · TCP Features (2/2)',
    title: 'Error Control & Congestion Control (Typos Fixed)',
    summary: 'Network congestion occurs when traffic exceeds the network’s highest capacity. (Fixed typos: "loos" → "lost", "detinned" → "determined".)',
    keyPoints: [
      'Error Control: TCP implements an error control mechanism for lost or corrupted data.',
      'Latency: time for data to travel from origin to destination. Enhanced latency can indicate congestion.',
      'Throughput: actual data transfer rate relative to expected capacity. Reduced bandwidth can signal congestion.',
      'Packet Loss: percentage of lost packets. High packet loss indicates congestion or network issues.',
      'Jitter: variability in packet arrival times. Increased jitter affects real-time apps and indicates congestion.',
      'Sender rate is controlled by BOTH the receiver (flow control) AND the level of congestion in the network.',
    ],
  },
  {
    id: 'n6-13',
    badge: 'Slides 13–14 · TCP Connection',
    title: 'A TCP Connection & Establishment Phase',
    summary: 'All segments of a message travel over one virtual path, facilitating acknowledgment and retransmission.',
    flow: {
      steps: [
        { label: 'Phase I · Establishment', detail: 'Client sends SYN (seq=8000) → Server sends SYN+ACK (seq=15000, ack=8001) → Client sends ACK (ack=15001).' },
        { label: 'Phase II · Data Transfer', detail: 'Bidirectional: client and server both send data and acknowledgments.' },
        { label: 'Phase III · Termination', detail: '3-way FIN handshake closes the virtual connection cleanly.' },
      ],
    },
  },
  {
    id: 'n6-14',
    badge: 'Slide 15 · Transfer & Termination',
    title: 'Data Transfer & Connection Termination (Grammar Fixed)',
    summary: 'Any of the two parties can close the connection. (Fixed "can closed" → "can close".)',
    keyPoints: [
      'II. Data Transfer: after connection is established, bidirectional data transfer takes place (both sides send data & ACKs).',
      'III. Termination Step 1: client TCP sends a FIN segment.',
      'III. Termination Step 2: server TCP replies with a FIN + ACK segment confirming receipt of the FIN.',
      'III. Termination Step 3: client TCP sends the last ACK segment; the connection is terminated.',
      'Clarification note: RFC 793 also allows a 4-way half-close (separate FINs) and increments seq=8001 on the 3rd handshake ACK (diagram shows 8000).',
    ],
  },
  {
    id: 'n6-15',
    badge: 'Slides 16–17 · Error Control',
    title: 'TCP Error Control: 4 Error Types & 3 Tools',
    summary: 'Detects corrupted, lost, out-of-order, and duplicated segments — and corrects them.',
    tables: [
      {
        headers: ['Tool', 'How It Works in TCP'],
        rows: [
          ['Checksum', 'Field in every segment to check for corruption. Corrupted segments are discarded and considered lost.'],
          ['Acknowledgment', 'Confirms the safe receipt of data segments back to the sender.'],
          ['Retransmission', 'The heart of the error control mechanism. Corrupted, lost, or delayed segments are retransmitted.'],
        ],
      },
    ],
  },
  {
    id: 'n6-16',
    badge: 'Slide 18 · UDP',
    title: 'UDP (User Datagram Protocol)',
    summary: 'A very simple, connectionless protocol with the advantage of low-overhead data delivery.',
    keyPoints: [
      'Does NOT provide guaranteed data delivery or flow control.',
      'NO error control mechanism: sender does not know if a message has been lost or duplicated.',
      'Protocols that use UDP include:',
      'DNS (Domain Name System) · DHCP (Dynamic Host Configuration Protocol) · RIP (Routing Information Protocol) · TFTP (Trivial File Transfer Protocol).',
    ],
  },
  {
    id: 'net6-tcp-udp',
    badge: 'Slides 5–18 · Interactive Visualizer',
    title: 'TCP vs UDP: Side-by-Side Comparison',
    summary: 'Switch interactively between TCP (reliable pipeline) and UDP (lightweight datagrams) and inspect which protocols use each!',
  },
  {
    id: 'n6-18',
    badge: 'Slide 19 · Application Layer',
    title: 'Application Layer Protocols Overview',
    summary: 'Five major Application Layer protocols covered in Chapter 6:',
    flow: {
      steps: [
        { label: 'SMTP (+ POP3 / IMAP4)', detail: 'Email sending (port 25) and retrieval (ports 110 / 143).' },
        { label: 'FTP', detail: 'File Transfer Protocol using TCP PI (port 21) & DTP (port 20).' },
        { label: 'Telnet', detail: 'Remote terminal access interactive login over TCP port 23.' },
        { label: 'DNS', detail: 'Translates hierarchical domain names (FQDN) to IP addresses.' },
        { label: 'DHCP', detail: 'Automatically leases unique IP addresses via DORA (UDP 67/68).' },
      ],
    },
  },
  {
    id: 'n6-19',
    badge: 'Slides 20–22 · Email',
    title: 'Email Protocols: SMTP, POP3 & IMAP4',
    summary: 'Email address format: account@domain (e.g., recipient@cisco.com; @ separates account and mail server domain).',
    tables: [
      {
        headers: ['Protocol', 'Port', 'Role & Key Behavior'],
        rows: [
          ['SMTP (Simple Mail Transfer Protocol)', '25', 'Sends mail client → server and relays server → server. Header holds sender/recipient; body holds text. Undelivered mail is returned to sender as undeliverable.'],
          ['POP3 (Post Office Protocol v3)', '110', 'Retrieves mail: downloaded to client AND deleted on server. No centralized location where messages stay.'],
          ['IMAP4 (Internet Message Access Protocol)', '143', 'Retrieves mail: copies downloaded to client; originals KEPT on server until manually deleted.'],
        ],
      },
    ],
  },
  {
    id: 'net6-email',
    badge: 'Slides 20–22 · Interactive Visualizer',
    title: 'Email Flow: SMTP → Mail Server → POP3 vs IMAP4',
    summary: 'Compare how POP3 deletes server copies while IMAP4 keeps originals on the server!',
  },
  {
    id: 'n6-21',
    badge: 'Slide 23 · DNS Basics',
    title: 'DNS (Domain Name System): Zone Files & Resolvers',
    summary: 'DNS servers maintain databases storing resource records and domain namespace structure.',
    splitCards: [
      {
        title: 'DNS Servers & Zone Database Files',
        points: [
          'Maintain databases of resource records and domain namespace info.',
          'Resolve client queries using records stored in zone database files.',
          'Resource records list resolvable domain names and alternative servers.',
        ],
      },
      {
        title: 'Resolvers',
        points: [
          'Applications running on BOTH DNS clients and DNS servers.',
          'Queries a DNS server to translate a domain name to an IP address.',
          'If a DNS server lacks the mapping, its resolver forwards the query to another DNS server.',
        ],
      },
    ],
  },
  {
    id: 'n6-22',
    badge: 'Slides 24–25 · DNS Hierarchy',
    title: 'Top-Level Domains (TLDs) & FQDN (Typo Fixed)',
    summary: 'DNS uses a hierarchical system. Fixed Slide 25 "fully qualify DNS name" → FQDN (Fully Qualified Domain Name).',
    tables: [
      {
        headers: ['TLD (Top-Level Domain)', 'Represents'],
        rows: [
          ['.au', 'Australia'],
          ['.et', 'Ethiopia'],
          ['.co', 'Colombia'],
          ['.com', 'Business or industry'],
          ['.jp', 'Japan'],
          ['.org', 'Non-profit organization'],
        ],
      },
    ],
  },
  {
    id: 'n6-23',
    badge: 'Slide 26 · DNS Lookup',
    title: 'DNS Name Resolution Process',
    summary: 'Example FQDN: H1.cisco.com — defines the exact location of a computer inside the hierarchical DNS namespace.',
    flow: {
      steps: [
        { label: '1. Client Query', detail: 'Client resolver sends a name-to-IP request to its DNS server.' },
        { label: '2. Local Cache Check', detail: 'DNS server first checks local DNS records cached in its memory.' },
        { label: '3. Forward via Resolver', detail: 'If unable to resolve locally, server uses its resolver to forward to another preconfigured DNS server.' },
        { label: '4. Return Answer', detail: 'Resolution info returns to the original DNS server, which responds to the client query.' },
      ],
    },
  },
  {
    id: 'net6-dns',
    badge: 'Slides 23–26 · Interactive Visualizer',
    title: 'DNS Namespace Tree & FQDN Resolution',
    summary: 'Step through Root → Top-Level Domains → cisco → H1.cisco.com!',
  },
  {
    id: 'n6-25',
    badge: 'Slides 27–28 · FTP',
    title: 'FTP (File Transfer Protocol): PI & DTP',
    summary: 'Connection-oriented protocol using TCP. Requires TWO connections: control/commands (PI) and actual data transfer (DTP).',
    flow: {
      steps: [
        { label: '1. Request on Port 21', detail: 'User-PI sends a connection request to server-PI on well-known TCP port 21.' },
        { label: '2. Control Established', detail: 'Server-PI replies and the control connection is established.' },
        { label: '3. Login Sequence', detail: 'Server-PI process begins the login sequence.' },
        { label: '4. Authentication', detail: 'User enters credentials through the user interface and completes authentication.' },
        { label: '5. Data Transfer (DTP)', detail: 'Now the DTP (Data Transfer Process — port 20 in active mode) transfers files.' },
      ],
    },
  },
  {
    id: 'n6-26',
    badge: 'Slide 29 · DHCP Basics',
    title: 'DHCP (Dynamic Host Configuration Protocol)',
    summary: 'Every computer on a network must have a unique IP address — duplicate addresses cause an address conflict and network problems.',
    splitCards: [
      {
        title: 'Static IP Addressing',
        points: [
          'Each computer is manually assigned a unique address by the network administrator.',
          'Best for servers, printers, and network devices needing permanent IPs.',
        ],
      },
      {
        title: 'Dynamic IP Addressing',
        points: [
          'Handled automatically by a program running on the DHCP server.',
          'Ensures every computer gets a unique address.',
          'Addresses are leased for a limited period of time; client must request a new lease when expired.',
        ],
      },
    ],
  },
  {
    id: 'net6-dhcp',
    badge: 'Slide 30 · Interactive Visualizer',
    title: 'DHCP DORA Lease Process (Figure 4)',
    summary: 'Step through Discover → Offer (10.0.0.2) → Request → ACK! Runs over UDP ports 67 (server) and 68 (client).',
  },
  {
    id: 'n6-28',
    badge: 'Slide 31 · Telnet',
    title: 'Telnet: Remote Terminal Access (Grammar Fixed)',
    summary: 'Provides interactive remote login over a network using TCP port 23. (Fixed "Telnet use port 23" → "Telnet uses port 23".)',
    keyPoints: [
      'Used for providing remote terminal access over a network.',
      'Allows a user to log in to another computer elsewhere on the network and join an interactive session.',
      'Uses TCP as its underlying basis for communications on well-known port 23.',
      'Security note: Telnet transmits data & passwords in plaintext; modern networks prefer SSH (TCP port 22).',
    ],
  },
];

const CH6_MCQS: QDef[] = [
  { text: 'What type of connection does the Transport layer offer between two processes?', options: ['Physical-only link', 'Peer-to-peer and end-to-end connection', 'Point-to-multipoint analog link', 'Hardware-to-driver connection'], answer: 'B', difficulty: 'EASY', explanation: 'The Transport layer offers peer-to-peer and end-to-end connection between two processes.', hints: ['Connects two processes across hosts.', 'Two phrases ending in "to-peer" and "to-end".', 'Peer-to-peer and end-to-end.'] },
  { text: 'From which layer does the Transport layer receive data before breaking it into segments?', options: ['Physical layer', 'Data Link layer', 'Application layer', 'Network layer'], answer: 'C', difficulty: 'EASY', explanation: 'The Transport layer takes data from the upper layer (Application layer) and breaks it into smaller segments.', hints: ['Think of the layer right above Transport in the simplified slide model.', 'Upper layer hosting SMTP, FTP, DNS.', 'Application layer.'] },
  { text: 'What is the name of the smaller units created when the Transport layer breaks down Application layer data?', options: ['Frames', 'Cells', 'Segments', 'Packets'], answer: 'C', difficulty: 'EASY', explanation: 'The Transport layer is the first layer to break information into smaller units called segments.', hints: ['Frames are Data Link; Packets are Network.', 'Starts with S.', 'Segments.'] },
  { text: 'What does the Transport layer number and account for inside each segment?', options: ['Every bit', 'Every byte', 'Every frame', 'Every router hop'], answer: 'B', difficulty: 'MEDIUM', explanation: 'It numbers every byte in the segment and maintains their accounting.', hints: ['8 bits make one of these.', 'Not frames or packets.', 'Every byte.'] },
  { text: 'Which of the following is NOT one of the three reasons given for why segmentation is necessary?', options: ['Efficient data transfer', 'Network congestion management', 'Compatibility with network protocols', 'Increasing physical cable length'], answer: 'D', difficulty: 'EASY', explanation: 'The three reasons are efficient data transfer, network congestion management, and compatibility with network protocols.', hints: ['Look for the physical hardware claim.', 'Segmentation is a software/protocol process.', 'Increasing physical cable length.'] },
  { text: 'Why does segmentation help with compatibility with network protocols?', options: ['It encrypts every message', 'Many protocols have limitations on the maximum packet size they can handle', 'It removes IP headers', 'It replaces TCP with UDP'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Many network protocols limit the maximum data packet size they can handle; segmentation ensures compliance.', hints: ['Think about size limits.', 'Large packets violate maximum sizes.', 'Maximum packet size limitation.'] },
  { text: 'Which two protocols operate at the Transport layer?', options: ['IP and ARP', 'UDP and TCP', 'SMTP and FTP', 'DNS and DHCP'], answer: 'B', difficulty: 'EASY', explanation: 'The two Transport layer protocols are UDP (User Datagram Protocol) and TCP (Transmission Control Protocol).', hints: ['One reliable, one connectionless.', '3-letter acronyms.', 'UDP and TCP.'] },
  { text: 'TCP is often compared to what analogy because it creates a persistent virtual connection between hosts?', options: ['A mailbox', 'A pipeline', 'A megaphone', 'A bulletin board'], answer: 'B', difficulty: 'EASY', explanation: 'TCP is often compared to a pipeline, or a persistent connection, between hosts.', hints: ['Carries a continuous flow.', 'Starts with P.', 'A pipeline.'] },
  { text: 'How many steps does TCP use to set up a connection before data segments can be sent?', options: ['Two steps', 'Three steps', 'Four steps', 'Five steps'], answer: 'B', difficulty: 'EASY', explanation: 'TCP uses a three-step process called the three-way handshake (SYN, SYN-ACK, ACK).', hints: ['Called a ___-way handshake.', 'SYN, SYN-ACK, ACK.', 'Three steps.'] },
  { text: 'What are the two purposes of the initial SYN message sent during TCP session establishment?', options: ['Encrypt data and release ports', 'Indicate intention to connect and synchronize TCP sequence numbers', 'Close the session and flush buffers', 'Check DNS records and assign an IP'], answer: 'B', difficulty: 'HARD', explanation: 'SYN indicates the source host’s intention to establish a connection and synchronizes TCP sequence numbers between the two hosts.', hints: ['SYN stands for synchronize.', 'One purpose is intent; the other syncs numbers.', 'Intention + synchronize sequence numbers.'] },
  { text: 'In the TCP three-way handshake, what does the destination host reply with after receiving a SYN?', options: ['FIN', 'RST', 'SYN-ACK', 'ACK only'], answer: 'C', difficulty: 'EASY', explanation: 'In step two, the destination replies with a synchronization acknowledgment (SYN-ACK).', hints: ['Combines two flags.', 'Acknowledges SYN and sends its own SYN.', 'SYN-ACK.'] },
  { text: 'What happens if a TCP sender does not receive an acknowledgment before its allocated timer expires?', options: ['It deletes the whole session immediately', 'It assumes the message is lost and re-sends it', 'It switches to UDP', 'It asks DNS for a new IP'], answer: 'B', difficulty: 'MEDIUM', explanation: 'TCP sets a timer when sending; if no ACK arrives before timeout, the sender considers the message lost and re-sends it.', hints: ['Core reliability mechanism.', 'What does TCP do with lost messages?', 'Assumes lost and re-sends.'] },
  { text: 'How does TCP reorder out-of-order messages during reassembly at the destination host?', options: ['Using the TTL field', 'By evaluating each segment’s sequence number', 'By checking the MAC address', 'By querying the DHCP server'], answer: 'B', difficulty: 'EASY', explanation: 'Each TCP segment contains a sequence number; evaluating it allows TCP to order disordered messages.', hints: ['Found in the TCP header.', 'Counts bytes in order.', 'Sequence number.'] },
  { text: 'In TCP’s Stream Delivery Service, the two communicating processes seem connected by an imaginary:', options: ['Highway', 'Tube', 'Mailbox', 'Switch'], answer: 'B', difficulty: 'MEDIUM', explanation: 'TCP creates an environment where two processes seem connected by an imaginary "tube" carrying a stream of bytes.', hints: ['Cylinder analogy used in Slide 9.', 'Starts with T.', 'Tube.'] },
  { text: 'In TCP full-duplex communication, what does each TCP endpoint maintain?', options: ['Only a sending buffer', 'Only a receiving buffer', 'Both a sending and a receiving buffer', 'A zone database file'], answer: 'C', difficulty: 'MEDIUM', explanation: 'In full-duplex service, data flows both ways simultaneously, so each TCP has a sending and receiving buffer.', hints: ['Needs to handle both directions.', 'One for outbound, one for inbound.', 'Both sending and receiving buffers.'] },
  { text: 'TCP’s connection-oriented virtual connection is best described as:', options: ['A dedicated physical copper wire', 'A virtual connection, not a physical connection', 'A wireless point-to-point laser', 'A permanent broadcast channel'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 10 emphasizes that a TCP connection is a virtual connection, not a physical connection.', hints: ['Not made of hardware.', 'Logical path only.', 'Virtual, not physical.'] },
  { text: 'What do the sequence number and acknowledgment number fields in a TCP segment header actually refer to?', options: ['The segment number', 'The byte number', 'The packet hop count', 'The port priority'], answer: 'B', difficulty: 'HARD', explanation: 'There is NO segment number field in the TCP header; sequence and acknowledgment numbers refer to the byte number.', hints: ['Read Slide 11 carefully!', 'Not the segment number.', 'The byte number.'] },
  { text: 'In TCP flow control, which side controls the amount of data sent by the sender?', options: ['The intermediate router', 'The receiver of the data', 'The DNS server', 'The application icon'], answer: 'B', difficulty: 'MEDIUM', explanation: 'With byte-oriented flow control, the receiver of the data controls the amount of data sent by the sender.', hints: ['Prevents overwhelming the destination.', 'Opposite of sender.', 'The receiver.'] },
  { text: 'In addition to receiver flow control, what else determines the amount of data a TCP sender transmits?', options: ['The level of congestion in the network', 'The length of the email address', 'The monitor refresh rate', 'The TLD country code'], answer: 'A', difficulty: 'MEDIUM', explanation: 'The amount of data sent by a TCP sender is controlled by BOTH receiver flow control AND network congestion level.', hints: ['Corrected from Slide 12 ("detinned").', 'Traffic exceeding network capacity.', 'Level of congestion in the network.'] },
  { text: 'Which congestion metric measures the variability in packet arrival times?', options: ['Latency', 'Throughput', 'Packet Loss', 'Jitter'], answer: 'D', difficulty: 'MEDIUM', explanation: 'Jitter measures variability in packet arrival times; increased jitter affects real-time applications.', hints: ['Affects real-time audio/video.', 'Starts with J.', 'Jitter.'] },
  { text: 'Which congestion metric verifies the time it takes for data to travel from origin to destination?', options: ['Jitter', 'Latency', 'Throughput', 'Checksum'], answer: 'B', difficulty: 'EASY', explanation: 'Latency measures end-to-end travel time; enhanced latency can indicate congestion.', hints: ['Measured in milliseconds of delay.', 'Starts with L.', 'Latency.'] },
  { text: 'Reduced bandwidth relative to expected network capacity indicates a drop in which congestion metric?', options: ['Throughput', 'Jitter', 'Sequence number', 'Checksum'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Throughput checks actual data transfer rate relative to expected capacity; reduced bandwidth signals congestion.', hints: ['Actual data transfer rate.', 'Starts with T.', 'Throughput.'] },
  { text: 'In TCP’s 3-way handshake diagram (Slide 14), if the client sends SYN with seq = 8000, what ack number does the server return in SYN+ACK?', options: ['8000', '8001', '7999', '15001'], answer: 'B', difficulty: 'HARD', explanation: 'SYN consumes one sequence number, so the server replies with ack = 8001 alongside its own initial sequence number (e.g., 15000).', hints: ['Increment the client sequence number by 1.', '8000 + 1.', '8001.'] },
  { text: 'In TCP’s 3-way handshake, if the server sends SYN+ACK with seq = 15000 and ack = 8001, what ack number does the client send back?', options: ['8001', '15000', '15001', '16000'], answer: 'C', difficulty: 'HARD', explanation: 'The client acknowledges the server’s SYN by incrementing 15000 by 1 → ack = 15001.', hints: ['Increment server seq by 1.', '15000 + 1.', '15001.'] },
  { text: 'Which control flag is sent first to initiate TCP connection termination?', options: ['SYN', 'FIN', 'RST', 'URG'], answer: 'B', difficulty: 'EASY', explanation: 'In three-way handshaking connection termination, the client TCP sends a FIN segment first.', hints: ['Short for finish.', '3 letters starting with F.', 'FIN.'] },
  { text: 'Which of the following is NOT listed among the four error types detected by TCP error control?', options: ['Corrupted segments', 'Lost segments', 'Out-of-order segments', 'Oversized domain names'], answer: 'D', difficulty: 'EASY', explanation: 'TCP detects corrupted, lost, out-of-order, and duplicated segments.', hints: ['DNS names are Application layer.', 'Look for the non-segment option.', 'Oversized domain names.'] },
  { text: 'What are the three simple tools used by TCP for error detection and correction?', options: ['DNS, DHCP, RIP', 'Checksum, Acknowledgment, Retransmission', 'SYN, FIN, PSH', 'SMTP, POP3, IMAP4'], answer: 'B', difficulty: 'MEDIUM', explanation: 'TCP error detection and correction relies on three tools: Checksum, Acknowledgment, and Retransmission.', hints: ['One checks integrity, one confirms receipt, one resends.', 'Starts with C, A, R.', 'Checksum, Acknowledgment, Retransmission.'] },
  { text: 'What happens when a destination TCP receives a segment whose checksum indicates corruption?', options: ['It repairs the bits silently', 'It is discarded and considered as lost', 'It forwards it to UDP', 'It broadcasts it to all hosts'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Corrupted segments are discarded by destination TCP and treated as lost (triggering retransmission).', hints: ['TCP doesn’t repair corrupted payload.', 'Treated just like a missing segment.', 'Discarded and considered lost.'] },
  { text: 'Which tool is described in the lecture as "the heart of the error control mechanism"?', options: ['Checksum', 'Acknowledgment', 'Retransmission', 'Flow window'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Slide 17 states explicitly: "The heart of the error control mechanism is the retransmission of segments."', hints: ['What fixes lost or corrupted segments?', 'Sending it again.', 'Retransmission.'] },
  { text: 'What is the main advantage of UDP over TCP?', options: ['Guaranteed delivery', 'Byte-oriented flow control', 'Low-overhead data delivery', 'Automatic retransmission'], answer: 'C', difficulty: 'EASY', explanation: 'UDP is a very simple, connectionless protocol whose main advantage is low-overhead data delivery.', hints: ['No handshake, no ACK, no error control.', 'Less extra header/processing work.', 'Low-overhead data delivery.'] },
  { text: 'In UDP, how does the sender know if a message has been lost or duplicated?', options: ['Via an ICMP ACK', 'Via a checksum reply', 'It does not know', 'Via the FIN flag'], answer: 'C', difficulty: 'MEDIUM', explanation: 'UDP has no error control mechanism, so the sender does not know if a message has been lost or duplicated.', hints: ['No acknowledgments exist in UDP.', 'Sender stays unaware.', 'It does not know.'] },
  { text: 'Which of the following sets contains ONLY protocols that use UDP (as listed in Slide 18)?', options: ['DNS, DHCP, RIP, TFTP', 'HTTP, FTP, Telnet, SMTP', 'TCP, FTP, SSH, POP3', 'IMAP4, Telnet, FTP, DNS'], answer: 'A', difficulty: 'MEDIUM', explanation: 'Slide 18 lists DNS, DHCP, RIP, and TFTP as protocols that use UDP.', hints: ['Includes Trivial FTP and Routing Info Protocol.', 'No Telnet or FTP here.', 'DNS, DHCP, RIP, TFTP.'] },
  { text: 'Which protocol is NOT one of the three protocols supporting Email operation?', options: ['SMTP', 'POP3', 'IMAP4', 'TFTP'], answer: 'D', difficulty: 'EASY', explanation: 'Email uses SMTP, POP3, and IMAP4. TFTP is Trivial File Transfer Protocol over UDP.', hints: ['TFTP transfers files, not mail.', 'Look for the file protocol.', 'TFTP.'] },
  { text: 'Which protocol is used to send email from a client to a server or between mail servers?', options: ['POP3', 'IMAP4', 'SMTP', 'Telnet'], answer: 'C', difficulty: 'EASY', explanation: 'SMTP sends mail either from a client to a server or between servers.', hints: ['Sends mail.', 'Uses port 25.', 'SMTP.'] },
  { text: 'Which well-known port does SMTP use?', options: ['21', '23', '25', '110'], answer: 'C', difficulty: 'EASY', explanation: 'SMTP uses port 25 to send and relay email.', hints: ['FTP is 21, Telnet is 23.', 'Between 23 and 30.', '25.'] },
  { text: 'What happens if an SMTP email message cannot be delivered within a given time?', options: ['It is deleted silently', 'It is returned to the sender as undeliverable', 'It is moved to POP3 automatically', 'It is broadcast via DHCP'], answer: 'B', difficulty: 'EASY', explanation: 'If undelivered within a given time, the message is returned to the sender as undeliverable.', hints: ['Bounce message.', 'Goes back to whoever sent it.', 'Returned to sender as undeliverable.'] },
  { text: 'In the email address recipient@cisco.com, what separates the account name from the domain name of the server?', options: ['The dot (.)', 'The @ symbol', 'The colon (:)', 'The slash (/)'], answer: 'B', difficulty: 'EASY', explanation: 'The @ symbol separates the email account name and the domain name of the mail server.', hints: ['Found in every email address.', 'Pronounced "at".', 'The @ symbol.'] },
  { text: 'Why does POP3 lack a centralized location where email messages are kept?', options: ['POP3 deletes emails immediately before reading', 'Mail is downloaded to the client and deleted from the server', 'POP3 only works with DNS servers', 'POP3 encrypts the inbox into RAM'], answer: 'B', difficulty: 'MEDIUM', explanation: 'With POP3, mail is downloaded to the client and removed from the server, leaving no centralized copy.', hints: ['Compare POP3 vs IMAP4.', 'Server copy is deleted after download.', 'Downloaded to client and deleted on server.'] },
  { text: 'How does IMAP4 differ from POP3 when retrieving email?', options: ['IMAP4 uses port 25', 'IMAP4 downloads copies and keeps originals on the server until manually deleted', 'IMAP4 sends mail between servers', 'IMAP4 requires no authentication'], answer: 'B', difficulty: 'MEDIUM', explanation: 'IMAP4 downloads copies to the client while original messages remain on the server until manually deleted.', hints: ['Good for checking mail from multiple devices.', 'Originals stay on server.', 'Copies downloaded, originals kept.'] },
  { text: 'Where do DNS servers store the domain namespace and resource records used to resolve queries?', options: ['Routing tables', 'Zone database files', 'ARP caches', 'TCP send buffers'], answer: 'B', difficulty: 'MEDIUM', explanation: 'DNS servers maintain resource records and domain namespace info in zone database files.', hints: ['Two words before "files".', 'Starts with Z.', 'Zone database files.'] },
  { text: 'What is the application that runs on DNS clients and DNS servers to query and forward name-to-IP requests?', options: ['Repeater', 'Resolver', 'Dispatcher', 'Interpreter'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Resolvers run on DNS clients and servers; they query servers and forward unresolved requests.', hints: ['"Resolves" names to IPs.', 'Starts with R.', 'Resolver.'] },
  { text: 'Which top-level domain (TLD) corresponds to Ethiopia in the lecture slides?', options: ['.eg', '.et', '.er', '.eo'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 24 lists .et — Ethiopia alongside .au (Australia), .co (Colombia), .com (business), .jp (Japan), .org (non-profit).', hints: ['First two letters of Ethiopia.', 'Country code TLD.', '.et.'] },
  { text: 'What is the proper term for H1.cisco.com (corrected from "fully qualify DNS name")?', options: ['Fully Qualified Domain Name (FQDN)', 'Dynamic Host Identifier', 'Mail Exchange Pointer', 'MAC Prefix'], answer: 'A', difficulty: 'MEDIUM', explanation: 'H1.cisco.com is a Fully Qualified Domain Name (FQDN) because it defines the exact host location in the DNS hierarchy.', hints: ['4-letter acronym starting with F.', 'Fully Qualified ____ ____.', 'FQDN.'] },
  { text: 'What is the FIRST thing a DNS server checks when it receives a request from a client resolver?', options: ['The root server in Japan', 'The local DNS records cached in its memory', 'The DHCP lease table', 'The FTP port 21 connection'], answer: 'B', difficulty: 'MEDIUM', explanation: 'The DNS server first checks local DNS records cached in its memory before forwarding via its resolver.', hints: ['Fastest place to look first.', 'In its own memory.', 'Local cached DNS records.'] },
  { text: 'How many connections does FTP require between client and server, and what are their roles?', options: ['One shared UDP connection', 'Two TCP connections: control/commands (PI) and actual data transfer (DTP)', 'Three connections: SYN, FIN, and ACK', 'Two connections: SMTP and POP3'], answer: 'B', difficulty: 'MEDIUM', explanation: 'FTP requires two TCP connections: Protocol Interpreter (PI) for control/commands and Data Transfer Process (DTP) for file data.', hints: ['PI and DTP.', 'One control, one data.', 'Two TCP connections.'] },
  { text: 'On which well-known TCP port does the user-PI send its connection request to the FTP server-PI?', options: ['Port 20', 'Port 21', 'Port 23', 'Port 25'], answer: 'B', difficulty: 'EASY', explanation: 'User-PI connects to server-PI on well-known TCP port 21 for control commands and login.', hints: ['Data is 20 in active mode.', 'Control is one higher.', 'Port 21.'] },
  { text: 'What happens if two computers on a network are assigned the same IP address?', options: ['Throughput doubles', 'An address conflict occurs, causing network problems', 'DHCP turns into DNS', 'Both switch to port 23'], answer: 'B', difficulty: 'EASY', explanation: 'Every host must have a unique address; duplicates cause an address conflict and network problems.', hints: ['Two words.', 'IP clash.', 'Address conflict.'] },
  { text: 'In dynamic IP addressing via DHCP, how long does a client keep an assigned IP address?', options: ['Permanently forever', 'For a limited lease period, after which it must request a new lease', 'For exactly one packet', 'Until the DNS server reboots'], answer: 'B', difficulty: 'EASY', explanation: 'DHCP leases IP addresses for a limited period of time; the client must renew/request a new lease.', hints: ['Like renting an apartment.', 'Temporary period.', 'Limited lease period.'] },
  { text: 'What is the correct order of the four DHCP DORA messages shown in Figure 4?', options: ['Offer → Discover → ACK → Request', 'Discover → Offer → Request → ACK', 'Request → Discover → Offer → ACK', 'Discover → Request → Offer → ACK'], answer: 'B', difficulty: 'EASY', explanation: 'DORA stands for Discover → Offer → Request → ACK (acknowledgment).', hints: ['Spell the acronym D-O-R-A.', 'Client starts by discovering.', 'Discover → Offer → Request → ACK.'] },
  { text: 'Which Transport protocol and well-known port does Telnet use for remote terminal access?', options: ['UDP port 23', 'TCP port 23', 'TCP port 21', 'UDP port 25'], answer: 'B', difficulty: 'EASY', explanation: 'Telnet uses TCP as its underlying protocol on well-known port 23 (note: plaintext; SSH uses port 22).', hints: ['Reliable interactive login needs TCP.', 'Between 21 and 25.', 'TCP port 23.'] },
];

const CH6_BLANKS: QDef[] = [
  { text: 'The Transport layer breaks Application layer data into smaller units called __________.', answer: 'segments|Segments', explanation: 'Segments are the Protocol Data Units (PDUs) of the Transport layer.', hints: ['Starts with S.', 'Plural word.', 'Segments.'] },
  { text: 'The process of breaking large packets of data into smaller segments is called __________.', answer: 'segmentation|Segmentation', explanation: 'Segmentation improves transfer efficiency, congestion management, and protocol compatibility.', hints: ['Noun form of segment.', 'Starts with S.', 'Segmentation.'] },
  { text: 'TCP stands for __________ Control Protocol.', answer: 'Transmission', explanation: 'TCP = Transmission Control Protocol.', hints: ['Starts with T.', 'Sending data across.', 'Transmission.'] },
  { text: 'UDP stands for User __________ Protocol.', answer: 'Datagram', explanation: 'UDP = User Datagram Protocol.', hints: ['Starts with D.', 'Like a telegram for data.', 'Datagram.'] },
  { text: 'The SYN, SYN-ACK, ACK exchange used to establish a TCP connection is called the __________ handshake.', answer: 'three-way|3-way|three way', explanation: 'Three messages establish and synchronize sequence numbers between both hosts.', hints: ['Number of messages.', 'Hyphenated.', 'three-way.'] },
  { text: 'TCP’s Stream Delivery Service makes two processes appear connected by an imaginary __________.', answer: 'tube|Tube', explanation: 'The sending process writes to the stream and the receiving process reads from it across this imaginary tube.', hints: ['4 letters.', 'Hollow cylinder.', 'tube.'] },
  { text: 'In TCP, the sequence number and acknowledgment number fields refer to the __________ number, not the segment number.', answer: 'byte|Byte', explanation: 'TCP numbers every byte inside its byte stream.', hints: ['8 bits.', 'Starts with B.', 'byte.'] },
  { text: 'The congestion metric that measures variability in packet arrival times is called __________.', answer: 'jitter|Jitter', explanation: 'Increased jitter severely impacts real-time voice/video applications.', hints: ['Starts with J.', 'Variation in delay.', 'jitter.'] },
  { text: 'In TCP connection termination, the client initiates closing by sending a __________ segment.', answer: 'FIN|fin', explanation: 'FIN signals that the sender has finished sending data.', hints: ['Three uppercase letters.', 'Short for finish.', 'FIN.'] },
  { text: 'The __________ field inside each TCP segment is used to detect corrupted segments.', answer: 'checksum|Checksum', explanation: 'If the checksum fails, the segment is discarded and treated as lost.', hints: ['Ends in -sum.', 'Checks for corruption.', 'checksum.'] },
  { text: 'The heart of TCP’s error control mechanism is the __________ of corrupted, lost, or delayed segments.', answer: 'retransmission|Retransmission', explanation: 'Retransmission recovers any segment not safely acknowledged.', hints: ['Starts with R.', 'Transmitting again.', 'retransmission.'] },
  { text: 'TFTP stands for __________ File Transfer Protocol and runs over UDP.', answer: 'Trivial', explanation: 'DNS, DHCP, RIP, and TFTP are the four UDP protocols listed on Slide 18.', hints: ['Starts with T.', 'Means simple/small.', 'Trivial.'] },
  { text: 'SMTP uses well-known port __________ to send and relay email.', answer: '25', explanation: 'SMTP operates on TCP port 25.', hints: ['Between 20 and 30.', 'Two digits ending in 5.', '25.'] },
  { text: 'With __________, email is downloaded to the client and deleted from the server.', answer: 'POP3|Post Office Protocol|POP', explanation: 'POP3 leaves no centralized email store on the server.', hints: ['Opposite of IMAP4.', 'Version 3.', 'POP3.'] },
  { text: 'With __________, copies of emails are downloaded while original messages stay on the server until manually deleted.', answer: 'IMAP4|IMAP', explanation: 'IMAP4 keeps centralized originals on the mail server.', hints: ['Starts with I.', 'Version 4.', 'IMAP4.'] },
  { text: 'DNS servers store domain namespace and resource records in __________ database files.', answer: 'zone|Zone', explanation: 'Zone database files hold authoritative DNS records.', hints: ['Four letters.', 'Starts with Z.', 'zone.'] },
  { text: 'H1.cisco.com is referred to as a __________ Qualified Domain Name (FQDN).', answer: 'Fully|fully', explanation: 'An FQDN defines the exact location of a computer within the hierarchical DNS namespace.', hints: ['Starts with F.', 'F in FQDN.', 'Fully.'] },
  { text: 'In FTP, the Protocol Interpreter (PI) control connection uses well-known port __________.', answer: '21', explanation: 'Client-PI connects to server-PI on TCP port 21 for commands and login.', hints: ['One above active data port 20.', 'Two digits.', '21.'] },
  { text: 'In DHCP DORA, the four messages are Discover, __________, Request, and ACK.', answer: 'Offer|offer', explanation: 'The DHCP server replies to Discover with an IP Offer (e.g., 10.0.0.2).', hints: ['O in DORA.', 'Proposing an IP.', 'Offer.'] },
  { text: 'Telnet provides remote terminal access over TCP using well-known port __________.', answer: '23', explanation: 'Telnet listens on TCP port 23 (plaintext; modern alternative is SSH on port 22).', hints: ['Between FTP (21) and SMTP (25).', 'Odd number.', '23.'] },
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
        tags: [tag, 'networking', 'ch6'],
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
        tags: [tag, 'networking', 'ch6'],
        hints: {
          create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })),
        },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH6_MCQS.length !== 50 || CH6_BLANKS.length !== 20) {
    throw new Error(`Expected 50 MCQs & 20 Blanks, got ${CH6_MCQS.length} & ${CH6_BLANKS.length}`);
  }
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 6: Transport Layer and Application Protocols';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Transport Layer, TCP/UDP, 3-Way Handshake, Flow/Error/Congestion Control, SMTP/POP3/IMAP4, DNS, FTP, DHCP & Telnet (all 32 slides + fixes).',
        orderIndex: 6,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 6 · Transport Layer & Application Protocols',
      subtitle: `${NET_CH6_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 30,
      sectionsJson: NET_CH6_SLIDES as never,
    },
    update: {
      title: 'Chapter 6 · Transport Layer & Application Protocols',
      subtitle: `${NET_CH6_SLIDES.length} interactive slides · exact wording + mistakes fixed`,
      estimatedMin: 30,
      sectionsJson: NET_CH6_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH6_SLIDES.length} slides`);

  await seedQuestions(user.id, net.id, ch.id, 'net-ch6', CH6_MCQS, CH6_BLANKS);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
