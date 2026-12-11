function isV2(event: unknown): boolean {
  return (event as { version?: unknown } | null)?.version === "2.0";
}

async function converterFor(event: unknown) {
  return isV2(event)
    ? (await import("@opennextjs/aws/overrides/converters/aws-apigw-v2.js"))
        .default
    : (await import("@opennextjs/aws/overrides/converters/aws-apigw-v1.js"))
        .default;
}

export function rawQueryFromUrl(
  url: string,
): Record<string, string | string[]> {
  const search = url.includes("?") ? url.slice(url.indexOf("?") + 1) : "";
  const query: Record<string, string | string[]> = {};
  for (const pair of search.split("&")) {
    if (!pair) continue;
    const at = pair.indexOf("=");
    const key = at === -1 ? pair : pair.slice(0, at);
    const value = at === -1 ? "" : pair.slice(at + 1);
    const existing = query[key];
    if (existing === undefined) query[key] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else query[key] = [existing, value];
  }
  return query;
}

const dualConverter = {
  name: "aws-apigw-v1-or-v2",
  convertFrom: async (event: unknown) => {
    const internal = await (
      await converterFor(event)
    ).convertFrom(event as never);
    return { ...internal, query: rawQueryFromUrl(internal.url) };
  },
  convertTo: async (result: unknown, originalRequest?: unknown) =>
    (await converterFor(originalRequest)).convertTo(
      result as never,
      originalRequest as never,
    ),
};

export default dualConverter;
