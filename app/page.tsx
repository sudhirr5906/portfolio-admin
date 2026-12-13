"use client";

import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import {
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatCard,
} from "@/components/ui/DataPrimitives";
import { getDashboardSummary } from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { DashboardSummary } from "@/types/admin";

export default function AdminDashboardPage() {
  const { addToast } = useAdminStore();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then((res) => {
        if (active) setSummary(res.data);
      })
      .catch((err) => {
        if (active) {
          addToast(
            "error",
            err instanceof Error ? err.message : "Failed to load dashboard"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [addToast]);

  return (
    <AdminShell>
      <PageHeader
        title="Dashboard Overview"
        description="Snapshot of your portfolio content, projects, and incoming client messages."
        action={
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Manage Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading dashboard metrics..." />
      ) : !summary ? (
        <EmptyState
          title="Dashboard unavailable"
          description="Could not fetch summary metrics from the backend API."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Projects"
              value={summary.counts.totalProjects}
              sublabel={`${summary.counts.publishedProjects} published · ${summary.counts.draftProjects} drafts`}
              accent="sky"
            />
            <StatCard
              label="Unread Messages"
              value={summary.counts.unreadMessages}
              sublabel={`${summary.counts.totalMessages} total inquiries`}
              accent="amber"
            />
            <StatCard
              label="Skills & Experience"
              value={summary.counts.totalSkills}
              sublabel={`${summary.counts.totalExperiences} experience records`}
              accent="emerald"
            />
            <StatCard
              label="Services & Reviews"
              value={summary.counts.totalServices}
              sublabel={`${summary.counts.totalTestimonials} testimonials`}
              accent="violet"
            />
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Mail className="h-5 w-5 text-sky-400" />
                Recent Contact Messages
              </h2>
              <Link
                href="/messages"
                className="text-xs font-semibold text-sky-400 hover:underline"
              >
                View All Messages
              </Link>
            </div>

            {summary.recentMessages.length === 0 ? (
              <p className="py-6 text-sm text-slate-400">
                No contact inquiries received yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-800">
                {summary.recentMessages.map((msg) => (
                  <div
                    key={msg._id}
                    className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {!msg.isRead ? (
                          <span className="h-2 w-2 rounded-full bg-sky-400" />
                        ) : null}
                        <p className="truncate text-sm font-semibold text-white">
                          {msg.subject}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {msg.name} ({msg.email}) · {msg.projectType}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-500">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
