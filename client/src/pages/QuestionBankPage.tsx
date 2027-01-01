import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Database,
  Edit3,
  Eye,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  DialogContent,
  Input,
  Label,
  SelectNative,
  Textarea,
} from '@/components/ui/primitives';
import {
  DifficultyBadge,
  EmptyState,
  ErrorBanner,
  LoadingScreen,
  ProvenanceBadge,
  QuestionTypeBadge,
} from '@/components/common/Badges';
import { ExplanationPanel } from '@/components/common/ExplanationPanel';
import { QUESTION_TYPE_LABELS } from '@/lib/utils';
import type { Course, Difficulty, Question, QuestionType } from '@/types';

const ALL_TYPES: QuestionType[] = [
  'MCQ',
  'TRUE_FALSE',
  'SHORT_ANSWER',
  'FILL_BLANK',
  'MATCHING',
  'NUMERICAL',
  'ESSAY',
];

interface FormState {
  courseId: string;
  chapterId: string;
  topicId: string;
  questionText: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  marks: number;
  correctAnswer: string;
  answerTolerance: string;
  unit: string;
  explanation: string;
  tags: string;
  rubricKeywords: string;
  hint1: string;
  hint2: string;
  hint3: string;
  options: Array<{ label: string; text: string; isCorrect: boolean }>;
  matchingPairs: Array<{ left: string; right: string }>;
}

const emptyForm = (defaultCourseId = ''): FormState => ({
  courseId: defaultCourseId,
  chapterId: '',
  topicId: '',
  questionText: '',
  questionType: 'MCQ',
  difficulty: 'MEDIUM',
  marks: 1,
  correctAnswer: '',
  answerTolerance: '0.01',
  unit: '',
  explanation: '',
  tags: '',
  rubricKeywords: '',
  hint1: '',
  hint2: '',
  hint3: '',
  options: [
    { label: 'A', text: '', isCorrect: true },
    { label: 'B', text: '', isCorrect: false },
    { label: 'C', text: '', isCorrect: false },
    { label: 'D', text: '', isCorrect: false },
  ],
  matchingPairs: [
    { left: '', right: '' },
    { left: '', right: '' },
  ],
});

