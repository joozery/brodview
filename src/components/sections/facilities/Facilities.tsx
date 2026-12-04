import { facilities } from "@/data/site";
import { BodyText, Eyebrow, PageContainer, SectionTitle } from "@/components/ui";
import { getDictionary } from "@/i18n/server";
import s from "./Facilities.module.css";

export async function Facilities() {
  const { t } = await getDictionary();
  return (
    <section id="facilities" className={s.facilities}>
      <PageContainer>
        <div className={s.facilitiesInner}>
          <div className={s.facilitiesText}>
            <Eyebrow line>{t.facilities.eyebrow}</Eyebrow>
            <SectionTitle>
              {t.facilities.titleA}
              <br />
              {t.facilities.titleB}
            </SectionTitle>
            <BodyText size="sm">{t.facilities.body}</BodyText>
          </div>
          <div className={s.facilityGrid}>
            {facilities.map(({ icon: Icon, key }) => (
              <div key={key} className={s.facilityTile}>
                <Icon size={28} strokeWidth={1.3} />
                {t.facilities.items[key]}
              </div>
            ))}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
