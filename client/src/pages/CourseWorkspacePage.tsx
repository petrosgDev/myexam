import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, ClipboardCheck, FolderOpen, Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Button,
  Dialog,
  DialogContent,
  Input,
  Label,
} from '@/components/ui/primitives';
import { EmptyState, ErrorBanner, LoadingScreen } from '@/components/common/Badges';
import { InteractiveNoteViewer } from '@/components/course/InteractiveNoteViewer';
import { ExamPracticePlayer } from '@/components/course/ExamPracticePlayer';
import { CourseFilesPanel } from '@/components/course/CourseFilesPanel';
import { GenerateQuestionsModal } from '@/components/course/GenerateQuestionsModal';
import type { Course, Question } from '@/types';

function shortChapterLabel(title: string): string {
  return title
    .replace(/^Chapter\s+/i, 'Ch ')
    .replace(/:\s*Operating System and Systems Programming/i, ' · Intro')
    .replace(/:\s*Processes and Process Management\s*\(Part I\)/i, ' · Processes')
    .replace(/:\s*CPU Scheduling and Deadlock\s*\(Part II\)/i, ' · Scheduling')
    .replace(/:\s*Memory Management/i, ' · Memory')
    .replace(/:\s*Device Management/i, ' · Devices')
    .replace(/:\s*File Systems/i, ' · File Systems')
    .replace(/:\s*Systems Programming/i, ' · Sys Prog')
    .replace(/:\s*Security and Protection/i, ' · Security')
    .replace(/:\s*Introduction\s*[—–-]\s*Data Communications/i, ' · Intro')
    .replace(/:\s*Data Communication\s*&\s*Transmission/i, ' · Transmission')
    .replace(/:\s*Network Models and Protocols/i, ' · OSI & TCP/IP')
    .replace(/:\s*Physical and Data Link Layer Concepts/i, ' · Phys & DLL')
    .replace(/:\s*Network Layer Introduction to IP Addressing/i, ' · IP & Routing')
    .replace(/:\s*Transport Layer and Application Protocols/i, ' · Transport')
    .replace(/:\s*Network Design Methodology and Hierarchical Design/i, ' · Design')
    .replace(/:\s*Basic System and Network Administration Concepts/i, ' · Sys Admin');
}

