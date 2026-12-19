"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isRateLimited } from "@/lib/booking/rate-limit";
import { adminsCollection } from "../auth";
import { verifyPassword } from "../password";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../session";
import { failed, type ActionState } from "../types";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return failed("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`admin-login:${ip}`)) return failed("ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอ 10 นาทีแล้วลองใหม่");

  const admins = await adminsCollection();
  const admin = await admins.findOne({ username });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return failed("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  }

  await admins.updateOne({ _id: admin._id }, { $set: { lastLoginAt: new Date() } });
  (await cookies()).set(SESSION_COOKIE, createSessionToken(admin._id.toHexString()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login");
}
