import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db/mongo";
import { readSessionToken, SESSION_COOKIE } from "./session";

export type AdminUser = { id: string; username: string; name: string };

export type AdminDoc = {
  _id: ObjectId;
  username: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
  lastLoginAt?: Date;
};

export async function adminsCollection() {
  return (await getDb()).collection<AdminDoc>("admins");
}

/**
 * The signed-in admin, or null. Re-checks the database so a deleted admin loses access at once.
 * Memoised per request: the layout and every data read on a page share one lookup.
 */
export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await io(); // the expiry check reads the clock, so keep it out of prerendering
  const session = readSessionToken(token);
  if (!session || !ObjectId.isValid(session.uid)) return null;
  const doc = await (await adminsCollection()).findOne(
    { _id: new ObjectId(session.uid) },
    { projection: { passwordHash: 0 } },
  );
  return doc ? { id: doc._id.toHexString(), username: doc.username, name: doc.name } : null;
});

/** Call at the top of every admin page and Server Action. Sends signed-out visitors to the login page. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
