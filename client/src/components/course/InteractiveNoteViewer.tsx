import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Eye,
  EyeOff,
  FileDown,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Progress } from '@/components/ui/primitives';
import { getDiagramForSlide } from '@/components/course/InteractiveDiagrams';
import { exportNoteAsPdf, exportNoteAsPptx } from '@/lib/noteExport';
import type { NoteSection, StudyNote } from '@/types';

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
    <div className="space-y-2">
      {selfTest && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setHidden((v) => !v);
              setShown({});
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            {hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hidden ? 'Show all answers' : 'Hide answers'}
          </button>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={`w-full ${isFullscreen ? 'text-[19px] sm:text-[21px]' : 'text-[15.5px]'}`}>
          <thead>
            <tr className="border-b border-border text-left">
              {headers.map((h) => (
                <th
                  key={h}
                  className={`pb-3 pr-5 font-bold uppercase tracking-wider text-muted-foreground ${
                    isFullscreen ? 'text-[13px]' : 'text-[11.5px]'
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((row, rIdx) => {
              const isVisible = rIdx < limit;
              const masked = selfTest && hidden && !shown[rIdx];
              return (
                <tr
                  key={rIdx}
                  onClick={() =>
                    selfTest && hidden && setShown((prev) => ({ ...prev, [rIdx]: !prev[rIdx] }))
                  }
                  className={`transition-all duration-200 ${
                    isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none hidden'
                  } ${selfTest && hidden ? 'cursor-pointer hover:bg-secondary/40' : ''}`}
                >
                  {row.map((cell, cIdx) => {
                    const hideCell = masked && cIdx === row.length - 1;
                    return (
                      <td
                        key={cIdx}
                        className={`pr-5 align-top leading-relaxed ${
                          isFullscreen ? 'py-3.5' : 'py-3'
                        } ${cIdx === 0 ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
                      >
                        {hideCell ? (
                          <span className="text-[12px] text-muted-foreground/70 underline decoration-dotted">
                            Click to reveal
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    );
                  })}
                </tr>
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
          ? 'fixed inset-0 z-[100] h-screen w-screen bg-background flex flex-col overflow-hidden'
          : 'space-y-4'
      }
    >
      {/* Progress Bar ALWAYS pinned cleanly at the TOP */}
      <div
        className={
          isFullscreen
            ? 'shrink-0 w-full max-w-[95vw] xl:max-w-[1520px] mx-auto px-5 sm:px-8 pt-5 pb-3 space-y-2.5'
            : 'space-y-2.5'
        }
      >
        <div className={`flex items-center justify-between gap-2 ${isFullscreen ? 'text-base' : 'text-sm'}`}>
          <span className="font-semibold text-foreground">
            Slide {slideIdx + 1} of {slides.length}
            {totalBeats > 1 && (
              <span className="ml-2 font-mono font-normal text-muted-foreground">
                · Step {stepIdx + 1}/{totalBeats}
              </span>
            )}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => handleExport('pptx')}
              title="Download as PowerPoint (.pptx)"
              className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-card font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50 ${
                isFullscreen ? 'px-4 py-1.5 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              <Download className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#F4BE0B]" />
              {exporting === 'pptx' ? 'Saving...' : 'PPT'}
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => handleExport('pdf')}
              title="Download as PDF (.pdf)"
              className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-card font-medium text-foreground hover:bg-secondary transition-colors disabled:opacity-50 ${
                isFullscreen ? 'px-4 py-1.5 text-sm' : 'px-3.5 py-1.5 text-xs'
              }`}
            >
              <FileDown className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#F4BE0B]" />
              {exporting === 'pdf' ? 'Saving...' : 'PDF'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-card font-medium text-foreground hover:bg-secondary transition-colors ${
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
          className={isFullscreen ? 'h-2.5' : 'h-2'}
          indicatorClassName="bg-[#F4BE0B]"
        />
      </div>

      {/* Consistent Fixed-Size PPT Card Container (matches Question 3 proportions!) */}
      <div
        className={
          isFullscreen
            ? 'flex-1 min-h-0 flex items-center justify-center px-5 sm:px-8 pb-6'
            : ''
        }
      >
        <Card
          className={`w-full flex flex-col justify-between shadow-[0_2px_16px_rgba(15,23,42,0.04)] overflow-hidden ${
            isFullscreen
              ? 'max-w-[95vw] xl:max-w-[1520px] h-[calc(100vh-116px)] min-h-[520px] max-h-[820px] px-10 py-9 sm:px-14 sm:py-11'
              : 'min-h-[520px] max-h-[680px] p-7 sm:p-9 lg:p-10'
          }`}
        >
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col justify-center gap-6">
            {/* Eyebrow + Title */}
            <div>
              {slide.badge && (
                <p
                  className={`font-bold uppercase tracking-[0.1em] text-[#B8860B] dark:text-[#F4BE0B] ${
                    isFullscreen ? 'text-[13px]' : 'text-[11.5px]'
                  }`}
                >
                  {slide.badge}
                </p>
              )}
              <h2
                className={`mt-1.5 font-display font-extrabold tracking-tight text-foreground leading-[1.15] ${
                  isFullscreen
                    ? density === 'sparse'
                      ? 'text-[38px] sm:text-[48px] lg:text-[52px]'
                      : density === 'medium'
                        ? 'text-[32px] sm:text-[40px] lg:text-[44px]'
                        : 'text-[26px] sm:text-[32px] lg:text-[36px]'
                    : density === 'sparse'
                      ? 'text-[28px] sm:text-[34px]'
                      : 'text-[22px] sm:text-[26px]'
                }`}
              >
                {slide.title}
              </h2>
              {slide.summary && (
                <p
                  className={`mt-2.5 text-muted-foreground leading-relaxed max-w-[80ch] ${
                    isFullscreen
                      ? density === 'sparse'
                        ? 'text-[21px] sm:text-[24px]'
                        : density === 'medium'
                          ? 'text-[18px] sm:text-[20px]'
                          : 'text-[16px] sm:text-[17.5px]'
                      : density === 'sparse'
                        ? 'text-[16.5px] sm:text-[18px]'
                        : 'text-[14.5px] sm:text-[15.5px]'
                  }`}
                >
                  {slide.summary}
                </p>
              )}
            </div>

            {/* Custom Interactive Visualization / Diagram */}
            {diagram && <div className="py-1">{diagram}</div>}

            {/* Progressive Flow Pills (styled larger & richer on sparse slides) */}
            {!diagram && slide.flow && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  {slide.flow.steps.map((step, i) => {
                    const active = i === stepIdx;
                    const shown = i <= stepIdx;
                    return (
                      <React.Fragment key={step.label}>
                        <button
                          type="button"
                          onClick={() => setStepIdx(i)}
                          className={`rounded-full font-semibold transition-all ${
                            isFullscreen
                              ? density === 'sparse'
                                ? 'px-7 py-3.5 text-[19px]'
                                : 'px-5 py-2.5 text-[16px]'
                              : 'px-4 py-2 text-[14.5px]'
                          } ${
                            active
                              ? 'bg-[#F4BE0B] text-[#111315] shadow-sm'
                              : shown
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-muted-foreground/60 hover:text-foreground'
                          }`}
                        >
                          {step.label}
                        </button>
                        {i < slide.flow!.steps.length - 1 && (
                          <ArrowRight
                            className={`shrink-0 ${isFullscreen ? 'h-5 w-5' : 'h-4 w-4'} ${
                              shown ? 'text-[#C68E00]' : 'text-muted-foreground/30'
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
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className={`rounded-xl border border-border bg-secondary/35 border-l-4 border-l-[#F4BE0B] leading-relaxed text-foreground/90 ${
                        isFullscreen
                          ? 'px-6 py-5 text-[21px] sm:text-[23px]'
                          : 'px-5 py-4 text-[16px] sm:text-[17px]'
                      }`}
                    >
                      <strong className="mr-1.5">{slide.flow.steps[stepIdx].label}:</strong>
                      <span className="text-muted-foreground">{slide.flow.steps[stepIdx].detail}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Progressive Key Bullet Cards (matches exact Question 3 MCQ option card rhythm!) */}
            {!diagram && slide.keyPoints && slide.keyPoints.length > 0 && (
              <ul className={density === 'sparse' ? 'space-y-3.5' : 'space-y-2.5'}>
                {slide.keyPoints.slice(0, stepIdx + 1).map((pt, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-center gap-4 rounded-xl border border-border bg-card leading-snug text-foreground/95 shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${
                      isFullscreen
                        ? density === 'sparse'
                          ? 'px-6 py-4.5 text-[21px] sm:text-[23px]'
                          : density === 'medium'
                            ? 'px-5 py-3.5 text-[18.5px] sm:text-[20px]'
                            : 'px-4 py-2.5 text-[16.5px] sm:text-[17.5px]'
                        : density === 'sparse'
                          ? 'px-5 py-3.5 text-[16.5px] sm:text-[17.5px]'
                          : 'px-4 py-2.5 text-[14.5px] sm:text-[15.5px]'
                    }`}
                  >
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-lg bg-[#FFF6D6] dark:bg-[#F4BE0B]/20 font-mono font-bold text-[#9A6E00] dark:text-[#F4BE0B] ${
                        isFullscreen
                          ? density === 'sparse'
                            ? 'h-10 w-10 text-sm'
                            : 'h-8 w-8 text-xs'
                          : 'h-8 w-8 text-xs'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{pt}</span>
                  </motion.li>
                ))}
              </ul>
            )}

            {/* Progressive Split Comparison Panels (sized to fill card cleanly!) */}
            {!diagram && slide.splitCards && slide.splitCards.length > 0 && (
              <div
                className={`grid gap-5 ${
                  slide.splitCards.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                }`}
              >
                {slide.splitCards.slice(0, stepIdx + 1).map((sc) => (
                  <motion.div
                    key={sc.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border border-border bg-secondary/25 border-l-4 border-l-[#F4BE0B] space-y-2.5 ${
                      isFullscreen
                        ? density === 'sparse'
                          ? 'p-7'
                          : 'p-5'
                        : 'p-5'
                    }`}
                  >
                    <p
                      className={`font-display font-bold text-foreground ${
                        isFullscreen
                          ? density === 'sparse'
                            ? 'text-[25px] sm:text-[27px]'
                            : 'text-[21px] sm:text-[23px]'
                          : 'text-[18px] sm:text-[19px]'
                      }`}
                    >
                      {sc.title}
                    </p>
                    {sc.subtitle && (
                      <p
                        className={`font-semibold text-[#B8860B] dark:text-[#F4BE0B] ${
                          isFullscreen ? 'text-[14px]' : 'text-xs'
                        }`}
                      >
                        {sc.subtitle}
                      </p>
                    )}
                    <ul className="space-y-2 pt-1">
                      {sc.points.map((p, i) => (
                        <li
                          key={i}
                          className={`leading-relaxed text-muted-foreground ${
                            isFullscreen
                              ? density === 'sparse'
                                ? 'text-[19.5px] sm:text-[21px]'
                                : 'text-[17px] sm:text-[18.5px]'
                              : 'text-[15px]'
                          }`}
                        >
                          • {p}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Minimal Progressive Tables */}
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

            {/* Short clean formula/tip bar (on final beat of slide) */}
            {isSlideComplete && slide.callout && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`rounded-xl bg-[#FFFBEF] dark:bg-[#F4BE0B]/10 border-l-4 border-[#F4BE0B] px-5 py-3 leading-relaxed ${
                  isFullscreen ? 'text-[18px] sm:text-[19.5px]' : 'text-[14.5px]'
                }`}
              >
                <strong className="text-foreground mr-1.5">{slide.callout.title}:</strong>
                <span className="text-muted-foreground">{slide.callout.content}</span>
              </motion.p>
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
                      className={`flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-left transition-colors ${
                        isFullscreen ? 'text-[18px]' : 'text-[15px]'
                      } ${done ? 'text-muted-foreground line-through' : 'text-foreground hover:bg-secondary/40'}`}
                    >
                      <span
                        className={`flex shrink-0 items-center justify-center rounded border ${
                          isFullscreen ? 'h-6 w-6' : 'h-5 w-5'
                        } ${
                          done ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315]' : 'border-input bg-background'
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
          </div>

          {/* Locked Bottom Footer (exact same rhythm as Question 3 footer!) */}
          <div className="shrink-0 flex items-center justify-between gap-3 pt-5 mt-4 border-t border-border">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {slides.length <= 15 ? (
                slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => {
                      setSlideIdx(i);
                      setStepIdx(0);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      i === slideIdx ? 'w-7 bg-primary' : 'w-2 bg-border hover:bg-muted-foreground/50'
                    }`}
                  />
                ))
              ) : (
                <span className={`font-mono text-muted-foreground ${isFullscreen ? 'text-sm' : 'text-xs'}`}>
                  {slideIdx + 1} / {slides.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button
                variant="outline"
                size={isFullscreen ? 'lg' : 'default'}
                className={`rounded-full ${isFullscreen ? 'px-7 h-12 text-[16px]' : 'px-5'}`}
                disabled={slideIdx === 0 && stepIdx === 0}
                onClick={goPrev}
              >
                <ArrowLeft className="h-4 w-4" /> Prev
              </Button>
              {isSlideComplete && isLastSlide ? (
                <Button
                  variant="gold"
                  size={isFullscreen ? 'lg' : 'default'}
                  className={`rounded-full ${isFullscreen ? 'px-8 h-12 text-[16px]' : 'px-6'}`}
                  onClick={onStartPractice}
                >
                  Practice Questions <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant={!isSlideComplete ? 'gold' : 'default'}
                  size={isFullscreen ? 'lg' : 'default'}
                  className={`rounded-full ${isFullscreen ? 'px-8 h-12 text-[16px]' : 'px-6'}`}
                  onClick={goNext}
                >
                  {!isSlideComplete ? 'Next Step' : 'Next Slide'} <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  return isFullscreen ? createPortal(cardContent, document.body) : cardContent;
}
