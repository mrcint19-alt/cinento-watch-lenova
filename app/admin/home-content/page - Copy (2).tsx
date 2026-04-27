/*
File: app/admin/home-content/page.tsx
Version: v2.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: HERO + CTA + FOOTER CMS FULL
*/

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type LinkItem = {
  label: string;
  href: string;
};

type HomeContent = {
  hero: any;
  finalCta: any;
  footer: {
    brandTitle: string;
    description: string;
    links: LinkItem[];
  };
};

const defaultContent: HomeContent = {
  hero: {},
  finalCta: {},
  footer: {
    brandTitle: "CINENTO",
    description: "",
    links: [],
  },
};

export default function AdminHomeContentPage() {
  const [content, setContent] = useState<HomeContent>(defaultContent);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/home-content")
      .then((res) => res.json())
      .then((data) => {
        setContent({
          ...defaultContent,
          ...data,
        });
      });
  }, []);

  const updateFooter = (field: string, value: string) => {
    setContent((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        [field]: value,
      },
    }));
  };

  const updateLink = (index: number, field: string, value: string) => {
    const newLinks = [...content.footer.links];
    newLinks[index][field as "label" | "href"] = value;

    setContent((prev) => ({
      ...prev,
      footer: {
        ...prev.footer,
        links: newLinks,
      },
    }));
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

  const save = async () => {
    await fetch("/api/home-content", {
      method: "POST",
      body: JSON.stringify(content),
    });

    setMessage("Saved successfully");
  };

  return (
    <main className="p-10 text-white bg-black min-h-screen">

      <div className="flex justify-between mb-10">
        <h1 className="text-3xl font-bold">Home Content</h1>

        <div className="flex gap-3">
          <button
            onClick={save}
            className="bg-yellow-500 text-black px-4 py-2 rounded"
          >
            Save Changes
          </button>

          <Link
            href="/"
            className="border border-yellow-500 px-4 py-2 rounded text-yellow-400"
          >
            Exit to Platform
          </Link>
        </div>
      </div>

      {message && (
        <div className="mb-6 text-green-400">{message}</div>
      )}

      {/* FOOTER */}
      <section className="mb-10">
        <h2 className="text-xl mb-4">Footer Section</h2>

        <input
          value={content.footer.brandTitle}
          onChange={(e) => updateFooter("brandTitle", e.target.value)}
          placeholder="Brand Title"
          className="w-full mb-3 p-2 bg-zinc-900 rounded"
        />

        <textarea
          value={content.footer.description}
          onChange={(e) => updateFooter("description", e.target.value)}
          placeholder="Description"
          className="w-full mb-3 p-2 bg-zinc-900 rounded"
        />

        <h3 className="mt-6 mb-2">Footer Links</h3>

        {content.footer.links.map((link, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              value={link.label}
              onChange={(e) => updateLink(i, "label", e.target.value)}
              placeholder="Label"
              className="p-2 bg-zinc-900 rounded w-1/2"
            />
            <input
              value={link.href}
              onChange={(e) => updateLink(i, "href", e.target.value)}
              placeholder="Link"
              className="p-2 bg-zinc-900 rounded w-1/2"
            />
          </div>
        ))}

        <button
          onClick={addLink}
          className="mt-3 bg-zinc-800 px-4 py-2 rounded"
        >
          + Add Link
        </button>
      </section>

    </main>
  );
}