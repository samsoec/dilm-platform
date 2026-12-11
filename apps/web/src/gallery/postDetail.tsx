import type { SiteRoute } from "@dilm/shared-types";

import { routes } from "@/content/fixtures/duniakimia.en";
import { PostArticleSection } from "@/rendering/PostArticleSection";
import { RecordHeroSection } from "@/rendering/RecordHeroSection";
import type { Block, RenderContext } from "@/rendering/types";

import type { GalleryEntry } from "./registry";

type PostRoute = Extract<SiteRoute, { kind: "post" }>;

const route = routes.find(
  (candidate) =>
    candidate.kind === "post" && candidate.path.includes("driving-industrial"),
) as unknown as PostRoute | undefined;
if (!route) throw new Error("no post route in the fixtures");

const NEWS = "News & Updates";

const photo = (index: number) => ({
  id: 100 + index,
  alt: `Publication photo ${index}`,
  filename: `post-body-${index}.png`,
  mimeType: "image/png",
  width: 760,
  height: 507,
});

const upload = (index: number) => ({
  type: "upload",
  version: 1,
  relationTo: "media",
  value: photo(index),
});

type Node = { type?: string; tag?: string };

function withPhotos(nodes: Node[]): Node[] {
  let next = 1;
  return nodes
    .filter((node) => node.type !== "block")
    .flatMap((node, at) =>
      node.type === "heading" && node.tag === "h2" && at > 0 && next <= 3
        ? [upload(next++), node]
        : [node],
    );
}

const doc = route.doc as unknown as {
  body: { root: { children: Node[] } };
  primaryCategory: object;
};

const record = {
  ...doc,
  coverImage: {
    id: 99,
    alt: "Publication lead photo",
    filename: "post-cover.png",
    mimeType: "image/png",
    width: 1200,
    height: 800,
  },
  primaryCategory: { ...doc.primaryCategory, name: NEWS },
  publishedAt: "2026-03-12T00:00:00.000Z",
  body: {
    ...doc.body,
    root: { ...doc.body.root, children: withPhotos(doc.body.root.children) },
  },
};

type Related = { title: string; publishedAt: string };

const retitled = <T extends object>(
  post: T | null,
  title?: string,
): T | null =>
  post
    ? {
        ...post,
        ...(title ? { title } : {}),
        primaryCategory: {
          ...(post as { primaryCategory: object }).primaryCategory,
          name: NEWS,
        },
        publishedAt: "2026-08-25T00:00:00.000Z",
      }
    : null;

const neighbours = {
  previous: retitled(
    route.context.neighbours?.previous ?? null,
    "DILM Hosts Annual Innovation Hackathon",
  ),
  next: retitled(
    route.context.neighbours?.next ?? null,
    "DILM Hosts Annual Innovation Hackathon",
  ),
} as unknown as RenderContext["neighbours"];

const context: RenderContext = {
  tenant: "duniakimia",
  locale: "en",
  kind: "post",
  path: route.path,
  record: record as unknown as RenderContext["record"],
  recordType: "post",
  links: route.context.links,
  breadcrumbs: route.context.breadcrumbs,
  publicationPage: { label: "Publications", href: "/publication" },
  neighbours,
  companies: {},
  currentCompanyId: null,
  draft: false,
};

const blockOf = <T extends Block["blockType"]>(type: T) => {
  const found = route.layout.find((block) => block.blockType === type);
  if (!found) throw new Error(`no ${type} on the post route`);
  return found as Extract<Block, { blockType: T }>;
};

const hero = blockOf("recordHero");
const article = blockOf("postArticle");

const HIGHLIGHT_TITLES = [
  "Global Shipping Trends: Preparing for the New Era of Sustainability",
  "Technological Advancements in Maritime Navigation for Enhanced Safety",
  "Port Innovations: The Impact of Automation on Cargo Efficiency",
  "Regulatory Changes in International Shipping: What to Expect in 2026",
  "Future of Logistics: Integrating AI in Supply Chain Management",
];

const dated = (items: unknown): unknown =>
  (items as Related[]).map((item, at) => ({
    ...retitled(item, HIGHLIGHT_TITLES[at]),
    publishedAt: "2026-03-12T00:00:00.000Z",
  }));

export const postDetailEntries: GalleryEntry[] = [
  {
    id: "publication/detail/hero-detail-article",
    frame: "full",
    render: () => (
      <RecordHeroSection
        block={{ ...hero, currentLabel: "Detail Article" }}
        context={context}
      />
    ),
  },
  {
    id: "publication/detail/detail-article",
    frame: "full",
    render: () => (
      <PostArticleSection
        block={{
          ...article,
          highlights: {
            ...article.highlights,
            items: dated(article.highlights?.items) as never,
          },
        }}
        context={context}
      />
    ),
  },
];
