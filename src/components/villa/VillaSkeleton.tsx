import { PageContainer } from "@/components/ui";
import s from "./Villa.module.css";

/** Placeholder with the same shape as the villa page, shown while it streams in. */
export function VillaSkeleton() {
  return (
    <div aria-busy="true">
      <section className={`${s.hero} ${s.skeletonHero}`}>
        <PageContainer>
          <div className={s.heroContent}>
            <span className={s.skeletonLine} style={{ width: 180, height: 12 }} />
            <span className={s.skeletonLine} style={{ width: "min(460px, 80%)", height: 56, marginTop: 18 }} />
            <span className={s.skeletonLine} style={{ width: 260, height: 14, marginTop: 14 }} />
          </div>
        </PageContainer>
      </section>
      <div className={s.body}>
        <PageContainer>
          <div className={s.gallery}>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={i === 0 ? `${s.skeletonBlock} ${s.galleryMain}` : s.skeletonBlock} />
            ))}
          </div>
        </PageContainer>
      </div>
    </div>
  );
}
