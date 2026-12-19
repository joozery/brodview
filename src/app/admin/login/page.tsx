import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login/LoginForm";
import s from "@/components/admin/admin.module.css";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <div className={s.loginPage}>
      <div className={s.loginCard}>
        <span className={s.loginLogo} role="img" aria-label="BroadView Properties" />
        <h1>เข้าสู่ระบบหลังบ้าน</h1>
        <p>สำหรับทีมงาน BroadView Properties</p>
        <LoginForm />
      </div>
    </div>
  );
}
