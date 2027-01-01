import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, Radio, Server, ShieldCheck, Users } from 'lucide-react';

const VIOLET = '#6624D4';

/* 1. Transmission Modes (Ch 1): Simplex, Half-Duplex, Full-Duplex */
export function TransmissionModesDiagram({ activeStep }: { activeStep: number }) {
  const modes = [
    {
      id: 'simplex',
      label: 'Simplex',
      sub: 'One direction only (Unidirectional)',
      ex: 'Keyboard (only input) · Monitor (only output)',
      left: 'Mainframe / Sender',
      right: 'Monitor / Receiver',
    },
    {
      id: 'half',
      label: 'Half-Duplex',
      sub: 'Both directions, one at a time',
      ex: 'Walkie-Talkies (Time 1 → · Time 2 ←)',
      left: 'Workstation A',
      right: 'Workstation B',
    },
    {
      id: 'full',
      label: 'Full-Duplex',
      sub: 'Both directions simultaneously',
      ex: 'Telephone network (shares link capacity)',
      left: 'Workstation A',
      right: 'Workstation B',
    },
  ];
  const [picked, setPicked] = useState<number | null>(null);
  const idx = picked ?? Math.min(activeStep, 2);
  const m = modes[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {modes.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPicked(i)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border ${
              idx === i
                ? 'bg-[#111315] text-white border-[#111315]'
                : 'bg-card text-muted-foreground border-border hover:border-foreground/40'
            }`}
          >
            {i + 1}. {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-secondary/30 p-5 flex items-center justify-between gap-4">
        <div className="rounded-lg border-2 border-[#111315]/20 bg-card px-4 py-3 text-center min-w-[120px] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Node A</div>
          <div className="text-sm font-bold text-foreground mt-0.5">{m.left}</div>
        </div>

        <div className="flex-1 flex flex-col items-center gap-2">
          {idx === 0 && (
            <div className="w-full relative h-8 flex items-center">
              <div className="w-full h-1 rounded-full bg-border" />
              <motion.div
                className="absolute h-3 w-3 rounded-full"
                style={{ backgroundColor: "#6624D4" }}
                animate={{ left: ['2%', '94%'] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
              <ArrowRight className="absolute right-0 -top-2.5 h-4 w-4 text-foreground" />
            </div>
          )}
          {idx === 1 && (
            <div className="w-full space-y-2">
              <div className="relative h-4 flex items-center">
                <div className="w-full h-0.5 bg-border" />
                <motion.div
                  className="absolute h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "#6624D4" }}
                  animate={{ left: ['2%', '94%'], opacity: [1, 1, 0, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, times: [0, 0.45, 0.5, 1] }}
                />
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-muted-foreground">Time 1 →</span>
              </div>
              <div className="relative h-4 flex items-center">
                <div className="w-full h-0.5 bg-border" />
                <motion.div
                  className="absolute h-2.5 w-2.5 rounded-full bg-[#111315]"
                  animate={{ left: ['94%', '2%'], opacity: [0, 0, 1, 1] }}
                  transition={{ duration: 2.8, repeat: Infinity, times: [0, 0.5, 0.55, 1] }}
                />
                <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-muted-foreground">← Time 2</span>
              </div>
            </div>
          )}
          {idx === 2 && (
            <div className="w-full space-y-2">
              <div className="relative h-4 flex items-center">
                <div className="w-full h-0.5 bg-[#6624D4]/60" />
                <motion.div
                  className="absolute h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "#6624D4" }}
                  animate={{ left: ['2%', '94%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              </div>
              <div className="relative h-4 flex items-center">
                <div className="w-full h-0.5 bg-foreground/40" />
                <motion.div
                  className="absolute h-2.5 w-2.5 rounded-full bg-[#111315]"
                  animate={{ left: ['94%', '2%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              </div>
              <div className="flex justify-center">
                <ArrowLeftRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-lg border-2 border-[#111315]/20 bg-card px-4 py-3 text-center min-w-[120px] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Node B</div>
          <div className="text-sm font-bold text-foreground mt-0.5">{m.right}</div>
        </div>
      </div>

      <div className="rounded-lg border border-[#6624D4]/50 bg-[#F4F0FD] dark:bg-[#6624D4]/10 px-4 py-2.5 text-xs sm:text-sm">
        <strong className="text-foreground">{m.label}:</strong>{' '}
        <span className="text-muted-foreground">{m.sub} · </span>
        <span className="font-semibold text-foreground">{m.ex}</span>
      </div>
    </div>
  );
}

/* 2. Transmission Impairments (Ch 2): Attenuation, Distortion, Noise */
export function ImpairmentsDiagram({ activeStep }: { activeStep: number }) {
  const items = [
    {
      title: 'Attenuation',
      badge: 'Loss of Energy (dB)',
      desc: 'Signal weakens overcoming resistance (energy → heat). Negative dB = attenuated; positive dB = amplified. Fixed with amplifiers.',
      path: 'M 0 35 Q 20 2, 40 35 T 80 35 Q 100 18, 120 35 T 160 35 Q 180 28, 200 35 T 240 35',
    },
    {
      title: 'Distortion',
      badge: 'Shape / Phase Change',
      desc: 'Different frequency components have different propagation speeds → arrive with different delays/phases, changing the composite shape.',
      path: 'M 0 35 Q 15 5, 30 35 T 60 35 Q 80 12, 95 45 T 135 28 Q 160 65, 190 22 T 240 35',
    },
    {
      title: 'Noise (4 Types)',
      badge: 'SNR = P_signal / P_noise',
      desc: 'Thermal (random electrons) · Induced (motors/appliances) · Crosstalk (EMI between wires) · Impulse (lightning/power spikes).',
      path: 'M 0 35 L 15 28 L 28 42 L 42 18 L 58 48 L 72 30 L 88 12 L 96 58 L 112 22 L 128 40 L 145 25 L 160 44 L 178 16 L 195 48 L 218 28 L 240 35',
    },
  ];
  const [picked, setPicked] = useState<number | null>(null);
  const idx = picked ?? Math.min(activeStep, 2);
  const current = items[idx];

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-2">
        {items.map((it, i) => (
          <button
            key={it.title}
            type="button"
            onClick={() => setPicked(i)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
              idx === i
                ? 'bg-[#111315] text-white border-[#111315]'
                : 'bg-card text-muted-foreground border-border hover:border-foreground/40'
            }`}
          >
            {it.title}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
            <Radio className="h-3.5 w-3.5 text-[#6624D4]" />
            {current.title}
          </span>
          <span className="rounded-md bg-[#F1ECFE] dark:bg-[#6624D4]/20 px-2 py-0.5 text-[11px] font-bold text-[#5B21B6] dark:text-[#C4B5FD]">
            {current.badge}
          </span>
        </div>
        <svg viewBox="0 0 240 70" className="w-full h-24 overflow-visible">
          <line x1="0" y1="35" x2="240" y2="35" stroke="currentColor" strokeOpacity="0.18" strokeDasharray="3 3" />
          <motion.path
            key={current.title}
            d={current.path}
            fill="none"
            stroke="#6624D4"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ opacity: 0.2, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </svg>
        <p className="text-xs sm:text-sm text-muted-foreground">{current.desc}</p>
      </div>
    </div>
  );
}

