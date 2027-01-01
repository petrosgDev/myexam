import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import type { NoteSection, StudyNote } from '@/types';

const PALETTE = {
  bg: 'ECE8F8',
  card: 'F7F6FB',
  border: 'DDD5F3',
  ink: '141522',
  muted: '52566E',
  gold: '8B5CF6',
  goldDark: '6624D4',
  goldSoft: 'F1ECFE',
  white: 'FFFFFF',
};

function sanitizeFilename(name: string): string {
  return (
    name
      .replace(/[^a-zA-Z0-9\s\-_]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .slice(0, 64) || 'SE-file_Notes'
  );
}

/** Rich static snapshot for interactive-diagram slides so exports stay complete */
const DIAGRAM_SNAPSHOTS: Record<
  string,
  {
    kind: 'flow' | 'table';
    steps?: Array<{ label: string; detail: string }>;
    headers?: string[];
    rows?: string[][];
  }
> = {
  'ch1-components': {
    kind: 'flow',
    steps: [
      { label: 'User / Apps', detail: 'Interacts via commands or GUI' },
      { label: 'Shell', detail: 'Outer interface translating commands to syscalls' },
      { label: 'Kernel', detail: 'Inner core managing CPU, RAM, files, I/O & security' },
      { label: 'Hardware', detail: 'Physical CPU, RAM, disk & peripherals' },
    ],
  },
  'ch2-concept': {
    kind: 'table',
    headers: ['Segment', 'Grows / Role', 'Contains'],
    rows: [
      ['E · Environment', 'Top', 'Environment variables & startup arguments'],
      ['S · Stack', 'Grows ↓', 'Local variables, parameters & return addresses'],
      ['H · Heap', 'Grows ↑', 'Dynamically allocated runtime memory'],
      ['D · Data', 'Fixed', 'Initialized global & static variables'],
      ['T · Text (Code)', 'Fixed', 'Executable machine instructions'],
    ],
  },
  'ch2-states': {
    kind: 'flow',
    steps: [
      { label: 'New', detail: 'Process is being created' },
      { label: 'Ready', detail: 'Waiting for CPU allocation' },
      { label: 'Running', detail: 'Executing on CPU' },
      { label: 'Waiting', detail: 'Waiting for I/O or event' },
      { label: 'Terminated', detail: 'Finished execution' },
    ],
  },
  'ch2p2-algorithms': {
    kind: 'table',
    headers: ['Algorithm', 'Gantt Order', 'Avg Waiting Time'],
    rows: [
      ['FCFS (First Come First Served)', 'P1[0–24] → P2[24–27] → P3[27–30]', '(0 + 24 + 27) / 3 = 17 ms'],
      ['SJF (Shortest Job First)', 'P2[0–3] → P3[3–6] → P1[6–30]', '(6 + 0 + 3) / 3 = 3 ms'],
      ['RR (Round Robin, Q=4)', 'P1[0–4] → P2[4–7] → P3[7–10] → P1[10–30]', '(6 + 4 + 7) / 3 = 5.67 ms'],
    ],
  },
  'ch2p2-deadlock': {
    kind: 'flow',
    steps: [
      { label: 'Mutual Exclusion', detail: 'Only one process uses resource at a time' },
      { label: 'Hold and Wait', detail: 'Holding one resource while requesting another' },
      { label: 'No Preemption', detail: 'Resources cannot be forcibly taken away' },
      { label: 'Circular Wait', detail: 'Closed cycle P1 → R2 → P2 → R1 → P1' },
    ],
  },
  'ch3-placement': {
    kind: 'table',
    headers: ['Partition', 'First-Fit', 'Best-Fit ✓', 'Worst-Fit'],
    rows: [
      ['100 KB', '—', '—', '—'],
      ['500 KB', 'P1 (212 KB)', 'P2 (417 KB)', 'P2 (417 KB)'],
      ['200 KB', 'P3 (112 KB)', 'P3 (112 KB)', '—'],
      ['300 KB', '—', 'P1 (212 KB)', 'P3 (112 KB)'],
      ['600 KB', 'P2 (417 KB)', 'P4 (426 KB)', 'P1 (212 KB)'],
    ],
  },
  'ch3-replacement': {
    kind: 'table',
    headers: ['Algorithm', 'Eviction Rule', 'Total Page Faults'],
    rows: [
      ['FIFO (First-In First-Out)', 'Oldest loaded page in queue', '15 page faults'],
      ['OPT (Optimal)', 'Not used for longest future time', '9 page faults'],
      ['LRU (Least Recently Used)', 'Least recently used in past', '12 page faults'],
    ],
  },
  'ch4-s8': {
    kind: 'flow',
    steps: [
      { label: 'Single (1 buffer)', detail: 'Sender waits until buffer empties' },
      { label: 'Double (2 buffers)', detail: 'Buffer swapping — simultaneous read/write' },
      { label: 'Circular (>2 buffers)', detail: 'Ring of buffers for highest transfer rate' },
    ],
  },
  'ch5-disk-viz': {
    kind: 'table',
    headers: ['Algorithm', 'Total Movement', 'Path Formula'],
    rows: [
      ['FCFS (First Come First Served)', '642 tracks', '32+88+127+97+116+8+174'],
      ['SSTF (Shortest Seek Time First)', '208 tracks', '7+19+8+66+58+30+20'],
      ['SCAN (Elevator Algorithm)', '332 tracks', '(199−50)+(199−16)'],
      ['C-SCAN (Circular SCAN)', '391 tracks', '(199−50)+(199−0)+(43−0)'],
    ],
  },
  'net4-mux': {
    kind: 'flow',
    steps: [
      { label: 'n Input Lines', detail: 'Multiple data streams entering the MUX' },
      { label: 'MUX (n → 1)', detail: 'Combines streams onto one physical link' },
      { label: '1 Link · n Channels', detail: 'Shared via FDM (analog), WDM (fiber), or TDM (digital)' },
      { label: 'DEMUX (1 → n)', detail: 'Separates back to component output lines' },
    ],
  },
  'net4-stuffing': {
    kind: 'table',
    headers: ['Approach', 'Flag Pattern', 'Stuffing Rule'],
    rows: [
      ['Byte (Character) Stuffing', '8-bit FLAG byte', 'Insert ESC before accidental FLAG/ESC in data; receiver removes ESC'],
      ['Bit Stuffing', '01111110', 'After five consecutive 1s in data, stuff a 0 bit'],
    ],
  },
  'net4-errors': {
    kind: 'table',
    headers: ['Error Type', 'Definition', 'Example'],
    rows: [
      ['Single-Bit Error', 'Only 1 bit changed (0↔1)', '00000010 → 00001010'],
      ['Burst Error', '2 or more bits changed; length = first to last corrupted bit', 'Length 8 bits spanning 4 flipped positions'],
    ],
  },
  'net4-mac': {
    kind: 'table',
    headers: ['Category', 'Protocols'],
    rows: [
      ['Random Access', 'ALOHA · CSMA · CSMA/CD · CSMA/CA'],
      ['Controlled Access', 'Reservation · Polling · Token Passing'],
      ['Channelization', 'FDMA · TDMA · CDMA'],
    ],
  },
  'net5-binary': {
    kind: 'table',
    headers: ['Bit Weight', '128', '64', '32', '16', '8', '4', '2', '1'],
    rows: [
      ['00100111 (= 39)', '0', '0', '1', '0', '0', '1', '1', '1'],
      ['11111111 (= 255)', '1', '1', '1', '1', '1', '1', '1', '1'],
    ],
  },
  'net5-subnet': {
    kind: 'table',
    headers: ['Example', 'Mask', 'Subnets / Usable Hosts', 'Corrected Broadcasts'],
    rows: [
      ['192.168.10.0/26', '255.255.255.192', '4 subnets · 62 usable hosts', '.63 · .127 · .191 (fixed!) · .255'],
      ['172.16.0.0/22', '255.255.252.0', '64 subnets · 1,022 usable (fixed!)', '3.255 · 7.255 (fixed!) · 11.255'],
    ],
  },
  'net5-arp': {
    kind: 'flow',
    steps: [
      { label: 'ARP Request', detail: 'Broadcast: Who has IP 141.23.56.23?' },
      { label: 'ARP Reply', detail: 'Unicast: My MAC is A4:6E:F4:59:83:AB' },
      { label: 'RARP', detail: 'Broadcast MAC → Server replies with IP' },
    ],
  },
  'net5-nat': {
    kind: 'table',
    headers: ['Mode', 'Mapping', 'Key Feature'],
    rows: [
      ['Static NAT', '1:1 (Fixed)', 'Internal host permanently mapped to fixed public IP'],
      ['Dynamic NAT', 'Pool (FCFS)', 'Public IP assigned for session, returned to pool afterward'],
      ['PAT (Overload)', 'Many:1 (Ports)', 'Multiple hosts share 1 public IP via unique ports (65,536 total)'],
    ],
  },
  'net5-ospf': {
    kind: 'flow',
    steps: [
      { label: 'Area 0 (Backbone)', detail: 'Top layer of OSPF hierarchy (max 50 routers/area)' },
      { label: 'ABR', detail: 'Area Border Router connects Area 1 / Area 51 to Area 0' },
      { label: 'ASBR', detail: 'Connects OSPF to external protocols like EIGRP' },
    ],
  },
  'net6-handshake': {
    kind: 'flow',
    steps: [
      { label: '1. SYN', detail: 'Client → Server: intention to connect & synchronize sequence numbers (seq=8000)' },
      { label: '2. SYN + ACK', detail: 'Server → Client: acknowledges SYN (ack=8001) & sends own seq=15000' },
      { label: '3. ACK', detail: 'Client → Server: confirms connection established (ack=15001)' },
    ],
  },
  'net6-tcp-udp': {
    kind: 'table',
    headers: ['Feature', 'TCP (Transmission Control Protocol)', 'UDP (User Datagram Protocol)'],
    rows: [
      ['Connection', 'Connection-oriented (3-way handshake)', 'Connectionless (no setup)'],
      ['Reliability', 'Reliable, guaranteed delivery, ACKs & retransmission', 'Unreliable, no guaranteed delivery'],
      ['Flow / Error Control', 'Byte-oriented flow control & error control', 'No flow control & no error control'],
      ['Overhead / Examples', 'Higher overhead · HTTP, FTP, Telnet, SMTP', 'Low overhead · DNS, DHCP, RIP, TFTP'],
    ],
  },
  'net6-email': {
    kind: 'flow',
    steps: [
      { label: 'SMTP (Port 25)', detail: 'Sends mail client → server and relays server → server' },
      { label: 'POP3 (Port 110)', detail: 'Downloads messages to client & deletes from server (not centralized)' },
      { label: 'IMAP4 (Port 143)', detail: 'Downloads copies; keeps originals on server until manually deleted' },
    ],
  },
  'net6-dns': {
    kind: 'flow',
    steps: [
      { label: 'Root & TLDs', detail: '.au, .et, .co, .com, .jp, .org hierarchical namespace' },
      { label: 'Second-Level Domain', detail: 'Authoritative zone database files (e.g., cisco.com)' },
      { label: 'FQDN Host Lookup', detail: 'Resolver queries local cache first, forwards if missing (H1.cisco.com)' },
    ],
  },
  'net6-dhcp': {
    kind: 'flow',
    steps: [
      { label: 'D · Discover', detail: 'Client broadcasts request to locate a DHCP server' },
      { label: 'O · Offer', detail: 'Server offers an available IP lease (e.g., 10.0.0.2)' },
      { label: 'R · Request', detail: 'Client formally requests the offered IP address' },
      { label: 'A · ACK', detail: 'Server acknowledges and leases IP for a limited period' },
    ],
  },
  'net7-ppdioo': {
    kind: 'flow',
    steps: [
      { label: 'Prepare', detail: 'Org requirements, strategy, conceptual architecture & technologies' },
      { label: 'Plan', detail: 'Network requirements, site assessment & gap analysis' },
      { label: 'Design', detail: 'Detailed design for availability, reliability, security, scalability & performance' },
      { label: 'Implement', detail: 'Approve, integrate & verify devices without disrupting existing network' },
      { label: 'Operate', detail: 'Final test: daily health, fault detection & performance monitoring' },
      { label: 'Optimize', detail: 'Proactively identify & resolve issues; may lead to redesign' },
    ],
  },
  'net7-layers': {
    kind: 'flow',
    steps: [
      { label: 'Access Layer', detail: 'Connects PCs, printers, IP phones, switches & APs; port security' },
      { label: 'Distribution Layer', detail: 'Aggregates access switches, VLAN routing & access control policies' },
      { label: 'Core (Backbone) Layer', detail: 'High-speed switching between distribution devices & Internet resources' },
    ],
  },
  'net1-modes': {
    kind: 'table',
    headers: ['Mode', 'Direction', 'Examples'],
    rows: [
      ['Simplex', 'One direction only (Unidirectional)', 'Keyboard, Monitor'],
      ['Half-Duplex', 'Both directions, one at a time', 'Walkie-Talkies'],
      ['Full-Duplex', 'Both directions simultaneously', 'Telephone network'],
    ],
  },
  'net2-impairments': {
    kind: 'table',
    headers: ['Impairment', 'Meaning', 'Key Detail'],
    rows: [
      ['Attenuation', 'Loss of energy (converted to heat)', 'Measured in dB (− loss / + gain); fixed with amplifiers'],
      ['Distortion', 'Signal changes form/shape', 'Different frequencies have different speeds/phases'],
      ['Noise', 'Unwanted extra signal', 'Thermal, Induced, Crosstalk (EMI), Impulse · SNR = Signal/Noise'],
    ],
  },
  'net3-osi-tcp': {
    kind: 'table',
    headers: ['OSI Layer(s)', 'TCP/IP Layer', 'Data Unit (PDU)'],
    rows: [
      ['7 Application · 6 Presentation · 5 Session', 'Application', 'Data'],
      ['4 Transport', 'Transport', 'Segments / Datagrams'],
      ['3 Network', 'Internet', 'Packets'],
      ['2 Data Link · 1 Physical', 'Network Interface', 'Frames → Bits'],
    ],
  },
  'net8-workgroup-domain': {
    kind: 'table',
    headers: ['Aspect', 'Workgroup', 'Server Domain (AD DS)'],
    rows: [
      ['Management', 'Decentralized (peer-to-peer)', 'Centralized via Domain Controller (DC)'],
      ['Authentication', 'Local accounts per computer', 'Centralized via Active Directory (AD) + SSO'],
      ['Best Scale', 'Small (up to 20–40 computers)', 'Large enterprise networks'],
      ['Policies', 'No central security/GPO', 'Group Policy Objects (GPO) & security policies'],
    ],
  },
};

function enrichSlide(slide: NoteSection): NoteSection {
  const snap = DIAGRAM_SNAPSHOTS[slide.id];
  if (!snap) return slide;
  if (snap.kind === 'flow' && !slide.flow && snap.steps) {
    return { ...slide, flow: { steps: snap.steps } };
  }
  if (snap.kind === 'table' && !slide.tables?.length && snap.headers && snap.rows) {
    return { ...slide, tables: [{ headers: snap.headers, rows: snap.rows }] };
  }
  return slide;
}

function getBeatCount(slide: NoteSection): number {
  if (slide.flow?.steps?.length) return slide.flow.steps.length;
  if (slide.keyPoints?.length) return slide.keyPoints.length;
  if (slide.splitCards?.length) return slide.splitCards.length;
  if (slide.tables?.[0]?.rows?.length && !slide.tables[0].selfTest) {
    return slide.tables[0].rows.length;
  }
  return 1;
}

/* ========================= PPTX EXPORT (NO PROGRESS BAR + STEP-BY-STEP TRANSITIONS) ========================= */
export async function exportNoteAsPptx(note: StudyNote, chapterTitle?: string): Promise<void> {
  const rawSlides: NoteSection[] = Array.isArray(note.sectionsJson) ? note.sectionsJson : [];
  if (rawSlides.length === 0) return;

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
  pptx.author = 'SE-file';
  pptx.subject = chapterTitle || note.title;
  pptx.title = note.title;

  const W = 13.333;
  const H = 7.5;
  const totalTopics = rawSlides.length;

  // Clean Cover Slide
  const cover = pptx.addSlide();
  cover.background = { color: PALETTE.bg };
  cover.addShape(pptx.ShapeType.roundRect, {
    x: 0.7,
    y: 1.0,
    w: W - 1.4,
    h: H - 2.0,
    rectRadius: 0.2,
    fill: { color: PALETTE.card },
    line: { color: PALETTE.border, width: 1.2 },
  });
  cover.addShape(pptx.ShapeType.rect, { x: 0.7, y: 1.0, w: 0.16, h: H - 2.0, fill: { color: PALETTE.gold } });
  cover.addText('SE-FILE  ·  INTERACTIVE STUDY DECK', {
    x: 1.35,
    y: 2.15,
    w: 10,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: PALETTE.goldDark,
    charSpacing: 2,
    fontFace: 'Calibri',
  });
  cover.addText(note.title, {
    x: 1.35,
    y: 2.7,
    w: 10.5,
    h: 1.45,
    fontSize: 40,
    bold: true,
    color: PALETTE.ink,
    fontFace: 'Calibri',
    valign: 'top',
  });
  cover.addText(
    `${totalTopics} Topics  ·  Step-by-step progressive slides (press → to reveal each point)`,
    {
      x: 1.35,
      y: 4.3,
      w: 10,
      h: 0.5,
      fontSize: 16,
      color: PALETTE.muted,
      fontFace: 'Calibri',
    }
  );
  cover.addShape(pptx.ShapeType.roundRect, {
    x: 1.35,
    y: 5.1,
    w: 2.7,
    h: 0.5,
    rectRadius: 0.25,
    fill: { color: PALETTE.gold },
  });
  cover.addText(`${totalTopics} Topics`, {
    x: 1.35,
    y: 5.1,
    w: 2.7,
    h: 0.5,
    fontSize: 13,
    bold: true,
    color: PALETTE.ink,
    align: 'center',
    valign: 'middle',
    fontFace: 'Calibri',
  });

  // Progressive build slides — every click reveals ONE next transition step (NO progress bar!)
  rawSlides.forEach((raw, topicIdx) => {
    const slideData = enrichSlide(raw);
    const beats = getBeatCount(slideData);

    for (let stepIdx = 0; stepIdx < beats; stepIdx += 1) {
      const isFinalBeat = stepIdx === beats - 1;
      const s = pptx.addSlide();
      s.background = { color: PALETTE.bg };

      // Full-frame balanced white card (NO progress bar at top!)
      const cardX = 0.6;
      const cardY = 0.55;
      const cardW = W - 1.2;
      const cardH = H - 1.1;
      s.addShape(pptx.ShapeType.roundRect, {
        x: cardX,
        y: cardY,
        w: cardW,
        h: cardH,
        rectRadius: 0.18,
        fill: { color: PALETTE.card },
        line: { color: PALETTE.border, width: 1 },
      });

      // Signature EchoTalk vertical Royal Violet right edge rail + Amber slide badge
      s.addShape(pptx.ShapeType.rect, {
        x: cardX + cardW - 0.56,
        y: cardY,
        w: 0.56,
        h: cardH,
        fill: { color: PALETTE.goldDark },
      });
      s.addShape(pptx.ShapeType.ellipse, {
        x: cardX + cardW - 0.46,
        y: cardY + cardH - 0.56,
        w: 0.36,
        h: 0.36,
        fill: { color: PALETTE.gold },
      });
      s.addText(String(topicIdx + 1).padStart(2, '0'), {
        x: cardX + cardW - 0.46,
        y: cardY + cardH - 0.56,
        w: 0.36,
        h: 0.36,
        fontSize: 9.5,
        bold: true,
        color: PALETTE.ink,
        align: 'center',
        valign: 'middle',
        fontFace: 'Calibri',
      });

      const contentX = cardX + 0.62;
      const contentW = cardW - 1.56;
      let curY = cardY + 0.52;

      // Eyebrow badge
      if (slideData.badge) {
        s.addText(slideData.badge.toUpperCase(), {
          x: contentX,
          y: curY,
          w: contentW,
          h: 0.3,
          fontSize: 11,
          bold: true,
          color: PALETTE.goldDark,
          charSpacing: 1.3,
          fontFace: 'Calibri',
        });
        curY += 0.34;
      }

      // Slide Title
      s.addText(slideData.title, {
        x: contentX,
        y: curY,
        w: contentW,
        h: slideData.title.length > 52 ? 0.96 : 0.64,
        fontSize: slideData.title.length > 58 ? 26 : 31,
        bold: true,
        color: PALETTE.ink,
        fontFace: 'Calibri',
        valign: 'top',
      });
      curY += slideData.title.length > 52 ? 1.02 : 0.72;

      // Summary line
      if (slideData.summary) {
        const sumLines = Math.max(1, Math.ceil(slideData.summary.length / 95));
        const sumH = Math.min(1.05, sumLines * 0.31 + 0.1);
        s.addText(slideData.summary, {
          x: contentX,
          y: curY,
          w: contentW,
          h: sumH,
          fontSize: 15,
          color: PALETTE.muted,
          fontFace: 'Calibri',
          valign: 'top',
        });
        curY += sumH + 0.22;
      }

      const maxBodyY = cardY + cardH - (isFinalBeat && slideData.callout ? 1.5 : 0.85);

      // 1) Progressive Flow Pills (highlight active step + reveal detail)
      if (slideData.flow?.steps?.length) {
        const steps = slideData.flow.steps;
        const n = steps.length;
        const gap = 0.22;
        const pillW = Math.min(2.7, (contentW - gap * (n - 1)) / n);
        steps.forEach((st, i) => {
          const active = i === stepIdx;
          const reached = i <= stepIdx;
          const px = contentX + i * (pillW + gap);
          s.addShape(pptx.ShapeType.roundRect, {
            x: px,
            y: curY,
            w: pillW,
            h: 0.6,
            rectRadius: 0.3,
            fill: { color: active ? PALETTE.gold : reached ? PALETTE.ink : 'ECEFF2' },
          });
          s.addText(st.label, {
            x: px + 0.08,
            y: curY,
            w: pillW - 0.16,
            h: 0.6,
            fontSize: n >= 5 ? 11 : 13,
            bold: true,
            color: active ? PALETTE.ink : reached ? PALETTE.white : '9AA1AD',
            align: 'center',
            valign: 'middle',
            fontFace: 'Calibri',
          });
          if (i < n - 1) {
            s.addText('→', {
              x: px + pillW,
              y: curY,
              w: gap,
              h: 0.6,
              fontSize: 14,
              bold: true,
              color: reached ? PALETTE.goldDark : 'CDD3DC',
              align: 'center',
              valign: 'middle',
            });
          }
        });
        curY += 0.92;

        // Show active step detail prominently (+ brief list of reached steps)
        const activeStep = steps[stepIdx];
        if (activeStep?.detail) {
          s.addShape(pptx.ShapeType.rect, { x: contentX, y: curY, w: 0.08, h: 0.72, fill: { color: PALETTE.gold } });
          s.addText(
            [
              { text: `${activeStep.label}: `, options: { bold: true, color: PALETTE.ink } },
              { text: activeStep.detail, options: { color: PALETTE.muted } },
            ],
            { x: contentX + 0.24, y: curY, w: contentW - 0.3, h: 0.72, fontSize: 15, fontFace: 'Calibri', valign: 'middle' }
          );
          curY += 0.92;
        }
      }

      // 2) Progressive Key Bullet Cards (matches exact Question 3 MCQ option card style!)
      if (!slideData.flow?.steps?.length && slideData.keyPoints?.length) {
        const visiblePts = slideData.keyPoints.slice(0, stepIdx + 1);
        const totalPts = slideData.keyPoints.length;
        const isSparse = totalPts <= 4;
        const gap = isSparse ? 0.2 : 0.12;
        const availH = Math.max(2.0, maxBodyY - curY);
        const rowH = Math.min(isSparse ? 0.88 : 0.62, Math.max(0.44, (availH - gap * (totalPts - 1)) / totalPts));
        const fontSize = isSparse ? 18 : totalPts > 6 ? 13 : 15;
        visiblePts.forEach((pt, i) => {
          if (curY > maxBodyY - 0.3) return;
          s.addShape(pptx.ShapeType.roundRect, {
            x: contentX,
            y: curY,
            w: contentW,
            h: rowH,
            rectRadius: 0.12,
            fill: { color: PALETTE.card },
            line: { color: PALETTE.border, width: 0.9 },
          });
          const badgeSize = Math.min(0.46, rowH - 0.2);
          s.addShape(pptx.ShapeType.roundRect, {
            x: contentX + 0.18,
            y: curY + (rowH - badgeSize) / 2,
            w: badgeSize,
            h: badgeSize,
            rectRadius: 0.08,
            fill: { color: PALETTE.goldSoft },
          });
          s.addText(String(i + 1).padStart(2, '0'), {
            x: contentX + 0.18,
            y: curY + (rowH - badgeSize) / 2,
            w: badgeSize,
            h: badgeSize,
            fontSize: 10.5,
            bold: true,
            color: PALETTE.goldDark,
            align: 'center',
            valign: 'middle',
            fontFace: 'Calibri',
          });
          s.addText(pt, {
            x: contentX + 0.28 + badgeSize,
            y: curY + 0.04,
            w: contentW - badgeSize - 0.48,
            h: rowH - 0.08,
            fontSize,
            color: PALETTE.ink,
            fontFace: 'Calibri',
            valign: 'middle',
          });
          curY += rowH + gap;
        });
      }

      // 3) Progressive Split Comparison Columns (reveal 1..stepIdx+1!)
      if (slideData.splitCards?.length && curY < maxBodyY - 0.6) {
        const allCols = slideData.splitCards;
        const visibleCols = allCols.slice(0, stepIdx + 1);
        const gap = 0.44;
        const colW = (contentW - gap * (allCols.length - 1)) / allCols.length;
        const colH = Math.min(3.1, Math.max(1.6, maxBodyY - curY));
        visibleCols.forEach((c, i) => {
          const cx = contentX + i * (colW + gap);
          s.addShape(pptx.ShapeType.rect, { x: cx, y: curY + 0.04, w: 0.08, h: colH - 0.12, fill: { color: PALETTE.gold } });
          let ty = curY;
          s.addText(c.title, {
            x: cx + 0.24,
            y: ty,
            w: colW - 0.26,
            h: 0.4,
            fontSize: allCols.length >= 3 ? 15.5 : 18,
            bold: true,
            color: PALETTE.ink,
            fontFace: 'Calibri',
          });
          ty += 0.4;
          if (c.subtitle) {
            s.addText(c.subtitle, {
              x: cx + 0.24,
              y: ty,
              w: colW - 0.26,
              h: 0.3,
              fontSize: 12,
              bold: true,
              color: PALETTE.goldDark,
              fontFace: 'Calibri',
            });
            ty += 0.34;
          }
          const bodyText = c.points.map((p) => `• ${p}`).join('\n');
          s.addText(bodyText, {
            x: cx + 0.24,
            y: ty,
            w: colW - 0.26,
            h: Math.max(0.8, colH - (ty - curY)),
            fontSize: allCols.length >= 3 ? 12.5 : 14,
            color: PALETTE.muted,
            fontFace: 'Calibri',
            valign: 'top',
            lineSpacingMultiple: 1.3,
          });
        });
      }

      // 4) Progressive Table (reveal rows 1..stepIdx+1!)
      if (slideData.tables?.[0] && curY < maxBodyY - 0.5) {
        const tbl = slideData.tables[0];
        const visibleRows = tbl.selfTest ? tbl.rows : tbl.rows.slice(0, stepIdx + 1);
        const headerBorder: [PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps] = [
          { pt: 0, color: PALETTE.border },
          { pt: 0, color: PALETTE.border },
          { pt: 1, color: PALETTE.border },
          { pt: 0, color: PALETTE.border },
        ];
        const cellBorder: [PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps, PptxGenJS.BorderProps] = [
          { pt: 0, color: PALETTE.border },
          { pt: 0, color: PALETTE.border },
          { pt: 0.6, color: PALETTE.border },
          { pt: 0, color: PALETTE.border },
        ];
        const rowsData: PptxGenJS.TableRow[] = [
          tbl.headers.map((h) => ({
            text: h.toUpperCase(),
            options: {
              bold: true,
              fontSize: 10.5,
              color: PALETTE.white,
              fill: { color: PALETTE.goldDark },
              border: headerBorder,
              margin: [6, 9, 6, 9] as [number, number, number, number],
            },
          })),
          ...visibleRows.map((r) =>
            r.map((cell, ci) => ({
              text: cell,
              options: {
                bold: ci === 0,
                fontSize: tbl.rows.length > 7 ? 11 : 12.5,
                color: ci === 0 ? PALETTE.ink : PALETTE.muted,
                fill: { color: PALETTE.card },
                border: cellBorder,
                margin: [5, 9, 5, 9] as [number, number, number, number],
              },
            }))
          ),
        ];
        s.addTable(rowsData, {
          x: contentX,
          y: curY,
          w: contentW,
          fontFace: 'Calibri',
          autoPage: false,
        });
      }

      // Formula / Exam Tip callout on FINAL beat of each topic
      if (isFinalBeat && slideData.callout) {
        const cy = cardY + cardH - 1.32;
        s.addShape(pptx.ShapeType.rect, { x: contentX, y: cy, w: contentW, h: 0.7, fill: { color: PALETTE.goldSoft } });
        s.addShape(pptx.ShapeType.rect, { x: contentX, y: cy, w: 0.08, h: 0.7, fill: { color: PALETTE.gold } });
        s.addText(
          [
            { text: `${slideData.callout.title}: `, options: { bold: true, color: PALETTE.ink } },
            { text: slideData.callout.content, options: { color: PALETTE.muted } },
          ],
          { x: contentX + 0.24, y: cy + 0.06, w: contentW - 0.36, h: 0.58, fontSize: 12.5, fontFace: 'Calibri', valign: 'middle' }
        );
      }

      // Subtle minimal footer (no progress bar!)
      s.addShape(pptx.ShapeType.line, {
        x: contentX,
        y: cardY + cardH - 0.48,
        w: contentW,
        h: 0,
        line: { color: PALETTE.border, width: 0.7 },
      });
      s.addText(`SE-file  ·  ${chapterTitle || note.title}`, {
        x: contentX,
        y: cardY + cardH - 0.4,
        w: contentW - 2.2,
        h: 0.28,
        fontSize: 9.5,
        color: PALETTE.muted,
        fontFace: 'Calibri',
      });
      s.addText(`${topicIdx + 1} / ${totalTopics}`, {
        x: contentX + contentW - 1.8,
        y: cardY + cardH - 0.4,
        w: 1.8,
        h: 0.28,
        fontSize: 9.5,
        bold: true,
        color: PALETTE.muted,
        align: 'right',
        fontFace: 'Calibri',
      });
    }
  });

  await pptx.writeFile({ fileName: `${sanitizeFilename(chapterTitle || note.title)}.pptx` });
}

/* ========================= PDF EXPORT (NO PROGRESS BAR + TIGHT BALANCED CARD) ========================= */
export async function exportNoteAsPdf(note: StudyNote, chapterTitle?: string): Promise<void> {
  const rawSlides: NoteSection[] = Array.isArray(note.sectionsJson) ? note.sectionsJson : [];
  if (rawSlides.length === 0) return;

  // Widescreen 16:9 in mm: 338.67 x 190.5 mm
  const W = 338.67;
  const H = 190.5;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [W, H] });
  const total = rawSlides.length;

  const setFill = (hex: string) => {
    const n = parseInt(hex, 16);
    doc.setFillColor((n >> 16) & 255, (n >> 8) & 255, n & 255);
  };
  const setDraw = (hex: string) => {
    const n = parseInt(hex, 16);
    doc.setDrawColor((n >> 16) & 255, (n >> 8) & 255, n & 255);
  };
  const setText = (hex: string) => {
    const n = parseInt(hex, 16);
    doc.setTextColor((n >> 16) & 255, (n >> 8) & 255, n & 255);
  };

  // Cover slide
  setFill(PALETTE.bg);
  doc.rect(0, 0, W, H, 'F');
  setFill(PALETTE.card);
  setDraw(PALETTE.border);
  doc.setLineWidth(0.4);
  doc.roundedRect(16, 22, W - 32, H - 44, 5, 5, 'FD');
  setFill(PALETTE.gold);
  doc.rect(16, 22, 4.5, H - 44, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(PALETTE.goldDark);
  doc.text('SE-FILE  ·  STUDY DECK', 34, 62);

  doc.setFontSize(34);
  setText(PALETTE.ink);
  const coverLines = doc.splitTextToSize(note.title, W - 80);
  doc.text(coverLines, 34, 82);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(16);
  setText(PALETTE.muted);
  doc.text(`${total} Clean Study Slides${note.subtitle ? `  ·  ${note.subtitle}` : ''}`, 34, 120);

  setFill(PALETTE.gold);
  doc.roundedRect(34, 134, 54, 13, 6.5, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(PALETTE.ink);
  doc.text(`${total} Slides`, 61, 142, { align: 'center' });

  // Content slides — NO progress bar, clean full card
  rawSlides.forEach((raw, idx) => {
    doc.addPage([W, H], 'landscape');
    const slideData = enrichSlide(raw);

    setFill(PALETTE.bg);
    doc.rect(0, 0, W, H, 'F');

    const cx = 16;
    const cy = 14;
    const cw = W - 32;
    const ch = H - 28;
    setFill(PALETTE.card);
    setDraw(PALETTE.border);
    doc.setLineWidth(0.35);
    doc.roundedRect(cx, cy, cw, ch, 4.5, 4.5, 'FD');

    const x = cx + 16;
    const innerW = cw - 32;
    let y = cy + 16;

    if (slideData.badge) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      setText(PALETTE.goldDark);
      doc.text(slideData.badge.toUpperCase(), x, y);
      y += 9;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(slideData.title.length > 56 ? 22 : 26);
    setText(PALETTE.ink);
    const titleLines = doc.splitTextToSize(slideData.title, innerW);
    doc.text(titleLines, x, y);
    y += titleLines.length * 10 + 3;

    if (slideData.summary) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(13.5);
      setText(PALETTE.muted);
      const sumLines = doc.splitTextToSize(slideData.summary, innerW);
      doc.text(sumLines.slice(0, 3), x, y);
      y += Math.min(3, sumLines.length) * 6.5 + 6;
    }

    const maxBodyY = cy + ch - (slideData.callout ? 34 : 18);

    if (slideData.flow?.steps?.length) {
      const steps = slideData.flow.steps;
      const gap = 5.5;
      const pillW = Math.min(64, (innerW - gap * (steps.length - 1)) / steps.length);
      steps.forEach((st, i) => {
        const px = x + i * (pillW + gap);
        setFill(i === steps.length - 1 ? PALETTE.gold : PALETTE.ink);
        doc.roundedRect(px, y - 3.5, pillW, 13.5, 6.75, 6.75, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(steps.length >= 5 ? 9.2 : 10.8);
        setText(i === steps.length - 1 ? PALETTE.ink : PALETTE.white);
        doc.text(doc.splitTextToSize(st.label, pillW - 4)[0], px + pillW / 2, y + 4.5, { align: 'center' });
        if (i < steps.length - 1) {
          setText(PALETTE.goldDark);
          doc.setFontSize(12);
          doc.text('>', px + pillW + gap / 2, y + 4.5, { align: 'center' });
        }
      });
      y += 17;
      steps.forEach((st) => {
        if (!st.detail || y > maxBodyY - 6) return;
        setFill(PALETTE.gold);
        doc.rect(x, y - 3, 1.6, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11.5);
        setText(PALETTE.ink);
        const prefix = `${st.label}: `;
        doc.text(prefix, x + 5, y + 2.2);
        const pw = doc.getTextWidth(prefix);
        doc.setFont('helvetica', 'normal');
        setText(PALETTE.muted);
        const dLine = doc.splitTextToSize(st.detail, innerW - pw - 7);
        doc.text(dLine[0] || '', x + 5 + pw, y + 2.2);
        y += 11;
      });
    }

    if (!slideData.flow?.steps?.length && slideData.keyPoints?.length) {
      doc.setFont('helvetica', 'normal');
      const fSize = slideData.keyPoints.length > 6 ? 12 : 14.5;
      doc.setFontSize(fSize);
      slideData.keyPoints.forEach((pt) => {
        if (y > maxBodyY - 4) return;
        setFill(PALETTE.gold);
        doc.circle(x + 2, y - 1.3, 1.5, 'F');
        setText(PALETTE.ink);
        const lines = doc.splitTextToSize(pt, innerW - 9);
        doc.text(lines.slice(0, 2), x + 7.5, y);
        y += Math.min(2, lines.length) * 6.8 + 5;
      });
    }

    if (slideData.splitCards?.length && y < maxBodyY - 18) {
      const cols = slideData.splitCards;
      const gap = 11;
      const colW = (innerW - gap * (cols.length - 1)) / cols.length;
      const colTop = y;
      cols.forEach((c, i) => {
        const sx = x + i * (colW + gap);
        let ty = colTop;
        setFill(PALETTE.gold);
        doc.rect(sx, ty - 3, 2, Math.min(64, maxBodyY - colTop), 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(cols.length >= 3 ? 13 : 15);
        setText(PALETTE.ink);
        doc.text(c.title, sx + 5.5, ty + 1.5);
        ty += 8.5;
        if (c.subtitle) {
          doc.setFontSize(10);
          setText(PALETTE.goldDark);
          doc.text(c.subtitle, sx + 5.5, ty);
          ty += 7;
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(cols.length >= 3 ? 10.5 : 12);
        setText(PALETTE.muted);
        c.points.forEach((p) => {
          if (ty > maxBodyY - 4) return;
          const lines = doc.splitTextToSize(`• ${p}`, colW - 8);
          doc.text(lines.slice(0, 2), sx + 5.5, ty);
          ty += Math.min(2, lines.length) * 5.6 + 3;
        });
      });
    }

    if (slideData.tables?.[0] && y < maxBodyY - 14) {
      const tbl = slideData.tables[0];
      const colW = innerW / tbl.headers.length;
      setFill(PALETTE.bg);
      doc.rect(x, y - 4, innerW, 9.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      setText(PALETTE.muted);
      tbl.headers.forEach((h, ci) => {
        doc.text(h.toUpperCase(), x + ci * colW + 3, y + 1.8);
      });
      y += 7.5;
      setDraw(PALETTE.border);
      doc.setLineWidth(0.25);
      doc.line(x, y - 1.5, x + innerW, y - 1.5);

      const rowSize = tbl.rows.length > 7 ? 9.5 : 11;
      const rowH = tbl.rows.length > 7 ? 8.2 : 10;
      tbl.rows.forEach((row) => {
        if (y > maxBodyY - 2) return;
        row.forEach((cell, ci) => {
          doc.setFont('helvetica', ci === 0 ? 'bold' : 'normal');
          doc.setFontSize(rowSize);
          setText(ci === 0 ? PALETTE.ink : PALETTE.muted);
          doc.text(doc.splitTextToSize(cell, colW - 5)[0] || '', x + ci * colW + 3, y + 4.2);
        });
        y += rowH;
        doc.line(x, y - 1.5, x + innerW, y - 1.5);
      });
    }

    if (slideData.callout) {
      const fy = cy + ch - 29;
      setFill(PALETTE.goldSoft);
      doc.rect(x, fy, innerW, 14.5, 'F');
      setFill(PALETTE.gold);
      doc.rect(x, fy, 2, 14.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      setText(PALETTE.ink);
      const tLine = doc.splitTextToSize(`${slideData.callout.title}: ${slideData.callout.content}`, innerW - 9);
      doc.text(tLine.slice(0, 2), x + 5.5, fy + 6.5);
    }

    // Minimal footer (no progress bar!)
    setDraw(PALETTE.border);
    doc.setLineWidth(0.25);
    doc.line(x, cy + ch - 11, x + innerW, cy + ch - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(PALETTE.muted);
    doc.text(`SE-file  ·  ${chapterTitle || note.title}`, x, cy + ch - 5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${idx + 1} / ${total}`, x + innerW, cy + ch - 5, { align: 'right' });
  });

  doc.save(`${sanitizeFilename(chapterTitle || note.title)}.pdf`);
}
