"use client";

import { Eye, Mail, MailOpen, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import {
  ConfirmDialog,
  EmptyState,
  INPUT_CLASS,
  LoadingSpinner,
  Modal,
  PageHeader,
} from "@/components/ui/DataPrimitives";
import {
  deleteAdminMessage,
  getAdminMessages,
  updateAdminMessage,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { ContactMessageItem, PaginationMeta } from "@/types/admin";

export default function MessagesPage() {
  const { addToast } = useAdminStore();
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isReadFilter, setIsReadFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ContactMessageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminMessages({
        page,
        limit: 15,
        isRead: isReadFilter,
        search,
      });
      setMessages(res.data.messages);
      setPagination(res.data.pagination);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [page, isReadFilter, search, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMessages();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadMessages]);

  const toggleRead = async (msg: ContactMessageItem, nextRead?: boolean) => {
    const target = nextRead ?? !msg.isRead;
    try {
      await updateAdminMessage(msg._id, target);
      setMessages((prev) =>
        prev.map((m) => (m._id === msg._id ? { ...m, isRead: target } : m))
      );
      if (selected?._id === msg._id) {
        setSelected({ ...selected, isRead: target });
      }
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  const openMessage = (msg: ContactMessageItem) => {
    setSelected(msg);
    if (!msg.isRead) {
      toggleRead(msg, true);
    }
  };

  return (
    <AdminShell>
      <PageHeader
        title="Contact Messages"
        description="Review client inquiries, mark read/unread, and manage your inbox."
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by sender, email, or subject..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          value={isReadFilter}
          onChange={(e) => {
            setPage(1);
            setIsReadFilter(e.target.value);
          }}
          className={`${INPUT_CLASS} sm:w-44`}
        >
          <option value="all">All Messages</option>
          <option value="false">Unread Only</option>
          <option value="true">Read Only</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : messages.length === 0 ? (
        <EmptyState
          title="Inbox is empty"
          description="No contact messages match your current filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          <div className="divide-y divide-slate-800">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className={`flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between ${
                  !msg.isRead ? "bg-sky-500/5" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!msg.isRead ? (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                    ) : null}
                    <button
                      type="button"
                      onClick={() => openMessage(msg)}
                      className="truncate text-left text-sm font-semibold text-white hover:text-sky-400"
                    >
                      {msg.subject}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {msg.name} ({msg.email}) · {msg.projectType}
                    {msg.projectBudget ? ` · ${msg.projectBudget}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => openMessage(msg)}
                    aria-label="View message"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    aria-label={msg.isRead ? "Mark unread" : "Mark read"}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-sky-400"
                  >
                    {msg.isRead ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    aria-label="Delete message"
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-xs text-slate-400">
              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || "Message Details"}
      >
        {selected ? (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-xl bg-slate-950 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">From</p>
                <p className="font-semibold text-white">{selected.name}</p>
                <a
                  href={`mailto:${selected.email}`}
                  className="text-xs text-sky-400 hover:underline"
                >
                  {selected.email}
                </a>
              </div>
              <div>
                <p className="text-xs text-slate-500">Project Details</p>
                <p className="text-slate-300">{selected.projectType}</p>
                {selected.projectBudget ? (
                  <p className="text-xs text-slate-400">
                    Budget: {selected.projectBudget}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="whitespace-pre-line rounded-xl border border-slate-800 bg-slate-950/60 p-4 leading-relaxed text-slate-200">
              {selected.message}
            </div>
            <p className="text-xs text-slate-500">
              Received: {new Date(selected.createdAt).toLocaleString()}
            </p>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Delete inquiry from "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminMessage(deleteTarget._id);
            addToast("success", "Message deleted");
            setDeleteTarget(null);
            loadMessages();
          } catch (err) {
            addToast("error", err instanceof Error ? err.message : "Delete failed");
          } finally {
            setDeleting(false);
          }
        }}
      />
    </AdminShell>
  );
}
