import React from 'react';
import {
  AlertCircle,
  BookMarked,
  Calculator,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { AnswerProvenance, ExplanationMeta } from '@/types';
import { ProvenanceBadge } from '@/components/common/Badges';

export function ExplanationPanel({
  explanation,
  explanationMeta,
  correctAnswer,
  sourceExcerpt,
  provenance,
  unit,
}: {
  explanation?: string | null;
  explanationMeta?: ExplanationMeta | null;
  correctAnswer?: string | null;
  sourceExcerpt?: string | null;
  provenance: AnswerProvenance;
  unit?: string | null;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-secondary/45 p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Lightbulb className="h-4 w-4 text-[#D49B00]" />
          Detailed Explanation
        </div>
        <ProvenanceBadge provenance={provenance} />
      </div>

      {correctAnswer && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">Correct answer:</strong>{' '}
            <span className="font-mono">{correctAnswer}{unit ? ` ${unit}` : ''}</span>
          </span>
        </div>
      )}

      {explanation && (
        <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">{explanation}</p>
      )}

      {explanationMeta?.whyCorrect && (
        <div className="space-y-1">
          <p className="font-semibold text-foreground">Why this answer is correct</p>
          <p className="text-muted-foreground leading-relaxed">{explanationMeta.whyCorrect}</p>
        </div>
      )}

      {explanationMeta?.calculation && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Calculator className="h-3.5 w-3.5 text-[#D49B00]" />
            Step-by-Step Calculation
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Given</span>
              <p className="font-mono text-[11px]">{explanationMeta.calculation.given}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Required</span>
              <p className="font-mono text-[11px]">{explanationMeta.calculation.required}</p>
            </div>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Formula</span>
            <p className="rounded bg-secondary px-2 py-1 font-mono text-[11px]">{explanationMeta.calculation.formula}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Substitution</span>
            <p className="font-mono text-[11px]">{explanationMeta.calculation.substitution}</p>
          </div>
          {explanationMeta.calculation.steps.length > 0 && (
            <ul className="space-y-1 border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
              {explanationMeta.calculation.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          )}
          <div className="border-t border-border pt-2 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Final Answer: {explanationMeta.calculation.finalAnswer}
          </div>
        </div>
      )}

      {explanationMeta?.whyOthersIncorrect && explanationMeta.whyOthersIncorrect.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-semibold text-foreground">Why other options are incorrect</p>
          <ul className="space-y-1">
            {explanationMeta.whyOthersIncorrect.map((item, i) => (
              <li key={i} className="rounded-md bg-card px-2.5 py-1.5 border border-border/70">
                <span className="font-medium text-foreground">{item.option}:</span>{' '}
                <span className="text-muted-foreground">{item.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {explanationMeta?.conceptExplanation && (
        <div className="space-y-1">
          <p className="flex items-center gap-1 font-semibold text-foreground">
            <BookMarked className="h-3.5 w-3.5 text-muted-foreground" /> Concept Explanation
          </p>
          <p className="text-muted-foreground leading-relaxed">{explanationMeta.conceptExplanation}</p>
        </div>
      )}

      {explanationMeta?.practicalExample && (
        <div className="rounded-lg bg-card border border-border/70 px-3 py-2">
          <p className="font-semibold text-foreground mb-0.5">Practical Example</p>
          <p className="text-muted-foreground leading-relaxed">{explanationMeta.practicalExample}</p>
        </div>
      )}

      {explanationMeta?.commonMistakes && explanationMeta.commonMistakes.length > 0 && (
        <div className="space-y-1">
          <p className="flex items-center gap-1 font-semibold text-[#5B21B6] dark:text-[#C4B5FD]">
            <AlertCircle className="h-3.5 w-3.5" /> Common Mistakes
          </p>
          <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
            {explanationMeta.commonMistakes.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {(explanationMeta?.relatedConcepts?.length || explanationMeta?.recommendedRevisionTopic) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
          {explanationMeta?.recommendedRevisionTopic && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F1ECFE] text-[#5B21B6] dark:bg-[#6624D4]/20 dark:text-[#C4B5FD] px-2.5 py-0.5 text-[11px] font-semibold">
              Revise: {explanationMeta.recommendedRevisionTopic}
            </span>
          )}
          {explanationMeta?.relatedConcepts?.map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              <Tag className="h-2.5 w-2.5" /> {c}
            </span>
          ))}
        </div>
      )}

      {sourceExcerpt && (
        <div className="rounded-lg border border-border/70 bg-card px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
            Source Material Excerpt
          </p>
          <p className="italic text-muted-foreground leading-relaxed">{sourceExcerpt}</p>
        </div>
      )}

      {explanationMeta?.provenanceNote && (
        <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Sparkles className="h-3 w-3 shrink-0" /> {explanationMeta.provenanceNote}
        </p>
      )}
    </div>
  );
}
