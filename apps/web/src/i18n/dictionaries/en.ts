export const en = {
  nav: {
    skipToContent: "Skip to content",
    breadcrumb: "Breadcrumb",
    pagination: "Pagination",
    previousPage: "Previous page",
    nextPage: "Next page",
    language: "Language",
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
