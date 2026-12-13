"use client";

import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { ChangeEvent, useState } from "react";
import { uploadAdminMedia } from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";

interface MediaUploadFieldProps {
  label: string;
  value?: string;
  accept?: string;
  folder?: string;
  isDocument?: boolean;
  onChange: (result: { url: string; publicId: string; fileName?: string }) => void;
  onClear?: () => void;
}

export function MediaUploadField({
  label,
  value,
  accept = "image/jpeg,image/png,image/webp,image/avif,image/svg+xml",
  folder = "portfolio",
  isDocument = false,
  onChange,
  onClear,
}: MediaUploadFieldProps) {
  const { addToast } = useAdminStore();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = isDocument ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      addToast(
        "error",
        `File exceeds ${isDocument ? "10MB" : "5MB"} maximum size`
      );
      return;
    }

    setUploading(true);
    try {
      const res = await uploadAdminMedia(file, folder);
      onChange({
        url: res.data.media.url,
        publicId: res.data.media.publicId,
        fileName: res.data.media.originalName,
      });
      addToast("success", "File uploaded successfully");
    } catch (err) {
      addToast(
        "error",
        err instanceof Error ? err.message : "Failed to upload file"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        {value ? (
          isDocument ? (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-sky-400 hover:underline"
            >
              <FileText className="h-4 w-4" />
              View Uploaded PDF
            </a>
          ) : (
            <div className="relative h-16 w-24 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
              <Image
                src={value}
                alt={label}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
          )
        ) : (
          <div className="flex h-16 w-24 items-center justify-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-500">
            No file
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploading ? "Uploading..." : value ? "Replace" : "Upload"}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {value && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
