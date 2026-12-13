"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { Loader2, Save } from "lucide-react";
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
import { getAdminProfile, updateAdminProfile } from "@/services/adminService";
import { useAdminStore } from "@/store/authStore";
import { ProfileData } from "@/types/admin";

const profileSchema = Yup.object({
  fullName: Yup.string().required("Full name is required"),
  headline: Yup.string().required("Headline is required"),
  shortBio: Yup.string().required("Short bio is required"),
  email: Yup.string().email("Invalid email").nullable(),
});

export default function ProfilePage() {
  const { addToast } = useAdminStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminProfile()
      .then((res) => setProfile(res.data.profile))
      .catch((err) =>
        addToast("error", err instanceof Error ? err.message : "Load failed")
      )
      .finally(() => setLoading(false));
  }, [addToast]);

  const initialValues = {
    fullName: profile?.fullName || "",
    headline: profile?.headline || "",
    rotatingTitlesText: (profile?.rotatingTitles || []).join(", "),
    shortBio: profile?.shortBio || "",
    aboutTitle: profile?.aboutTitle || "",
    aboutDescription: profile?.aboutDescription || "",
    developmentApproach: profile?.developmentApproach || "",
    technicalInterestsText: (profile?.technicalInterests || []).join(", "),
    careerObjectives: profile?.careerObjectives || "",
    avatarUrl: profile?.avatar?.url || "",
    avatarPublicId: profile?.avatar?.publicId || "",
    resumeUrl: profile?.resume?.url || "",
    resumePublicId: profile?.resume?.publicId || "",
    resumeFileName: profile?.resume?.fileName || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
    availabilityStatus: profile?.availabilityStatus || "available",
    availabilityText: profile?.availabilityText || "",
    yearsOfExperience: profile?.stats?.yearsOfExperience ?? 0,
    projectsCompleted: profile?.stats?.projectsCompleted ?? 0,
    technologiesCount: profile?.stats?.technologiesCount ?? 0,
    happyClients: profile?.stats?.happyClients ?? 0,
    github: profile?.socialLinks?.github || "",
    linkedin: profile?.socialLinks?.linkedin || "",
    twitter: profile?.socialLinks?.twitter || "",
    website: profile?.socialLinks?.website || "",
    seoTitle: profile?.seo?.title || "",
    seoDescription: profile?.seo?.description || "",
  };

  return (
    <AdminShell>
      <PageHeader
        title="Profile Management"
        description="Update your developer identity, bio, resume, stats, social links, and SEO metadata."
      />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={profileSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const splitList = (raw: string) =>
                raw
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

              const payload: Partial<ProfileData> = {
                fullName: values.fullName,
                headline: values.headline,
                rotatingTitles: splitList(values.rotatingTitlesText),
                shortBio: values.shortBio,
                aboutTitle: values.aboutTitle,
                aboutDescription: values.aboutDescription,
                developmentApproach: values.developmentApproach,
                technicalInterests: splitList(values.technicalInterestsText),
                careerObjectives: values.careerObjectives,
                avatar: {
                  url: values.avatarUrl,
                  publicId: values.avatarPublicId,
                  alt: values.fullName,
                },
                resume: {
                  url: values.resumeUrl,
                  publicId: values.resumePublicId,
                  fileName: values.resumeFileName,
                },
                email: values.email,
                phone: values.phone,
                location: values.location,
                availabilityStatus:
                  values.availabilityStatus as ProfileData["availabilityStatus"],
                availabilityText: values.availabilityText,
                stats: {
                  yearsOfExperience: Number(values.yearsOfExperience) || 0,
                  projectsCompleted: Number(values.projectsCompleted) || 0,
                  technologiesCount: Number(values.technologiesCount) || 0,
                  happyClients: Number(values.happyClients) || 0,
                },
                socialLinks: {
                  github: values.github,
                  linkedin: values.linkedin,
                  twitter: values.twitter,
                  website: values.website,
                  youtube: profile?.socialLinks?.youtube || "",
                  dribbble: profile?.socialLinks?.dribbble || "",
                },
                seo: {
                  title: values.seoTitle,
                  description: values.seoDescription,
                  keywords: profile?.seo?.keywords || [],
                  ogImage: profile?.seo?.ogImage || "",
                },
              };

              const res = await updateAdminProfile(payload);
              setProfile(res.data.profile);
              addToast("success", "Profile updated successfully");
            } catch (err) {
              addToast(
                "error",
                err instanceof Error ? err.message : "Failed to save profile"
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
                  <label className={LABEL_CLASS}>Full Name *</label>
                  <Field name="fullName" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="fullName"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline *</label>
                  <Field name="headline" className={INPUT_CLASS} />
                  <ErrorMessage
                    name="headline"
                    component="p"
                    className="mt-1 text-xs text-rose-400"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>
                    Rotating Titles (comma-separated)
                  </label>
                  <Field name="rotatingTitlesText" className={INPUT_CLASS} />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Short Bio *</label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="shortBio"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                <MediaUploadField
                  label="Profile Avatar"
                  value={values.avatarUrl}
                  folder="portfolio/profile"
                  onChange={(res) => {
                    setFieldValue("avatarUrl", res.url);
                    setFieldValue("avatarPublicId", res.publicId);
                  }}
                  onClear={() => {
                    setFieldValue("avatarUrl", "");
                    setFieldValue("avatarPublicId", "");
                  }}
                />
                <MediaUploadField
                  label="Resume (PDF)"
                  value={values.resumeUrl}
                  accept="application/pdf"
                  folder="portfolio/resume"
                  isDocument
                  onChange={(res) => {
                    setFieldValue("resumeUrl", res.url);
                    setFieldValue("resumePublicId", res.publicId);
                    setFieldValue("resumeFileName", res.fileName || "resume.pdf");
                  }}
                  onClear={() => {
                    setFieldValue("resumeUrl", "");
                    setFieldValue("resumePublicId", "");
                    setFieldValue("resumeFileName", "");
                  }}
                />
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>About Section Title</label>
                  <Field name="aboutTitle" className={INPUT_CLASS} />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>About Description</label>
                  <Field
                    as="textarea"
                    rows={4}
                    name="aboutDescription"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Development Approach</label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="developmentApproach"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Career Objectives</label>
                  <Field
                    as="textarea"
                    rows={3}
                    name="careerObjectives"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>
                    Technical Interests (comma-separated)
                  </label>
                  <Field name="technicalInterestsText" className={INPUT_CLASS} />
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Years Experience</label>
                  <Field
                    type="number"
                    name="yearsOfExperience"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Projects Completed</label>
                  <Field
                    type="number"
                    name="projectsCompleted"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Technologies Count</label>
                  <Field
                    type="number"
                    name="technologiesCount"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Happy Clients</label>
                  <Field
                    type="number"
                    name="happyClients"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Email</label>
                  <Field name="email" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Phone</label>
                  <Field name="phone" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Location</label>
                  <Field name="location" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Availability Status</label>
                  <Field as="select" name="availabilityStatus" className={INPUT_CLASS}>
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                    <option value="unavailable">Unavailable</option>
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL_CLASS}>Availability Banner Text</label>
                  <Field name="availabilityText" className={INPUT_CLASS} />
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <Field name="github" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>LinkedIn URL</label>
                  <Field name="linkedin" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Twitter / X URL</label>
                  <Field name="twitter" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Website URL</label>
                  <Field name="website" className={INPUT_CLASS} />
                </div>
              </div>

              <div className="grid gap-5 border-t border-slate-800 pt-6 md:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>SEO Title</label>
                  <Field name="seoTitle" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>SEO Description</label>
                  <Field name="seoDescription" className={INPUT_CLASS} />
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
                  Save Profile
                </button>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </AdminShell>
  );
}
