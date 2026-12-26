import { skillGroups } from "../lib/content";
import { useI18n } from "../lib/i18n";
import {
  ChartIcon,
  CpuIcon,
  DatabaseIcon,
  LayersIcon,
  LayoutIcon,
  TerminalIcon,
  UsersIcon,
} from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";
import { cn } from "../lib/utils";

const skillIcons = {
  database: DatabaseIcon,
  brain: CpuIcon,
  chart: ChartIcon,
  layers: LayersIcon,
  terminal: TerminalIcon,
  layout: LayoutIcon,
  users: UsersIcon,
} as const;

export default function Skills() {
  const { t, pick } = useI18n();

  return (
    <Section id="skills" index="03" eyebrow={t.skills.eyebrow} title={t.skills.title} intro={t.skills.intro}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, index) => {
          const Icon = skillIcons[group.icon];
          return (
            <Reveal
              key={group.id}
              delay={(index % 3) * 0.06}
              className={cn("h-full", group.wide && "sm:col-span-2 lg:col-span-3")}
            >
              <article className="glass card-lift flex h-full flex-col rounded-2xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-2 text-accent-ink">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-ink">{pick(group.title)}</h3>
                </div>

                <ul className={cn("mt-3 flex flex-wrap gap-1.5", group.wide && "sm:gap-2")}>
                  {group.items.map((item) => (
                    <li
                      key={item.en}
                      className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-[10.5px] leading-tight text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
                    >
                      {pick(item)}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
