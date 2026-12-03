import {
  TENANT_DOMAINS,
  TENANT_SLUGS,
  type TenantSlug,
} from "@dilm/shared-types";

import { secureTransportOnlyPolicy } from "./storage";

export const DEMO_EDGE_ENV = "WEB_DEMO_EDGE";
export const DEMO_URL_ENV = "WEB_DEMO_URL";
export const DEMO_TENANT_COOKIE = "dilm_demo_tenant";
export const DEMO_FALLBACK_TENANT: TenantSlug = "duniakimia";
export const DEMO_BUCKET_PREFIXES = [
  "media/",
  "ir-documents/",
  "documents/",
] as const;

export function demoEdgeEnabled(
  stage: string,
  value: string | undefined = process.env[DEMO_EDGE_ENV],
): boolean {
  if (value !== "1") return false;
  if (stage === "production") {
    throw new Error(
      `${DEMO_EDGE_ENV}=1 is refused on production: the demo edge serves every tenant from one cloudfront.net host.`,
    );
  }
  return true;
}

export function demoUrl(
  value: string | undefined = process.env[DEMO_URL_ENV],
): string | undefined {
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");
  if (trimmed === "") return undefined;
  const url = new URL(trimmed);
  if (url.protocol !== "https:" || url.pathname !== "/") {
    throw new Error(
      `${DEMO_URL_ENV} must be a bare https origin such as https://d111.cloudfront.net, got "${value}".`,
    );
  }
  return url.origin;
}

function tenantTable(): Record<string, string> {
  return Object.fromEntries(
    TENANT_SLUGS.map((slug) => [slug, TENANT_DOMAINS[slug]]),
  );
}

export function demoViewerRequestCode(): string {
  return [
    `var TENANTS = ${JSON.stringify(tenantTable())};`,
    `var FALLBACK = ${JSON.stringify(DEMO_FALLBACK_TENANT)};`,
    `var COOKIE = ${JSON.stringify(DEMO_TENANT_COOKIE)};`,
    "function query(qs) {",
    "  var parts = [];",
    "  for (var name in qs) {",
    "    var entry = qs[name];",
    "    var values = entry.multiValue ? entry.multiValue : [entry];",
    "    for (var i = 0; i < values.length; i++) {",
    "      parts.push(values[i].value === '' ? name : name + '=' + values[i].value);",
    "    }",
    "  }",
    "  return parts.length ? '?' + parts.join('&') : '';",
    "}",
    "function handler(event) {",
    "  var request = event.request;",
    "  var segments = request.uri.split('/');",
    "  var first = segments[1];",
    "  var tenant;",
    "  if (Object.prototype.hasOwnProperty.call(TENANTS, first)) {",
    "    tenant = first;",
    "    var rest = '/' + segments.slice(2).join('/');",
    "    if (request.method === 'GET' || request.method === 'HEAD') {",
    "      var cookies = {};",
    "      cookies[COOKIE] = { value: tenant, attributes: 'Path=/; Secure; HttpOnly; SameSite=Lax' };",
    "      return {",
    "        statusCode: 302,",
    "        statusDescription: 'Found',",
    "        headers: {",
    "          location: { value: rest + query(request.querystring) },",
    "          'cache-control': { value: 'no-store' }",
    "        },",
    "        cookies: cookies",
    "      };",
    "    }",
    "    request.uri = rest;",
    "  } else {",
    "    var cookie = request.cookies[COOKIE];",
    "    tenant = cookie && Object.prototype.hasOwnProperty.call(TENANTS, cookie.value) ? cookie.value : FALLBACK;",
    "  }",
    "  request.headers['x-forwarded-host'] = { value: TENANTS[tenant] };",
    "  return request;",
    "}",
  ].join("\n");
}

export function demoViewerResponseCode(): string {
  return [
    `var TENANTS = ${JSON.stringify(tenantTable())};`,
    "function demoLocation(value, origin) {",
    "  for (var slug in TENANTS) {",
    "    var hosts = [TENANTS[slug], 'www.' + TENANTS[slug]];",
    "    for (var i = 0; i < hosts.length; i++) {",
    "      var schemes = ['https://', 'http://'];",
    "      for (var j = 0; j < schemes.length; j++) {",
    "        var base = schemes[j] + hosts[i];",
    "        if (value === base) return origin + '/' + slug;",
    "        var next = value.charAt(base.length);",
    "        if (value.indexOf(base) === 0 && (next === '/' || next === '?' || next === '#')) {",
    "          return origin + '/' + slug + (next === '/' ? '' : '/') + value.slice(base.length);",
    "        }",
    "      }",
    "    }",
    "  }",
    "  return value;",
    "}",
    "function handler(event) {",
    "  var response = event.response;",
    "  response.headers['x-robots-tag'] = { value: 'noindex, nofollow' };",
    "  var location = response.headers.location;",
    "  if (location) {",
    "    location.value = demoLocation(location.value, 'https://' + event.context.distributionDomainName);",
    "  }",
    "  return response;",
    "}",
  ].join("\n");
}

export function demoStaticPathPatterns(
  staticPatterns: string[],
  bucketPrefixes: readonly string[] = DEMO_BUCKET_PREFIXES,
): { pathPattern: string; origin: "webStatic" | "publicBucket" }[] {
  const bucketPatterns = bucketPrefixes.map((prefix) => `${prefix}*`);
  return [
    ...bucketPatterns.map((pathPattern) => ({
      pathPattern,
      origin: "publicBucket" as const,
    })),
    ...staticPatterns
      .filter(
        (pattern) =>
          !bucketPrefixes.some((prefix) => pattern.startsWith(prefix)),
      )
      .map((pathPattern) => ({ pathPattern, origin: "webStatic" as const })),
  ];
}

export function demoPublicBucketPolicy(
  partition: string,
  bucket: string,
  distributionArn: string | undefined,
  readablePrefixes: readonly string[],
) {
  const tls = secureTransportOnlyPolicy(partition, bucket);
  if (!distributionArn) return tls;
  return {
    ...tls,
    Statement: [
      ...tls.Statement,
      {
        Sid: "AllowDemoCloudFrontRead",
        Effect: "Allow",
        Principal: { Service: "cloudfront.amazonaws.com" },
        Action: "s3:GetObject",
        Resource: readablePrefixes.map(
          (prefix) => `arn:${partition}:s3:::${bucket}/${prefix}*`,
        ),
        Condition: { StringEquals: { "AWS:SourceArn": distributionArn } },
      },
    ],
  };
}
