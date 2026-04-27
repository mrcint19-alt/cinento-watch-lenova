/*
File: app/page.tsx
Version: v10.4
Updated: 2026-04-23 [Europe/Istanbul]
Status: FINAL INTERNET POLISH + MANUAL LANGUAGE SWITCH / NO STRUCTURE BREAK
*/

import fs from "fs";
import path from "path";
import Link from "next/link";
import { headers } from "next/headers";
import HoverPreviewCard from "@/components/films/HoverPreviewCard";
import { labels, Lang, normalizeLang } from "@/lib/ui-labels";
import { homepageCopy } from "@/lib/homepage-copy";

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

type Props = {
  searchParams?: Promise<{
    lang?: string;
  }>;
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

function getHref(film: Film, lang: Lang) {
  return `/films/${film.slug || film.id}?lang=${lang}`;
}

async function getLangFromRequest(searchParams?: Props["searchParams"]): Promise<Lang> {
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

export default async function HomePage({ searchParams }: Props) {
  const lang = await getLangFromRequest(searchParams);
  const films = getFilms();

  const featuredHeroFilm =
    films.find((film) => film.isFeatured === true && isPlayable(film)) ||
    films.find((film) => isPlayable(film)) ||
    (films.length > 0 ? films[0] : null);

  const featuredFilms = films.filter((film) => film.type === "film").slice(0, 8);
  const seriesFilms = films.filter((film) => film.type === "series").slice(0, 8);
  const shortFilms = films.filter((film) => film.type === "trailer").slice(0, 8);
  const sportsFilms = films
    .filter((film) => {
      const genre = (film.genre || "").toLowerCase();
      return genre.includes("sport") || genre.includes("sports");
    })
    .slice(0, 8);

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <header className="fixed top-0 left-0 w-full z-50 border-b border-white/5 bg-black/65 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 flex items-center justify-between gap-4">
          <Link
            href={languageHref(lang)}
            className="text-white text-xl md:text-2xl font-bold tracking-[0.08em] hover:text-yellow-400 transition"
          >
            CINENTO WATCH
          </Link>

          <nav className="hidden md:flex items-center gap-3">
            <a
              href="#streaming-now"
              className="px-5 py-2 rounded-xl border border-zinc-700 bg-white/5 text-zinc-200 hover:border-yellow-500 hover:text-white hover:bg-white/10 transition"
            >
              {labels.streaming[lang]}
            </a>
            <a
              href="#platform-vision"
              className="px-5 py-2 rounded-xl border border-zinc-700 bg-white/5 text-zinc-200 hover:border-yellow-500 hover:text-white hover:bg-white/10 transition"
            >
              {labels.vision[lang]}
            </a>
            <a
              href="#coming-next"
              className="px-5 py-2 rounded-xl border border-zinc-700 bg-white/5 text-zinc-200 hover:border-yellow-500 hover:text-white hover:bg-white/10 transition"
            >
              {labels.comingNext[lang]}
            </a>
            <a
              href="#roadmap"
              className="px-5 py-2 rounded-xl border border-zinc-700 bg-white/5 text-zinc-200 hover:border-yellow-500 hover:text-white hover:bg-white/10 transition"
            >
              {labels.roadmap[lang]}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {/* Language Switch */}
            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-black/50 px-2 py-2">
              <Link
                href={languageHref("en")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === "en"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                EN
              </Link>

              <Link
                href={languageHref("tr")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === "tr"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                TR
              </Link>

              <Link
                href={languageHref("fa")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === "fa"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                FA
              </Link>
            </div>

            <Link
              href={featuredHeroFilm ? getHref(featuredHeroFilm, lang) : "#"}
              className="px-5 py-2 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-400 transition"
            >
              {labels.startWatching[lang]}
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-[80vh] md:min-h-[84vh] w-full overflow-hidden">
        {featuredHeroFilm ? (
          <>
            <div className="absolute inset-0">
              <img
                src={featuredHeroFilm.poster}
                alt={featuredHeroFilm.title}
                className="w-full h-full object-cover brightness-[0.74]"
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/62 to-black/18" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/12 to-black/18" />

            <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-32 md:pt-36 pb-16 md:pb-20 min-h-[80vh] md:min-h-[84vh] flex items-end">
              <div className="max-w-3xl">
                <p className="text-xs md:text-sm uppercase tracking-[0.35em] text-yellow-500 mb-4">
                  CINENTO WATCH
                </p>

                <h1 className="text-4xl md:text-7xl font-bold leading-[1.02] mb-5 max-w-3xl">
                  From Idea to International Film Market
                </h1>

                <p className="text-zinc-100 text-lg md:text-2xl leading-8 md:leading-10 max-w-2xl mb-4 font-medium">
                  A new cinematic platform in progress — built to showcase films,
                  series, short-form stories, and the future of creative presentation.
                </p>

                <p className="text-zinc-300 text-sm md:text-lg leading-7 md:leading-8 max-w-2xl mb-7">
                  Discover streaming titles today while CINENTO evolves into a larger
                  ecosystem for viewers, creators, and industry partners.
                </p>

                <div className="flex flex-wrap gap-3 text-sm text-zinc-300 mb-8">
                  <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                    {featuredHeroFilm.title}
                  </span>
                  {featuredHeroFilm.year ? (
                    <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                      {featuredHeroFilm.year}
                    </span>
                  ) : null}
                  {featuredHeroFilm.genre ? (
                    <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                      {featuredHeroFilm.genre}
                    </span>
                  ) : null}
                  {featuredHeroFilm.type ? (
                    <span className="px-3 py-1 rounded-full border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 capitalize">
                      {featuredHeroFilm.type}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-4">
                  <Link
                    href={getHref(featuredHeroFilm, lang)}
                    className="bg-yellow-500 text-black px-8 py-3 rounded-xl font-semibold hover:bg-yellow-400 transition"
                  >
                    ▶ {labels.startWatching[lang]}
                  </Link>

                  <a
                    href="#streaming-now"
                    className="border border-zinc-600 bg-black/35 backdrop-blur px-8 py-3 rounded-xl text-zinc-100 hover:bg-zinc-800 transition"
                  >
                    🎬 {labels.browseFilms[lang]}
                  </a>

                  <a
                    href="#platform-vision"
                    className="border border-zinc-600 bg-black/35 backdrop-blur px-8 py-3 rounded-xl text-zinc-100 hover:bg-zinc-800 transition"
                  >
                    🚀 {labels.explorePlatform[lang]}
                  </a>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-32 md:pt-36 pb-20 min-h-[80vh] md:min-h-[84vh] flex items-center justify-center text-center">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-6xl font-bold tracking-wide mb-6">
                CINENTO WATCH
              </h1>

              <p className="text-zinc-300 text-lg mb-8">
                From Idea to International Film Market — A New Cinematic Platform in
                Progress.
              </p>

              <button
                disabled
                className="bg-zinc-700 text-zinc-300 px-8 py-3 rounded-xl font-semibold cursor-not-allowed"
              >
                No Titles Yet
              </button>
            </div>
          </div>
        )}
      </section>

      {/* WHAT IS CINENTO */}
      <section
        id="platform-vision"
        className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-yellow-500 mb-4">
              What is CINENTO?
            </p>

            <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
              More than a streaming page.
            </h2>

            <p className="text-zinc-200 text-base md:text-lg leading-8 mb-5">
              CINENTO is an evolving cinematic ecosystem designed to connect
              storytelling, creators, audiences, and international markets.
            </p>

            <p className="text-zinc-400 text-base md:text-lg leading-8">
              From curated viewing experiences to future creative tools, CINENTO is
              building a new way to discover, present, and scale cinematic projects.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Streaming</p>
              <h3 className="text-xl font-semibold mb-3">Curated Cinema</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                A refined presentation for films, series, and short-form content.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Platform</p>
              <h3 className="text-xl font-semibold mb-3">Scalable Vision</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Built with future expansion in mind — content, tools, and partners.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Creators</p>
              <h3 className="text-xl font-semibold mb-3">Project Visibility</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                A cinematic environment for presenting stories with stronger impact.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Markets</p>
              <h3 className="text-xl font-semibold mb-3">International Direction</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Designed with global reach, presentation value, and platform growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NOW STREAMING */}
      <section
        id="streaming-now"
        className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10 gap-4 flex-wrap">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-yellow-500 mb-3">
                Now Streaming
              </p>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">
                Curated titles available today
              </h2>
              <p className="text-zinc-400 max-w-2xl leading-7">
                Selected content currently live on CINENTO WATCH, presented as the
                first layer of a larger platform experience.
              </p>
            </div>

            <span className="text-sm text-zinc-500">{featuredFilms.length} titles</span>
          </div>

          {featuredFilms.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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

      {/* COMING NEXT */}
      <section
        id="coming-next"
        className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-yellow-500 mb-3">
              What’s Coming Next
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              CINENTO is growing into a larger platform
            </h2>
            <p className="text-zinc-400 max-w-3xl leading-8">
              The current experience is only the beginning. CINENTO is being shaped
              to become a richer cinematic environment with stronger discovery,
              presentation, and creative tools.
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <h3 className="text-xl font-semibold mb-3">Expanded Film Library</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                A growing collection of films, series, and short-form cinematic content.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <h3 className="text-xl font-semibold mb-3">Smart Discovery</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Better browsing, category depth, and richer content discovery experience.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <h3 className="text-xl font-semibold mb-3">Cinematic Watch Experience</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Higher-quality streaming presentation with immersive user experience.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <h3 className="text-xl font-semibold mb-3">Creator & Industry Tools</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Future tools for creators, project presentation, and platform-scale growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOR WHO */}
      <section className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-yellow-500 mb-3">
              Built for the Film Ecosystem
            </p>
            <h2 className="text-3xl md:text-4xl font-bold">
              One platform, multiple futures
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-7">
              <h3 className="text-2xl font-semibold mb-4">For Viewers</h3>
              <p className="text-zinc-400 leading-8">
                Discover distinctive films, series, and short cinematic experiences
                from emerging and international creators.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-7">
              <h3 className="text-2xl font-semibold mb-4">For Creators</h3>
              <p className="text-zinc-400 leading-8">
                Present projects in a cinematic digital environment designed for
                stronger visibility and future growth.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-7">
              <h3 className="text-2xl font-semibold mb-4">For Partners</h3>
              <p className="text-zinc-400 leading-8">
                Join an evolving platform designed to scale across content, audiences,
                and creative opportunity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY RAILS */}
      <section className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto space-y-16">
          <div id="series">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Series</h2>
              <span className="text-sm text-zinc-500">{seriesFilms.length} titles</span>
            </div>

            {seriesFilms.length > 0 ? (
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
            ) : (
              <div className="text-zinc-500">
                Curated episodic storytelling coming soon.
              </div>
            )}
          </div>

          <div id="short-films">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Short Films</h2>
              <span className="text-sm text-zinc-500">{shortFilms.length} titles</span>
            </div>

            {shortFilms.length > 0 ? (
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
            ) : (
              <div className="text-zinc-500">
                A sharper short-form selection is in development.
              </div>
            )}
          </div>

          <div id="sports">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Sports</h2>
              <span className="text-sm text-zinc-500">{sportsFilms.length} titles</span>
            </div>

            {sportsFilms.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-4">
                {sportsFilms.map((film) => (
                  <HoverPreviewCard
                    key={film.id}
                    film={film}
                    href={getHref(film, lang)}
                    variant="rail"
                  />
                ))}
              </div>
            ) : (
              <div className="text-zinc-500">
                Sports and event-based viewing will expand in future phases.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ROADMAP */}
      <section
        id="roadmap"
        className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-yellow-500 mb-3">
              Platform Roadmap
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Built for long-term growth
            </h2>
            <p className="text-zinc-400 max-w-3xl leading-8">
              CINENTO is not positioned as a one-page experiment. The roadmap is
              designed to grow from streaming presentation into a broader platform
              experience.
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Phase 1</p>
              <h3 className="text-xl font-semibold mb-3">Launch</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Cinematic streaming experience with curated content.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Phase 2</p>
              <h3 className="text-xl font-semibold mb-3">Expansion</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Category growth, better navigation, and richer content depth.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Phase 3</p>
              <h3 className="text-xl font-semibold mb-3">Creator Access</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Submission system and stronger creator-side management tools.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur p-6">
              <p className="text-yellow-500 text-sm mb-3">Phase 4</p>
              <h3 className="text-xl font-semibold mb-3">Evolution</h3>
              <p className="text-zinc-400 leading-7 text-sm">
                Advanced discovery, platform-scale growth, and broader reach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 md:px-12 py-20 md:py-24 border-t border-zinc-900 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold mb-5">
            Ready to Explore CINENTO?
          </h2>

          <p className="text-zinc-400 text-base md:text-lg leading-8 mb-8">
            Start watching today and discover the early shape of a platform built
            for cinematic growth.
          </p>

          <div className="flex justify-center gap-4 flex-wrap">
            {featuredHeroFilm ? (
              <Link
                href={getHref(featuredHeroFilm, lang)}
                className="bg-yellow-500 text-black px-8 py-3 rounded-xl font-semibold hover:bg-yellow-400 transition"
              >
                ▶ {labels.startWatching[lang]}
              </Link>
            ) : (
              <button
                disabled
                className="bg-zinc-700 text-zinc-300 px-8 py-3 rounded-xl font-semibold cursor-not-allowed"
              >
                ▶ {labels.startWatching[lang]}
              </button>
            )}

            <a
              href="#streaming-now"
              className="border border-zinc-600 bg-black/35 backdrop-blur px-8 py-3 rounded-xl text-zinc-100 hover:bg-zinc-800 transition"
            >
              🎬 {labels.browseFilms[lang]}
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h3 className="text-xl font-bold mb-3">CINENTO</h3>
            <p className="text-zinc-500 leading-7 max-w-md">
              CINENTO is building a cinematic platform for viewers, creators, and
              future partners — designed to grow from curated watching into a broader
              ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <a href="#platform-vision" className="text-zinc-400 hover:text-white transition">
              About
            </a>
            <a href="#roadmap" className="text-zinc-400 hover:text-white transition">
              Platform Vision
            </a>
            <a href="#coming-next" className="text-zinc-400 hover:text-white transition">
              Coming Soon
            </a>
            <a href="#streaming-now" className="text-zinc-400 hover:text-white transition">
              For Viewers
            </a>
            <a href="#platform-vision" className="text-zinc-400 hover:text-white transition">
              For Creators
            </a>
            <a href="#roadmap" className="text-zinc-400 hover:text-white transition">
              For Partners
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-12 mt-8 pt-6 border-t border-zinc-900 text-zinc-500 text-sm text-center md:text-left">
          © 2026 CINENTO. All rights reserved.
        </div>
      </footer>
    </main>
  );
}