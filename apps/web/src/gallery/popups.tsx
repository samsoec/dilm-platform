import type { SiteMedia } from "@dilm/shared-types";

import { PopupCertificate } from "@/components/popups/PopupCertificate";
import { PopupCookies } from "@/components/popups/PopupCookies";

import { certificateFile, type CertificateLayout } from "./cardImages";
import type { GalleryEntry } from "./registry";

function media(filename: string): SiteMedia {
  return { id: 0, filename, alt: "" };
}

function images(layout: CertificateLayout) {
  return [0, 1, 2].map((at) => ({
    photo: media(certificateFile(layout, "main")),
    thumbnail: media(certificateFile(layout, `thumb${at}`)),
    label: `Certificate ${at + 1}`,
  }));
}

const certificate = (
  id: string,
  layout: CertificateLayout,
  width: string,
  index: number,
): GalleryEntry => ({
  id,
  frame: "fit",
  render: () => (
    <div className={`max-w-full ${width} bg-overlay-default`}>
      <PopupCertificate
        title="Certificates"
        images={images(layout)}
        index={index}
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
      />
    </div>
  ),
});

export const popupEntries: GalleryEntry[] = [
  certificate(
    "components/popup-certificate/desktop",
    "desktop",
    "w-[35rem]",
    0,
  ),
  certificate(
    "components/popup-certificate/mobile",
    "mobile",
    "w-[21.875rem]",
    1,
  ),
  {
    id: "shell/popup-cookies",
    frame: "fit",
    render: () => (
      <div className="w-[63.75rem] max-w-full">
        <PopupCookies
          title="We Value Your Privacy"
          description={
            <>
              We use cookies to ensure our website functions properly and, with
              your permission, to understand how visitors use our website. Learn
              more in our <a href="/cookie-policy">Cookie Policy.</a>
            </>
          }
          acceptLabel="Accept All"
          rejectLabel="Reject"
        />
      </div>
    ),
  },
];
