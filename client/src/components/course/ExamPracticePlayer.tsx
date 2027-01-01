import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input, Progress, Textarea } from '@/components/ui/primitives';
import { DifficultyBadge, QuestionTypeBadge } from '@/components/common/Badges';
import { QUESTION_TYPE_LABELS } from '@/lib/utils';
import type { Question, QuestionType } from '@/types';

interface LocalState {
  selectedLabel?: string;
  text?: string;
  hintLevel: number;
  answerRevealed: boolean;
  checked?: boolean;
  isCorrect?: boolean;
  flagged?: boolean;
  whatIfOpenFor?: string | null;
}

function evaluateAnswer(q: Question, state: LocalState): boolean | null {
  if (q.questionType === 'MCQ') {
    if (!state.selectedLabel) return null;
    const correctOpt = q.options.find((o) => o.isCorrect);
    return correctOpt ? state.selectedLabel === correctOpt.label : state.selectedLabel === q.correctAnswer;
  }
  if (q.questionType === 'TRUE_FALSE') {
    if (!state.selectedLabel) return null;
    return state.selectedLabel.toLowerCase() === (q.correctAnswer || '').toLowerCase();
  }
  if (q.questionType === 'FILL_BLANK') {
    const given = (state.text || '').toLowerCase().trim().replace(/[.,;!?]+$/g, '');
    if (!given) return null;
    const accepted = (q.correctAnswer || '').split('|').map((s) => s.toLowerCase().trim());
    return accepted.some((acc) => acc === given);
  }
  return null;
}