/* 3. OSI (7-Layer) vs TCP/IP (4-Layer) Mapper (Ch 3) */
export function OsiTcpMapperDiagram({ activeStep }: { activeStep: number }) {
  const groups = [
    {
      tcp: 'Application',
      osi: ['7 · Application', '6 · Presentation', '5 · Session'],
      pdu: 'Data',
      detail: 'User access (FTAM/Mail/Directory), syntax/encryption/compression, and dialog control/checkpoints.',
    },
    {
      tcp: 'Transport',
      osi: ['4 · Transport'],
      pdu: 'Segments / Datagrams',
      detail: 'Process-to-process delivery via Port (service-point) address, segmentation, flow & error control (TCP/UDP).',
    },
    {
      tcp: 'Internet',
      osi: ['3 · Network'],
      pdu: 'Packets',
      detail: 'Source-to-destination routing & logical IP addressing (IP, ARP, RARP, ICMP, IGMP).',
    },
    {
      tcp: 'Network Interface',
      osi: ['2 · Data Link', '1 · Physical'],
      pdu: 'Frames → Bits',
      detail: 'Framing, MAC addressing, flow/error/access control (L2) + encoding, bit rate, sync & media (L1).',
    },
  ];
  const [picked, setPicked] = useState<number | null>(null);
  const idx = picked ?? Math.min(activeStep, 3);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1.2fr_1fr_0.9fr] gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">
        <span>OSI 7 Layers</span>
        <span>TCP/IP 4 Layers</span>
        <span>Data Unit (PDU)</span>
      </div>
      <div className="space-y-1.5">
        {groups.map((g, i) => {
          const active = i === idx;
          return (
            <button
              key={g.tcp}
              type="button"
              onClick={() => setPicked(i)}
              className={`w-full grid grid-cols-[1.2fr_1fr_0.9fr] gap-2 items-center rounded-xl border px-3 py-2 text-left transition-all ${
                active
                  ? 'border-[#6624D4] bg-[#F1ECFE] dark:bg-[#6624D4]/20 shadow-xs'
                  : 'border-border bg-card hover:bg-secondary/50'
              }`}
            >
              <div className="flex flex-col gap-0.5">
                {g.osi.map((l) => (
                  <span key={l} className="text-xs font-semibold text-foreground">{l}</span>
                ))}
              </div>
              <div className="text-xs font-bold text-[#5B21B6] dark:text-[#C4B5FD]">{g.tcp}</div>
              <div className="text-[11px] font-mono text-muted-foreground">{g.pdu}</div>
            </button>
          );
        })}
      </div>
      <motion.div
        key={idx}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg border border-border bg-secondary/40 px-3.5 py-2 text-xs text-muted-foreground"
      >
        <strong className="text-foreground">{groups[idx].tcp} Layer:</strong> {groups[idx].detail}
      </motion.div>
    </div>
  );
}

