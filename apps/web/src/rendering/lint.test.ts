import path from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "../..");

async function problems(file: string, code: string) {
  const eslint = new ESLint({ cwd: root });
  const [result] = await eslint.lintText(code, {
    filePath: path.join(root, file),
  });
  return result!.messages
    .map((message) => message.ruleId)
    .filter((rule) => rule?.startsWith("no-restricted"));
}

const CATCH_ALL = "src/app/[tenant]/[locale]/[[...segments]]/page.tsx";

describe("the cached route lint rule", () => {
  it.each([CATCH_ALL, "src/rendering/renderContent.tsx"])(
    "blocks request APIs in %s",
    async (file) => {
      for (const name of ["headers", "cookies"]) {
        expect(
          await problems(
            file,
            `import { ${name} } from "next/headers";\nexport default ${name};\n`,
          ),
        ).toEqual(["no-restricted-imports"]);
      }
      expect(
        await problems(
          file,
          "export default (props: { searchParams: string }) => props;\n",
        ),
      ).toEqual(["no-restricted-syntax"]);
    },
    60_000,
  );

  it("allows draftMode there and search parameters in the twin", async () => {
    expect(
      await problems(
        CATCH_ALL,
        'import { draftMode } from "next/headers";\nexport default draftMode;\n',
      ),
    ).toEqual([]);
    expect(
      await problems(
        "src/app/query/[tenant]/[locale]/[[...segments]]/page.tsx",
        "export default (props: { searchParams: string }) => props;\n",
      ),
    ).toEqual([]);
  }, 60_000);
});