export function ExamPracticePlayer({
  questions,
  chapterTitle,
}: {
  questions: Question[];
  chapterTitle: string;
}) {
  const [typeFilter, setTypeFilter] = useState<'ALL' | QuestionType>('ALL');
  const [idx, setIdx] = useState(0);
  const [states, setStates] = useState<Record<string, LocalState>>({});
  const [finished, setFinished] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [whatIfCache, setWhatIfCache] = useState<Record<string, string>>({});
  const [whatIfLoading, setWhatIfLoading] = useState(false);

  const handleOpenWhatIf = async (q: Question, wrongKey: string) => {
    const cacheKey = `${q.id}:${wrongKey}`;
    if (st.whatIfOpenFor === wrongKey) {
      patchState(q.id, { whatIfOpenFor: null });
      return;
    }
    patchState(q.id, { whatIfOpenFor: wrongKey });

    // 1. Check curated offline metadata first (instant & works 100% offline!)
    const meta = (q.explanationMetaJson ?? {}) as { whatIf?: Record<string, string> };
    const curated = meta?.whatIf?.[wrongKey] || meta?.whatIf?.[wrongKey.toUpperCase()];
    if (curated) {
      setWhatIfCache((prev) => ({ ...prev, [cacheKey]: curated }));
      return;
    }
    if (whatIfCache[cacheKey]) return;

    // 2. Fallback to backend endpoint
    setWhatIfLoading(true);
    try {
      const res = await api.post<{ whatIf: string }>(`/questions/${q.id}/what-if`, {
        selectedOption: wrongKey,
      });
      setWhatIfCache((prev) => ({ ...prev, [cacheKey]: res.whatIf }));
    } catch {
      const chosenOpt = q.options.find((o) => o.label === wrongKey);
      const correctOpt = q.options.find((o) => o.isCorrect);
      const text =
        q.questionType === 'TRUE_FALSE'
          ? `"${wrongKey}" would be correct if the statement were flipped to describe the opposite condition instead of what makes "${q.correctAnswer}" true.`
          : `"${chosenOpt?.text || wrongKey}" would be the correct answer if the question asked about that concept instead of what defines "${correctOpt?.text || q.correctAnswer}".`;
      setWhatIfCache((prev) => ({ ...prev, [cacheKey]: text }));
    } finally {
      setWhatIfLoading(false);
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
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const availableTypes = useMemo(() => {
    const set = new Set<QuestionType>();
    questions.forEach((q) => set.add(q.questionType));
    return [...set];
  }, [questions]);

  const deck = useMemo(
    () => (typeFilter === 'ALL' ? questions : questions.filter((q) => q.questionType === typeFilter)),
    [questions, typeFilter]
  );

  useEffect(() => {
    setIdx(0);
    setFinished(false);
  }, [typeFilter, questions]);

  const current = deck[idx];
  const st: LocalState = (current && states[current.id]) || { hintLevel: 0, answerRevealed: false };

  const patchState = (qId: string, patch: Partial<LocalState>) => {
    setStates((prev) => {
      const existing = prev[qId] || { hintLevel: 0, answerRevealed: false };
      return { ...prev, [qId]: { ...existing, ...patch } };
    });
  };

  useEffect(() => {
    if (!current || finished) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(deck.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
      else if (e.key.toLowerCase() === 'h') {
        patchState(current.id, { hintLevel: Math.min(3, (states[current.id]?.hintLevel || 0) + 1) });
      } else if (current.questionType === 'MCQ' && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = current.options[Number(e.key) - 1];
        if (opt) {
          patchState(current.id, {
            selectedLabel: opt.label,
            checked: true,
            isCorrect: Boolean(opt.isCorrect),
          });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, deck.length, states, finished]);

  if (deck.length === 0) {
    return (
      <Card className="mx-auto max-w-3xl p-12 text-center space-y-2">
        <p className="text-sm font-semibold">No practice questions in this chapter yet.</p>
        <p className="text-xs text-muted-foreground">Open the Notes tab or pick another chapter.</p>
      </Card>
    );
  }

  const answeredCount = deck.filter((q) => {
    const s = states[q.id];
    return Boolean(s?.selectedLabel || (s?.text && s.text.trim().length > 0) || s?.answerRevealed);
  }).length;
  const correctCount = deck.filter((q) => states[q.id]?.isCorrect === true).length;
  const wrongCount = deck.filter((q) => states[q.id]?.isCorrect === false).length;
  const progressPct = Math.round(((idx + 1) / deck.length) * 100);

  if (finished) {
    const scored = correctCount + wrongCount;
    const acc = scored > 0 ? Math.round((correctCount / scored) * 100) : 0;
    return (
      <Card className="mx-auto max-w-lg p-10 text-center space-y-6">
        <Trophy className="h-8 w-8 mx-auto text-[#6624D4]" />
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-extrabold">{acc}% Accuracy</h2>
          <p className="text-xs text-muted-foreground">{chapterTitle}</p>
        </div>
        <div className="flex justify-center gap-8 text-sm">
          <div>
            <p className="font-display text-2xl font-bold text-emerald-600">{correctCount}</p>
            <p className="text-[11px] text-muted-foreground">Correct</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-rose-600">{wrongCount}</p>
            <p className="text-[11px] text-muted-foreground">Incorrect</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold">{deck.length - answeredCount}</p>
            <p className="text-[11px] text-muted-foreground">Skipped</p>
          </div>
        </div>
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" className="rounded-full px-5" onClick={() => setFinished(false)}>
            Review
          </Button>
          <Button
            variant="gold"
            size="sm"
            className="rounded-full px-5"
            onClick={() => {
              setStates({});
              setIdx(0);
              setFinished(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restart
          </Button>
        </div>
      </Card>
    );
  }

  const totalHints = current.hints?.length || 0;
  const shownHints = (current.hints || []).filter((h) => h.level <= st.hintLevel);
  const displayAnswer =
    current.questionType === 'MCQ'
      ? (() => {
          const opt = current.options.find((o) => o.isCorrect);
          return opt ? `${opt.label}. ${opt.text}` : current.correctAnswer;
        })()
      : (current.correctAnswer || '').split('|').join(' / ');
  const calc = current.explanationMetaJson?.calculation;

  const content = (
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
          <div className="flex items-center gap-3">
            <span className="font-semibold text-foreground">
              Question {idx + 1} of {deck.length}
            </span>
            {availableTypes.length > 1 && (
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'ALL' | QuestionType)}
                className={`bg-transparent font-medium text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer ${
                  isFullscreen ? 'text-sm' : 'text-xs'
                }`}
              >
                <option value="ALL">All types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {QUESTION_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-muted-foreground hidden sm:inline">
              {answeredCount} answered · {correctCount} correct
            </span>
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit full screen (Esc)' : 'Full screen'}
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
          indicatorClassName="bg-[#6624D4]"
        />
      </div>

      {/* Consistent Fixed-Size Card Container matching Notes pixel-for-pixel */}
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
              : 'min-h-[520px] p-7 sm:p-9 lg:p-10'
          }`}
        >
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col justify-center gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`font-mono font-bold uppercase tracking-wider text-[#6624D4] dark:text-[#C4B5FD] ${
                  isFullscreen ? 'text-sm' : 'text-xs'
                }`}
              >
                Q{String(idx + 1).padStart(2, '0')}
              </span>
              <QuestionTypeBadge type={current.questionType} />
              <DifficultyBadge difficulty={current.difficulty} />
              <Badge variant="secondary" className="rounded-full px-3 font-mono">
                {current.marks} {current.marks === 1 ? 'mark' : 'marks'}
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => patchState(current.id, { flagged: !st.flagged })}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                st.flagged
                  ? 'border-[#6624D4] bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD]'
                  : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              <Flag className="h-3.5 w-3.5" /> {st.flagged ? 'Flagged' : 'Flag'}
            </button>
          </div>

          <p
            className={`font-bold text-foreground ${
              isFullscreen
                ? 'text-[30px] sm:text-[36px] lg:text-[42px] leading-[1.28]'
                : 'text-[21px] sm:text-[25px] leading-[1.4]'
            }`}
          >
            {current.questionText}
          </p>

          {current.questionType === 'MCQ' && (
            <div className={isFullscreen ? 'space-y-4' : 'space-y-3'}>
              {current.options.map((opt) => {
                const selected = st.selectedLabel === opt.label;
                const reveal = st.checked || st.answerRevealed;
                const style = reveal
                  ? opt.isCorrect
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : selected
                      ? 'border-rose-500 bg-rose-500/10'
                      : 'border-border bg-card opacity-70'
                  : selected
                    ? 'border-primary bg-secondary/70'
                    : 'border-border bg-card hover:border-foreground/30 hover:bg-secondary/35';

                return (
                  <button
                    key={opt.id || opt.label}
                    type="button"
                    onClick={() =>
                      patchState(current.id, {
                        selectedLabel: opt.label,
                        checked: true,
                        isCorrect: Boolean(opt.isCorrect),
                      })
                    }
                    className={`flex w-full items-center justify-between gap-4 rounded-xl border text-left transition-all ${
                      isFullscreen ? 'px-7 py-5 sm:py-6' : 'px-5 py-4'
                    } ${style}`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-lg font-mono font-bold ${
                          isFullscreen ? 'h-11 w-11 text-base' : 'h-8 w-8 text-sm'
                        } ${
                          reveal && opt.isCorrect
                            ? 'bg-emerald-600 text-white'
                            : reveal && selected && !opt.isCorrect
                              ? 'bg-rose-600 text-white'
                              : selected
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-foreground'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span
                        className={`leading-relaxed ${
                          isFullscreen ? 'text-[20px] sm:text-[22px]' : 'text-[16px] sm:text-[17px]'
                        }`}
                      >
                        {opt.text}
                      </span>
                    </div>
                    {reveal && opt.isCorrect && <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />}
                    {reveal && !opt.isCorrect && (
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleOpenWhatIf(current, opt.label);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              e.preventDefault();
                              void handleOpenWhatIf(current, opt.label);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all ${
                            st.whatIfOpenFor === opt.label
                              ? 'border-[#6624D4] bg-[#6624D4] text-white'
                              : 'border-[#6624D4]/30 bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD] hover:bg-[#6624D4] hover:text-white'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" /> What if?
                        </span>
                        {selected && <XCircle className="h-6 w-6 text-rose-600 shrink-0" />}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {current.questionType === 'TRUE_FALSE' && (
            <div className="grid grid-cols-2 gap-5">
              {['True', 'False'].map((val) => {
                const selected = st.selectedLabel === val;
                const isRight = (current.correctAnswer || '').toLowerCase() === val.toLowerCase();
                const show = st.checked || st.answerRevealed;
                const style = show
                  ? isRight
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : selected
                      ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-border bg-card opacity-65'
                  : selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:border-foreground/30';
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      patchState(current.id, {
                        selectedLabel: val,
                        checked: true,
                        isCorrect: isRight,
                      })
                    }
                    className={`rounded-xl border font-bold transition-all ${
                      isFullscreen ? 'py-8 text-[26px]' : 'py-5 text-[18px]'
                    } ${style}`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          )}

          {current.questionType === 'FILL_BLANK' && (
            <div className="flex gap-3">
              <Input
                value={st.text || ''}
                onChange={(e) => patchState(current.id, { text: e.target.value, checked: false, isCorrect: undefined })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const ok = evaluateAnswer(current, { ...st, text: (e.target as HTMLInputElement).value });
                    patchState(current.id, { checked: true, isCorrect: ok ?? undefined, answerRevealed: true });
                  }
                }}
                placeholder="Type your answer..."
                className={isFullscreen ? 'h-16 text-[22px] px-6' : 'h-12 text-[16px] px-4'}
              />
              <Button
                variant="outline"
                className={`rounded-xl shrink-0 ${isFullscreen ? 'h-16 px-9 text-[18px]' : 'h-12 px-6 text-[15px]'}`}
                onClick={() => {
                  const ok = evaluateAnswer(current, st);
                  patchState(current.id, { checked: true, isCorrect: ok ?? undefined, answerRevealed: true });
                }}
              >
                Check
              </Button>
            </div>
          )}

          {current.questionType === 'MATCHING' && Array.isArray(current.matchingPairsJson) && (
            <div className="overflow-x-auto rounded-2xl border border-[#6624D4]/15 bg-card">
              <table className={`w-full border-collapse ${isFullscreen ? 'text-[18px]' : 'text-[14px]'}`}>
                <thead>
                  <tr className="bg-[#6624D4] text-white text-left">
                    <th className="py-2.5 px-4 font-bold uppercase text-[11px] tracking-wider">Column A (Term)</th>
                    <th className="py-2.5 px-4 font-bold uppercase text-[11px] tracking-wider">Column B (Function / Match)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(current.matchingPairsJson as Array<{ left: string; right: string }>).map((pair, pi) => (
                    <tr key={pi} className={pi % 2 === 1 ? 'bg-[#F4F0FD]/60 dark:bg-[#6624D4]/10' : ''}>
                      <td className="py-2.5 px-4 font-semibold text-foreground">{pair.left}</td>
                      <td className="py-2.5 px-4 text-muted-foreground">
                        {st.answerRevealed ? pair.right : 'Click Answer to reveal match'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {current.questionType === 'SHORT_ANSWER' && (
            <Textarea
              value={st.text || ''}
              onChange={(e) => patchState(current.id, { text: e.target.value })}
              placeholder="Write your answer, then click Answer to check..."
              className={isFullscreen ? 'min-h-[220px] text-[20px] p-6' : 'min-h-[140px] text-[16px] p-4'}
            />
          )}
          </div>

          <div className="shrink-0 space-y-4 mt-4">
          {/* Action Bar: Hint | Answer — Prev | Next */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-border">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size={isFullscreen ? 'lg' : 'default'}
                className={`rounded-full ${isFullscreen ? 'h-12 px-7 text-[16px]' : 'px-5'}`}
                disabled={totalHints === 0}
                onClick={() =>
                  patchState(current.id, {
                    hintLevel: totalHints === 0 ? 0 : st.hintLevel >= totalHints ? 0 : st.hintLevel + 1,
                  })
                }
              >
                <Lightbulb className="h-4 w-4 text-[#6624D4] dark:text-[#C4B5FD]" />
                {st.hintLevel === 0 ? 'Hint' : st.hintLevel < totalHints ? `Hint ${st.hintLevel}/${totalHints}` : 'Hide Hint'}
              </Button>

              <Button
                variant={st.answerRevealed ? 'default' : 'gold'}
                size={isFullscreen ? 'lg' : 'default'}
                className={`rounded-full ${isFullscreen ? 'h-12 px-7 text-[16px]' : 'px-5'}`}
                onClick={() => {
                  const next = !st.answerRevealed;
                  const evalRes = evaluateAnswer(current, st);
                  patchState(current.id, {
                    answerRevealed: next,
                    ...(next && evalRes !== null ? { checked: true, isCorrect: evalRes } : {}),
                  });
                }}
              >
                {st.answerRevealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {st.answerRevealed ? 'Hide' : 'Answer'}
              </Button>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size={isFullscreen ? 'lg' : 'default'}
                className={`rounded-full ${isFullscreen ? 'h-12 px-7 text-[16px]' : 'px-5'}`}
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="h-4 w-4" /> Prev
              </Button>
              {idx >= deck.length - 1 ? (
                <Button
                  variant="gold"
                  size={isFullscreen ? 'lg' : 'default'}
                  className={`rounded-full ${isFullscreen ? 'h-12 px-8 text-[16px]' : 'px-5'}`}
                  onClick={() => setFinished(true)}
                >
                  Finish
                </Button>
              ) : (
                <Button
                  size={isFullscreen ? 'lg' : 'default'}
                  className={`rounded-full ${isFullscreen ? 'h-12 px-8 text-[16px]' : 'px-5'}`}
                  onClick={() => setIdx((i) => Math.min(deck.length - 1, i + 1))}
                >
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {shownHints.length > 0 && (
            <div
              className={`space-y-2 border-l-4 border-[#6624D4] pl-5 py-1.5 text-muted-foreground ${
                isFullscreen ? 'text-[19px] sm:text-[21px]' : 'text-[15px]'
              }`}
            >
              {shownHints.map((h) => (
                <p key={h.level}>
                  <strong className="text-[#6624D4] dark:text-[#C4B5FD]">Hint {h.level}:</strong> {h.content}
                </p>
              ))}
            </div>
          )}

          {(st.answerRevealed || (st.checked && current.questionType !== 'SHORT_ANSWER')) && (
            <div
              className={`space-y-2.5 border-l-4 border-emerald-500 pl-5 py-1.5 ${
                isFullscreen ? 'text-[19px] sm:text-[21px]' : 'text-[15.5px]'
              }`}
            >
              <p className="font-semibold text-foreground whitespace-pre-wrap leading-relaxed">
                <span className="text-emerald-700 dark:text-emerald-400 mr-1.5">Answer:</span>
                {displayAnswer}
              </p>
              {current.explanation && (
                <p className="text-muted-foreground leading-relaxed">
                  {current.explanation}
                </p>
              )}
              {calc && (
                <p className={`font-mono text-muted-foreground pt-1 ${isFullscreen ? 'text-[17px]' : 'text-sm'}`}>
                  {calc.substitution} = <strong className="text-foreground">{calc.finalAnswer}</strong>
                </p>
              )}

              {/* Dedicated What if? button for wrong answer (works for MCQ & True/False!) */}
              {st.isCorrect === false &&
                st.selectedLabel &&
                (current.questionType === 'MCQ' || current.questionType === 'TRUE_FALSE') && (
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => void handleOpenWhatIf(current, st.selectedLabel!)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#6624D4]/30 bg-[#F1ECFE] dark:bg-[#6624D4]/20 px-3.5 py-1.5 text-xs font-bold text-[#5B21B6] dark:text-[#C4B5FD] hover:bg-[#6624D4] hover:text-white transition-colors"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      {st.whatIfOpenFor === st.selectedLabel
                        ? 'Hide What if?'
                        : `What if "${st.selectedLabel}" were correct?`}
                    </button>
                  </div>
                )}

              {/* Expanded What if? Explanation Card */}
              {st.whatIfOpenFor && (
                <div className="mt-2 rounded-2xl border border-[#6624D4]/30 bg-[#F4F0FD] dark:bg-[#6624D4]/15 px-4 py-3 text-sm space-y-1">
                  <p className="flex items-center gap-1.5 font-bold text-[#5B21B6] dark:text-[#C4B5FD]">
                    <Sparkles className="h-4 w-4" />
                    What if &ldquo;{st.whatIfOpenFor}&rdquo; were the right answer?
                  </p>
                  <p className="text-foreground/90 leading-relaxed">
                    {whatIfLoading && !whatIfCache[`${current.id}:${st.whatIfOpenFor}`]
                      ? 'Generating counterfactual scenario...'
                      : whatIfCache[`${current.id}:${st.whatIfOpenFor}`]}
                  </p>
                </div>
              )}
            </div>
          )}
          </div>
        </Card>
      </div>
    </div>
  );

  return isFullscreen ? createPortal(content, document.body) : content;
}
