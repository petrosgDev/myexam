import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileText,
  FolderInput,
  FolderOpen,
  Maximize2,
  Minimize2,
  Presentation,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Badge, Button, Card, Progress } from '@/components/ui/primitives';
import { EmptyState, LoadingScreen } from '@/components/common/Badges';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { UploadedDocument } from '@/types';

type PreviewPayload =
  | { kind: 'pdf'; id: string; originalName: string; pageCount: number; fileUrl: string }
  | {
      kind: 'slides';
      id: string;
      originalName: string;
      pageCount: number;
      fileUrl: string;
      slides: Array<{ number: number; title: string; points: string[] }>;
    }
  | {
      kind: 'paragraphs';
      id: string;
      originalName: string;
      pageCount: number;
      fileUrl: string;
      paragraphs: string[];
    }
  | { kind: 'text'; id: string; originalName: string; pageCount: number; fileUrl: string; text: string };

function getExtLabel(name: string): string {
  const parts = name.split('.');
  return (parts.length > 1 ? parts.pop() : 'FILE')?.toUpperCase() || 'FILE';
}

export function CourseFilesPanel({
  courseId,
  courseTitle,
  chapterId,
  chapterTitle,
  onFilesChanged,
}: {
  courseId: string;
  courseTitle: string;
  chapterId: string;
  chapterTitle: string;
  onFilesChanged?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [chapterFiles, setChapterFiles] = useState<UploadedDocument[]>([]);
  const [unassignedFiles, setUnassignedFiles] = useState<UploadedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingCount, setUploadingCount] = useState(0);

  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ documents: UploadedDocument[] }>(
        `/documents?courseId=${encodeURIComponent(courseId)}`
      );
      setChapterFiles(res.documents.filter((d) => d.chapterId === chapterId));
      setUnassignedFiles(res.documents.filter((d) => !d.chapterId));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPreview(null);
    setIsFullscreen(false);
    void loadFiles();
  }, [courseId, chapterId]);

  useEffect(() => {
    if (!preview || preview.kind !== 'slides') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
        return;
      }
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(preview.slides.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const handleUploadMany = async (fileList: FileList | File[]) => {
    const filesArr = Array.from(fileList);
    if (filesArr.length === 0) return;

    setUploadingCount(filesArr.length);
    let lastUploadedId: string | null = null;
    let okCount = 0;

    try {
      for (const file of filesArr) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('courseId', courseId);
        fd.append('chapterId', chapterId);
        const res = await api.post<{ document: UploadedDocument }>('/documents/library-upload', fd);
        lastUploadedId = res.document.id;
        okCount += 1;
      }
      toast.success(
        okCount === 1
          ? `Added "${filesArr[0].name}" to this chapter`
          : `Added ${okCount} files to this chapter`
      );
      await loadFiles();
      onFilesChanged?.();
      if (filesArr.length === 1 && lastUploadedId) {
        await openFile(lastUploadedId);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
      if (okCount > 0) {
        await loadFiles();
        onFilesChanged?.();
      }
    } finally {
      setUploadingCount(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const assignToChapter = async (docId: string, name: string) => {
    try {
      await api.patch(`/documents/${docId}`, { chapterId });
      toast.success(`Moved "${name}" to ${chapterTitle}`);
      await loadFiles();
      onFilesChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not move file');
    }
  };

  const openFile = async (id: string) => {
    setOpeningId(id);
    try {
      const data = await api.get<PreviewPayload>(`/documents/${id}/preview`);
      setSlideIdx(0);
      setPreview(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open file');
    } finally {
      setOpeningId(null);
    }
  };

  const deleteFile = async (id: string, name: string) => {
    try {
      await api.del(`/documents/${id}`);
      if (preview?.id === id) {
        setPreview(null);
        setIsFullscreen(false);
      }
      toast.success(`Deleted "${name}"`);
      await loadFiles();
      onFilesChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const viewerNode = preview && (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] h-screen w-screen bg-background flex flex-col p-5 sm:p-8'
          : 'space-y-4'
      }
    >
      {/* Viewer Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-3 min-w-0">
          <Badge className="rounded-full bg-[#F4BE0B] text-[#111315] border-transparent font-mono px-3">
            {getExtLabel(preview.originalName)}
          </Badge>
          <p className={`truncate font-display font-bold text-foreground ${isFullscreen ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
            {preview.originalName}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`${preview.fileUrl}?download=1`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </a>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" /> Exit
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" /> Full screen
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsFullscreen(false);
              setPreview(null);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground"
            title="Close viewer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* PDF Native In-App Viewer (uses most of screen height/width) */}
      {preview.kind === 'pdf' && (
        <div className={`w-full overflow-hidden rounded-2xl border border-border bg-card ${isFullscreen ? 'flex-1' : 'h-[78vh]'}`}>
          <iframe
            src={preview.fileUrl}
            title={preview.originalName}
            className="h-full w-full"
          />
        </div>
      )}

      {/* PPTX Clean Wide Slide-by-Slide Viewer (exact same top bar + fixed card size!) */}
      {preview.kind === 'slides' && (
        <div
          className={`mx-auto w-full flex flex-col ${
            isFullscreen ? 'flex-1 min-h-0 max-w-[95vw] xl:max-w-[1520px]' : 'max-w-full space-y-4'
          }`}
        >
          {preview.slides.length === 0 ? (
            <Card className="p-12 text-center text-base text-muted-foreground">
              No text slides found in this PPTX file. Use Download to open in PowerPoint.
            </Card>
          ) : (
            <>
              <div className={`shrink-0 space-y-2 ${isFullscreen ? 'pb-3' : ''}`}>
                <div className={`flex justify-between ${isFullscreen ? 'text-base' : 'text-sm'}`}>
                  <span className="font-semibold">
                    Slide {slideIdx + 1} of {preview.slides.length}
                  </span>
                  <span className="font-mono text-muted-foreground">Use ← → keys</span>
                </div>
                <Progress
                  value={Math.round(((slideIdx + 1) / preview.slides.length) * 100)}
                  className={isFullscreen ? 'h-2.5' : 'h-2'}
                  indicatorClassName="bg-[#F4BE0B]"
                />
              </div>

              <Card
                className={`w-full flex flex-col justify-between shadow-[0_2px_16px_rgba(15,23,42,0.04)] overflow-hidden ${
                  isFullscreen
                    ? 'flex-1 min-h-[500px] max-h-[820px] px-10 py-9 sm:px-14 sm:py-11'
                    : 'min-h-[520px] max-h-[680px] p-7 sm:p-10'
                }`}
              >
                <div className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col justify-center gap-6">
                  <div>
                    <p className={`font-bold uppercase tracking-[0.1em] text-[#B8860B] dark:text-[#F4BE0B] ${isFullscreen ? 'text-[13px]' : 'text-xs'}`}>
                      Slide {preview.slides[slideIdx].number}
                    </p>
                    <h2
                      className={`mt-1.5 font-display font-extrabold text-foreground leading-[1.15] ${
                        isFullscreen ? 'text-[36px] sm:text-[46px] lg:text-[50px]' : 'text-[26px] sm:text-[32px]'
                      }`}
                    >
                      {preview.slides[slideIdx].title}
                    </h2>
                  </div>
                  {preview.slides[slideIdx].points.length > 0 && (
                    <ul className={preview.slides[slideIdx].points.length <= 4 ? 'space-y-3.5' : 'space-y-2.5'}>
                      {preview.slides[slideIdx].points.map((pt, i) => (
                        <li
                          key={i}
                          className={`flex items-center gap-4 rounded-xl border border-border bg-card leading-snug text-foreground/95 ${
                            isFullscreen
                              ? preview.slides[slideIdx].points.length <= 4
                                ? 'px-6 py-4.5 text-[21px] sm:text-[23px]'
                                : 'px-5 py-3 text-[18px] sm:text-[19px]'
                              : 'px-4 py-3 text-[15.5px] sm:text-[16.5px]'
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF6D6] dark:bg-[#F4BE0B]/20 font-mono text-xs font-bold text-[#9A6E00] dark:text-[#F4BE0B]">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="shrink-0 flex items-center justify-end gap-3 pt-5 mt-4 border-t border-border">
                  <Button
                    variant="outline"
                    size={isFullscreen ? 'lg' : 'default'}
                    className={`rounded-full ${isFullscreen ? 'px-7 h-12 text-[16px]' : 'px-5'}`}
                    disabled={slideIdx === 0}
                    onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft className="h-4 w-4" /> Prev
                  </Button>
                  <Button
                    size={isFullscreen ? 'lg' : 'default'}
                    className={`rounded-full ${isFullscreen ? 'px-8 h-12 text-[16px]' : 'px-6'}`}
                    disabled={slideIdx >= preview.slides.length - 1}
                    onClick={() => setSlideIdx((i) => Math.min(preview.slides.length - 1, i + 1))}
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* DOCX Clean Wide Reader */}
      {preview.kind === 'paragraphs' && (
        <Card className={`mx-auto w-full p-8 sm:p-12 space-y-4 overflow-y-auto ${isFullscreen ? 'flex-1 max-w-[95vw] xl:max-w-[1440px]' : 'max-h-[76vh]'}`}>
          {preview.paragraphs.map((p, i) => (
            <p key={i} className={`leading-[1.65] text-foreground/90 ${isFullscreen ? 'text-[20px] sm:text-[22px]' : 'text-[16.5px]'}`}>
              {p}
            </p>
          ))}
        </Card>
      )}

      {/* TXT Clean Wide Reader */}
      {preview.kind === 'text' && (
        <Card className={`mx-auto w-full p-8 sm:p-12 overflow-y-auto ${isFullscreen ? 'flex-1 max-w-[95vw] xl:max-w-[1440px]' : 'max-h-[76vh]'}`}>
          <pre className={`whitespace-pre-wrap font-mono leading-relaxed text-foreground/90 ${isFullscreen ? 'text-[17px]' : 'text-[15px]'}`}>
            {preview.text}
          </pre>
        </Card>
      )}
    </div>
  );

  const renderFileCard = (f: UploadedDocument, unassigned = false) => {
    const ext = getExtLabel(f.originalName);
    const Icon = ext === 'PPTX' ? Presentation : FileText;
    return (
      <Card
        key={f.id}
        className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition-all hover:border-foreground/20"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground/80">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-foreground">{f.originalName}</p>
            <p className="text-xs text-muted-foreground">
              {ext} · {formatFileSize(f.sizeBytes)}
              {f.pageCount ? ` · ${f.pageCount} ${ext === 'PPTX' ? 'slides' : 'pages'}` : ''} · {formatDate(f.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {unassigned && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3.5"
              onClick={() => assignToChapter(f.id, f.originalName)}
            >
              <FolderInput className="h-3.5 w-3.5" /> Move here
            </Button>
          )}
          <Button
            variant={preview?.id === f.id ? 'default' : 'gold'}
            size="sm"
            className="rounded-full px-4"
            disabled={openingId === f.id}
            onClick={() => openFile(f.id)}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {openingId === f.id ? 'Opening...' : 'Open'}
          </Button>
          <a
            href={`/api/documents/${f.id}/file?download=1`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            title="Download"
          >
            <Download className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => deleteFile(f.id, f.originalName)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive"
            title="Delete file"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      {/* If a file is open, show it right inside the app */}
      {preview && (isFullscreen ? createPortal(viewerNode, document.body) : viewerNode)}

      {/* Multi-file Chapter Upload Bar */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) void handleUploadMany(e.dataTransfer.files);
        }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-5"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF6D6] text-[#C68E00] dark:bg-[#F4BE0B]/15 dark:text-[#F4BE0B]">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-foreground">
              Add files to {chapterTitle}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Drop one or multiple PDF, PPTX, DOCX, or TXT files for this chapter
            </p>
          </div>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.pptx,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void handleUploadMany(e.target.files);
            }}
          />
          <Button
            variant="gold"
            size="default"
            className="rounded-full px-6"
            disabled={uploadingCount > 0}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {uploadingCount > 0 ? `Uploading ${uploadingCount}...` : 'Upload Files'}
          </Button>
        </div>
      </div>

      {/* Chapter Files List */}
      {loading ? (
        <LoadingScreen label="Loading files..." />
      ) : chapterFiles.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files in this chapter yet"
          description={`Upload one or more PDF, PPTX, DOCX, or TXT files to keep them organized with ${chapterTitle}.`}
        />
      ) : (
        <div className="space-y-3">
          {chapterFiles.map((f) => renderFileCard(f))}
        </div>
      )}

      {/* Optional recovery section for older course-level files not yet assigned to a chapter */}
      {!loading && unassignedFiles.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Unassigned {courseTitle} files ({unassignedFiles.length})
          </p>
          <div className="space-y-2.5">
            {unassignedFiles.map((f) => renderFileCard(f, true))}
          </div>
        </div>
      )}
    </div>
  );
}
