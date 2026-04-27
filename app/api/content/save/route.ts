/*
File: app/api/content/save/route.ts
Version: v1.1
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - SAVE TO films.json / NO ROLLBACK
*/

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app", "data", "films.json");

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const title = String(body.title || "").trim();
    const slug = String(body.slug || "").trim();
    const description = String(body.description || "").trim();
    const poster = String(body.poster || "").trim();
    const genre = String(body.genre || "").trim();
    const year = String(body.year || "").trim();
    const duration = String(body.duration || "").trim();
    const type = String(body.type || "film").trim();

    const videoUrl = String(body.videoUrl || "").trim();
    const streamUid = String(body.streamUid || "").trim();
    const streamStatus = String(body.streamStatus || "draft").trim();

    const season = String(body.season || "").trim();
    const episode = String(body.episode || "").trim();

    if (!title || !description || !poster || !genre || !year || !duration) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!streamUid && !videoUrl) {
      return NextResponse.json(
        { success: false, error: "Either streamUid or videoUrl is required" },
        { status: 400 }
      );
    }

    let films: any[] = [];

    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      films = JSON.parse(data || "[]");
    }

    const newFilm = {
      id: Date.now().toString(),
      title,
      slug: slug || slugify(title),
      description,
      poster,
      videoUrl,
      streamUid,
      streamStatus,
      year,
      duration,
      genre,
      type,
      season,
      episode,
      isPublished: false,
      isFeatured: false,
      createdAt: new Date().toISOString(),
    };

    films.unshift(newFilm);

    fs.writeFileSync(filePath, JSON.stringify(films, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      film: newFilm,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to save content" },
      { status: 500 }
    );
  }
}