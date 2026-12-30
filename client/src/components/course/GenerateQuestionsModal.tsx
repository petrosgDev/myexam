import React, { useEffect, useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  Label,
  Textarea,
} from '@/components/ui/primitives';
import { QUESTION_TYPE_LABELS } from '@/lib/utils';
import type { QuestionType } from '@/types';

interface GeneratedDraft {
  questionText: string;
  questionType: QuestionType;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
  options?: Array<{ label: string; text: string; isCorrect: boolean; explanation?: string }>;
  correctAnswer?: string | null;
  explanation?: string | null;
  explanationMeta?: Record<string, unknown> | null;
  hints?: Array<{ level: number; content: string }>;
  tags?: string[];
}

const SELECTABLE_TYPES: QuestionType[] = ['MCQ', 'FILL_BLANK', 'TRUE_FALSE', 'SHORT_ANSWER'];

export function GenerateQuestionsModal({
  open,
  onOpenChange,
  courseId,
  chapterId,
  chapterTitle,
  hasNotes,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  hasNotes: boolean;
  onSaved: () => void;
}) {
  const [prompt, setPrompt] = useState('');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState<'MIXED' | 'EASY' | 'MEDIUM' | 'HARD'>('MIXED');
  const [types, setTypes] = useState<QuestionType[]>(['MCQ']);
  const [useChapterNotes, setUseChapterNotes] = useState(hasNotes);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drafts, setDrafts] = useState<GeneratedDraft[]>([]);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [modelUsed, setModelUsed] = useState<string | null>(null);

  useEffect(() => {
    setUseChapterNotes(hasNotes);
  }, [hasNotes, chapterId]);

  const toggleType = (t: QuestionType) => {
    setTypes((prev) =>
      prev.includes(t) ? (prev.length > 1 ? prev.filter((x) => x !== t) : prev) : [...prev, t]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setGenerating(true);
    setDrafts([]);
    setSelected({});
    try {
      const res = await api.post<{
        questions: GeneratedDraft[];
        summaryNotes: string;
        providerUsed: string;
        model: string;
      }>(`/courses/${courseId}/chapters/${chapterId}/generate-questions`, {
        prompt: prompt.trim(),
        count,
        questionTypes: types,
        difficulty,
        useChapterNotes,
      });
      setDrafts(res.questions);
      setModelUsed(`${res.providerUsed} · ${res.model}`);
      const allOn: Record<number, boolean> = {};
      res.questions.forEach((_, i) => {
        allOn[i] = true;
      });
      setSelected(allOn);
      toast.success(`Generated ${res.questions.length} questions with Gemini`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const selectedList = drafts.filter((_, i) => selected[i]);

  const handleSave = async () => {
    if (selectedList.length === 0) return;
    setSaving(true);
    try {
      await api.post('/questions/bulk-import', {
        courseId,
        questions: selectedList.map((q) => ({
          chapterId,
          questionText: q.questionText,
          questionType: q.questionType,
          difficulty: q.difficulty,
          marks: q.marks || (q.questionType === 'SHORT_ANSWER' ? 3 : 1),
          correctAnswer: q.correctAnswer ?? null,
          explanation: q.explanation ?? null,
          explanationMetaJson: q.explanationMeta ?? null,
          answerProvenance: 'AI_GENERATED_UNVERIFIED',
          tags: Array.from(new Set([...(q.tags || []), 'gemini-generated'])),
          options:
            q.questionType === 'MCQ' && q.options?.length
              ? q.options.map((o) => ({
                  label: o.label,
                  text: o.text,
                  isCorrect: Boolean(o.isCorrect),
                  explanation: o.explanation,
                }))
              : undefined,
          hints: q.hints?.slice(0, 3).map((h, i) => ({
            level: h.level || i + 1,
            content: h.content,
            isAiGenerated: true,
          })),
        })),
      });
      toast.success(`Saved ${selectedList.length} questions to ${chapterTitle}`);
      setDrafts([]);
      setPrompt('');
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save questions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={`Generate Questions — ${chapterTitle}`} className="max-w-3xl max-h-[88vh] overflow-y-auto">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Prompt</Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Create hard exam questions on Banker's Algorithm and SRTF scheduling with step-by-step math explanations..."
              className="min-h-[90px] text-sm"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>How many questions?</Label>
              <div className="flex flex-wrap gap-1.5">
                {[5, 10, 15, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold border transition-all ${
                      count === n
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Difficulty</Label>
              <div className="flex flex-wrap gap-1.5">
                {(['MIXED', 'EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border capitalize transition-all ${
                      difficulty === d
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {d.toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Question Types</Label>
            <div className="flex flex-wrap gap-1.5">
              {SELECTABLE_TYPES.map((t) => {
                const on = types.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleType(t)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold border transition-all ${
                      on
                        ? 'border-[#F4BE0B] bg-[#F4BE0B] text-[#111315]'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {QUESTION_TYPE_LABELS[t]}
                  </button>
                );
              })}
            </div>
          </div>

          {hasNotes && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useChapterNotes}
                onChange={(e) => setUseChapterNotes(e.target.checked)}
                className="rounded border-border accent-[#F4BE0B]"
              />
              Use this chapter&apos;s study notes as reference (matches exact lecture wording)
            </label>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-mono text-muted-foreground">
              {modelUsed ? `Powered by ${modelUsed}` : 'Gemini AI · Review before saving'}
            </span>
            <Button type="submit" variant="gold" className="rounded-full px-5" disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? 'Generating...' : 'Generate Questions'}
            </Button>
          </div>
        </form>

        {/* Preview Generated Questions before Saving */}
        {drafts.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">
                Review ({selectedList.length} of {drafts.length} selected)
              </p>
              <Button
                variant="gold"
                size="sm"
                className="rounded-full px-5"
                disabled={saving || selectedList.length === 0}
                onClick={handleSave}
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                Save {selectedList.length} to Chapter
              </Button>
            </div>

            <div className="space-y-2.5 max-h-[38vh] overflow-y-auto pr-1">
              {drafts.map((q, i) => {
                const isOn = Boolean(selected[i]);
                return (
                  <div
                    key={i}
                    onClick={() => setSelected((prev) => ({ ...prev, [i]: !prev[i] }))}
                    className={`cursor-pointer rounded-xl border p-3.5 text-sm transition-all ${
                      isOn ? 'border-[#F4BE0B] bg-[#FFFBEF] dark:bg-[#F4BE0B]/10' : 'border-border bg-card opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-foreground leading-snug">
                        {i + 1}. {q.questionText}
                      </p>
                      <Badge variant="secondary" className="shrink-0 text-[10px]">
                        {QUESTION_TYPE_LABELS[q.questionType]}
                      </Badge>
                    </div>
                    {q.options && q.options.length > 0 && (
                      <div className="mt-2 grid sm:grid-cols-2 gap-1 text-xs text-muted-foreground">
                        {q.options.map((o) => (
                          <span key={o.label} className={o.isCorrect ? 'font-semibold text-emerald-700 dark:text-emerald-400' : ''}>
                            {o.label}. {o.text}
                          </span>
                        ))}
                      </div>
                    )}
                    {q.correctAnswer && q.questionType !== 'MCQ' && (
                      <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        Answer: {q.correctAnswer}
                      </p>
                    )}
                    {q.explanation && (
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{q.explanation}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
