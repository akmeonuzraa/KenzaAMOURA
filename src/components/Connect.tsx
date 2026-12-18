import { profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
import {
  ArrowUpRight,
  DownloadIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  PhoneIcon,
} from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";

interface ConnectItem {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: typeof GitHubIcon;
  external?: boolean;
  download?: boolean;
}

export default function Connect() {
  const { t } = useI18n();

  const items: ConnectItem[] = [
    {
      key: "linkedin",
      label: t.connect.linkedin,
      value: socials.linkedinHandle,
      href: socials.linkedin,
      icon: LinkedInIcon,
      external: true,
    },
    {
      key: "github",
      label: t.connect.github,
      value: `@${socials.githubHandle}`,
      href: socials.github,
      icon: GitHubIcon,
      external: true,
    },
    {
      key: "instagram",
      label: t.connect.instagram,
      value: socials.instagramHandle,
      href: socials.instagram,
      icon: InstagramIcon,
      external: true,
    },
    {
      key: "email",
      label: t.connect.email,
      value: socials.email,
      href: `mailto:${socials.email}`,
      icon: MailIcon,
    },
    {
      key: "phone",
      label: t.connect.phone,
      value: socials.phone,
      href: socials.phoneHref,
      icon: PhoneIcon,
    },
    {
      key: "cv",
      label: t.connect.cv,
      value: t.connect.cvValue,
      href: profile.cvUrl,
      icon: DownloadIcon,
      download: true,
    },
  ];

  return (
    <Section id="connect" index="09" eyebrow={t.connect.eyebrow} title={t.connect.title} intro={t.connect.intro}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const Icon = item.icon;
          const externalProps = item.external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {};
          const downloadProps = item.download ? { download: true } : {};
          return (
            <li key={item.key} className="h-full">
              <Reveal delay={(index % 3) * 0.06} className="h-full">
                <a
                  href={item.href}
                  {...externalProps}
                  {...downloadProps}
                  className="glass card-lift group flex h-full items-center gap-4 rounded-2xl p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-panel-2 text-accent-ink transition-colors group-hover:border-accent/40">
                    <Icon className="h-[1.15rem] w-[1.15rem]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="eyebrow block text-[10px] text-muted">{item.label}</span>
                    <span className="mt-1 block truncate text-[0.95rem] font-medium text-ink transition-colors group-hover:text-accent-ink">
                      {item.value}
                    </span>
                    {item.external ? <span className="sr-only"> ({t.connect.opensNewTab})</span> : null}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-ink"
                  />
                </a>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
