import Link from "next/link";
import { Badge, Button, Table, Text } from "@radix-ui/themes";
import { asset } from "@/lib/assets";
import type { VillaRecord } from "@/lib/content/types";
import { VillaOrderButtons } from "./VillaOrderButtons";
import s from "../admin.module.css";

export function VillaTable({ villas }: { villas: VillaRecord[] }) {
  return (
    <div className={`${s.panel} ${s.tableWrap}`} style={{ padding: 0 }}>
      {/* min width: on phones the table scrolls sideways instead of squeezing every column */}
      <Table.Root style={{ minWidth: 680 }}>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell width="80px">ลำดับ</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Villa</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>ห้อง</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>รูป</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>สถานะ</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {villas.map((v, i) => (
            <Table.Row key={v.slug} align="center">
              <Table.Cell>
                <VillaOrderButtons slug={v.slug} first={i === 0} last={i === villas.length - 1} />
              </Table.Cell>
              <Table.RowHeaderCell>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail, no optimisation needed */}
                  {v.image ? <img src={asset(v.image)} alt="" className={s.thumb} /> : <span className={s.thumb} />}
                  <div>
                    <Text as="div" weight="medium">
                      {v.name}
                    </Text>
                    <Text as="div" size="1" color="gray">
                      {v.unit} · /{v.slug}
                    </Text>
                  </div>
                </div>
              </Table.RowHeaderCell>
              <Table.Cell>
                {v.bedrooms} นอน · {v.bathrooms} น้ำ · {v.maxGuests} คน
              </Table.Cell>
              <Table.Cell>{v.gallery.length + (v.image ? 1 : 0)}</Table.Cell>
              <Table.Cell>
                {v.published ? (
                  <Badge color="green">แสดงบนเว็บ</Badge>
                ) : (
                  <Badge color="gray">ซ่อน</Badge>
                )}
              </Table.Cell>
              <Table.Cell justify="end">
                <Button asChild size="1" variant="soft">
                  <Link href={`/admin/villas/${v.slug}`}>แก้ไข</Link>
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}
