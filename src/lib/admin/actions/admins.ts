"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { adminsCollection, requireAdmin } from "../auth";
import { hashPassword, verifyPassword } from "../password";
import { done, failed, type ActionState } from "../types";

const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
const MIN_PASSWORD = 8;

export async function createAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const password = String(formData.get("password") ?? "");

  if (!USERNAME_RE.test(username)) return failed("ชื่อผู้ใช้ 3–32 ตัว ใช้ได้เฉพาะ a-z, 0-9, จุด, ขีด และขีดล่าง");
  if (password.length < MIN_PASSWORD) return failed(`รหัสผ่านต้องยาวอย่างน้อย ${MIN_PASSWORD} ตัว`);

  const admins = await adminsCollection();
  if (await admins.findOne({ username })) return failed(`มีชื่อผู้ใช้ "${username}" อยู่แล้ว`);
  await admins.insertOne({
    _id: new ObjectId(),
    username,
    name: name || username,
    passwordHash: await hashPassword(password),
    createdAt: new Date(),
  });
  revalidatePath("/admin/admins");
  return done(`เพิ่มแอดมิน "${username}" แล้ว`);
}

export async function deleteAdmin(id: string): Promise<ActionState> {
  const me = await requireAdmin();
  if (id === me.id) return failed("ลบบัญชีที่กำลังใช้งานอยู่ไม่ได้");
  if (!ObjectId.isValid(id)) return failed("ไม่พบแอดมินนี้");
  const admins = await adminsCollection();
  if ((await admins.countDocuments()) <= 1) return failed("ต้องมีแอดมินอย่างน้อย 1 คน");
  await admins.deleteOne({ _id: new ObjectId(id) });
  revalidatePath("/admin/admins");
  return done("ลบแอดมินแล้ว");
}

/** Changes the signed-in admin's own password. */
export async function changeOwnPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD) return failed(`รหัสผ่านใหม่ต้องยาวอย่างน้อย ${MIN_PASSWORD} ตัว`);
  if (next !== confirm) return failed("ยืนยันรหัสผ่านใหม่ไม่ตรงกัน");

  const admins = await adminsCollection();
  const doc = await admins.findOne({ _id: new ObjectId(me.id) });
  if (!doc || !(await verifyPassword(current, doc.passwordHash))) return failed("รหัสผ่านปัจจุบันไม่ถูกต้อง");
  await admins.updateOne({ _id: doc._id }, { $set: { passwordHash: await hashPassword(next) } });
  return done("เปลี่ยนรหัสผ่านแล้ว");
}

/** Sets a new password for another admin (e.g. one who forgot theirs). */
export async function resetAdminPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!ObjectId.isValid(id)) return failed("ไม่พบแอดมินนี้");
  if (password.length < MIN_PASSWORD) return failed(`รหัสผ่านต้องยาวอย่างน้อย ${MIN_PASSWORD} ตัว`);
  const res = await (await adminsCollection()).updateOne(
    { _id: new ObjectId(id) },
    { $set: { passwordHash: await hashPassword(password) } },
  );
  return res.matchedCount ? done("ตั้งรหัสผ่านใหม่แล้ว") : failed("ไม่พบแอดมินนี้");
}

/** Changes the signed-in admin's display name. */
export async function updateOwnName(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  if (!name) return failed("กรุณากรอกชื่อที่แสดง");
  await (await adminsCollection()).updateOne({ _id: new ObjectId(me.id) }, { $set: { name } });
  revalidatePath("/admin", "layout");
  return done("บันทึกชื่อแล้ว");
}
