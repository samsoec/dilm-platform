export const en = {
  nav: {
    skipToContent: "Skip to content",
    onThisPage: "On this page",
    breadcrumb: "Breadcrumb",
    pagination: "Pagination",
    previousPage: "Previous page",
    nextPage: "Next page",
    language: "Language",
    primary: "Main navigation",
    menu: "Menu",
    closeMenu: "Close menu",
    search: "Search",
    chatUs: "Chat Us",
    chatOnWhatsapp: "Chat with us on WhatsApp",
    switchTo: "Switch language to",
    languageNames: {
      en: "English",
      id: "Bahasa Indonesia",
    },
    expand: "Show links",
  },
  footer: {
    contactLocation: "Contact & Location",
    phone: "Contact Us",
    email: "Email",
    address: "Address",
    social: "Social media",
    socialNames: {
      linkedin: "LinkedIn",
      instagram: "Instagram",
      facebook: "Facebook",
      youtube: "YouTube",
    },
  },
  errors: {
    genericTitle: "Something went wrong",
    retry: "Try again",
  },
} as const;

export type DictionaryShape<T> = {
  [K in keyof T]: T[K] extends string ? string : DictionaryShape<T[K]>;
};

export type Dictionary = DictionaryShape<typeof en>;
