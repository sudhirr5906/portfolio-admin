"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { Check, Edit3, Loader2, Plus, Star, Trash2 } from "lucide-react";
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
import {
  createAdminTestimonial,
  deleteAdminTestimonial,
  getAdminTestimonials,
  updateAdminTestimonial,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { TestimonialItem } from "@/types/admin";

const testimonialSchema = Yup.object({
  clientName: Yup.string().min(2).required("Client name is required"),
  review: Yup.string().min(10).required("Review is required"),
  rating: Yup.number().min(1).max(5).required(),
});

export default function TestimonialsPage() {
  const { addToast } = useAdminStore();
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminTestimonials();
      setItems(res.data.testimonials);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFlag = async (
    item: TestimonialItem,
    field: "isApproved" | "isPublished"
  ) => {
    try {
      await updateAdminTestimonial(item._id, { [field]: !item[field] });
      addToast("success", "Testimonial updated");
      load();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <AdminShell>
      <PageHeader
        title="Testimonials"
        description="Approve, publish, and manage client reviews."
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
            Add Testimonial
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No testimonials yet" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-white">{item.clientName}</p>
                    <p className="text-xs text-slate-400">
                      {[item.clientDesignation, item.companyName]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-xs font-semibold">{item.rating}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-300">{item.review}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFlag(item, "isApproved")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.isApproved
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {item.isApproved ? "Approved" : "Unapproved"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFlag(item, "isPublished")}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.isPublished
                        ? "bg-sky-500/15 text-sky-400"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(item);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Testimonial" : "Add Testimonial"}
      >
        <Formik
          enableReinitialize
          initialValues={{
            clientName: editing?.clientName || "",
            clientDesignation: editing?.clientDesignation || "",
            companyName: editing?.companyName || "",
            avatarUrl: editing?.avatar?.url || "",
            avatarPublicId: editing?.avatar?.publicId || "",
            review: editing?.review || "",
            rating: editing?.rating ?? 5,
            isApproved: editing?.isApproved ?? true,
            isPublished: editing?.isPublished ?? true,
            displayOrder: editing?.displayOrder ?? 0,
          }}
          validationSchema={testimonialSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload: Partial<TestimonialItem> = {
                clientName: values.clientName,
                clientDesignation: values.clientDesignation,
                companyName: values.companyName,
                avatar: {
                  url: values.avatarUrl,
                  publicId: values.avatarPublicId,
                  alt: values.clientName,
                },
                review: values.review,
                rating: Number(values.rating) || 5,
                isApproved: values.isApproved,
                isPublished: values.isPublished,
                displayOrder: Number(values.displayOrder) || 0,
              };
              if (editing) {
                await updateAdminTestimonial(editing._id, payload);
                addToast("success", "Testimonial updated");
              } else {
                await createAdminTestimonial(payload);
                addToast("success", "Testimonial created");
              }
              setModalOpen(false);
              load();
            } catch (err) {
              addToast("error", err instanceof Error ? err.message : "Save failed");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Client Name *</label>
                  <Field name="clientName" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="clientName"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Designation</label>
                  <Field name="clientDesignation" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Company</label>
                  <Field name="companyName" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Rating (1-5)</label>
                  <Field
                    type="number"
                    min={1}
                    max={5}
                    name="rating"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <MediaUploadField
                label="Client Avatar"
                value={values.avatarUrl}
                folder="portfolio/testimonials"
                onChange={(res) => {
                  setFieldValue("avatarUrl", res.url);
                  setFieldValue("avatarPublicId", res.publicId);
                }}
                onClear={() => {
                  setFieldValue("avatarUrl", "");
                  setFieldValue("avatarPublicId", "");
                }}
              />

              <div>
                <label className={LABEL_CLASS}>Review *</label>
                <Field
                  as="textarea"
                  rows={4}
                  name="review"
                  className={INPUT_CLASS}
                />
                <ErrorMessage
                  name="review"
                  component="p"
                  className="mt-1 text-xs text-rose-400"
                />
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <Field type="checkbox" name="isApproved" className="h-4 w-4" />
                  Approved
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <Field type="checkbox" name="isPublished" className="h-4 w-4" />
                  Published
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        description={`Delete testimonial from "${deleteTarget?.clientName}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminTestimonial(deleteTarget._id);
            addToast("success", "Testimonial deleted");
            setDeleteTarget(null);
            load();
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
