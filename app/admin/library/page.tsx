/*
File: app/admin/library/page.tsx
Version: v7.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - LIBRARY PRO / NO ROLLBACK
*/

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ContentItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  poster: string;
  videoUrl: string;
  streamUid: string;
  streamStatus: "draft" | "processing" | "ready";
  year: string;
  duration: string;
  genre: string;
  type: "film" | "series" | "trailer";
  season?: string;
  episode?: string;
  isPublished: boolean;
  isFeatured: boolean;
};

export default function LibraryPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadContent() {
    const res = await fetch("/api/content/list");
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    loadContent();
  }, []);

  const filteredItems = items.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.genre.toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === "all" || item.type === filter;

    return matchSearch && matchFilter;
  });

  return (
    <main className="min-h-screen bg-[#080808] px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs tracking-[0.35em] text-[#C9A45C]">
              CINENTO ADMIN
            </p>
            <h1 className="mt-2 text-3xl font-bold">Library</h1>
          </div>

          <Link
            href="/admin/upload"
            className="rounded-xl bg-[#C9A45C] px-4 py-2 text-black font-semibold hover:opacity-90"
          >
            + Add New
          </Link>
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-black/40 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/50">Total</p>
            <p className="text-xl font-bold">{items.length}</p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/50">Published</p>
            <p className="text-xl font-bold">
              {items.filter(i => i.isPublished).length}
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/50">Draft</p>
            <p className="text-xl font-bold">
              {items.filter(i => !i.isPublished).length}
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/50">Featured</p>
            <p className="text-xl font-bold">
              {items.filter(i => i.isFeatured).length}
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/50">Stream Ready</p>
            <p className="text-xl font-bold">
              {items.filter(i => i.streamStatus === "ready").length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-xl bg-black/40 border border-white/10 px-4 py-2 text-sm outline-none"
          />

          {["all", "film", "series", "trailer"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-xl text-sm border ${
                filter === f
                  ? "border-[#C9A45C] text-[#C9A45C]"
                  : "border-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden"
            >
              <img
                src={item.poster}
                className="w-full h-64 object-cover"
              />

              <div className="p-4">
                <h3 className="font-bold">{item.title}</h3>

                <p className="text-xs text-white/50 mt-1">
                  {item.year} • {item.genre}
                </p>

                <div className="flex gap-2 mt-3 flex-wrap">

                  {/* Publish */}
                  <button
                    onClick={async () => {
                      await fetch("/api/content/toggle-publish", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      });
                      loadContent();
                    }}
                    className="text-xs px-2 py-1 border rounded border-green-500 text-green-500"
                  >
                    {item.isPublished ? "Unpublish" : "Publish"}
                  </button>

                  {/* Featured */}
                  <button
                    onClick={async () => {
                      await fetch("/api/content/toggle-featured", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      });
                      loadContent();
                    }}
                    className="text-xs px-2 py-1 border rounded border-yellow-500 text-yellow-500"
                  >
                    {item.isFeatured ? "★ Featured" : "☆ Feature"}
                  </button>

                  {/* Duplicate */}
                  <button
                    onClick={async () => {
                      await fetch("/api/content/duplicate", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      });
                      loadContent();
                    }}
                    className="text-xs px-2 py-1 border rounded border-white/20"
                  >
                    Duplicate
                  </button>

                  {/* Edit */}
                  <Link
                    href={`/admin/edit/${item.id}`}
                    className="text-xs px-2 py-1 border rounded border-blue-500 text-blue-500"
                  >
                    Edit
                  </Link>

                  {/* Watch */}
                  <Link
                    href={`/films/${item.slug}`}
                    className="text-xs px-2 py-1 border rounded border-purple-500 text-purple-500"
                  >
                    Watch
                  </Link>

                  {/* Delete */}
                  <button
                    onClick={async () => {
                      if (!confirm("Delete this content?")) return;
                      await fetch("/api/content/delete", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      });
                      loadContent();
                    }}
                    className="text-xs px-2 py-1 border rounded border-red-500 text-red-500"
                  >
                    Delete
                  </button>

                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}