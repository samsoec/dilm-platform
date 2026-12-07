export const en = {
  nav: {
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
  jobs: {
    search: "Search jobs",
    department: "Department",
    location: "Location",
    jobType: "Job type",
    allDepartments: "All Department",
    allLocations: "All Location",
    allJobTypes: "All Job Type",
    upload: "Upload File",
    resultCount: "positions found",
    experience: {
      entry: "Entry level",
      mid: "Mid-level",
      senior: "Senior",
      lead: "Lead",
    },
    types: {
      "full-time": "Full-time",
      "part-time": "Part-time",
      contract: "Contract",
      internship: "Internship",
    },
  },
  documents: {
    typeTabsLabel: "Report type",
    download: "Download Report",
    tabs: {
      "public-disclosure": "Investor",
      "annual-report": "Annual Reports",
      "quarterly-report": "Quarterly Reports",
      "audited-financial": "Audited Financial",
      news: "News",
      "sustainability-report": "Sustainability Reports",
    },
    types: {
      "public-disclosure": "Investor",
      "annual-report": "Annual report",
      "quarterly-report": "Quarterly report",
      "audited-financial": "Audited financial",
      news: "News",
      "sustainability-report": "Sustainability report",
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
