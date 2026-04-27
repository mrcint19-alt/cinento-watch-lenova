/*
File: app/admin/home-content/page.tsx
Version: v1.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - ADMIN HOME CONTENT MANAGER
*/

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type HomeContent = {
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
};

const defaultContent: HomeContent = {
  hero: {
    title: "From Idea to International Film Market",
    subtitle: "A new cinematic platform in progress",
    description: "Discover CINENTO streaming experience",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
    tertiaryButton: "Explore Platform",
    tertiaryLink: "#platform-vision",
  },
  finalCta: {
    title: "Ready to Explore CINENTO?",
    description: "Start watching today",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
  },
};

export default function AdminHomeContentPage() {
  const [content, setContent] = useState<HomeContent>(defaultContent);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadContent() {
      try {
        const res = await fetch("/api/home-content", { cache: "no-store" });
        const data = await res.json();

        setContent({
          hero: { ...defaultContent.hero, ...(data.hero || {}) },
          finalCta: { ...defaultContent.finalCta, ...(data.finalCta || {}) },
        });
      } catch {
        setMessage("Could not load home content.");
      }
    }

    loadContent();
  }, []);

  function updateHero(field: keyof HomeContent["hero"], value: string) {
    setContent((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: value,
      },
    }));
  }

  function updateFinalCta(field: keyof HomeContent["finalCta"], value: string) {
    setContent((prev) => ({
      ...prev,
      finalCta: {
        ...prev.finalCta,
        [field]: value,
      },
    }));
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/home-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(content),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessage("Save failed.");
        return;
      }

      setMessage("Home content saved successfully.");
    } catch {
      setMessage("Connection error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.35em] text-yellow-500">
              CINENTO ADMIN
            </p>
            <h1 className="mt-2 text-4xl font-bold">Home Content</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Manage homepage texts and buttons without editing code.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/admin"
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-yellow-500 hover:text-yellow-500"
            >
              Back to Admin
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-yellow-500 hover:text-yellow-500"
            >
              View Home
            </Link>

            <button
              onClick={saveContent}
              disabled={saving}
              className="rounded-xl bg-yellow-500 px-5 py-2 text-sm font-semibold text-black hover:bg-yellow-400 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-2xl border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm text-yellow-400">
            {message}
          </div>
        )}

        <section className="mb-8 rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="mb-5 text-2xl font-semibold text-yellow-500">
            Hero Section
          </h2>

          <div className="grid gap-4">
            <input
              value={content.hero.title}
              onChange={(e) => updateHero("title", e.target.value)}
              placeholder="Hero Title"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <input
              value={content.hero.subtitle}
              onChange={(e) => updateHero("subtitle", e.target.value)}
              placeholder="Hero Subtitle"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <textarea
              value={content.hero.description}
              onChange={(e) => updateHero("description", e.target.value)}
              placeholder="Hero Description"
              rows={4}
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={content.hero.primaryButton}
                onChange={(e) => updateHero("primaryButton", e.target.value)}
                placeholder="Primary Button Text"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.hero.primaryLink}
                onChange={(e) => updateHero("primaryLink", e.target.value)}
                placeholder="Primary Button Link"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.hero.secondaryButton}
                onChange={(e) => updateHero("secondaryButton", e.target.value)}
                placeholder="Secondary Button Text"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.hero.secondaryLink}
                onChange={(e) => updateHero("secondaryLink", e.target.value)}
                placeholder="Secondary Button Link"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.hero.tertiaryButton}
                onChange={(e) => updateHero("tertiaryButton", e.target.value)}
                placeholder="Third Button Text"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.hero.tertiaryLink}
                onChange={(e) => updateHero("tertiaryLink", e.target.value)}
                placeholder="Third Button Link"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="mb-5 text-2xl font-semibold text-yellow-500">
            Final CTA Section
          </h2>

          <div className="grid gap-4">
            <input
              value={content.finalCta.title}
              onChange={(e) => updateFinalCta("title", e.target.value)}
              placeholder="Final CTA Title"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <textarea
              value={content.finalCta.description}
              onChange={(e) => updateFinalCta("description", e.target.value)}
              placeholder="Final CTA Description"
              rows={4}
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={content.finalCta.primaryButton}
                onChange={(e) => updateFinalCta("primaryButton", e.target.value)}
                placeholder="Primary Button Text"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.finalCta.primaryLink}
                onChange={(e) => updateFinalCta("primaryLink", e.target.value)}
                placeholder="Primary Button Link"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.finalCta.secondaryButton}
                onChange={(e) => updateFinalCta("secondaryButton", e.target.value)}
                placeholder="Secondary Button Text"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />

              <input
                value={content.finalCta.secondaryLink}
                onChange={(e) => updateFinalCta("secondaryLink", e.target.value)}
                placeholder="Secondary Button Link"
                className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}