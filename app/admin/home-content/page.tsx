/*
File: app/admin/home-content/page.tsx
Version: v2.5
Updated: 2026-04-25 [Europe/Istanbul]
Status: HERO + CTA + FOOTER + BRAND LOGO CMS PRO / NO SECTION REMOVED
*/

"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Link from "next/link";

type LinkItem = {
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
    links: LinkItem[];
  };
};

const defaultContent: HomeContent = {
  brand: {
    siteName: "CINENTO WATCH",
    logoUrl: "",
    logoAlt: "CINENTO WATCH",
  },
  hero: {
    title: "From Idea to Global Screen",
    subtitle: "Where Stories Become Market-Ready Cinema",
    description:
      "CINENTO is a next-generation film platform connecting development, financing, and distribution into one cinematic ecosystem.",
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

export default function AdminHomeContentPage() {
  const [content, setContent] = useState<HomeContent>(defaultContent);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadContent() {
      try {
        const res = await fetch("/api/home-content", { cache: "no-store" });
        const data = await res.json();

        setContent({
          brand: {
            ...defaultContent.brand,
            ...(data.brand || {}),
          },
          hero: {
            ...defaultContent.hero,
            ...(data.hero || {}),
          },
          finalCta: {
            ...defaultContent.finalCta,
            ...(data.finalCta || {}),
          },
          footer: {
            ...defaultContent.footer,
            ...(data.footer || {}),
            links:
              Array.isArray(data.footer?.links) && data.footer.links.length > 0
                ? data.footer.links
                : defaultContent.footer.links,
          },
        });
      } catch {
        setMessage("Could not load home content.");
      }
    }

    loadContent();
  }, []);

  const updateBrand = (field: keyof HomeContent["brand"], value: string) => {
    setContent((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        [field]: value,
      },
    }));
  };

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      updateBrand("logoUrl", String(reader.result || ""));
      setMessage("Logo loaded. Click Save Changes to store it.");
    };

    reader.readAsDataURL(file);
  };

  const clearLogo = () => {
    updateBrand("logoUrl", "");
    setMessage("Logo cleared. Click Save Changes to store it.");
  };

  const updateHero = (field: keyof HomeContent["hero"], value: string) => {
    setContent((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: value,
      },
    }));
  };

  const updateFinalCta = (
    field: keyof HomeContent["finalCta"],
    value: string
  ) => {
    setContent((prev) => ({
      ...prev,
      finalCta: {
        ...prev.finalCta,
        [field]: value,
      },
    }));
  };

  const updateFooter = (
    field: keyof Omit<HomeContent["footer"], "links">,
    value: string
  ) => {
    setContent((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        [field]: value,
      },
    }));
  };

  const updateLink = (
    index: number,
    field: keyof LinkItem,
    value: string
  ) => {
    setContent((prev) => {
      const links = [...prev.footer.links];

      links[index] = {
        ...links[index],
        [field]: value,
      };

      return {
        ...prev,
        footer: {
          ...prev.footer,
          links,
        },
      };
    });
  };

  const addLink = () => {
    setContent((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        links: [...prev.footer.links, { label: "", href: "" }],
      },
    }));
  };

  const removeLink = (index: number) => {
    setContent((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        links: prev.footer.links.filter((_, i) => i !== index),
      },
    }));
  };

  const save = async () => {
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

      if (!res.ok || data.success === false) {
        setMessage("Save failed.");
        return;
      }

      setMessage("Home content saved successfully.");
    } catch {
      setMessage("Connection error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-black px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs tracking-[0.35em] text-yellow-500">
              CINENTO ADMIN
            </p>

            <h1 className="mt-2 text-4xl font-bold">Home Content</h1>

            <p className="mt-2 text-sm text-zinc-400">
              Manage brand, homepage texts, buttons, CTA and footer links without
              editing code.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-yellow-500 hover:text-yellow-400"
            >
              Back to Admin
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-yellow-500 hover:text-yellow-400"
            >
              View Home
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-yellow-500 px-4 py-2 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-500 hover:text-black"
            >
              Exit to Platform
            </Link>

            <button
              onClick={save}
              disabled={saving}
              className="rounded-xl bg-yellow-500 px-5 py-2 text-sm font-semibold text-black transition hover:bg-yellow-400 disabled:opacity-50"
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
            Brand / Header Section
          </h2>

          <div className="grid gap-4">
            <input
              value={content.brand.siteName}
              onChange={(e) => updateBrand("siteName", e.target.value)}
              placeholder="Site Name"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <input
              value={content.brand.logoUrl}
              onChange={(e) => updateBrand("logoUrl", e.target.value)}
              placeholder="Logo URL"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <input
              value={content.brand.logoAlt}
              onChange={(e) => updateBrand("logoAlt", e.target.value)}
              placeholder="Logo Alt Text"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <div className="rounded-2xl border border-zinc-800 bg-black p-4">
              <p className="mb-3 text-sm font-semibold text-zinc-300">
                Logo Upload
              </p>

              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="block w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-black hover:file:bg-yellow-400"
              />

              <p className="mt-2 text-xs text-zinc-500">
                Upload creates a local image preview and stores it in JSON after
                Save Changes.
              </p>
            </div>

            {content.brand.logoUrl ? (
              <div className="rounded-2xl border border-zinc-800 bg-black p-4">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-zinc-300">
                    Logo Preview
                  </p>

                  <button
                    type="button"
                    onClick={clearLogo}
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    Clear Logo
                  </button>
                </div>

                <div className="flex min-h-24 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <img
                    src={content.brand.logoUrl}
                    alt={content.brand.logoAlt}
                    className="max-h-20 w-auto object-contain"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-zinc-800 bg-black p-5 text-sm text-zinc-500">
                No logo selected. Header will use the site name.
              </div>
            )}
          </div>
        </section>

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

        <section className="mb-8 rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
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
                onChange={(e) =>
                  updateFinalCta("primaryButton", e.target.value)
                }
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
                onChange={(e) =>
                  updateFinalCta("secondaryButton", e.target.value)
                }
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

        <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="mb-5 text-2xl font-semibold text-yellow-500">
            Footer Section
          </h2>

          <div className="grid gap-4">
            <input
              value={content.footer.brandTitle}
              onChange={(e) => updateFooter("brandTitle", e.target.value)}
              placeholder="Footer Brand Title"
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <textarea
              value={content.footer.description}
              onChange={(e) => updateFooter("description", e.target.value)}
              placeholder="Footer Description"
              rows={4}
              className="rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm outline-none focus:border-yellow-500"
            />

            <div className="mt-4 flex items-center justify-between gap-4">
              <h3 className="text-lg font-semibold">Footer Links</h3>

              <button
                onClick={addLink}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-yellow-500 hover:text-yellow-400"
              >
                + Add Link
              </button>
            </div>

            <ul className="grid gap-3">
              {content.footer.links.map((link, i) => (
                <li
                  key={`${link.label}-${i}`}
                  className="grid gap-3 rounded-2xl border border-zinc-800 bg-black p-4 md:grid-cols-[44px_1fr_1fr_auto]"
                >
                  <div className="flex h-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-sm text-zinc-500">
                    {i + 1}
                  </div>

                  <input
                    value={link.label}
                    onChange={(e) => updateLink(i, "label", e.target.value)}
                    placeholder="Label"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-yellow-500"
                  />

                  <input
                    value={link.href}
                    onChange={(e) => updateLink(i, "href", e.target.value)}
                    placeholder="Href"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-yellow-500"
                  />

                  <button
                    onClick={() => removeLink(i)}
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}