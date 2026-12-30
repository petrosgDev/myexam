import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  Input,
  Label,
  Progress,
  SelectNative,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@/components/ui/primitives';
import { DifficultyBadge, EmptyState, ErrorBanner, LoadingScreen } from '@/components/common/Badges';
import { formatDate } from '@/lib/utils';
import type { Course, Flashcard, Question } from '@/types';

interface WrongAnswerItem {
  question: Question;
  missCount: number;
  lastMissedAt: string | null;
  lastExamTitle: string;
  lastFeedback: string | null;
  hasFlashcard: boolean;
}

interface TopicGroup {
  courseId: string;
  courseTitle: string;
  color: string;
  chapterTitle: string;
  topicTitle: string;
  questionCount: number;
  savedDifficultCount: number;
  mastery: number | null;
  questionIds: string[];
}

export function RevisionCenterPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswerItem[]>([]);
  const [difficult, setDifficult] = useState<Question[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [topics, setTopics] = useState<TopicGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active flashcard review session state
  const [reviewIdx, setReviewIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newCard, setNewCard] = useState({ courseId: '', front: '', back: '', hint: '' });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, wRes, dRes, fRes, tRes] = await Promise.all([
        api.get<{ courses: Course[] }>('/courses'),
        api.get<{ items: WrongAnswerItem[] }>('/revision/wrong-answers'),
        api.get<{ items: Question[] }>('/revision/difficult'),
        api.get<{ flashcards: Flashcard[] }>('/revision/flashcards'),
        api.get<{ groups: TopicGroup[] }>('/revision/topics'),
      ]);
      setCourses(cRes.courses);
      setWrongAnswers(wRes.items);
      setDifficult(dRes.items);
      setFlashcards(fRes.flashcards);
      setTopics(tRes.groups);
      if (!newCard.courseId && cRes.courses[0]) {
        setNewCard((prev) => ({ ...prev, courseId: cRes.courses[0].id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load revision center');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const dueCards = flashcards.filter((c) => new Date(c.nextReviewAt).getTime() <= Date.now());
  const activeCard = dueCards[reviewIdx] ?? null;

  const rateCard = async (quality: number) => {
    if (!activeCard) return;
    try {
      await api.post(`/revision/flashcards/${activeCard.id}/review`, { quality });
      toast.success(
        quality < 3 ? 'Scheduled for short re-review (1 day)' : 'Spaced repetition interval updated'
      );
      setFlipped(false);
      setShowHint(false);
      setReviewIdx(0);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not record review');
    }
  };

  const convertToCard = async (questionId: string) => {
    try {
      await api.post(`/revision/flashcards/from-question/${questionId}`);
      toast.success('Converted question into flashcard');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not convert question');
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/revision/flashcards', newCard);
      toast.success('Flashcard created');
      setCreateOpen(false);
      setNewCard({ courseId: courses[0]?.id || '', front: '', back: '', hint: '' });
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create flashcard');
    }
  };

  const deleteCard = async (id: string) => {
    try {
      await api.del(`/revision/flashcards/${id}`);
      toast.success('Flashcard deleted');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const startQuickTopicSession = async (group: TopicGroup) => {
    try {
      const res = await api.post<{ exam: { id: string } }>('/exams', {
        title: `Quick Revision: ${group.topicTitle}`,
        courseId: group.courseId,
        mode: 'LEARNING',
        numberOfQuestions: group.questionIds.length,
        durationMinutes: Math.max(10, group.questionIds.length * 3),
        specificQuestionIds: group.questionIds,
      });
      const started = await api.post<{ attempt: { id: string } }>(`/exams/${res.exam.id}/start`);
      navigate(`/workspace/${started.attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not launch revision session');
    }
  };

  if (loading) return <LoadingScreen label="Loading revision center..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#B8860B] dark:text-[#F4BE0B]">
            Active Recall & Spaced Repetition
          </p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">Revision Center</h1>
        </div>
        <Button variant="gold" size="sm" className="rounded-full px-5" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Flashcard
        </Button>
      </div>

      <Tabs defaultValue="flashcards">
        <TabsList>
          <TabsTrigger value="flashcards">
            Spaced Repetition ({dueCards.length} due)
          </TabsTrigger>
          <TabsTrigger value="wrong">Wrong Answers ({wrongAnswers.length})</TabsTrigger>
          <TabsTrigger value="difficult">Saved Difficult ({difficult.length})</TabsTrigger>
          <TabsTrigger value="topics">Topic Revision ({topics.length})</TabsTrigger>
        </TabsList>

        {/* FLASHCARDS */}
        <TabsContent value="flashcards" className="space-y-5">
          {activeCard ? (
            <Card className="mx-auto max-w-2xl p-6 sm:p-8 space-y-5 shadow-elevated">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">
                  {activeCard.course?.title || 'General'} · Ease {activeCard.easeFactor} · Reps {activeCard.repetitions}
                </span>
                <Badge variant="warning">{dueCards.length} remaining</Badge>
              </div>

              <div
                onClick={() => setFlipped((f) => !f)}
                className="cursor-pointer min-h-[200px] rounded-xl border border-border bg-secondary/35 p-6 flex flex-col items-center justify-center text-center transition-colors hover:border-primary/40"
              >
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                  {flipped ? 'Answer' : 'Prompt (click to reveal)'}
                </p>
                <p className="text-base sm:text-lg font-medium leading-relaxed whitespace-pre-wrap">
                  {flipped ? activeCard.back : activeCard.front}
                </p>
              </div>

              {!flipped && activeCard.hint && (
                <div className="text-center">
                  {showHint ? (
                    <p className="text-xs text-primary bg-accent/40 rounded-lg px-3 py-2 inline-block">
                      Hint: {activeCard.hint}
                    </p>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setShowHint(true)}>
                      Show Hint
                    </Button>
                  )}
                </div>
              )}

              {flipped ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-center text-muted-foreground">
                    Rate your recall (SM-2 schedules the next review interval)
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    <Button variant="destructive" size="sm" onClick={() => rateCard(1)}>
                      Again (1d)
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => rateCard(3)}>
                      Hard
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => rateCard(4)}>
                      Good
                    </Button>
                    <Button variant="success" size="sm" onClick={() => rateCard(5)}>
                      Easy
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="gold" className="w-full rounded-full" onClick={() => setFlipped(true)}>
                  Reveal Answer
                </Button>
              )}
            </Card>
          ) : (
            <EmptyState
              icon={RotateCcw}
              title="All caught up on spaced repetition!"
              description="You have zero flashcards due right now. Convert wrong exam answers or create a new card to keep reinforcing concepts."
              actionLabel="Create Flashcard"
              onAction={() => setCreateOpen(true)}
            />
          )}

          {/* Deck List */}
          {flashcards.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">All Flashcards ({flashcards.length})</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {flashcards.map((fc) => (
                  <Card key={fc.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold leading-relaxed">{fc.front}</p>
                      <button
                        onClick={() => deleteCard(fc.id)}
                        className="text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">{fc.back}</p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/60">
                      <span>{fc.course?.title || 'General'}</span>
                      <span>Next: {formatDate(fc.nextReviewAt)}</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* WRONG ANSWERS */}
        <TabsContent value="wrong" className="space-y-3">
          {wrongAnswers.length === 0 ? (
            <EmptyState
              icon={XCircle}
              title="No missed questions yet"
              description="Incorrect answers from your submitted exams will automatically appear here for targeted review."
            />
          ) : (
            wrongAnswers.map((item) => (
              <Card key={item.question.id} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">Missed {item.missCount}×</Badge>
                    <DifficultyBadge difficulty={item.question.difficulty} />
                    <span className="text-[11px] text-muted-foreground">
                      {item.question.course.title} · {item.lastExamTitle}
                    </span>
                  </div>
                  {item.hasFlashcard ? (
                    <Badge variant="success">In Flashcards</Badge>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => convertToCard(item.question.id)}>
                      <Layers className="h-3.5 w-3.5" /> Convert to Flashcard
                    </Button>
                  )}
                </div>
                <p className="text-sm font-medium">{item.question.questionText}</p>
                {item.question.explanation && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.question.explanation}</p>
                )}
              </Card>
            ))
          )}
        </TabsContent>

        {/* SAVED DIFFICULT */}
        <TabsContent value="difficult" className="space-y-3">
          {difficult.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No bookmarked difficult questions"
              description="Bookmark challenging questions from the Question Bank or inside an exam workspace."
            />
          ) : (
            difficult.map((q) => (
              <Card key={q.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={q.difficulty} />
                    <span className="text-[11px] text-muted-foreground">
                      {q.course.title} {q.topic ? `· ${q.topic.title}` : ''}
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => convertToCard(q.id)}>
                    <Layers className="h-3.5 w-3.5" /> Add Flashcard
                  </Button>
                </div>
                <p className="text-sm font-medium">{q.questionText}</p>
              </Card>
            ))
          )}
        </TabsContent>

        {/* TOPIC REVISION */}
        <TabsContent value="topics" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((g) => (
            <Card key={`${g.courseId}:${g.chapterTitle}:${g.topicTitle}`} className="p-4 space-y-3">
              <div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.color }} />
                  <span>{g.courseTitle}</span>
                </div>
                <p className="mt-1 font-semibold text-sm">{g.topicTitle}</p>
                <p className="text-[11px] text-muted-foreground">
                  {g.chapterTitle} · {g.questionCount} question(s)
                </p>
              </div>
              {g.mastery !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Mastery</span>
                    <span className="font-mono font-semibold">{g.mastery}%</span>
                  </div>
                  <Progress value={g.mastery} />
                </div>
              )}
              <Button variant="outline" size="sm" className="w-full" onClick={() => startQuickTopicSession(g)}>
                <Play className="h-3.5 w-3.5" /> Quick Revision Session
              </Button>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* New Flashcard Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Create Flashcard" description="Add a concept card to your spaced repetition queue.">
          <form onSubmit={handleCreateCard} className="space-y-3">
            <div className="space-y-1">
              <Label>Course</Label>
              <SelectNative
                value={newCard.courseId}
                onChange={(e) => setNewCard({ ...newCard, courseId: e.target.value })}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div className="space-y-1">
              <Label>Front (Question / Prompt) *</Label>
              <Textarea
                value={newCard.front}
                onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Back (Answer / Key Explanation) *</Label>
              <Textarea
                value={newCard.back}
                onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Optional Hint</Label>
              <Input
                value={newCard.hint}
                onChange={(e) => setNewCard({ ...newCard, hint: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Flashcard</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