export function QuestionBankPage() {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [courseFilter, setCourseFilter] = useState(searchParams.get('courseId') || '');
  const [chapterFilter, setChapterFilter] = useState(searchParams.get('chapterId') || '');
  const [typeFilter, setTypeFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkCourseId, setBulkCourseId] = useState('');
  const [bulkJson, setBulkJson] = useState(`[
  {
    "questionText": "Which data structure operates in LIFO order?",
    "questionType": "MCQ",
    "difficulty": "EASY",
    "marks": 1,
    "options": [
      { "label": "A", "text": "Queue", "isCorrect": false },
      { "label": "B", "text": "Stack", "isCorrect": true },
      { "label": "C", "text": "Heap", "isCorrect": false }
    ],
    "explanation": "A stack pops the most recently pushed item first (Last-In, First-Out).",
    "tags": ["stack", "lifo"]
  }
]`);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [randomPreview, setRandomPreview] = useState<Question[] | null>(null);
  const [generatingTutorId, setGeneratingTutorId] = useState<string | null>(null);

  const fetchCourses = async () => {
    const res = await api.get<{ courses: Course[] }>('/courses');
    setCourses(res.courses);
    if (!bulkCourseId && res.courses[0]) setBulkCourseId(res.courses[0].id);
  };

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (courseFilter) qs.set('courseId', courseFilter);
      if (chapterFilter) qs.set('chapterId', chapterFilter);
      if (typeFilter) qs.set('questionType', typeFilter);
      if (difficultyFilter) qs.set('difficulty', difficultyFilter);
      if (search.trim()) qs.set('search', search.trim());
      qs.set('limit', '100');
      const res = await api.get<{ items: Question[]; total: number }>(`/questions?${qs.toString()}`);
      setQuestions(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    void fetchCourses();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void fetchQuestions(), 180);
    return () => clearTimeout(timer);
  }, [courseFilter, chapterFilter, typeFilter, difficultyFilter, search]);

  const activeFilterCourse = courses.find((c) => c.id === courseFilter);
  const formCourse = courses.find((c) => c.id === form.courseId);
  const formChapter = formCourse?.chapters.find((ch) => ch.id === form.chapterId);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(courseFilter || courses[0]?.id || ''));
    setEditorOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditingId(q.id);
    setForm({
      courseId: q.courseId,
      chapterId: q.chapterId || '',
      topicId: q.topicId || '',
      questionText: q.questionText,
      questionType: q.questionType,
      difficulty: q.difficulty,
      marks: q.marks,
      correctAnswer: q.correctAnswer || '',
      answerTolerance: q.answerTolerance !== null && q.answerTolerance !== undefined ? String(q.answerTolerance) : '0.01',
      unit: q.unit || '',
      explanation: q.explanation || '',
      tags: (q.tags || []).join(', '),
      rubricKeywords: (q.rubricKeywordsJson || []).join(', '),
      hint1: q.hints.find((h) => h.level === 1)?.content || '',
      hint2: q.hints.find((h) => h.level === 2)?.content || '',
      hint3: q.hints.find((h) => h.level === 3)?.content || '',
      options:
        q.options.length > 0
          ? q.options.map((o) => ({ label: o.label, text: o.text, isCorrect: Boolean(o.isCorrect) }))
          : emptyForm().options,
      matchingPairs:
        q.matchingPairsJson && q.matchingPairsJson.length > 0
          ? q.matchingPairsJson
          : emptyForm().matchingPairs,
    });
    setEditorOpen(true);
  };

  const saveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseId) {
      toast.error('Please select a course.');
      return;
    }

    const hints = [
      { level: 1, content: form.hint1.trim() },
      { level: 2, content: form.hint2.trim() },
      { level: 3, content: form.hint3.trim() },
    ].filter((h) => h.content.length > 0);

    const payload: Record<string, unknown> = {
      courseId: form.courseId,
      chapterId: form.chapterId || null,
      topicId: form.topicId || null,
      questionText: form.questionText,
      questionType: form.questionType,
      difficulty: form.difficulty,
      marks: Number(form.marks) || 1,
      explanation: form.explanation || null,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      hints,
    };

    if (form.questionType === 'MCQ') {
      const validOpts = form.options.filter((o) => o.text.trim());
      if (validOpts.length < 2) {
        toast.error('Add at least 2 answer options.');
        return;
      }
      if (!validOpts.some((o) => o.isCorrect)) {
        toast.error('Mark one option as correct.');
        return;
      }
      payload.options = validOpts;
      payload.correctAnswer = validOpts.find((o) => o.isCorrect)?.label || null;
    } else if (form.questionType === 'MATCHING') {
      const validPairs = form.matchingPairs.filter((p) => p.left.trim() && p.right.trim());
      if (validPairs.length < 2) {
        toast.error('Add at least 2 matching pairs.');
        return;
      }
      payload.matchingPairsJson = validPairs;
    } else if (form.questionType === 'NUMERICAL') {
      payload.correctAnswer = form.correctAnswer;
      payload.answerTolerance = Number(form.answerTolerance) || 0;
      payload.unit = form.unit || null;
    } else {
      payload.correctAnswer = form.correctAnswer || null;
      if (form.questionType === 'SHORT_ANSWER' || form.questionType === 'ESSAY') {
        payload.rubricKeywordsJson = form.rubricKeywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);
      }
    }

    try {
      if (editingId) {
        await api.patch(`/questions/${editingId}`, payload);
        toast.success('Question updated');
      } else {
        await api.post('/questions', payload);
        toast.success('Question created');
      }
      setEditorOpen(false);
      await fetchQuestions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save question');
    }
  };

  const handleBulkImport = async () => {
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) {
        toast.error('JSON must be an array of question objects.');
        return;
      }
      const res = await api.post<{ importedCount: number }>('/questions/bulk', {
        courseId: bulkCourseId,
        questions: parsed,
      });
      toast.success(`Imported ${res.importedCount} question(s)`);
      setBulkOpen(false);
      await fetchQuestions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid JSON or import error');
    }
  };

  const handleRandomPick = async () => {
    try {
      const qs = new URLSearchParams({ count: '3' });
      if (courseFilter) qs.set('courseId', courseFilter);
      if (difficultyFilter) qs.set('difficulty', difficultyFilter);
      const res = await api.get<{ items: Question[] }>(`/questions/random?${qs.toString()}`);
      setRandomPreview(res.items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not sample questions');
    }
  };

  const toggleDifficult = async (q: Question) => {
    try {
      const res = await api.post<{ id: string; isSavedDifficult: boolean }>(
        `/questions/${q.id}/toggle-difficult`
      );
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, isSavedDifficult: res.isSavedDifficult } : item
        )
      );
      toast.success(res.isSavedDifficult ? 'Saved to difficult list' : 'Removed from difficult list');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleGenerateTutor = async (q: Question) => {
    setGeneratingTutorId(q.id);
    try {
      const res = await api.post<{ question: Question }>(`/questions/${q.id}/generate-tutor`);
      setQuestions((prev) => prev.map((item) => (item.id === q.id ? res.question : item)));
      setPreviewQuestion(res.question);
      toast.success('Hints and explanation generated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not generate hints');
    } finally {
      setGeneratingTutorId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await api.del(`/questions/${deleteId}`);
      toast.success('Question deleted');
      setDeleteId(null);
      await fetchQuestions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6624D4] dark:text-[#C4B5FD]">
            Question Repository · {total} Total
          </p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">Question Bank</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="rounded-full px-4" onClick={handleRandomPick}>
            <Shuffle className="h-3.5 w-3.5" /> Random Pick
          </Button>
          <Button variant="outline" size="sm" className="rounded-full px-4" onClick={() => setBulkOpen(true)}>
            <Upload className="h-3.5 w-3.5" /> Bulk Import
          </Button>
          <Button variant="gold" size="sm" className="rounded-full px-4" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" /> Add Question
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search question text, explanation, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <SelectNative
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setChapterFilter('');
            }}
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </SelectNative>
          <SelectNative value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            {ALL_TYPES.map((t) => (
              <option key={t} value={t}>
                {QUESTION_TYPE_LABELS[t]}
              </option>
            ))}
          </SelectNative>
          <SelectNative value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </SelectNative>
        </div>
        {activeFilterCourse && activeFilterCourse.chapters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground mr-1">Chapter:</span>
            <button
              onClick={() => setChapterFilter('')}
              className={`rounded-md px-2 py-0.5 text-[11px] border ${
                !chapterFilter ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'
              }`}
            >
              All
            </button>
            {activeFilterCourse.chapters.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setChapterFilter(ch.id)}
                className={`rounded-md px-2 py-0.5 text-[11px] border ${
                  chapterFilter === ch.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {ch.title}
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* List */}
      {loading ? (
        <LoadingScreen label="Loading questions..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchQuestions} />
      ) : questions.length === 0 ? (
        <EmptyState
          icon={Database}
          title="No questions found"
          description="Try clearing your search filters, add questions manually, or upload a past exam paper."
          actionLabel="Add Question"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-2.5">
          {questions.map((q) => (
            <Card key={q.id} className="p-5 transition-all hover:border-foreground/20">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: q.course.color }}
                    />
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {q.course.title}
                      {q.chapter ? ` · ${q.chapter.title}` : ''}
                      {q.topic ? ` · ${q.topic.title}` : ''}
                    </span>
                    <QuestionTypeBadge type={q.questionType} />
                    <DifficultyBadge difficulty={q.difficulty} />
                    <ProvenanceBadge provenance={q.answerProvenance} />
                    <Badge variant="secondary" className="font-mono">
                      {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-foreground">
                    {q.questionText}
                  </p>
                  {q.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {q.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title={q.isSavedDifficult ? 'Remove from difficult' : 'Save as difficult'}
                    onClick={() => toggleDifficult(q)}
                    className={q.isSavedDifficult ? 'text-[#6624D4]' : 'text-muted-foreground'}
                  >
                    <Bookmark className="h-4 w-4" fill={q.isSavedDifficult ? 'currentColor' : 'none'} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Preview question"
                    onClick={() => setPreviewQuestion(q)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" title="Edit" onClick={() => openEdit(q)}>
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Delete"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteId(q.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={Boolean(previewQuestion)} onOpenChange={(o) => !o && setPreviewQuestion(null)}>
        <DialogContent title="Question Preview" className="max-w-3xl">
          {previewQuestion && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <QuestionTypeBadge type={previewQuestion.questionType} />
                <DifficultyBadge difficulty={previewQuestion.difficulty} />
                <ProvenanceBadge provenance={previewQuestion.answerProvenance} />
                <Badge variant="secondary">{previewQuestion.marks} marks</Badge>
              </div>
              <p className="text-sm font-medium leading-relaxed">{previewQuestion.questionText}</p>

              {previewQuestion.questionType === 'MCQ' && (
                <div className="space-y-2">
                  {previewQuestion.options.map((opt) => (
                    <div
                      key={opt.id || opt.label}
                      className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                        opt.isCorrect
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'border-border bg-secondary/30'
                      }`}
                    >
                      <span className="font-mono font-semibold">{opt.label}.</span>
                      <span>{opt.text}</span>
                    </div>
                  ))}
                </div>
              )}

              {previewQuestion.questionType === 'MATCHING' && previewQuestion.matchingPairsJson && (
                <div className="space-y-1.5">
                  {previewQuestion.matchingPairsJson.map((pair, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2 text-xs rounded-lg border border-border p-2">
                      <span className="font-medium">{pair.left}</span>
                      <span className="text-muted-foreground">→ {pair.right}</span>
                    </div>
                  ))}
                </div>
              )}

              {previewQuestion.hints.length > 0 && (
                <div className="rounded-lg border border-border bg-card p-3 space-y-1.5">
                  <p className="text-xs font-semibold">Progressive Hints</p>
                  {previewQuestion.hints.map((h) => (
                    <p key={h.level} className="text-xs text-muted-foreground">
                      <span className="font-mono font-semibold text-primary">H{h.level}:</span> {h.content}
                    </p>
                  ))}
                </div>
              )}

              <ExplanationPanel
                explanation={previewQuestion.explanation}
                explanationMeta={previewQuestion.explanationMetaJson}
                correctAnswer={previewQuestion.correctAnswer}
                sourceExcerpt={previewQuestion.sourceExcerpt}
                provenance={previewQuestion.answerProvenance}
                unit={previewQuestion.unit}
              />

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerateTutor(previewQuestion)}
                  disabled={generatingTutorId === previewQuestion.id}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {generatingTutorId === previewQuestion.id
                    ? 'Generating...'
                    : 'Generate Missing Hints/Explanation'}
                </Button>
                <Button size="sm" onClick={() => setPreviewQuestion(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Random Sample Dialog */}
      <Dialog open={Boolean(randomPreview)} onOpenChange={(o) => !o && setRandomPreview(null)}>
        <DialogContent title="Random Question Selection" description="Sampled randomly from your active filter.">
          <div className="space-y-3">
            {randomPreview?.map((q, idx) => (
              <div key={q.id} className="rounded-lg border border-border p-3 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">#{idx + 1}</span>
                  <QuestionTypeBadge type={q.questionType} />
                  <DifficultyBadge difficulty={q.difficulty} />
                </div>
                <p className="text-sm font-medium">{q.questionText}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Question Modal */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent
          title={editingId ? 'Edit Question' : 'Add New Question'}
          description="Supports all 7 question types with structured hints, explanations, and rubrics."
          className="max-w-3xl"
        >
          <form onSubmit={saveQuestion} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Course *</Label>
                <SelectNative
                  value={form.courseId}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value, chapterId: '', topicId: '' })}
                  required
                >
                  <option value="">Select course...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div className="space-y-1">
                <Label>Chapter</Label>
                <SelectNative
                  value={form.chapterId}
                  onChange={(e) => setForm({ ...form, chapterId: e.target.value, topicId: '' })}
                >
                  <option value="">None</option>
                  {formCourse?.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div className="space-y-1">
                <Label>Topic</Label>
                <SelectNative
                  value={form.topicId}
                  onChange={(e) => setForm({ ...form, topicId: e.target.value })}
                >
                  <option value="">None</option>
                  {formChapter?.topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </SelectNative>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Question Type</Label>
                <SelectNative
                  value={form.questionType}
                  onChange={(e) => setForm({ ...form, questionType: e.target.value as QuestionType })}
                >
                  {ALL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {QUESTION_TYPE_LABELS[t]}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div className="space-y-1">
                <Label>Difficulty</Label>
                <SelectNative
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </SelectNative>
              </div>
              <div className="space-y-1">
                <Label>Marks</Label>
                <Input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={form.marks}
                  onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Question Text *</Label>
              <Textarea
                value={form.questionText}
                onChange={(e) => setForm({ ...form, questionText: e.target.value })}
                placeholder="Write the full question prompt clearly..."
                required
              />
            </div>

            {/* Type-specific answer builder */}
            {form.questionType === 'MCQ' && (
              <div className="space-y-2 rounded-lg border border-border p-3 bg-secondary/25">
                <Label>Answer Options (check the correct option)</Label>
                {form.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="mcqCorrect"
                      checked={opt.isCorrect}
                      onChange={() =>
                        setForm({
                          ...form,
                          options: form.options.map((o, idx) => ({ ...o, isCorrect: idx === i })),
                        })
                      }
                      className="h-4 w-4 accent-primary"
                    />
                    <span className="font-mono text-xs font-semibold w-5">{opt.label}</span>
                    <Input
                      value={opt.text}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          options: form.options.map((o, idx) =>
                            idx === i ? { ...o, text: e.target.value } : o
                          ),
                        })
                      }
                      placeholder={`Option ${opt.label}`}
                    />
                  </div>
                ))}
              </div>
            )}

            {form.questionType === 'TRUE_FALSE' && (
              <div className="space-y-1">
                <Label>Correct Answer</Label>
                <SelectNative
                  value={form.correctAnswer || 'True'}
                  onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
                >
                  <option value="True">True</option>
                  <option value="False">False</option>
                </SelectNative>
              </div>
            )}

            {form.questionType === 'NUMERICAL' && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label>Exact Answer Value *</Label>
                  <Input
                    value={form.correctAnswer}
                    onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
                    placeholder="e.g., 120"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Tolerance (±)</Label>
                  <Input
                    type="number"
                    step="any"
                    value={form.answerTolerance}
                    onChange={(e) => setForm({ ...form, answerTolerance: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Unit</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="ms, ns, MB, hosts..."
                  />
                </div>
              </div>
            )}

            {(form.questionType === 'FILL_BLANK' ||
              form.questionType === 'SHORT_ANSWER' ||
              form.questionType === 'ESSAY') && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label>
                    {form.questionType === 'FILL_BLANK'
                      ? 'Correct Answer (separate alternatives with | )'
                      : 'Reference / Model Answer'}
                  </Label>
                  <Textarea
                    value={form.correctAnswer}
                    onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
                    className="min-h-[64px]"
                  />
                </div>
                {(form.questionType === 'SHORT_ANSWER' || form.questionType === 'ESSAY') && (
                  <div className="space-y-1">
                    <Label>Rubric Keywords (comma-separated for automated grading)</Label>
                    <Input
                      value={form.rubricKeywords}
                      onChange={(e) => setForm({ ...form, rubricKeywords: e.target.value })}
                      placeholder="ownership, signaling, deadlock"
                    />
                  </div>
                )}
              </div>
            )}

            {form.questionType === 'MATCHING' && (
              <div className="space-y-2 rounded-lg border border-border p-3 bg-secondary/25">
                <div className="flex items-center justify-between">
                  <Label>Matching Pairs</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setForm({ ...form, matchingPairs: [...form.matchingPairs, { left: '', right: '' }] })
                    }
                  >
                    + Add pair
                  </Button>
                </div>
                {form.matchingPairs.map((pair, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Prompt / Term"
                      value={pair.left}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          matchingPairs: form.matchingPairs.map((p, idx) =>
                            idx === i ? { ...p, left: e.target.value } : p
                          ),
                        })
                      }
                    />
                    <Input
                      placeholder="Matching definition"
                      value={pair.right}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          matchingPairs: form.matchingPairs.map((p, idx) =>
                            idx === i ? { ...p, right: e.target.value } : p
                          ),
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <Label>Explanation</Label>
              <Textarea
                value={form.explanation}
                onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                placeholder="Explain why the answer is correct and any common pitfalls..."
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Hint 1 (Subtle clue)</Label>
                <Input value={form.hint1} onChange={(e) => setForm({ ...form, hint1: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Hint 2 (Concept direction)</Label>
                <Input value={form.hint2} onChange={(e) => setForm({ ...form, hint2: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Hint 3 (Strong clue)</Label>
                <Input value={form.hint3} onChange={(e) => setForm({ ...form, hint3: e.target.value })} />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Tags (comma-separated)</Label>
              <Input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="scheduling, midterm, calculation"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingId ? 'Update Question' : 'Save Question'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk JSON Import */}
      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent
          title="Bulk Import Questions (JSON)"
          description="Paste an array of structured question objects to insert into your Question Bank."
        >
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Target Course</Label>
              <SelectNative value={bulkCourseId} onChange={(e) => setBulkCourseId(e.target.value)}>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div className="space-y-1">
              <Label>JSON Payload</Label>
              <Textarea
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                className="min-h-[220px] font-mono text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setBulkOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleBulkImport}>Import Questions</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Question?"
        description="This will remove the question from your bank and any exam snapshots referencing it."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
