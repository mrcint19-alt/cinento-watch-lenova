/*
File: app/api/content/create/route.ts
Version: v1.0
Status: CINENTO WATCH CONTENT CREATE API
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app", "data", "films.json");

function readData() {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function writeData(data: any[]) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const data = readData();

    const newItem = {
      id: Date.now().toString(),
      title: body.title,
      slug: body.slug || slugify(body.title),
      description: body.description,
      poster: body.poster,
      videoUrl: body.videoUrl || "",
      streamUid: body.streamUid || "",
      streamStatus: body.streamStatus || "draft",
      year: body.year,
      duration: body.duration,
      genre: body.genre,
      type: body.type || "film",
      season: body.season || "",
      episode: body.episode || "",
      isPublished: false,
      isFeatured: false
    };

    data.unshift(newItem);

    writeData(data);

    return NextResponse.json({ success: true, item: newItem });

  } catch (e) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}