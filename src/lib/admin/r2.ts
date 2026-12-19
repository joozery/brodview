import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

let client: S3Client | undefined;

function r2() {
  const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) throw new Error("R2_* env vars are not set");
  client ??= new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  return client;
}

/** Uploads to the R2 bucket. `key` has no leading slash, e.g. "images/uploads/x.webp". */
export async function putObject(key: string, body: Uint8Array, contentType: string) {
  await r2().send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

/** Deletes objects from the R2 bucket. Failures are logged, not thrown: a leftover file is harmless. */
export async function deleteObjects(keys: string[]) {
  const results = await Promise.allSettled(
    keys.map(async (key) => r2().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }))),
  );
  results.forEach((r, i) => r.status === "rejected" && console.error(`[admin] Failed to delete ${keys[i]} from R2`, r.reason));
}
