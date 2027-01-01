import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  ArpRarpDiagram,
  BitByteStuffingDiagram,
  ErrorTypesDiagram,
  IpBinaryOctetDiagram,
  MultipleAccessDiagram,
  MuxDemuxDiagram,
  NatPatDiagram,
  OspfHierarchyDiagram,
  SubnetCalculatorDiagram,
} from '@/components/course/NetworkingDiagrams';
import {
  DhcpDoraDiagram,
  DnsHierarchyDiagram,
  EmailProtocolsDiagram,
  HierarchicalDesignDiagram,
  PpdiooCycleDiagram,
  TcpHandshakeDiagram,
  TcpVsUdpDiagram,
} from '@/components/course/NetworkingCh67Diagrams';
import {
  ImpairmentsDiagram,
  OsiTcpMapperDiagram,
  TransmissionModesDiagram,
  WorkgroupDomainDiagram,
} from '@/components/course/NetworkingCh1238Diagrams';

const VIOLET = '#6624D4';

/* 1. Concentric Rings: User → Shell → Kernel → Hardware (OS Ch 1) */
export function KernelShellDiagram({ activeStep }: { activeStep: number }) {
  const rings = [
    { label: 'User / Apps', desc: 'Interacts with programs via commands or GUI.' },
    { label: 'Shell', desc: 'Outer interface translating user commands into system calls.' },
    { label: 'Kernel', desc: 'Inner core managing CPU, RAM, files, I/O, and security.' },
    { label: 'Hardware', desc: 'Physical CPU, RAM, disk, and peripheral devices.' },
  ];
  const idx = Math.min(activeStep, rings.length - 1);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <div className="relative flex h-52 w-52 sm:h-56 sm:w-56 items-center justify-center shrink-0">
        {rings.map((ring, i) => {
          const sizes = ['h-52 w-52 sm:h-56 sm:w-56', 'h-40 w-40 sm:h-44 sm:w-44', 'h-28 w-28 sm:h-32 sm:w-32', 'h-16 w-16 sm:h-[72px] sm:w-[72px]'];
          const active = i === idx;
          const reached = i <= idx;
          return (
            <div
              key={ring.label}
              className={`absolute rounded-full border-2 flex items-start justify-center pt-2 transition-all duration-300 ${sizes[i]} ${
                active
                  ? 'border-[#6624D4] bg-[#F1ECFE]/70 dark:bg-[#6624D4]/20 shadow-sm'
                  : reached
                    ? 'border-foreground/25 bg-card'
                    : 'border-border/60 bg-secondary/40 opacity-50'
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  active ? 'text-[#5B21B6] dark:text-[#C4B5FD]' : 'text-muted-foreground'
                } ${i === 3 ? 'pt-3 text-[9px]' : ''}`}
              >
                {ring.label.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
      <div className="space-y-2 max-w-xs text-left">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6624D4] dark:text-[#C4B5FD]">
          Layer {idx + 1} of 4
        </p>
        <p className="font-display text-lg font-bold text-foreground">{rings[idx].label}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{rings[idx].desc}</p>
      </div>
    </div>
  );
}

/* 2. Process Memory Layout: E-S-H-D-T (OS Ch 2 Part I) */
export function MemoryLayoutDiagram({ activeStep }: { activeStep: number }) {
  const segments = [
    { code: 'E', name: 'Environment', desc: 'Process environment variables & startup args' },
    { code: 'S', name: 'Stack', desc: 'Local variables, parameters & return addresses (grows ↓)' },
    { code: 'H', name: 'Heap', desc: 'Dynamically allocated runtime memory (grows ↑)' },
    { code: 'D', name: 'Data', desc: 'Initialized global & static variables' },
    { code: 'T', name: 'Text (Code)', desc: 'Executable machine instructions' },
  ];
  const revealed = Math.min(activeStep + 1, segments.length);

  return (
    <div className="max-w-md mx-auto space-y-1.5">
      {segments.map((seg, i) => {
        const isShown = i < revealed;
        const isCurrent = i === revealed - 1;
        return (
          <motion.div
            key={seg.code}
            initial={false}
            animate={{ opacity: isShown ? 1 : 0.2, x: isShown ? 0 : -6 }}
            transition={{ duration: 0.25 }}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 transition-colors ${
              isCurrent
                ? 'border-[#6624D4] bg-[#F4F0FD]/70 dark:bg-[#6624D4]/15'
                : 'border-border bg-secondary/40'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                  isCurrent ? 'bg-[#6624D4] text-white' : 'bg-primary text-primary-foreground'
                }`}
              >
                {seg.code}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground leading-tight flex items-center gap-1.5">
                  {seg.name}
                  {seg.code === 'S' && <ArrowDown className="h-3 w-3 text-[#6624D4]" />}
                  {seg.code === 'H' && <ArrowUp className="h-3 w-3 text-[#6624D4]" />}
                </p>
                {isShown && <p className="text-[11.5px] text-muted-foreground truncate">{seg.desc}</p>}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* 3. Five Process States SVG State Machine (OS Ch 2 Part I) */
export function ProcessStatesDiagram({ activeStep }: { activeStep: number }) {
  const states = [
    { id: 'New', x: 55, y: 80, detail: 'Process is being created (boot, fork, user request, batch).' },
    { id: 'Ready', x: 185, y: 80, detail: 'In RAM waiting for CPU allocation by the scheduler.' },
    { id: 'Running', x: 335, y: 80, detail: 'Actively executing instructions on the CPU.' },
    { id: 'Waiting', x: 260, y: 175, detail: 'Blocked waiting for an I/O event or resource.' },
    { id: 'Terminated', x: 475, y: 80, detail: 'Finished execution (normal exit, error, or killed).' },
  ];
  const idx = Math.min(activeStep, states.length - 1);

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 540 215" className="w-full max-w-2xl mx-auto h-auto">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-muted-foreground/60" />
          </marker>
          <marker id="arrGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#6624D4" />
          </marker>
        </defs>

        {/* Edges */}
        <line x1="95" y1="80" x2="140" y2="80" stroke={idx >= 1 ? VIOLET : 'currentColor'} strokeOpacity={idx >= 1 ? 1 : 0.25} strokeWidth="2" markerEnd={idx >= 1 ? 'url(#arrGold)' : 'url(#arr)'} />
        <line x1="227" y1="74" x2="290" y2="74" stroke={idx >= 2 ? VIOLET : 'currentColor'} strokeOpacity={idx >= 2 ? 1 : 0.25} strokeWidth="2" markerEnd={idx >= 2 ? 'url(#arrGold)' : 'url(#arr)'} />
        <line x1="292" y1="88" x2="229" y2="88" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arr)" />
        <path d="M 335 104 Q 335 150 302 168" fill="none" stroke={idx >= 3 ? VIOLET : 'currentColor'} strokeOpacity={idx >= 3 ? 1 : 0.25} strokeWidth="2" markerEnd={idx >= 3 ? 'url(#arrGold)' : 'url(#arr)'} />
        <path d="M 218 168 Q 185 150 185 104" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arr)" />
        <line x1="380" y1="80" x2="425" y2="80" stroke={idx >= 4 ? VIOLET : 'currentColor'} strokeOpacity={idx >= 4 ? 1 : 0.25} strokeWidth="2" markerEnd={idx >= 4 ? 'url(#arrGold)' : 'url(#arr)'} />

        {/* Labels */}
        <text x="118" y="69" textAnchor="middle" className="fill-muted-foreground text-[9px]">admit</text>
        <text x="260" y="65" textAnchor="middle" className="fill-muted-foreground text-[9px]">dispatch</text>
        <text x="260" y="102" textAnchor="middle" className="fill-muted-foreground text-[8.5px]">timeout</text>
        <text x="348" y="148" className="fill-muted-foreground text-[9px]">I/O wait</text>
        <text x="148" y="148" className="fill-muted-foreground text-[9px]">I/O done</text>
        <text x="403" y="69" textAnchor="middle" className="fill-muted-foreground text-[9px]">exit</text>

        {/* Nodes */}
        {states.map((s, i) => {
          const active = i === idx;
          const visited = i <= idx;
          return (
            <g key={s.id}>
              <rect
                x={s.x - 42}
                y={s.y - 22}
                width="84"
                height="44"
                rx="12"
                fill={active ? VIOLET : visited ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'}
                className="transition-all duration-300"
              />
              <text
                x={s.x}
                y={s.y + 4}
                textAnchor="middle"
                fill={active ? '#111315' : visited ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))'}
                className="text-[11px] font-bold"
              >
                {s.id}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-center text-sm text-muted-foreground">
        <strong className="text-foreground">{states[idx].id}:</strong> {states[idx].detail}
      </p>
    </div>
  );
}

/* 4. Interactive CPU Scheduling Gantt Chart (OS Ch 2 Part II) */
export function GanttChartDiagram({ activeStep }: { activeStep: number }) {
  const [algo, setAlgo] = useState<'FCFS' | 'SJF' | 'RR'>('SJF');
  const configs = {
    FCFS: {
      note: 'P1=5, P2=3, P3=2 (AT=0) · Arrival order',
      total: 10,
      awt: '4.33 ms',
      bars: [
        { p: 'P1', start: 0, end: 5 },
        { p: 'P2', start: 5, end: 8 },
        { p: 'P3', start: 8, end: 10 },
      ],
    },
    SJF: {
      note: 'P1=6, P2=8, P3=7, P4=3 (AT=0) · Shortest burst first',
      total: 24,
      awt: '7 ms',
      bars: [
        { p: 'P4', start: 0, end: 3 },
        { p: 'P1', start: 3, end: 9 },
        { p: 'P3', start: 9, end: 16 },
        { p: 'P2', start: 16, end: 24 },
      ],
    },
    RR: {
      note: 'P1=5, P2=3, P3=2 · Quantum q = 2 ms',
      total: 10,
      awt: '5 ms',
      bars: [
        { p: 'P1', start: 0, end: 2 },
        { p: 'P2', start: 2, end: 4 },
        { p: 'P3', start: 4, end: 6 },
        { p: 'P1', start: 6, end: 8 },
        { p: 'P2', start: 8, end: 9 },
        { p: 'P1', start: 9, end: 10 },
      ],
    },
  };

  const cfg = configs[algo];
  const visibleBars = Math.min(cfg.bars.length, Math.max(1, activeStep + 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
          {(['FCFS', 'SJF', 'RR'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`rounded-full px-3.5 py-1 transition-all ${
                algo === a ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground">AWT = <strong className="text-foreground">{cfg.awt}</strong></span>
      </div>

      <p className="text-xs text-muted-foreground">{cfg.note}</p>

      <div className="space-y-1.5">
        <div className="flex h-12 w-full overflow-hidden rounded-xl border border-border bg-secondary/40">
          {cfg.bars.map((bar, i) => {
            const width = ((bar.end - bar.start) / cfg.total) * 100;
            const shown = i < visibleBars;
            const isCurrent = i === visibleBars - 1;
            return (
              <motion.div
                key={`${algo}-${i}`}
                initial={false}
                animate={{ opacity: shown ? 1 : 0.12 }}
                style={{ width: `${width}%` }}
                className={`flex items-center justify-center border-r border-background/60 font-mono text-xs font-bold transition-colors last:border-r-0 ${
                  isCurrent
                    ? 'bg-[#6624D4] text-white'
                    : shown
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                }`}
              >
                {bar.p}
              </motion.div>
            );
          })}
        </div>
        <div className="relative h-4 text-[10px] font-mono text-muted-foreground">
          <span className="absolute left-0">0</span>
          {cfg.bars.map((bar, i) => (
            <span
              key={i}
              style={{ left: `${(bar.end / cfg.total) * 100}%` }}
              className="absolute -translate-x-1/2"
            >
              {bar.end}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 5. Interactive Deadlock Cycle SVG (OS Ch 2 Part II) */
export function DeadlockCycleDiagram({ activeStep }: { activeStep: number }) {
  const step = Math.min(activeStep, 3);
  return (
    <div className="space-y-2">
      <svg viewBox="0 0 360 175" className="w-full max-w-md mx-auto h-auto">
        <defs>
          <marker id="dlArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#6624D4" />
          </marker>
          <marker id="dlGray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-muted-foreground/40" />
          </marker>
        </defs>

        {/* P1 holds R1 */}
        <line x1="90" y1="68" x2="90" y2="108" stroke={step >= 0 ? VIOLET : 'currentColor'} strokeWidth="2.5" markerEnd="url(#dlArr)" />
        {/* P1 requests R2 */}
        <line x1="115" y1="130" x2="245" y2="130" stroke={step >= 1 ? VIOLET : 'currentColor'} strokeOpacity={step >= 1 ? 1 : 0.25} strokeWidth="2.5" markerEnd={step >= 1 ? 'url(#dlArr)' : 'url(#dlGray)'} />
        {/* R2 held by P2 */}
        <line x1="270" y1="108" x2="270" y2="68" stroke={step >= 2 ? VIOLET : 'currentColor'} strokeOpacity={step >= 2 ? 1 : 0.25} strokeWidth="2.5" markerEnd={step >= 2 ? 'url(#dlArr)' : 'url(#dlGray)'} />
        {/* P2 requests R1 */}
        <line x1="245" y1="46" x2="115" y2="46" stroke={step >= 3 ? VIOLET : 'currentColor'} strokeOpacity={step >= 3 ? 1 : 0.25} strokeWidth="2.5" markerEnd={step >= 3 ? 'url(#dlArr)' : 'url(#dlGray)'} />

        {/* Resource boxes */}
        <rect x="65" y="24" width="50" height="44" rx="8" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <text x="90" y="50" textAnchor="middle" className="fill-foreground text-xs font-mono font-bold">R1</text>

        <rect x="245" y="108" width="50" height="44" rx="8" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <text x="270" y="134" textAnchor="middle" className="fill-foreground text-xs font-mono font-bold">R2</text>

        {/* Process circles */}
        <circle cx="90" cy="130" r="24" fill={step === 3 ? VIOLET : 'hsl(var(--primary))'} />
        <text x="90" y="134" textAnchor="middle" fill={step === 3 ? '#111315' : 'hsl(var(--primary-foreground))'} className="text-xs font-mono font-bold">P1</text>

        <circle cx="270" cy="46" r="24" fill={step === 3 ? VIOLET : 'hsl(var(--primary))'} />
        <text x="270" y="50" textAnchor="middle" fill={step === 3 ? '#111315' : 'hsl(var(--primary-foreground))'} className="text-xs font-mono font-bold">P2</text>
      </svg>
      <p className="text-center text-xs text-muted-foreground">
        {step === 0 && 'Mutual Exclusion: R1 is held exclusively by P1.'}
        {step === 1 && 'Hold and Wait: P1 holds R1 while requesting R2.'}
        {step === 2 && 'No Preemption: R2 cannot be forcibly taken from P2.'}
        {step >= 3 && 'Circular Wait: Closed cycle complete → DEADLOCK!'}
      </p>
    </div>
  );
}

/* 6. Interactive Disk Head Movement Chart: ALL 4 (FCFS / SSTF / SCAN / C-SCAN) (OS Ch 5) */
export function DiskSeekDiagram({ activeStep }: { activeStep: number }) {
  const [algo, setAlgo] = useState<'FCFS' | 'SSTF' | 'SCAN' | 'C-SCAN'>('FCFS');
  const paths: Record<'FCFS' | 'SSTF' | 'SCAN' | 'C-SCAN', number[]> = {
    FCFS: [50, 82, 170, 43, 140, 24, 16, 190],
    SSTF: [50, 43, 24, 16, 82, 140, 170, 190],
    SCAN: [50, 82, 140, 170, 190, 199, 43, 24, 16],
    'C-SCAN': [50, 82, 140, 170, 190, 199, 0, 16, 24, 43],
  };
  const seq = paths[algo];
  const hops = Math.min(seq.length - 1, Math.max(1, activeStep + 1));

  let total = 0;
  for (let i = 1; i <= hops; i += 1) {
    total += Math.abs(seq[i] - seq[i - 1]);
  }

  const toX = (track: number) => 28 + (track / 200) * 444;
  const toY = (i: number) => 22 + i * 20;

  const polylinePoints = seq
    .slice(0, hops + 1)
    .map((t, i) => `${toX(t)},${toY(i)}`)
    .join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
          {(['FCFS', 'SSTF', 'SCAN', 'C-SCAN'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`rounded-full px-3 py-1 transition-all ${
                algo === a ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          Head movement: <strong className="text-foreground">{total} tracks</strong>
        </span>
      </div>

      <svg viewBox="0 0 500 220" className="w-full max-w-xl mx-auto h-auto">
        {[0, 50, 100, 150, 199].map((tick) => (
          <g key={tick}>
            <line x1={toX(tick)} y1="16" x2={toX(tick)} y2="212" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
            <text x={toX(tick)} y="11" textAnchor="middle" className="fill-muted-foreground text-[9.5px] font-mono">
              {tick}
            </text>
          </g>
        ))}

        <polyline fill="none" stroke="#6624D4" strokeWidth="2.5" strokeLinejoin="round" points={polylinePoints} />

        {seq.slice(0, hops + 1).map((t, i) => (
          <g key={i}>
            <circle cx={toX(t)} cy={toY(i)} r={i === hops ? 5.5 : 3.5} fill={i === 0 ? 'hsl(var(--primary))' : VIOLET} />
            <text x={toX(t) + (t > 165 ? -9 : 9)} y={toY(i) + 3.5} textAnchor={t > 165 ? 'end' : 'start'} className="fill-foreground text-[9.5px] font-mono font-semibold">
              {t}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* 8. Interactive Page Replacement Visualizer: FIFO (15) / OPT (9) / LRU (12) (OS Ch 3) */
export function PageReplacementDiagram({ activeStep }: { activeStep: number }) {
  const [algo, setAlgo] = useState<'FIFO' | 'OPT' | 'LRU'>('FIFO');
  const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  const limit = Math.min(refs.length, Math.max(4, (activeStep + 1) * 3));

  const trace: Array<{ ref: number; frames: (number | null)[]; fault: boolean }> = [];
  const frames: (number | null)[] = [null, null, null];
  const order: number[] = [];
  const lastUsed = new Map<number, number>();
  let faults = 0;

  for (let i = 0; i < limit; i += 1) {
    const p = refs[i];
    if (frames.includes(p)) {
      lastUsed.set(p, i);
      trace.push({ ref: p, frames: [...frames], fault: false });
      continue;
    }
    faults += 1;
    const emptyIdx = frames.indexOf(null);
    if (emptyIdx !== -1) {
      frames[emptyIdx] = p;
      order.push(p);
    } else if (algo === 'FIFO') {
      const victim = order.shift()!;
      frames[frames.indexOf(victim)] = p;
      order.push(p);
    } else if (algo === 'LRU') {
      let victim = frames[0]!;
      let minT = Infinity;
      for (const f of frames) {
        const t = lastUsed.get(f!) ?? -1;
        if (t < minT) { minT = t; victim = f!; }
      }
      frames[frames.indexOf(victim)] = p;
    } else {
      let victim = frames[0]!;
      let farthest = -1;
      for (const f of frames) {
        const nextIdx = refs.slice(i + 1).indexOf(f!);
        const dist = nextIdx === -1 ? Infinity : nextIdx;
        if (dist > farthest) { farthest = dist; victim = f!; }
      }
      frames[frames.indexOf(victim)] = p;
    }
    lastUsed.set(p, i);
    trace.push({ ref: p, frames: [...frames], fault: true });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
          {(['FIFO', 'OPT', 'LRU'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`rounded-full px-3.5 py-1 transition-all ${
                algo === a ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {a === 'OPT' ? 'Optimal' : a}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          Page Faults: <strong className="text-foreground">{faults}</strong>
          <span className="ml-1.5 text-[10px]">(Full: FIFO=15 · OPT=9 · LRU=12)</span>
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1">
          {trace.map((col, i) => (
            <div key={i} className="flex flex-col items-center gap-1 min-w-[26px]">
              <span className={`font-mono text-[11px] font-bold ${col.fault ? 'text-[#6624D4] dark:text-[#C4B5FD]' : 'text-muted-foreground/60'}`}>
                {col.ref}
              </span>
              {col.frames.map((v, r) => (
                <div
                  key={r}
                  className={`flex h-6 w-6 items-center justify-center rounded text-[10px] font-mono font-semibold border ${
                    col.fault
                      ? 'border-[#6624D4]/60 bg-[#F1ECFE]/70 dark:bg-[#6624D4]/15 text-foreground'
                      : 'border-border/50 bg-secondary/40 text-muted-foreground/60'
                  }`}
                >
                  {v === null ? '' : v}
                </div>
              ))}
              <span className="text-[9px] font-mono text-muted-foreground">{col.fault ? 'F' : '·'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 9. Interactive Partition Placement: First-Fit / Best-Fit / Worst-Fit (OS Ch 3) */
export function PlacementFitDiagram() {
  const [algo, setAlgo] = useState<'first' | 'best' | 'worst'>('best');
  const data = {
    first: {
      note: 'P4 (426 KB) CANNOT fit! Only 300 KB & 100 KB remain.',
      rows: [
        { size: '100 KB', placed: '—' },
        { size: '500 KB', placed: 'P1 (212 KB)' },
        { size: '200 KB', placed: 'P3 (112 KB)' },
        { size: '300 KB', placed: '—' },
        { size: '600 KB', placed: 'P2 (417 KB)' },
      ],
    },
    best: {
      note: 'All 4 processes fit cleanly with minimal wasted space!',
      rows: [
        { size: '100 KB', placed: '—' },
        { size: '500 KB', placed: 'P2 (417 KB)' },
        { size: '200 KB', placed: 'P3 (112 KB)' },
        { size: '300 KB', placed: 'P1 (212 KB)' },
        { size: '600 KB', placed: 'P4 (426 KB)' },
      ],
    },
    worst: {
      note: 'P4 (426 KB) CANNOT fit! Largest block used too early.',
      rows: [
        { size: '100 KB', placed: '—' },
        { size: '500 KB', placed: 'P2 (417 KB)' },
        { size: '200 KB', placed: '—' },
        { size: '300 KB', placed: 'P3 (112 KB)' },
        { size: '600 KB', placed: 'P1 (212 KB)' },
      ],
    },
  };
  const d = data[algo];

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-semibold">
        {(['first', 'best', 'worst'] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAlgo(a)}
            className={`rounded-full px-3.5 py-1 capitalize transition-all ${
              algo === a ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {a}-Fit
          </button>
        ))}
      </div>
      <div className="grid gap-1.5 max-w-md">
        {d.rows.map((r) => (
          <div key={r.size} className="flex items-center justify-between rounded-xl border border-border px-4 py-2 text-xs">
            <span className="font-mono font-semibold text-foreground">{r.size}</span>
            <span className={r.placed === '—' ? 'text-muted-foreground' : 'font-semibold text-[#5B21B6] dark:text-[#C4B5FD]'}>
              {r.placed}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{d.note}</p>
    </div>
  );
}

/* 7. Interactive Buffering Slot Visualizer (OS Ch 4) */
export function BufferingDiagram({ activeStep }: { activeStep: number }) {
  const modes = [
    { name: 'Single (1 buffer)', slots: 1, note: 'Sender waits until the single buffer empties.' },
    { name: 'Double (2 buffers)', slots: 2, note: 'Sender fills one buffer while receiver drains the other.' },
    { name: 'Circular (>2 buffers)', slots: 4, note: 'Continuous ring maximizes data transfer rate.' },
  ];
  const m = modes[Math.min(activeStep, 2)];

  return (
    <div className="space-y-4 text-center py-2">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Sender</span>
        <div className="flex items-center gap-2">
          {Array.from({ length: m.slots }).map((_, i) => (
            <motion.div
              key={`${m.name}-${i}`}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className={`h-11 w-14 rounded-xl border-2 flex items-center justify-center font-mono text-xs font-bold ${
                i === 0
                  ? 'border-[#6624D4] bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#6624D4]'
                  : 'border-border bg-secondary text-muted-foreground'
              }`}
            >
              B{i + 1}
            </motion.div>
          ))}
        </div>
        <span className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Receiver</span>
      </div>
      <p className="text-sm text-muted-foreground">
        <strong className="text-foreground">{m.name}:</strong> {m.note}
      </p>
    </div>
  );
}

/* Helper mapper from slide.id -> interactive diagram */
export function getDiagramForSlide(slideId: string, activeStep: number): React.ReactNode | null {
  switch (slideId) {
    case 'ch1-components':
      return <KernelShellDiagram activeStep={activeStep} />;
    case 'ch2-concept':
      return <MemoryLayoutDiagram activeStep={activeStep} />;
    case 'ch2-states':
      return <ProcessStatesDiagram activeStep={activeStep} />;
    case 'ch2p2-algorithms':
      return <GanttChartDiagram activeStep={activeStep} />;
    case 'ch2p2-deadlock':
      return <DeadlockCycleDiagram activeStep={activeStep} />;
    case 'ch4-s8':
      return <BufferingDiagram activeStep={activeStep} />;
    case 'ch3-placement':
      return <PlacementFitDiagram />;
    case 'ch3-replacement':
      return <PageReplacementDiagram activeStep={activeStep} />;
    case 'ch5-disk-viz':
    case 'ch5-s11':
      return <DiskSeekDiagram activeStep={activeStep} />;
    case 'net4-mux':
      return <MuxDemuxDiagram activeStep={activeStep} />;
    case 'net4-stuffing':
      return <BitByteStuffingDiagram activeStep={activeStep} />;
    case 'net4-errors':
      return <ErrorTypesDiagram />;
    case 'net4-mac':
      return <MultipleAccessDiagram />;
    case 'net5-binary':
      return <IpBinaryOctetDiagram />;
    case 'net5-subnet':
      return <SubnetCalculatorDiagram />;
    case 'net5-arp':
      return <ArpRarpDiagram activeStep={activeStep} />;
    case 'net5-nat':
      return <NatPatDiagram />;
    case 'net5-ospf':
      return <OspfHierarchyDiagram activeStep={activeStep} />;
    case 'net6-handshake':
      return <TcpHandshakeDiagram activeStep={activeStep} />;
    case 'net6-tcp-udp':
      return <TcpVsUdpDiagram />;
    case 'net6-email':
      return <EmailProtocolsDiagram />;
    case 'net6-dns':
      return <DnsHierarchyDiagram activeStep={activeStep} />;
    case 'net6-dhcp':
      return <DhcpDoraDiagram activeStep={activeStep} />;
    case 'net7-ppdioo':
      return <PpdiooCycleDiagram activeStep={activeStep} />;
    case 'net7-layers':
      return <HierarchicalDesignDiagram activeStep={activeStep} />;
    case 'net1-modes':
      return <TransmissionModesDiagram activeStep={activeStep} />;
    case 'net2-impairments':
      return <ImpairmentsDiagram activeStep={activeStep} />;
    case 'net3-osi-tcp':
      return <OsiTcpMapperDiagram activeStep={activeStep} />;
    case 'net8-workgroup-domain':
      return <WorkgroupDomainDiagram activeStep={activeStep} />;
    default:
      return null;
  }
}
