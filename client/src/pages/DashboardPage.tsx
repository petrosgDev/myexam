import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Coffee,
  Cpu,
  FileCheck,
  Globe,
  GraduationCap,
  Network,
  Plus,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, Dialog, DialogContent, Input, Label } from '@/components/ui/primitives';
import { EmptyState, ErrorBanner, LoadingScreen } from '@/components/common/Badges';
import type { Course } from '@/types';

const YEARS = [1, 2, 3, 4, 5, 6];
const SEMESTERS = [1, 2];

const COURSE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu,
  Globe,
  Network,
  Coffee,
  FileCheck,
  Wrench,
};

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { year: yearParam } = useParams<{ year?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const parsedYear = yearParam ? Number(yearParam) : null;
  const routeYear = parsedYear && parsedYear >= 1 && parsedYear <= 6 ? parsedYear : null;
  const semParam = Number(searchParams.get('sem'));
  const routeSem = semParam === 1 || semParam === 2 ? semParam : 1;

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(routeYear ?? 3);
  const [selectedSem, setSelectedSem] = useState<number>(routeSem);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (routeYear) setSelectedYear(routeYear);
  }, [routeYear]);

  useEffect(() => {
    setSelectedSem(routeSem);
  }, [routeSem]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ courses: Course[] }>('/courses');
      setCourses(res.courses);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const switchSemester = (sem: number) => {
    setSelectedSem(sem);
    const p = new URLSearchParams(searchParams);
    p.set('sem', String(sem));
    setSearchParams(p, { replace: true });
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await api.post('/courses', {
        title: newTitle.trim(),
        year: selectedYear,
        semester: selectedSem,
      });
      toast.success(`Added "${newTitle.trim()}" to Year ${selectedYear} · Semester ${selectedSem}`);
      setAddOpen(false);
      setNewTitle('');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add course');
    }
  };

  if (loading) return <LoadingScreen label="Loading..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  const firstName = user?.name?.split(' ')[0] || 'Peter';
  const yearCoursesAll = courses.filter((c) => (c.year ?? 3) === selectedYear);
  const filteredCourses = yearCoursesAll.filter((c) => (c.semester ?? 1) === selectedSem);
  const osCourse = courses.find((c) => c.title === 'OS') || filteredCourses[0];

  return (
    <div className="space-y-7">
      {/* Clean Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#B8860B] dark:text-[#F4BE0B]">
            SE-file · Year {selectedYear} · Semester {selectedSem}
          </p>
          <h1 className="mt-1 font-display text-[32px] leading-tight font-extrabold tracking-tight text-foreground">
            {routeYear ? `Year ${routeYear} Courses` : `Welcome back, ${firstName}`}
          </h1>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setAddOpen(true)}
            className="px-5 h-10 text-[13px]"
          >
            <Plus className="h-4 w-4" /> Add Course
          </Button>
          {osCourse && (
            <Button
              variant="gold"
              size="lg"
              onClick={() => navigate(`/course/${osCourse.id}?tab=practice`)}
              className="px-6 h-10 text-[13px]"
            >
              Practice {osCourse.title} <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 6-Year Selector Bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {YEARS.map((yr) => {
          const count = courses.filter((c) => (c.year ?? 3) === yr).length;
          const active = selectedYear === yr;
          return (
            <button
              key={yr}
              type="button"
              onClick={() => {
                setSelectedYear(yr);
                navigate(`/year/${yr}?sem=${selectedSem}`);
              }}
              className={`rounded-2xl border px-4 py-3.5 text-left transition-all ${
                active
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-card text-foreground hover:border-foreground/25'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <GraduationCap className={`h-4 w-4 ${active ? 'text-[#F4BE0B]' : 'text-muted-foreground'}`} />
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    active ? 'text-[#F4BE0B]' : 'text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              </div>
              <p className="mt-2 font-display text-[15px] font-bold">Year {yr}</p>
              <p className={`text-[11px] ${active ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}>
                2 semesters
              </p>
            </button>
          );
        })}
      </div>

      {/* 2-Semester Toggle inside Selected Year */}
      <div className="inline-flex rounded-full border border-border bg-card p-1">
        {SEMESTERS.map((sem) => {
          const count = yearCoursesAll.filter((c) => (c.semester ?? 1) === sem).length;
          const active = selectedSem === sem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => switchSemester(sem)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#F4BE0B] text-[#111315] shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>Semester {sem}</span>
              <span
                className={`font-mono text-[10px] rounded-full px-1.5 py-0.5 ${
                  active ? 'bg-[#111315]/10 text-[#111315]' : 'bg-secondary text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Courses in Selected Year & Semester */}
      {filteredCourses.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title={`No courses in Year ${selectedYear} · Semester ${selectedSem} yet`}
          description={`Add your first course for Year ${selectedYear}, Semester ${selectedSem} to organize notes, questions, and files.`}
          actionLabel={`Add Semester ${selectedSem} Course`}
          onAction={() => setAddOpen(true)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const Icon = (course.icon && COURSE_ICONS[course.icon]) || Cpu;
            const qCount = course.stats?.totalQuestions ?? 0;
            const chCount = course.chapters.length;
            return (
              <Card
                key={course.id}
                className="p-6 flex flex-col justify-between gap-5 transition-all hover:border-foreground/20"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                      qCount > 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground/80'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-[17px] font-bold text-foreground">
                      {course.title}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {chCount > 0 ? `${chCount} chapters · ${qCount} questions` : 'No chapters yet'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 rounded-full"
                    onClick={() => navigate(`/course/${course.id}?tab=notes`)}
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Notes
                  </Button>
                  <Button
                    variant={qCount > 0 ? 'gold' : 'secondary'}
                    size="sm"
                    className="flex-1 rounded-full"
                    onClick={() => navigate(`/course/${course.id}?tab=practice`)}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" /> Practice
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent title={`Add Course — Year ${selectedYear}, Semester ${selectedSem}`} className="max-w-md">
          <form onSubmit={handleAddCourse} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Course Title</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Data Structures"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" className="rounded-full px-5">
                Add to Y{selectedYear} · S{selectedSem}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