/* 4. Workgroup vs Server Domain (Ch 8) */
export function WorkgroupDomainDiagram({ activeStep }: { activeStep: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const idx = picked ?? Math.min(activeStep, 1);

  return (
    <div className="space-y-3.5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setPicked(0)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
            idx === 0 ? 'bg-[#111315] text-white border-[#111315]' : 'bg-card text-muted-foreground border-border'
          }`}
        >
          <Users className="h-3.5 w-3.5" /> Workgroup (Decentralized)
        </button>
        <button
          type="button"
          onClick={() => setPicked(1)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
            idx === 1 ? 'bg-[#111315] text-white border-[#111315]' : 'bg-card text-muted-foreground border-border'
          }`}
        >
          <Server className="h-3.5 w-3.5" /> Server Domain (AD DS + DC)
        </button>
      </div>

      {idx === 0 ? (
        <motion.div
          key="wg"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-secondary/30 p-4 space-y-3"
        >
          <div className="grid grid-cols-3 gap-3">
            {['PC-1 (Own accounts)', 'PC-2 (Own accounts)', 'PC-3 (Own accounts)'].map((pc) => (
              <div key={pc} className="rounded-lg border border-border bg-card p-3 text-center">
                <div className="text-xs font-bold text-foreground">{pc.split(' ')[0]}</div>
                <div className="text-[11px] text-muted-foreground mt-1">Local DB · No DC</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Peer-to-peer, quick setup, no dedicated server. Ideal for small networks <strong className="text-foreground">(up to 20–40 computers)</strong>. No centralized password policies or auditing.
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="dom"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[#6624D4]/60 bg-[#F4F0FD]/80 dark:bg-[#6624D4]/12 p-4 space-y-3"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-lg border-2 border-[#6624D4] bg-card px-4 py-2 text-xs font-bold text-foreground shadow-xs">
              <ShieldCheck className="h-4 w-4 text-[#6624D4]" /> Domain Controller (DC) · Active Directory (AD) · DNS
            </div>
            <div className="grid grid-cols-3 gap-3 w-full">
              {['Authentication & Authz', 'GPO Enforcement', 'Single Sign-On (SSO)'].map((f) => (
                <div key={f} className="rounded-lg border border-border bg-card px-2.5 py-2 text-center text-[11px] font-semibold text-foreground">
                  {f}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Centralized enterprise management &amp; replication across DCs. Groups: <strong className="text-foreground">Local · Domain Local · Global · Universal</strong>.
          </p>
        </motion.div>
      )}
    </div>
  );
}
