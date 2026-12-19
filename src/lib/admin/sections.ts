import type { EditableSection } from "@/lib/content/queries";

/** Dictionary sections shown in the content editor, grouped by where they appear. */
export const EDITABLE_SECTIONS: { key: EditableSection; label: string; group: string }[] = [
  { key: "hero", label: "Hero (ส่วนบนสุด)", group: "หน้าแรก" },
  { key: "about", label: "เกี่ยวกับเรา", group: "หน้าแรก" },
  { key: "villasSection", label: "Villa แนะนำ", group: "หน้าแรก" },
  { key: "facilities", label: "สิ่งอำนวยความสะดวก", group: "หน้าแรก" },
  { key: "experience", label: "ประสบการณ์ภูเก็ต", group: "หน้าแรก" },
  { key: "location", label: "ที่ตั้ง", group: "หน้าแรก" },
  { key: "inquiry", label: "ส่วนติดต่อ / จอง", group: "หน้าแรก" },
  { key: "villasPage", label: "หน้ารวม Villa", group: "หน้า Villa" },
  { key: "villaPage", label: "หน้ารายละเอียด Villa", group: "หน้า Villa" },
  { key: "villaCard", label: "การ์ด Villa", group: "หน้า Villa" },
  { key: "amenities", label: "ชื่อสิ่งอำนวยความสะดวกในห้อง", group: "หน้า Villa" },
  { key: "gallery", label: "แกลเลอรีรูป", group: "หน้า Villa" },
  { key: "nav", label: "เมนู", group: "ทั้งเว็บ" },
  { key: "mega", label: "เมนู Villa (dropdown)", group: "ทั้งเว็บ" },
  { key: "footer", label: "Footer", group: "ทั้งเว็บ" },
  { key: "contact", label: "ที่อยู่", group: "ทั้งเว็บ" },
  { key: "meta", label: "SEO (ชื่อเว็บ / คำอธิบาย)", group: "ทั้งเว็บ" },
  { key: "notFound", label: "หน้า 404", group: "ทั้งเว็บ" },
  { key: "form", label: "ฟอร์มจอง", group: "ฟอร์ม" },
  { key: "booking", label: "ข้อความแจ้งเตือนฟอร์ม", group: "ฟอร์ม" },
];

/** Form field name for a dictionary path, e.g. ["about", "features", "luxury", "label"]. */
export const fieldName = (path: string[]) => `f.${path.join(".")}`;
