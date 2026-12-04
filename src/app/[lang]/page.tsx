import { SiteFooter, SiteHeader } from "@/components/layout";
import { About, Experience, Facilities, Hero, Inquiry, Location, Villas } from "@/components/sections";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Villas />
        <Facilities />
        <Experience />
        <Location />
        <Inquiry />
      </main>
      <SiteFooter />
    </>
  );
}
