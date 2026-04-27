/*
File: app/api/films/route.ts
Version: v2.1
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - API EXTENDED WITHOUT ROLLBACK
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type StreamStatus = "draft" | "processing" | "ready";
type ContentType = "film" | "series" | "episode";

type Film = {
  id: string;
  title: string;
  slug: string;
  description: string;
  poster: string;
  videoUrl: string;
  streamUid: string;
  streamStatus: StreamStatus;
  year: string;
  duration: string;
  genre: string;
  type: ContentType;
  season: string;
  episode: string;
  isPublished: boolean;
  isFeatured: boolean;
};

const filePath = path.join(process.cwd(), "app", "data", "films.json");

function readFilms(): Film[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

function writeFilms(data: Film[]) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET() {
  try {
    const films = readFilms();
    return NextResponse.json({ success: true, films });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load films",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const poster = String(body.poster || "").trim();
    const videoUrl = String(body.videoUrl || "").trim();
    const streamUid = String(body.streamUid || "").trim();

    const streamStatus = String(body.streamStatus || "draft").trim() as StreamStatus;

    const year = String(body.year || "").trim();
    const duration = String(body.duration || "").trim();
    const genre = String(body.genre || "").trim();
    const slugInput = String(body.slug || "").trim();

    const type = String(body.type || "film").trim() as ContentType;
    const season = String(body.season || "").trim();
    const episode = String(body.episode || "").trim();

    const isPublished = Boolean(body.isPublished);
    const isFeatured = Boolean(body.isFeatured);

    if (!title || !year || !duration || !genre || !poster || !description) {
      return NextResponse.json(
        {
          success: false,
          error:
            "title, description, poster, year, duration and genre are required.",
        },
        { status: 400 }
      );
    }

    if (!streamUid && !videoUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "Either streamUid or videoUrl is required.",
        },
        { status: 400 }
      );
    }

    const films = readFilms();

    const newFilm: Film = {
      id: crypto.randomUUID(),
      title,
      slug: slugInput || slugify(title),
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
      isPublished,
      isFeatured,
    };

    films.unshift(newFilm);
    writeFilms(films);

    return NextResponse.json({ success: true, film: newFilm });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to save film",
      },
      { status: 500 }
    );
  }
}