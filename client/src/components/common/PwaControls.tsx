import React, { useEffect, useState } from 'react';
import { Check, CloudOff, Download, HardDriveDownload, Loader2, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getLastOfflineSync, syncAllCoursesForOffline } from '@/lib/offlineCache';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaControls() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<number | null>(() => getLastOfflineSync());

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      toast.success('Back online');
    };
    const onOffline = () => {
      setOnline(false);
      toast.warning('Offline mode — serving saved study data');
    };
    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallEvent(null);
      toast.success('SE-file installed as an app!');
    };

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true)
    ) {
      setIsInstalled(true);
    }

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) {
      toast.info(
        'To install: tap Share → "Add to Home Screen" (iOS Safari) or use the browser install icon in the address bar.'
      );
      return;
    }
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  const handleSyncOffline = async () => {
    if (!online) {
      toast.error('Connect to the internet first to refresh your offline study pack.');
      return;
    }
    setSyncing(true);
    const toastId = toast.loading('Saving all courses, slides & questions offline...');
    try {
      const res = await syncAllCoursesForOffline(api.get, (_done, _total, label) => {
        toast.loading(label, { id: toastId });
      });
      setLastSync(Date.now());
      toast.success(
        `Saved ${res.courses} courses & ${res.chapters} chapters for 100% offline use!`,
        { id: toastId }
      );
    } catch {
      toast.error('Could not complete offline sync. Try again when connected.', { id: toastId });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      {/* Live Network Status Pill */}
      {!online ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1ECFE] dark:bg-[#6624D4]/20 border border-[#6624D4]/40 px-2.5 py-1 text-[11px] font-bold text-[#5B21B6] dark:text-[#C4B5FD]">
          <CloudOff className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Offline</span>
        </span>
      ) : (
        <span
          title="Online — changes sync automatically"
          className="hidden xl:inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
        >
          <Wifi className="h-3 w-3" />
          Online
        </span>
      )}

      {/* One-Click Save Offline Button */}
      <button
        type="button"
        disabled={syncing || !online}
        onClick={handleSyncOffline}
        title={
          lastSync
            ? `Last saved offline: ${new Date(lastSync).toLocaleTimeString()} — click to refresh`
            : 'Save all courses, slides & questions for offline study'
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-[#6624D4]/25 bg-card px-3 py-1.5 text-[11.5px] font-semibold text-foreground hover:border-[#6624D4] hover:bg-[#F1ECFE] dark:hover:bg-[#6624D4]/20 transition-colors disabled:opacity-50"
      >
        {syncing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6624D4]" />
        ) : lastSync ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <HardDriveDownload className="h-3.5 w-3.5 text-[#6624D4] dark:text-[#C4B5FD]" />
        )}
        <span className="hidden sm:inline">{syncing ? 'Saving...' : lastSync ? 'Offline ready' : 'Save offline'}</span>
      </button>

      {/* Install App Button (shown when installable or on desktop/mobile not yet standalone) */}
      {!isInstalled && (installEvent || typeof window !== 'undefined') && (
        <button
          type="button"
          onClick={handleInstall}
          title="Install SE-file as an app"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6624D4] hover:bg-[#561BB8] px-3 py-1.5 text-[11.5px] font-bold text-white shadow-xs transition-colors"
        >
          <Download className="h-3.5 w-3.5 text-[#C4B5FD]" />
          <span className="hidden sm:inline">Install app</span>
        </button>
      )}
    </div>
  );
}
