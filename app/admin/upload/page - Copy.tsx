/*
File: app/admin/upload/page.tsx
Version: v3.0
Updated: 2026-04-23 [Europe/Istanbul]
Status: STEP 4 READY - UPLOAD + STREAM + SAVE TO films.json
*/

"use client";

import { useMemo, useState } from "react";

type ContentType = "film" | "series" | "trailer";

type FormState = {
  title: string;
  slug: string;
  type: ContentType;
  description: string;
  poster: string;
  genre: string;
  year: string;
  duration: string;
  season: string;
  episode: string;
};

type UploadState = {
  isUploading: boolean;
  progress: number;
  status: string;
  uploadURL: string;
  streamUid: string;
  error: string;
};

const initialForm: FormState = {
  title: "",
  slug: "",
  type: "film",
  description: "",
  poster: "",
  genre: "",
  year: "",
  duration: "",
  season: "",
  episode: "",
};

const initialUploadState: UploadState = {
  isUploading: false,
  progress: 0,
  status: "Waiting for upload",
  uploadURL: "",
  streamUid: "",
  error: "",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AdminUploadPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [autoSlug, setAutoSlug] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [selectedPoster, setSelectedPoster] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>(initialUploadState);
  const [isSaving, setIsSaving] = useState(false);

  const pageTitle = useMemo(() => {
    if (form.type === "film") return "Upload Film";
    if (form.type === "series") return "Upload Series Episode";
    return "Upload Trailer";
  }, [form.type]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      if (key === "title" && autoSlug) {
        next.slug = slugify(String(value));
      }

      if (key === "type" && value !== "series") {
        next.season = "";
        next.episode = "";
      }

      return next;
    });
  }

  function handleTitleChange(value: string) {
    updateField("title", value);
  }

  function handleSlugChange(value: string) {
    setAutoSlug(false);
    updateField("slug", slugify(value));
  }

  function resetForm() {
    setForm(initialForm);
    setAutoSlug(true);
    setSelectedVideo(null);
    setSelectedPoster(null);
    setUploadState(initialUploadState);
    setIsSaving(false);
  }

  async function requestDirectUploadURL() {
    const response = await fetch("/api/stream/create-upload-url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: form.title || "CINENTO Upload",
        contentType: form.type,
        creator: "cinento-admin",
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to create upload URL.");
    }

    return data as {
      success: true;
      uploadURL: string;
      uid: string;
      preview?: string | null;
      thumbnail?: string | null;
      readyToStream?: boolean;
      status?: string;
    };
  }

  function uploadFileToCloudflare(uploadURL: string, file: File) {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open("POST", uploadURL);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadState((prev) => ({
            ...prev,
            progress: percent,
            status: `Uploading... ${percent}%`,
          }));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploadState((prev) => ({
            ...prev,
            progress: 100,
            status: "Upload complete. Processing in Cloudflare...",
          }));
          resolve();
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error during upload."));
      };

      const formData = new FormData();
      formData.append("file", file);
      xhr.send(formData);
    });
  }

  async function handleUploadToStream() {
    if (!selectedVideo) {
      alert("اول فایل ویدیو را انتخاب کن.");
      return;
    }

    try {
      setUploadState({
        isUploading: true,
        progress: 0,
        status: "Requesting upload URL...",
        uploadURL: "",
        streamUid: "",
        error: "",
      });

      const uploadData = await requestDirectUploadURL();

      setUploadState((prev) => ({
        ...prev,
        uploadURL: uploadData.uploadURL,
        streamUid: uploadData.uid,
        status: "Upload URL created. Starting upload...",
      }));

      await uploadFileToCloudflare(uploadData.uploadURL, selectedVideo);

      setUploadState((prev) => ({
        ...prev,
        isUploading: false,
        status: "Upload finished. Cloudflare is processing the video.",
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown upload error.";

      setUploadState((prev) => ({
        ...prev,
        isUploading: false,
        error: message,
        status: "Upload failed",
      }));

      alert(message);
    }
  }

  async function saveContent(isPublished: boolean) {
    if (!form.title || !form.slug) {
      alert("Title و Slug را کامل کن.");
      return;
    }

    if (!uploadState.streamUid) {
      alert("اول ویدیو را به Stream آپلود کن.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await fetch("/api/content/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          streamUid: uploadState.streamUid,
          streamStatus: "ready",
          isPublished,
          featured: form.type === "film",
          season:
            form.type === "series" && form.season
              ? Number(form.season)
              : null,
          episode:
            form.type === "series" && form.episode
              ? Number(form.episode)
              : null,
          posterFileName: selectedPoster?.name || null,
          videoFileName: selectedVideo?.name || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save content.");
      }

      alert(
        isPublished
          ? "محتوا با موفقیت Publish شد ✅"
          : "محتوا به صورت Draft ذخیره شد ✅"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown save error.";
      alert(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveDraft() {
    await saveContent(false);
  }

  async function handlePublishNow() {
    await saveContent(true);
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 md:px-10 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-yellow-500 mb-2">
              CINENTO ADMIN
            </p>
            <h1 className="text-3xl md:text-4xl font-bold">{pageTitle}</h1>
            <p className="text-zinc-400 mt-2">
              Film, series episode, and trailer upload workflow
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={resetForm}
              className="px-5 py-3 rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500 transition"
            >
              Reset
            </button>

            <button
              onClick={handleSaveDraft}
              disabled={isSaving || uploadState.isUploading}
              className="px-5 py-3 rounded-xl border border-yellow-700 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Save Draft"}
            </button>

            <button
              onClick={handlePublishNow}
              disabled={isSaving || uploadState.isUploading}
              className="px-5 py-3 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Publishing..." : "Publish Now"}
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-8">
          {/* Left Column */}
          <section className="space-y-8">
            {/* Content Type */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">1. Content Type</h2>

              <div className="grid sm:grid-cols-3 gap-4">
                {(["film", "series", "trailer"] as ContentType[]).map((type) => {
                  const active = form.type === type;
                  const label =
                    type === "film"
                      ? "Film"
                      : type === "series"
                      ? "Series"
                      : "Trailer";

                  return (
                    <button
                      key={type}
                      onClick={() => updateField("type", type)}
                      className={`rounded-2xl border p-5 text-left transition ${
                        active
                          ? "border-yellow-500 bg-yellow-500/10"
                          : "border-zinc-800 bg-black hover:border-zinc-600"
                      }`}
                    >
                      <div className="text-lg font-semibold mb-1">{label}</div>
                      <div className="text-sm text-zinc-400">
                        {type === "film" && "Feature film or standalone title"}
                        {type === "series" && "Series season / episode content"}
                        {type === "trailer" && "Promo, teaser, or trailer asset"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metadata */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">2. Content Details</h2>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Title</label>
                  <input
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Silent Borders"
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Slug</label>
                  <input
                    value={form.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="silent-borders"
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-zinc-400 mb-2">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Short story summary..."
                    rows={5}
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Genre</label>
                  <input
                    value={form.genre}
                    onChange={(e) => updateField("genre", e.target.value)}
                    placeholder="Drama / Thriller"
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">Year</label>
                  <input
                    value={form.year}
                    onChange={(e) => updateField("year", e.target.value)}
                    placeholder="2026"
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Duration
                  </label>
                  <input
                    value={form.duration}
                    onChange={(e) => updateField("duration", e.target.value)}
                    placeholder="110 min"
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Poster URL
                  </label>
                  <input
                    value={form.poster}
                    onChange={(e) => updateField("poster", e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </div>

                {form.type === "series" && (
                  <>
                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">
                        Season
                      </label>
                      <input
                        value={form.season}
                        onChange={(e) => updateField("season", e.target.value)}
                        placeholder="1"
                        className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">
                        Episode
                      </label>
                      <input
                        value={form.episode}
                        onChange={(e) => updateField("episode", e.target.value)}
                        placeholder="2"
                        className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 outline-none focus:border-yellow-500"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Upload Area */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">3. Upload Assets</h2>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-dashed border-zinc-700 bg-black p-5">
                  <label className="block text-sm text-zinc-400 mb-3">
                    Poster File
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setSelectedPoster(e.target.files?.[0] || null)
                    }
                    className="block w-full text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:px-4 file:py-2 file:text-black"
                  />

                  <div className="mt-4 text-sm text-zinc-500">
                    {selectedPoster
                      ? `Selected: ${selectedPoster.name}`
                      : "No poster file selected"}
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-zinc-700 bg-black p-5">
                  <label className="block text-sm text-zinc-400 mb-3">
                    Video File
                  </label>

                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) =>
                      setSelectedVideo(e.target.files?.[0] || null)
                    }
                    className="block w-full text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:px-4 file:py-2 file:text-black"
                  />

                  <div className="mt-4 text-sm text-zinc-500">
                    {selectedVideo
                      ? `Selected: ${selectedVideo.name}`
                      : "No video file selected"}
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <div className="flex items-center justify-between gap-4 mb-3 flex-wrap">
                  <div>
                    <h3 className="font-semibold">Cloudflare Stream Upload</h3>
                    <p className="text-sm text-zinc-400">
                      Direct upload connected to Cloudflare Stream API
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleUploadToStream}
                    disabled={uploadState.isUploading}
                    className="px-5 py-3 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadState.isUploading ? "Uploading..." : "Upload to Stream"}
                  </button>
                </div>

                <div className="w-full h-3 rounded-full bg-black overflow-hidden">
                  <div
                    className="h-full bg-yellow-500 rounded-full transition-all duration-300"
                    style={{ width: `${uploadState.progress}%` }}
                  />
                </div>

                <div className="mt-3 text-sm text-zinc-400">
                  Status: {uploadState.status}
                </div>

                {uploadState.streamUid && (
                  <div className="mt-2 text-sm text-yellow-400 break-all">
                    Stream UID: {uploadState.streamUid}
                  </div>
                )}

                {uploadState.error && (
                  <div className="mt-2 text-sm text-red-400">
                    Error: {uploadState.error}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Right Column */}
          <aside className="space-y-8">
            {/* Preview */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">4. Live Preview</h2>

              <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-black">
                <div className="aspect-[2/3] bg-zinc-900">
                  {form.poster ? (
                    <img
                      src={form.poster}
                      alt={form.title || "Poster Preview"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                      Poster preview
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-yellow-500 mb-2">
                    {form.type}
                  </p>

                  <h3 className="text-2xl font-bold mb-3">
                    {form.title || "Untitled Content"}
                  </h3>

                  <div className="flex flex-wrap gap-2 text-xs text-zinc-400 mb-4">
                    {form.year && (
                      <span className="px-2 py-1 rounded-full border border-zinc-800">
                        {form.year}
                      </span>
                    )}
                    {form.duration && (
                      <span className="px-2 py-1 rounded-full border border-zinc-800">
                        {form.duration}
                      </span>
                    )}
                    {form.genre && (
                      <span className="px-2 py-1 rounded-full border border-zinc-800">
                        {form.genre}
                      </span>
                    )}
                    {form.type === "series" && form.season && (
                      <span className="px-2 py-1 rounded-full border border-zinc-800">
                        Season {form.season}
                      </span>
                    )}
                    {form.type === "series" && form.episode && (
                      <span className="px-2 py-1 rounded-full border border-zinc-800">
                        Episode {form.episode}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-400 leading-6 min-h-[72px]">
                    {form.description || "Content description preview..."}
                  </p>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">5. Upload Summary</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-zinc-500">Type</span>
                  <span className="text-white font-medium capitalize">
                    {form.type}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-zinc-500">Slug</span>
                  <span className="text-white font-medium">
                    {form.slug || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-zinc-500">Poster</span>
                  <span className="text-white font-medium">
                    {selectedPoster ? "Selected" : form.poster ? "URL Added" : "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-zinc-500">Video</span>
                  <span className="text-white font-medium">
                    {selectedVideo ? "Selected" : "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <span className="text-zinc-500">Stream UID</span>
                  <span className="text-yellow-400 font-medium break-all text-right">
                    {uploadState.streamUid || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Status</span>
                  <span className="text-white font-medium">
                    {uploadState.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Guidance */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-xl font-semibold mb-5">Step 4 Result</h2>

              <ul className="space-y-3 text-sm text-zinc-400">
                <li>• Upload page UI is active</li>
                <li>• API connection is active</li>
                <li>• Direct upload URL is requested from backend</li>
                <li>• Video uploads directly to Cloudflare Stream</li>
                <li>• Stream UID is saved for draft / publish</li>
                <li>• Draft / Publish can now save into films.json</li>
              </ul>

              <div className="mt-5 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300">
                Next Step: auto-show uploaded content on Home + Watch page.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}