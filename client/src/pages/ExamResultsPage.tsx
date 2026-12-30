import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Layers,
  MinusCircle,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useTheme } from '@/lib/theme';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/primitives';
import {
  DifficultyBadge,
  ErrorBanner,
  LoadingScreen,
  ModeBadge,
  QuestionTypeBadge,
} from '@/components/common/Badges';
import { ExplanationPanel } from '@/components/common/ExplanationPanel';
import { formatReadableDuration } from '@/lib/utils';
import type { AnswerProvenance, Difficulty, ExamMode, ExplanationMeta, QuestionType } from '@/types';

interface BreakdownRow {
  label: string;
  total: number;
  correct: number;
  earned: number;
  max: number;
  accuracy: number;
  scorePercent: number;
}

interface ResultDetails {
  result: {
    id: string;
    totalQuestions: number;
    answeredCount: number;
    correctCount: number;
    incorrectCount: number;
    unansweredCount: number;
    partialCount: number;
    rawScore: number;
    negativeDeductions: number;
    finalScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    timeSpentSeconds: number;
    chapterBreakdownJson: BreakdownRow[];
    difficultyBreakdownJson: BreakdownRow[];
    topicBreakdownJson: BreakdownRow[];
    weakTopicsJson: BreakdownRow[];
  };
  attempt: {
    id: string;
    examId: string;
    mode: ExamMode;
    status: string;
    submittedAt: string;
  };
  exam: {
    id: string;
    title: string;
    course?: { id: string; title: string; color: string } | null;
    passingScorePercent: number;
    negativeMarkingEnabled: boolean;
  };
  reviewItems: Array<{
    orderIndex: number;
    questionId: string;
    questionText: string;
    questionType: QuestionType;
    difficulty: Difficulty;
    marks: number;
    unit?: string | null;
    chapter?: { title: string } | null;
    topic?: { title: string } | null;
    answerProvenance: AnswerProvenance;
    sourceExcerpt?: string | null;
    correctAnswer?: string | null;
    matchingPairs?: Array<{ left: string; right: string }> | null;
    options: Array<{ id: string; label: string; text: string; isCorrect: boolean }>;
    explanation?: string | null;
    explanationMeta?: ExplanationMeta | null;
    studentAnswer: {
      selectedOptionId?: string | null;
      answerText?: string | null;
      matchingResponseJson?: Record<string, string> | null;
      isCorrect: boolean | null;
      scoreAwarded: number | null;
      gradingFeedback: string | null;
      aiGraded: boolean;
    } | null;
  }>;
}

