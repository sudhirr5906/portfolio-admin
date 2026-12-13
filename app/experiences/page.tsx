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
import { EMPLOYMENT_TYPES } from "@/constants/navigation";
import {
  createAdminExperience,
  deleteAdminExperience,
  getAdminExperiences,
  updateAdminExperience,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { ExperienceItem } from "@/types/admin";

const experienceSchema = Yup.object({
  companyName: Yup.string().required("Company name is required"),
  position: Yup.string().required("Position is required"),
  startDate: Yup.string().required("Start date is required"),
  endDate: Yup.string()
    .nullable()
    .test(
      "after-start",
      "End date must be on or after start date",
      function (value) {
        const { isCurrent, startDate } = this.parent;
        if (isCurrent || !value || !startDate) return true;
        return new Date(value) >= new Date(startDate);
      }
    ),
});

const toInputDate = (iso?: string | null) =>
  iso ? new Date(iso).toISOString().slice(0, 10) : "";

export default function ExperiencesPage() {
  const { addToast } = useAdminStore();
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminExperiences();
      setItems(res.data.experiences);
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
        title="Experience Management"
        description="Manage work history, roles, dates, responsibilities, and technologies."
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
            Add Experience
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState title="No experience records yet" />
      ) : (
        <div className="space-y-4">
          {items.map((exp) => (
            <div
              key={exp._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-base font-bold text-white">
                  {exp.position}{" "}
                  <span className="text-sky-400">@ {exp.companyName}</span>
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {toInputDate(exp.startDate)} →{" "}
                  {exp.isCurrent ? "Present" : toInputDate(exp.endDate) || "—"} ·{" "}
                  {exp.employmentType}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(exp);
                    setModalOpen(true);
                  }}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(exp)}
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
        title={editing ? "Edit Experience" : "Add Experience"}
      >
        <Formik
          enableReinitialize
          initialValues={{
            companyName: editing?.companyName || "",
            position: editing?.position || "",
            employmentType: editing?.employmentType || "full-time",
            startDate: toInputDate(editing?.startDate),
            endDate: toInputDate(editing?.endDate),
            isCurrent: editing?.isCurrent || false,
            location: editing?.location || "",
            companyUrl: editing?.companyUrl || "",
            responsibilitiesText: (editing?.responsibilities || []).join("\n"),
            technologiesText: (editing?.technologies || []).join(", "),
            displayOrder: editing?.displayOrder ?? 0,
          }}
          validationSchema={experienceSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload: Partial<ExperienceItem> = {
                companyName: values.companyName,
                position: values.position,
                employmentType:
                  values.employmentType as ExperienceItem["employmentType"],
                startDate: values.startDate,
                endDate: values.isCurrent ? null : values.endDate || null,
                isCurrent: values.isCurrent,
                location: values.location,
                companyUrl: values.companyUrl,
                responsibilities: values.responsibilitiesText
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
                technologies: values.technologiesText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
                displayOrder: Number(values.displayOrder) || 0,
              };
              if (editing) {
                await updateAdminExperience(editing._id, payload);
                addToast("success", "Experience updated");
              } else {
                await createAdminExperience(payload);
                addToast("success", "Experience added");
              }
              setModalOpen(false);
              load();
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
          {({ values, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Company Name *</label>
                  <Field name="companyName" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="companyName"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Position *</label>
                  <Field name="position" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="position"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Employment Type</label>
                  <Field
                    as="select"
                    name="employmentType"
                    className={INPUT_CLASS}
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Field>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Location</label>
                  <Field name="location" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Start Date *</label>
                  <Field type="date" name="startDate" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="startDate"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>End Date</label>
                  <Field
                    type="date"
                    name="endDate"
                    disabled={values.isCurrent}
                    className={`${INPUT_CLASS} disabled:opacity-40`}
                  />
                  <ErrorMessage
                    name="endDate"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-300">
                <Field type="checkbox" name="isCurrent" className="h-4 w-4" />
                Currently working here
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Company Website URL</label>
                  <Field name="companyUrl" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Display Order</label>
                  <Field
                    type="number"
                    name="displayOrder"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Responsibilities (one per line)
                </label>
                <Field
                  as="textarea"
                  rows={4}
                  name="responsibilitiesText"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Technologies (comma-separated)
                </label>
                <Field name="technologiesText" className={INPUT_CLASS} />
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
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Save
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        description={`Delete experience at "${deleteTarget?.companyName}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminExperience(deleteTarget._id);
            addToast("success", "Experience deleted");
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
