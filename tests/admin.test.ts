import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ADMIN_NAV_ITEMS,
  EMPLOYMENT_TYPES,
  PROJECT_CATEGORIES,
  SKILL_CATEGORIES,
} from "../constants/navigation.ts";
import { AdminApiError } from "../services/apiClient.ts";

describe("Admin Constants & API Error Handling", () => {
  it("ADMIN_NAV_ITEMS covers all 10 dashboard management routes", () => {
    assert.equal(ADMIN_NAV_ITEMS.length, 10);
    const hrefs: string[] = ADMIN_NAV_ITEMS.map((item) => item.href);
    for (const expected of [
      "/",
      "/profile",
      "/projects",
      "/skills",
      "/experiences",
      "/services",
      "/testimonials",
      "/messages",
      "/media",
      "/settings",
    ]) {
      assert.ok(hrefs.includes(expected), `Missing admin route: ${expected}`);
    }
  });

  it("Category and employment enums match backend contracts", () => {
    assert.deepEqual(
      [...PROJECT_CATEGORIES],
      ["fullstack", "nextjs", "mern", "frontend", "backend", "other"]
    );
    assert.deepEqual(
      [...SKILL_CATEGORIES],
      ["frontend", "backend", "database", "tools", "other"]
    );
    assert.deepEqual(
      [...EMPLOYMENT_TYPES],
      ["full-time", "part-time", "contract", "freelance", "internship"]
    );
  });

  it("AdminApiError preserves HTTP status and field validation errors", () => {
    const err = new AdminApiError(422, "Validation failed", [
      { field: "email", message: "Valid email is required" },
    ]);
    assert.equal(err.status, 422);
    assert.equal(err.message, "Validation failed");
    assert.equal(err.errors?.[0]?.field, "email");
  });
});
