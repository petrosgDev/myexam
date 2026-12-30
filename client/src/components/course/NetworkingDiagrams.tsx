import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GOLD = '#F4BE0B';

/* 1. Animated MUX -> Shared Link -> DEMUX (Ch 4) */
export function MuxDemuxDiagram({ activeStep }: { activeStep: number }) {
  const [mode, setMode] = useState<'FDM' | 'WDM' | 'TDM'>('FDM');
  const meta = {
    FDM: {
      label: 'FDM (Frequency Division Multiplexing)',
      tag: 'Analog · Same time, different frequencies',
      lanes: ['Ch 1: 1–5 Hz', 'Ch 2: 7–12 Hz', 'Ch 3: 14–19 Hz'],
      colors: ['#F4BE0B', '#3B82F6', '#10B981'],
    },
    WDM: {
      label: 'WDM (Wavelength Division Multiplexing)',
      tag: 'Analog · Optical light signals on fiber optic cable',
      lanes: ['λ1 Red Light', 'λ2 Green Light', 'λ3 Blue Light'],
      colors: ['#EF4444', '#10B981', '#3B82F6'],
    },
    TDM: {
      label: 'TDM (Time Division Multiplexing)',
      tag: 'Digital · Same frequency, different time slots',
      lanes: ['Slot 1', 'Slot 2', 'Slot 3'],
      colors: ['#F4BE0B', '#111315', '#64748B'],
    },
  }[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
          {(['FDM', 'WDM', 'TDM'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 transition-all ${
                mode === m ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-muted-foreground">{meta.tag}</span>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-3 py-2">
        {/* n Input lines */}
        <div className="flex flex-col gap-2 w-full md:w-36">
          {meta.lanes.map((lane, i) => (
            <motion.div
              key={`${mode}-in-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-mono font-semibold flex items-center justify-between"
            >
              <span>In {i + 1}</span>
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.colors[i] }} />
            </motion.div>
          ))}
        </div>

        {/* MUX */}
        <motion.div
          animate={{ scale: activeStep === 0 ? 1.04 : 1 }}
          className="rounded-2xl bg-primary text-primary-foreground px-4 py-8 text-center shrink-0 min-w-[92px] shadow-sm"
        >
          <p className="font-display text-sm font-extrabold">MUX</p>
          <p className="text-[10px] opacity-75 mt-0.5">n → 1</p>
        </motion.div>

        {/* Single shared link with animated signal pulses */}
        <div className="relative w-full md:flex-1 max-w-md h-16 rounded-xl border-2 border-[#F4BE0B]/70 bg-[#FFFBEF] dark:bg-[#F4BE0B]/10 overflow-hidden flex items-center justify-center">
          <div className="flex w-full justify-around px-2">
            {mode === 'TDM' ? (
              [0, 1, 2, 0, 1, 2].map((idx, k) => (
                <motion.div
                  key={k}
                  animate={{ x: [0, 14, 0], opacity: [0.55, 1, 0.55] }}
                  transition={{ repeat: Infinity, duration: 2.1, delay: k * 0.25 }}
                  className="rounded px-2 py-1 text-[10px] font-mono font-bold text-white"
                  style={{ backgroundColor: meta.colors[idx] }}
                >
                  {idx + 1}
                </motion.div>
              ))
            ) : (
              <div className="flex flex-col gap-1.5 w-full px-3">
                {meta.colors.map((c, i) => (
                  <motion.div
                    key={i}
                    animate={{ x: ['-4%', '4%', '-4%'] }}
                    transition={{ repeat: Infinity, duration: 2.2, delay: i * 0.2 }}
                    className="h-2 rounded-full opacity-90"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            )}
          </div>
          <span className="absolute bottom-0.5 right-2 text-[9px] font-mono font-semibold text-muted-foreground">
            1 link · n channels
          </span>
        </div>

        {/* DEMUX */}
        <motion.div
          animate={{ scale: activeStep >= 1 ? 1.04 : 1 }}
          className="rounded-2xl bg-[#F4BE0B] text-[#111315] px-4 py-8 text-center shrink-0 min-w-[92px] shadow-sm"
        >
          <p className="font-display text-sm font-extrabold">DEMUX</p>
          <p className="text-[10px] opacity-80 mt-0.5">1 → n</p>
        </motion.div>

        {/* n Output lines */}
        <div className="flex flex-col gap-2 w-full md:w-36">
          {meta.lanes.map((lane, i) => (
            <motion.div
              key={`${mode}-out-${i}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 + 0.12 }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-mono font-semibold flex items-center justify-between"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.colors[i] }} />
              <span className="truncate">{lane}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        <strong className="text-foreground">{meta.label}:</strong> Link = physical path · Channel = portion of a link between a pair of lines.
      </p>
    </div>
  );
}

/* 2. Interactive Byte Stuffing vs Bit Stuffing (Ch 4) */
export function BitByteStuffingDiagram({ activeStep }: { activeStep: number }) {
  const [mode, setMode] = useState<'byte' | 'bit'>('byte');
  const stuffed = activeStep >= 1;

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode('byte')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            mode === 'byte' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Byte Stuffing (ESC)
        </button>
        <button
          type="button"
          onClick={() => setMode('bit')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            mode === 'bit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Bit Stuffing (01111110)
        </button>
      </div>

      {mode === 'byte' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['FLAG', 'DATA', ...(stuffed ? ['ESC'] : []), 'FLAG*', ...(stuffed ? ['ESC'] : []), 'ESC*', 'DATA', 'FLAG'].map(
              (tok, i) => {
                const isInserted = tok === 'ESC';
                const isBoundary = tok === 'FLAG';
                const isAccidental = tok.endsWith('*');
                return (
                  <motion.span
                    key={`${tok}-${i}-${stuffed}`}
                    initial={isInserted ? { scale: 0.7, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`rounded-lg border px-3 py-2 font-mono text-xs font-bold ${
                      isInserted
                        ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315] shadow-sm'
                        : isBoundary
                          ? 'border-primary bg-primary text-primary-foreground'
                          : isAccidental
                            ? 'border-rose-400 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            : 'border-border bg-secondary text-foreground'
                    }`}
                  >
                    {tok.replace('*', '')}
                  </motion.span>
                );
              }
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {stuffed
              ? 'Sender inserts ESC before every accidental FLAG or ESC byte inside data. Receiver removes ESC before passing data to the Network layer.'
              : 'Click Next Step: red bytes inside the payload accidentally match FLAG/ESC and would confuse the receiver!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
            <span className="rounded bg-primary text-primary-foreground px-2 py-1.5 font-bold">01111110</span>
            {['0', '0', '0', '1', '1', '1', '1', '1'].map((b, i) => (
              <span key={i} className="rounded border border-border bg-card px-2 py-1.5 font-semibold">
                {b}
              </span>
            ))}
            {stuffed && (
              <motion.span
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded bg-[#F4BE0B] text-[#111315] px-2.5 py-1.5 font-extrabold shadow-sm"
              >
                0
              </motion.span>
            )}
            {['1', '1', '0', '1'].map((b, i) => (
              <span key={`r-${i}`} className="rounded border border-border bg-card px-2 py-1.5 font-semibold">
                {b}
              </span>
            ))}
            <span className="rounded bg-primary text-primary-foreground px-2 py-1.5 font-bold">01111110</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {stuffed
              ? 'After five consecutive 1s in the data, sender stuffs a 0 bit so payload can NEVER mimic the 01111110 flag!'
              : 'Click Next Step to watch the sender stuff a 0 bit after five consecutive 1s.'}
          </p>
        </div>
      )}
    </div>
  );
}

/* 3. Single-Bit vs Burst Error Visualizer (Ch 4 Slides 23–24) */
export function ErrorTypesDiagram() {
  const [kind, setKind] = useState<'single' | 'burst'>('single');
  const sent = kind === 'single' ? [0, 0, 0, 0, 0, 0, 1, 0] : [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
  const flipped = kind === 'single' ? new Set([4]) : new Set([3, 4, 7, 10]);

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setKind('single')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            kind === 'single' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Single-Bit Error (1 bit)
        </button>
        <button
          type="button"
          onClick={() => setKind('burst')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            kind === 'burst' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Burst Error (Length 8)
        </button>
      </div>

      <div className="space-y-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          <span className="w-16 text-[11px] font-bold uppercase text-muted-foreground">Sent</span>
          {sent.map((b, i) => (
            <span
              key={i}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
                flipped.has(i) ? 'border-[#F4BE0B] bg-[#FFF6D6] text-[#9A6E00] dark:bg-[#F4BE0B]/20 dark:text-[#F4BE0B]' : 'border-border bg-card'
              }`}
            >
              {b}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 min-w-max">
          <span className="w-16 text-[11px] font-bold uppercase text-muted-foreground">Received</span>
          {sent.map((b, i) => {
            const isBad = flipped.has(i);
            return (
              <motion.span
                key={`${kind}-${i}`}
                initial={isBad ? { scale: 0.85 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25 }}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
                  isBad ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'border-border bg-secondary/40 text-muted-foreground'
                }`}
              >
                {isBad ? (b === 0 ? 1 : 0) : b}
              </motion.span>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {kind === 'single'
          ? 'Only 1 bit changed (0 → 1 or 1 → 0). Common in parallel transmission.'
          : '2 or more bits changed. Burst length = count from FIRST corrupted bit to LAST corrupted bit (includes unchanged bits in between = 8 bits).'}
      </p>
    </div>
  );
}

/* 4. Interactive Multiple Access Protocol Tree (Ch 4 Slide 29) */
export function MultipleAccessDiagram() {
  const [group, setGroup] = useState<'random' | 'controlled' | 'channel'>('random');
  const data = {
    random: {
      title: 'Random Access Protocols',
      desc: 'All stations have equal priority; no station controls another. Transmits based on channel state (idle/busy).',
      items: [
        { name: 'ALOHA', note: 'Send anytime, no carrier sensing; random backoff after collision.' },
        { name: 'CSMA', note: 'Sense channel (idle/busy) before sending to reduce collisions.' },
        { name: 'CSMA/CD', note: 'Collision Detection — sends jam/stop signal on collision (wired Ethernet).' },
        { name: 'CSMA/CA', note: 'Collision Avoidance — avoids collisions before sending (wireless Wi-Fi).' },
      ],
    },
    controlled: {
      title: 'Controlled Access Protocols',
      desc: 'Stations consult each other; only an approved station transmits at a time (avoids collisions).',
      items: [
        { name: 'Reservation', note: 'Stations reserve a time slot before sending data.' },
        { name: 'Polling', note: 'Primary device asks secondary devices in turn if they have data.' },
        { name: 'Token Passing', note: 'Only the station holding the 3-byte token can transmit.' },
      ],
    },
    channel: {
      title: 'Channelization Protocols',
      desc: 'Total usable bandwidth shared simultaneously by frequency, time, or unique codes.',
      items: [
        { name: 'FDMA', note: 'Divides bandwidth into equal frequency bands per user.' },
        { name: 'TDMA', note: 'Same frequency, divided into various time slots (needs sync bits).' },
        { name: 'CDMA', note: 'All stations transmit simultaneously with full freq, separated by unique code.' },
      ],
    },
  }[group];

  return (
    <div className="space-y-4">
      <div className="inline-flex flex-wrap rounded-full bg-secondary p-1 text-xs font-semibold gap-1">
        {(['random', 'controlled', 'channel'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`rounded-full px-4 py-1.5 capitalize transition-all ${
              group === g ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {g === 'channel' ? 'Channelization' : `${g} Access`}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{data.desc}</p>
      <div className={`grid gap-3 ${data.items.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        {data.items.map((it) => (
          <motion.div
            key={it.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card border-l-4 border-l-[#F4BE0B] p-4 space-y-1"
          >
            <p className="font-display text-sm font-bold text-foreground">{it.name}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{it.note}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* 5. Interactive 8-Bit IPv4 Octet Binary Converter (Ch 5 Slides 6–8) */
export function IpBinaryOctetDiagram() {
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 0, 1, 1, 1]); // 39 from Slide 7!
  const total = bits.reduce((sum, b, i) => sum + b * weights[i], 0);

  const toggle = (i: number) => {
    setBits((prev) => prev.map((b, idx) => (idx === i ? (b === 1 ? 0 : 1) : b)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: '00100111 = 39', bits: [0, 0, 1, 0, 0, 1, 1, 1] },
            { label: '192 (11000000)', bits: [1, 1, 0, 0, 0, 0, 0, 0] },
            { label: '168 (10101000)', bits: [1, 0, 1, 0, 1, 0, 0, 0] },
            { label: '255 (All 1s)', bits: [1, 1, 1, 1, 1, 1, 1, 1] },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setBits(p.bits)}
              className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-mono font-semibold hover:bg-secondary transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-sm font-bold text-foreground">
          Decimal: <span className="text-[#B8860B] dark:text-[#F4BE0B] text-lg">{total}</span>
        </span>
      </div>

      <div className="grid grid-cols-8 gap-2">
        {weights.map((w, i) => {
          const on = bits[i] === 1;
          return (
            <button
              key={w}
              type="button"
              onClick={() => toggle(i)}
              className={`rounded-xl border py-3 flex flex-col items-center gap-1 transition-all ${
                on
                  ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315] shadow-sm scale-[1.03]'
                  : 'border-border bg-card text-muted-foreground hover:border-foreground/30'
              }`}
            >
              <span className="text-[10px] font-mono font-semibold opacity-80">{w}</span>
              <span className="font-mono text-xl font-extrabold">{bits[i]}</span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground font-mono">
        {bits.map((b, i) => (b ? weights[i] : null)).filter(Boolean).join(' + ') || '0'} = <strong className="text-foreground">{total}</strong> (click any bit to toggle!)
      </p>
    </div>
  );
}

/* 6. Interactive Subnetting Visualizer (Ch 5 Slides 18–20, FIXED math!) */
export function SubnetCalculatorDiagram() {
  const [ex, setEx] = useState<'ex1' | 'ex2'>('ex1');

  const data =
    ex === 'ex1'
      ? {
          title: '192.168.10.0/26  (Borrowed 2 host bits · Mask 255.255.255.192)',
          summary: '4 Subnets (2²) · 64 total IPs/subnet (2⁶) · 62 usable hosts · Block size = 64',
          rows: [
            ['Subnet 0', '192.168.10.0/26', '.1 – .62', '192.168.10.63'],
            ['Subnet 1', '192.168.10.64/26', '.65 – .126', '192.168.10.127'],
            ['Subnet 2', '192.168.10.128/26', '.129 – .190', '192.168.10.191 (fixed!)'],
            ['Subnet 3', '192.168.10.192/26', '.193 – .254', '192.168.10.255'],
          ],
        }
      : {
          title: '172.16.0.0/22  (1000 hosts · Borrowed 6 bits · Mask 255.255.252.0)',
          summary: '64 Subnets (2⁶) · 1,024 total IPs/subnet (2¹⁰) · 1,022 usable hosts (fixed!) · Block size = 4 (3rd octet)',
          rows: [
            ['Subnet 0', '172.16.0.0/22', '172.16.0.1 – 172.16.3.254', '172.16.3.255'],
            ['Subnet 1', '172.16.4.0/22', '172.16.4.1 – 172.16.7.254', '172.16.7.255 (fixed!)'],
            ['Subnet 2', '172.16.8.0/22', '172.16.8.1 – 172.16.11.254', '172.16.11.255'],
          ],
        };

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setEx('ex1')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            ex === 'ex1' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Example 1: 192.168.10.0/26
        </button>
        <button
          type="button"
          onClick={() => setEx('ex2')}
          className={`rounded-full px-4 py-1.5 transition-all ${
            ex === 'ex2' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Example 2: 172.16.0.0/22 (1000 hosts)
        </button>
      </div>
      <p className="text-xs font-mono text-[#B8860B] dark:text-[#F4BE0B] font-semibold">{data.summary}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground uppercase text-[10px]">
              <th className="py-2 pr-3">Subnet</th>
              <th className="py-2 pr-3">Network ID</th>
              <th className="py-2 pr-3">Usable Host Range</th>
              <th className="py-2">Broadcast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 font-mono text-[12px]">
            {data.rows.map((r) => (
              <tr key={r[0]}>
                <td className="py-2 pr-3 font-bold text-foreground font-sans">{r[0]}</td>
                <td className="py-2 pr-3 text-foreground">{r[1]}</td>
                <td className="py-2 pr-3 text-muted-foreground">{r[2]}</td>
                <td className="py-2 text-[#9A6E00] dark:text-[#F4BE0B] font-semibold">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 7. Animated ARP vs RARP Flow (Ch 5 Slides 30–32) */
export function ArpRarpDiagram({ activeStep }: { activeStep: number }) {
  const [proto, setProto] = useState<'ARP' | 'RARP'>('ARP');
  const isReply = activeStep >= 1;

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        {(['ARP', 'RARP'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setProto(p)}
            className={`rounded-full px-4 py-1.5 transition-all ${
              proto === p ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {p === 'ARP' ? 'ARP (IP → MAC)' : 'RARP (MAC → IP)'}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/20 px-6 py-6">
        <div className="rounded-xl bg-primary text-primary-foreground px-4 py-3 text-center shrink-0">
          <p className="font-display text-sm font-bold">System A</p>
          <p className="text-[10px] opacity-75 font-mono">{proto === 'ARP' ? 'Knows IP' : 'Knows MAC'}</p>
        </div>

        <div className="flex-1 space-y-2 text-center">
          <motion.div
            animate={{ x: isReply ? 0 : [0, 12, 0] }}
            transition={{ repeat: isReply ? 0 : Infinity, duration: 1.8 }}
            className="rounded-full bg-[#F4BE0B] text-[#111315] px-4 py-1.5 text-xs font-bold inline-block"
          >
            {proto === 'ARP'
              ? '1. Broadcast Request: Who has 141.23.56.23?'
              : '1. Broadcast Request: What is my IP address?'}
          </motion.div>
          <div className={`transition-opacity duration-300 ${isReply ? 'opacity-100' : 'opacity-25'}`}>
            <span className="rounded-full bg-emerald-600 text-white px-4 py-1.5 text-xs font-bold inline-block">
              {proto === 'ARP'
                ? '2. Unicast Reply: MAC is A4:6E:F4:59:83:AB'
                : '2. Reply from RARP server: Your IP is assigned!'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border-2 border-[#F4BE0B] bg-card px-4 py-3 text-center shrink-0">
          <p className="font-display text-sm font-bold">{proto === 'ARP' ? 'System B' : 'RARP Server'}</p>
          <p className="text-[10px] text-muted-foreground font-mono">Responds</p>
        </div>
      </div>
    </div>
  );
}

/* 8. Interactive Static NAT / Dynamic NAT / PAT Visualizer (Ch 5 Slides 36–38) */
export function NatPatDiagram() {
  const [type, setType] = useState<'static' | 'dynamic' | 'pat'>('pat');
  const map = {
    static: {
      title: 'Static NAT (One-to-One)',
      desc: 'One internal host permanently mapped to one fixed public IP.',
      rows: [
        ['192.168.10.10', '↔', '209.165.200.226 (fixed)'],
        ['192.168.10.11', '↔', '209.165.200.227 (fixed)'],
        ['192.168.10.12', '↔', '209.165.200.228 (fixed)'],
      ],
    },
    dynamic: {
      title: 'Dynamic NAT (Pool, First-Come First-Served)',
      desc: 'Public IP pulled from an available pool for the session, then returned when done.',
      rows: [
        ['192.168.10.12', '→', '209.165.200.226 (active session)'],
        ['Available', '—', '209.165.200.227 (pool)'],
        ['Available', '—', '209.165.200.228 (pool)'],
      ],
    },
    pat: {
      title: 'PAT / NAT Overload (Many-to-One with Unique Ports)',
      desc: 'Multiple inside hosts share ONE single public IP using unique source ports (65,536 total ports!).',
      rows: [
        ['192.168.10.10:1400', '→', '209.165.200.226:1400'],
        ['192.168.10.11:1401', '→', '209.165.200.226:1401'],
        ['192.168.10.12:1402', '→', '209.165.200.226:1402'],
      ],
    },
  }[type];

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        {(['static', 'dynamic', 'pat'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-full px-4 py-1.5 uppercase transition-all ${
              type === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'pat' ? 'PAT (Overload)' : `${t} NAT`}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{map.desc}</p>
      <div className="grid gap-2 max-w-2xl">
        {map.rows.map(([inside, arrow, outside], i) => (
          <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 font-mono text-xs sm:text-sm">
            <span className="font-semibold text-foreground">{inside}</span>
            <span className="text-[#C68E00] font-bold">{arrow}</span>
            <span className="font-semibold text-[#9A6E00] dark:text-[#F4BE0B]">{outside}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 9. Animated OSPF Two-Layer Area Hierarchy (Ch 5 Slides 61–62) */
export function OspfHierarchyDiagram({ activeStep }: { activeStep: number }) {
  const step = Math.min(activeStep, 2);
  return (
    <div className="space-y-4">
      <svg viewBox="0 0 560 220" className="w-full max-w-2xl mx-auto h-auto">
        {/* External EIGRP */}
        <motion.g animate={{ opacity: step >= 2 ? 1 : 0.35 }}>
          <rect x="210" y="6" width="140" height="36" rx="18" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" strokeWidth="1.5" />
          <text x="280" y="29" textAnchor="middle" className="fill-foreground text-[12px] font-bold">External (EIGRP)</text>
          <line x1="280" y1="42" x2="280" y2="66" stroke={GOLD} strokeWidth="2.5" />
        </motion.g>

        {/* Area 0 Backbone */}
        <rect x="145" y="70" width="270" height="60" rx="22" fill={step >= 0 ? 'rgba(244,190,11,0.14)' : 'hsl(var(--secondary))'} stroke={GOLD} strokeWidth="2.5" />
        <text x="280" y="106" textAnchor="middle" className="fill-foreground text-[14px] font-extrabold">Area 0 (Backbone Area)</text>

        {/* ASBR pill */}
        <motion.g animate={{ opacity: step >= 2 ? 1 : 0.3 }}>
          <rect x="248" y="57" width="64" height="22" rx="8" fill={GOLD} />
          <text x="280" y="72" textAnchor="middle" fill="#111315" className="text-[10px] font-mono font-extrabold">ASBR</text>
        </motion.g>

        {/* Area 1 & Area 51 */}
        <motion.g animate={{ opacity: step >= 1 ? 1 : 0.3 }}>
          <line x1="205" y1="130" x2="140" y2="158" stroke="hsl(var(--foreground))" strokeOpacity="0.4" strokeWidth="2" />
          <line x1="355" y1="130" x2="420" y2="158" stroke="hsl(var(--foreground))" strokeOpacity="0.4" strokeWidth="2" />

          <rect x="55" y="160" width="170" height="48" rx="18" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1.5" />
          <text x="140" y="189" textAnchor="middle" className="fill-foreground text-[13px] font-bold">Area 1 (Non-Backbone)</text>

          <rect x="335" y="160" width="170" height="48" rx="18" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1.5" />
          <text x="420" y="189" textAnchor="middle" className="fill-foreground text-[13px] font-bold">Area 51 (Non-Backbone)</text>

          <rect x="172" y="119" width="54" height="20" rx="7" fill="hsl(var(--primary))" />
          <text x="199" y="133" textAnchor="middle" fill="hsl(var(--primary-foreground))" className="text-[10px] font-mono font-bold">ABR</text>

          <rect x="334" y="119" width="54" height="20" rx="7" fill="hsl(var(--primary))" />
          <text x="361" y="133" textAnchor="middle" fill="hsl(var(--primary-foreground))" className="text-[10px] font-mono font-bold">ABR</text>
        </motion.g>
      </svg>
      <p className="text-center text-xs text-muted-foreground">
        {step === 0 && 'Area 0 (Backbone) sits at the top of OSPF’s two-layer hierarchy (max 50 routers/area recommended).'}
        {step === 1 && 'ABR (Area Border Router) connects every non-backbone area (Area 1, Area 51) directly to Area 0.'}
        {step >= 2 && 'ASBR (Autonomous System Border Router) connects OSPF to a different routing protocol like EIGRP.'}
      </p>
    </div>
  );
}
