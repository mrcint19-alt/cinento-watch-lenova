/*
File: app/admin/page.tsx
Version: v4.1
Updated: 2026-04-24 [Europe/Istanbul]
Status: ADMIN DASHBOARD PRO + LIVE STATS + EXIT TO PLATFORM
*/

import fs from "fs";
import path from "path";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Film = {
  id: string;
  isPublished?: boolean;
  isFeatured?: boolean;
  streamStatus?: string;
};

function getStats() {
  try {
    const filePath = path.join(process.cwd(), "app", "data", "films.json");

    if (!fs.existsSync(filePath)) {
      return {
        total: 0,
        published: 0,
        draft: 0,
        featured: 0,
        streamReady: 0,
      };
    }

    const raw = fs.readFileSync(filePath, "utf-8");
    const films: Film[] = JSON.parse(raw || "[]");

    return {
      total: films.length,
      published: films.filter((film) => film.isPublished === true).length,
      draft: films.filter((film) => film.isPublished !== true).length,
      featured: films.filter((film) => film.isFeatured === true).length,
      streamReady: films.filter((film) => film.streamStatus === "ready").length,
    };
  } catch {
    return {
      total: 0,
      published: 0,
      draft: 0,
      featured: 0,
      streamReady: 0,
    };
  }
}

export default function AdminDashboard() {
  const stats = getStats();

  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs tracking-[0.35em] text-yellow-500">
              CINENTO ADMIN
            </p>

            <h1 className="mt-2 text-4xl font-bold">Admin Dashboard</h1>

            <p className="mt-2 text-sm text-zinc-400">
              Manage films, content, homepage, and platform sections from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-xl bg-yellow-500 px-5 py-2 text-sm font-semibold text-black transition hover:bg-yellow-400"
            >
              ← Exit to Platform
            </Link>

            <Link
              href="/admin/home-content"
              className="rounded-xl border border-zinc-700 px-5 py-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500 hover:text-yellow-400"
            >
              Edit Home
            </Link>
          </div>
        </div>

        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/admin/upload">
            <div className="rounded-2xl bg-yellow-500 p-6 text-black transition hover:opacity-90">
              <h2 className="mb-2 text-lg font-bold">+ Quick Add Film</h2>
              <p className="text-sm">
                Upload film, series, or trailer with full control.
              </p>
            </div>
          </Link>

          <Link href="/admin/library">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500">
              <h2 className="mb-2 text-lg font-semibold">Library PRO</h2>
              <p className="text-sm text-zinc-400">
                Manage publish, featured, duplicate, preview, and delete actions.
              </p>
            </div>
          </Link>

          <Link href="/admin/home-content">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500">
              <h2 className="mb-2 text-lg font-semibold">Homepage Content</h2>
              <p className="text-sm text-zinc-400">
                Edit hero text, homepage buttons, and final CTA.
              </p>
            </div>
          </Link>

          <Link href="/admin/films">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500">
              <h2 className="mb-2 text-lg font-semibold">Films Dashboard</h2>
              <p className="text-sm text-zinc-400">
                Manage film entries and review available titles.
              </p>
            </div>
          </Link>

          <Link href="/">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500">
              <h2 className="mb-2 text-lg font-semibold">View Website</h2>
              <p className="text-sm text-zinc-400">
                Open the CINENTO Watch homepage.
              </p>
            </div>
          </Link>

          <Link href="/films">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500">
              <h2 className="mb-2 text-lg font-semibold">Public Library</h2>
              <p className="text-sm text-zinc-400">
                Open the public films page and review live content.
              </p>
            </div>
          </Link>
        </section>

        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <p className="text-xs text-zinc-500">Total Content</p>
            <p className="mt-2 text-3xl font-bold">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <p className="text-xs text-zinc-500">Published</p>
            <p className="mt-2 text-3xl font-bold text-green-400">
              {stats.published}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <p className="text-xs text-zinc-500">Draft</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {stats.draft}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <p className="text-xs text-zinc-500">Featured</p>
            <p className="mt-2 text-3xl font-bold text-orange-400">
              {stats.featured}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <p className="text-xs text-zinc-500">Stream Ready</p>
            <p className="mt-2 text-3xl font-bold text-blue-400">
              {stats.streamReady}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="mb-2 text-lg font-semibold">Status</h2>
          <p className="text-sm text-zinc-400">
            Admin entry restored successfully. Platform is stable and ready for
            expansion.
          </p>
        </section>
      </div>
    </main>
  );
}