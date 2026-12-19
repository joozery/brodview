/** Images live in the Cloudflare R2 bucket; falls back to /public when NEXT_PUBLIC_ASSET_URL is unset. */
const base = (process.env.NEXT_PUBLIC_ASSET_URL ?? "").replace(/\/$/, "");

export const asset = (path: string) => `${base}${path}`;
