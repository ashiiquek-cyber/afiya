import ScrollFX from "@/components/ScrollFX";
import {
  About, Arranged, Departures, Flight, FloatingPill, Founder, GlobeFooter, Hospitals, Intro, PlanTrip,
  Questions, Recover, Specialists, Treatments,
} from "@/components/Sections";

// Section order follows Figma frame 608:434 (Homepage v13.1 — Flight, full site).
export default function Home() {
  return (
    <>
      <main>
        <Intro />
        <About />
        <Flight />
        <Arranged />
        <Treatments />
        <Departures />
        <Hospitals />
        <Specialists />
        <Recover />
        <PlanTrip />
        <Founder />
        <Questions />
      </main>
      <GlobeFooter />
      <FloatingPill />
      <ScrollFX />
    </>
  );
}
