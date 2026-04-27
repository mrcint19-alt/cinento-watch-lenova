/*
File: app/api/content/save/route.ts
Version: v1.0
Updated: 2026-04-23
Status: STEP 4 - SAVE TO films.json
*/

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app/data/films.json");

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      title,
      slug,
      description,
      poster,
      genre,
      year,
      duration,
      type,
      streamUid,
    } = body;

    if (!title || !slug || !streamUid) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    let films = [];

    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      films = JSON.parse(data);
    }

    const newFilm = {
      id: Date.now().toString(),
      title,
      slug,
      description,
      poster,
      genre,
      year,
      duration,
      streamUid,
      type,
      createdAt: new Date().toISOString(),
    };

    films.push(newFilm);

    fs.writeFileSync(filePath, JSON.stringify(films, null, 2));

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