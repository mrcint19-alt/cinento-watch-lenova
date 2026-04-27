/*
File: app/admin/library/page.tsx
Version: v6.0
Updated: 2026-04-23 [Europe/Istanbul]
Status: ADMIN LIBRARY MULTI-LANGUAGE / SAFE / NO STRUCTURE BREAK
*/

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { normalizeLang, type Lang } from "@/lib/ui-labels";

type ContentItem = {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  poster?: string;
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

type FilterType = "all" | "film" | "series" | "trailer";

const adminLabels = {
  admin: {
    en: "CINENTO ADMIN",
    tr: "CINENTO ADMIN",
    fa: "ادمین CINENTO",
  },
  contentLibrary: {
    en: "Content Library",
    tr: "İçerik Kütüphanesi",
    fa: "کتابخانه محتوا",
  },
  manageContent: {
    en: "Manage all CINENTO uploaded content",
    tr: "CINENTO'ya yüklenen tüm içerikleri yönetin",
    fa: "مدیریت همه محتوای بارگذاری‌شده CINENTO",
  },
  upload: {
    en: "Upload",
    tr: "Yükle",
    fa: "بارگذاری",
  },
  all: {
    en: "all",
    tr: "tümü",
    fa: "همه",
  },
  film: {
    en: "film",
    tr: "film",
    fa: "فیلم",
  },
  series: {
    en: "series",
    tr: "dizi",
    fa: "سریال",
  },
  trailer: {
    en: "trailer",
    tr: "fragman",
    fa: "تریلر",
  },
  searchPlaceholder: {
    en: "Search title, slug, genre...",
    tr: "Başlık, slug, tür ara...",
    fa: "جستجو در عنوان، اسلاگ، ژانر...",
  },
  loading: {
    en: "Loading library...",
    tr: "Kütüphane yükleniyor...",
    fa: "در حال بارگذاری کتابخانه...",
  },
  noContent: {
    en: "No content found.",
    tr: "İçerik bulunamadı.",
    fa: "محتوایی پیدا نشد.",
  },
  noPoster: {
    en: "No poster",
    tr: "Poster yok",
    fa: "بدون پوستر",
  },
  published: {
    en: "Published",
    tr: "Yayında",
    fa: "منتشرشده",
  },
  draft: {
    en: "Draft",
    tr: "Taslak",
    fa: "پیش‌نویس",
  },
  featured: {
    en: "Featured",
    tr: "Öne Çıkan",
    fa: "ویژه",
  },
  streamReady: {
    en: "Stream Ready",
    tr: "Yayın Hazır",
    fa: "آماده پخش",
  },
  directVideo: {
    en: "Direct Video",
    tr: "Doğrudan Video",
    fa: "ویدیوی مستقیم",
  },
  noMedia: {
    en: "No Media",
    tr: "Medya Yok",
    fa: "بدون مدیا",
  },
  edit: {
    en: "Edit",
    tr: "Düzenle",
    fa: "ویرایش",
  },
  publish: {
    en: "Publish",
    tr: "Yayınla",
    fa: "انتشار",
  },
  unpublish: {
    en: "Unpublish",
    tr: "Yayından Kaldır",
    fa: "لغو انتشار",
  },
  delete: {
    en: "Delete",
    tr: "Sil",
    fa: "حذف",
  },
  view: {
    en: "View",
    tr: "Görüntüle",
    fa: "مشاهده",
  },
  invalidApiData: {
    en: "Invalid data from API",
    tr: "API'den geçersiz veri geldi",
    fa: "داده نامعتبر از API",
  },
  loadError: {
    en: "Error loading library",
    tr: "Kütüphane yüklenirken hata oluştu",
    fa: "خطا در بارگذاری Library",
  },
  confirmDelete: {
    en: "Are you sure you want to delete this content?",
    tr: "Bu içeriği silmek istediğine emin misin?",
    fa: "آیا مطمئن هستی که این محتوا حذف شود؟",
  },
  deleteError: {
    en: "Error deleting content",
    tr: "İçerik silinirken hata oluştu",
    fa: "خطا در حذف محتوا",
  },
  publishError: {
    en: "Error changing publish status",
    tr: "Yayın durumu değiştirilirken hata oluştu",
    fa: "خطا در تغییر وضعیت انتشار",
  },
};

function t<K extends keyof typeof adminLabels>(key: K, lang: Lang) {
  return adminLabels[key][lang];
}

function getLangFromBrowser(): Lang {
  if (typeof window === "undefined") return "en";

  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get("lang");

  if (queryLang) {
    return normalizeLang(queryLang);
  }

  return normalizeLang(window.navigator.language);
}

function withLang(path: string, lang: Lang) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${lang}`;
}

export default function AdminLibraryPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    setLang(getLangFromBrowser());
  }, []);

  async function loadItems() {
    try {
      setLoading(true);

      const res = await fetch("/api/content/list", {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("API response not ok");
      }

      const data = await res.json();

      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        alert(t("invalidApiData", lang));
      }
    } catch (error) {
      console.error(error);
      alert(t("loadError", lang));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [lang]);

  async function handleDelete(id: string) {
    const confirmDelete = confirm(t("confirmDelete", lang));
    if (!confirmDelete) return;

    try {
      setBusyId(id);

      const res = await fetch("/api/content/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (data.success) {
        await loadItems();
      } else {
        alert(data.error || t("deleteError", lang));
      }
    } catch (error) {
      console.error(error);
      alert(t("deleteError", lang));
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePublish(id: string) {
    try {
      setBusyId(id);

      const res = await fetch("/api/content/toggle-publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (data.success) {
        await loadItems();
      } else {
        alert(data.error || t("publishError", lang));
      }
    } catch (error) {
      console.error(error);
      alert(t("publishError", lang));
    } finally {
      setBusyId(null);
    }
  }

  const filteredItems = useMemo(() => {
    let result = [...items];

    if (filter !== "all") {
      result = result.filter((item) => item.type === filter);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((item) => {
        return (
          item.title?.toLowerCase().includes(q) ||
          item.slug?.toLowerCase().includes(q) ||
          item.genre?.toLowerCase().includes(q)
        );
      });
    }

    return result.reverse();
  }, [items, filter, query]);

  return (
    <main className="min-h-screen bg-black text-white px-6 md:px-10 py-8">
      <div className="max-w-7xl mx-auto">
        {/* TOP */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-yellow-500 mb-2">
              {t("admin", lang)}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold">
              {t("contentLibrary", lang)}
            </h1>
            <p className="text-zinc-400 mt-2">{t("manageContent", lang)}</p>
          </div>

          <div className="flex gap-3 flex-wrap items-center">
            {/* Language Switch */}
            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-black/50 px-2 py-2">
              <Link
                href={withLang("/admin/library", "en")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === "en"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                EN
              </Link>

              <Link
                href={withLang("/admin/library", "tr")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === "tr"
                    ? "bg-yellow-500 text-black"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                TR
              </Link>

              <Link
                href={withLang("/admin/library", "fa")}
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
              href={withLang("/admin/upload", lang)}
              className="px-5 py-3 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-400 transition"
            >
              + {t("upload", lang)}
            </Link>
          </div>
        </div>

        {/* FILTERS */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-3">
              {(["all", "film", "series", "trailer"] as FilterType[]).map((type) => {
                const active = filter === type;

                return (
                  <button
                    key={type}
                    onClick={() => setFilter(type)}
                    className={`px-4 py-2 rounded-xl border transition ${
                      active
                        ? "border-yellow-500 bg-yellow-500/10 text-yellow-400"
                        : "border-zinc-800 bg-black text-zinc-300 hover:border-zinc-600"
                    }`}
                  >
                    {type === "all"
                      ? t("all", lang)
                      : type === "film"
                      ? t("film", lang)
                      : type === "series"
                      ? t("series", lang)
                      : t("trailer", lang)}
                  </button>
                );
              })}
            </div>

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder", lang)}
              className="w-full lg:w-[340px] rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
            />
          </div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-zinc-400">
            {t("loading", lang)}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-zinc-400">
            {t("noContent", lang)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden hover:border-yellow-500 transition"
              >
                <div className="relative h-[220px] bg-zinc-900 overflow-hidden">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                      {t("noPoster", lang)}
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    <span
                      className={`text-[11px] px-3 py-1 rounded-full border ${
                        item.isPublished
                          ? "border-green-500/40 bg-green-500/10 text-green-400"
                          : "border-zinc-700 bg-zinc-900/90 text-zinc-400"
                      }`}
                    >
                      {item.isPublished ? t("published", lang) : t("draft", lang)}
                    </span>

                    <span className="text-[11px] px-3 py-1 rounded-full border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 capitalize">
                      {item.type === "series"
                        ? t("series", lang)
                        : item.type === "trailer"
                        ? t("trailer", lang)
                        : t("film", lang)}
                    </span>

                    {item.isFeatured ? (
                      <span className="text-[11px] px-3 py-1 rounded-full border border-pink-500/40 bg-pink-500/10 text-pink-400">
                        {t("featured", lang)}
                      </span>
                    ) : null}

                    {item.streamUid ? (
                      <span className="text-[11px] px-3 py-1 rounded-full border border-blue-500/40 bg-blue-500/10 text-blue-400">
                        {t("streamReady", lang)}
                      </span>
                    ) : item.videoUrl ? (
                      <span className="text-[11px] px-3 py-1 rounded-full border border-purple-500/40 bg-purple-500/10 text-purple-400">
                        {t("directVideo", lang)}
                      </span>
                    ) : (
                      <span className="text-[11px] px-3 py-1 rounded-full border border-zinc-700 bg-zinc-900/90 text-zinc-400">
                        {t("noMedia", lang)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <h2 className="text-lg font-semibold leading-tight mb-2 truncate">
                    {item.title}
                  </h2>

                  <p className="text-sm text-zinc-400 mb-2">
                    {item.genre || "-"} • {item.year || "-"}
                  </p>

                  <p className="text-xs text-zinc-500 mb-4 break-all">
                    {item.slug || item.id}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={withLang(`/admin/edit/${item.id}`, lang)}
                      className="px-4 py-2 rounded-xl border border-blue-500/40 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition"
                    >
                      {t("edit", lang)}
                    </Link>

                    <button
                      onClick={() => handleTogglePublish(item.id)}
                      disabled={busyId === item.id}
                      className="px-4 py-2 rounded-xl border border-yellow-500/40 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 transition disabled:opacity-50"
                    >
                      {item.isPublished ? t("unpublish", lang) : t("publish", lang)}
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={busyId === item.id}
                      className="px-4 py-2 rounded-xl border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                    >
                      {t("delete", lang)}
                    </button>

                    <Link
                      href={withLang(`/films/${item.slug || item.id}`, lang)}
                      target="_blank"
                      className="px-4 py-2 rounded-xl border border-zinc-700 bg-black text-zinc-300 hover:border-zinc-500 transition"
                    >
                      {t("view", lang)}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}