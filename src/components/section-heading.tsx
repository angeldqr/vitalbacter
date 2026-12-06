import { Reveal } from "@/components/motion/reveal";
import { titulo } from "@/components/styles";

export function SectionHeading({ id, children, intro }: { id: string; children: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <Reveal>
      <h2 id={id} className={titulo}>
        {children}
      </h2>
      {intro && <p className="mt-4 max-w-[60ch] text-marino/85">{intro}</p>}
    </Reveal>
  );
}
