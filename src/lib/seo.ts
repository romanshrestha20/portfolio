export const SITE_URL = "https://romanshrestha.info.np";

export const SITE_HOST = new URL(SITE_URL).hostname;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, SITE_URL).toString();
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
