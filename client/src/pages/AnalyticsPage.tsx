import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
  Progress,
} from '@/components/ui/primitives';
import { ErrorBanner, LoadingScreen, ModeBadge } from '@/components/common/Badges';
import { formatDate, formatReadableDuration } from '@/lib/utils';
import type { ExamMode } from '@/types';

interface AnalyticsPayload {
  overview: {
    totalExamsCompleted: number;
    averageScore: number;
    scoreImprovement: number;
    avgTimePerQuestionSec: number;
    avgUtilizationPercent: number;
    totalQuestionsAnswered: number;
    overallAccuracy: number;
    studyStreak: number;
  };
  history: Array<{
    id: string;
    attemptId: string;
    examTitle: string;
    courseTitle: string;
    courseColor: string;
    mode: ExamMode;
    percentage: number;
    finalScore: number;
    maxScore: number;
    passed: boolean;
    timeSpentSeconds: number;
    createdAt: string;
  }>;
  performanceSeries: Array<{ date: string; label: string; score: number }>;
  difficultyPerformance: Array<{ difficulty: string; total: number; correct: number; accuracy: number }>;
  strongestTopics: Array<{ topic: string; course: string; accuracy: number; correct: number; total: number }>;
  weakestTopics: Array<{ topic: string; course: string; courseId: string; accuracy: number; correct: number; total: number }>;
  frequentlyMissedConcepts: Array<{ concept: string; misses: number; total: number; missRate: number }>;
  recommendations: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    description: string;
    actionLabel: string;
    courseId?: string;
    mode: ExamMode;
  }>;
}

export function AnalyticsPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<AnalyticsPayload>('/analytics')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen label="Computing learning analytics..." />;
  if (error || !data) return <ErrorBanner message={error || 'Analytics unavailable'} />;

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
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#B8860B] dark:text-[#F4BE0B]">
          Data-Driven Insights
        </p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">Analytics & Progress</h1>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Average Score</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">{data.overview.averageScore}%</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {data.overview.overallAccuracy}% item accuracy ({data.overview.totalQuestionsAnswered} answered)
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Score Trend</p>
          <p
            className={`mt-1 font-display text-2xl font-bold tabular-nums flex items-center gap-1 ${
              data.overview.scoreImprovement >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {data.overview.scoreImprovement >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            {data.overview.scoreImprovement > 0 ? '+' : ''}
            {data.overview.scoreImprovement}%
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Recent vs earlier exams</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Pace per Question
          </p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">
            {formatReadableDuration(data.overview.avgTimePerQuestionSec)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Avg {data.overview.avgUtilizationPercent}% of timer used
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Completed Exams</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">{data.overview.totalExamsCompleted}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{data.overview.studyStreak}-day active streak</p>
        </Card>
      </div>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <div className="grid gap-3 md:grid-cols-3">
          {data.recommendations.map((rec, i) => (
            <Card key={i} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <Badge
                  variant={rec.priority === 'HIGH' ? 'destructive' : rec.priority === 'MEDIUM' ? 'warning' : 'info'}
                >
                  {rec.priority} Priority
                </Badge>
                <p className="text-sm font-semibold">{rec.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(rec.actionLabel.includes('Revision') ? '/revision' : '/exams')}
              >
                {rec.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Score Improvement Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.performanceSeries} margin={{ left: -18, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="score" stroke={theme === 'dark' ? '#f4be0b' : '#111315'} strokeWidth={2.5} dot={{ r: 4, fill: '#F4BE0B', stroke: theme === 'dark' ? '#f4be0b' : '#111315' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Accuracy by Difficulty</CardTitle>
            <CardDescription>Ensure hard concepts keep pace with foundational recall.</CardDescription>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.difficultyPerformance} margin={{ left: -18, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="difficulty" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number, _n, item) => [`${v}% (${item.payload.correct}/${item.payload.total})`, 'Accuracy']} />
                <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {data.difficultyPerformance.map((d) => (
                    <Cell
                      key={d.difficulty}
                      fill={d.difficulty === 'EASY' ? '#10b981' : d.difficulty === 'MEDIUM' ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Strongest vs Weakest Topics + Missed Concepts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <Target className="h-4 w-4" /> Strongest Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.strongestTopics.map((t) => (
              <div key={`${t.course}:${t.topic}`} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate font-medium">{t.topic}</span>
                  <span className="font-mono font-semibold">{t.accuracy}%</span>
                </div>
                <Progress value={t.accuracy} indicatorClassName="bg-emerald-500" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" /> Weakest Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.weakestTopics.map((t) => (
              <div key={`${t.course}:${t.topic}`} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="truncate font-medium">{t.topic}</span>
                  <span className="font-mono font-semibold">{t.accuracy}%</span>
                </div>
                <Progress value={t.accuracy} indicatorClassName={t.accuracy < 50 ? 'bg-rose-500' : 'bg-amber-500'} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Frequently Missed Concepts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.frequentlyMissedConcepts.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center">No repeated missed tags yet.</p>
            ) : (
              data.frequentlyMissedConcepts.map((c) => (
                <div key={c.concept} className="flex items-center justify-between rounded-lg bg-secondary/45 px-3 py-2 text-xs">
                  <span className="font-mono font-medium">#{c.concept}</span>
                  <Badge variant="destructive">
                    {c.misses}/{c.total} missed ({c.missRate}%)
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Full Exam History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Examination History</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2.5 pr-4 font-medium">Examination</th>
                <th className="py-2.5 pr-4 font-medium">Course</th>
                <th className="py-2.5 pr-4 font-medium">Mode</th>
                <th className="py-2.5 pr-4 font-medium">Time</th>
                <th className="py-2.5 pr-4 font-medium">Date</th>
                <th className="py-2.5 text-right font-medium">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.history.map((h) => (
                <tr
                  key={h.id}
                  onClick={() => navigate(`/results/${h.attemptId}`)}
                  className="cursor-pointer hover:bg-secondary/40 transition-colors"
                >
                  <td className="py-3 pr-4 font-medium">{h.examTitle}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{h.courseTitle}</td>
                  <td className="py-3 pr-4"><ModeBadge mode={h.mode} /></td>
                  <td className="py-3 pr-4 font-mono">{formatReadableDuration(h.timeSpentSeconds)}</td>
                  <td className="py-3 pr-4 text-muted-foreground">{formatDate(h.createdAt)}</td>
                  <td className="py-3 text-right font-mono font-bold">
                    <span className={h.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {h.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