export function CourseWorkspacePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const parseTab = (raw: string | null): 'notes' | 'practice' | 'files' =>
    raw === 'practice' ? 'practice' : raw === 'files' ? 'files' : 'notes';
  const [tab, setTab] = useState<'notes' | 'practice' | 'files'>(parseTab(searchParams.get('tab')));
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addChapterOpen, setAddChapterOpen] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [genOpen, setGenOpen] = useState(false);

  const reloadQuestions = () => {
    if (!courseId || !selectedChapterId) return;
    setQuestionsLoading(true);
    api
      .get<{ questions: Question[] }>(
        `/courses/${courseId}/practice-questions?chapterId=${encodeURIComponent(selectedChapterId)}`
      )
      .then((res) => setQuestions(res.questions))
      .catch(() => {})
      .finally(() => setQuestionsLoading(false));
  };

  const loadCourse = async (keepChapterId?: string) => {
    if (!courseId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ course: Course }>(`/courses/${courseId}`);
      setCourse(res.course);
      const target =
        res.course.chapters.find((c) => c.id === keepChapterId) ||
        res.course.chapters.find((c) => c.id === searchParams.get('chapterId')) ||
        res.course.chapters[0];
      setSelectedChapterId(target?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTab(parseTab(searchParams.get('tab')));
    void loadCourse();
  }, [courseId]);

  useEffect(() => {
    if (!courseId || !selectedChapterId) {
      setQuestions([]);
      return;
    }
    let cancelled = false;
    setQuestions([]);
    setQuestionsLoading(true);
    api
      .get<{ questions: Question[] }>(
        `/courses/${courseId}/practice-questions?chapterId=${encodeURIComponent(selectedChapterId)}`
      )
      .then((res) => {
        if (!cancelled) setQuestions(res.questions);
      })
      .catch(() => {
        if (!cancelled) setQuestions([]);
      })
      .finally(() => {
        if (!cancelled) setQuestionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, selectedChapterId]);

  const switchTab = (next: 'notes' | 'practice' | 'files') => {
    setTab(next);
    const p = new URLSearchParams(searchParams);
    p.set('tab', next);
    if (selectedChapterId) p.set('chapterId', selectedChapterId);
    setSearchParams(p, { replace: true });
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !newChapterTitle.trim()) return;
    try {
      const res = await api.post<{ chapter: { id: string } }>(`/courses/${courseId}/chapters`, {
        title: newChapterTitle.trim(),
      });
      toast.success('Chapter added');
      setAddChapterOpen(false);
      setNewChapterTitle('');
      await loadCourse(res.chapter.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add chapter');
    }
  };

  if (loading) return <LoadingScreen label="Loading..." />;
  if (error || !course) return <ErrorBanner message={error || 'Course not found'} onRetry={() => loadCourse()} />;

  const activeChapter = course.chapters.find((c) => c.id === selectedChapterId) ?? course.chapters[0];
  const activeNote = activeChapter?.notes?.[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Slim Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-[28px] font-extrabold tracking-tight text-foreground">
          {course.title}
        </h1>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => switchTab('notes')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === 'notes'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Notes
            </button>
            <button
              type="button"
              onClick={() => switchTab('practice')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === 'practice'
                  ? 'bg-[#F4BE0B] text-[#111315]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Practice
            </button>
            <button
              type="button"
              onClick={() => switchTab('files')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === 'files'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FolderOpen className="h-3.5 w-3.5" /> Files
              {(activeChapter?._count?.documents ?? 0) > 0 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                    tab === 'files' ? 'bg-[#F4BE0B] text-[#111315]' : 'bg-secondary text-foreground/80'
                  }`}
                >
                  {activeChapter?._count?.documents}
                </span>
              )}
            </button>
          </div>
          {course.chapters.length > 0 && activeChapter && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3.5"
              onClick={() => setGenOpen(true)}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C68E00] dark:text-[#F4BE0B]" /> Generate
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            title="Add chapter"
            onClick={() => setAddChapterOpen(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {course.chapters.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`No chapters in ${course.title} yet`}
          description="Add a chapter to get started with notes, exam practice, and files."
          actionLabel="Add Chapter"
          onAction={() => setAddChapterOpen(true)}
        />
      ) : (
        <>
          {/* Compact Single-Line Chapter Pills — every chapter has Notes + Practice + Files */}
          <div className="flex flex-wrap items-center gap-2">
            {course.chapters.map((ch) => {
              const active = ch.id === activeChapter?.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedChapterId(ch.id);
                    const p = new URLSearchParams(searchParams);
                    p.set('chapterId', ch.id);
                    setSearchParams(p, { replace: true });
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all border ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {shortChapterLabel(ch.title)}
                </button>
              );
            })}
          </div>

          {tab === 'files' && activeChapter ? (
            <CourseFilesPanel
              key={activeChapter.id}
              courseId={course.id}
              courseTitle={course.title}
              chapterId={activeChapter.id}
              chapterTitle={activeChapter.title}
              onFilesChanged={() => loadCourse(activeChapter.id)}
            />
          ) : tab === 'notes' ? (
            activeNote && activeChapter ? (
              <InteractiveNoteViewer
                key={activeChapter.id}
                note={activeNote}
                chapterId={activeChapter.id}
                chapterTitle={activeChapter.title}
                onStartPractice={() => switchTab('practice')}
              />
            ) : (
              <EmptyState
                icon={BookOpen}
                title="No notes yet"
                description="Switch to Practice or Files for this chapter."
              />
            )
          ) : questionsLoading ? (
            <LoadingScreen label="Loading questions..." />
          ) : (
            <ExamPracticePlayer
              key={activeChapter?.id || 'empty'}
              questions={questions}
              chapterTitle={activeChapter?.title || course.title}
            />
          )}
        </>
      )}

      <Dialog open={addChapterOpen} onOpenChange={setAddChapterOpen}>
        <DialogContent title={`Add Chapter — ${course.title}`} className="max-w-md">
          <form onSubmit={handleAddChapter} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Chapter Title</Label>
              <Input
                value={newChapterTitle}
                onChange={(e) => setNewChapterTitle(e.target.value)}
                placeholder="e.g., Chapter 1: Introduction"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setAddChapterOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" className="rounded-full px-5">
                Add
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {activeChapter && (
        <GenerateQuestionsModal
          open={genOpen}
          onOpenChange={setGenOpen}
          courseId={course.id}
          chapterId={activeChapter.id}
          chapterTitle={activeChapter.title}
          hasNotes={Boolean(activeNote)}
          onSaved={() => {
            reloadQuestions();
            void loadCourse(activeChapter.id);
            switchTab('practice');
          }}
        />
      )}
    </div>
  );
}
