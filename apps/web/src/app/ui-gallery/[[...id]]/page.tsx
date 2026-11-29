import { notFound } from "next/navigation";

import { UI_GALLERY_PATH } from "@/gallery/enabled";
import { galleryPages } from "@/gallery/pages";
import { galleryEntries } from "@/gallery/registry";

export default async function GalleryRoute({
  params,
}: {
  params: Promise<{ id?: string[] }>;
}) {
  const id = (await params).id?.join("/");
  if (id === undefined) return <GalleryIndex />;
  const entry = galleryEntries.find((candidate) => candidate.id === id);
  if (entry === undefined) notFound();
  return (
    <div
      data-gallery-target={entry.frame}
      data-interaction-target={entry.interactionTarget}
      className={
        entry.frame === "fit" ? "flex flex-col items-start" : undefined
      }
      style={entry.frame === "fit" ? { padding: 48 } : undefined}
    >
      {entry.render()}
    </div>
  );
}

function GalleryIndex() {
  const pages = Object.entries(galleryPages);
  return (
    <main>
      <h1>Component gallery</h1>
      <h2>Components and sections ({galleryEntries.length})</h2>
      <ul>
        {galleryEntries.map((entry) => (
          <li key={entry.id}>
            <a href={`${UI_GALLERY_PATH}/${entry.id}`}>{entry.id}</a>
          </li>
        ))}
      </ul>
      <h2>Pages ({pages.length})</h2>
      <ul>
        {pages.map(([view, page]) => (
          <li key={view}>
            <a href={page.path}>
              {view} ({page.tenant})
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
