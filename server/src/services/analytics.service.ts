import { prisma } from '../lib/prisma.js';

function computeStreakDays(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const uniqueDays = new Set(dates.map((d) => d.toISOString().slice(0, 10)));
  const today = new Date();
  const todayStr = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
    .toISOString()
    .slice(0, 10);
  const yesterday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1))
    .toISOString()
    .slice(0, 10);

  if (!uniqueDays.has(todayStr) && !uniqueDays.has(yesterday)) {
    return 0;
  }

  let streak = 0;
  const cursor = new Date(uniqueDays.has(todayStr) ? todayStr : yesterday);
  while (uniqueDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export const analyticsService = {
  async getDashboard(userId: string) {
    const [
      totalCourses,
      totalQuestions,
      completedResults,
      inProgressCount,
      studyDates,
      courses,
      allAnswers,
      flashcardsDue,
    ] = await Promise.all([
      prisma.course.count({ where: { userId } }),
      prisma.question.count({ where: { userId } }),
      prisma.examResult.findMany({
        where: { userId },
        include: {
          exam: {
            select: {
              id: true,
              title: true,
              mode: true,
              courseId: true,
              course: { select: { id: true, title: true, color: true, code: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.examAttempt.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.studyProgress.findMany({
        where: { userId },
        select: { date: true },
        orderBy: { date: 'desc' },
      }),
      prisma.course.findMany({
        where: { userId },
        select: { id: true, title: true, color: true, code: true },
      }),
      prisma.studentAnswer.findMany({
        where: {
          attempt: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
          isCorrect: { not: null },
        },
        select: {
          isCorrect: true,
          question: {
            select: {
              id: true,
              courseId: true,
              course: { select: { id: true, title: true, color: true } },
              topicId: true,
              topic: { select: { id: true, title: true } },
              chapter: { select: { id: true, title: true } },
              difficulty: true,
            },
          },
        },
      }),
      prisma.flashcard.count({
        where: { userId, nextReviewAt: { lte: new Date() } },
      }),
    ]);

    const totalExamsCompleted = completedResults.length;
    const avgScore =
      totalExamsCompleted > 0
        ? Math.round(
            (completedResults.reduce((s, r) => s + r.percentage, 0) / totalExamsCompleted) * 10
          ) / 10
        : 0;

    const activityDates = [
      ...studyDates.map((d) => d.date),
      ...completedResults.map((r) => r.createdAt),
    ];
    const studyStreak = computeStreakDays(activityDates);

    // Performance over time (last 12 completed results, chronological)
    const performanceSeries = [...completedResults]
      .slice(0, 12)
      .reverse()
      .map((r) => ({
        date: r.createdAt.toISOString().slice(0, 10),
        label: r.exam.title.length > 18 ? `${r.exam.title.slice(0, 18)}…` : r.exam.title,
        score: r.percentage,
        course: r.exam.course?.title || 'General',
        mode: r.exam.mode,
      }));

    // Subject (course) performance
    const subjectPerformance = courses.map((course) => {
      const courseRes = completedResults.filter((r) => r.exam.courseId === course.id);
      const score =
        courseRes.length > 0
          ? Math.round((courseRes.reduce((s, r) => s + r.percentage, 0) / courseRes.length) * 10) / 10
          : 0;
      return {
        courseId: course.id,
        course: course.title,
        code: course.code || course.title.slice(0, 4).toUpperCase(),
        color: course.color,
        averageScore: score,
        examsTaken: courseRes.length,
      };
    });

    // Topic accuracy
    const topicMap = new Map<
      string,
      { topicId: string | null; topic: string; courseId: string; course: string; color: string; total: number; correct: number }
    >();
    for (const ans of allAnswers) {
      const tTitle = ans.question.topic?.title || ans.question.chapter?.title || 'General';
      const key = `${ans.question.courseId}:${tTitle}`;
      const existing = topicMap.get(key) ?? {
        topicId: ans.question.topicId,
        topic: tTitle,
        courseId: ans.question.courseId,
        course: ans.question.course.title,
        color: ans.question.course.color,
        total: 0,
        correct: 0,
      };
      existing.total += 1;
      if (ans.isCorrect) existing.correct += 1;
      topicMap.set(key, existing);
    }

    const topicAccuracies = [...topicMap.values()].map((t) => ({
      ...t,
      accuracy: Math.round((t.correct / t.total) * 100),
      wrongCount: t.total - t.correct,
    }));

    const weakestTopics = [...topicAccuracies]
      .sort((a, b) => a.accuracy - b.accuracy || b.wrongCount - a.wrongCount)
      .slice(0, 5);

    const recommendedSession = weakestTopics[0]
      ? {
          title: `Target Weakness: ${weakestTopics[0].topic}`,
          courseId: weakestTopics[0].courseId,
          courseTitle: weakestTopics[0].course,
          topicTitle: weakestTopics[0].topic,
          currentAccuracy: weakestTopics[0].accuracy,
          mode: 'WEAKNESS' as const,
          reason: `Your accuracy on "${weakestTopics[0].topic}" is ${weakestTopics[0].accuracy}% across ${weakestTopics[0].total} answered question(s).`,
        }
      : {
          title: 'Start Your First Diagnostic Exam',
          courseId: courses[0]?.id ?? null,
          courseTitle: courses[0]?.title ?? 'Your Courses',
          topicTitle: 'Mixed Topics',
          currentAccuracy: null,
          mode: 'PRACTICE' as const,
          reason: 'Complete a practice exam to unlock personalized topic recommendations.',
        };

    return {
      stats: {
        totalCourses,
        totalQuestions,
        totalExamsCompleted,
        averageScore: avgScore,
        studyStreak,
        inProgressAttempts: inProgressCount,
        flashcardsDue,
      },
      recentActivity: completedResults.slice(0, 6).map((r) => ({
        id: r.id,
        attemptId: r.attemptId,
        examId: r.examId,
        examTitle: r.exam.title,
        courseTitle: r.exam.course?.title || 'Mixed',
        courseColor: r.exam.course?.color || '#64748b',
        mode: r.exam.mode,
        percentage: r.percentage,
        finalScore: r.finalScore,
        maxScore: r.maxScore,
        passed: r.passed,
        timeSpentSeconds: r.timeSpentSeconds,
        createdAt: r.createdAt,
      })),
      performanceSeries,
      subjectPerformance,
      weakestTopics,
      recommendedSession,
    };
  },

  async getFullAnalytics(userId: string) {
    const dashboard = await this.getDashboard(userId);
    const [results, answers] = await Promise.all([
      prisma.examResult.findMany({
        where: { userId },
        include: {
          exam: {
            select: {
              id: true,
              title: true,
              mode: true,
              durationMinutes: true,
              course: { select: { id: true, title: true, color: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.studentAnswer.findMany({
        where: {
          attempt: { userId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
          isCorrect: { not: null },
        },
        select: {
          isCorrect: true,
          question: {
            select: {
              id: true,
              questionText: true,
              difficulty: true,
              questionType: true,
              courseId: true,
              course: { select: { title: true, color: true } },
              topic: { select: { title: true } },
              chapter: { select: { title: true } },
              tags: true,
            },
          },
        },
      }),
    ]);

    // Score improvement: compare recent half vs older half
    const chronological = [...results].reverse();
    let scoreImprovement = 0;
    if (chronological.length >= 2) {
      const mid = Math.floor(chronological.length / 2);
      const firstHalfAvg =
        chronological.slice(0, mid).reduce((s, r) => s + r.percentage, 0) / mid;
      const secondHalfAvg =
        chronological.slice(mid).reduce((s, r) => s + r.percentage, 0) /
        (chronological.length - mid);
      scoreImprovement = Math.round((secondHalfAvg - firstHalfAvg) * 10) / 10;
    }

    // Time management metrics
    const avgTimePerQuestionSec =
      results.length > 0
        ? Math.round(
            results.reduce((s, r) => s + r.timeSpentSeconds, 0) /
              Math.max(
                1,
                results.reduce((s, r) => s + r.totalQuestions, 0)
              )
          )
        : 0;

    const avgUtilizationPercent =
      results.length > 0
        ? Math.round(
            (results.reduce(
              (s, r) => s + r.timeSpentSeconds / Math.max(60, r.exam.durationMinutes * 60),
              0
            ) /
              results.length) *
              100
          )
        : 0;

    // Difficulty breakdown
    const diffMap = new Map<string, { difficulty: string; total: number; correct: number }>();
    for (const d of ['EASY', 'MEDIUM', 'HARD']) diffMap.set(d, { difficulty: d, total: 0, correct: 0 });
    const typeMap = new Map<string, { type: string; total: number; correct: number }>();
    const tagMissMap = new Map<string, { concept: string; misses: number; total: number }>();
    const topicMap = new Map<
      string,
      { topic: string; course: string; courseId: string; color: string; total: number; correct: number }
    >();

    for (const a of answers) {
      const d = diffMap.get(a.question.difficulty)!;
      d.total += 1;
      if (a.isCorrect) d.correct += 1;

      const t = typeMap.get(a.question.questionType) ?? {
        type: a.question.questionType,
        total: 0,
        correct: 0,
      };
      t.total += 1;
      if (a.isCorrect) t.correct += 1;
      typeMap.set(a.question.questionType, t);

      const topicLabel = a.question.topic?.title || a.question.chapter?.title || 'General';
      const tpKey = `${a.question.courseId}:${topicLabel}`;
      const tp = topicMap.get(tpKey) ?? {
        topic: topicLabel,
        course: a.question.course.title,
        courseId: a.question.courseId,
        color: a.question.course.color,
        total: 0,
        correct: 0,
      };
      tp.total += 1;
      if (a.isCorrect) tp.correct += 1;
      topicMap.set(tpKey, tp);

      for (const tag of a.question.tags) {
        const tm = tagMissMap.get(tag) ?? { concept: tag, misses: 0, total: 0 };
        tm.total += 1;
        if (!a.isCorrect) tm.misses += 1;
        tagMissMap.set(tag, tm);
      }
    }

    const topicAccuracies = [...topicMap.values()].map((t) => ({
      ...t,
      accuracy: Math.round((t.correct / t.total) * 100),
    }));

    const strongestTopics = [...topicAccuracies]
      .sort((a, b) => b.accuracy - a.accuracy || b.total - a.total)
      .slice(0, 6);
    const weakestTopics = [...topicAccuracies]
      .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
      .slice(0, 6);

    const frequentlyMissedConcepts = [...tagMissMap.values()]
      .filter((t) => t.misses > 0)
      .sort((a, b) => b.misses - a.misses || b.misses / b.total - a.misses / a.total)
      .slice(0, 8)
      .map((t) => ({
        ...t,
        missRate: Math.round((t.misses / t.total) * 100),
      }));

    // Build concrete study recommendations from real data
    const recommendations: Array<{
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
      title: string;
      description: string;
      actionLabel: string;
      courseId?: string;
      mode: 'WEAKNESS' | 'LEARNING' | 'PRACTICE';
    }> = [];

    for (const wt of weakestTopics.slice(0, 2)) {
      if (wt.accuracy < 75) {
        recommendations.push({
          priority: wt.accuracy < 50 ? 'HIGH' : 'MEDIUM',
          title: `Strengthen ${wt.topic}`,
          description: `Accuracy is ${wt.accuracy}% (${wt.correct}/${wt.total}) in ${wt.course}. Run a focused weakness drill.`,
          actionLabel: 'Practice Weakness',
          courseId: wt.courseId,
          mode: 'WEAKNESS',
        });
      }
    }

    if (dashboard.stats.flashcardsDue > 0) {
      recommendations.push({
        priority: 'MEDIUM',
        title: `Review ${dashboard.stats.flashcardsDue} Due Flashcard(s)`,
        description: 'Spaced repetition keeps missed concepts fresh before retention decays.',
        actionLabel: 'Open Revision Center',
        mode: 'LEARNING',
      });
    }

    if (avgTimePerQuestionSec > 150) {
      recommendations.push({
        priority: 'LOW',
        title: 'Improve Exam Pacing',
        description: `You average ${avgTimePerQuestionSec}s per question. Try timed Exam Simulation sets to build speed.`,
        actionLabel: 'Start Timed Set',
        mode: 'PRACTICE',
      });
    }

    return {
      overview: {
        ...dashboard.stats,
        scoreImprovement,
        avgTimePerQuestionSec,
        avgUtilizationPercent,
        totalQuestionsAnswered: answers.length,
        overallAccuracy:
          answers.length > 0
            ? Math.round((answers.filter((a) => a.isCorrect).length / answers.length) * 1000) / 10
            : 0,
      },
      history: results.map((r) => ({
        id: r.id,
        attemptId: r.attemptId,
        examId: r.examId,
        examTitle: r.exam.title,
        courseTitle: r.exam.course?.title || 'Mixed',
        courseColor: r.exam.course?.color || '#64748b',
        mode: r.exam.mode,
        percentage: r.percentage,
        finalScore: r.finalScore,
        maxScore: r.maxScore,
        passed: r.passed,
        correctCount: r.correctCount,
        incorrectCount: r.incorrectCount,
        unansweredCount: r.unansweredCount,
        timeSpentSeconds: r.timeSpentSeconds,
        durationMinutes: r.exam.durationMinutes,
        createdAt: r.createdAt,
      })),
      performanceSeries: dashboard.performanceSeries,
      subjectPerformance: dashboard.subjectPerformance,
      difficultyPerformance: [...diffMap.values()].map((d) => ({
        ...d,
        accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      })),
      questionTypePerformance: [...typeMap.values()].map((t) => ({
        ...t,
        accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
      })),
      topicAccuracies,
      strongestTopics,
      weakestTopics,
      frequentlyMissedConcepts,
      recommendations,
    };
  },
};
