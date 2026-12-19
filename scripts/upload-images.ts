// Usage: npm run upload:images   (uploads public/images/** to the R2 bucket under the same keys)
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) throw new Error("R2_* env vars missing (.env.local)");

const s3 = new S3Client({ region: "auto", endpoint: R2_ENDPOINT, credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY } });
const types: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };
const root = join(process.cwd(), "public");

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (types[extname(name).toLowerCase()]) yield p;
  }
}

let up = 0, skipped = 0;
for (const file of walk(join(root, "images"))) {
  const key = relative(root, file); // e.g. images/units/baan-talay-1c/01.webp
  const body = readFileSync(file);
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    if (head.ContentLength === body.length) { skipped++; continue; }
  } catch {}
  await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, Body: body, ContentType: types[extname(file).toLowerCase()], CacheControl: "public, max-age=31536000, immutable" }));
  up++;
}
console.log(`uploaded ${up}, unchanged ${skipped}`);
