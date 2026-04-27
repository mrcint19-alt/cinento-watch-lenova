/*
File: app/admin/page.tsx
Version: v2.0 DASHBOARD PRO SAFE
Updated: 2026-04-24 [Europe/Istanbul]
Status: EXTENDED WITHOUT BREAKING STRUCTURE
*/

import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-3 text-sm uppercase tracking-[0.25em] text-yellow-500">
            CINENTO ADMIN
          </p>
          <h1 className="text-3xl font-bold md:text-5xl">Admin Dashboard</h1>
          <p className="mt-4 max-w-2xl text-zinc-400">
            Manage films, content, and platform sections from one place.
          </p>
        </div>

        {/* 🔥 MAIN SHORTCUTS */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

          {/* Films */}
          <Link
            href="/admin/films"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Films</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Manage film library, edit entries, and upload video sources.
            </p>
          </Link>

          {/* Public Library */}
          <Link
            href="/films"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Public Library</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Open the public films page and review live content.
            </p>
          </Link>

          {/* Upload */}
          <Link
            href="/admin/upload"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Upload Content</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Upload film, series or trailer with full control.
            </p>
          </Link>

          {/* Library PRO */}
          <Link
            href="/admin/library"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Library PRO</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Advanced content management (featured, duplicate, status).
            </p>
          </Link>

          {/* Homepage CMS */}
          <Link
            href="/admin/home-content"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Homepage Content</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Edit hero text and buttons without coding.
            </p>
          </Link>

          {/* View Platform */}
          <Link
            href="/watch"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">View Platform</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Open CINENTO Watch experience.
            </p>
          </Link>

          {/* Status (بدون تغییر) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
            <h2 className="text-xl font-semibold text-white">Status</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Admin entry restored successfully. Platform is stable and ready
              for expansion.
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}