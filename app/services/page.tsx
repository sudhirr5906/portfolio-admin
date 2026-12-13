"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { Edit3, Loader2, Plus, Trash2 } from "lucide-react";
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
import {
  createAdminService,
  deleteAdminService,
  getAdminServices,
  updateAdminService,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { ServiceItem } from "@/types/admin";

const serviceSchema = Yup.object({
  title: Yup.string().min(2).required("Title is required"),
  description: Yup.string().min(10).required("Description is required"),
});

export default function ServicesPage() {
  const { addToast } = useAdminStore();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminServices();
      setItems(res.data.services);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AdminShell>
      <PageHeader
        title="Services Management"
        description="Manage services displayed on your public portfolio."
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
            Add Service
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No services configured" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((svc) => (
            <div
              key={svc._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{svc.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      svc.isEnabled
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {svc.isEnabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{svc.description}</p>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(svc);
                    setModalOpen(true);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(svc)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Service" : "Add Service"}
      >
        <Formik
          enableReinitialize
          initialValues={{
            title: editing?.title || "",
            icon: editing?.icon || "layers",
            description: editing?.description || "",
            benefitsText: (editing?.benefits || []).join("\n"),
            ctaText: editing?.ctaText || "Discuss Your Project",
            displayOrder: editing?.displayOrder ?? 0,
            isEnabled: editing?.isEnabled ?? true,
          }}
          validationSchema={serviceSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload: Partial<ServiceItem> = {
                title: values.title,
                icon: values.icon,
                description: values.description,
                benefits: values.benefitsText
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
                ctaText: values.ctaText,
                displayOrder: Number(values.displayOrder) || 0,
                isEnabled: values.isEnabled,
              };
              if (editing) {
                await updateAdminService(editing._id, payload);
                addToast("success", "Service updated");
              } else {
                await createAdminService(payload);
                addToast("success", "Service created");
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
          {({ isSubmitting }) => (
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
                  <label className={LABEL_CLASS}>Icon Key</label>
                  <Field name="icon" className={INPUT_CLASS} />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Description *</label>
                <Field
                  as="textarea"
                  rows={3}
                  name="description"
                  className={INPUT_CLASS}
                />
                <ErrorMessage
                  name="description"
                  component="p"
                  className="mt-1 text-xs text-rose-400"
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Benefits (one per line)</label>
                <Field
                  as="textarea"
                  rows={3}
                  name="benefitsText"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>CTA Button Text</label>
                  <Field name="ctaText" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Display Order</label>
                  <Field type="number" name="displayOrder" className={INPUT_CLASS} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <Field type="checkbox" name="isEnabled" className="h-4 w-4" />
                Enabled
              </label>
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
        title="Delete Service"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminService(deleteTarget._id);
            addToast("success", "Service deleted");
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
