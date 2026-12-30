import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, ShieldCheck, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/lib/theme';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
} from '@/components/ui/primitives';
import { StatusNotice } from '@/components/common/Badges';

interface AIStatus {
  configuredMode: string;
  activeProvider: string;
  activeModel: string;
  isUsingFallback: boolean;
  providers: Record<string, { configured: boolean; model: string }>;
}

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);

  useEffect(() => {
    api.get<AIStatus>('/settings/ai-status').then(setAiStatus).catch(() => {});
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/auth/me', { name });
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#B8860B] dark:text-[#F4BE0B]">
          Account & Configuration
        </p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-primary" /> Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Full Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input value={user?.email || ''} disabled />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-xs font-medium">Dark Mode</p>
                <p className="text-[11px] text-muted-foreground">Toggle academic dark or crisp light theme</p>
              </div>
              <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
            </div>
            <Button type="submit" variant="gold" size="sm" className="rounded-full px-5" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" /> AI Provider Configuration
          </CardTitle>
          <CardDescription>
            API keys are configured strictly via server-side environment variables and are never exposed to the browser.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {aiStatus && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/50 p-3 text-xs">
                <div>
                  <p className="font-medium">
                    Active Provider: <span className="font-mono">{aiStatus.activeProvider}</span>
                  </p>
                  <p className="text-muted-foreground font-mono text-[11px] mt-0.5">
                    Model: {aiStatus.activeModel} (mode: {aiStatus.configuredMode})
                  </p>
                </div>
                <Badge variant={aiStatus.isUsingFallback ? 'warning' : 'success'}>
                  {aiStatus.isUsingFallback ? 'Local Deterministic Fallback' : 'Remote LLM Connected'}
                </Badge>
              </div>

              {aiStatus.isUsingFallback && (
                <StatusNotice tone="warning">
                  No external LLM API key is currently set in <code>.env</code>. ExamForge AI is using its built-in deterministic parser, rubric grader, and hint engine so everything still works end-to-end. Set <code>OPENAI_API_KEY</code>, <code>GEMINI_API_KEY</code>, <code>ANTHROPIC_API_KEY</code>, or <code>AI_PROVIDER=ollama</code> on the server to enable generative LLM tutoring.
                </StatusNotice>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(aiStatus.providers).map(([key, info]) => (
                  <div key={key} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs">
                    <div>
                      <p className="font-medium capitalize">{key}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{info.model}</p>
                    </div>
                    {info.configured ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Badge variant="outline">Not set</Badge>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            All grading, scoring, and answer stripping occur exclusively on the backend server.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
