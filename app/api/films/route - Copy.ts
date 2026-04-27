/*
File: app/api/films/route.ts
Version: v2.0
Updated: 2026-04-21 [Europe/Istanbul]
Status: STAGE 5.2 READY - STREAM FIELDS ENABLED
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type Film = {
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
    const streamStatus = String(body.streamStatus || "draft").trim() as
      | "draft"
      | "processing"
      | "ready";
    const year = String(body.year || "").trim();
    const duration = String(body.duration || "").trim();
    const genre = String(body.genre || "").trim();
    const slugInput = String(body.slug || "").trim();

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