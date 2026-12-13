"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { KeyRound, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import { AdminShell } from "@/components/layout/AdminShell";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  LoadingSpinner,
  PageHeader,
} from "@/components/ui/DataPrimitives";
import { MediaUploadField } from "@/components/ui/MediaUploadField";
import {
  changeAdminPassword,
  getAdminSettings,
  updateAdminSettings,
} from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { SiteSettingsData } from "@/types/admin";

const optionalUrlRule = Yup.string()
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

const settingsSchema = Yup.object({
  siteTitle: Yup.string().min(2).required("Site title is required"),
  contactEmail: Yup.string().email("Invalid email").nullable(),
  resumeUrl: optionalUrlRule,
  ogImage: optionalUrlRule,
  github: optionalUrlRule,
  linkedin: optionalUrlRule,
  twitter: optionalUrlRule,
  website: optionalUrlRule,
});

const passwordSchema = Yup.object({
  currentPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .min(8, "Minimum 8 characters")
    .required("New password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords do not match")
    .required("Please confirm your new password"),
});

export default function SettingsPage() {
  const router = useRouter();
  const { setAdmin, addToast } = useAdminStore();
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminSettings()
      .then((res) => setSettings(res.data.settings))
      .catch((err) =>
        addToast("error", err instanceof Error ? err.message : "Load failed")
      )
      .finally(() => setLoading(false));
  }, [addToast]);

  return (
    <AdminShell>
      <PageHeader
        title="Site Settings & Security"
        description="Configure global metadata, contact details, social links, theme defaults, and admin password."
      />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          <Formik
            enableReinitialize
            initialValues={{
              siteTitle: settings?.siteTitle || "",
              siteDescription: settings?.siteDescription || "",
              logoUrl: settings?.logo?.url || "",
              logoPublicId: settings?.logo?.publicId || "",
              faviconUrl: settings?.favicon?.url || "",
              faviconPublicId: settings?.favicon?.publicId || "",
              defaultTheme: settings?.defaultTheme || "dark",
              availabilityStatus: settings?.availabilityStatus || "available",
              contactEmail: settings?.contactEmail || "",
              contactPhone: settings?.contactPhone || "",
              location: settings?.location || "",
              resumeUrl: settings?.resumeUrl || "",
              footerText: settings?.footerText || "",
              copyrightText: settings?.copyrightText || "",
              github: settings?.socialLinks?.github || "",
              linkedin: settings?.socialLinks?.linkedin || "",
              twitter: settings?.socialLinks?.twitter || "",
              website: settings?.socialLinks?.website || "",
              metaTitle: settings?.seo?.metaTitle || "",
              metaDescription: settings?.seo?.metaDescription || "",
              ogImage: settings?.seo?.ogImage || "",
              twitterHandle: settings?.seo?.twitterHandle || "",
            }}
            validationSchema={settingsSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const payload: Partial<SiteSettingsData> = {
                  siteTitle: values.siteTitle,
                  siteDescription: values.siteDescription,
                  logo: {
                    url: values.logoUrl,
                    publicId: values.logoPublicId,
                    alt: values.siteTitle,
                  },
                  favicon: {
                    url: values.faviconUrl,
                    publicId: values.faviconPublicId,
                  },
                  defaultTheme:
                    values.defaultTheme as SiteSettingsData["defaultTheme"],
                  availabilityStatus:
                    values.availabilityStatus as SiteSettingsData["availabilityStatus"],
                  contactEmail: values.contactEmail,
                  contactPhone: values.contactPhone,
                  location: values.location,
                  resumeUrl: values.resumeUrl,
                  footerText: values.footerText,
                  copyrightText: values.copyrightText,
                  socialLinks: {
                    github: values.github,
                    linkedin: values.linkedin,
                    twitter: values.twitter,
                    website: values.website,
                    youtube: settings?.socialLinks?.youtube || "",
                    dribbble: settings?.socialLinks?.dribbble || "",
                  },
                  seo: {
                    metaTitle: values.metaTitle,
                    metaDescription: values.metaDescription,
                    ogImage: values.ogImage,
                    twitterHandle: values.twitterHandle,
                  },
                };
                const res = await updateAdminSettings(payload);
                setSettings(res.data.settings);
                addToast("success", "Site settings saved");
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
              <Form className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Site Title *</label>
                    <Field name="siteTitle" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="siteTitle"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Default Theme</label>
                    <Field as="select" name="defaultTheme" className={INPUT_CLASS}>
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="system">System</option>
                    </Field>
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>Site Description</label>
                    <Field
                      as="textarea"
                      rows={2}
                      name="siteDescription"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                  <MediaUploadField
                    label="Site Logo"
                    value={values.logoUrl}
                    folder="portfolio/branding"
                    onChange={(res) => {
                      setFieldValue("logoUrl", res.url);
                      setFieldValue("logoPublicId", res.publicId);
                    }}
                    onClear={() => {
                      setFieldValue("logoUrl", "");
                      setFieldValue("logoPublicId", "");
                    }}
                  />
                  <MediaUploadField
                    label="Favicon"
                    value={values.faviconUrl}
                    folder="portfolio/branding"
                    onChange={(res) => {
                      setFieldValue("faviconUrl", res.url);
                      setFieldValue("faviconPublicId", res.publicId);
                    }}
                    onClear={() => {
                      setFieldValue("faviconUrl", "");
                      setFieldValue("faviconPublicId", "");
                    }}
                  />
                </div>

                <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Contact Email</label>
                    <Field name="contactEmail" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="contactEmail"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Contact Phone</label>
                    <Field name="contactPhone" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Location</label>
                    <Field name="location" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Availability Status</label>
                    <Field
                      as="select"
                      name="availabilityStatus"
                      className={INPUT_CLASS}
                    >
                      <option value="available">Available</option>
                      <option value="busy">Busy</option>
                      <option value="unavailable">Unavailable</option>
                    </Field>
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>Fallback Resume URL</label>
                    <Field name="resumeUrl" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="resumeUrl"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>GitHub URL</label>
                    <Field name="github" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="github"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>LinkedIn URL</label>
                    <Field name="linkedin" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="linkedin"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Twitter / X URL</label>
                    <Field name="twitter" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="twitter"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Website URL</label>
                    <Field name="website" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="website"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Footer Text</label>
                    <Field name="footerText" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Copyright Text</label>
                    <Field name="copyrightText" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>SEO Meta Title</label>
                    <Field name="metaTitle" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Twitter / X Handle</label>
                    <Field
                      name="twitterHandle"
                      placeholder="@handle"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>SEO OG Image URL</label>
                    <Field name="ogImage" className={INPUT_CLASS} />
                    <ErrorMessage
                      name="ogImage"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>SEO Meta Description</label>
                    <Field name="metaDescription" className={INPUT_CLASS} />
                  </div>
                </div>

                <div className="flex justify-end border-t border-slate-800 pt-6">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Settings
                  </button>
                </div>
              </Form>
            )}
          </Formik>

          {/* Password Change */}
          <Formik
            initialValues={{
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            }}
            validationSchema={passwordSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                const res = await changeAdminPassword({
                  currentPassword: values.currentPassword,
                  newPassword: values.newPassword,
                });
                addToast("success", res.message);
                resetForm();
                setAdmin(null);
                router.replace("/login");
              } catch (err) {
                addToast(
                  "error",
                  err instanceof Error ? err.message : "Password change failed"
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <KeyRound className="h-5 w-5 text-amber-400" />
                  Change Admin Password
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className={LABEL_CLASS}>Current Password</label>
                    <Field
                      type="password"
                      name="currentPassword"
                      className={INPUT_CLASS}
                    />
                    <ErrorMessage
                      name="currentPassword"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>New Password</label>
                    <Field
                      type="password"
                      name="newPassword"
                      className={INPUT_CLASS}
                    />
                    <ErrorMessage
                      name="newPassword"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Confirm Password</label>
                    <Field
                      type="password"
                      name="confirmPassword"
                      className={INPUT_CLASS}
                    />
                    <ErrorMessage
                      name="confirmPassword"
                      component="p"
                      className="mt-1 text-xs text-rose-400"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    Update Password
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}
    </AdminShell>
  );
}
