import { FeatureGrid, Section } from "@/components/site-chrome";
import { Explorer } from "@/components/Explorer";
import { StepFlow } from "@/components/visuals/StepFlow";
import { DimensionsVisual } from "@/components/visuals/DimensionsVisual";
import { DIMENSIONS, PIE_ROLES, PIE_STEPS } from "../content";

/** PIE: how CV evaluation works, the six dimensions and the team roles. */
export function PieSection() {
  return (
    <>
      <Section id="pie" index="02" eyebrow="PIE" title="Read every CV against the role, with the evidence." copy="A single match score hides why a candidate fits. PIE answers six separate questions and shows the lines behind each answer." visual={<DimensionsVisual />} />
      <Section sub id="pie-steps" eyebrow="PIE · How it works" title="From job description to shortlist in four steps.">
        <StepFlow steps={PIE_STEPS} />
      </Section>
      <Section sub id="pie-dimensions" eyebrow="PIE · Six dimensions" title="One CV, six separate questions.">
        <Explorer id="dimension" label="Six dimensions" unit="Dimension" items={DIMENSIONS.map((d) => ({ name: d.name, detail: d.detail, icon: d.icon }))} />
      </Section>
      <Section sub id="pie-teams" eyebrow="PIE · Teams" title="Clear roles for everyone who touches a hire.">
        <FeatureGrid items={PIE_ROLES} headingLevel="h4" />
      </Section>
    </>
  );
}
