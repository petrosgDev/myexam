import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Lightbulb,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Progress,
  SelectNative,
  Textarea,
} from '@/components/ui/primitives';
import {
  DifficultyBadge,
  ErrorBanner,
  LoadingScreen,
  ModeBadge,
  QuestionTypeBadge,
} from '@/components/common/Badges';
import { ExplanationPanel } from '@/components/common/ExplanationPanel';
import { formatDuration } from '@/lib/utils';
import type { ExamMode, ExplanationMeta, WorkspaceQuestion } from '@/types';

interface WorkspacePayload {
  attempt: {
    id: string;
    examId: string;
    mode: ExamMode;
    status: string;
    startedAt: string;
    expiresAt: string;
    currentQuestionIndex: number;
    remainingSeconds: number;
  };
  exam: {
    id: string;
    title: string;
    mode: ExamMode;
    durationMinutes: number;
    totalMarks: number;
    negativeMarkingEnabled: boolean;
    negativeMarkPenalty: number;
    passingScorePercent: number;
    course?: { id: string; title: string; color: string } | null;
  };
  questions: WorkspaceQuestion[];
}

export function ExamWorkspacePage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [questions, setQuestions] = useState<WorkspaceQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const autoSubmitTriggeredRef = useRef(false);
  const textDebounceRef = useRef<number | null>(null);

  const loadWorkspace = useCallback(async () => {
    if (!attemptId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<WorkspacePayload>(`/attempts/${attemptId}`);
      if (data.attempt.status === 'SUBMITTED' || data.attempt.status === 'AUTO_SUBMITTED') {
        navigate(`/results/${attemptId}`, { replace: true });
        return;
      }
      setWorkspace(data);
      setQuestions(data.questions);
      setCurrentIndex(
        Math.min(Math.max(0, data.attempt.currentQuestionIndex || 0), Math.max(0, data.questions.length - 1))
      );
      setRemainingSec(data.attempt.remainingSeconds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load examination workspace.');
    } finally {
      setLoading(false);
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (!attemptId || submitting) return;
      setSubmitting(true);
      try {
        await api.post(`/attempts/${attemptId}/submit`, { autoSubmit: auto });
        toast.success(auto ? 'Time expired — examination auto-submitted' : 'Examination submitted and graded');
        navigate(`/results/${attemptId}`, { replace: true });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Submission failed');
        setSubmitting(false);
      }
    },
    [attemptId, navigate, submitting]
  );

  // Countdown timer + auto-submit on zero
  useEffect(() => {
    if (!workspace || workspace.attempt.status !== 'IN_PROGRESS') return;
    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!autoSubmitTriggeredRef.current) {
            autoSubmitTriggeredRef.current = true;
            void handleSubmit(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [workspace, handleSubmit]);

  const currentQ = questions[currentIndex];

  const isQuestionAnswered = (q: WorkspaceQuestion) => {
    const a = q.answer;
    if (!a) return false;
    if (a.selectedOptionId) return true;
    if (a.answerText && a.answerText.trim().length > 0) return true;
    if (
      a.matchingResponseJson &&
      Object.values(a.matchingResponseJson).some((v) => String(v || '').trim().length > 0)
    ) {
      return true;
    }
    return false;
  };

  const persistAnswer = useCallback(
    async (
      qId: string,
      patch: {
        selectedOptionId?: string | null;
        answerText?: string | null;
        matchingResponseJson?: Record<string, string> | null;
        isMarkedForReview?: boolean;
        clearAnswer?: boolean;
      },
      nextIndex?: number
    ) => {
      if (!attemptId) return;
      setSaveState('saving');
      try {
        await api.put(`/attempts/${attemptId}/answer`, {
          questionId: qId,
          ...patch,
          currentQuestionIndex: nextIndex ?? currentIndex,
        });
        setSaveState('saved');
      } catch (err) {
        setSaveState('idle');
        toast.error(err instanceof Error ? err.message : 'Auto-save failed');
      }
    },
    [attemptId, currentIndex]
  );

  const updateLocalAnswer = (qId: string, patch: Partial<NonNullable<WorkspaceQuestion['answer']>>) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.questionId !== qId) return q;
        return {
          ...q,
          answer: {
            selectedOptionId: q.answer?.selectedOptionId ?? null,
            answerText: q.answer?.answerText ?? '',
            matchingResponseJson: q.answer?.matchingResponseJson ?? null,
            isMarkedForReview: q.answer?.isMarkedForReview ?? false,
            isCheckedInLearning: q.answer?.isCheckedInLearning ?? false,
            ...patch,
          },
        };
      })
    );
  };

  const goToQuestion = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= questions.length) return;
      setCurrentIndex(idx);
      if (currentQ && attemptId) {
        void api.put(`/attempts/${attemptId}/answer`, {
          questionId: currentQ.questionId,
          currentQuestionIndex: idx,
        });
      }
    },
    [questions.length, currentQ, attemptId]
  );

  // Keyboard navigation (disabled when typing inside text inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'n') {
        goToQuestion(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'p') {
        goToQuestion(currentIndex - 1);
      } else if (e.key === 'm' && currentQ) {
        const nextFlag = !currentQ.answer?.isMarkedForReview;
        updateLocalAnswer(currentQ.questionId, { isMarkedForReview: nextFlag });
        void persistAnswer(currentQ.questionId, { isMarkedForReview: nextFlag });
      } else if (currentQ?.questionType === 'MCQ' && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = currentQ.options[Number(e.key) - 1];
        if (opt) {
          updateLocalAnswer(currentQ.questionId, { selectedOptionId: opt.id });
          void persistAnswer(currentQ.questionId, { selectedOptionId: opt.id });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, currentQ, goToQuestion, persistAnswer]);

  const handleTextChange = (value: string) => {
    if (!currentQ) return;
    updateLocalAnswer(currentQ.questionId, { answerText: value });
    if (textDebounceRef.current) window.clearTimeout(textDebounceRef.current);
    textDebounceRef.current = window.setTimeout(() => {
      void persistAnswer(currentQ.questionId, { answerText: value });
    }, 450);
  };

  const handleRequestHint = async (nextLevel: number) => {
    if (!attemptId || !currentQ) return;
    setHintLoading(true);
    try {
      const res = await api.post<{
        hintsUsedLevel: number;
        hints: Array<{ level: number; content: string; isAiGenerated?: boolean }>;
      }>(`/attempts/${attemptId}/hint`, {
        questionId: currentQ.questionId,
        level: nextLevel,
      });
      setQuestions((prev) =>
        prev.map((q) =>
          q.questionId === currentQ.questionId
            ? { ...q, hintsUsedLevel: res.hintsUsedLevel, unlockedHints: res.hints }
            : q
        )
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Hint unavailable');
    } finally {
      setHintLoading(false);
    }
  };

  const handleCheckAnswer = async () => {
    if (!attemptId || !currentQ) return;
    setChecking(true);
    try {
      // Flush text immediately before checking
      await persistAnswer(currentQ.questionId, {
        selectedOptionId: currentQ.answer?.selectedOptionId ?? null,
        answerText: currentQ.answer?.answerText ?? null,
        matchingResponseJson: currentQ.answer?.matchingResponseJson ?? null,
      });
      const res = await api.post<{
        graded: { isCorrect: boolean | null; scoreAwarded: number; feedback: string; aiGraded: boolean };
        correctAnswer?: string | null;
        explanation?: string | null;
        explanationMeta?: ExplanationMeta | null;
        sourceExcerpt?: string | null;
        options?: WorkspaceQuestion['options'];
      }>(`/attempts/${attemptId}/check`, { questionId: currentQ.questionId });

      setQuestions((prev) =>
        prev.map((q) =>
          q.questionId === currentQ.questionId
            ? {
                ...q,
                correctAnswer: res.correctAnswer,
                explanation: res.explanation,
                explanationMeta: res.explanationMeta,
                sourceExcerpt: res.sourceExcerpt,
                options: res.options ?? q.options,
                answer: {
                  ...q.answer!,
                  isCheckedInLearning: true,
                  isCorrect: res.graded.isCorrect,
                  scoreAwarded: res.graded.scoreAwarded,
                  gradingFeedback: res.graded.feedback,
                  aiGraded: res.graded.aiGraded,
                },
              }
            : q
        )
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not check answer');
    } finally {
      setChecking(false);
    }
  };

  const toggleDifficult = async () => {
    if (!currentQ) return;
    try {
      const res = await api.post<{ isSavedDifficult: boolean }>(
        `/questions/${currentQ.questionId}/toggle-difficult`
      );
      setQuestions((prev) =>
        prev.map((q) =>
          q.questionId === currentQ.questionId ? { ...q, isSavedDifficult: res.isSavedDifficult } : q
        )
      );
      toast.success(res.isSavedDifficult ? 'Saved to difficult questions' : 'Removed from difficult list');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update bookmark');
    }
  };

  if (loading) return <LoadingScreen label="Loading distraction-free examination workspace..." />;
  if (error || !workspace || !currentQ) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <ErrorBanner message={error || 'Workspace unavailable'} onRetry={loadWorkspace} />
      </div>
    );
  }

  const answeredCount = questions.filter(isQuestionAnswered).length;
  const markedCount = questions.filter((q) => q.answer?.isMarkedForReview).length;
  const unansweredCount = questions.length - answeredCount;
  const progressPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;
  const isTimerUrgent = remainingSec <= 120;
  const isSimulation = workspace.attempt.mode === 'EXAM_SIMULATION';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Minimal Distraction-Free Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 sm:px-6 backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" onClick={() => navigate('/exams')}>
            <ArrowLeft className="h-4 w-4" /> Exit
          </Button>
          <div className="h-5 w-px bg-border hidden sm:block" />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold">{workspace.exam.title}</p>
            <div className="hidden sm:flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>{workspace.exam.course?.title || 'Mixed Course'}</span>
              <span>·</span>
              <span>{saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'All changes saved' : 'Auto-save active'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <ModeBadge mode={workspace.attempt.mode} />
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums lg:hidden ${
              isTimerUrgent
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-600'
                : 'border-border bg-secondary'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(remainingSec)}
          </div>
          <Button variant="gold" size="sm" className="rounded-full px-4" onClick={() => setSubmitConfirmOpen(true)}>
            <Send className="h-3.5 w-3.5" /> Submit
          </Button>
        </div>
      </header>

      {/* 3-Column Exam Environment */}
      <div className="flex-1 grid lg:grid-cols-[240px_1fr_300px] min-h-0">
        {/* LEFT SIDEBAR: Question Palette */}
        <aside className="hidden lg:flex flex-col border-r border-border bg-card/60 p-4 overflow-y-auto">
          <p className="text-xs font-semibold mb-3">Question Navigator</p>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((q, idx) => {
              const answered = isQuestionAnswered(q);
              const marked = Boolean(q.answer?.isMarkedForReview);
              const active = idx === currentIndex;
              return (
                <button
                  key={q.questionId}
                  onClick={() => goToQuestion(idx)}
                    className={`relative h-9 rounded-xl border font-mono text-xs font-semibold transition-all ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : answered
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-border bg-card text-muted-foreground hover:bg-secondary'
                    }`}
                >
                  {idx + 1}
                  {marked && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-card" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-emerald-500/40 bg-emerald-500/15" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-border bg-card" />
              <span>Unanswered ({unansweredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span>Marked for review ({markedCount})</span>
            </div>
          </div>

          <div className="mt-auto pt-4 border-t border-border text-[10px] text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Keyboard Shortcuts</p>
            <p><kbd className="font-mono bg-secondary px-1 rounded">←</kbd> / <kbd className="font-mono bg-secondary px-1 rounded">→</kbd> Navigate</p>
            <p><kbd className="font-mono bg-secondary px-1 rounded">1–4</kbd> Select MCQ option</p>
            <p><kbd className="font-mono bg-secondary px-1 rounded">M</kbd> Mark for review</p>
          </div>
        </aside>

        {/* CENTER MAIN AREA */}
        <main className="p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-5">
            {/* Mobile question pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {questions.map((q, idx) => (
                <button
                  key={q.questionId}
                  onClick={() => goToQuestion(idx)}
                  className={`h-8 w-8 shrink-0 rounded-md border font-mono text-xs ${
                    idx === currentIndex
                      ? 'border-primary bg-primary text-primary-foreground'
                      : isQuestionAnswered(q)
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700'
                        : 'border-border bg-card'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <Card className="p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <QuestionTypeBadge type={currentQ.questionType} />
                  <DifficultyBadge difficulty={currentQ.difficulty} />
                  <Badge variant="secondary" className="font-mono">
                    {currentQ.marks} {currentQ.marks === 1 ? 'mark' : 'marks'}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={toggleDifficult}
                  title="Bookmark as difficult"
                  className={currentQ.isSavedDifficult ? 'text-amber-500' : 'text-muted-foreground'}
                >
                  <Bookmark className="h-4 w-4" fill={currentQ.isSavedDifficult ? 'currentColor' : 'none'} />
                </Button>
              </div>

              <div className="text-base sm:text-[17px] font-medium leading-relaxed text-foreground">
                {currentQ.questionText}
              </div>

              {/* Dynamic Answer Input */}
              {currentQ.questionType === 'MCQ' && (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt) => {
                    const selected = currentQ.answer?.selectedOptionId === opt.id;
                    const checked = Boolean(currentQ.answer?.isCheckedInLearning);
                    const stateStyle = checked
                      ? opt.isCorrect
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : selected
                          ? 'border-rose-500 bg-rose-500/10'
                          : 'border-border bg-card opacity-75'
                      : selected
                        ? 'border-primary bg-accent/50 shadow-subtle'
                        : 'border-border bg-card hover:bg-secondary/50';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          updateLocalAnswer(currentQ.questionId, { selectedOptionId: opt.id });
                          void persistAnswer(currentQ.questionId, { selectedOptionId: opt.id });
                        }}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${stateStyle}`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                            selected
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-secondary text-foreground'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="text-sm leading-relaxed pt-0.5">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.questionType === 'TRUE_FALSE' && (
                <div className="grid grid-cols-2 gap-3">
                  {['True', 'False'].map((val) => {
                    const selected = currentQ.answer?.answerText === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          updateLocalAnswer(currentQ.questionId, { answerText: val });
                          void persistAnswer(currentQ.questionId, { answerText: val });
                        }}
                        className={`rounded-xl border p-4 text-sm font-semibold transition-all ${
                          selected
                            ? 'border-primary bg-accent/50 text-primary shadow-subtle'
                            : 'border-border bg-card hover:bg-secondary/50'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.questionType === 'FILL_BLANK' && (
                <div className="space-y-1.5">
                  <Input
                    value={currentQ.answer?.answerText || ''}
                    onChange={(e) => handleTextChange(e.target.value)}
                    placeholder="Type the missing word or phrase..."
                    className="h-11 text-sm"
                  />
                </div>
              )}

              {currentQ.questionType === 'NUMERICAL' && (
                <div className="flex items-center gap-2 max-w-xs">
                  <Input
                    type="text"
                    value={currentQ.answer?.answerText || ''}
                    onChange={(e) => handleTextChange(e.target.value)}
                    placeholder="Enter calculated value"
                    className="h-11 font-mono text-base"
                  />
                  {currentQ.unit && (
                    <span className="rounded-lg border border-border bg-secondary px-3 py-2.5 font-mono text-xs text-muted-foreground">
                      {currentQ.unit}
                    </span>
                  )}
                </div>
              )}

              {currentQ.questionType === 'SHORT_ANSWER' && (
                <Textarea
                  value={currentQ.answer?.answerText || ''}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Write a clear, concise answer..."
                  className="min-h-[120px]"
                />
              )}

              {currentQ.questionType === 'ESSAY' && (
                <Textarea
                  value={currentQ.answer?.answerText || ''}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Compose a structured response addressing definitions, mechanisms, and trade-offs..."
                  className="min-h-[200px]"
                />
              )}

              {currentQ.questionType === 'MATCHING' && (
                <div className="space-y-2.5">
                  {currentQ.matchingPrompts.map((prompt) => {
                    const currentMap = currentQ.answer?.matchingResponseJson || {};
                    return (
                      <div
                        key={prompt}
                        className="grid gap-2 sm:grid-cols-[1fr_1.2fr] items-center rounded-lg border border-border bg-secondary/25 p-3"
                      >
                        <span className="text-sm font-medium">{prompt}</span>
                        <SelectNative
                          value={currentMap[prompt] || ''}
                          onChange={(e) => {
                            const updated = { ...currentMap, [prompt]: e.target.value };
                            updateLocalAnswer(currentQ.questionId, { matchingResponseJson: updated });
                            void persistAnswer(currentQ.questionId, { matchingResponseJson: updated });
                          }}
                        >
                          <option value="">Select matching answer...</option>
                          {currentQ.matchingChoices.map((choice) => (
                            <option key={choice} value={choice}>
                              {choice}
                            </option>
                          ))}
                        </SelectNative>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={currentQ.answer?.isMarkedForReview ? 'secondary' : 'outline'}
                    size="sm"
                    className={
                      currentQ.answer?.isMarkedForReview
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : ''
                    }
                    onClick={() => {
                      const nextFlag = !currentQ.answer?.isMarkedForReview;
                      updateLocalAnswer(currentQ.questionId, { isMarkedForReview: nextFlag });
                      void persistAnswer(currentQ.questionId, { isMarkedForReview: nextFlag });
                    }}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {currentQ.answer?.isMarkedForReview ? 'Marked' : 'Mark for Review'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      updateLocalAnswer(currentQ.questionId, {
                        selectedOptionId: null,
                        answerText: '',
                        matchingResponseJson: null,
                        isCheckedInLearning: false,
                      });
                      void persistAnswer(currentQ.questionId, { clearAnswer: true });
                    }}
                  >
                    <Eraser className="h-3.5 w-3.5" /> Clear
                  </Button>
                  {!isSimulation && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCheckAnswer}
                      disabled={checking || !isQuestionAnswered(currentQ)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {checking ? 'Grading...' : 'Check Answer'}
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentIndex === 0}
                    onClick={() => goToQuestion(currentIndex - 1)}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Previous
                  </Button>
                  {currentIndex < questions.length - 1 ? (
                    <Button size="sm" onClick={() => goToQuestion(currentIndex + 1)}>
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => setSubmitConfirmOpen(true)}>
                      Review & Submit <Send className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Immediate Learning Mode Feedback & Explanation */}
            {!isSimulation && currentQ.answer?.isCheckedInLearning && (
              <div className="space-y-3">
                <div
                  className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                    currentQ.answer.isCorrect
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {currentQ.answer.gradingFeedback} ({currentQ.answer.scoreAwarded ?? 0}/{currentQ.marks} marks)
                </div>
                <ExplanationPanel
                  explanation={currentQ.explanation}
                  explanationMeta={currentQ.explanationMeta}
                  correctAnswer={currentQ.correctAnswer}
                  sourceExcerpt={currentQ.sourceExcerpt}
                  provenance={currentQ.answerProvenance}
                  unit={currentQ.unit}
                />
              </div>
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR: Timer, Progress & AI Hints */}
        <aside className="border-t lg:border-t-0 lg:border-l border-border bg-card/60 p-4 space-y-5 overflow-y-auto">
          {/* Timer */}
          <Card className="p-4">
            <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Time Remaining
            </p>
            <p
              className={`mt-1.5 font-mono text-3xl font-bold tabular-nums ${
                isTimerUrgent ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'
              }`}
            >
              {formatDuration(remainingSec)}
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Auto-submits when countdown reaches 00:00
            </p>
          </Card>

          {/* Progress */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Progress</span>
              <span className="font-mono text-muted-foreground">{progressPct}%</span>
            </div>
            <Progress value={progressPct} />
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-lg bg-emerald-500/10 py-2">
                <p className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {answeredCount}
                </p>
                <p className="text-[10px] text-muted-foreground">Answered</p>
              </div>
              <div className="rounded-lg bg-secondary py-2">
                <p className="font-mono text-sm font-bold">{unansweredCount}</p>
                <p className="text-[10px] text-muted-foreground">Left</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 py-2">
                <p className="font-mono text-sm font-bold text-amber-700 dark:text-amber-400">
                  {markedCount}
                </p>
                <p className="text-[10px] text-muted-foreground">Flagged</p>
              </div>
            </div>
          </div>

          {/* Progressive AI Tutor Hints */}
          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {isSimulation ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" /> Simulation Protection
                </>
              ) : (
                <>
                  <Lightbulb className="h-3.5 w-3.5 text-primary" /> Progressive AI Hints
                </>
              )}
            </div>

            {isSimulation ? (
              <div className="rounded-lg border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground space-y-1.5 leading-relaxed">
                <p className="flex items-center gap-1.5 font-medium text-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Strict Exam Mode
                </p>
                <p>
                  Hints, explanations, and answer checks are disabled and withheld on the server until you submit.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {currentQ.unlockedHints.map((h) => (
                  <div
                    key={h.level}
                    className="rounded-r-xl border-l-[3px] border-[#F4BE0B] bg-secondary/65 p-3 text-xs space-y-1"
                  >
                    <p className="font-mono text-[10px] font-bold uppercase text-[#B8860B] dark:text-[#F4BE0B] flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> Hint {h.level}
                    </p>
                    <p className="text-foreground/90 leading-relaxed">{h.content}</p>
                  </div>
                ))}

                {currentQ.hintsUsedLevel < 3 ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-full"
                    disabled={hintLoading}
                    onClick={() => handleRequestHint(currentQ.hintsUsedLevel + 1)}
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {hintLoading
                      ? 'Unlocking...'
                      : `Reveal Hint ${currentQ.hintsUsedLevel + 1} of 3`}
                  </Button>
                ) : (
                  <p className="text-[11px] text-muted-foreground text-center">
                    All 3 progressive hints unlocked for this question.
                  </p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Submission Confirmation Dialog */}
      <ConfirmDialog
        open={submitConfirmOpen}
        onOpenChange={setSubmitConfirmOpen}
        title="Submit Examination?"
        description={
          <div className="space-y-2">
            <p>
              Once submitted, your responses will be graded on the server and locked.
            </p>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-secondary/60 p-2.5 text-center text-xs">
              <div>
                <p className="font-mono font-bold text-emerald-600">{answeredCount}</p>
                <p className="text-[10px]">Answered</p>
              </div>
              <div>
                <p className="font-mono font-bold text-amber-600">{unansweredCount}</p>
                <p className="text-[10px]">Unanswered</p>
              </div>
              <div>
                <p className="font-mono font-bold">{markedCount}</p>
                <p className="text-[10px]">Flagged</p>
              </div>
            </div>
            {unansweredCount > 0 && (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                You still have {unansweredCount} unanswered question(s).
              </p>
            )}
          </div>
        }
        confirmLabel={submitting ? 'Grading...' : 'Submit & Grade'}
        onConfirm={() => handleSubmit(false)}
      />
    </div>
  );
}
