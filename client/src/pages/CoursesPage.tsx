import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  Edit3,
  FolderPlus,
  History,
  Plus,
  Tag,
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
  Dialog,
  DialogContent,
  Input,
  Label,
  Progress,
  Textarea,
} from '@/components/ui/primitives';
import { EmptyState, ErrorBanner, LoadingScreen, ModeBadge } from '@/components/common/Badges';
import { formatDate } from '@/lib/utils';
import type { Course } from '@/types';

const COURSE_COLORS = ['#2563eb', '#0891b2', '#059669', '#7c3aed', '#d97706', '#dc2626', '#4f46e5', '#0d9488'];

export function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [form, setForm] = useState({ title: '', code: '', description: '', color: '#2563eb', targetScore: 80 });

  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newTopicInputs, setNewTopicInputs] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'course' | 'chapter' | 'topic'; id: string; label: string } | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ courses: Course[] }>('/courses');
      setCourses(res.courses);
      if (!selectedId && res.courses.length > 0) setSelectedId(res.courses[0].id);
      if (selectedId && !res.courses.some((c) => c.id === selectedId)) {
        setSelectedId(res.courses[0]?.id ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const selectedCourse = courses.find((c) => c.id === selectedId) ?? null;

  const openCreateCourse = () => {
    setEditingCourse(null);
    setForm({ title: '', code: '', description: '', color: COURSE_COLORS[courses.length % COURSE_COLORS.length], targetScore: 80 });
    setCourseModalOpen(true);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setForm({
      title: c.title,
      code: c.code || '',
      description: c.description || '',
      color: c.color,
      targetScore: c.targetScore,
    });
    setCourseModalOpen(true);
  };

  const saveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await api.patch(`/courses/${editingCourse.id}`, form);
        toast.success('Course updated');
      } else {
        const res = await api.post<{ course: Course }>('/courses', form);
        setSelectedId(res.course.id);
        toast.success('Course created');
      }
      setCourseModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save course');
    }
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !newChapterTitle.trim()) return;
    try {
      await api.post(`/courses/${selectedCourse.id}/chapters`, { title: newChapterTitle.trim() });
      setNewChapterTitle('');
      toast.success('Chapter added');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add chapter');
    }
  };

  const handleAddTopic = async (chapterId: string) => {
    const title = (newTopicInputs[chapterId] || '').trim();
    if (!title) return;
    try {
      await api.post(`/courses/chapters/${chapterId}/topics`, { title });
      setNewTopicInputs((prev) => ({ ...prev, [chapterId]: '' }));
      toast.success('Topic added');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add topic');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'course') await api.del(`/courses/${deleteTarget.id}`);
      if (deleteTarget.type === 'chapter') await api.del(`/courses/chapters/${deleteTarget.id}`);
      if (deleteTarget.type === 'topic') await api.del(`/courses/topics/${deleteTarget.id}`);
      toast.success(`${deleteTarget.type} deleted`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  if (loading) return <LoadingScreen label="Loading courses..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#B8860B] dark:text-[#F4BE0B]">
            Academic Structure
          </p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">My Courses</h1>
        </div>
        <Button variant="gold" size="sm" className="rounded-full px-5" onClick={openCreateCourse}>
          <Plus className="h-4 w-4" /> New Course
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Create your university courses to organize chapters, topics, questions, and exam histories."
          actionLabel="Create First Course"
          onAction={openCreateCourse}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          {/* Course List */}
          <div className="space-y-2.5">
            {courses.map((c) => {
              const active = c.id === selectedId;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-foreground bg-card shadow-sm ring-1 ring-foreground/10'
                      : 'border-border bg-card hover:border-foreground/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{c.title}</p>
                        {c.code && (
                          <p className="font-mono text-[10px] text-muted-foreground">{c.code}</p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 text-muted-foreground ${active ? 'text-primary' : ''}`} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{c.stats?.totalChapters ?? 0} chapters · {c.stats?.totalQuestions ?? 0} questions</span>
                    <span className="font-mono font-semibold text-foreground">
                      {c.stats?.averageScore !== null && c.stats?.averageScore !== undefined
                        ? `${c.stats.averageScore}%`
                        : '—'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Course Detail */}
          {selectedCourse && (
            <div className="space-y-5">
              <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: selectedCourse.color }}
                      />
                      {selectedCourse.code && <Badge variant="outline">{selectedCourse.code}</Badge>}
                    </div>
                    <CardTitle className="text-xl font-display">{selectedCourse.title}</CardTitle>
                    {selectedCourse.description && (
                      <CardDescription>{selectedCourse.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => openEditCourse(selectedCourse)}>
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setDeleteTarget({ type: 'course', id: selectedCourse.id, label: selectedCourse.title })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-4 pt-1">
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-[11px] text-muted-foreground">Questions</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums">
                      {selectedCourse.stats?.totalQuestions ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-[11px] text-muted-foreground">Chapters</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums">
                      {selectedCourse.stats?.totalChapters ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-[11px] text-muted-foreground">Average Score</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums">
                      {selectedCourse.stats?.averageScore !== null &&
                      selectedCourse.stats?.averageScore !== undefined
                        ? `${selectedCourse.stats.averageScore}%`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-[11px] text-muted-foreground">Target Score</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums">
                      {selectedCourse.targetScore}%
                    </p>
                  </div>
                  {selectedCourse.stats?.averageScore !== null &&
                    selectedCourse.stats?.averageScore !== undefined && (
                      <div className="sm:col-span-4 space-y-1">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Progress toward target ({selectedCourse.targetScore}%)</span>
                          <span className="font-mono">{selectedCourse.stats.averageScore}%</span>
                        </div>
                        <Progress
                          value={Math.min(100, (selectedCourse.stats.averageScore / selectedCourse.targetScore) * 100)}
                        />
                      </div>
                    )}
                </CardContent>
              </Card>

              {/* Chapters & Topics */}
              <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Chapters & Topics</CardTitle>
                    <CardDescription>Question counts reflect real database records per chapter.</CardDescription>
                  </div>
                  <form onSubmit={handleAddChapter} className="flex items-center gap-2">
                    <Input
                      placeholder="New chapter title..."
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      className="h-8 w-48 text-xs"
                    />
                    <Button type="submit" size="sm" variant="secondary">
                      <FolderPlus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </form>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedCourse.chapters.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No chapters added yet. Create your first chapter above.
                    </p>
                  ) : (
                    selectedCourse.chapters.map((ch) => (
                      <div key={ch.id} className="rounded-lg border border-border bg-secondary/25 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{ch.title}</span>
                            <Badge variant="outline">{ch._count?.questions ?? 0} questions</Badge>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/questions?courseId=${selectedCourse.id}&chapterId=${ch.id}`)}
                            >
                              View Qs
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteTarget({ type: 'chapter', id: ch.id, label: ch.title })}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {ch.topics.map((t) => (
                            <span
                              key={t.id}
                              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[11px]"
                            >
                              <Tag className="h-3 w-3 text-muted-foreground" />
                              <span>{t.title}</span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                ({t._count?.questions ?? 0})
                              </span>
                              <button
                                onClick={() => setDeleteTarget({ type: 'topic', id: t.id, label: t.title })}
                                className="text-muted-foreground hover:text-destructive ml-0.5"
                                title="Delete topic"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                          <div className="flex items-center gap-1">
                            <Input
                              placeholder="Add topic..."
                              value={newTopicInputs[ch.id] || ''}
                              onChange={(e) =>
                                setNewTopicInputs((prev) => ({ ...prev, [ch.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleAddTopic(ch.id);
                                }
                              }}
                              className="h-7 w-32 text-[11px]"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-[11px]"
                              onClick={() => handleAddTopic(ch.id)}
                            >
                              + Topic
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Course Exam History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" /> Examination History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedCourse.recentHistory || selectedCourse.recentHistory.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      No exams completed for this course yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {selectedCourse.recentHistory.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => navigate(`/results/${h.attemptId}`)}
                          className="flex w-full items-center justify-between py-2.5 px-2 -mx-2 rounded-lg hover:bg-secondary/40 text-left text-xs"
                        >
                          <div>
                            <p className="font-medium text-sm">{h.examTitle}</p>
                            <p className="text-muted-foreground">{formatDate(h.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <ModeBadge mode={h.mode} />
                            <span
                              className={`font-mono font-semibold text-sm ${
                                h.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {h.percentage}%
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Course Dialog */}
      <Dialog open={courseModalOpen} onOpenChange={setCourseModalOpen}>
        <DialogContent
          title={editingCourse ? 'Edit Course' : 'Create Course'}
          description="Organize your chapters, topics, and examinations under a course."
        >
          <form onSubmit={saveCourse} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <div className="space-y-1.5">
                <Label>Course Title *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Operating Systems"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Course Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="CS301"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Key syllabus areas covered in this course..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Accent Color</Label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {COURSE_COLORS.map((color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setForm({ ...form, color })}
                      className={`h-7 w-7 rounded-full border-2 transition-transform ${
                        form.color === color ? 'border-foreground scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Target Score (%)</Label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={form.targetScore}
                  onChange={(e) => setForm({ ...form, targetScore: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCourseModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingCourse ? 'Save Changes' : 'Create Course'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.type}?`}
        description={`Are you sure you want to delete "${deleteTarget?.label}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
