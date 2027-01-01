import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui/primitives';
import { EXAM_MODE_LABELS, QUESTION_TYPE_LABELS } from '@/lib/utils';
import type { AnswerProvenance, Difficulty, ExamMode, QuestionType } from '@/types';

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const styles =
    difficulty === 'EASY'
      ? 'bg-secondary text-emerald-700 dark:text-emerald-400 border-transparent'
      : difficulty === 'MEDIUM'
        ? 'bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD] border-transparent'
        : 'bg-primary text-primary-foreground border-transparent';
  const label = difficulty.charAt(0) + difficulty.slice(1).toLowerCase();
  return <Badge className={`rounded-full px-2.5 ${styles}`}>{label}</Badge>;
}

export function QuestionTypeBadge({ type }: { type: QuestionType }) {
  return (
    <Badge variant="outline" className="rounded-full px-2.5 bg-card text-muted-foreground">
      {QUESTION_TYPE_LABELS[type] || type}
    </Badge>
  );
}

export function ModeBadge({ mode }: { mode: ExamMode }) {
  const styles =
    mode === 'EXAM_SIMULATION'
      ? 'bg-primary text-primary-foreground border-transparent'
      : mode === 'LEARNING'
        ? 'bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD] border-transparent'
        : mode === 'WEAKNESS'
          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-transparent'
          : 'bg-secondary text-foreground border-transparent';
  return (
    <Badge className={`rounded-full px-2.5 ${styles}`}>
      {EXAM_MODE_LABELS[mode] || mode}
    </Badge>
  );
}

export function ProvenanceBadge({ provenance }: { provenance: AnswerProvenance }) {
  if (provenance === 'VERIFIED_SOURCE') {
    return (
      <Badge
        className="rounded-full px-2.5 border-transparent bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
        title="Extracted from an authoritative source answer key"
      >
        <ShieldCheck className="h-3 w-3" /> Verified
      </Badge>
    );
  }
  if (provenance === 'AI_GENERATED_VERIFIED') {
    return (
      <Badge
        className="rounded-full px-2.5 border-transparent bg-secondary text-foreground"
        title="AI-suggested and manually reviewed/approved"
      >
        <UserCheck className="h-3 w-3" /> AI · Verified
      </Badge>
    );
  }
  if (provenance === 'AI_GENERATED_UNVERIFIED') {
    return (
      <Badge
        className="rounded-full px-2.5 border-transparent bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD]"
        title="AI-generated answer that requires human verification"
      >
        <Sparkles className="h-3 w-3" /> Needs Verify
      </Badge>
    );
  }
  return <Badge variant="secondary" className="rounded-full px-2.5">Manual</Badge>;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] text-muted-foreground leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="gold" size="sm" className="mt-4 rounded-full px-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function LoadingScreen({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-[#6624D4]" />
      <p className="text-xs">{label}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/5 px-5 py-3.5 text-xs text-rose-700 dark:text-rose-300">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" className="rounded-full" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function StatusNotice({
  tone,
  children,
}: {
  tone: 'success' | 'warning';
  children: React.ReactNode;
}) {
  const Icon = tone === 'success' ? CheckCircle2 : AlertTriangle;
  return (
    <div
      className={
        tone === 'success'
          ? 'flex items-start gap-2.5 rounded-xl border-l-[3px] border-emerald-500 bg-secondary/70 px-4 py-3 text-xs text-foreground'
          : 'flex items-start gap-2.5 rounded-xl border-l-[3px] border-[#6624D4] bg-secondary/70 px-4 py-3 text-xs text-foreground'
      }
    >
      <Icon
        className={`h-4 w-4 shrink-0 mt-0.5 ${
          tone === 'success' ? 'text-emerald-600' : 'text-[#6624D4] dark:text-[#C4B5FD]'
        }`}
      />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
