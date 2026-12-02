import { IBM_Plex_Sans, Inter, Plus_Jakarta_Sans } from "next/font/google";

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});

export const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-inter-face",
});
