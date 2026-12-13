"use client";

import {
  AlertTriangle,
  CloudUpload,
  Copy,
  FileText,
  HardDrive,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatCard,
} from "@/components/ui/DataPrimitives";
import {
  cleanupAdminOrphanMedia,
  deleteAdminMedia,
  getAdminMedia,
  getAdminMediaStats,
  retryAdminMediaMigration,
  startAdminMediaMigration,
  uploadAdminMedia,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { MediaItem, MediaStorageStats } from "@/types/admin";

export default function MediaPage() {
  const { addToast } = useAdminStore();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [stats, setStats] = useState<MediaStorageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [forceDelete, setForceDelete] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [mediaRes, statsRes] = await Promise.all([
        getAdminMedia({ limit: 30 }),
        getAdminMediaStats(),
      ]);
      setItems(mediaRes.data.media);
      setStats(statsRes.data.stats);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadAdminMedia(file, "portfolio/library");
      addToast("success", "Media uploaded");
      load();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleStartMigration = async () => {
    setMigrating(true);
    try {
      const res = await startAdminMediaMigration();
      addToast("info", res.message);
      setTimeout(load, 800);
    } catch (err) {
      addToast(
        "error",
        err instanceof Error ? err.message : "Migration failed to start"
      );
    } finally {
      setMigrating(false);
    }
  };

  const handleRetryFailed = async () => {
    setMigrating(true);
    try {
      const res = await retryAdminMediaMigration();
      addToast("info", `Queued ${res.data.retriedCount} failed item(s)`);
      setTimeout(load, 800);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Retry failed");
    } finally {
      setMigrating(false);
    }
  };

  const handleCleanup = async () => {
    try {
      const res = await cleanupAdminOrphanMedia();
      addToast(
        "success",
        `Cleanup scanned ${res.data.scannedCount} file(s), removed ${res.data.removedCount} orphan(s)`
      );
      load();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Cleanup failed");
    }
  };

  return (
    <AdminShell>
      <PageHeader
        title="Media Library & Storage"
        description="Upload images or PDFs, monitor storage fallback, and migrate local files to Cloudinary."
        action={
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Upload File"}
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        }
      />

      {stats ? (
        <div className="mb-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active Provider"
              value={stats.activeProvider.toUpperCase()}
              sublabel={
                stats.cloudinaryConfigured
                  ? "Cloudinary configured"
                  : "Cloudinary unconfigured (local fallback)"
              }
              accent={stats.activeProvider === "cloudinary" ? "emerald" : "amber"}
            />
            <StatCard
              label="Total Media"
              value={stats.total}
              sublabel={`${stats.local} local · ${stats.cloud} cloud`}
              accent="sky"
            />
            <StatCard
              label="Pending / Migrating"
              value={stats.pending + stats.migrating}
              sublabel={stats.isRunning ? "Migration in progress..." : "Idle"}
              accent="violet"
            />
            <StatCard
              label="Migrated / Failed"
              value={stats.migrated}
              sublabel={`${stats.failed} failed`}
              accent={stats.failed > 0 ? "amber" : "emerald"}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <button
              type="button"
              onClick={handleStartMigration}
              disabled={
                migrating ||
                !stats.cloudinaryConfigured ||
                stats.local === 0 ||
                stats.isRunning
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
            >
              <CloudUpload className="h-4 w-4" />
              Start Cloud Migration ({stats.local})
            </button>

            {stats.failed > 0 ? (
              <button
                type="button"
                onClick={handleRetryFailed}
                disabled={migrating || !stats.cloudinaryConfigured}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Failed ({stats.failed})
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleCleanup}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              <HardDrive className="h-4 w-4" />
              Cleanup Orphaned Local Files
            </button>

            <button
              type="button"
              onClick={load}
              className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-800 px-3 py-2 text-xs text-slate-400 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>

          {stats.failedItems.length > 0 ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
                <AlertTriangle className="h-4 w-4" />
                Recent Migration Errors
              </p>
              <ul className="mt-2 space-y-1 text-xs text-rose-200">
                {stats.failedItems.map((fi) => (
                  <li key={fi._id}>
                    <span className="font-semibold">{fi.originalName}:</span>{" "}
                    {fi.lastMigrationError} (attempts: {fi.migrationAttempts})
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState
          title="No media uploaded yet"
          description="Upload images or your PDF resume to manage them here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
            >
              <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-slate-950">
                {item.resourceType === "image" ? (
                  <Image
                    src={item.url}
                    alt={item.altText || item.originalName}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover"
                  />
                ) : (
                  <FileText className="h-10 w-10 text-sky-400" />
                )}
                <span className="absolute right-2 top-2 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-sky-400">
                  {item.storageProvider || "local"} ·{" "}
                  {item.migrationStatus || "LOCAL"}
                </span>
              </div>
              <div className="p-3.5">
                <p className="truncate text-xs font-semibold text-white">
                  {item.originalName || item.publicId}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {item.format?.toUpperCase()} · {Math.round(item.bytes / 1024)} KB
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(item.url);
                      addToast("info", "URL copied to clipboard");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                  >
                    <Copy className="h-3 w-3" />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Delete media"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={forceDelete ? "Media In Use — Force Delete?" : "Delete Media File"}
        description={
          conflictMessage ||
          `Delete "${deleteTarget?.originalName || deleteTarget?.publicId}" from storage and database?`
        }
        confirmLabel={forceDelete ? "Force Delete" : "Delete"}
        loading={deleting}
        onCancel={() => {
          setDeleteTarget(null);
          setForceDelete(false);
          setConflictMessage(null);
        }}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminMedia(deleteTarget._id, forceDelete);
            addToast("success", "Media deleted");
            setDeleteTarget(null);
            setForceDelete(false);
            setConflictMessage(null);
            load();
          } catch (err) {
            const message = err instanceof Error ? err.message : "Delete failed";
            if (!forceDelete && message.toLowerCase().includes("referenced")) {
              setForceDelete(true);
              setConflictMessage(message);
            } else {
              addToast("error", message);
            }
          } finally {
            setDeleting(false);
          }
        }}
      />
    </AdminShell>
  );
}
