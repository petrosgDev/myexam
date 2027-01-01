import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Play,
  Plus,
  ShieldAlert,
  Shuffle,
  Target,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Label,
  SelectNative,
  Switch,
} from '@/components/ui/primitives';
import { EmptyState, ErrorBanner, LoadingScreen, ModeBadge } from '@/components/common/Badges';
import {
  EXAM_MODE_DESCRIPTIONS,
  EXAM_MODE_LABELS,
  QUESTION_TYPE_LABELS,
  formatDate,
} from '@/lib/utils';
import type { Course, ExamMode, ExamSummary, QuestionType } from '@/types';

const MODES: ExamMode[] = ['EXAM_SIMULATION', 'LEARNING', 'PRACTICE', 'WEAKNESS'];
const ALL_TYPES: QuestionType[] = [
  'MCQ',
  'TRUE_FALSE',
  'SHORT_ANSWER',
  'FILL_BLANK',
  'MATCHING',
  'NUMERICAL',
  'ESSAY',
];

export function ExamCreatorPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [inProgress, setInProgress] = useState<
    Array<{ id: string; exam: { title: string; mode: ExamMode; durationMinutes: number; _count: { examQuestions: number } }; _count: { answers: number } }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Builder config
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([]);
  const [mode, setMode] = useState<ExamMode>('EXAM_SIMULATION');
  const [numQuestions, setNumQuestions] = useState(6);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [easyPct, setEasyPct] = useState(30);
  const [mediumPct, setMediumPct] = useState(50);
  const [hardPct, setHardPct] = useState(20);
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [randomizeOptions, setRandomizeOptions] = useState(false);
  const [negativeMarking, setNegativeMarking] = useState(false);
  const [negativePenalty, setNegativePenalty] = useState(0.25);
  const [passingScore, setPassingScore] = useState(60);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, eRes, pRes] = await Promise.all([
        api.get<{ courses: Course[] }>('/courses'),
        api.get<{ exams: ExamSummary[] }>('/exams'),
        api.get<{ attempts: typeof inProgress }>('/attempts/in-progress'),
      ]);
      setCourses(cRes.courses);
      setExams(eRes.exams);
      setInProgress(pRes.attempts);
      if (!courseId && cRes.courses[0]) {
        setCourseId(cRes.courses[0].id);
        setTitle(`${cRes.courses[0].title} Practice Exam`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const selectedCourse = courses.find((c) => c.id === courseId);

  const toggleChapter = (id: string) =>
    setSelectedChapters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleType = (t: QuestionType) =>
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const handleCreateAndStart = async (startNow: boolean) => {
    if (!title.trim()) {
      toast.error('Please enter an examination title.');
      return;
    }
    setCreating(true);
    try {
      const res = await api.post<{ exam: ExamSummary }>('/exams', {
        title: title.trim(),
        courseId: courseId || null,
        mode,
        selectedChapterIds: selectedChapters,
        questionTypes: selectedTypes,
        numberOfQuestions: numQuestions,
        difficultyDistribution: { easy: easyPct, medium: mediumPct, hard: hardPct },
        durationMinutes,
        randomizeQuestions,
        randomizeOptions,
        negativeMarkingEnabled: negativeMarking,
        negativeMarkPenalty: negativePenalty,
        passingScorePercent: passingScore,
      });
      toast.success('Examination created');
      if (startNow) {
        const started = await api.post<{ attempt: { id: string } }>(`/exams/${res.exam.id}/start`);
        navigate(`/workspace/${started.attempt.id}`);
      } else {
        await load();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create exam');
    } finally {
      setCreating(false);
    }
  };

  const startExam = async (examId: string) => {
    try {
      const started = await api.post<{ attempt: { id: string } }>(`/exams/${examId}/start`);
      navigate(`/workspace/${started.attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not start exam');
    }
  };

  const deleteExam = async () => {
    if (!deleteId) return;
    try {
      await api.del(`/exams/${deleteId}`);
      toast.success('Exam deleted');
      setDeleteId(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  if (loading) return <LoadingScreen label="Loading exam studio..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6624D4] dark:text-[#C4B5FD]">
          Structured Test Builder
        </p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">Exam Creator</h1>
      </div>

      {/* Resume in-progress attempts */}
      {inProgress.length > 0 && (
        <Card className="border-[#6624D4]/30 bg-[#6624D4]/5 p-4">
          <p className="text-xs font-semibold mb-2.5 flex items-center gap-1.5 text-violet-800 dark:text-[#DDD6FE]">
            <Clock className="h-3.5 w-3.5" /> Resume In-Progress Examination(s)
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {inProgress.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{att.exam.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {att._count.answers}/{att.exam._count.examQuestions} saved · {att.exam.durationMinutes} min
                  </p>
                </div>
                <Button size="sm" onClick={() => navigate(`/workspace/${att.id}`)}>
                  Resume
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle>Configure New Examination</CardTitle>
          <CardDescription>
            Build an exam from your Question Bank with custom mode, chapters, difficulty weighting, and grading rules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mode Selector */}
          <div className="space-y-2">
            <Label>Examination Mode</Label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {MODES.map((m) => {
                const selected = mode === m;
                const Icon =
                  m === 'EXAM_SIMULATION'
                    ? ShieldAlert
                    : m === 'LEARNING'
                      ? BookOpen
                      : m === 'WEAKNESS'
                        ? Target
                        : Shuffle;
                return (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setMode(m)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-foreground bg-card shadow-sm ring-1 ring-foreground/10'
                        : 'border-border bg-card hover:border-foreground/20'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-xs text-foreground">
                      <Icon className={`h-4 w-4 ${selected ? 'text-[#D49B00]' : 'text-muted-foreground'}`} />
                      {EXAM_MODE_LABELS[m]}
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
                      {EXAM_MODE_DESCRIPTIONS[m]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Examination Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., OS Midterm Simulation"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Course</Label>
              <SelectNative
                value={courseId}
                onChange={(e) => {
                  const id = e.target.value;
                  setCourseId(id);
                  setSelectedChapters([]);
                  const c = courses.find((x) => x.id === id);
                  if (c) setTitle(`${c.title} — ${EXAM_MODE_LABELS[mode]}`);
                }}
              >
                <option value="">All Courses (Mixed)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.stats?.totalQuestions ?? 0} Qs)
                  </option>
                ))}
              </SelectNative>
            </div>
          </div>

          {/* Chapters */}
          {selectedCourse && selectedCourse.chapters.length > 0 && (
            <div className="space-y-2">
              <Label>Chapters (leave unselected to include all chapters)</Label>
              <div className="flex flex-wrap gap-2">
                {selectedCourse.chapters.map((ch) => {
                  const active = selectedChapters.includes(ch.id);
                  return (
                    <button
                      type="button"
                      key={ch.id}
                      onClick={() => toggleChapter(ch.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                        active
                          ? 'border-primary bg-primary/10 text-primary font-medium'
                          : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {ch.title} ({ch._count?.questions ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question Types */}
          <div className="space-y-2">
            <Label>Question Types (leave unselected to include all types)</Label>
            <div className="flex flex-wrap gap-2">
              {ALL_TYPES.map((t) => {
                const active = selectedTypes.includes(t);
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleType(t)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-primary bg-primary/10 text-primary font-medium'
                        : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {QUESTION_TYPE_LABELS[t]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Numbers & Difficulty distribution */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Number of Questions</Label>
              <Input
                type="number"
                min={1}
                max={200}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                min={1}
                max={360}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Passing Score (%)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 rounded-lg border border-border bg-secondary/25 p-3.5">
            <div className="space-y-1">
              <Label className="text-emerald-700 dark:text-emerald-400">Easy Weight ({easyPct}%)</Label>
              <input
                type="range"
                min={0}
                max={100}
                value={easyPct}
                onChange={(e) => setEasyPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[#5B21B6] dark:text-[#C4B5FD]">Medium Weight ({mediumPct}%)</Label>
              <input
                type="range"
                min={0}
                max={100}
                value={mediumPct}
                onChange={(e) => setMediumPct(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-rose-700 dark:text-rose-400">Hard Weight ({hardPct}%)</Label>
              <input
                type="range"
                min={0}
                max={100}
                value={hardPct}
                onChange={(e) => setHardPct(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-xs font-medium">Randomize Questions</p>
                <p className="text-[10px] text-muted-foreground">Shuffle question order</p>
              </div>
              <Switch checked={randomizeQuestions} onCheckedChange={setRandomizeQuestions} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-xs font-medium">Randomize Options</p>
                <p className="text-[10px] text-muted-foreground">Shuffle MCQ choices</p>
              </div>
              <Switch checked={randomizeOptions} onCheckedChange={setRandomizeOptions} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-xs font-medium">Negative Marking</p>
                <p className="text-[10px] text-muted-foreground">Penalty: -{negativePenalty * 100}% of mark</p>
              </div>
              <Switch checked={negativeMarking} onCheckedChange={setNegativeMarking} />
            </div>
          </div>

          {negativeMarking && (
            <div className="w-48 space-y-1">
              <Label>Penalty Fraction per Wrong Answer</Label>
              <Input
                type="number"
                step={0.05}
                min={0}
                max={1}
                value={negativePenalty}
                onChange={(e) => setNegativePenalty(Number(e.target.value))}
              />
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-border">
            <Button variant="outline" className="rounded-full px-5" onClick={() => handleCreateAndStart(false)} disabled={creating}>
              <Plus className="h-4 w-4" /> Save Exam
            </Button>
            <Button variant="gold" className="rounded-full px-5" onClick={() => handleCreateAndStart(true)} disabled={creating}>
              <Play className="h-4 w-4" /> {creating ? 'Building...' : 'Create & Start Now'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Exams Library */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Saved Examinations ({exams.length})</h2>
        {exams.length === 0 ? (
          <EmptyState
            icon={Play}
            title="No saved examinations"
            description="Create your first examination above to launch the distraction-free workspace."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {exams.map((exam) => {
              const latestResult = exam.attempts?.[0]?.result;
              return (
                <Card key={exam.id} className="p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{exam.title}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {exam.course?.title || 'Mixed Courses'} · {formatDate(exam.createdAt)}
                        </p>
                      </div>
                      <ModeBadge mode={exam.mode} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <Badge variant="secondary">{exam._count.examQuestions} Qs</Badge>
                      <Badge variant="secondary">{exam.totalMarks} marks</Badge>
                      <Badge variant="secondary">{exam.durationMinutes} min</Badge>
                      {latestResult && (
                        <Badge variant={latestResult.passed ? 'success' : 'destructive'}>
                          Last: {latestResult.percentage}%
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/70">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteId(exam.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="flex items-center gap-2">
                      {exam.attempts?.[0]?.result && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/results/${exam.attempts![0].id}`)}
                        >
                          Last Results
                        </Button>
                      )}
                      <Button variant="gold" size="sm" className="rounded-full px-4" onClick={() => startExam(exam.id)}>
                        <Play className="h-3.5 w-3.5" /> Start
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Examination?"
        description="This deletes the exam configuration and its attempt history."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={deleteExam}
      />
    </div>
  );
}
