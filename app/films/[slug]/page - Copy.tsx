/*
File: app/films/[slug]/page.tsx
Version: v8.0
Updated: 2026-04-23 [Europe/Istanbul]
Status: WATCH PAGE MULTI-LANGUAGE / SAFE / NO STRUCTURE BREAK
*/

import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import CloudflarePlayer from "@/components/films/CloudflarePlayer";
import { normalizeLang, type Lang } from "@/lib/ui-labels";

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
  createdAt?: string;
  updatedAt?: string;
  isPublished?: boolean;
  isFeatured?: boolean;
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ lang?: string }>;
};

const watchLabels = {
  backToHome: {
    en: "Back to Home",
    tr: "Ana Sayfaya Dön",
    fa: "بازگشت به صفحه اصلی",
  },
  nowWatching: {
    en: "Now Watching",
    tr: "Şimdi İzleniyor",
    fa: "در حال تماشا",
  },
  cinematicPlayer: {
    en: "Cinematic Player",
    tr: "Sinematik Oynatıcı",
    fa: "پخش‌کننده سینمایی",
  },
  cloudflareStream: {
    en: "Cloudflare Stream",
    tr: "Cloudflare Yayını",
    fa: "استریم Cloudflare",
  },
  directVideo: {
    en: "Direct Video",
    tr: "Doğrudan Video",
    fa: "ویدیوی مستقیم",
  },
  unavailable: {
    en: "Unavailable",
    tr: "Kullanılamıyor",
    fa: "غیرقابل پخش",
  },
  watchNow: {
    en: "Watch Now",
    tr: "Şimdi İzle",
    fa: "همین حالا تماشا کن",
  },
  browseMore: {
    en: "Browse More",
    tr: "Daha Fazla Keşfet",
    fa: "محتوای بیشتر",
  },
  titleUnavailable: {
    en: "This title is not available for streaming yet.",
    tr: "Bu içerik henüz yayına hazır değil.",
    fa: "این عنوان هنوز برای پخش آماده نیست.",
  },
  aboutThisTitle: {
    en: "About this title",
    tr: "Bu içerik hakkında",
    fa: "درباره این عنوان",
  },
  refreshPage: {
    en: "Refresh Page",
    tr: "Sayfayı Yenile",
    fa: "بازخوانی صفحه",
  },
  title: {
    en: "Title",
    tr: "Başlık",
    fa: "عنوان",
  },
  genre: {
    en: "Genre",
    tr: "Tür",
    fa: "ژانر",
  },
  year: {
    en: "Year",
    tr: "Yıl",
    fa: "سال",
  },
  duration: {
    en: "Duration",
    tr: "Süre",
    fa: "مدت",
  },
  season: {
    en: "Season",
    tr: "Sezon",
    fa: "فصل",
  },
  episode: {
    en: "Episode",
    tr: "Bölüm",
    fa: "قسمت",
  },
  description: {
    en: "Description",
    tr: "Açıklama",
    fa: "توضیحات",
  },
  streamingStatus: {
    en: "Streaming Status",
    tr: "Yayın Durumu",
    fa: "وضعیت پخش",
  },
  published: {
    en: "Published",
    tr: "Yayında",
    fa: "منتشرشده",
  },
  moreToExplore: {
    en: "More to Explore",
    tr: "Daha Fazla Keşfet",
    fa: "برای کشف بیشتر",
  },
  moreLikeThis: {
    en: "More Like This",
    tr: "Buna Benzer İçerikler",
    fa: "مشابه این",
  },
  backToBrowse: {
    en: "Back to Browse",
    tr: "Kataloğa Dön",
    fa: "بازگشت به مرور",
  },
};

function t<K extends keyof typeof watchLabels>(key: K, lang: Lang) {
  return watchLabels[key][lang];
}

function getFilms(): Film[] {
  const filePath = path.join(process.cwd(), "app", "data", "films.json");

  if (!fs.existsSync(filePath)) return [];

  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((film) => film.isPublished === true);
  } catch (error) {
    console.error("Failed to read films.json:", error);
    return [];
  }
}

