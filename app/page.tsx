/*
File: app/page.tsx
Version: v10.9
Updated: 2026-04-24 [Europe/Istanbul]
Status: LOGO CMS CONNECTED TO HEADER + UI PRO CLEANUP + DYNAMIC FOOTER / NO STRUCTURE BREAK
*/

import fs from "fs";
import path from "path";
import Link from "next/link";
import { headers } from "next/headers";
import HoverPreviewCard from "@/components/films/HoverPreviewCard";
import { labels, Lang, normalizeLang } from "@/lib/ui-labels";

export const dynamic = "force-dynamic";

type Film = {
  id: string;
  title: string;
  slug?: string;
  description: string;
  poster: string;
  videoUrl?: string;
  streamUid?: string;
  streamStatus?: string;
  year?: string;
  duration?: string;
  genre?: string;
  type?: "film" | "series" | "trailer";
  season?: string | number | null;
  episode?: string | number | null;
  isPublished?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type FooterLink = {
  label: string;
  href: string;
};

type HomeContent = {
  brand: {
    siteName: string;
    logoUrl: string;
    logoAlt: string;
  };
  hero: {
    title: string;
    subtitle: string;
    description: string;
    primaryButton: string;
    primaryLink: string;
    secondaryButton: string;
    secondaryLink: string;
    tertiaryButton: string;
    tertiaryLink: string;
  };
  finalCta: {
    title: string;
    description: string;
    primaryButton: string;
    primaryLink: string;
    secondaryButton: string;
    secondaryLink: string;
  };
  footer: {
    brandTitle: string;
    description: string;
    links: FooterLink[];
  };
};

type Props = {
  searchParams?: Promise<{
    lang?: string;
  }>;
};

const defaultHomeContent: HomeContent = {
  brand: {
    siteName: "CINENTO WATCH",
    logoUrl: "",
    logoAlt: "CINENTO WATCH",
  },
  hero: {
    title: "From Idea to International Film Market",
    subtitle:
      "A new cinematic platform in progress — built to showcase films, series, short-form stories, and the future of creative presentation.",
    description:
      "Discover streaming titles today while CINENTO evolves into a larger ecosystem for viewers, creators, and industry partners.",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
    tertiaryButton: "Explore Platform",
    tertiaryLink: "#platform-vision",
  },
  finalCta: {
    title: "Ready to Explore CINENTO?",
    description:
      "Start watching today and discover the early shape of a platform built for cinematic growth.",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
  },
  footer: {
    brandTitle: "CINENTO",
    description:
      "CINENTO is building a cinematic ecosystem for films, series, and global storytelling.",
    links: [
      { label: "About", href: "#platform-vision" },
      { label: "Platform Vision", href: "#roadmap" },
      { label: "Coming Soon", href: "#coming-next" },
      { label: "For Viewers", href: "#streaming-now" },
      { label: "For Creators", href: "#platform-vision" },
      { label: "For Partners", href: "#roadmap" },
    ],
  },
};

function getFilms(): Film[] {
  const filePath = path.join(process.cwd(), "app", "data", "films.json");

  if (!fs.existsSync(filePath)) return [];

  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((film) => film.isPublished === true);
  } catch (error) {
    console.error("films.json read error:", error);
    return [];
  }
}

function getHomeContent(): HomeContent {
  const filePath = path.join(process.cwd(), "app", "data", "home-content.json");

  if (!fs.existsSync(filePath)) return defaultHomeContent;

  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw || "{}");

    return {
      brand: {
        ...defaultHomeContent.brand,
        ...(parsed.brand || {}),
      },
      hero: {
        ...defaultHomeContent.hero,
        ...(parsed.hero || {}),
      },
      finalCta: {
        ...defaultHomeContent.finalCta,
        ...(parsed.finalCta || {}),
      },
      footer: {
        ...defaultHomeContent.footer,
        ...(parsed.footer || {}),
        links:
          Array.isArray(parsed.footer?.links) && parsed.footer.links.length > 0
            ? parsed.footer.links
            : defaultHomeContent.footer.links,
      },
    };
  } catch (error) {
    console.error("home-content.json read error:", error);
    return defaultHomeContent;
  }
}

