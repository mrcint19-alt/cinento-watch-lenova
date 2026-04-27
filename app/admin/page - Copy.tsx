/*
File: app/admin/page.tsx
Version: v1.0
Updated: 2026-04-22 [Europe/Istanbul]
Status: RESTORE BASIC ADMIN ENTRY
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

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <Link
            href="/admin/films"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Films</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Manage film library, edit entries, and upload video sources.
            </p>
          </Link>

          <Link
            href="/films"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-500"
          >
            <h2 className="text-xl font-semibold text-white">Public Library</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Open the public films page and review live content.
            </p>
          </Link>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
            <h2 className="text-xl font-semibold text-white">Status</h2>
            <p className="mt-3 text-sm text-zinc-400">
              Admin entry restored successfully. Next sections can be connected
              here.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}