"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { Edit3, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { SKILL_CATEGORIES } from "@/constants/navigation";
import {
  createAdminSkill,
  deleteAdminSkill,
  getAdminSkills,
  updateAdminSkill,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { SkillItem } from "@/types/admin";

const skillSchema = Yup.object({
  name: Yup.string().required("Skill name is required"),
  category: Yup.string().oneOf([...SKILL_CATEGORIES]).required(),
  proficiency: Yup.number().min(0).max(100).nullable(),
});

export default function SkillsPage() {
  const { addToast } = useAdminStore();
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const matchesCat = categoryFilter === "all" || s.category === categoryFilter;
      const matchesSearch =
        !search.trim() ||
        s.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [skills, categoryFilter, search]);
  const [editing, setEditing] = useState<SkillItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminSkills();
      setSkills(res.data.skills);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const toggleEnabled = async (skill: SkillItem) => {
    try {
      await updateAdminSkill(skill._id, { isEnabled: !skill.isEnabled });
      addToast("success", "Skill status updated");
      loadSkills();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <AdminShell>
      <PageHeader
        title="Skills Management"
        description="Manage technical skills, categories, icons, order, and visibility."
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
            Add Skill
          </button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${INPUT_CLASS} sm:w-44`}
        >
          <option value="all">All Categories</option>
          {SKILL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filteredSkills.length === 0 ? (
        <EmptyState title="No matching skills" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Skill</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Icon</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredSkills.map((skill) => (
                  <tr key={skill._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {skill.name}
                    </td>
                    <td className="px-5 py-3.5 capitalize text-slate-300">
                      {skill.category}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                      {skill.icon || "code"}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                      {skill.displayOrder}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleEnabled(skill)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          skill.isEnabled
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {skill.isEnabled ? "Enabled" : "Disabled"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(skill);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Skill" : "Add Skill"}
        maxWidth="max-w-lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            name: editing?.name || "",
            category: editing?.category || "frontend",
            icon: editing?.icon || "code",
            proficiency: editing?.proficiency ?? "",
            showProficiency: editing?.showProficiency || false,
            displayOrder: editing?.displayOrder ?? 0,
            isEnabled: editing?.isEnabled ?? true,
          }}
          validationSchema={skillSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload: Partial<SkillItem> = {
                name: values.name,
                category: values.category as SkillItem["category"],
                icon: values.icon,
                proficiency:
                  values.proficiency === "" ? null : Number(values.proficiency),
                showProficiency: values.showProficiency,
                displayOrder: Number(values.displayOrder) || 0,
                isEnabled: values.isEnabled,
              };
              if (editing) {
                await updateAdminSkill(editing._id, payload);
                addToast("success", "Skill updated");
              } else {
                await createAdminSkill(payload);
                addToast("success", "Skill created");
              }
              setModalOpen(false);
              loadSkills();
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
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Skill Name *</label>
                <Field name="name" className={INPUT_CLASS} />
                <ErrorMessage
                  name="name"
                  component="p"
                  className="mt-1 text-xs text-rose-400"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Category</label>
                  <Field as="select" name="category" className={INPUT_CLASS}>
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Field>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Icon Key</label>
                  <Field name="icon" placeholder="code, server, database" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Proficiency (0-100)</label>
                  <Field type="number" name="proficiency" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Display Order</label>
                  <Field type="number" name="displayOrder" className={INPUT_CLASS} />
                </div>
              </div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <Field type="checkbox" name="showProficiency" className="h-4 w-4" />
                  Show proficiency bar
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <Field type="checkbox" name="isEnabled" className="h-4 w-4" />
                  Enabled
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
        title="Delete Skill"
        description={`Delete "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteAdminSkill(deleteTarget._id);
            addToast("success", "Skill deleted");
            setDeleteTarget(null);
            loadSkills();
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
