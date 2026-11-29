import next from "@dilm/config/eslint/next";

import noContentInClient from "./eslint-rules/no-content-in-client.mjs";

const rawHtml = {
  selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  message: "dangerouslySetInnerHTML is allowed only in JsonLd.tsx.",
};

const STATIC_ONLY =
  "The catch-all route is cached: headers(), cookies() and searchParams would make every page dynamic.";

export default [
  ...next,
  { ignores: ["design-tokens/export-variables.js"] },
  {
    plugins: {
      dilm: { rules: { "no-content-in-client": noContentInClient } },
    },
    rules: { "dilm/no-content-in-client": "error" },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["src/components/JsonLd.tsx"],
    rules: {
      "no-restricted-syntax": ["error", rawHtml],
    },
  },
  {
    files: [
      "src/app/\\[tenant\\]/\\[locale\\]/\\[\\[...segments\\]\\]/**/*.{ts,tsx}",
      "src/rendering/**/*.{ts,tsx}",
    ],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/headers",
              importNames: ["headers", "cookies"],
              message: STATIC_ONLY,
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        rawHtml,
        { selector: "Identifier[name='searchParams']", message: STATIC_ONLY },
      ],
    },
  },
  {
    files: ["src/components/Analytics.tsx"],
    rules: { "prefer-rest-params": "off" },
  },
];
