import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, BrainCircuit, ArrowRight, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/lib/theme';
import { Button, Card, Input, Label } from '@/components/ui/primitives';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        toast.success('Welcome back to SE-file');
      } else {
        await register(name, email, password);
        toast.success('Account created successfully');
      }
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('peter@gmail.com');
    setPassword('peter');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg btn-gold font-display text-sm font-extrabold">
            S
          </div>
          <span className="font-display text-base font-extrabold tracking-tight">
            SE-file<span className="text-[#E5B000]">.</span>
          </span>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="grid w-full max-w-4xl gap-8 lg:grid-cols-[1.1fr_1fr] items-center">
          <div className="hidden lg:block space-y-6 pr-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Server-graded · Source-grounded · Distraction-free
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground leading-[1.12]">
              Train under real university exam conditions.
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Import past papers (PDF, DOCX, PPTX, TXT), review AI-extracted questions before saving,
              generate adaptive exams targeting weak topics, and inspect step-by-step explanations.
            </p>
            <div className="space-y-3 pt-2">
              {[
                { icon: CheckCircle2, text: 'All 7 question types with authoritative backend grading' },
                { icon: BrainCircuit, text: 'Progressive 3-level hints & source vs. AI provenance badges' },
                { icon: ShieldCheck, text: 'Strict simulation mode — answers never leak before submission' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2.5 text-sm text-foreground/85">
                  <item.icon className="h-4 w-4 text-primary shrink-0" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <Card className="p-6 sm:p-7 shadow-elevated">
            <div className="mb-5">
              <h2 className="font-display text-xl font-bold">
                {mode === 'login' ? 'Sign in' : 'Create your account'}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {mode === 'login'
                  ? 'Access your personal courses, question bank, and exam history.'
                  : 'Start building your structured personal examination library.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 4 characters' : 'Enter password'}
                  minLength={mode === 'register' ? 4 : 1}
                  required
                />
              </div>

              <Button type="submit" variant="gold" className="w-full rounded-full h-10" disabled={submitting}>
                {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {mode === 'login' && (
              <div className="mt-4 rounded-lg border border-border bg-secondary/50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-foreground">Personal sign-in</p>
                    <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                      peter@gmail.com / peter
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={fillDemo}>
                    Fill
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-5 text-center text-xs text-muted-foreground">
              {mode === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="font-medium text-primary hover:underline"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="font-medium text-primary hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
