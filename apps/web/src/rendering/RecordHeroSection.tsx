import type { ArticleHeaderBlock, RecordHeroBlock } from "@dilm/shared-types";

import type { Crumb } from "@/components/Breadcrumb";
import { ArticleHeader } from "@/components/sections/ArticleHeader";
import {
  JobHero,
  jobHeroDate,
  jobHeroLevel,
} from "@/components/sections/JobHero";
import { getDictionary } from "@/i18n";

import { categoryName } from "./listingCards";
import type { BlockProps } from "./types";

type PostRecord = {
  title?: string | null;
  excerpt?: string | null;
  publishedAt?: string | null;
  primaryCategory?: unknown;
};

function plainRoot(
  text: string,
): NonNullable<ArticleHeaderBlock["heading"]["title"]> {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: [
        {
          type: "paragraph",
          version: 1,
          children: [{ type: "text", version: 1, text, format: 0 }],
        },
      ],
    },
  };
}

type JobRecord = {
  title?: string | null;
  summary?: string | null;
  department?: string | null;
  experienceLevel?: string | null;
  jobType?: string | null;
  location?: string | null;
  postedDate?: string | null;
};

function JobRecordHero({ block, context }: BlockProps<RecordHeroBlock>) {
  const job = (context.record ?? {}) as JobRecord;
  const { locale, breadcrumbs } = context;
  const types: Record<string, string> = getDictionary(locale).jobs.types;
  const last = block.currentLabel || breadcrumbs[breadcrumbs.length - 1]?.label;
  const crumbs: Crumb[] = [
    ...breadcrumbs.slice(0, -1),
    ...(last ? [{ label: last }] : []),
  ];
  const labels = block.metaLabels ?? {};
  return (
    <JobHero
      locale={locale}
      crumbs={crumbs}
      data={{
        title: job.title ?? "",
        summary: job.summary ?? "",
        department: job.department ?? "",
        experience: jobHeroLevel(locale, job.experienceLevel),
        jobType: job.jobType ? (types[job.jobType] ?? job.jobType) : "",
        location: job.location ?? "",
        postedDate: jobHeroDate(locale, job.postedDate),
      }}
      labels={{
        department: labels.department ?? undefined,
        experience: labels.experience ?? undefined,
        jobType: labels.jobType ?? undefined,
        location: labels.location ?? undefined,
        postedDate: labels.postedDate ?? undefined,
      }}
    />
  );
}

export function RecordHeroSection(props: BlockProps<RecordHeroBlock>) {
  if (props.context.recordType === "job") return <JobRecordHero {...props} />;
  return <PostRecordHero {...props} />;
}

function PostRecordHero({ block, context }: BlockProps<RecordHeroBlock>) {
  if (context.recordType !== "post") return null;
  const post = (context.record ?? {}) as PostRecord;
  const { locale, publicationPage, breadcrumbs } = context;
  const last =
    block.currentLabel ||
    breadcrumbs[breadcrumbs.length - 1]?.label ||
    post.title ||
    "";
  const crumbs: Crumb[] = [
    ...(publicationPage ? [publicationPage] : []),
    ...(last ? [{ label: last }] : []),
  ];
  const stamp = post.publishedAt ? new Date(post.publishedAt) : null;
  const header: ArticleHeaderBlock = {
    blockType: "articleHeader",
    heading: {
      align: "left",
      description: post.excerpt ?? null,
      title: post.title ? plainRoot(post.title) : null,
    },
    metaLabel: categoryName(post.primaryCategory),
    lastUpdated:
      stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : "",
  };
  return <ArticleHeader block={header} locale={locale} crumbs={crumbs} />;
}
