import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GOLD = '#F4BE0B';

/* 1. Animated TCP 3-Way Handshake & Termination (Ch 6 Slides 7–8, 14–15) */
export function TcpHandshakeDiagram({ activeStep }: { activeStep: number }) {
  const [mode, setMode] = useState<'open' | 'close'>('open');
  const step = Math.min(activeStep, 2);

  const flows =
    mode === 'open'
      ? [
          { from: 'left', label: '1. SYN', sub: 'seq = 8000 · Request open & sync seq#' },
          { from: 'right', label: '2. SYN + ACK', sub: 'seq = 15000 · ack = 8001' },
          { from: 'left', label: '3. ACK', sub: 'ack = 15001 · Connected!' },
        ]
      : [
          { from: 'left', label: '1. FIN', sub: 'seq = x · ack = y · Active close' },
          { from: 'right', label: '2. FIN + ACK', sub: 'seq = y · ack = x + 1 · Passive close' },
          { from: 'left', label: '3. ACK', sub: 'seq = x · ack = y + 1 · Terminated!' },
        ];

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode('open')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            mode === 'open' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Establish (SYN / SYN-ACK / ACK)
        </button>
        <button
          type="button"
          onClick={() => setMode('close')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            mode === 'close' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Terminate (FIN / FIN-ACK / ACK)
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-secondary/20 px-6 py-5 space-y-3">
        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <span className="rounded-lg bg-primary text-primary-foreground px-3 py-1">Client ({mode === 'open' ? 'Active open' : 'Active close'})</span>
          <span className="rounded-lg border border-border bg-card text-foreground px-3 py-1">Server ({mode === 'open' ? 'Passive open' : 'Passive close'})</span>
        </div>

        <div className="space-y-2.5 pt-1">
          {flows.map((f, i) => {
            const shown = i <= step;
            const active = i === step;
            return (
              <motion.div
                key={`${mode}-${i}`}
                initial={false}
                animate={{ opacity: shown ? 1 : 0.2, x: shown ? 0 : f.from === 'left' ? -12 : 12 }}
                className={`flex items-center gap-3 ${f.from === 'right' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`rounded-xl px-4 py-2 text-xs font-mono font-bold shrink-0 ${
                    active ? 'bg-[#F4BE0B] text-[#111315] shadow-sm' : 'bg-card border border-border text-foreground'
                  }`}
                >
                  {f.label}
                </div>
                <div className="flex-1 h-0.5 bg-gradient-to-r from-[#F4BE0B] to-border" />
                <span className="text-xs font-mono text-muted-foreground shrink-0">{f.sub}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 2. Interactive TCP vs UDP Switcher (Ch 6 Slides 6–18) */
export function TcpVsUdpDiagram() {
  const [proto, setProto] = useState<'TCP' | 'UDP'>('TCP');
  const d =
    proto === 'TCP'
      ? {
          tag: 'Connection-Oriented · Reliable · Byte-Stream Pipeline',
          points: [
            ['Connection', 'Virtual connection via 3-way handshake'],
            ['Reliability', 'Checksum + Acknowledgment + Retransmission'],
            ['Ordering', 'Sequence & Acknowledgment numbers (byte numbers!)'],
            ['Control', 'Flow control + Congestion control'],
            ['Direction', 'Full-duplex (send & receive buffers both ways)'],
          ],
          apps: ['FTP (21/20)', 'SMTP (25)', 'Telnet (23)', 'POP3 / IMAP4'],
        }
      : {
          tag: 'Connectionless · Low Overhead · Best-Effort Delivery',
          points: [
            ['Connection', 'No handshake — sends immediately'],
            ['Reliability', 'NO guaranteed delivery; sender unaware of loss/duplication'],
            ['Flow Control', 'None'],
            ['Error Control', 'No error-control recovery mechanism'],
            ['Advantage', 'Very simple, fast, low overhead data delivery'],
          ],
          apps: ['DNS', 'DHCP', 'RIP', 'TFTP'],
        };

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        {(['TCP', 'UDP'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setProto(p)}
            className={`rounded-full px-5 py-1.5 transition-all ${
              proto === p ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {p === 'TCP' ? 'TCP (Reliable)' : 'UDP (Lightweight)'}
          </button>
        ))}
      </div>
      <p className="text-xs font-mono font-semibold text-[#B8860B] dark:text-[#F4BE0B]">{d.tag}</p>
      <div className="grid gap-2">
        {d.points.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-2.5 text-xs sm:text-sm">
            <span className="font-bold text-foreground shrink-0">{k}</span>
            <span className="text-muted-foreground text-right">{v}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-bold uppercase text-muted-foreground">Used by:</span>
        {d.apps.map((a) => (
          <span key={a} className="rounded-full bg-[#FFF6D6] dark:bg-[#F4BE0B]/20 px-3 py-1 font-mono text-xs font-bold text-[#9A6E00] dark:text-[#F4BE0B]">
            {a}
          </span>
        ))}
      </div>
    </div>
  );
}

/* 3. Interactive Email Protocols: SMTP + POP3 vs IMAP4 (Ch 6 Slides 20–22) */
export function EmailProtocolsDiagram() {
  const [recv, setRecv] = useState<'POP3' | 'IMAP4'>('IMAP4');
  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        {(['POP3', 'IMAP4'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setRecv(p)}
            className={`rounded-full px-4 py-1.5 transition-all ${
              recv === p ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {p === 'POP3' ? 'POP3 (Download & Delete)' : 'IMAP4 (Keep on Server)'}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/20 px-6 py-6">
        <div className="rounded-xl bg-primary text-primary-foreground px-4 py-3 text-center">
          <p className="text-xs font-bold">Sender</p>
          <p className="text-[10px] font-mono opacity-75">user@domain</p>
        </div>
        <motion.div
          animate={{ x: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="rounded-full bg-[#F4BE0B] text-[#111315] px-4 py-1.5 text-xs font-bold"
        >
          SMTP · Port 25 →
        </motion.div>
        <div className="rounded-xl border-2 border-[#F4BE0B] bg-card px-4 py-3 text-center">
          <p className="text-xs font-bold">Mail Server</p>
          <p className="text-[10px] font-mono text-muted-foreground">
            {recv === 'POP3' ? 'Deletes after fetch' : 'Keeps originals!'}
          </p>
        </div>
        <motion.div
          animate={{ x: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2, delay: 0.4 }}
          className="rounded-full bg-emerald-600 text-white px-4 py-1.5 text-xs font-bold"
        >
          {recv} →
        </motion.div>
        <div className="rounded-xl bg-primary text-primary-foreground px-4 py-3 text-center">
          <p className="text-xs font-bold">Client</p>
          <p className="text-[10px] font-mono opacity-75">
            {recv === 'POP3' ? 'Not centralized' : 'Views copies'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* 4. Interactive DNS Hierarchy Tree (Ch 6 Slides 23–25) */
export function DnsHierarchyDiagram({ activeStep }: { activeStep: number }) {
  const step = Math.min(activeStep, 2);
  return (
    <div className="space-y-3 text-center">
      <svg viewBox="0 0 560 220" className="w-full max-w-2xl mx-auto h-auto">
        {/* Root */}
        <circle cx="280" cy="24" r="10" fill={GOLD} />
        <text x="280" y="10" textAnchor="middle" className="fill-foreground text-[11px] font-bold">Registration Authority (Root)</text>

        {/* TLD level */}
        <motion.g animate={{ opacity: step >= 0 ? 1 : 0.25 }}>
          {[
            { x: 100, label: '.com' },
            { x: 220, label: '.gov' },
            { x: 340, label: '.mil' },
            { x: 460, label: '.org/.edu/.et' },
          ].map((n) => (
            <g key={n.label}>
              <line x1="280" y1="32" x2={n.x} y2="76" stroke="hsl(var(--foreground))" strokeOpacity="0.3" strokeWidth="1.8" />
              <rect x={n.x - 42} y="78" width="84" height="28" rx="14" fill="hsl(var(--card))" stroke={n.label === '.com' ? GOLD : 'hsl(var(--border))'} strokeWidth={n.label === '.com' ? '2.2' : '1.5'} />
              <text x={n.x} y="96" textAnchor="middle" className="fill-foreground text-[11px] font-mono font-bold">{n.label}</text>
            </g>
          ))}
        </motion.g>

        {/* Second level */}
        <motion.g animate={{ opacity: step >= 1 ? 1 : 0.2 }}>
          <line x1="100" y1="106" x2="100" y2="136" stroke={GOLD} strokeWidth="2" />
          <rect x="60" y="138" width="80" height="26" rx="13" fill="hsl(var(--primary))" />
          <text x="100" y="155" textAnchor="middle" fill="hsl(var(--primary-foreground))" className="text-[11px] font-mono font-bold">cisco</text>
          {[
            { x: 220, label: 'nasa' },
            { x: 340, label: 'army' },
            { x: 460, label: 'redcross' },
          ].map((n) => (
            <g key={n.label}>
              <line x1={n.x} y1="106" x2={n.x} y2="136" stroke="hsl(var(--foreground))" strokeOpacity="0.25" strokeWidth="1.5" />
              <rect x={n.x - 38} y="138" width="76" height="26" rx="13" fill="hsl(var(--secondary))" />
              <text x={n.x} y="155" textAnchor="middle" className="fill-muted-foreground text-[11px] font-mono font-semibold">{n.label}</text>
            </g>
          ))}
        </motion.g>

        {/* Host H1 -> FQDN */}
        <motion.g animate={{ opacity: step >= 2 ? 1 : 0.2 }}>
          <line x1="100" y1="164" x2="100" y2="186" stroke={GOLD} strokeWidth="2.5" />
          <rect x="34" y="186" width="132" height="28" rx="14" fill={GOLD} />
          <text x="100" y="204" textAnchor="middle" fill="#111315" className="text-[11px] font-mono font-extrabold">H1.cisco.com</text>
        </motion.g>
      </svg>
      <p className="text-xs text-muted-foreground">
        {step === 0 && 'Top-Level Domains (TLDs): .com (business), .org (non-profit), .et (Ethiopia), .au (Australia), .co (Colombia), .jp (Japan).'}
        {step === 1 && 'Each domain manages its own zone database files & resource records.'}
        {step >= 2 && 'FQDN (Fully Qualified Domain Name): H1.cisco.com defines the exact location in the DNS hierarchy!'}
      </p>
    </div>
  );
}

/* 5. Animated DHCP DORA Sequence (Ch 6 Slide 30) */
export function DhcpDoraDiagram({ activeStep }: { activeStep: number }) {
  const steps = [
    { key: 'D', name: 'DHCP Discover', dir: 'Client → Server', msg: 'Is there a DHCP Server out there?' },
    { key: 'O', name: 'DHCP Offer', dir: 'Server → Client', msg: 'Yes, would you like address 10.0.0.2?' },
    { key: 'R', name: 'DHCP Request', dir: 'Client → Server', msg: "OK, I'll take it!" },
    { key: 'A', name: 'DHCP ACK', dir: 'Server → Client', msg: "OK, it's yours! (Lease active)" },
  ];
  const idx = Math.min(activeStep, 3);

  return (
    <div className="grid sm:grid-cols-4 gap-3">
      {steps.map((s, i) => {
        const active = i === idx;
        const done = i <= idx;
        return (
          <motion.div
            key={s.key}
            initial={false}
            animate={{ opacity: done ? 1 : 0.3, scale: active ? 1.03 : 1 }}
            className={`rounded-2xl border p-4 space-y-1.5 transition-colors ${
              active ? 'border-[#F4BE0B] bg-[#FFFBEF] dark:bg-[#F4BE0B]/15' : 'border-border bg-card'
            }`}
          >
            <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-extrabold ${active ? 'bg-[#F4BE0B] text-[#111315]' : 'bg-primary text-primary-foreground'}`}>
              {s.key}
            </span>
            <p className="font-display text-sm font-bold text-foreground">{s.name}</p>
            <p className="text-[10px] font-mono text-[#B8860B] dark:text-[#F4BE0B] font-semibold">{s.dir}</p>
            <p className="text-xs text-muted-foreground">{s.msg}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

/* 6. Interactive Cisco PPDIOO Lifecycle Wheel (Ch 7 Slides 34–37) */
export function PpdiooCycleDiagram({ activeStep }: { activeStep: number }) {
  const phases = [
    { name: 'Prepare', desc: 'Org requirements, network strategy, conceptual architecture & supporting technologies.' },
    { name: 'Plan', desc: 'Where installed, who needs services, assess sites, and run a gap analysis.' },
    { name: 'Design', desc: 'Detailed design supporting availability, reliability, security, scalability & performance.' },
    { name: 'Implement', desc: 'Begins after design approval — integrate devices WITHOUT disrupting existing network.' },
    { name: 'Operate', desc: 'Final test of appropriateness: daily health, fault detection & performance monitoring.' },
    { name: 'Optimize', desc: 'Proactively fix issues before impact; may lead to network redesign if errors or new apps appear.' },
  ];
  const idx = Math.min(activeStep, 5);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {phases.map((p, i) => {
          const active = i === idx;
          const reached = i <= idx;
          return (
            <motion.div
              key={p.name}
              animate={{ scale: active ? 1.04 : 1, opacity: reached ? 1 : 0.45 }}
              className={`rounded-2xl border p-3.5 text-center transition-colors ${
                active
                  ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315] shadow-sm'
                  : reached
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground'
              }`}
            >
              <p className="text-[10px] font-mono opacity-80">{i + 1}/6</p>
              <p className="font-display text-sm font-extrabold mt-0.5">{p.name}</p>
            </motion.div>
          );
        })}
      </div>
      <div className="rounded-xl border border-border bg-secondary/30 border-l-4 border-l-[#F4BE0B] px-5 py-4 text-sm text-foreground">
        <strong>{phases[idx].name} Phase:</strong> <span className="text-muted-foreground">{phases[idx].desc}</span>
      </div>
    </div>
  );
}

/* 7. Interactive Hierarchical Network Design Layers (Ch 7 Slides 38–42) */
export function HierarchicalDesignDiagram({ activeStep }: { activeStep: number }) {
  const [layer, setLayer] = useState<'core' | 'dist' | 'access'>(
    activeStep === 0 ? 'access' : activeStep === 1 ? 'dist' : 'core'
  );
  const info = {
    core: {
      title: 'Core (Backbone) Layer',
      desc: 'High-speed switching & transport backbone interconnecting distribution devices and Internet resources. Must be highly available, redundant, and forward large traffic quickly.',
      devs: 'High-speed core switches / routers',
      redundancy: 'Full redundancy (2+ core switches)',
    },
    dist: {
      title: 'Distribution Layer',
      desc: 'Aggregates access-layer switch traffic before forwarding to Core. Performs routing between VLANs (Virtual LANs) and enforces policy-based access control.',
      devs: 'High-performance Layer 3 switches with redundancy',
      redundancy: 'Connected to 2+ Core switches',
    },
    access: {
      title: 'Access Layer',
      desc: 'Connects end devices (PCs, printers, IP phones). Controls which devices may connect using port security.',
      devs: 'Routers, switches, bridges, hubs, wireless APs',
      redundancy: 'ONLY layer with limited redundancy (end nodes connect to 1 switch)',
    },
  }[layer];

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <div className="flex flex-col items-center gap-2.5 w-full md:w-72 shrink-0">
        {[
          { id: 'core' as const, label: 'Core Layer', sub: 'High-Speed Backbone', w: 'w-44' },
          { id: 'dist' as const, label: 'Distribution Layer', sub: 'VLAN Routing & Policies', w: 'w-56' },
          { id: 'access' as const, label: 'Access Layer', sub: 'PCs · Printers · IP Phones · APs', w: 'w-72' },
        ].map((l) => {
          const active = layer === l.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setLayer(l.id)}
              className={`${l.w} rounded-2xl border-2 px-4 py-3 text-center transition-all ${
                active
                  ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315] shadow-sm scale-[1.03]'
                  : 'border-border bg-card text-foreground hover:border-foreground/30'
              }`}
            >
              <p className="font-display text-sm font-extrabold">{l.label}</p>
              <p className={`text-[10px] ${active ? 'opacity-80' : 'text-muted-foreground'}`}>{l.sub}</p>
            </button>
          );
        })}
      </div>

      <div className="flex-1 rounded-2xl border border-border bg-secondary/25 border-l-4 border-l-[#F4BE0B] p-5 space-y-2.5 w-full">
        <p className="font-display text-lg font-bold text-foreground">{info.title}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{info.desc}</p>
        <div className="grid sm:grid-cols-2 gap-2 pt-1 text-xs">
          <p className="rounded-lg bg-card border border-border px-3 py-2"><strong>Devices:</strong> {info.devs}</p>
          <p className="rounded-lg bg-card border border-border px-3 py-2"><strong>Redundancy:</strong> {info.redundancy}</p>
        </div>
      </div>
    </div>
  );
}
