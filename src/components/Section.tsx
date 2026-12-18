import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import Reveal from "./Reveal";

interface SectionProps {
  id: string;
  /** Two-digit section index, e.g. "03". */
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Shared section shell: numbered eyebrow, heading, intro and content. */
export default function Section({ id, index, eyebrow, title, intro, children, className }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative py-20 sm:py-24 lg:py-28", className)}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-accent-ink">
            <span aria-hidden="true">{index}</span>
            <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
            <span>{eyebrow}</span>
          </p>
          <h2
            id={`${id}-title`}
            className="mt-4 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.85rem]"
          >
            {title}
          </h2>
          {intro ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[1.05rem]">{intro}</p> : null}
        </Reveal>
        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}
