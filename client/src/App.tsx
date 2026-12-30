import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/lib/theme';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingScreen } from '@/components/common/Badges';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CourseWorkspacePage } from '@/pages/CourseWorkspacePage';
import { CoursesPage } from '@/pages/CoursesPage';
import { QuestionBankPage } from '@/pages/QuestionBankPage';
import { DocumentImportPage } from '@/pages/DocumentImportPage';
import { ExamCreatorPage } from '@/pages/ExamCreatorPage';
import { ExamWorkspacePage } from '@/pages/ExamWorkspacePage';
import { ExamResultsPage } from '@/pages/ExamResultsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { RevisionCenterPage } from '@/pages/RevisionCenterPage';
import { SettingsPage } from '@/pages/SettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingScreen label="Initializing SE-file..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/auth"
              element={
                <PublicOnlyRoute>
                  <AuthPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/workspace/:attemptId"
              element={
                <ProtectedRoute>
                  <ExamWorkspacePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="year/:year" element={<DashboardPage />} />
              <Route path="course/:courseId" element={<CourseWorkspacePage />} />
              <Route path="courses" element={<CoursesPage />} />
              <Route path="questions" element={<QuestionBankPage />} />
              <Route path="import" element={<DocumentImportPage />} />
              <Route path="exams" element={<ExamCreatorPage />} />
              <Route path="results/:attemptId" element={<ExamResultsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="revision" element={<RevisionCenterPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster richColors position="top-right" />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
