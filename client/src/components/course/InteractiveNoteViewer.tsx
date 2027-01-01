import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Download,
  Eye,
  EyeOff,
  FileDown,
  Lightbulb,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button, Progress } from '@/components/ui/primitives';
import { getDiagramForSlide } from '@/components/course/InteractiveDiagrams';
import { exportNoteAsPdf, exportNoteAsPptx } from '@/lib/noteExport';
import type { NoteSection, StudyNote } from '@/types';

const VIOLET = '#6624D4';
const INDIGO = '#8B5CF6';

/** Subtle EchoTalk-inspired vertical waveform decoration hanging from top edge */
function WaveformDecor({ animateKey }: { animateKey: string }) {
  const heights = [48, 34, 62, 28, 70, 42, 54, 24, 66, 38, 52, 30, 60, 44, 26, 56, 36, 48, 22, 40, 30, 18];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-6 top-0 flex items-start gap-[5px] opacity-35 dark:opacity-25 select-none"
    >
      {heights.map((h, i) => (
        <motion.span
          key={`${animateKey}-${i}`}
          className="block w-[1.5px] rounded-b-full"
          style={{
            backgroundColor: i % 3 === 0 ? "#A78BFA" : "#6624D4",
            transformOrigin: 'top',
          }}
          initial={{ height: 6, opacity: 0.25 }}
          animate={{ height: [h * 0.65, h, h * 0.78], opacity: [0.35, 0.8, 0.5] }}
          transition={{
            duration: 2.8 + (i % 4) * 0.45,
            repeat: Infinity,
            repeatType: 'reverse',
            delay: i * 0.04,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/** Playful EchoTalk-inspired floating geometric rings */
function FloatingShapes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <motion.span
        className="absolute right-20 top-7 h-3.5 w-3.5 rounded-full border-2 border-[#6624D4]/40"
        animate={{ y: [0, -6, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute right-36 top-12 h-2 w-2 rounded-full bg-[#A78BFA]/80"
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute left-4 bottom-20 h-3 w-3 rounded-full border-2 border-[#6624D4]/55"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Signature amber rounded accent tab on bottom-left edge */}
      <span className="absolute -left-2 bottom-10 h-16 w-4 rounded-r-full bg-[#6624D4]/90 hidden sm:block" />
    </div>
  );
}

/** Count how many progressive reveal beats exist on this slide */
function getSlideBeatCount(slide: NoteSection): number {
  const diagramIds = new Set([
    'ch1-components',
    'ch2-concept',
    'ch2-states',
    'ch2p2-algorithms',
    'ch2p2-deadlock',
    'ch3-placement',
    'ch3-replacement',
    'ch4-s8',
    'ch5-disk-viz',
    'ch5-s11',
    'net4-mux',
    'net4-stuffing',
    'net4-errors',
    'net4-mac',
    'net5-binary',
    'net5-subnet',
    'net5-arp',
    'net5-nat',
    'net5-ospf',
    'net6-handshake',
    'net6-tcp-udp',
    'net6-email',
    'net6-dns',
    'net6-dhcp',
    'net7-ppdioo',
    'net7-layers',
    'net1-modes',
    'net2-impairments',
    'net3-osi-tcp',
    'net8-workgroup-domain',
  ]);
  if (slide.flow?.steps?.length) return slide.flow.steps.length;
  if (diagramIds.has(slide.id)) {
    if (slide.id === 'ch1-components') return 4;
    if (slide.id === 'ch2-concept') return 5;
    if (slide.id === 'ch2-states') return 5;
    if (slide.id === 'ch2p2-algorithms') return 6;
    if (slide.id === 'ch2p2-deadlock') return 4;
    if (slide.id === 'ch3-placement') return 1;
    if (slide.id === 'ch3-replacement') return 7;
    if (slide.id === 'ch4-s8') return 3;
    if (slide.id === 'ch5-disk-viz' || slide.id === 'ch5-s11') return 9;
    if (slide.id === 'net4-mux') return 2;
    if (slide.id === 'net4-stuffing') return 2;
    if (slide.id === 'net5-arp') return 2;
    if (slide.id === 'net5-ospf') return 3;
    if (slide.id === 'net6-handshake') return 3;
    if (slide.id === 'net6-dns') return 3;
    if (slide.id === 'net6-dhcp') return 4;
    if (slide.id === 'net7-ppdioo') return 6;
    if (slide.id === 'net7-layers') return 3;
    if (slide.id === 'net1-modes') return 3;
    if (slide.id === 'net2-impairments') return 3;
    if (slide.id === 'net3-osi-tcp') return 4;
    if (slide.id === 'net8-workgroup-domain') return 2;
    return 1;
  }
  if (slide.keyPoints?.length) return slide.keyPoints.length;
  if (slide.splitCards?.length) return slide.splitCards.length;
  if (slide.tables?.[0]?.rows?.length && !slide.tables[0].selfTest) {
    return slide.tables[0].rows.length;
  }
  return 1;
}

function ProgressiveTable({
  headers,
  rows,
  selfTest,
  visibleCount,
  isFullscreen,
}: {
  headers: string[];
  rows: string[][];
  selfTest?: boolean;
  visibleCount: number;
  isFullscreen: boolean;
}) {
  const [hidden, setHidden] = useState(Boolean(selfTest));
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const limit = selfTest ? rows.length : visibleCount;

  return (
    <div className="space-y-2.5">
      {selfTest && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setHidden((v) => !v);
              setShown({});
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6624D4]/25 bg-[#F1ECFE] dark:bg-[#6624D4]/20 px-3 py-1 text-xs font-bold text-[#6624D4] dark:text-[#C4B5FD] hover:opacity-85 transition-opacity"
          >
            {hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hidden ? 'Show all answers' : 'Hide answers'}
          </button>
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-[#6624D4]/15 bg-white dark:bg-[#1E1C30] shadow-xs">
        <table className={`w-full border-collapse ${isFullscreen ? 'text-[18.5px] sm:text-[20px]' : 'text-[14.5px] sm:text-[15.5px]'}`}>
          <thead>
            <tr className="bg-[#6624D4] text-white text-left">
              {headers.map((h) => (
                <th
                  key={h}
                  className={`py-3 px-4 font-bold uppercase tracking-wider ${
                    isFullscreen ? 'text-[12.5px]' : 'text-[11px]'
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#6624D4]/10">
            {rows.map((row, rIdx) => {
              const isVisible = rIdx < limit;
              const masked = selfTest && hidden && !shown[rIdx];
              const isAmberRow = rIdx % 2 === 1;
              return (
                <motion.tr
                  key={rIdx}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : -8 }}
                  transition={{ duration: 0.22 }}
                  onClick={() =>
                    selfTest && hidden && setShown((prev) => ({ ...prev, [rIdx]: !prev[rIdx] }))
                  }
                  className={`${isVisible ? '' : 'hidden'} ${
                    isAmberRow
                      ? 'bg-[#F4F0FD]/80 dark:bg-[#6624D4]/12'
                      : 'bg-white dark:bg-[#1E1C30]'
                  } ${selfTest && hidden ? 'cursor-pointer hover:bg-[#F1ECFE]/80 dark:hover:bg-[#6624D4]/20' : ''}`}
                >
                  {row.map((cell, cIdx) => {
                    const hideCell = masked && cIdx === row.length - 1;
                    return (
                      <td
                        key={cIdx}
                        className={`px-4 align-top leading-relaxed ${
                          isFullscreen ? 'py-3.5' : 'py-3'
                        } ${
                          cIdx === 0
                            ? 'font-bold text-[#141522] dark:text-white'
                            : 'text-[#4B4E63] dark:text-slate-300'
                        }`}
                      >
                        {cIdx === 0 && (
                          <span
                            className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
                            style={{ backgroundColor: isAmberRow ? "#A78BFA" : "#6624D4" }}
                          />
                        )}
                        {hideCell ? (
                          <span className="inline-flex rounded-full bg-[#F1ECFE] px-2.5 py-0.5 text-[11.5px] font-bold text-[#6624D4]">
                            Click to reveal
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    );
                  })}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InteractiveNoteViewer({
  note,
  chapterId,
  chapterTitle,
  onStartPractice,
}: {
  note: StudyNote;
  chapterId: string;
  chapterTitle?: string;
  onStartPractice: () => void;
}) {
  const slides: NoteSection[] = Array.isArray(note.sectionsJson) ? note.sectionsJson : [];
  const [slideIdx, setSlideIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [exporting, setExporting] = useState<'pptx' | 'pdf' | null>(null);

  const handleExport = async (kind: 'pptx' | 'pdf') => {
    setExporting(kind);
    try {
      if (kind === 'pptx') {
        await exportNoteAsPptx(note, chapterTitle);
        toast.success('Downloaded PowerPoint (.pptx)');
      } else {
        await exportNoteAsPdf(note, chapterTitle);
        toast.success('Downloaded PDF (.pdf)');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Could not export ${kind.toUpperCase()}`);
    } finally {
      setExporting(null);
    }
  };

  useEffect(() => {
    setSlideIdx(0);
    setStepIdx(0);
    try {
      const saved = JSON.parse(localStorage.getItem(`examforge-checks:${chapterId}`) || '{}');
      setCheckedItems(saved && typeof saved === 'object' ? saved : {});
    } catch {
      setCheckedItems({});
    }
  }, [chapterId]);

  const slide = slides[slideIdx];
  const totalBeats = slide ? getSlideBeatCount(slide) : 1;
  const isSlideComplete = stepIdx >= totalBeats - 1;
  const isLastSlide = slideIdx === slides.length - 1;

  const goNext = () => {
    if (!slide) return;
    if (!isSlideComplete) {
      setStepIdx((s) => s + 1);
    } else if (!isLastSlide) {
      setSlideIdx((i) => i + 1);
      setStepIdx(0);
    } else {
      onStartPractice();
    }
  };

  const goPrev = () => {
    if (stepIdx > 0) {
      setStepIdx((s) => s - 1);
    } else if (slideIdx > 0) {
      const prevSlide = slides[slideIdx - 1];
      setSlideIdx((i) => i - 1);
      setStepIdx(Math.max(0, getSlideBeatCount(prevSlide) - 1));
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  };

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') setIsFullscreen(false);
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      window.removeEventListener('keydown', onKey);
    };
  });

  if (!slide) return null;

  const progressPct = Math.round(((slideIdx + (stepIdx + 1) / totalBeats) / slides.length) * 100);
  const diagram = getDiagramForSlide(slide.id, stepIdx);

  const toggleCheck = (key: string) => {
    const next = { ...checkedItems, [key]: !checkedItems[key] };
    setCheckedItems(next);
    localStorage.setItem(`examforge-checks:${chapterId}`, JSON.stringify(next));
  };

  const itemCount =
    slide.tables?.[0]?.rows?.length ||
    slide.keyPoints?.length ||
    slide.flow?.steps?.length ||
    slide.splitCards?.reduce((acc, c) => acc + c.points.length, 0) ||
    1;
  const density: 'sparse' | 'medium' | 'dense' =
    slide.tables?.[0]?.rows && slide.tables[0].rows.length >= 6
      ? 'dense'
      : itemCount >= 7 || (slide.tables?.[0]?.rows?.length ?? 0) >= 5
        ? 'dense'
        : itemCount >= 5 || (slide.splitCards?.length ?? 0) >= 3
          ? 'medium'
          : 'sparse';

  const cardContent = (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] h-screen w-screen bg-[#ECE8F8] dark:bg-[#0F0E1B] flex flex-col overflow-hidden'
          : 'space-y-4'
      }
    >
      {/* Top-pinned EchoTalk Violet→Amber Progress Bar & Controls */}
      <div
        className={
          isFullscreen
            ? 'shrink-0 w-full max-w-[95vw] xl:max-w-[1520px] mx-auto px-5 sm:px-8 pt-5 pb-3 space-y-2.5'
            : 'space-y-2.5'
        }
      >
        <div className={`flex items-center justify-between gap-2 ${isFullscreen ? 'text-base' : 'text-sm'}`}>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6624D4] px-3 py-1 text-xs font-bold text-white shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#C4B5FD]" />
              Slide {slideIdx + 1} / {slides.length}
            </span>
            {totalBeats > 1 && (
              <span className="inline-flex items-center rounded-full bg-[#F1ECFE] dark:bg-[#6624D4]/20 px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6] dark:text-[#C4B5FD]">
                Step {stepIdx + 1} of {totalBeats}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => handleExport('pptx')}
              title="Download as PowerPoint (.pptx)"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#6624D4]/25 bg-white dark:bg-[#1C1930] font-semibold text-[#141522] dark:text-white hover:border-[#6624D4] hover:bg-[#F1ECFE] dark:hover:bg-[#6624D4]/25 transition-colors disabled:opacity-50 ${
                isFullscreen ? 'px-4 py-1.5 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              <Download className="h-3.5 w-3.5 text-[#6624D4] dark:text-[#C4B5FD]" />
              {exporting === 'pptx' ? 'Saving...' : 'PPT'}
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => handleExport('pdf')}
              title="Download as PDF (.pdf)"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#6624D4]/40 bg-white dark:bg-[#1C1930] font-semibold text-[#141522] dark:text-white hover:border-[#6624D4] hover:bg-[#F1ECFE] dark:hover:bg-[#3B1A8F]/20 transition-colors disabled:opacity-50 ${
                isFullscreen ? 'px-4 py-1.5 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              <FileDown className="h-3.5 w-3.5 text-[#6624D4] dark:text-[#C4B5FD]" />
              {exporting === 'pdf' ? 'Saving...' : 'PDF'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`inline-flex items-center gap-1.5 rounded-full bg-[#141522] dark:bg-[#6624D4] font-semibold text-white hover:opacity-90 transition-opacity ${
                isFullscreen ? 'px-4 py-1.5 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" /> Exit
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" /> Full screen
                </>
              )}
            </button>
          </div>
        </div>
        <Progress
          value={progressPct}
          className={isFullscreen ? 'h-2.5 bg-[#6624D4]/15' : 'h-2 bg-[#6624D4]/15'}
          indicatorClassName="bg-gradient-to-r from-[#6624D4] via-[#8B46F5] to-[#9333EA]"
        />
      </div>

      {/* EchoTalk Signature Fixed-Size Slide Frame with Right Vertical Purple Rail */}
      <div
        className={
          isFullscreen
            ? 'flex-1 min-h-0 flex items-center justify-center px-5 sm:px-8 pb-6'
            : ''
        }
      >
        <div
          className={`relative w-full flex rounded-[24px] border border-[#6624D4]/15 bg-[#F7F6FB] dark:bg-[#171625] shadow-[0_14px_40px_rgba(102,36,212,0.12)] overflow-hidden ${
            isFullscreen
              ? 'max-w-[95vw] xl:max-w-[1520px] h-[calc(100vh-116px)] min-h-[520px] max-h-[820px]'
              : 'min-h-[520px] max-h-[680px]'
          }`}
        >
          {/* Animated Background Decorations */}
          <WaveformDecor animateKey={slide.id} />
          <FloatingShapes />

          {/* Main Slide Body */}
          <div
            className={`relative z-10 flex-1 min-w-0 flex flex-col justify-between ${
              isFullscreen
                ? 'px-9 py-9 sm:px-14 sm:py-10'
                : 'px-6 py-7 sm:px-9 sm:py-8'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="flex-1 min-h-0 overflow-y-auto pr-2 flex flex-col justify-center gap-5"
              >
                {/* Pill Eyebrow + Bold Geometric Heading */}
                <div>
                  {slide.badge && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider shadow-xs ${
                        slideIdx % 2 === 0
                          ? 'bg-[#6624D4] text-white'
                          : 'bg-[#6624D4] text-white'
                      } ${isFullscreen ? 'px-4 py-1.5 text-[12px]' : 'px-3.5 py-1 text-[10.5px]'}`}
                    >
                      {slide.badge}
                    </span>
                  )}
                  <h2
                    className={`mt-3 font-display font-extrabold tracking-tight text-[#141522] dark:text-white leading-[1.14] ${
                      isFullscreen
                        ? density === 'sparse'
                          ? 'text-[38px] sm:text-[48px] lg:text-[52px]'
                          : density === 'medium'
                            ? 'text-[32px] sm:text-[40px] lg:text-[44px]'
                            : 'text-[26px] sm:text-[32px] lg:text-[36px]'
                        : density === 'sparse'
                          ? 'text-[27px] sm:text-[33px]'
                          : 'text-[22px] sm:text-[26px]'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  {slide.summary && (
                    <p
                      className={`mt-2.5 text-[#52566E] dark:text-slate-300 leading-relaxed max-w-[78ch] ${
                        isFullscreen
                          ? density === 'sparse'
                            ? 'text-[20px] sm:text-[22px]'
                            : density === 'medium'
                              ? 'text-[17.5px] sm:text-[19.5px]'
                              : 'text-[15.5px] sm:text-[17px]'
                          : density === 'sparse'
                            ? 'text-[16px] sm:text-[17px]'
                            : 'text-[14px] sm:text-[15px]'
                      }`}
                    >
                      {slide.summary}
                    </p>
                  )}
                </div>

                {/* Interactive Visualization / Diagram */}
                {diagram && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-2xl border border-[#6624D4]/15 bg-white/90 dark:bg-[#1E1C30]/90 p-4 sm:p-5 shadow-xs"
                  >
                    {diagram}
                  </motion.div>
                )}

                {/* EchoTalk Bold Flow Pills */}
                {!diagram && slide.flow && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {slide.flow.steps.map((step, i) => {
                        const active = i === stepIdx;
                        const shown = i <= stepIdx;
                        const useAmber = i % 2 === 1;
                        return (
                          <React.Fragment key={step.label}>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.04, y: -1 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setStepIdx(i)}
                              className={`rounded-full font-bold transition-all shadow-xs ${
                                isFullscreen
                                  ? density === 'sparse'
                                    ? 'px-6 py-3 text-[18px]'
                                    : 'px-5 py-2.5 text-[15.5px]'
                                  : 'px-4 py-2 text-[13.5px]'
                              } ${
                                active
                                  ? useAmber
                                    ? 'bg-[#6624D4] text-white ring-4 ring-[#6624D4]/25'
                                    : 'bg-[#6624D4] text-white ring-4 ring-[#6624D4]/25'
                                  : shown
                                    ? useAmber
                                      ? 'bg-[#E6DDFC] text-[#4C1D95] dark:bg-[#6624D4]/30 dark:text-[#DDD6FE]'
                                      : 'bg-[#EDE6FD] text-[#561BB8] dark:bg-[#6624D4]/25 dark:text-[#D4BBFF]'
                                    : 'bg-white dark:bg-[#232138] text-[#7A7E96] border border-[#6624D4]/15 hover:border-[#6624D4]/40'
                              }`}
                            >
                              <span className="mr-1.5 opacity-70">{i + 1}.</span>
                              {step.label}
                            </motion.button>
                            {i < slide.flow!.steps.length - 1 && (
                              <ArrowRight
                                className={`shrink-0 ${isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} ${
                                  shown ? 'text-[#6624D4] dark:text-[#C4B5FD]' : 'text-[#6624D4]/25'
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                    <AnimatePresence mode="wait">
                      {slide.flow.steps[stepIdx]?.detail && (
                        <motion.div
                          key={`${slide.id}-${stepIdx}`}
                          initial={{ opacity: 0, y: 8, scale: 0.99 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className={`rounded-2xl border-l-[6px] shadow-sm leading-relaxed ${
                            stepIdx % 2 === 1
                              ? 'border-[#6624D4] bg-[#F1ECFE] dark:bg-[#6624D4]/15'
                              : 'border-[#6624D4] bg-white dark:bg-[#211E35]'
                          } ${
                            isFullscreen
                              ? 'px-6 py-5 text-[20px] sm:text-[22px]'
                              : 'px-5 py-4 text-[15.5px] sm:text-[16.5px]'
                          }`}
                        >
                          <span
                            className={`mr-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider align-middle ${
                              stepIdx % 2 === 1
                                ? 'bg-[#6624D4] text-white'
                                : 'bg-[#6624D4] text-white'
                            }`}
                          >
                            {slide.flow.steps[stepIdx].label}
                          </span>
                          <span className="text-[#2E3147] dark:text-slate-200 align-middle">
                            {slide.flow.steps[stepIdx].detail}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* EchoTalk Signature Alternating Violet & Amber Row Cards with Circular Icon Badges */}
                {!diagram && slide.keyPoints && slide.keyPoints.length > 0 && (
                  <ul className={density === 'sparse' ? 'space-y-3' : 'space-y-2.5'}>
                    {slide.keyPoints.slice(0, stepIdx + 1).map((pt, i) => {
                      const isPurple = i % 2 === 0;
                      return (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -16, scale: 0.97 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          whileHover={{ x: 4 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className={`flex items-center gap-4 rounded-2xl shadow-sm leading-snug ${
                            isPurple
                              ? 'bg-[#6624D4] text-white'
                              : 'bg-white dark:bg-[#23203A] text-[#141522] dark:text-white border border-[#6624D4]/25'
                          } ${
                            isFullscreen
                              ? density === 'sparse'
                                ? 'px-6 py-4 text-[20px] sm:text-[22px]'
                                : density === 'medium'
                                  ? 'px-5 py-3.5 text-[18px] sm:text-[19.5px]'
                                  : 'px-4 py-2.5 text-[16px] sm:text-[17px]'
                              : density === 'sparse'
                                ? 'px-5 py-3.5 text-[16px] sm:text-[17px]'
                                : 'px-4 py-2.5 text-[14px] sm:text-[15px]'
                          }`}
                        >
                          <motion.span
                            initial={{ rotate: -18, scale: 0.7 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                            className={`flex shrink-0 items-center justify-center rounded-full font-mono font-extrabold shadow-xs ${
                              isPurple
                                ? 'bg-white text-[#6624D4]'
                                : 'bg-[#6624D4] text-white'
                            } ${
                              isFullscreen
                                ? density === 'sparse'
                                  ? 'h-11 w-11 text-sm'
                                  : 'h-9 w-9 text-xs'
                                : 'h-9 w-9 text-xs'
                            }`}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </motion.span>
                          <span className="font-medium">{pt}</span>
                        </motion.li>
                      );
                    })}
                  </ul>
                )}

                {/* EchoTalk Bold Dual/Triple Comparison Cards (Purple & Amber Blocks!) */}
                {!diagram && slide.splitCards && slide.splitCards.length > 0 && (
                  <div
                    className={`grid gap-4 ${
                      slide.splitCards.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                    }`}
                  >
                    {slide.splitCards.slice(0, stepIdx + 1).map((sc, i) => {
                      const isPurple = i % 2 === 0;
                      return (
                        <motion.div
                          key={sc.title}
                          initial={{ opacity: 0, y: 14, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          whileHover={{ y: -3 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                          className={`relative rounded-[20px] shadow-md space-y-3 ${
                            isPurple
                              ? 'bg-[#6624D4] text-white'
                              : 'bg-white dark:bg-[#23203A] text-[#141522] dark:text-white border-2 border-[#6624D4]/25'
                          } ${isFullscreen ? (density === 'sparse' ? 'p-7' : 'p-5') : 'p-5'}`}
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-xs ${
                              isPurple
                                ? 'bg-white text-[#6624D4]'
                                : 'bg-[#6624D4] text-white'
                            }`}
                          >
                            {sc.title}
                          </span>
                          {sc.subtitle && (
                            <p
                              className={`text-xs font-semibold ${
                                isPurple ? 'text-[#DDD6FE]' : 'text-[#5B21B6] dark:text-[#C4B5FD]'
                              }`}
                            >
                              {sc.subtitle}
                            </p>
                          )}
                          <ul className="space-y-2 pt-0.5">
                            {sc.points.map((p, idx) => (
                              <li
                                key={idx}
                                className={`flex items-start gap-2.5 leading-relaxed ${
                                  isPurple ? 'text-white/95' : 'text-[#2E3147] dark:text-slate-200'
                                } ${
                                  isFullscreen
                                    ? density === 'sparse'
                                      ? 'text-[18.5px] sm:text-[20px]'
                                      : 'text-[16.5px] sm:text-[18px]'
                                    : 'text-[14.5px]'
                                }`}
                              >
                                <span
                                  className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                                    isPurple ? 'bg-white' : 'bg-[#6624D4]'
                                  }`}
                                />
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* EchoTalk Styled Progressive Tables */}
                {!diagram && slide.tables?.slice(0, 1).map((tbl, i) => (
                  <ProgressiveTable
                    key={i}
                    headers={tbl.headers}
                    rows={tbl.rows}
                    selfTest={tbl.selfTest}
                    visibleCount={Math.max(stepIdx + 1, tbl.selfTest ? tbl.rows.length : stepIdx + 1)}
                    isFullscreen={isFullscreen}
                  />
                ))}

                {/* Clean Tip / Formula Callout */}
                {isSlideComplete && slide.callout && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center gap-3 rounded-2xl border border-[#6624D4]/50 bg-[#F1ECFE] dark:bg-[#6624D4]/15 px-4 py-3 leading-relaxed shadow-xs ${
                      isFullscreen ? 'text-[17.5px] sm:text-[19px]' : 'text-[14px]'
                    }`}
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6624D4] text-white">
                      <Lightbulb className="h-4 w-4" />
                    </span>
                    <div>
                      <strong className="text-[#141522] dark:text-white mr-1.5">
                        {slide.callout.title}:
                      </strong>
                      <span className="text-[#4B4E63] dark:text-slate-200">{slide.callout.content}</span>
                    </div>
                  </motion.div>
                )}

                {/* Checklist */}
                {slide.checklist && slide.checklist.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {slide.checklist.map((item, idx) => {
                      const key = `${slide.id}:${idx}`;
                      const done = Boolean(checkedItems[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleCheck(key)}
                          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                            isFullscreen ? 'text-[17.5px]' : 'text-[14.5px]'
                          } ${
                            done
                              ? 'border-[#6624D4]/30 bg-[#F1ECFE]/60 text-muted-foreground line-through'
                              : 'border-[#6624D4]/15 bg-white dark:bg-[#221F36] text-foreground hover:border-[#6624D4]'
                          }`}
                        >
                          <span
                            className={`flex shrink-0 items-center justify-center rounded-full border-2 ${
                              isFullscreen ? 'h-6 w-6' : 'h-5 w-5'
                            } ${
                              done
                                ? 'border-[#6624D4] bg-[#6624D4] text-white'
                                : 'border-[#6624D4] bg-transparent'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Locked Bottom Navigation Footer */}
            <div className="shrink-0 flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#6624D4]/15">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {slides.length <= 16 ? (
                  slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => {
                        setSlideIdx(i);
                        setStepIdx(0);
                      }}
                      className={`h-2.5 rounded-full transition-all ${
                        i === slideIdx
                          ? 'w-7 bg-[#6624D4]'
                          : i < slideIdx
                            ? 'w-2.5 bg-[#A78BFA]'
                            : 'w-2.5 bg-[#6624D4]/20 hover:bg-[#6624D4]/45'
                      }`}
                    />
                  ))
                ) : (
                  <span className={`font-mono font-semibold text-[#6624D4] dark:text-[#C4B5FD] ${isFullscreen ? 'text-sm' : 'text-xs'}`}>
                    {String(slideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Button
                  variant="outline"
                  size={isFullscreen ? 'lg' : 'default'}
                  className={`rounded-full border-[#6624D4]/25 bg-white dark:bg-[#1E1C30] text-[#141522] dark:text-white hover:bg-[#F1ECFE] ${
                    isFullscreen ? 'px-7 h-12 text-[16px]' : 'px-5'
                  }`}
                  disabled={slideIdx === 0 && stepIdx === 0}
                  onClick={goPrev}
                >
                  <ArrowLeft className="h-4 w-4" /> Prev
                </Button>
                {isSlideComplete && isLastSlide ? (
                  <Button
                    size={isFullscreen ? 'lg' : 'default'}
                    className={`rounded-full bg-[#6624D4] hover:bg-[#561BB8] text-white font-bold shadow-sm ${
                      isFullscreen ? 'px-8 h-12 text-[16px]' : 'px-6'
                    }`}
                    onClick={onStartPractice}
                  >
                    Practice Questions <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    size={isFullscreen ? 'lg' : 'default'}
                    className={`rounded-full font-bold shadow-sm transition-colors ${
                      !isSlideComplete
                        ? 'bg-[#6624D4] hover:bg-[#561BB8] text-white'
                        : 'bg-[#6624D4] hover:bg-[#561BB8] text-white'
                    } ${isFullscreen ? 'px-8 h-12 text-[16px]' : 'px-6'}`}
                    onClick={goNext}
                  >
                    {!isSlideComplete ? 'Next Step' : 'Next Slide'} <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* EchoTalk Signature Vertical Royal Violet Edge Rail */}
          <div
            aria-hidden="true"
            className="hidden sm:flex shrink-0 w-12 flex-col items-center justify-between py-5 bg-[#6624D4] text-white select-none"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
              <BookOpen className="h-4 w-4 text-[#C4B5FD]" />
            </div>
            <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
              SE-file · Study Deck
            </span>
            <motion.span
              key={slideIdx}
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-mono text-xs font-extrabold text-[#6624D4] shadow-sm"
            >
              {String(slideIdx + 1).padStart(2, '0')}
            </motion.span>
          </div>
        </div>
      </div>
    </div>
  );

  return isFullscreen ? createPortal(cardContent, document.body) : cardContent;
}