function getFilmHref(film: Film, lang: Lang) {
  return `/films/${film.slug || film.id}?lang=${lang}`;
}

function getHomeHref(lang: Lang) {
  return `/?lang=${lang}`;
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

export default async function FilmWatchPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const lang = await getLangFromRequest(searchParams);
  const films = getFilms();

  const film = films.find((item) => item.slug === slug || item.id === slug);

  if (!film) {
    notFound();
  }

  const relatedFilms = films.filter((item) => item.id !== film.id).slice(0, 4);

  const hasCloudflareStream = !!film.streamUid;
  const hasDirectVideo = !!film.videoUrl;

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HERO / TOP INFO */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div className="absolute inset-0">
          <img
            src={film.poster}
            alt={film.title}
            className="w-full h-full object-cover opacity-25 brightness-[0.65] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/75 to-black" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/55 to-black/20" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-8 md:pt-10 pb-10 md:pb-14">
          {/* Top Nav */}
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link
              href={getHomeHref(lang)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/50 backdrop-blur border border-zinc-800 text-zinc-300 hover:border-yellow-500 hover:text-white transition"
            >
              ← {t("backToHome", lang)}
            </Link>

            <div className="text-xs md:text-sm uppercase tracking-[0.28em] text-yellow-500 font-semibold">
              CINENTO WATCH
            </div>
          </div>

          {/* Main Info */}
          <div className="max-w-4xl">
            <p className="text-xs uppercase tracking-[0.25em] text-yellow-500 mb-3 capitalize">
              {film.type || "film"}
            </p>

            <h1 className="text-3xl md:text-6xl font-bold leading-tight mb-5">
              {film.title}
            </h1>

            <div className="flex flex-wrap gap-3 text-sm text-zinc-300 mb-6">
              {film.year ? (
                <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                  {film.year}
                </span>
              ) : null}

              {film.duration ? (
                <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                  {film.duration}
                </span>
              ) : null}

              {film.genre ? (
                <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                  {film.genre}
                </span>
              ) : null}

              {film.type === "series" && film.season ? (
                <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                  {t("season", lang)} {film.season}
                </span>
              ) : null}

              {film.type === "series" && film.episode ? (
                <span className="px-3 py-1 rounded-full bg-zinc-900/85 border border-zinc-800">
                  {t("episode", lang)} {film.episode}
                </span>
              ) : null}

              <span className="px-3 py-1 rounded-full border border-green-500/40 bg-green-500/10 text-green-400">
                {t("published", lang)}
              </span>
            </div>

            <p className="max-w-3xl text-zinc-300 leading-7 text-sm md:text-lg mb-8">
              {film.description}
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#player"
                className="bg-yellow-500 text-black px-8 py-3 rounded-xl font-semibold hover:bg-yellow-400 transition"
              >
                ▶ {t("watchNow", lang)}
              </a>

              <Link
                href={getHomeHref(lang)}
                className="border border-zinc-600 bg-black/35 backdrop-blur px-8 py-3 rounded-xl text-zinc-100 hover:bg-zinc-800 transition"
              >
                {t("browseMore", lang)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PLAYER */}
      <section id="player" className="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-14">
        <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-yellow-500 mb-2">
              {t("nowWatching", lang)}
            </p>
            <h2 className="text-2xl md:text-4xl font-semibold">
              {t("cinematicPlayer", lang)}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-sm text-zinc-400">
            {hasCloudflareStream ? (
              <span className="px-3 py-1 rounded-full border border-blue-500/40 bg-blue-500/10 text-blue-400">
                {t("cloudflareStream", lang)}
              </span>
            ) : hasDirectVideo ? (
              <span className="px-3 py-1 rounded-full border border-purple-500/40 bg-purple-500/10 text-purple-400">
                {t("directVideo", lang)}
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full border border-zinc-700 bg-zinc-900/90 text-zinc-400">
                {t("unavailable", lang)}
              </span>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-[22px] border border-zinc-800 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
          {hasCloudflareStream ? (
            <CloudflarePlayer
              streamUid={film.streamUid!}
              title={film.title}
              poster={film.poster}
            />
          ) : hasDirectVideo ? (
            <video
              controls
              className="w-full aspect-video bg-black"
              poster={film.poster}
              src={film.videoUrl}
            />
          ) : (
            <div className="aspect-video w-full flex items-center justify-center bg-zinc-950 text-zinc-500">
              {t("titleUnavailable", lang)}
            </div>
          )}
        </div>
      </section>

      {/* DETAILS */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pb-16">
        <div className="grid lg:grid-cols-[320px_1fr] gap-8">
          {/* Poster */}
          <div className="overflow-hidden rounded-[22px] border border-zinc-800 bg-zinc-900 shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
            <img
              src={film.poster}
              alt={film.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Meta */}
          <div className="rounded-[22px] border border-zinc-800 bg-zinc-950/95 p-6 md:p-8">
            <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
              <h2 className="text-2xl md:text-3xl font-semibold">
                {t("aboutThisTitle", lang)}
              </h2>

              <Link
                href={getFilmHref(film, lang)}
                className="px-4 py-2 rounded-xl border border-zinc-700 bg-black text-zinc-300 hover:border-zinc-500 transition"
              >
                {t("refreshPage", lang)}
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm md:text-base">
              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                <p className="text-zinc-500 mb-2">{t("title", lang)}</p>
                <p className="text-white font-medium">{film.title}</p>
              </div>

              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                <p className="text-zinc-500 mb-2">{t("genre", lang)}</p>
                <p className="text-white font-medium">{film.genre || "-"}</p>
              </div>

              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                <p className="text-zinc-500 mb-2">{t("year", lang)}</p>
                <p className="text-white font-medium">{film.year || "-"}</p>
              </div>

              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                <p className="text-zinc-500 mb-2">{t("duration", lang)}</p>
                <p className="text-white font-medium">{film.duration || "-"}</p>
              </div>

              {film.type === "series" && (
                <>
                  <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                    <p className="text-zinc-500 mb-2">{t("season", lang)}</p>
                    <p className="text-white font-medium">{film.season || "-"}</p>
                  </div>

                  <div className="rounded-xl bg-black/40 border border-zinc-800 p-4">
                    <p className="text-zinc-500 mb-2">{t("episode", lang)}</p>
                    <p className="text-white font-medium">{film.episode || "-"}</p>
                  </div>
                </>
              )}

              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4 sm:col-span-2">
                <p className="text-zinc-500 mb-2">{t("description", lang)}</p>
                <p className="text-zinc-300 leading-7">{film.description}</p>
              </div>

              <div className="rounded-xl bg-black/40 border border-zinc-800 p-4 sm:col-span-2">
                <p className="text-zinc-500 mb-2">{t("streamingStatus", lang)}</p>
                <p className="text-zinc-300 break-all">
                  {film.streamStatus ||
                    (film.streamUid
                      ? "ready"
                      : hasDirectVideo
                      ? "direct-video"
                      : "-")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED */}
      {relatedFilms.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-12 pb-20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-yellow-500 mb-2">
                {t("moreToExplore", lang)}
              </p>
              <h2 className="text-2xl md:text-3xl font-semibold">
                {t("moreLikeThis", lang)}
              </h2>
            </div>

            <Link
              href={getHomeHref(lang)}
              className="text-sm text-zinc-400 hover:text-yellow-400 transition"
            >
              {t("backToBrowse", lang)}
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedFilms.map((item) => (
              <Link
                key={item.id}
                href={getFilmHref(item, lang)}
                className="group block"
              >
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 group-hover:border-yellow-500 transition shadow-[0_14px_30px_rgba(0,0,0,0.35)]">
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="w-full h-[260px] object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="mt-3">
                  <p className="text-white text-sm md:text-base font-medium truncate">
                    {item.title}
                  </p>
                  <p className="text-zinc-500 text-xs mt-1">
                    {[item.year, item.genre].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}