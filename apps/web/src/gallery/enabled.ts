export const UI_GALLERY_ENV = "DILM_UI_GALLERY";
export const UI_GALLERY_PATH = "/_ui";
const UI_GALLERY_ROUTE = "/ui-gallery";

export function isGalleryPath(pathname: string): boolean {
  return (
    pathname === UI_GALLERY_PATH || pathname.startsWith(`${UI_GALLERY_PATH}/`)
  );
}

export function galleryRoute(pathname: string): string {
  return `${UI_GALLERY_ROUTE}${pathname.slice(UI_GALLERY_PATH.length)}`;
}

export function galleryEnabled(
  env: Record<string, string | undefined>,
): boolean {
  if (env.SITE_STAGE === "production") return false;
  return env[UI_GALLERY_ENV] === "1" || env.NODE_ENV === "development";
}
