"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import * as Yup from "yup";
import { AdminShell } from "@/components/layout/AdminShell";
import {
  ConfirmDialog,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  LoadingSpinner,
  Modal,
  PageHeader,
} from "@/components/ui/DataPrimitives";
import { MediaUploadField } from "@/components/ui/MediaUploadField";
import { PROJECT_CATEGORIES } from "@/constants/navigation";
import {
  createAdminProject,
  deleteAdminProject,
  getAdminProjects,
  updateAdminProject,
  uploadAdminMedia,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { MediaRef, PaginationMeta, ProjectItem } from "@/types/admin";

const urlRule = Yup.string()
  .nullable()
  .test("valid-url", "Enter a valid http/https URL", (val) => {
    if (!val) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  });

const projectSchema = Yup.object({
  title: Yup.string().min(2).required("Title is required"),
  shortDescription: Yup.string()
    .min(10, "Minimum 10 characters")
    .required("Short description is required"),
  category: Yup.string().oneOf([...PROJECT_CATEGORIES]).required(),
  liveUrl: urlRule,
  githubUrl: urlRule,
});

const splitLines = (raw: string) =>
  raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const splitComma = (raw: string) =>
  raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export default function ProjectsPage() {
  const { addToast } = useAdminStore();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminProjects({
        page,
        limit: 10,
        category,
        status,
        search,
        sort: sort === "newest" ? "newest" : undefined,
      });
      setProjects(res.data.projects);
      setPagination(res.data.pagination);
    } catch (err) {
      addToast(
        "error",
        err instanceof Error ? err.message : "Failed to load projects"
      );
    } finally {
      setLoading(false);
    }
  }, [page, category, status, search, sort, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProjects();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminProject(deleteTarget._id);
      addToast("success", "Project deleted");
      setDeleteTarget(null);
      loadProjects();
    } catch (err) {
      addToast(
        "error",
        err instanceof Error ? err.message : "Failed to delete project"
      );
    } finally {
      setDeleting(false);
    }
  };

  const initialValues = {
    title: editing?.title || "",
    slug: editing?.slug || "",
    shortDescription: editing?.shortDescription || "",
    overview: editing?.overview || "",
    detailedDescription: editing?.detailedDescription || "",
    category: editing?.category || "fullstack",
    projectType: editing?.projectType || "Full Stack Application",
    technologiesText: (editing?.technologies || []).join(", "),
    objectivesText: (editing?.objectives || []).join("\n"),
    problemStatement: editing?.problemStatement || "",
    solution: editing?.solution || "",
    featuresText: (editing?.features || []).join("\n"),
    challengesText: (editing?.challenges || []).join("\n"),
    solutionsText: (editing?.solutionsImplemented || []).join("\n"),
    resultsText: (editing?.results || []).join("\n"),
    thumbnailUrl: editing?.thumbnail?.url || "",
    thumbnailPublicId: editing?.thumbnail?.publicId || "",
    gallery: editing?.gallery || ([] as MediaRef[]),
    liveUrl: editing?.liveUrl || "",
    githubUrl: editing?.githubUrl || "",
    featured: editing?.featured || false,
    status: editing?.status || "draft",
    displayOrder: editing?.displayOrder ?? 0,
    metaTitle: editing?.seo?.metaTitle || "",
    metaDescription: editing?.seo?.metaDescription || "",
  };

  return (
    <AdminShell>
      <PageHeader
        title="Projects"
        description="Create, edit, publish, feature, and order portfolio projects."
        action={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            <Plus className="h-4 w-4" />
            Add Project
          </button>
        }
      />

      {/* Filters */}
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
            placeholder="Search projects..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
          className={`${INPUT_CLASS} sm:w-44`}
        >
          <option value="all">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className={`${INPUT_CLASS} sm:w-40`}
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
          className={`${INPUT_CLASS} sm:w-44`}
        >
          <option value="order">Sort: Display Order</option>
          <option value="newest">Sort: Newest First</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Add a new project or adjust your search/filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {projects.map((proj) => (
                  <tr key={proj._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">
                          {proj.title}
                        </span>
                        {proj.featured ? (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">
                        /{proj.slug}
                      </p>
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-300">
                      {proj.category}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          proj.status === "published"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-400">
                      {proj.displayOrder}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {proj.liveUrl ? (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open live URL"
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-sky-400"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(proj);
                            setModalOpen(true);
                          }}
                          aria-label="Edit project"
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(proj)}
                          aria-label="Delete project"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-xs text-slate-400">
              <span>
                Page {pagination.currentPage} of {pagination.totalPages} (
                {pagination.totalRecords} total)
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

      {/* Create / Edit Project Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Project" : "Create Project"}
        maxWidth="max-w-3xl"
      >
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={projectSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload: Partial<ProjectItem> = {
                title: values.title,
                slug: values.slug || undefined,
                shortDescription: values.shortDescription,
                overview: values.overview,
                detailedDescription: values.detailedDescription,
                category: values.category as ProjectItem["category"],
                projectType: values.projectType,
                technologies: splitComma(values.technologiesText),
                objectives: splitLines(values.objectivesText),
                problemStatement: values.problemStatement,
                solution: values.solution,
                features: splitLines(values.featuresText),
                challenges: splitLines(values.challengesText),
                solutionsImplemented: splitLines(values.solutionsText),
                results: splitLines(values.resultsText),
                thumbnail: {
                  url: values.thumbnailUrl,
                  publicId: values.thumbnailPublicId,
                  alt: values.title,
                },
                gallery: values.gallery,
                liveUrl: values.liveUrl,
                githubUrl: values.githubUrl,
                featured: values.featured,
                status: values.status as "draft" | "published",
                displayOrder: Number(values.displayOrder) || 0,
                seo: {
                  metaTitle: values.metaTitle,
                  metaDescription: values.metaDescription,
                },
              };

              if (editing) {
                await updateAdminProject(editing._id, payload);
                addToast("success", "Project updated");
              } else {
                await createAdminProject(payload);
                addToast("success", "Project created");
              }
              setModalOpen(false);
              loadProjects();
            } catch (err) {
              addToast(
                "error",
                err instanceof Error ? err.message : "Save failed"
              );
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Title *</label>
                  <Field name="title" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="title"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug (auto if blank)</label>
                  <Field name="slug" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Category</label>
                  <Field as="select" name="category" className={INPUT_CLASS}>
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Field>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Project Type</label>
                  <Field name="projectType" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Status</label>
                  <Field as="select" name="status" className={INPUT_CLASS}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </Field>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Display Order</label>
                  <Field type="number" name="displayOrder" className={INPUT_CLASS} />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-300">
                <Field type="checkbox" name="featured" className="h-4 w-4" />
                Mark as Featured Project
              </label>

              <div>
                <label className={LABEL_CLASS}>Short Description *</label>
                <Field
                  as="textarea"
                  rows={2}
                  name="shortDescription"
                  className={INPUT_CLASS}
                />
                <ErrorMessage
                  name="shortDescription"
                  component="p"
                  className="mt-1 text-xs text-rose-400"
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Technologies (comma-separated)
                </label>
                <Field name="technologiesText" className={INPUT_CLASS} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Live Website URL</label>
                  <Field name="liveUrl" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="liveUrl"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <Field name="githubUrl" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="githubUrl"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
              </div>

              <MediaUploadField
                label="Project Thumbnail"
                value={values.thumbnailUrl}
                folder="portfolio/projects"
                onChange={(res) => {
                  setFieldValue("thumbnailUrl", res.url);
                  setFieldValue("thumbnailPublicId", res.publicId);
                }}
                onClear={() => {
                  setFieldValue("thumbnailUrl", "");
                  setFieldValue("thumbnailPublicId", "");
                }}
              />

              <div>
                <span className={LABEL_CLASS}>
                  Project Gallery ({values.gallery.length} images)
                </span>
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  {values.gallery.map((g, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs"
                    >
                      <span className="max-w-[120px] truncate">{g.url}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFieldValue(
                            "gallery",
                            values.gallery.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-rose-400 hover:text-rose-300"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <label className="cursor-pointer rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                    + Add Screenshot
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const res = await uploadAdminMedia(
                            file,
                            "portfolio/projects/gallery"
                          );
                          setFieldValue("gallery", [
                            ...values.gallery,
                            {
                              url: res.data.media.url,
                              publicId: res.data.media.publicId,
                              alt: values.title,
                              caption: "",
                            },
                          ]);
                          addToast("success", "Screenshot added");
                        } catch (err) {
                          addToast(
                            "error",
                            err instanceof Error
                              ? err.message
                              : "Upload failed"
                          );
                        } finally {
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Overview</label>
                <Field
                  as="textarea"
                  rows={2}
                  name="overview"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Detailed Description</label>
                <Field
                  as="textarea"
                  rows={3}
                  name="detailedDescription"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Problem Statement</label>
                  <Field
                    as="textarea"
                    rows={2}
                    name="problemStatement"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Solution</label>
                  <Field
                    as="textarea"
                    rows={2}
                    name="solution"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Objectives (one per line)
                  </label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="objectivesText"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Key Features (one per line)
                  </label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="featuresText"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Challenges (one per line)
                  </label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="challengesText"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>
                    Solutions Implemented (one per line)
                  </label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="solutionsText"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Results (one per line)</label>
                <Field
                  as="textarea"
                  rows={2}
                  name="resultsText"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>SEO Meta Title</label>
                  <Field name="metaTitle" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>SEO Meta Description</label>
                  <Field name="metaDescription" className={INPUT_CLASS} />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {editing ? "Update Project" : "Create Project"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminShell>
  );
}
