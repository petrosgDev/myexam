import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCheck,
  FileText,
  FileUp,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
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
  SelectNative,
  Textarea,
} from '@/components/ui/primitives';
import {
  DifficultyBadge,
  EmptyState,
  ErrorBanner,
  LoadingScreen,
  ProvenanceBadge,
  QuestionTypeBadge,
  StatusNotice,
} from '@/components/common/Badges';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { Course, DocumentQuestionDraft, UploadedDocument } from '@/types';

export function DocumentImportPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<UploadedDocument | null>(null);
  const [uploadCourseId, setUploadCourseId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [draftEdits, setDraftEdits] = useState<Partial<DocumentQuestionDraft>>({});
  const [targetCourseId, setTargetCourseId] = useState('');
  const [showRawText, setShowRawText] = useState(false);

  const loadAll = async (selectId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, dRes] = await Promise.all([
        api.get<{ courses: Course[] }>('/courses'),
        api.get<{ documents: UploadedDocument[] }>('/documents'),
      ]);
      setCourses(cRes.courses);
      setDocuments(dRes.documents);
      if (!uploadCourseId && cRes.courses[0]) setUploadCourseId(cRes.courses[0].id);

      const idToOpen = selectId || activeDoc?.id || dRes.documents[0]?.id;
      if (idToOpen) {
        const detail = await api.get<{ document: UploadedDocument }>(`/documents/${idToOpen}`);
        setActiveDoc(detail.document);
        setTargetCourseId(detail.document.courseId || cRes.courses[0]?.id || '');
      } else {
        setActiveDoc(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openDocument = async (id: string) => {
    try {
      const detail = await api.get<{ document: UploadedDocument }>(`/documents/${id}`);
      setActiveDoc(detail.document);
      setTargetCourseId(detail.document.courseId || courses[0]?.id || '');
      setEditingDraftId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open document');
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (uploadCourseId) formData.append('courseId', uploadCourseId);
      const res = await api.post<{ document: UploadedDocument }>('/documents/upload', formData);
      toast.success(`Processed "${file.name}" — review extracted questions below.`);
      await loadAll(res.document.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const startEditDraft = (d: DocumentQuestionDraft) => {
    setEditingDraftId(d.id);
    setDraftEdits({
      questionText: d.questionText,
      questionType: d.questionType,
      difficulty: d.difficulty,
      marks: d.marks,
      correctAnswer: d.correctAnswer || '',
      explanation: d.explanation || '',
      suggestedChapter: d.suggestedChapter || '',
      suggestedTopic: d.suggestedTopic || '',
    });
  };

  const saveDraftEdit = async (draftId: string) => {
    if (!activeDoc) return;
    try {
      await api.patch(`/documents/${activeDoc.id}/drafts/${draftId}`, draftEdits);
      toast.success('Draft updated');
      setEditingDraftId(null);
      await openDocument(activeDoc.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update draft');
    }
  };

  const approveDraft = async (draftId: string, markVerified = true) => {
    if (!activeDoc) return;
    if (!targetCourseId) {
      toast.error('Select a target course first.');
      return;
    }
    try {
      await api.post(`/documents/${activeDoc.id}/drafts/${draftId}/approve`, {
        courseId: targetCourseId,
        markVerified,
      });
      toast.success('Question verified & saved to Question Bank');
      await openDocument(activeDoc.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not approve draft');
    }
  };

  const rejectDraft = async (draftId: string) => {
    if (!activeDoc) return;
    try {
      await api.post(`/documents/${activeDoc.id}/drafts/${draftId}/reject`);
      toast.success('Draft rejected');
      await openDocument(activeDoc.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not reject draft');
    }
  };

  const approveAll = async () => {
    if (!activeDoc || !targetCourseId) {
      toast.error('Select a target course first.');
      return;
    }
    try {
      const res = await api.post<{ approvedCount: number }>(`/documents/${activeDoc.id}/approve-all`, {
        courseId: targetCourseId,
      });
      toast.success(`Approved ${res.approvedCount} question(s) into Question Bank`);
      await openDocument(activeDoc.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk approve failed');
    }
  };

  const reparse = async () => {
    if (!activeDoc) return;
    try {
      await api.post(`/documents/${activeDoc.id}/reparse`);
      toast.success('Re-extracted question drafts');
      await openDocument(activeDoc.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Re-process failed');
    }
  };

  const deleteDoc = async (id: string) => {
    try {
      await api.del(`/documents/${id}`);
      toast.success('Document deleted');
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  if (loading) return <LoadingScreen label="Loading importer..." />;
  if (error) return <ErrorBanner message={error} onRetry={() => loadAll()} />;

  const pendingDrafts = activeDoc?.drafts?.filter((d) => d.status === 'PENDING') ?? [];
  const unverifiedCount = pendingDrafts.filter((d) => d.needsVerification).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6624D4] dark:text-[#C4B5FD]">
          PDF · DOCX · PPTX · TXT
        </p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight">AI Document Importer</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Upload past papers or lecture slides. Every extracted question enters a human-in-the-loop review queue before joining your Question Bank.
        </p>
      </div>

      {/* Upload Box */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="w-full sm:w-64 space-y-1.5">
            <Label>Target Course</Label>
            <SelectNative value={uploadCourseId} onChange={(e) => setUploadCourseId(e.target.value)}>
              <option value="">Assign later during review</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </SelectNative>
          </div>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFileUpload(f);
            }}
            className="flex flex-1 items-center justify-between gap-4 rounded-2xl border border-dashed border-border bg-secondary/45 px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1ECFE] text-[#6624D4] dark:bg-[#6624D4]/15 dark:text-[#6624D4]">
                <FileUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Drop a past exam or lecture file here</p>
                <p className="text-[11px] text-muted-foreground">Supports .pdf, .docx, .pptx, .txt (max 15 MB)</p>
              </div>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileUpload(f);
                }}
              />
              <Button
                variant="gold"
                size="sm"
                className="rounded-full px-5"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Extracting...' : 'Choose File'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No uploaded documents yet"
          description="Upload a university question paper (.pdf, .docx, .pptx, or .txt) to extract structured questions for review."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
          {/* Uploaded Docs List */}
          <div className="space-y-2">
            {documents.map((d) => {
              const active = d.id === activeDoc?.id;
              return (
                <div
                  key={d.id}
                  onClick={() => openDocument(d.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    active ? 'border-primary bg-accent/35' : 'border-border bg-card hover:bg-secondary/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-xs font-semibold">{d.originalName}</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        void deleteDoc(d.id);
                      }}
                      className="text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {formatFileSize(d.sizeBytes)} · {d.pageCount || 1} page(s) · {formatDate(d.createdAt)}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge
                      variant={
                        d.status === 'COMPLETED'
                          ? 'success'
                          : d.status === 'FAILED'
                            ? 'destructive'
                            : 'warning'
                      }
                    >
                      {d.status.replace(/_/g, ' ')}
                    </Badge>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {d._count?.drafts ?? 0} drafts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Review Queue */}
          {activeDoc && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle>{activeDoc.originalName}</CardTitle>
                    <CardDescription className="mt-1">
                      Extractor: <span className="font-mono">{activeDoc.aiProviderUsed || '—'}</span>
                      {activeDoc.summaryNotes ? ` · ${activeDoc.summaryNotes}` : ''}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setShowRawText((v) => !v)}>
                      {showRawText ? 'Hide Text' : 'Raw Text'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={reparse}>
                      <RefreshCw className="h-3.5 w-3.5" /> Re-extract
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {activeDoc.errorMessage && (
                    <StatusNotice tone="warning">{activeDoc.errorMessage}</StatusNotice>
                  )}
                  {unverifiedCount > 0 && (
                    <StatusNotice tone="warning">
                      <strong>Verification required:</strong> {unverifiedCount} pending question(s) did not contain an explicit source answer key. Please inspect and verify before approving.
                    </StatusNotice>
                  )}
                  {pendingDrafts.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-secondary/40 p-3">
                      <div className="flex items-center gap-2">
                        <Label className="whitespace-nowrap">Approve into:</Label>
                        <SelectNative
                          value={targetCourseId}
                          onChange={(e) => setTargetCourseId(e.target.value)}
                          className="h-8 w-52 text-xs"
                        >
                          <option value="">Select course...</option>
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </SelectNative>
                      </div>
                      <Button size="sm" onClick={approveAll}>
                        <CheckCheck className="h-3.5 w-3.5" /> Approve All Pending ({pendingDrafts.length})
                      </Button>
                    </div>
                  )}
                  {showRawText && activeDoc.extractedText && (
                    <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg border border-border bg-secondary/30 p-3 font-mono text-[11px] text-muted-foreground">
                      {activeDoc.extractedText}
                    </pre>
                  )}
                </CardContent>
              </Card>

              {/* Draft Cards */}
              <div className="space-y-3">
                {activeDoc.drafts?.map((d, idx) => {
                  const isEditing = editingDraftId === d.id;
                  return (
                    <Card
                      key={d.id}
                      className={`p-4 ${
                        d.status === 'APPROVED'
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : d.status === 'REJECTED'
                            ? 'opacity-55'
                            : d.needsVerification
                              ? 'border-[#6624D4]/40'
                              : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            Draft #{idx + 1}
                          </span>
                          <QuestionTypeBadge type={d.questionType} />
                          <DifficultyBadge difficulty={d.difficulty} />
                          <ProvenanceBadge provenance={d.answerProvenance} />
                          {d.needsVerification && d.status === 'PENDING' && (
                            <Badge variant="warning">
                              <AlertTriangle className="h-3 w-3" /> Needs Verification
                            </Badge>
                          )}
                          {d.status !== 'PENDING' && (
                            <Badge variant={d.status === 'APPROVED' ? 'success' : 'secondary'}>
                              {d.status}
                            </Badge>
                          )}
                        </div>
                        {d.status === 'PENDING' && !isEditing && (
                          <div className="flex items-center gap-1.5">
                            <Button variant="outline" size="sm" onClick={() => startEditDraft(d)}>
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => rejectDraft(d.id)}
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </Button>
                            <Button size="sm" onClick={() => approveDraft(d.id, true)}>
                              <Check className="h-3.5 w-3.5" /> Approve
                            </Button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-3 text-xs">
                          <div className="space-y-1">
                            <Label>Question Text</Label>
                            <Textarea
                              value={draftEdits.questionText || ''}
                              onChange={(e) => setDraftEdits({ ...draftEdits, questionText: e.target.value })}
                            />
                          </div>
                          <div className="grid gap-2 sm:grid-cols-4">
                            <div className="space-y-1">
                              <Label>Type</Label>
                              <SelectNative
                                value={draftEdits.questionType}
                                onChange={(e) =>
                                  setDraftEdits({ ...draftEdits, questionType: e.target.value as never })
                                }
                              >
                                <option value="MCQ">MCQ</option>
                                <option value="TRUE_FALSE">True/False</option>
                                <option value="SHORT_ANSWER">Short Answer</option>
                                <option value="FILL_BLANK">Fill Blank</option>
                                <option value="MATCHING">Matching</option>
                                <option value="NUMERICAL">Numerical</option>
                                <option value="ESSAY">Essay</option>
                              </SelectNative>
                            </div>
                            <div className="space-y-1">
                              <Label>Difficulty</Label>
                              <SelectNative
                                value={draftEdits.difficulty}
                                onChange={(e) =>
                                  setDraftEdits({ ...draftEdits, difficulty: e.target.value as never })
                                }
                              >
                                <option value="EASY">Easy</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HARD">Hard</option>
                              </SelectNative>
                            </div>
                            <div className="space-y-1">
                              <Label>Chapter</Label>
                              <Input
                                value={draftEdits.suggestedChapter || ''}
                                onChange={(e) =>
                                  setDraftEdits({ ...draftEdits, suggestedChapter: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-1">
                              <Label>Correct Answer</Label>
                              <Input
                                value={draftEdits.correctAnswer || ''}
                                onChange={(e) =>
                                  setDraftEdits({ ...draftEdits, correctAnswer: e.target.value })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label>Explanation</Label>
                            <Textarea
                              value={draftEdits.explanation || ''}
                              onChange={(e) => setDraftEdits({ ...draftEdits, explanation: e.target.value })}
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setEditingDraftId(null)}>
                              Cancel
                            </Button>
                            <Button size="sm" onClick={() => saveDraftEdit(d.id)}>
                              Save Changes
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 text-xs">
                          <p className="text-sm font-medium leading-relaxed">{d.questionText}</p>
                          {(d.suggestedChapter || d.suggestedTopic) && (
                            <p className="text-[11px] text-muted-foreground">
                              Suggested: {d.suggestedChapter || '—'} / {d.suggestedTopic || '—'} · {d.marks} mark(s)
                            </p>
                          )}
                          {d.optionsJson && d.optionsJson.length > 0 && (
                            <div className="grid gap-1.5 sm:grid-cols-2 pt-1">
                              {d.optionsJson.map((o) => (
                                <div
                                  key={o.label}
                                  className={`rounded-md border px-2.5 py-1.5 ${
                                    o.isCorrect
                                      ? 'border-emerald-500/40 bg-emerald-500/10'
                                      : 'border-border bg-secondary/25'
                                  }`}
                                >
                                  <span className="font-mono font-semibold mr-1">{o.label}.</span>
                                  {o.text}
                                </div>
                              ))}
                            </div>
                          )}
                          {d.correctAnswer && (
                            <p className="text-[11px]">
                              <span className="font-semibold">Detected Answer:</span>{' '}
                              <span className="font-mono">{d.correctAnswer}</span>
                            </p>
                          )}
                          {d.explanation && (
                            <p className="text-[11px] text-muted-foreground leading-relaxed">{d.explanation}</p>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