function getHref(film: Film, lang: Lang) {
  return `/films/${film.slug || film.id}?lang=${lang}`;
}

function resolveLink(link: string, featuredHeroFilm: Film | null, lang: Lang) {
  if (link === "__featured__") {
    return featuredHeroFilm ? getHref(featuredHeroFilm, lang) : "#streaming-now";
  }

  return link || "#";
}

async function getLangFromRequest(
  searchParams?: Props["searchParams"]
): Promise<Lang> {
  const params = searchParams ? await searchParams : undefined;

  if (params?.lang) {
    return normalizeLang(params.lang);
  }

  const headerStore = await headers();
  const acceptLanguage = headerStore.get("accept-language");

  return normalizeLang(acceptLanguage);
}

function isPlayable(film: Film) {
  return Boolean(film.streamUid || film.videoUrl || film.streamStatus === "ready");
}

function languageHref(lang: Lang) {
  return `/?lang=${lang}`;
}

function splitFooterLinks(links: FooterLink[]) {
  return [
    {
      title: "Platform",
      links: links.slice(0, 2),
    },
    {
      title: "Vision",
      links: links.slice(2, 4),
    },
    {
      title: "Future",
      links: links.slice(4, 6),
    },
  ];
}

export default async function HomePage({ searchParams }: Props) {
  const lang = await getLangFromRequest(searchParams);
  const films = getFilms();
  const homeContent = getHomeContent();

  const featuredHeroFilm =
    films.find((film) => film.isFeatured === true && isPlayable(film)) ||
    films.find((film) => isPlayable(film)) ||
    (films.length > 0 ? films[0] : null);

  const featuredFilms = films.filter((film) => film.type === "film").slice(0, 8);
  const seriesFilms = films.filter((film) => film.type === "series").slice(0, 8);
  const shortFilms = films.filter((film) => film.type === "trailer").slice(0, 8);

  const heroPrimaryLink = resolveLink(
    homeContent.hero.primaryLink,
    featuredHeroFilm,
    lang
  );

  const finalPrimaryLink = resolveLink(
    homeContent.finalCta.primaryLink,
    featuredHeroFilm,
    lang
  );

  const footerGroups = splitFooterLinks(homeContent.footer.links);

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="fixed left-0 top-0 z-50 w-full border-b border-white/5 bg-black/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-6 py-4 md:px-12">
          <Link
                      href={languageHref(lang)}
                      className="group flex shrink-0 items-center gap-3 rounded-2xl px-2 py-1 transition hover:bg-white/5"
                   >
                     {homeContent.brand.logoUrl ? (
                      <img
                       src={homeContent.brand.logoUrl}
                       alt={homeContent.brand.logoAlt || homeContent.brand.siteName}
                       className="h-10 w-auto object-contain drop-shadow-[0_0_18px_rgba(234,179,8,0.25)] transition duration-300 group-hover:scale-105 md:h-12 lg:h-14"
                   />
                ) : (
                  <span className="text-lg font-bold tracking-[0.08em] text-white transition group-hover:text-yellow-400 md:text-2xl">
                   {homeContent.brand.siteName || "CINENTO WATCH"}
                 </span>
             )} 
         </Link>
          
          <nav className="hidden items-center md:flex">
            <ul className="flex items-center gap-2">
              <li>
                <a
                  href="#streaming-now"
                  className="rounded-xl border border-zinc-700 bg-white/5 px-5 py-2 text-sm text-zinc-200 transition hover:border-yellow-500 hover:bg-white/10 hover:text-white"
                >
                  {labels.streaming[lang]}
                </a>
              </li>

              <li>
                <a
                  href="#platform-vision"
                  className="rounded-xl border border-zinc-700 bg-white/5 px-5 py-2 text-sm text-zinc-200 transition hover:border-yellow-500 hover:bg-white/10 hover:text-white"
                >
                  {labels.vision[lang]}
                </a>
              </li>

              <li>
                <a
                  href="#coming-next"
                  className="rounded-xl border border-zinc-700 bg-white/5 px-5 py-2 text-sm text-zinc-200 transition hover:border-yellow-500 hover:bg-white/10 hover:text-white"
                >
                  {labels.comingNext[lang]}
                </a>
              </li>

              <li>
                <a
                  href="#roadmap"
                  className="rounded-xl border border-zinc-700 bg-white/5 px-5 py-2 text-sm text-zinc-200 transition hover:border-yellow-500 hover:bg-white/10 hover:text-white"
                >
                  {labels.roadmap[lang]}
                </a>
              </li>
            </ul>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-black/50 px-2 py-2">
              <Link
                href={languageHref("en")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  lang === "en"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                EN
              </Link>

              <Link
                href={languageHref("tr")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  lang === "tr"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                TR
              </Link>

              <Link
                href={languageHref("fa")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  lang === "fa"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                FA
              </Link>
            </div>

            <Link
              href={heroPrimaryLink}
              className="rounded-xl bg-yellow-500 px-5 py-2 text-sm font-semibold text-black transition hover:bg-yellow-400"
            >
              {homeContent.hero.primaryButton}
            </Link>

            <Link
              href="/admin"
              className="rounded-xl border border-yellow-500 px-5 py-2 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-500 hover:text-black"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      </header>

      <section className="relative min-h-[80vh] w-full overflow-hidden md:min-h-[84vh]">
        {featuredHeroFilm ? (
          <>
            <div className="absolute inset-0">
              <img
                src={featuredHeroFilm.poster}
                alt={featuredHeroFilm.title}
                className="h-full w-full object-cover brightness-[0.74]"
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/62 to-black/18" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/12 to-black/18" />

            <div className="relative z-10 mx-auto flex min-h-[80vh] max-w-7xl items-end px-7 pb-16 pt-36 md:min-h-[84vh] md:px-16 md:pb-20 md:pt-40">
              <div className="max-w-3xl">
                <p className="mb-4 text-xs uppercase tracking-[0.35em] text-yellow-500 md:text-sm">
                  CINENTO WATCH
                </p>

                <h1 className="mb-5 max-w-3xl text-5xl font-bold leading-[1.02] md:text-7xl">
                  {homeContent.hero.title}
                </h1>

                <p className="mb-4 max-w-2xl text-lg font-medium leading-8 text-zinc-100 md:text-2xl md:leading-10">
                  {homeContent.hero.subtitle}
                </p>

                <p className="mb-7 max-w-2xl text-sm leading-7 text-zinc-300 md:text-lg md:leading-8">
                  {homeContent.hero.description}
                </p>

                <div className="mb-8 flex flex-wrap gap-3 text-sm text-zinc-300">
                  <span className="rounded-full border border-zinc-800 bg-zinc-900/85 px-3 py-1">
                    {featuredHeroFilm.title}
                  </span>

                  {featuredHeroFilm.year && (
                    <span className="rounded-full border border-zinc-800 bg-zinc-900/85 px-3 py-1">
                      {featuredHeroFilm.year}
                    </span>
                  )}

                  {featuredHeroFilm.genre && (
                    <span className="rounded-full border border-zinc-800 bg-zinc-900/85 px-3 py-1">
                      {featuredHeroFilm.genre}
                    </span>
                  )}

                  {featuredHeroFilm.type && (
                    <span className="rounded-full border border-yellow-500/40 bg-yellow-500/10 px-3 py-1 capitalize text-yellow-400">
                      {featuredHeroFilm.type}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-4">
                  <Link
                    href={heroPrimaryLink}
                    className="rounded-xl bg-yellow-500 px-8 py-3 font-semibold text-black transition hover:bg-yellow-400"
                  >
                    ▶ {homeContent.hero.primaryButton}
                  </Link>

                  <a
                    href={homeContent.hero.secondaryLink}
                    className="rounded-xl border border-zinc-600 bg-black/35 px-8 py-3 text-zinc-100 backdrop-blur transition hover:bg-zinc-800"
                  >
                    🎬 {homeContent.hero.secondaryButton}
                  </a>

                  <a
                    href={homeContent.hero.tertiaryLink}
                    className="rounded-xl border border-zinc-600 bg-black/35 px-8 py-3 text-zinc-100 backdrop-blur transition hover:bg-zinc-800"
                  >
                    🚀 {homeContent.hero.tertiaryButton}
                  </a>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="relative z-10 mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-6 pb-20 pt-32 text-center md:min-h-[84vh] md:px-12 md:pt-36">
            <div className="max-w-2xl">
              <h1 className="mb-6 text-5xl font-bold tracking-wide md:text-6xl">
                CINENTO WATCH
              </h1>

              <p className="mb-8 text-lg text-zinc-300">
                {homeContent.hero.title}
              </p>

              <a
                href={homeContent.hero.secondaryLink}
                className="inline-flex rounded-xl bg-yellow-500 px-8 py-3 font-semibold text-black transition hover:bg-yellow-400"
              >
                {homeContent.hero.secondaryButton}
              </a>
            </div>
          </div>
        )}
      </section>

      <section
        id="platform-vision"
        className="border-t border-zinc-900 px-7 py-20 md:px-16 md:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.3em] text-yellow-500">
              What is CINENTO?
            </p>

            <h2 className="mb-6 text-3xl font-bold leading-tight md:text-5xl">
              More than a streaming page.
            </h2>

            <p className="mb-5 text-base leading-8 text-zinc-200 md:text-lg">
              CINENTO is an evolving cinematic ecosystem designed to connect
              storytelling, creators, audiences, and international markets.
            </p>

            <p className="text-base leading-8 text-zinc-400 md:text-lg">
              From curated viewing experiences to future creative tools, CINENTO is
              building a new way to discover, present, and scale cinematic projects.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              [
                "Streaming",
                "Curated Cinema",
                "A refined presentation for films, series, and short-form content.",
              ],
              [
                "Platform",
                "Scalable Vision",
                "Built with future expansion in mind — content, tools, and partners.",
              ],
              [
                "Creators",
                "Project Visibility",
                "A cinematic environment for presenting stories with stronger impact.",
              ],
              [
                "Markets",
                "International Direction",
                "Designed with global reach, presentation value, and platform growth.",
              ],
            ].map(([tag, title, text]) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 backdrop-blur transition hover:border-yellow-500/50"
              >
                <p className="mb-3 text-sm text-yellow-500">{tag}</p>
                <h3 className="mb-3 text-xl font-semibold">{title}</h3>
                <p className="text-sm leading-7 text-zinc-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="streaming-now"
        className="border-t border-zinc-900 px-7 py-20 md:px-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.3em] text-yellow-500">
                Now Streaming
              </p>

              <h2 className="mb-3 text-3xl font-bold md:text-4xl">
                Curated titles available today
              </h2>

              <p className="max-w-2xl leading-7 text-zinc-400">
                Selected content currently live on CINENTO WATCH, presented as the
                first layer of a larger platform experience.
              </p>
            </div>

            <span className="text-sm text-zinc-500">
              {featuredFilms.length} titles
            </span>
          </div>

          {featuredFilms.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {featuredFilms.map((film) => (
                <HoverPreviewCard
                  key={film.id}
                  film={film}
                  href={getHref(film, lang)}
                  variant="grid"
                />
              ))}
            </div>
          ) : (
            <div className="text-zinc-500">No streaming titles available.</div>
          )}
        </div>
      </section>

      <section
        id="coming-next"
        className="border-t border-zinc-900 px-7 py-20 md:px-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-yellow-500">
              What’s Coming Next
            </p>

            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              CINENTO is growing into a larger platform
            </h2>

            <p className="max-w-3xl leading-8 text-zinc-400">
              The current experience is only the beginning. CINENTO is being shaped
              to become a richer cinematic environment with stronger discovery,
              presentation, and creative tools.
            </p>
          </div>
        </div>
      </section>

      <section
        id="roadmap"
        className="border-t border-zinc-900 px-7 py-20 md:px-16 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-yellow-500">
              Platform Roadmap
            </p>

            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              Built for long-term growth
            </h2>

            <p className="max-w-3xl leading-8 text-zinc-400">
              CINENTO is not positioned as a one-page experiment. The roadmap is
              designed to grow from streaming presentation into a broader platform
              experience.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {[
              [
                "Phase 1",
                "Launch",
                "Cinematic streaming experience with curated content.",
              ],
              [
                "Phase 2",
                "Expansion",
                "Category growth, better navigation, and richer content depth.",
              ],
              [
                "Phase 3",
                "Creator Access",
                "Submission system and stronger creator-side management tools.",
              ],
              [
                "Phase 4",
                "Evolution",
                "Advanced discovery, platform-scale growth, and broader reach.",
              ],
            ].map(([phase, title, text]) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 backdrop-blur transition hover:border-yellow-500/50"
              >
                <p className="mb-3 text-sm text-yellow-500">{phase}</p>
                <h3 className="mb-3 text-xl font-semibold">{title}</h3>
                <p className="text-sm leading-7 text-zinc-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {seriesFilms.length > 0 || shortFilms.length > 0 ? (
        <section className="border-t border-zinc-900 px-7 py-20 md:px-16 md:py-24">
          <div className="mx-auto max-w-7xl space-y-16">
            {seriesFilms.length > 0 ? (
              <div id="series">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Series</h2>
                  <span className="text-sm text-zinc-500">
                    {seriesFilms.length} titles
                  </span>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-4">
                  {seriesFilms.map((film) => (
                    <HoverPreviewCard
                      key={film.id}
                      film={film}
                      href={getHref(film, lang)}
                      variant="rail"
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {shortFilms.length > 0 ? (
              <div id="short-films">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Short Films</h2>
                  <span className="text-sm text-zinc-500">
                    {shortFilms.length} titles
                  </span>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-4">
                  {shortFilms.map((film) => (
                    <HoverPreviewCard
                      key={film.id}
                      film={film}
                      href={getHref(film, lang)}
                      variant="rail"
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="border-t border-zinc-900 px-7 py-20 text-center md:px-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-5 text-3xl font-bold md:text-5xl">
            {homeContent.finalCta.title}
          </h2>

          <p className="mb-8 text-base leading-8 text-zinc-400 md:text-lg">
            {homeContent.finalCta.description}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href={finalPrimaryLink}
              className="rounded-xl bg-yellow-500 px-8 py-3 font-semibold text-black transition hover:bg-yellow-400"
            >
              ▶ {homeContent.finalCta.primaryButton}
            </Link>

            <a
              href={homeContent.finalCta.secondaryLink}
              className="rounded-xl border border-zinc-600 bg-black/35 px-8 py-3 text-zinc-100 backdrop-blur transition hover:bg-zinc-800"
            >
              🎬 {homeContent.finalCta.secondaryButton}
            </a>
          </div>
        </div>
      </section>

      <footer className="w-full border-t border-zinc-800 px-7 py-12 md:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <h3 className="mb-3 text-xl font-bold">
              {homeContent.footer.brandTitle}
            </h3>

            <p className="max-w-md leading-7 text-zinc-500">
              {homeContent.footer.description}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h4 className="mb-3 text-sm font-semibold text-white">
                  {group.title}
                </h4>

                <ul className="space-y-2 text-sm">
                  {group.links.map((link, index) => (
                    <li key={`${group.title}-${link.label}-${index}`}>
                      <a
                        href={link.href}
                        className="text-zinc-400 transition hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-zinc-900 pt-6 text-center text-sm text-zinc-500 md:text-left">
          © 2026 CINENTO. All rights reserved.
        </div>
      </footer>
    </main>
  );
}