export function ExamResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [data, setData] = useState<ResultDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'INCORRECT' | 'CORRECT'>('ALL');
  const [convertingId, setConvertingId] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    setLoading(true);
    api
      .get<ResultDetails>(`/attempts/${attemptId}/results`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load results'))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const handleRetryIncorrect = async () => {
    if (!attemptId) return;
    try {
      const res = await api.post<{ exam: { id: string } }>(`/attempts/${attemptId}/retry-incorrect`);
      const started = await api.post<{ attempt: { id: string } }>(`/exams/${res.exam.id}/start`);
      navigate(`/workspace/${started.attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No incorrect questions to retry');
    }
  };

  const handleSimilarExam = async () => {
    if (!data) return;
    try {
      const res = await api.post<{ exam: { id: string } }>(`/exams/${data.exam.id}/similar`);
      const started = await api.post<{ attempt: { id: string } }>(`/exams/${res.exam.id}/start`);
      navigate(`/workspace/${started.attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not generate similar exam');
    }
  };

  const handlePracticeWeak = async () => {
    if (!data) return;
    try {
      const res = await api.post<{ exam: { id: string } }>('/exams', {
        title: `Weakness Drill: ${data.exam.course?.title || data.exam.title}`,
        courseId: data.exam.course?.id ?? null,
        mode: 'WEAKNESS',
        numberOfQuestions: Math.min(8, Math.max(4, data.result.totalQuestions)),
        durationMinutes: 15,
        prioritizeWeakTopics: true,
      });
      const started = await api.post<{ attempt: { id: string } }>(`/exams/${res.exam.id}/start`);
      navigate(`/workspace/${started.attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create weakness drill');
    }
  };

  const convertToFlashcard = async (questionId: string) => {
    setConvertingId(questionId);
    try {
      await api.post(`/revision/flashcards/from-question/${questionId}`);
      toast.success('Added to your Flashcard deck in Revision Center');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create flashcard');
    } finally {
      setConvertingId(null);
    }
  };

  if (loading) return <LoadingScreen label="Loading graded results..." />;
  if (error || !data) return <ErrorBanner message={error || 'Results unavailable'} />;

  const { result, exam, reviewItems } = data;
  const filteredItems = reviewItems.filter((item) => {
    if (filter === 'INCORRECT') return item.studentAnswer?.isCorrect === false;
    if (filter === 'CORRECT') return item.studentAnswer?.isCorrect === true;
    return true;
  });

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: gridColor,
    borderRadius: 8,
    fontSize: 12,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Dashboard
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold">{exam.title}</h1>
            <ModeBadge mode={data.attempt.mode} />
            <Badge variant={result.passed ? 'success' : 'destructive'}>
              {result.passed ? 'Passed' : 'Below Pass Threshold'} ({exam.passingScorePercent}%)
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {result.incorrectCount > 0 && (
            <Button variant="outline" size="sm" className="rounded-full px-4" onClick={handleRetryIncorrect}>
              <RotateCcw className="h-3.5 w-3.5" /> Retry Incorrect ({result.incorrectCount})
            </Button>
          )}
          <Button variant="outline" size="sm" className="rounded-full px-4" onClick={handleSimilarExam}>
            <Copy className="h-3.5 w-3.5" /> Similar Exam
          </Button>
          <Button variant="gold" size="sm" className="rounded-full px-4" onClick={handlePracticeWeak}>
            <Target className="h-3.5 w-3.5" /> Practice Weak Topics
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Card className="p-4 col-span-2 lg:col-span-2 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Final Score</p>
            <p
              className={`mt-1 font-display text-4xl font-extrabold tabular-nums ${
                result.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {result.percentage}%
            </p>
            <p className="font-mono text-xs text-muted-foreground mt-0.5">
              {result.finalScore} / {result.maxScore} marks
              {result.negativeDeductions > 0 ? ` (−${result.negativeDeductions} neg)` : ''}
            </p>
          </div>
          <div className="h-14 w-14 rounded-full border-4 border-primary/20 flex items-center justify-center font-mono text-xs font-bold">
            {result.correctCount}/{result.totalQuestions}
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Correct
          </p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">{result.correctCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <XCircle className="h-3.5 w-3.5 text-rose-500" /> Incorrect
          </p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">{result.incorrectCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MinusCircle className="h-3.5 w-3.5 text-muted-foreground" /> Unanswered
          </p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">{result.unansweredCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-primary" /> Time Spent
          </p>
          <p className="mt-2 font-display text-xl font-bold tabular-nums">
            {formatReadableDuration(result.timeSpentSeconds)}
          </p>
        </Card>
      </div>

      {/* Charts */}
      {(result.chapterBreakdownJson.length > 0 || result.difficultyBreakdownJson.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Performance by Chapter</CardTitle>
              <CardDescription>Score percentage achieved per chapter.</CardDescription>
            </CardHeader>
            <CardContent className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.chapterBreakdownJson} margin={{ left: -18, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, 'Score']} />
                  <Bar dataKey="scorePercent" fill="#F4BE0B" radius={[8, 8, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance by Difficulty</CardTitle>
              <CardDescription>Accuracy across easy, medium, and hard items.</CardDescription>
            </CardHeader>
            <CardContent className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.difficultyBreakdownJson} margin={{ left: -18, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, 'Score']} />
                  <Bar dataKey="scorePercent" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {result.difficultyBreakdownJson.map((d) => (
                      <Cell
                        key={d.label}
                        fill={d.label === 'EASY' ? '#10b981' : d.label === 'MEDIUM' ? '#f59e0b' : '#ef4444'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Question-by-Question Review */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Detailed Review</h2>
          <div className="flex gap-1.5">
            {(['ALL', 'INCORRECT', 'CORRECT'] as const).map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f === 'ALL' ? `All (${reviewItems.length})` : f === 'INCORRECT' ? 'Incorrect' : 'Correct'}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredItems.map((item) => {
            const ans = item.studentAnswer;
            const correct = ans?.isCorrect === true;
            const selectedOpt = item.options.find((o) => o.id === ans?.selectedOptionId);
            const studentDisplay =
              item.questionType === 'MCQ'
                ? selectedOpt
                  ? `${selectedOpt.label}: ${selectedOpt.text}`
                  : ans?.answerText || 'Unanswered'
                : item.questionType === 'MATCHING'
                  ? ans?.matchingResponseJson
                    ? Object.entries(ans.matchingResponseJson)
                        .map(([k, v]) => `${k} → ${v}`)
                        .join('; ')
                    : 'Unanswered'
                  : ans?.answerText || 'Unanswered';

            return (
              <Card
                key={item.questionId}
                className={`p-5 space-y-4 ${
                  correct
                    ? 'border-emerald-500/25'
                    : ans?.isCorrect === false
                      ? 'border-rose-500/30'
                      : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-bold">Q{item.orderIndex + 1}</span>
                    <QuestionTypeBadge type={item.questionType} />
                    <DifficultyBadge difficulty={item.difficulty} />
                    {correct ? (
                      <Badge variant="success">
                        +{ans?.scoreAwarded ?? 0}/{item.marks}
                      </Badge>
                    ) : ans?.isCorrect === false ? (
                      <Badge variant="destructive">
                        {ans?.scoreAwarded ?? 0}/{item.marks}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">0/{item.marks}</Badge>
                    )}
                    {item.chapter && <span className="text-[11px] text-muted-foreground">{item.chapter.title}</span>}
                  </div>
                  {!correct && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={convertingId === item.questionId}
                      onClick={() => convertToFlashcard(item.questionId)}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {convertingId === item.questionId ? 'Saving...' : 'Convert to Flashcard'}
                    </Button>
                  )}
                </div>

                <p className="text-sm font-medium leading-relaxed">{item.questionText}</p>

                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg border border-border bg-secondary/35 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                      Your Response
                    </p>
                    <p className="font-medium">{studentDisplay}</p>
                    {ans?.gradingFeedback && (
                      <p className="mt-1 text-[11px] text-muted-foreground">{ans.gradingFeedback}</p>
                    )}
                  </div>
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                      Expected Answer
                    </p>
                    <p className="font-medium">
                      {item.questionType === 'MCQ'
                        ? (() => {
                            const co = item.options.find((o) => o.isCorrect);
                            return co ? `${co.label}: ${co.text}` : item.correctAnswer || '—';
                          })()
                        : item.questionType === 'MATCHING' && item.matchingPairs
                          ? item.matchingPairs.map((p) => `${p.left} → ${p.right}`).join('; ')
                          : `${item.correctAnswer || '—'}${item.unit ? ` ${item.unit}` : ''}`}
                    </p>
                  </div>
                </div>

                <ExplanationPanel
                  explanation={item.explanation}
                  explanationMeta={item.explanationMeta}
                  correctAnswer={undefined}
                  sourceExcerpt={item.sourceExcerpt}
                  provenance={item.answerProvenance}
                  unit={item.unit}
                />
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
