import type { TenantSlug } from "@dilm/shared-types";
import type { CollectionSlug, Payload } from "payload";

import type { SlotImages } from "./figmaImages";
import { legalName, type CategorySlug } from "./pageContent";
import { jobBody, JOB_SUMMARY, postBody, POSTS } from "./recordContent";

type Outcomes = Record<string, "created" | "skipped">;

export type SeededPosts = { featured: number; highlights: number[] };

const EN = "en";

const ID = "id";

async function ensureRecord(
  payload: Payload,
  collection: "posts" | "jobs",
  tenant: number,
  slug: string,
  data: Record<string, unknown>,
  localized: string[],
  outcomes: Outcomes,
  label: string,
): Promise<number> {
  const {
    docs: [existing],
  } = await payload.find({
    collection,
    where: {
      and: [{ slug: { equals: slug } }, { tenant: { equals: tenant } }],
    },
    limit: 1,
    depth: 0,
    trash: true,
  });
  if (existing) {
    outcomes[label] = "skipped";
    return existing.id;
  }
  const created = await payload.create({
    collection: collection as CollectionSlug,
    locale: EN,
    depth: 0,
    draft: true,
    data: { ...data, slug, tenant } as never,
  });
  await payload.update({
    collection: collection as CollectionSlug,
    id: created.id,
    locale: ID,
    depth: 0,
    draft: true,
    data: Object.fromEntries(
      ["slug", ...localized].map((field) => [
        field,
        field === "slug" ? slug : data[field],
      ]),
    ) as never,
  });
  await payload.update({
    collection: collection as CollectionSlug,
    id: created.id,
    locale: EN,
    depth: 0,
    draft: false,
    data: { _status: "published" } as never,
  });
  outcomes[label] = "created";
  return created.id as number;
}

export async function ensurePosts(
  payload: Payload,
  slug: TenantSlug,
  tenant: number,
  categories: Record<CategorySlug, number>,
  images: SlotImages,
  outcomes: Outcomes,
): Promise<SeededPosts> {
  const seeded: SeededPosts = { featured: 0, highlights: [] };
  for (const post of POSTS) {
    const id = await ensureRecord(
      payload,
      "posts",
      tenant,
      post.slug,
      {
        title: post.title,
        excerpt: post.excerpt,
        primaryCategory: categories[post.category],
        publishedAt: `${post.date}T00:00:00.000Z`,
        ...(post.image ? { coverImage: images[post.image] } : {}),
        ...(post.role === "detail"
          ? { body: postBody(legalName(slug), images) }
          : {}),
      },
      ["title", "excerpt", ...(post.role === "detail" ? ["body"] : [])],
      outcomes,
      `posts:${slug}:${post.slug}`,
    );
    if (post.role === "featured") seeded.featured = id;
    if (post.role === "highlight") seeded.highlights.push(id);
  }
  return seeded;
}

export const SEEDED_JOB_COUNT = 10;

export async function ensureJobs(
  payload: Payload,
  slug: TenantSlug,
  tenant: number,
  outcomes: Outcomes,
): Promise<void> {
  for (let index = 1; index <= SEEDED_JOB_COUNT; index += 1) {
    const jobSlug =
      index === 1 ? "process-engineer" : `process-engineer-${index}`;
    await ensureRecord(
      payload,
      "jobs",
      tenant,
      jobSlug,
      {
        title: "Process Engineer",
        summary: JOB_SUMMARY,
        department: "Engineering",
        experienceLevel: "mid",
        jobType: "full-time",
        location: "Jakarta, Indonesia",
        postedDate: "2026-09-24T00:00:00.000Z",
        order: index,
        body: jobBody(),
      },
      ["title", "summary", "department", "location", "body"],
      outcomes,
      `jobs:${slug}:${jobSlug}`,
    );
  }
}
