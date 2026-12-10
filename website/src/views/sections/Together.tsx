import { FeatureGrid, Section } from "@/components/site-chrome";
import { TogetherVisual } from "@/components/visuals/TogetherVisual";
import { TOGETHER } from "../content";

export function Together() {
  return (
    <Section id="together" index="04" eyebrow="Together" title="How PIE and Hire work together." copy="PIE picks who is worth a conversation. Hire runs and verifies it. Shared account, team and workspace; separate credit wallets." visual={<TogetherVisual />}>
      <FeatureGrid items={TOGETHER} columns={2} />
    </Section>
  );
}
